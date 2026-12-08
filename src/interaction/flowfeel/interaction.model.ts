import { refsFor, selectionLabel } from '../selection.model'
import type { SelectionTarget } from '../selection.model'

export type CognitiveVerb = 'penetrate' | 'detach' | 'confront' | 'stretch' | 'pin' | 'resume'
export type InputSource = 'mouse' | 'touch' | 'pen' | 'keyboard' | 'button'
export interface InteractionTarget extends SelectionTarget { label: string; refs: readonly string[] }
export interface VerbDefinition { id: CognitiveVerb; label: string; description: string; targetCount: number; build: string }
export const verbs: readonly VerbDefinition[] = [
  { id:'penetrate', label:'Penetrar', description:'Explorar la profundidad de un objeto.', targetCount:1, build:'v0.7' },
  { id:'detach', label:'Desprender', description:'Extraer una referencia sin destruir el original.', targetCount:1, build:'v0.8' },
  { id:'confront', label:'Enfrentar', description:'Comparar dos objetos.', targetCount:2, build:'v0.9' },
  { id:'stretch', label:'Tensar', description:'Proponer mayor esfuerzo de investigación.', targetCount:1, build:'v0.10' },
  { id:'pin', label:'Fijar', description:'Proteger una decisión de manera deliberada.', targetCount:1, build:'v0.11' },
  { id:'resume', label:'Retomar', description:'Recuperar un estado anterior.', targetCount:1, build:'v0.12' },
]
export function resolveTarget(target: SelectionTarget | null): InteractionTarget | null {
  if (!target) return null
  const refs = refsFor(target)
  return refs?.length ? { ...target, label:selectionLabel(target), refs:[...refs] } : null
}
export function eligibility(verb: CognitiveVerb, target: InteractionTarget | null): string | null {
  if (!target) return 'Selecciona un objeto del caso simulado.'
  if (verb === 'confront') return 'Requiere dos objetos; utiliza el comparador Enfrentar.'
  if (verb === 'resume') return 'Requiere un punto de retorno; utiliza el historial Retomar.'
  if (verb === 'detach' && target.surface === 'live') return 'Selecciona una referencia de respuesta o razonamiento.'
  if (verb === 'stretch' && !target.refs.includes('U1')) return 'Selecciona una referencia a la incógnita U1.'
  if (verb === 'pin' && target.surface === 'live') return 'Selecciona una idea o restricción, no una operación.'
  return null
}
export interface CognitiveInteraction {
  schemaVersion: 1
  verb: CognitiveVerb
  investigationId: string
  targets: readonly { surface: SelectionTarget['surface']; id: string; refs: readonly string[] }[]
  mode: 'preview' | 'commit'
  source: InputSource
  scope: 'synthetic-lab'
}
export function makePreview(verb: CognitiveVerb, target: InteractionTarget, investigationId: string, source: InputSource): CognitiveInteraction | null {
  if (eligibility(verb,target) || !investigationId.trim()) return null
  return { schemaVersion:1, verb, investigationId, targets:[{surface:target.surface,id:target.id,refs:[...target.refs]}], mode:'preview',source,scope:'synthetic-lab' }
}
export function recordTrial(preview: CognitiveInteraction, target: InteractionTarget, investigationId: string): CognitiveInteraction | null {
  const first = preview.targets[0]
  if (preview.mode !== 'preview' || preview.scope !== 'synthetic-lab' || preview.investigationId !== investigationId || preview.targets.length !== 1 || !first || first.id !== target.id || first.surface !== target.surface || first.refs.length !== target.refs.length || first.refs.some((ref,i)=>ref!==target.refs[i]) || eligibility(preview.verb,target)) return null
  return {...preview,mode:'commit'}
}

export const DRAG_THRESHOLD = 12
export const MAX_TRAVEL = 80
export interface GestureSession { pointerId: number; startX: number; startY: number; distance: number; activated: boolean }
export function startGesture(pointerId:number,x:number,y:number): GestureSession { return {pointerId,startX:x,startY:y,distance:0,activated:false} }
export function moveGesture(session:GestureSession,pointerId:number,x:number,y:number): GestureSession {
  if (session.pointerId!==pointerId) return session
  const distance = Math.hypot(x-session.startX,y-session.startY)
  return {...session,distance,activated:distance>=DRAG_THRESHOLD}
}
export function gestureProgress(session:GestureSession|null) { return session ? Math.min(1,session.distance/MAX_TRAVEL) : 0 }
export function finishGesture(session:GestureSession|null,pointerId:number, cancelled=false) { return !!session && session.pointerId===pointerId && session.activated && !cancelled }
