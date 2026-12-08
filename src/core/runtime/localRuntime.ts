import { ref, refKey, transitionExecution, validateSnapshot, validateEventStream } from '../contracts'
import type { Entity, Execution, ExecutionState, Operation, Scope, Snapshot, RuntimeEvent, RuntimeEventBody, KnowledgeUnit, ResponseComponent, Intent } from '../contracts'

export interface LocalRun {
  readonly id: string
  readonly snapshot: Snapshot
  readonly events: readonly RuntimeEvent[]
}
export type Clock = () => number
const now: Clock = () => Date.now()
const checkedTime = (clock: Clock, previous?: string): string => {
  const value = clock()
  if (!Number.isFinite(value)) throw new Error('Reloj inválido')
  return new Date(Math.max(value, previous ? Date.parse(previous) : value)).toISOString()
}
const plan = [
  { id: 'understand', operator: 'Understand', title: 'Normalizar intención', inputRefs: [ref('intent','input')], dependsOn: [] },
  { id: 'verify', operator: 'Verify', title: 'Comprobar integridad', inputRefs: [ref('intent','input')], dependsOn: [ref('operation','understand')] },
  { id: 'compose', operator: 'Compose', title: 'Componer diagnóstico local', inputRefs: [ref('intent','input')], dependsOn: [ref('operation','understand'),ref('operation','verify')] },
] as const
export const normalizeIntent = (text: string): string => text.trim().replace(/\s+/gu,' ')
const executionId = (op: Operation, attempt: number) => `${op.id}:${attempt}`
function pending(op: Operation, attempt: number): Execution {
  return {kind:'execution',id:executionId(op,attempt),scope:op.scope,operationRef:ref('operation',op.id),attempt,state:'pending',startedAt:null,endedAt:null,error:null,usage:null}
}
export function operationsOf(run: LocalRun): Operation[] { return run.snapshot.entities.filter((e): e is Operation => e.kind==='operation') }
export function attemptsOf(run: LocalRun, opId: string): Execution[] { return run.snapshot.entities.filter((e): e is Execution => e.kind==='execution' && e.operationRef.id===opId).sort((a,b)=>a.attempt-b.attempt) }
export function latestAttempt(run: LocalRun, opId: string): Execution | undefined { const a=attemptsOf(run,opId);return a[a.length-1] }
function record(run: LocalRun, body: RuntimeEventBody, clock: Clock): LocalRun {
  const last=run.events[run.events.length-1], sequence=run.events.length+1
  const event: RuntimeEvent={...body,schemaVersion:1,eventId:`${run.id}:event:${sequence}`,scope:run.snapshot.scope,sequence,occurredAt:checkedTime(clock,last?.occurredAt),correlationId:run.id,causationId:last?.eventId??null}
  return {...run,events:[...run.events,event]}
}
function assertValid(run: LocalRun): LocalRun {
  const issues=[...validateSnapshot(run.snapshot),...validateEventStream(run.events,run.snapshot.scope)]
  if(issues.length) throw new Error(issues.map(i=>i.message).join('; '))
  return run
}
function replace(run: LocalRun, entity: Entity): LocalRun {
  return {...run,snapshot:{...run.snapshot,entities:run.snapshot.entities.map(e=>refKey(e)===refKey(entity)?entity:e)}}
}
function append(run: LocalRun, entity: Entity, clock: Clock): LocalRun {
  if(run.snapshot.entities.some(e=>refKey(e)===refKey(entity))) throw new Error('Identidad duplicada')
  return record({...run,snapshot:{...run.snapshot,entities:[...run.snapshot.entities,entity]}},{type:'entity.recorded',ref:ref(entity.kind,entity.id)},clock)
}
export function createLocalRun(investigationId: string, text: string, runId: string, clock: Clock=now): LocalRun {
  if(!investigationId.trim()||!runId.trim()||!normalizeIntent(text)) throw new Error('Investigación, ejecución e intención requeridas')
  const scope: Scope={investigationId,revision:0,origin:'runtime'}
  const intent: Intent={kind:'intent',id:'input',scope,text,obligationRefs:[]}
  const ops: Operation[]=plan.map(p=>({...p,kind:'operation',scope,outputRefs:[],branchRef:ref('branch','main'),parameters:null}))
  const entities: Entity[]=[{kind:'branch',id:'main',scope,label:'Diagnóstico local',parentRef:null},intent,...ops,...ops.map(op=>pending(op,1))]
  let run: LocalRun={id:runId,snapshot:{schemaVersion:1,scope,entities:[],budget:null},events:[]}
  for(const e of entities) run=append(run,e,clock)
  return assertValid(run)
}
export function readyOperation(run: LocalRun): Operation | undefined {
  return operationsOf(run).find(op=>latestAttempt(run,op.id)?.state==='pending' && op.dependsOn.every(dep=>latestAttempt(run,dep.id)?.state==='verified'))
}
export function runStatus(run: LocalRun): 'ready'|'completed'|'blocked' {
  if(readyOperation(run)) return 'ready'
  return operationsOf(run).every(op=>latestAttempt(run,op.id)?.state==='verified')?'completed':'blocked'
}
function changeState(run: LocalRun, e: Execution, state: ExecutionState, clock: Clock, error: string|null=null): LocalRun {
  const at=checkedTime(clock,run.events[run.events.length-1]?.occurredAt)
  const updated=transitionExecution(e,state,at,error)
  const withUsage: Execution=state==='verified'||state==='failed'?{...updated,usage:{inputTokens:0,outputTokens:0,costUsd:0,durationMs:Math.max(0,Date.parse(at)-Date.parse(updated.startedAt!))}}:updated
  return record(replace(run,withUsage),{type:'execution.transitioned',executionRef:ref('execution',e.id),from:e.state,to:state},()=>Date.parse(at))
}
/** Closed local operator set; a registry and external providers are later builds. */
export function executeLocalOperation(op: Operation, snapshot: Snapshot): readonly Entity[] {
  const intent=snapshot.entities.find((e):e is Intent=>e.kind==='intent'&&e.id==='input')
  if(!intent) throw new Error('Falta intención original')
  const normalized=normalizeIntent(intent.text)
  const observation=(id: string,text:string):KnowledgeUnit=>({kind:'knowledge',id,scope:op.scope,knowledgeKind:'observation',text,epistemic:'unassessed',validity:'current',humanPinned:false,evidenceRefs:[]})
  if(op.operator==='Understand') return [observation('normalized',normalized)]
  const observed=snapshot.entities.find((e):e is KnowledgeUnit=>e.kind==='knowledge'&&e.id==='normalized')
  if(!observed || observed.text!==normalized || !normalized) throw new Error('La normalización no conserva la intención')
  if(op.operator==='Verify') return [observation('integrity','Comprobación local: texto normalizado no vacío y coincidente con la normalización de la entrada original. No verifica su contenido factual.')]
  if(op.operator==='Compose') {
    if(!snapshot.entities.some(e=>e.kind==='knowledge'&&e.id==='integrity')) throw new Error('Falta comprobación de integridad')
    const result: ResponseComponent={kind:'response',id:'diagnostic',scope:op.scope,stage:'materialized',publication:'draft',text:`Intención normalizada: ${normalized}\n\nLongitud: ${Array.from(normalized).length} caracteres Unicode (puntos de código).\n\nDiagnóstico local: entrada no vacía y normalización comprobada. No se ha analizado ni respondido la pregunta mediante IA; no se han consultado fuentes.`,refs:[ref('intent','input'),ref('knowledge','normalized'),ref('knowledge','integrity')]}
    return [result]
  }
  throw new Error(`Operador local no disponible: ${op.operator}`)
}
export type LocalExecutor = (op: Operation, snapshot: Snapshot) => readonly Entity[]
/** Executes one eligible operation synchronously. Invalid output never enters the committed snapshot. */
export function stepLocalRun(run: LocalRun, clock: Clock=now, executor: LocalExecutor=executeLocalOperation): LocalRun {
  assertValid(run)
  const planned=readyOperation(run)
  if(!planned) return run
  const inputRefs=[...planned.inputRefs,...planned.dependsOn.flatMap(dep=>operationsOf(run).find(o=>o.id===dep.id)?.outputRefs??[])]
  const op: Operation={...planned,inputRefs:Array.from(new Map(inputRefs.map(r=>[refKey(r),r])).values())}
  const e=latestAttempt(run,op.id)!
  const running=changeState(replace(run,op),e,'running',clock)
  const attempt=latestAttempt(running,op.id)!
  try {
    const outputs=executor(op,running.snapshot)
    if(!outputs.length || outputs.some(x=>x.kind!=='knowledge'&&x.kind!=='response')) throw new Error('Salida local no admitida')
    let next=running
    for(const output of outputs) next=append(next,output,clock)
    next=replace(next,{...op,outputRefs:outputs.map(x=>ref(x.kind,x.id))})
    assertValid(next)
    return assertValid(changeState(next,attempt,'verified',clock))
  } catch(error) {
    const message=error instanceof Error && error.message.trim()?error.message:'Error de ejecución local'
    return assertValid(changeState(running,attempt,'failed',clock,message))
  }
}
export function retryLocalOperation(run:LocalRun, opId:string, clock:Clock=now):LocalRun {
  const op=operationsOf(run).find(o=>o.id===opId), last=latestAttempt(run,opId)
  if(!op||last?.state!=='failed') return run
  return assertValid(append(run,pending(op,last.attempt+1),clock))
}
export function cancelLocalOperation(run:LocalRun, opId:string, clock:Clock=now):LocalRun {
  const e=latestAttempt(run,opId)
  return e?.state==='pending'?assertValid(changeState(run,e,'cancelled',clock)):run
}
export function localDiagnostic(run:LocalRun): ResponseComponent | undefined {return run.snapshot.entities.find((e):e is ResponseComponent=>e.kind==='response'&&e.id==='diagnostic')}
