import { ref, refKey, validateSnapshot } from '../contracts'
import type { Branch, Operation, OperatorId, Ref, Snapshot } from '../contracts'
import { confirmAtomization } from './knowledgeAtomizer'
import type { KnowledgePacket } from './knowledgeAtomizer'
import { queryTerms } from './minimalRetrieval'

export type PlanOperator = Extract<OperatorId,'Trace'|'Compare'|'Derive'|'Challenge'|'Verify'|'Compose'>
export interface ReasoningTarget {
  readonly id:string; readonly text:string; readonly kind:string; readonly reading:'literal'|'inferred'
  readonly obligationRef:Ref<'obligation'>|null
  readonly candidateRefs:readonly Ref<'knowledge'>[]
  readonly unknownRefs:readonly Ref<'knowledge'>[]
  readonly contextStatus:string
  readonly status:'candidate-premises'|'missing-premises'
}
export interface ReasoningStep {
  readonly id:string; readonly operator:PlanOperator; readonly title:string
  readonly targetIds:readonly string[]; readonly inputRefs:readonly Ref[]; readonly dependsOn:readonly string[]
  readonly expectedOutput:string; readonly capability:'proposed-only'; readonly caveat:string
}
export interface ReasoningDraft { readonly schemaVersion:1; readonly knowledge:KnowledgePacket; readonly targets:readonly ReasoningTarget[]; readonly steps:readonly ReasoningStep[]; readonly layers:readonly (readonly string[])[] }
export interface ReasoningPlan { readonly schemaVersion:1; readonly draft:ReasoningDraft; readonly status:'human-reviewed'; readonly snapshot:Snapshot }
export function canonicalKnowledge(packet:KnowledgePacket):KnowledgePacket {
  if(packet.schemaVersion!==1||packet.status!=='human-reviewed')throw new Error('KnowledgePacket confirmado requerido')
  const rebuilt=confirmAtomization(packet.draft,packet.selectedIds,true)
  if(JSON.stringify(rebuilt)!==JSON.stringify(packet))throw new Error('KnowledgePacket alterado')
  return rebuilt
}
const uniqueRefs=(refs:readonly Ref[])=>[...new Map(refs.map(r=>[refKey(r),r])).values()]
/** Kahn layers; reject duplicate ids, missing or duplicate dependencies, and cycles. */
export function dependencyLayers(steps:readonly Pick<ReasoningStep,'id'|'dependsOn'>[]):string[][] {
  const ids=new Set(steps.map(s=>s.id));if(ids.size!==steps.length||steps.some(s=>!s.id.trim()))throw new Error('Identidades de pasos inválidas')
  for(const s of steps)if(new Set(s.dependsOn).size!==s.dependsOn.length||s.dependsOn.some(d=>!ids.has(d)))throw new Error('Dependencia inválida')
  const done=new Set<string>(),layers:string[][]=[]
  while(done.size<steps.length){const layer=steps.filter(s=>!done.has(s.id)&&s.dependsOn.every(d=>done.has(d))).map(s=>s.id);if(!layer.length)throw new Error('Ciclo en plan');layers.push(layer);for(const id of layer)done.add(id)}
  return layers
}
export function prepareReasoning(input:KnowledgePacket):ReasoningDraft {
  const knowledge=canonicalKnowledge(input),context=knowledge.draft.context,intent=context.intent
  const atoms=knowledge.draft.atoms.filter(a=>knowledge.selectedIds.includes(a.id))
  const targets:ReasoningTarget[]=intent.draft.items.filter(i=>intent.selectedIds.includes(i.id)).map(i=>{
    const terms=new Set(queryTerms(i.text))
    // Match against the literal grounding, never treat a paraphrase as verified evidence.
    const matched=atoms.filter(a=>queryTerms(a.quote).some(t=>terms.has(t)))
    const candidateRefs=matched.filter(a=>a.knowledgeKind!=='unknown').map(a=>ref('knowledge',`atom:${a.id}`))
    const unknownRefs=matched.filter(a=>a.knowledgeKind==='unknown').map(a=>ref('knowledge',`atom:${a.id}`))
    return {id:i.id,text:i.text,kind:i.kind,reading:i.reading,obligationRef:knowledge.snapshot.entities.some(e=>e.kind==='obligation'&&e.id===i.id)?ref('obligation',i.id):null,candidateRefs,unknownRefs,contextStatus:context.coverage.find(c=>c.needId===i.id)?.status??'no-match',status:candidateRefs.length?'candidate-premises':'missing-premises'}
  })
  const steps:ReasoningStep[]=[]
  const add=(id:string,operator:PlanOperator,title:string,targetIds:readonly string[],inputRefs:readonly Ref[],dependsOn:readonly string[],expectedOutput:string,caveat:string)=>steps.push({id,operator,title,targetIds,inputRefs:uniqueRefs(inputRefs),dependsOn,expectedOutput,capability:'proposed-only',caveat})
  const all=targets.map(t=>t.id),intentRef=ref('intent','input')
  const targetRefs=(t:ReasoningTarget):Ref[]=>[ref('knowledge',t.id),...t.candidateRefs,...t.unknownRefs]
  const allRefs=uniqueRefs([intentRef,...targets.flatMap(targetRefs)])
  add('trace','Trace','Inspeccionar procedencia',all,allRefs.filter(r=>r.kind==='knowledge'),[],'Mapa de referencias y límites','La preparación ya comprueba referencias; este operador semántico aún no se ejecuta.')
  for(const t of targets){
    const compare=/\b(compar\p{L}*|contrast\p{L}*|versus|compare|vs)\b/iu.test(t.text)
    const op:PlanOperator=t.status==='missing-premises'||t.kind==='unknown'||t.kind==='constraint'||t.kind==='unclassified'||t.reading==='inferred'?'Challenge':compare&&t.candidateRefs.length>=2?'Compare':'Derive'
    const expected=op==='Challenge'?'Pregunta, límite o condición pendiente':op==='Compare'?'Contraste condicionado a premisas':'Propuesta de respuesta o inferencia condicionada'
    add(`target:${t.id}`,op,`${op} · ${t.id}`,[t.id],targetRefs(t),['trace'],expected,t.status==='missing-premises'?'No hay átomos coincidentes; no inventar datos ni cerrar la necesidad.':'Coincidencias léxicas, no prueba de pertinencia o verdad.')
  }
  const joins=steps.filter(s=>s.id!=='trace').map(s=>s.id)
  add('verify','Verify','Revisar cobertura y límites',all,allRefs,joins,'Informe de obligaciones, contradicciones y límites','Verificación semántica futura; no reutiliza el verificador de normalización.')
  add('compose','Compose','Preparar composición semántica',all,allRefs,['verify'],'Material para Semantic Message','No produce una respuesta todavía; depende de resultados futuros.')
  return {schemaVersion:1,knowledge,targets,steps,layers:dependencyLayers(steps)}
}
export function confirmReasoning(draft:ReasoningDraft,confirmed:boolean):ReasoningPlan {
  if(!confirmed)throw new Error('Confirmación requerida')
  const canonical=prepareReasoning(draft.knowledge)
  if(JSON.stringify(canonical)!==JSON.stringify(draft))throw new Error('Plan de razonamiento alterado')
  const source=canonical.knowledge.snapshot,scope=source.scope
  const branch:Branch={kind:'branch',id:'reasoning-plan',scope,label:'Plan cognitivo G1',parentRef:null}
  const operations:Operation[]=canonical.steps.map(s=>({kind:'operation',id:`reasoning:${s.id}`,scope,operator:s.operator,title:s.title,inputRefs:s.inputRefs,outputRefs:[],dependsOn:s.dependsOn.map(d=>ref('operation',`reasoning:${d}`)),branchRef:ref('branch',branch.id),parameters:{mode:'proposal-only',targetIds:s.targetIds,expectedOutput:s.expectedOutput,caveat:s.caveat}}))
  const snapshot:Snapshot={...source,entities:[...source.entities,branch,...operations]}
  if(validateSnapshot(snapshot).length)throw new Error('Snapshot de plan inválido')
  return {schemaVersion:1,draft:canonical,status:'human-reviewed',snapshot}
}
