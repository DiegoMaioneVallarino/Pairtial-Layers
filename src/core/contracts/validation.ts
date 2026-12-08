import { refKey } from './domain'
import type { Entity, Ref, Scope, Snapshot } from './domain'
import type { ProtocolIssue } from './protocol'

const sameScope = (a: Scope,b: Scope) => a.investigationId===b.investigationId && a.revision===b.revision && a.origin===b.origin
const integer = (v: number) => Number.isSafeInteger(v) && v>=0
const amount = (v: number|null) => v===null || Number.isFinite(v) && v>=0
function links(e: Entity): readonly Ref[] {
  switch(e.kind) {
    case 'intent': return e.obligationRefs
    case 'obligation': case 'evidence': return []
    case 'knowledge': return e.evidenceRefs
    case 'inference': return [...e.premiseRefs,...e.conclusionRefs,...e.evidenceRefs]
    case 'operation': return [...e.inputRefs,...e.outputRefs,...e.dependsOn,e.branchRef]
    case 'execution': return [e.operationRef]
    case 'response': return e.refs
    case 'branch': return e.parentRef?[e.parentRef]:[]
  }
}
/** Referential and invariant validation for typed snapshots. External JSON decoding is a later boundary. */
export function validateSnapshot(snapshot: Snapshot): ProtocolIssue[] {
  const issues: ProtocolIssue[] = [], index = new Map<string,Entity>(), attempts = new Set<string>()
  const add = (code: string,message: string) => issues.push({code,message})
  if(snapshot.schemaVersion!==1 || !snapshot.scope.investigationId.trim() || !integer(snapshot.scope.revision)) add('scope','Invalid schema or investigation revision')
  const budget=snapshot.budget
  if(budget && (!integer(budget.maxCalls)||!integer(budget.maxTokens)||!integer(budget.maxDurationMs)||!amount(budget.maxCostUsd))) add('budget','Invalid budget')
  for(const e of snapshot.entities){
    const key=refKey(e)
    if(!e.id.trim() || index.has(key)) add('identity',`Duplicate or empty identity: ${key}`)
    index.set(key,e)
    if(!sameScope(e.scope,snapshot.scope)) add('scope',`Out-of-scope entity: ${key}`)
  }
  for(const e of snapshot.entities){
    const key=refKey(e)
    for(const r of links(e)) if(!index.has(refKey(r))) add('reference',`${key} -> missing ${refKey(r)}`)
    if(e.kind==='inference'){
      if(!e.premiseRefs.length || !e.conclusionRefs.length) add('inference',`${key}: missing premises or conclusions`)
      if(e.premiseRefs.some(p=>e.conclusionRefs.some(c=>refKey(c)===refKey(p)))) add('inference',`${key}: conclusion used as its own premise`)
    }
    if(e.kind==='knowledge' && e.epistemic==='verified' && !e.evidenceRefs.some(r=>{const ev=index.get(refKey(r));return ev?.kind==='evidence' && ev.sourceKind!=='synthetic'})) add('evidence',`${key}: verified requires non-synthetic evidence reference (necessary, not sufficient)`)
    if(e.kind==='execution'){
      const attemptKey=`${refKey(e.operationRef)}:${e.attempt}`
      if(!integer(e.attempt)||e.attempt<1||attempts.has(attemptKey)) add('attempt',`${key}: invalid or duplicate attempt`)
      attempts.add(attemptKey)
      const start=e.startedAt===null?null:Date.parse(e.startedAt), end=e.endedAt===null?null:Date.parse(e.endedAt)
      if((start!==null&&!Number.isFinite(start))||(end!==null&&!Number.isFinite(end))||(start!==null&&end!==null&&end<start)) add('time',`${key}: invalid timestamps`)
      if(e.state==='pending'&&(start!==null||end!==null)||e.state==='running'&&(start===null||end!==null)||!['pending','running'].includes(e.state)&&end===null||['verified','failed'].includes(e.state)&&start===null) add('state',`${key}: timestamps inconsistent with execution state`)
      if(e.state==='failed'&&!e.error?.trim()||!['failed','invalidated'].includes(e.state)&&e.error!==null) add('state',`${key}: inconsistent error`)
      const u=e.usage
      if(u&&(!integer(u.inputTokens)||!integer(u.outputTokens)||!integer(u.durationMs)||!amount(u.costUsd))) add('usage',`${key}: invalid usage`)
    }
  }
  // Directed cycle detection is restricted to operation dependencies and branch ancestry.
  const visited=new Set<string>(), active=new Set<string>()
  function visit(e: Entity){
    const key=refKey(e)
    if(active.has(key)){add('cycle',`Dependency cycle at ${key}`);return}
    if(visited.has(key)) return
    active.add(key)
    const next=e.kind==='operation'?e.dependsOn:e.kind==='branch'&&e.parentRef?[e.parentRef]:[]
    for(const r of next){const found=index.get(refKey(r));if(found)visit(found)}
    active.delete(key);visited.add(key)
  }
  for(const e of snapshot.entities) if(e.kind==='operation'||e.kind==='branch')visit(e)
  return issues
}
