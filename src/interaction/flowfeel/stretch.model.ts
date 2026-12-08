import { eligibility, makePreview, recordTrial, resolveTarget } from './interaction.model'
import type { CognitiveInteraction, InputSource, InteractionTarget } from './interaction.model'

export type EffortBand = 'light' | 'contrast' | 'deep'
export interface PlannedStep { id: string; label: string; operator: string }
const steps: readonly PlannedStep[] = [
  {id:'scope',label:'Precisar qué falta medir en U1',operator:'Inspect'},
  {id:'context',label:'Recuperar contexto de los diseños A y B',operator:'Retrieve'},
  {id:'compare',label:'Diseñar una comparación con presupuesto equivalente',operator:'Compare'},
  {id:'challenge',label:'Buscar explicaciones alternativas y objeciones',operator:'Challenge'},
  {id:'measure',label:'Proponer mediciones de costo, latencia y calidad',operator:'Verify'},
  {id:'reconcile',label:'Reconciliar resultados y límites de evidencia',operator:'Reconcile'},
]
export function normalizeEffort(value:number):number {return Number.isFinite(value)?Math.max(0,Math.min(100,Math.round(value))):0}
export function effortFromDrag(distance:number):number {return normalizeEffort((distance-12)/108*100)}
export function describeEffort(value:number) {
  const effort=normalizeEffort(value)
  const band:EffortBand=effort<30?'light':effort<65?'contrast':'deep'
  return {effort,band,steps:steps.slice(0,band==='light'?2:band==='contrast'?4:6)}
}
export interface StretchCommand extends CognitiveInteraction {verb:'stretch'; effort:number; focusRef:'U1'; band:EffortBand; plannedStepIds:readonly string[]}
export function previewStretch(target:InteractionTarget|null, investigationId:string, effort:number, source:InputSource):StretchCommand|null {
  const canonical=resolveTarget(target)
  if(!canonical||eligibility('stretch',canonical)||!Number.isInteger(effort)||effort<0||effort>100||!['mouse','touch','pen','keyboard','button'].includes(source))return null
  const base=makePreview('stretch',canonical,investigationId,source)
  if(!base)return null
  const plan=describeEffort(effort)
  return {...base,verb:'stretch',focusRef:'U1',effort,band:plan.band,plannedStepIds:plan.steps.map(s=>s.id)}
}
export function commitStretch(preview:StretchCommand,target:InteractionTarget|null,investigationId:string):StretchCommand|null {
  const canonical=resolveTarget(target)
  const expected=previewStretch(canonical,investigationId,preview.effort,preview.source)
  if(!canonical||!expected||preview.schemaVersion!==1||preview.verb!=='stretch'||preview.focusRef!=='U1'||preview.band!==expected.band||preview.plannedStepIds.length!==expected.plannedStepIds.length||preview.plannedStepIds.some((id,i)=>id!==expected.plannedStepIds[i])||!recordTrial(preview,canonical,investigationId))return null
  return {...expected,mode:'commit'}
}
// Only local intent, never a scheduler change. Keep one reversible request per active case.
export interface StretchHistory { current:StretchCommand|null; previous:StretchCommand|null }
export const emptyStretch = ():StretchHistory=>({current:null,previous:null})
export function registerStretch(history:StretchHistory,command:StretchCommand):StretchHistory {
  const canonical=resolveTarget(command.targets[0]??null)
  const validated=command.mode==='commit'?commitStretch({...command,mode:'preview'},canonical,command.investigationId):null
  if(!validated||history.current&&history.current.investigationId!==command.investigationId)return history
  return {current:validated,previous:history.current}
}
export function undoStretch(history:StretchHistory):StretchHistory {return {current:history.previous,previous:null}}
