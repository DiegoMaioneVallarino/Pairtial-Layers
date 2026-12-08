import { eligibility, makePreview, recordTrial, resolveTarget } from './interaction.model'
import type { CognitiveInteraction, InteractionTarget, InputSource } from './interaction.model'
import type { SelectionTarget } from '../selection.model'

export const PIN_HOLD_MS = 900
export type PinPreview = CognitiveInteraction & { verb:'pin'; mode:'preview' }
export type PinConfirmation = {method:'hold'; elapsedMs:number} | {method:'explicit-confirmation'}
export type PinCommand = CognitiveInteraction & {verb:'pin'; mode:'commit'; confirmation:PinConfirmation}
export interface PinnedReference { readonly id:string; readonly investigationId:string; readonly origin:SelectionTarget; readonly label:string; readonly refs:readonly string[]; readonly status:'human-pinned'; readonly scope:'synthetic-lab'; readonly command:PinCommand }
export type PinShelf = readonly PinnedReference[]
export function holdProgress(elapsedMs:number):number {return Number.isFinite(elapsedMs)?Math.max(0,Math.min(1,elapsedMs/PIN_HOLD_MS)):0}
export function previewPin(target:InteractionTarget|null,investigationId:string,source:InputSource):PinPreview|null {
  const canonical=resolveTarget(target)
  if(!canonical||eligibility('pin',canonical)||!['mouse','touch','pen','keyboard','button'].includes(source))return null
  const preview=makePreview('pin',canonical,investigationId,source)
  return preview?{...preview,verb:'pin',mode:'preview'}:null
}
export function commitPin(preview:PinPreview,target:InteractionTarget|null,investigationId:string,confirmation:PinConfirmation):PinCommand|null {
  const canonical=resolveTarget(target)
  if(!canonical||preview.schemaVersion!==1||preview.verb!=='pin'||!previewPin(canonical,investigationId,preview.source)||!recordTrial(preview,canonical,investigationId))return null
  if(confirmation.method==='hold') {if(holdProgress(confirmation.elapsedMs)!==1||!['mouse','touch','pen','keyboard'].includes(preview.source))return null}
  else if(confirmation.method!=='explicit-confirmation'||preview.source!=='button')return null
  return {...preview,mode:'commit',confirmation:{...confirmation}}
}
export function addPin(shelf:PinShelf,command:PinCommand,investigationId:string):PinShelf {
  if(command.mode!=='commit'||command.investigationId!==investigationId||shelf.some(p=>p.investigationId!==investigationId))return shelf
  const target=resolveTarget(command.targets[0]??null)
  if(!target)return shelf
  const validated=commitPin({...command,mode:'preview'},target,investigationId,command.confirmation)
  const id=`${target.surface}:${target.id}`
  if(!validated||shelf.some(p=>p.id===id))return shelf
  return [...shelf,{id,investigationId,origin:{surface:target.surface,id:target.id},label:target.label,refs:[...target.refs],status:'human-pinned',scope:'synthetic-lab',command:validated}]
}
export function removePin(shelf:PinShelf,id:string):PinShelf {return shelf.some(p=>p.id===id)?shelf.filter(p=>p.id!==id):shelf}
