import { refKey, validateSnapshot } from '../contracts'
import { confirmAssembly, prepareAssembly } from './responseAssembly'
import type { ResponseAssembly } from './responseAssembly'
import { confirmSemantic } from './semanticMessage'
export type FindingCode='unassessed-proposal'|'no-document-reference'|'source-unverified'|'target-without-proposal'|'obligation-open'|'plan-not-executed'
export interface Finding {readonly id:string;readonly code:FindingCode;readonly subjectId:string;readonly text:string;readonly action:'review-block'|'review-target'|'review-plan'}
export interface VerificationReport {
 readonly schemaVersion:1;readonly assembly:ResponseAssembly;readonly integrity:'passed';readonly semantic:'not-evaluated';readonly factual:'not-evaluated';readonly findings:readonly Finding[];readonly targets:readonly {id:string;proposalIds:readonly string[];status:'proposal-present'|'no-proposal'}[];readonly removableIds:readonly string[]
}
export function canonicalAssembly(input:ResponseAssembly):ResponseAssembly {
 if(input.schemaVersion!==1||input.status!=='human-reviewed-draft')throw new Error('ResponseAssembly confirmado requerido')
 const rebuilt=confirmAssembly(input.draft,true)
 if(JSON.stringify(rebuilt)!==JSON.stringify(input)||validateSnapshot(rebuilt.snapshot).length)throw new Error('Ensamblaje alterado o inválido')
 return rebuilt
}
export function auditAssembly(input:ResponseAssembly):VerificationReport {
 const assembly=canonicalAssembly(input),message=assembly.draft.message,plan=message.draft.plan,findings:Finding[]=[]
 const add=(code:FindingCode,subjectId:string,text:string,action:Finding['action'])=>findings.push({id:`${code}:${subjectId}`,code,subjectId,text,action})
 const proposals=message.blocks.filter(b=>b.status==='unassessed-proposal')
 const substantive=proposals.filter(b=>b.role==='thesis'||b.role==='claim'||b.role==='argument')
 for(const b of message.blocks){
  if(b.status==='source-report')add('source-unverified',b.id,'Cita conservada; autenticidad, pertinencia y verdad no evaluadas.','review-block')
  if(b.status==='unassessed-proposal'){
   add('unassessed-proposal',b.id,'Propuesta sin evaluación semántica o factual.','review-block')
   if(!b.knowledgeRefs.length)add('no-document-reference',b.id,'No cita átomos documentales. Puede ser razonamiento válido; requiere evaluación.','review-block')
  }
 }
 const targets=plan.draft.targets.map(t=>{const proposalIds=substantive.filter(b=>b.targetIds.includes(t.id)).map(b=>b.id);if(!proposalIds.length)add('target-without-proposal',t.id,'No hay tesis, afirmación o argumento propuesto asociado. No equivale a demostrar incumplimiento.','review-target');return {id:t.id,proposalIds,status:proposalIds.length?'proposal-present' as const:'no-proposal' as const}})
 for(const e of assembly.snapshot.entities)if(e.kind==='obligation'&&e.status==='open')add('obligation-open',refKey(e),'Obligación abierta; no se ha comprobado su satisfacción.','review-target')
 add('plan-not-executed','reasoning-plan','Las operaciones del plan siguen siendo propuestas; esta auditoría no las ejecuta.','review-plan')
 return {schemaVersion:1,assembly,integrity:'passed',semantic:'not-evaluated',factual:'not-evaluated',findings,targets,removableIds:proposals.filter(b=>!b.mandatory).map(b=>b.id)}
}
export interface Intervention {readonly schemaVersion:1;readonly before:ResponseAssembly;readonly removeIds:readonly string[];readonly after:ResponseAssembly;readonly report:VerificationReport}
export function previewIntervention(input:ResponseAssembly,removeIds:readonly string[]):Intervention {
 const audit=auditAssembly(input)
 if(!removeIds.length||new Set(removeIds).size!==removeIds.length||removeIds.some(id=>!audit.removableIds.includes(id)))throw new Error('Selecciona únicamente propuestas opcionales presentes')
 const before=audit.assembly,m=before.draft.message,ids=m.selectedIds.filter(id=>!removeIds.includes(id)),message=confirmSemantic(m.draft,ids,true)
 const after=confirmAssembly(prepareAssembly(message,before.draft.order),true)
 return {schemaVersion:1,before,removeIds:audit.removableIds.filter(id=>removeIds.includes(id)),after,report:auditAssembly(after)}
}
export function confirmIntervention(current:ResponseAssembly,preview:Intervention,confirmed:boolean):ResponseAssembly {
 if(!confirmed)throw new Error('Confirmación requerida')
 const rebuilt=previewIntervention(current,preview.removeIds)
 if(JSON.stringify(rebuilt)!==JSON.stringify(preview))throw new Error('Intervención obsoleta o alterada')
 return rebuilt.after
}
