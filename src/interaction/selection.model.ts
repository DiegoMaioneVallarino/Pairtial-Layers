import { edges, nodes, operations, stages } from '../shared/fixtures/threeSurfaces'

export type SurfaceId = 'live' | 'response' | 'reasoning'
export type SelectionTarget = { surface: SurfaceId; id: string }
export type SelectionMark = 'primary' | 'related' | 'none'

// Explicit semantic links, not a text search or a guess from similar labels.
const itemRefs: Record<string, readonly (readonly string[])[]> = {
  intent: [['O1'], ['O2'], ['O3']],
  blueprint: [['P1','P2','O1'], ['C1','U1','O2'], ['C1','U1','O3']],
  semantic: [['P1'], ['P2'], ['C1']],
  argument: [['P1','P2'], ['I1','C1'], ['C1','U1']],
  materialized: [['P1','P2'], ['U1'], ['C1','U1']],
  final: [['C1'], ['U1']],
}
export const finalFragments = [
  { id: 'final:claim:0', text: 'En el supuesto de este caso, A requiere una llamada y B tres.', refs: ['P1','P2','C1'] },
  { id: 'final:claim:1', text: 'A es una candidata sencilla para establecer la línea base.', refs: ['C1'] },
  { id: 'final:claim:2', text: 'No podemos determinar qué opción cuesta menos o razona mejor sin medir tokens, herramientas, calidad y latencia.', refs: ['U1'] },
] as const

export const itemId = (stageId: string, index: number) => `${stageId}:item:${index}`
export function stageTargets(stageId: string): SelectionTarget[] {
  const stage = stages.find(s => s.id === stageId)
  if (!stage) return []
  return [...stage.items.map((_, i): SelectionTarget => ({ surface: 'response', id: itemId(stageId,i) })), ...(stageId === 'final' ? finalFragments.map(f => ({surface: 'response' as const, id: f.id})) : [])]
}
const responseRefs = new Map<string, readonly string[]>([
  ...stages.flatMap(stage => stage.items.map((_, i): [string, readonly string[]] => [itemId(stage.id,i), itemRefs[stage.id]?.[i] ?? []])),
  ...finalFragments.map((f): [string, readonly string[]] => [f.id, f.refs]),
])
export function refsFor(target: SelectionTarget): readonly string[] | undefined {
  switch (target.surface) {
    case 'response': return responseRefs.get(target.id)
    case 'live': return operations.find(op => op.id === target.id)?.refs
    case 'reasoning': return nodes.some(node => node.id === target.id) ? [target.id] : undefined
  }
}
export const sameTarget = (a: SelectionTarget | null, b: SelectionTarget) => a?.surface === b.surface && a.id === b.id
export function selectTarget(current: SelectionTarget | null, target: SelectionTarget): SelectionTarget | null {
  if (!refsFor(target)?.length) return current
  return sameTarget(current,target) ? null : target
}
export function directRefs(selection: SelectionTarget | null): readonly string[] {
  return selection ? refsFor(selection) ?? [] : []
}
export function graphRefs(selection: SelectionTarget | null): Set<string> {
  const refs = directRefs(selection)
  const result = new Set<string>(refs.filter(ref => nodes.some(n => n.id === ref)))
  // Expand one hop only, using the ORIGINAL anchors. No recursive flood.
  for (const [from,to] of edges) {
    if (refs.includes(from)) result.add(to)
    if (refs.includes(to)) result.add(from)
  }
  return result
}
export function markFor(selection: SelectionTarget | null, target: SelectionTarget): SelectionMark {
  if (!selection) return 'none'
  if (sameTarget(selection,target)) return 'primary'
  if (target.surface === 'reasoning') return graphRefs(selection).has(target.id) ? 'related' : 'none'
  const anchors = directRefs(selection)
  return refsFor(target)?.some(ref => anchors.includes(ref)) ? 'related' : 'none'
}
export function surfaceCount(selection: SelectionTarget | null, surface: SurfaceId): number {
  const targets: SelectionTarget[] = surface === 'response' ? stages.flatMap(stage => stageTargets(stage.id)) : surface === 'live' ? operations.map(op => ({surface,id:op.id})) : nodes.map(node => ({surface,id:node.id}))
  return targets.filter(target => markFor(selection,target) !== 'none').length
}
export function selectionLabel(target: SelectionTarget): string {
  if (target.surface === 'reasoning') return nodes.find(n=>n.id===target.id)?.label ?? target.id
  if (target.surface === 'live') return operations.find(op=>op.id===target.id)?.name ?? target.id
  const fragment = finalFragments.find(f=>f.id===target.id)
  if (fragment) return fragment.text
  const stage = stages.find(s=>target.id.startsWith(`${s.id}:item:`))
  return stage?.items[Number(target.id.split(':').at(-1))] ?? target.id
}
