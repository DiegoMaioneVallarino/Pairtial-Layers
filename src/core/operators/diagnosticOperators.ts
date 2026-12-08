import { ref } from '../contracts'
import type { Entity, Operation, Snapshot, Intent, KnowledgeUnit, ResponseComponent } from '../contracts'
export const normalizeIntent = (text: string): string => text.trim().replace(/\s+/gu,' ')
/** Deterministic diagnostic handlers; not semantic reasoning. */
export function executeDiagnosticOperator(op: Operation, snapshot: Snapshot): readonly Entity[] {
  const intent=snapshot.entities.find((e):e is Intent=>e.kind==='intent'&&e.id==='input')
  if(!intent) throw new Error('Falta intención original')
  const normalized=normalizeIntent(intent.text)
  const observation=(id: string,text:string):KnowledgeUnit=>({kind:'knowledge',id,scope:op.scope,knowledgeKind:'observation',text,epistemic:'unassessed',validity:'current',humanPinned:false,evidenceRefs:[]})
  if(op.operator==='Understand') return [observation('normalized',normalized)]
  if(op.operator==='Verify' && op.parameters==='input-length') return [observation('input-length',`Medición local: ${Array.from(normalized).length} puntos de código Unicode tras normalización.`)]
  const observed=snapshot.entities.find((e):e is KnowledgeUnit=>e.kind==='knowledge'&&e.id==='normalized')
  if(!observed || observed.text!==normalized || !normalized) throw new Error('La normalización no conserva la intención')
  if(op.operator==='Verify') return [observation('integrity','Comprobación local: texto normalizado no vacío y coincidente con la normalización de la entrada original. No verifica su contenido factual.')]
  if(op.operator==='Compose') {
    if(!snapshot.entities.some(e=>e.kind==='knowledge'&&e.id==='integrity')) throw new Error('Falta comprobación de integridad')
    const measurement=op.inputRefs.some(r=>r.kind==='knowledge'&&r.id==='input-length')
    const measurementText=`Medición local: ${Array.from(normalized).length} puntos de código Unicode tras normalización.`
    if(measurement&&!snapshot.entities.some(e=>e.kind==='knowledge'&&e.id==='input-length'&&e.text===measurementText))throw new Error('Medición inconsistente')
    const result: ResponseComponent={kind:'response',id:'diagnostic',scope:op.scope,stage:'materialized',publication:'draft',text:`Intención normalizada: ${normalized}\n\nLongitud: ${Array.from(normalized).length} caracteres Unicode (puntos de código).\n\nDiagnóstico local: entrada no vacía y normalización comprobada. No se ha analizado ni respondido la pregunta mediante IA; no se han consultado fuentes.`,refs:[ref('intent','input'),ref('knowledge','normalized'),ref('knowledge','integrity'),...(measurement?[ref('knowledge','input-length')]:[])]}
    return [result]
  }
  throw new Error(`Operador local no disponible: ${op.operator}`)
}
