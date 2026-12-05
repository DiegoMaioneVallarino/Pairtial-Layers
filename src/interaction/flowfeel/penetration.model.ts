import { nodes, operations, stages } from '../../shared/fixtures/threeSurfaces'
import { refsFor, selectionLabel } from '../selection.model'
import type { SelectionTarget } from '../selection.model'

export interface DepthLink { to: string; relation: string }
export interface DepthEntry {
  id: string
  kind: string
  title: string
  text: string
  links: readonly DepthLink[]
}
export interface DepthSession {
  entries: Readonly<Record<string, DepthEntry>>
  path: readonly string[]
}
const link = (to:string, relation:string):DepthLink => ({to,relation})

/** Explicit provenance for the synthetic fixture. The display graph is not a proof graph. */
const connections: Record<string, readonly DepthLink[]> = {
  C1: [link('I1','Inferencia que la sustenta'),link('U1','Límite de la conclusión (no es una premisa)')],
  I1: [link('P1','Premisa conjunta'),link('P2','Premisa conjunta')],
  P1: [link('origin:P1','Origen del supuesto')],
  P2: [link('origin:P2','Origen del supuesto')],
  U1: [link('missing:U1','Evidencia pendiente')],
}
const fixtureEntries: Record<string, DepthEntry> = {}
for (const node of nodes) {
  fixtureEntries[node.id] = { id:node.id, kind:node.kind, title:node.label, text:node.detail, links:connections[node.id] ?? [] }
}
for (const id of ['P1','P2'] as const) {
  const node = nodes.find(n=>n.id===id)!
  fixtureEntries[`origin:${id}`] = {id:`origin:${id}`,kind:'Origen simulado · no evidencia externa',title:`Fragmento original de ${id}`,text:node.detail,links:[]}
}
fixtureEntries['missing:U1'] = {id:'missing:U1',kind:'Sin evidencia disponible',title:'Límite de exploración',text:'El escenario no contiene mediciones de tokens, costo, latencia ni calidad. No se puede seguir hasta una fuente real: habría que realizar el experimento.',links:[]}
for (const [i,text] of stages[0].items.entries()) {
  const id=`O${i+1}`
  fixtureEntries[id] = {id,kind:'Obligación simulada',title:text,text:'Requisito del contrato ficticio; no constituye una conclusión ni una evidencia.',links:[link(`origin:${id}`,'Origen de la obligación')]}
  fixtureEntries[`origin:${id}`] = {id:`origin:${id}`,kind:'Origen simulado',title:'Contrato de satisfacción del caso',text,links:[]}
}
export function startPenetration(target:SelectionTarget|null):DepthSession|null {
  if (!target) return null
  const refs=refsFor(target)
  if (!refs?.length || refs.some(id=>!Object.hasOwn(fixtureEntries,id))) return null
  if (target.surface==='reasoning') return {entries:fixtureEntries,path:[target.id]}
  const op=target.surface==='live'?operations.find(o=>o.id===target.id):undefined
  const root:DepthEntry={id:'selection',kind:op?'Operación simulada':'Fragmento de respuesta',title:selectionLabel(target),text:op?`${op.operator} · ${op.status}. ${op.description}`:'Objeto seleccionado del mensaje de ejemplo. Sus referencias directas permiten explorar el significado y sus límites.',links:refs.map(id=>link(id,'Referencia directa (no implica respaldo)'))}
  return {entries:{...fixtureEntries,selection:root},path:[root.id]}
}
export function currentDepth(session:DepthSession):DepthEntry {return session.entries[session.path[session.path.length-1]]!}
export function descend(session:DepthSession,to:string):DepthSession {
  if (!currentDepth(session).links.some(l=>l.to===to) || !Object.hasOwn(session.entries,to) || session.path.includes(to)) return session
  return {...session,path:[...session.path,to]}
}
export function ascend(session:DepthSession,index=session.path.length-2):DepthSession {
  if (!Number.isInteger(index) || index<0 || index>=session.path.length-1) return session
  return {...session,path:session.path.slice(0,index+1)}
}
