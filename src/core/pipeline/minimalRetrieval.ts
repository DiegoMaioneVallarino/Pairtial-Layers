import { ref, validateSnapshot } from '../contracts'
import type { Evidence, Ref, Snapshot } from '../contracts'
import { confirmIntent } from './intentExtraction'
import type { IntentPacket, IntentKind } from './intentExtraction'

export interface ContextSource { readonly id:string; readonly title:string; readonly text:string }
export interface RetrievalBudget { readonly maxExcerpts:number; readonly maxChars:number }
export interface InformationNeed { readonly id:string; readonly kind:IntentKind; readonly text:string; readonly terms:readonly string[] }
export interface ContextExcerpt { readonly id:string; readonly sourceId:string; readonly start:number; readonly end:number; readonly text:string; readonly matches:readonly {needId:string; terms:readonly string[]}[] }
export interface NeedCoverage { readonly needId:string; readonly status:'lexical-match'|'budget-or-selection'|'no-match'|'no-query-terms'; readonly evidenceRefs:readonly Ref<'evidence'>[]; readonly matchedTerms:readonly string[]; readonly missingTerms:readonly string[] }
export interface RetrievalPlan { readonly schemaVersion:1; readonly intent:IntentPacket; readonly sources:readonly ContextSource[]; readonly budget:RetrievalBudget; readonly needs:readonly InformationNeed[]; readonly excerpts:readonly ContextExcerpt[]; readonly candidateCount:number; readonly candidateNeedIds:readonly string[] }
export interface ContextPacket { readonly schemaVersion:1; readonly intent:IntentPacket; readonly sources:readonly ContextSource[]; readonly budget:RetrievalBudget; readonly excerpts:readonly ContextExcerpt[]; readonly coverage:readonly NeedCoverage[]; readonly selectedChars:number; readonly status:'human-reviewed'; readonly snapshot:Snapshot }
const stop=new Set('a al algo ante como con contra cual cuando de del desde donde el ella en entre es esa ese esta este esto ha hay la las lo los me mi no nos o para pero por que se ser si sin sobre su sus te tu un una uno y ya e u incluir incluye compara analiza explica quiero necesito debe deben the a an and or to of in for on by with is are be it this that from as at not no can should must compare explain include analyze'.split(' '))
export function queryTerms(text:string):string[]{return [...new Set((text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]).filter(t=>!stop.has(t)&&(t.length>=3||/^\d+$/u.test(t))))].sort()}
function canonicalIntent(packet:IntentPacket):IntentPacket {
  if(packet.schemaVersion!==1||packet.status!=='human-reviewed')throw new Error('Se necesita un IntentPacket confirmado')
  const rebuilt=confirmIntent(packet.draft,packet.selectedIds,true)
  if(JSON.stringify(rebuilt.snapshot)!==JSON.stringify(packet.snapshot))throw new Error('Snapshot de intención alterado')
  return rebuilt
}
function checkedSources(sources:readonly ContextSource[]):ContextSource[]{
  if(sources.length>8)throw new Error('Máximo 8 fuentes en este ensayo')
  const ids=new Set<string>();return sources.map(s=>{if(!/^[A-Za-z0-9_-]{1,48}$/.test(s.id)||ids.has(s.id)||!s.title.trim()||s.title.length>160||!s.text.trim()||s.text.length>24000)throw new Error('Fuente inválida, duplicada o demasiado extensa');ids.add(s.id);return {id:s.id,title:s.title,text:s.text}})
}
// Exact UTF-16 offsets; chunks are non-overlapping, bounded, and prefer whitespace boundaries.
export function splitSource(source:ContextSource):Omit<ContextExcerpt,'matches'>[]{
  const chunks:Omit<ContextExcerpt,'matches'>[]=[];let cursor=0
  while(cursor<source.text.length){let end=Math.min(cursor+600,source.text.length)
    if(end<source.text.length){const sample=source.text.slice(cursor,end);const cut=Math.max(sample.lastIndexOf('\n'),sample.lastIndexOf(' '));if(cut>=300)end=cursor+cut+1;else if(/[\uD800-\uDBFF]/.test(source.text[end-1]))end--}
    const raw=source.text.slice(cursor,end),text=raw.trim();if(text){const start=cursor+raw.indexOf(text);chunks.push({id:`${source.id}:${start}`,sourceId:source.id,start,end:start+text.length,text})}cursor=end
  }return chunks
}
export function prepareRetrieval(packet:IntentPacket,sources:readonly ContextSource[],budget:RetrievalBudget):RetrievalPlan {
  const intent=canonicalIntent(packet),docs=checkedSources(sources)
  if(!Number.isSafeInteger(budget.maxExcerpts)||budget.maxExcerpts<1||budget.maxExcerpts>12||!Number.isSafeInteger(budget.maxChars)||budget.maxChars<100||budget.maxChars>7200)throw new Error('Presupuesto de contexto inválido')
  const needs:InformationNeed[]=intent.draft.items.filter(i=>intent.selectedIds.includes(i.id)).map(i=>({id:i.id,kind:i.kind,text:i.text,terms:queryTerms(i.text)}))
  const candidates:ContextExcerpt[]=docs.flatMap(splitSource).map(c=>{const words=new Set(queryTerms(c.text));return {...c,matches:needs.map(n=>({needId:n.id,terms:n.terms.filter(t=>words.has(t))})).filter(m=>m.terms.length>0)}}).filter(c=>c.matches.length>0)
  const remaining=[...candidates],excerpts:ContextExcerpt[]=[],covered=new Set<string>();let chars=0
  // Greedy marginal lexical coverage per character, deterministic ties. No semantic sufficiency claim.
  while(excerpts.length<budget.maxExcerpts){let best=-1,score=0,gain=0
    remaining.forEach((c,i)=>{if(chars+c.text.length>budget.maxChars)return;const g=c.matches.reduce((sum,m)=>sum+m.terms.filter(t=>!covered.has(`${m.needId}:${t}`)).length,0);const s=g/c.text.length;if(g>0&&(s>score||(s===score&&g>gain))){best=i;score=s;gain=g}})
    if(best<0)break;const c=remaining.splice(best,1)[0];excerpts.push(c);chars+=c.text.length;for(const m of c.matches)for(const t of m.terms)covered.add(`${m.needId}:${t}`)
  }
  return {schemaVersion:1,intent,sources:docs,budget:{...budget},needs,excerpts,candidateCount:candidates.length,candidateNeedIds:needs.filter(n=>candidates.some(c=>c.matches.some(m=>m.needId===n.id))).map(n=>n.id)}
}
export function retrievalCoverage(plan:RetrievalPlan,ids:readonly string[]):NeedCoverage[]{
  const chosen=plan.excerpts.filter(e=>ids.includes(e.id))
  return plan.needs.map(n=>{const relevant=chosen.filter(e=>e.matches.some(m=>m.needId===n.id));const matchedTerms=[...new Set(relevant.flatMap(e=>e.matches.find(m=>m.needId===n.id)!.terms))].sort();return {needId:n.id,status:relevant.length?'lexical-match':!n.terms.length?'no-query-terms':plan.candidateNeedIds.includes(n.id)?'budget-or-selection':'no-match',evidenceRefs:relevant.map(e=>ref('evidence',`context:${e.id}`)),matchedTerms,missingTerms:n.terms.filter(t=>!matchedTerms.includes(t))}})
}
export function confirmRetrieval(plan:RetrievalPlan,ids:readonly string[],confirmed:boolean):ContextPacket {
  if(!confirmed)throw new Error('Confirmación requerida')
  const canonical=prepareRetrieval(plan.intent,plan.sources,plan.budget)
  if(JSON.stringify(canonical)!==JSON.stringify(plan))throw new Error('Plan de recuperación alterado')
  if(new Set(ids).size!==ids.length||ids.some(id=>!canonical.excerpts.some(e=>e.id===id)))throw new Error('Selección inválida')
  const excerpts=canonical.excerpts.filter(e=>ids.includes(e.id)),scope=canonical.intent.snapshot.scope
  const evidence:Evidence[]=excerpts.map(e=>({kind:'evidence',id:`context:${e.id}`,scope,sourceKind:'document',locator:`local-document:${e.sourceId}#utf16=${e.start}:${e.end}`,excerpt:e.text}))
  const snapshot:Snapshot={...canonical.intent.snapshot,entities:[...canonical.intent.snapshot.entities,...evidence]}
  if(validateSnapshot(snapshot).length)throw new Error('Snapshot de contexto inválido')
  return {schemaVersion:1,intent:canonical.intent,sources:canonical.sources,budget:canonical.budget,excerpts,coverage:retrievalCoverage(canonical,ids),selectedChars:excerpts.reduce((n,e)=>n+e.text.length,0),status:'human-reviewed',snapshot}
}
