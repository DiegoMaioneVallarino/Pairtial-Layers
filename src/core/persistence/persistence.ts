import {entityKinds,executionStates,operatorIds,refKey,validateSnapshot,validateEventStream} from '../contracts'
import type {LocalRun} from '../runtime/localRuntime'
import {createWorkspace} from '../../features/investigations/investigation.model'
import type {InvestigationWorkspace} from '../../features/investigations/investigation.model'

export interface StoragePort {getItem(key:string):string|null;setItem(key:string,value:string):void}
export type RunMode='manual'|'scheduler'
export interface Checkpoint {schemaVersion:1;mode:RunMode;savedAt:string;run:LocalRun}
export type Load<T>={status:'empty';raw:null}|{status:'ok';raw:string;value:T}|{status:'error';message:string}
const PREFIX='pairtial.layers.persistence.v1:'
const MAX=1_000_000
const object=(x:unknown):x is Record<string,unknown>=>typeof x==='object'&&x!==null&&!Array.isArray(x)
const str=(x:unknown):x is string=>typeof x==='string'
const nonempty=(x:unknown):x is string=>str(x)&&x.trim().length>0
const uint=(x:unknown):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0
const timestamp=(x:unknown)=>str(x)&&Number.isFinite(Date.parse(x))
const nullableTime=(x:unknown)=>x===null||timestamp(x)
const oneOf=(x:unknown,values:readonly string[])=>str(x)&&values.includes(x)
const list=(x:unknown,check:(v:unknown)=>boolean,max=512)=>Array.isArray(x)&&x.length<=max&&x.every(check)
const invId=(x:unknown):x is string=>str(x)&&/^INV-[1-9]\d{0,9}$/.test(x)
const reference=(x:unknown,kind?:string)=>object(x)&&nonempty(x.id)&&oneOf(x.kind,kind?[kind]:entityKinds)
const refs=(x:unknown,kind?:string)=>list(x,r=>reference(r,kind))
const scope=(x:unknown)=>object(x)&&invId(x.investigationId)&&x.revision===0&&x.origin==='runtime'
function entity(x:unknown):boolean {
  if(!object(x)||!nonempty(x.id)||!scope(x.scope))return false
  switch(x.kind){
    case 'intent':return nonempty(x.text)&&refs(x.obligationRefs,'obligation')
    case 'branch':return nonempty(x.label)&&x.parentRef===null
    case 'operation':return oneOf(x.operator,operatorIds)&&['Understand','Verify','Compose'].includes(String(x.operator))&&nonempty(x.title)&&refs(x.inputRefs)&&refs(x.outputRefs)&&refs(x.dependsOn,'operation')&&reference(x.branchRef,'branch')&&(x.parameters===null||x.parameters==='input-length')
    case 'knowledge':return x.knowledgeKind==='observation'&&str(x.text)&&x.epistemic==='unassessed'&&x.validity==='current'&&x.humanPinned===false&&Array.isArray(x.evidenceRefs)&&x.evidenceRefs.length===0
    case 'response':return x.stage==='materialized'&&nonempty(x.text)&&refs(x.refs)&&x.publication==='draft'
    case 'execution':return reference(x.operationRef,'operation')&&uint(x.attempt)&&x.attempt>0&&oneOf(x.state,executionStates)&&nullableTime(x.startedAt)&&nullableTime(x.endedAt)&&(x.error===null||str(x.error))&&(x.usage===null||object(x.usage)&&x.usage.inputTokens===0&&x.usage.outputTokens===0&&x.usage.costUsd===0&&uint(x.usage.durationMs))
    default:return false // This checkpoint codec is restricted to the deterministic runtime.
  }
}
function event(x:unknown):boolean {
  if(!object(x)||x.schemaVersion!==1||!scope(x.scope)||!nonempty(x.eventId)||!uint(x.sequence)||!timestamp(x.occurredAt)||!nonempty(x.correlationId)||!(x.causationId===null||nonempty(x.causationId)))return false
  return x.type==='entity.recorded'?reference(x.ref):x.type==='execution.transitioned'&&reference(x.executionRef,'execution')&&oneOf(x.from,executionStates)&&oneOf(x.to,executionStates)
}
export function decodeWorkspace(raw:unknown):InvestigationWorkspace {
  if(!object(raw)||raw.schemaVersion!==1||!object(raw.workspace))throw Error('Formato de biblioteca incompatible')
  const w=raw.workspace
  if(!invId(w.activeId)||!uint(w.nextId)||w.nextId<2||!Array.isArray(w.investigations)||!w.investigations.length||w.investigations.length>1000)throw Error('Biblioteca inválida')
  const ids=new Set<string>()
  for(const i of w.investigations){if(!object(i)||!invId(i.id)||ids.has(i.id)||!nonempty(i.title)||!str(i.draft)||!(i.intention===null||nonempty(i.intention))||typeof i.example!=='boolean'||Number(i.id.slice(4))>=w.nextId)throw Error('Investigación inválida');ids.add(i.id)}
  if(!ids.has(w.activeId))throw Error('Investigación activa inexistente')
  return w as unknown as InvestigationWorkspace
}
export function decodeCheckpoint(raw:unknown,investigationId:string,mode:RunMode):Checkpoint {
  if(!object(raw)||raw.schemaVersion!==1||raw.mode!==mode||!timestamp(raw.savedAt)||!object(raw.run))throw Error('Formato de checkpoint incompatible')
  const r=raw.run,s=r.snapshot
  if(!nonempty(r.id)||!object(s)||s.schemaVersion!==1||!scope(s.scope)||!object(s.scope)||s.scope.investigationId!==investigationId||s.budget!==null||!list(s.entities,entity)||!list(r.events,event))throw Error('Checkpoint local inválido')
  const run=r as unknown as LocalRun
  if(validateSnapshot(run.snapshot).length||validateEventStream(run.events,run.snapshot.scope).length)throw Error('Referencias o secuencia inválidas')
  const index=new Map(run.snapshot.entities.map(e=>[refKey(e),e])), recorded=new Set<string>(), states=new Map<string,string>()
  for(const e of run.events){
    if(e.correlationId!==run.id||e.eventId!==`${run.id}:event:${e.sequence}`||e.causationId!==(e.sequence===1?null:run.events[e.sequence-2].eventId))throw Error('Identidad de evento inconsistente')
    if(e.type==='entity.recorded'){const k=refKey(e.ref);if(recorded.has(k)||!index.has(k))throw Error('Registro de entidad inconsistente');recorded.add(k);if(e.ref.kind==='execution')states.set(k,'pending')}
    else if(e.type==='execution.transitioned'){const k=refKey(e.executionRef);if(states.get(k)!==e.from)throw Error('Historial de ejecución inconsistente');states.set(k,e.to)}
  }
  if(recorded.size!==index.size||run.snapshot.entities.some(e=>e.kind==='execution'&&states.get(refKey(e))!==e.state))throw Error('Snapshot y acontecimientos no coinciden')
  if(index.get('intent:input')?.kind!=='intent'||index.get('branch:main')?.kind!=='branch')throw Error('Faltan entidades de base')
  const operations=run.snapshot.entities.filter(e=>e.kind==='operation')
  const expected=mode==='manual'?['understand','verify','compose']:['understand','measure','verify','compose']
  if(operations.length!==expected.length||expected.some(id=>!operations.some(e=>e.id===id))||operations.some(op=>!run.snapshot.entities.some(e=>e.kind==='execution'&&e.operationRef.id===op.id)))throw Error('Plan incompatible')
  return raw as unknown as Checkpoint
}
function read<T>(store:StoragePort,key:string,decode:(raw:unknown)=>T):Load<T>{try{const raw=store.getItem(key);if(raw===null)return {status:'empty',raw:null};if(raw.length>MAX)throw Error('Registro demasiado grande');return {status:'ok',raw,value:decode(JSON.parse(raw))}}catch(e){return {status:'error',message:e instanceof Error?e.message:'Almacenamiento inaccesible'}}}
function write<T>(store:StoragePort,key:string,value:unknown,expectedRaw:string|null,decode:(raw:unknown)=>T):Load<T>{try{const raw=JSON.stringify(value);if(raw.length>MAX)throw Error('Registro supera el límite local');const validated=decode(JSON.parse(raw));if(store.getItem(key)!==expectedRaw)throw Error('El registro cambió en otra sesión; recarga antes de guardar');store.setItem(key,raw);return {status:'ok',raw,value:validated}}catch(e){return {status:'error',message:e instanceof Error?e.message:'No se pudo guardar'}}}
const workspaceKey=PREFIX+'workspace'
function checkpointKey(id:string,mode:RunMode){if(!invId(id))throw Error('Identidad de investigación inválida');return PREFIX+`checkpoint:${id}:${mode}`}
export const loadWorkspace=(store:StoragePort)=>read(store,workspaceKey,decodeWorkspace)
export const saveWorkspace=(store:StoragePort,workspace:InvestigationWorkspace,expectedRaw:string|null)=>write(store,workspaceKey,{schemaVersion:1,workspace},expectedRaw,decodeWorkspace)
export const initialWorkspace=(loaded:Load<InvestigationWorkspace>)=>loaded.status==='ok'?loaded.value:createWorkspace()
export function loadCheckpoint(store:StoragePort,id:string,mode:RunMode):Load<Checkpoint>{return read(store,checkpointKey(id,mode),raw=>decodeCheckpoint(raw,id,mode))}
export function saveCheckpoint(store:StoragePort,id:string,mode:RunMode,run:LocalRun,expectedRaw:string|null,now=()=>new Date().toISOString()):Load<Checkpoint>{return write(store,checkpointKey(id,mode),{schemaVersion:1,mode,savedAt:now(),run},expectedRaw,raw=>decodeCheckpoint(raw,id,mode))}
// Access is lazy: blocked storage and quota errors are handled by the repository.
export const browserStorage:StoragePort={getItem:key=>window.localStorage.getItem(key),setItem:(key,value)=>window.localStorage.setItem(key,value)}
