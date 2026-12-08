import {ref,validateSnapshot,validateEventStream} from '../contracts'
import type {Entity,Operation,Snapshot} from '../contracts'
import {defaultRegistry} from '../operators/registry'
import {beginLocalOperation,cancelLocalOperation,cancelRunningLocalOperation,createPlannedLocalRun,executeLocalOperation,failLocalOperation,finishLocalOperation,latestAttempt,operationsOf,readyOperations,retryLocalOperation} from './localRuntime'
import type {Clock,LocalPlanStep,LocalRun} from './localRuntime'

export const schedulerPlan:readonly LocalPlanStep[]=[
  {id:'understand',operator:'Understand',title:'Normalizar intención',inputRefs:[ref('intent','input')],dependsOn:[]},
  {id:'measure',operator:'Verify',title:'Medir longitud de entrada',parameters:'input-length',inputRefs:[ref('intent','input')],dependsOn:[]},
  {id:'verify',operator:'Verify',title:'Comprobar normalización',inputRefs:[ref('intent','input')],dependsOn:[ref('operation','understand')]},
  {id:'compose',operator:'Compose',title:'Reunir y componer diagnóstico',inputRefs:[ref('intent','input')],dependsOn:[ref('operation','understand'),ref('operation','verify'),ref('operation','measure')]},
]
export const createScheduledRun=(id:string,text:string,runId:string,clock:Clock=Date.now)=>createPlannedLocalRun(id,text,runId,schedulerPlan,clock)
export type TaskExecutor=(op:Operation,snapshot:Snapshot,signal:AbortSignal)=>Promise<readonly Entity[]>
export type SchedulerStatus='idle'|'running'|'paused'|'completed'|'blocked'|'cancelled'
export interface SchedulerView {readonly run:LocalRun;readonly status:SchedulerStatus;readonly active:number;readonly concurrency:number;readonly peak:number}
const localExecutor:TaskExecutor=async(op,snapshot,signal)=>{
  if(signal.aborted)throw new Error('Cancelada')
  return executeLocalOperation(op,snapshot)
}
/** In-process async coordinator. It serializes commits, not CPU work; no network dispatch. */
export class TaskScheduler {
  private run:LocalRun
  private mode:'idle'|'running'|'paused'|'cancelled'='idle'
  private jobs=new Map<string,{attemptId:string;controller:AbortController}>()
  private listeners=new Set<(view:SchedulerView)=>void>()
  private peak=0
  private disposed=false
  constructor(run:LocalRun,private readonly concurrency=2,private readonly executor:TaskExecutor=localExecutor,private readonly clock:Clock=Date.now){
    if(!Number.isInteger(concurrency)||concurrency<1||concurrency>4)throw new Error('Concurrencia fuera de rango (1–4)')
    if(validateSnapshot(run.snapshot).length||validateEventStream(run.events,run.snapshot.scope).length)throw new Error('Plan inválido')
    if(operationsOf(run).some(o=>defaultRegistry.get(o.operator)?.availability!=='local'||!latestAttempt(run,o.id)||latestAttempt(run,o.id)?.state==='running'))throw new Error('Plan no local o con ejecución activa')
    this.run=run
  }
  view():SchedulerView {
    const states=operationsOf(this.run).map(o=>latestAttempt(this.run,o.id)?.state)
    const status:SchedulerStatus=this.mode==='cancelled'?'cancelled':states.every(s=>s==='verified')?'completed':this.mode==='paused'?'paused':this.jobs.size?'running':!readyOperations(this.run).length?'blocked':this.mode==='running'?'running':'idle'
    return {run:this.run,status,active:this.jobs.size,concurrency:this.concurrency,peak:this.peak}
  }
  subscribe(fn:(view:SchedulerView)=>void):()=>void {this.listeners.add(fn);fn(this.view());return()=>{this.listeners.delete(fn)}}
  private emit(){if(!this.disposed)for(const fn of this.listeners){try{fn(this.view())}catch{/* observers cannot interrupt commits */}}}
  start(){if(this.disposed||this.mode==='cancelled')return;this.mode='running';this.pump()}
  pause(){if(this.disposed||this.mode==='cancelled')return;this.mode='paused';this.emit()}
  retry(opId:string){if(this.disposed||this.mode==='cancelled'||this.jobs.has(opId))return;this.run=retryLocalOperation(this.run,opId,this.clock);this.pump()}
  cancel(opId:string){if(this.disposed)return;const job=this.jobs.get(opId);if(job){this.run=cancelRunningLocalOperation(this.run,opId,this.clock);job.controller.abort()}else this.run=cancelLocalOperation(this.run,opId,this.clock);this.pump()}
  cancelAll(){if(this.disposed)return;this.mode='cancelled';for(const op of operationsOf(this.run)){const job=this.jobs.get(op.id);if(job){this.run=cancelRunningLocalOperation(this.run,op.id,this.clock);job.controller.abort()}else this.run=cancelLocalOperation(this.run,op.id,this.clock)}this.emit()}
  dispose(){this.cancelAll();this.disposed=true;this.listeners.clear()}
  private pump(){
    if(this.disposed)return
    if(this.mode==='running')while(this.jobs.size<this.concurrency){
      const next=readyOperations(this.run).find(o=>!this.jobs.has(o.id));if(!next)break
      this.run=beginLocalOperation(this.run,next.id,this.clock)
      const attempt=latestAttempt(this.run,next.id)!,op=operationsOf(this.run).find(o=>o.id===next.id)!,snapshot=this.run.snapshot
      const controller=new AbortController();const job={attemptId:attempt.id,controller};this.jobs.set(op.id,job);this.peak=Math.max(this.peak,this.jobs.size)
      // A cancelled handler retains its slot until settlement. Late outputs never commit.
      void Promise.resolve().then(()=>{if(controller.signal.aborted)throw new Error('Cancelada');return this.executor(op,snapshot,controller.signal)}).then(
        outputs=>{if(!controller.signal.aborted&&!this.disposed)this.run=finishLocalOperation(this.run,op.id,job.attemptId,outputs,this.clock)},
        error=>{if(!controller.signal.aborted&&!this.disposed)this.run=failLocalOperation(this.run,op.id,job.attemptId,error,this.clock)},
      ).finally(()=>{this.jobs.delete(op.id);this.pump()})
    }
    this.emit()
  }
}
