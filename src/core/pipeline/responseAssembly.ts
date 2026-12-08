import { ref, refKey, validateSnapshot } from '../contracts'
import type { Ref, ResponseComponent, Snapshot } from '../contracts'
import { confirmSemantic } from './semanticMessage'
import type { SemanticMessage, SemanticRole, SemanticBlock } from './semanticMessage'

export type AssemblyOrder = 'answer-first' | 'evidence-first'
export interface AssemblyPart {
 readonly id:string; readonly semanticId:string; readonly role:SemanticRole
 readonly text:string; readonly status:SemanticBlock['status']; readonly mandatory:boolean
 readonly targetIds:readonly string[]; readonly refs:readonly Ref[]
}
export interface AssemblyDraft {
 readonly schemaVersion:1; readonly message:SemanticMessage; readonly order:AssemblyOrder
 readonly parts:readonly AssemblyPart[]; readonly text:string
}
export interface ResponseAssembly {
 readonly schemaVersion:1; readonly draft:AssemblyDraft; readonly status:'human-reviewed-draft'
 readonly snapshot:Snapshot
}
const orders:Record<AssemblyOrder,readonly SemanticRole[]>={
 'answer-first':['thesis','claim','argument','evidence','uncertainty','requirement'],
 'evidence-first':['evidence','thesis','claim','argument','uncertainty','requirement']
}
export const assemblyLabels:Record<SemanticRole,string>={thesis:'Tesis propuesta',claim:'Afirmación propuesta',argument:'Argumento propuesto',evidence:'Cita documental',uncertainty:'Límites e incógnitas',requirement:'Objetivo o requisito abierto'}
export const assemblyStatus:Record<SemanticBlock['status'],string>={'source-report':'Cita de fuente sin verificar','open':'Pendiente de evaluación','unassessed-proposal':'Propuesta sin evaluar'}
export const assemblyNotice='Borrador experimental: no constituye una respuesta verificada. Las operaciones del plan no se han ejecutado y las obligaciones permanecen abiertas.'
export function canonicalMessage(message:SemanticMessage):SemanticMessage {
 if(message.schemaVersion!==1||message.status!=='human-reviewed')throw new Error('SemanticMessage confirmado requerido')
 const rebuilt=confirmSemantic(message.draft,message.selectedIds,true)
 if(JSON.stringify(rebuilt)!==JSON.stringify(message))throw new Error('SemanticMessage alterado')
 return rebuilt
}
export function formatPart(part:AssemblyPart):string {
 return `${assemblyLabels[part.role]} · ${assemblyStatus[part.status]}\n${part.text}\n[${part.semanticId}; objetivos: ${part.targetIds.join(', ')||'sin asociación'}; referencias: ${part.refs.map(refKey).join(', ')}]`
}
export function prepareAssembly(input:SemanticMessage,order:AssemblyOrder='answer-first'):AssemblyDraft {
 const message=canonicalMessage(input)
 if(order!=='answer-first'&&order!=='evidence-first')throw new Error('Orden inválido')
 const index=new Map(message.snapshot.entities.map(e=>[refKey(e),e]))
 const parts:AssemblyPart[]=orders[order].flatMap(role=>message.blocks.filter(b=>b.role===role).map(b=>{
  const semanticRef=ref('response',`semantic:${b.id}`),entity=index.get(refKey(semanticRef))
  if(entity?.kind!=='response'||entity.stage!=='semantic'||entity.text!==b.text||entity.publication!=='draft')throw new Error('Componente semántico incompatible')
  return {id:`assembly:${b.id}`,semanticId:b.id,role:b.role,text:b.text,status:b.status,mandatory:b.mandatory,targetIds:b.targetIds,refs:[semanticRef,...entity.refs]}
 }))
 const text=[assemblyNotice,...parts.map(formatPart)].join('\n\n')
 return {schemaVersion:1,message,order,parts,text}
}
export function confirmAssembly(draft:AssemblyDraft,confirmed:boolean):ResponseAssembly {
 if(!confirmed)throw new Error('Confirmación requerida')
 const canonical=prepareAssembly(draft.message,draft.order)
 if(JSON.stringify(canonical)!==JSON.stringify(draft))throw new Error('Borrador de ensamblaje alterado')
 const source=canonical.message.snapshot
 const components:ResponseComponent[]=canonical.parts.map(p=>({kind:'response',id:p.id,scope:source.scope,stage:'materialized',text:p.text,refs:p.refs,publication:'draft'}))
 const snapshot:Snapshot={...source,entities:[...source.entities,...components]}
 if(validateSnapshot(snapshot).length)throw new Error('Snapshot ensamblado inválido')
 return {schemaVersion:1,draft:canonical,status:'human-reviewed-draft',snapshot}
}
export function matchesInvestigation(assembly:ResponseAssembly,investigationId:string,intention:string|null,example:boolean):boolean {
 return !example&&intention!==null&&assembly.snapshot.scope.investigationId===investigationId&&assembly.snapshot.entities.some(e=>e.kind==='intent'&&e.text===intention)
}
