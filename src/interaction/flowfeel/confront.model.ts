import { resolveTarget } from './interaction.model'
import type { CognitiveInteraction, InputSource, InteractionTarget } from './interaction.model'
import { sameTarget } from '../selection.model'
import type { SelectionTarget } from '../selection.model'
import { startPenetration } from './penetration.model'
import type { DetachShelf } from './detach.model'

export type ConfrontPair = readonly [SelectionTarget | null, SelectionTarget | null]
export const emptyPair = (): ConfrontPair => [null, null]
export function candidatesFor(target: InteractionTarget | null, pieces: DetachShelf, investigationId: string): InteractionTarget[] {
  const candidates = [target, ...pieces.filter(p=>p.investigationId===investigationId && p.scope==='synthetic-lab').map(p=>resolveTarget(p.origin))]
  const result: InteractionTarget[] = []
  for (const candidate of candidates) {
    const canonical=resolveTarget(candidate)
    if(canonical && !result.some(r=>sameTarget(r,canonical))) result.push(canonical)
  }
  return result
}
export function placeTarget(pair: ConfrontPair, slot: 0|1, target: SelectionTarget): ConfrontPair {
  const canonical=resolveTarget(target)
  if(!canonical || sameTarget(pair[slot===0?1:0],canonical))return pair
  const value={surface:canonical.surface,id:canonical.id}
  return slot===0?[value,pair[1]]:[pair[0],value]
}
export function removeTarget(pair: ConfrontPair, slot:0|1):ConfrontPair {return slot===0?[null,pair[1]]:[pair[0],null]}
export function resolvePair(pair: ConfrontPair): readonly [InteractionTarget,InteractionTarget] | null {
  const a=resolveTarget(pair[0]),b=resolveTarget(pair[1]);return a&&b&&!sameTarget(a,b)?[a,b]:null
}
export function previewConfront(pair:ConfrontPair,investigationId:string,source:InputSource):CognitiveInteraction|null {
  const targets=resolvePair(pair)
  if(!targets || !investigationId.trim())return null
  return {schemaVersion:1,verb:'confront',investigationId,targets:targets.map(t=>({surface:t.surface,id:t.id,refs:[...t.refs]})),mode:'preview',source,scope:'synthetic-lab'}
}
export function commitConfront(preview:CognitiveInteraction,pair:ConfrontPair,investigationId:string):CognitiveInteraction|null {
  const expected=previewConfront(pair,investigationId,preview.source)
  if(!expected || preview.schemaVersion!==1 || preview.verb!=='confront' || preview.mode!=='preview' || preview.scope!=='synthetic-lab' || preview.investigationId!==investigationId || preview.targets.length!==2 || !(['mouse','touch','pen','keyboard','button'] as string[]).includes(preview.source))return null
  if(!expected.targets.every((t,i)=>{const p=preview.targets[i];return p&&t.surface===p.surface&&t.id===p.id&&t.refs.length===p.refs.length&&t.refs.every((r,j)=>r===p.refs[j])}))return null
  return {...expected,mode:'commit'}
}
export interface CrossLink {from:string;to:string;relation:string;direction:'A→B'|'B→A'}
export interface ReferenceDetail {id:string;kind:string;title:string;text:string}
export interface Comparison {
  shared: readonly string[]; onlyA: readonly string[]; onlyB: readonly string[];
  detailsA: readonly ReferenceDetail[]; detailsB: readonly ReferenceDetail[];
  links: readonly CrossLink[]; observation: string | null; limits: readonly string[]
}
/** Structural comparison only. Absence of a direct relation is not evidence of independence. */
export function comparePair(pair:ConfrontPair):Comparison|null {
  const targets=resolvePair(pair);if(!targets)return null
  const [a,b]=targets, da=startPenetration(a),db=startPenetration(b)
  if(!da||!db)return null
  const shared=a.refs.filter(r=>b.refs.includes(r)),onlyA=a.refs.filter(r=>!b.refs.includes(r)),onlyB=b.refs.filter(r=>!a.refs.includes(r))
  const links:CrossLink[]=[]
  for(const [from,to,direction] of [[onlyA,onlyB,'A→B'],[onlyB,onlyA,'B→A']] as const) {
    for(const ref of from)for(const edge of da.entries[ref]?.links??[])if(to.includes(edge.to))links.push({from:ref,to:edge.to,relation:edge.relation,direction})
  }
  const detail=(refs:readonly string[],entries:typeof da.entries):ReferenceDetail[]=>refs.map(id=>{const e=entries[id];return {id,kind:e.kind,title:e.title,text:e.text}})
  let observation:string|null=null
  if(a.refs.length===1&&b.refs.length===1&&[a.refs[0],b.refs[0]].includes('P1')&&[a.refs[0],b.refs[0]].includes('P2')) observation=`Según los supuestos ficticios, A (${a.refs[0]}) representa ${a.refs[0]==='P1'?'1 llamada':'3 llamadas'} y B (${b.refs[0]}) representa ${b.refs[0]==='P1'?'1 llamada':'3 llamadas'}. Diferencia absoluta: 2 llamadas. No demuestra menor costo ni mejor calidad.`
  return {shared,onlyA,onlyB,detailsA:detail(a.refs,da.entries),detailsB:detail(b.refs,db.entries),links,observation,limits:['Coincidencia de referencias ≠ equivalencia semántica. Referencias exclusivas ≠ contradicción.','Solo se muestran relaciones directas explícitas del caso simulado; no se infieren relaciones nuevas.','Sin fuentes externas ni mediciones reales de costo, latencia o calidad.']}
}
