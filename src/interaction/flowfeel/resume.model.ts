import { stages } from '../../shared/fixtures/threeSurfaces'
import { refsFor, sameTarget, selectTarget, selectionLabel } from '../selection.model'
import type { SelectionTarget } from '../selection.model'
import { descend, startPenetration } from './penetration.model'
import type { DepthSession } from './penetration.model'
import type { CognitiveInteraction } from './interaction.model'

export const TRAIL_LIMIT = 100
export type TrailKind = 'selection' | 'stage' | 'penetrate' | 'detach' | 'confront' | 'stretch' | 'pin' | 'checkpoint' | 'resume'
export interface ExplorationContext { readonly selection: SelectionTarget|null; readonly stageId:string; readonly depthPath:readonly string[]|null }
export interface TrailEntry { readonly id:number; readonly investigationId:string; readonly kind:TrailKind; readonly label:string; readonly context:ExplorationContext }
export interface ResumeState { readonly investigationId:string; readonly context:ExplorationContext; readonly entries:readonly TrailEntry[]; readonly nextId:number; readonly restoration:number }
export type ResumeAction = {type:'select';target:SelectionTarget}|{type:'clear'}|{type:'stage';stageId:string}|{type:'depth';target:SelectionTarget;path:readonly string[];active?:boolean}|{type:'command';command:CognitiveInteraction}|{type:'close-depth';target:SelectionTarget}|{type:'checkpoint'}|{type:'resume';id:number;investigationId:string}
const validStage=(id:string)=>stages.some(s=>s.id===id)
const stageFor=(target:SelectionTarget|null,fallback:string)=>target?.surface==='response'&&validStage(target.id.split(':')[0]!)?target.id.split(':')[0]!:fallback
export function restoreDepth(target:SelectionTarget|null,path:readonly string[]|null):DepthSession|null {
  if(!path?.length)return null
  let session=startPenetration(target)
  if(!session||session.path[0]!==path[0])return null
  for(const id of path.slice(1)){const next=descend(session,id);if(next===session)return null;session=next}
  return session
}
export function initialResume(investigationId:string):ResumeState{return {investigationId,context:{selection:null,stageId:'final',depthPath:null},entries:[],nextId:1,restoration:0}}
function copyContext(context:ExplorationContext):ExplorationContext{return {selection:context.selection?{surface:context.selection.surface,id:context.selection.id}:null,stageId:context.stageId,depthPath:context.depthPath?[...context.depthPath]:null}}
function append(state:ResumeState,kind:TrailKind,label:string,context:ExplorationContext):ResumeState {
  const snapshot=copyContext(context)
  return {...state,entries:[...state.entries,{id:state.nextId,investigationId:state.investigationId,kind,label,context:snapshot}].slice(-TRAIL_LIMIT),nextId:state.nextId+1}
}
const title=(target:SelectionTarget|null)=>target?selectionLabel(target):'Sin selección'
export function resumeReducer(state:ResumeState,action:ResumeAction):ResumeState {
  const c=state.context
  switch(action.type){
    case 'select': {const selection=selectTarget(c.selection,action.target);if(selection===c.selection)return state;const context={selection,stageId:stageFor(selection,c.stageId),depthPath:null};return append({...state,context},'selection',title(selection),context)}
    case 'clear': {if(!c.selection&&!c.depthPath)return state;const context={...c,selection:null,depthPath:null};return append({...state,context},'selection','Selección limpiada',context)}
    case 'stage': {if(!validStage(action.stageId)||action.stageId===c.stageId)return state;const context={...c,stageId:action.stageId};return append({...state,context},'stage',stages.find(s=>s.id===action.stageId)!.label,context)}
    case 'depth': {const session=restoreDepth(action.target,action.path);if(!session)return state;const context={selection:action.target,stageId:stageFor(action.target,c.stageId),depthPath:session.path};return append(action.active&&sameTarget(c.selection,action.target)?{...state,context:{...c,depthPath:session.path}}:state,'penetrate',session.entries[session.path.at(-1)!]!.title,context)}
    case 'close-depth': return sameTarget(c.selection,action.target)&&c.depthPath?{...state,context:{...c,depthPath:null}}:state
    case 'command': {const cmd=action.command;if(cmd.investigationId!==state.investigationId||cmd.scope!=='synthetic-lab'||cmd.mode!=='commit'||cmd.schemaVersion!==1||!(['detach','confront','stretch','pin'] as string[]).includes(cmd.verb)||cmd.targets.length!==(cmd.verb==='confront'?2:1))return state; if(cmd.targets.some(t=>{const refs=refsFor(t);return !refs?.length||refs.length!==t.refs.length||refs.some((r,i)=>r!==t.refs[i])}))return state;const selection={surface:cmd.targets[0]!.surface,id:cmd.targets[0]!.id};const context={selection,stageId:stageFor(selection,c.stageId),depthPath:null};return append(state,cmd.verb as TrailKind,cmd.targets.map(t=>selectionLabel(t)).join(' ↔ '),context)}
    case 'checkpoint': return append(state,'checkpoint',title(c.selection),c)
    case 'resume': {if(action.investigationId!==state.investigationId)return state;const entry=state.entries.find(e=>e.id===action.id&&e.investigationId===state.investigationId);if(!entry)return state;const snapshot=entry.context;if(!validStage(snapshot.stageId)||(snapshot.selection&&!refsFor(snapshot.selection)?.length)||(snapshot.depthPath&&!restoreDepth(snapshot.selection,snapshot.depthPath)))return state;const context=copyContext(snapshot);return append({...state,context,restoration:state.restoration+1},'resume',`Retomado #${entry.id} · ${entry.label}`,context)}
  }
}
export const trailLabels:Record<TrailKind,string>={selection:'Selección',stage:'Estado de respuesta',penetrate:'Penetrar',detach:'Desprender',confront:'Enfrentar',stretch:'Tensar',pin:'Fijar',checkpoint:'Punto de retorno',resume:'Retomar'}
export const motionPresets=[{id:'quick',label:'Rápido',duration:120},{id:'fluid',label:'Fluido',duration:240},{id:'deliberate',label:'Deliberado',duration:420},{id:'none',label:'Sin movimiento',duration:0}] as const
