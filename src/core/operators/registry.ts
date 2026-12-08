import { operatorIds, refKey, validateSnapshot } from '../contracts'
import type { Entity, EntityKind, Operation, OperatorId, Snapshot } from '../contracts'
import { executeDiagnosticOperator } from './diagnosticOperators'

export interface OperatorDefinition {
  readonly id: OperatorId
  readonly version: 1
  readonly purpose: string
  readonly inputKinds: readonly EntityKind[]
  readonly outputKinds: readonly EntityKind[]
  readonly availability: 'local' | 'provider-trial' | 'planned'
  readonly validation: string
}
type Handler = (operation: Operation, snapshot: Snapshot) => readonly Entity[]
const definition = (id:OperatorId,purpose:string,inputKinds:readonly EntityKind[],outputKinds:readonly EntityKind[],availability:OperatorDefinition['availability']='planned',validation='Pendiente de implementación'):OperatorDefinition => Object.freeze({id,version:1,purpose,inputKinds:Object.freeze([...inputKinds]),outputKinds:Object.freeze([...outputKinds]),availability,validation})
export const operatorDefinitions:readonly OperatorDefinition[]=Object.freeze([
  definition('Understand','Normalizar la intención (diagnóstico local)', ['intent'],['knowledge'],'local','Entrada no vacía; normalización de espacios'),
  definition('Retrieve','Recuperar información pertinente',['intent','knowledge'],['evidence','knowledge']),
  definition('Atomize','Separar contenido en unidades de conocimiento',['evidence','knowledge'],['knowledge']),
  definition('Derive','Proponer inferencias a partir de premisas',['knowledge'],['inference','knowledge']),
  definition('Compare','Contrastar objetos intelectuales',['knowledge'],['knowledge']),
  definition('Challenge','Proponer objeciones e incógnitas',['intent','knowledge'],['knowledge'],'provider-trial','Salida textual no vacía; sin validación factual'),
  definition('Verify','Comprobar integridad de la normalización',['intent','knowledge'],['knowledge'],'local','Coincidencia con la normalización original'),
  definition('Reconcile','Conciliar resultados y discrepancias',['knowledge'],['knowledge','inference']),
  definition('Trace','Recorrer procedencia y dependencias',['knowledge','inference'],['knowledge']),
  definition('Invalidate','Propagar cambios de validez',['knowledge','inference'],['knowledge']),
  definition('Compose','Componer diagnóstico local',['intent','knowledge'],['response'],'local','Borrador con referencias al diagnóstico'),
  definition('Simulate','Explorar consecuencias bajo supuestos',['knowledge'],['knowledge']),
  definition('Abstract','Extraer una estructura general',['knowledge'],['knowledge']),
])
export class OperatorRegistry {
  private readonly definitions = new Map<OperatorId,OperatorDefinition>()
  private readonly handlers = new Map<OperatorId,Handler>()
  constructor(definitions:readonly OperatorDefinition[] = []) { for(const d of definitions)this.register(d) }
  register(d:OperatorDefinition,handler?:Handler):void {
    if(!operatorIds.includes(d.id)||this.definitions.has(d.id))throw new Error('Operador desconocido o duplicado')
    if(handler&&d.availability!=='local')throw new Error('Handler local incompatible')
    this.definitions.set(d.id,Object.freeze({...d,inputKinds:Object.freeze([...d.inputKinds]),outputKinds:Object.freeze([...d.outputKinds])}))
    if(handler)this.handlers.set(d.id,handler)
  }
  bindLocal(id:OperatorId,handler:Handler):void {
    if(this.definitions.get(id)?.availability!=='local'||this.handlers.has(id))throw new Error('Registro local incompatible o duplicado')
    this.handlers.set(id,handler)
  }
  get(id:OperatorId):OperatorDefinition|undefined{return this.definitions.get(id)}
  list():readonly OperatorDefinition[]{return [...this.definitions.values()]}
  executeLocal(op:Operation,snapshot:Snapshot):readonly Entity[]{
    const d=this.definitions.get(op.operator), handler=this.handlers.get(op.operator)
    if(!d||!handler)throw new Error(`Operador local no disponible: ${op.operator}`)
    const issues=validateSnapshot(snapshot)
    if(issues.length)throw new Error('Snapshot inválido')
    const existing=snapshot.entities.find((e):e is Operation=>e.kind==='operation'&&e.id===op.id)
    if(!existing||existing.operator!==op.operator||existing.scope.investigationId!==op.scope.investigationId||existing.scope.revision!==op.scope.revision||existing.scope.origin!==op.scope.origin||JSON.stringify(existing.inputRefs)!==JSON.stringify(op.inputRefs))throw new Error('Operación fuera del snapshot')
    if(!op.inputRefs.length||op.inputRefs.some(r=>!d.inputKinds.includes(r.kind)||!snapshot.entities.some(e=>refKey(e)===refKey(r))))throw new Error('Entrada incompatible con contrato')
    // Handlers must use explicitly declared input references; diagnostic handlers check required identities.
    const required=op.operator==='Understand'?['intent:input']:op.operator==='Verify'?(op.parameters==='input-length'?['intent:input']:['intent:input','knowledge:normalized']):op.operator==='Compose'?['intent:input','knowledge:normalized','knowledge:integrity']:[]
    if(required.some(key=>!op.inputRefs.some(r=>refKey(r)===key)))throw new Error('Entrada requerida ausente')
    const outputs=handler(op,snapshot)
    if(!outputs.length||outputs.some(e=>!d.outputKinds.includes(e.kind)))throw new Error('Salida incompatible con contrato')
    if(outputs.some(e=>e.kind==='knowledge'&&(e.epistemic==='verified'||e.humanPinned)))throw new Error('El diagnóstico no puede verificar hechos ni fijar referencias')
    if(outputs.some(e=>e.kind==='response'&&e.publication!=='draft'))throw new Error('El diagnóstico solo produce borradores')
    if(validateSnapshot({...snapshot,entities:[...snapshot.entities,...outputs]}).length)throw new Error('Salida inválida o identidad duplicada')
    return outputs
  }
}
export const createDefaultRegistry=():OperatorRegistry=>{
  const registry=new OperatorRegistry(operatorDefinitions)
  for(const id of ['Understand','Verify','Compose'] as const)registry.bindLocal(id,executeDiagnosticOperator)
  return registry
}
export const defaultRegistry=createDefaultRegistry()
