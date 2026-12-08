import { makePreview, recordTrial, resolveTarget } from './interaction.model'
import type { CognitiveInteraction, InputSource, InteractionTarget } from './interaction.model'
import type { SelectionTarget } from '../selection.model'
import { startPenetration } from './penetration.model'

/** References, never a new verified claim or a copy of the reasoning graph. */
export interface DetachedPiece {
  readonly id: string
  readonly investigationId: string
  readonly origin: SelectionTarget
  readonly label: string
  readonly refs: readonly string[]
  readonly scope: 'synthetic-lab'
}
export type DetachShelf = readonly DetachedPiece[]
export function previewDetach(target: InteractionTarget | null, investigationId: string, source: InputSource): CognitiveInteraction | null {
  if (!target) return null
  return makePreview('detach', target, investigationId, source)
}
export function pieceFromCommand(command: CognitiveInteraction, investigationId: string): DetachedPiece | null {
  if (command.verb !== 'detach' || command.mode !== 'commit' || command.investigationId !== investigationId) return null
  const first = command.targets[0]
  if (!first) return null
  const target = resolveTarget(first)
  if (!target || !recordTrial({...command, mode:'preview'},target,investigationId) || !startPenetration(target)) return null
  return {id: `${target.surface}:${target.id}`, investigationId, origin:{surface:target.surface,id:target.id}, label:target.label, refs:[...target.refs], scope:'synthetic-lab'}
}
export function addPiece(shelf: DetachShelf, command: CognitiveInteraction, investigationId: string): DetachShelf {
  const piece = pieceFromCommand(command, investigationId)
  if (!piece || shelf.some(p => p.id === piece.id) || shelf.some(p => p.investigationId !== investigationId)) return shelf
  return [...shelf,piece]
}
export function removePiece(shelf: DetachShelf, id: string): DetachShelf {
  return shelf.some(p=>p.id===id) ? shelf.filter(p=>p.id!==id) : shelf
}
export function withinDropZone(x:number,y:number,rect:{left:number;right:number;top:number;bottom:number}):boolean {
  return x>=rect.left && x<=rect.right && y>=rect.top && y<=rect.bottom
}
