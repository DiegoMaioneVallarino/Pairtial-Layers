import { nodes, operations, stages } from '../../shared/fixtures/threeSurfaces'
import { refsFor, stageTargets, selectionLabel } from '../../interaction/selection.model'
import { ref } from './domain'
import type { Entity, EntityKind, Ref, Scope, Snapshot } from './domain'

/** Bridge for the existing static example, not an execution replay. No invented usage or timestamps. */
export function syntheticSnapshot(investigationId: string): Snapshot {
  const scope: Scope = {investigationId,revision:0,origin:'synthetic-lab'}
  const base = <K extends EntityKind>(kind:K,id:string) => ({kind,id,scope})
  const lookup = (id:string):Ref => ref(id==='I1'?'inference':id.startsWith('O')?'obligation':'knowledge',id)
  const byId = (id:string) => nodes.find(n=>n.id===id)!.detail
  // Only the explicitly described inputs/outputs of the illustrative operations.
  const inputIds: Record<string,readonly string[]> = {OP1:[],OP2:[],OP3:['P1','P2'],OP4:['U1'],OP5:['C1','U1']}
  const outputIds: Record<string,readonly string[]> = {OP1:['O1','O2','O3'],OP2:['P1','P2'],OP3:['I1','C1'],OP4:[],OP5:[]}
  const entities: Entity[] = [
    {...base('branch','main'),label:'Caso sintético',parentRef:null},
    {...base('intent','INT-1'),text:stages[0].text,obligationRefs:['O1','O2','O3'].map(id=>ref('obligation',id))},
    ...stages[0].items.map((text,i):Entity=>({...base('obligation',`O${i+1}`),text,required:true,status:'open'})),
    ...['P1','P2'].map((id):Entity=>({...base('evidence',`origin:${id}`),sourceKind:'synthetic',locator:`threeSurfaces#${id}`,excerpt:byId(id)})),
    ...['P1','P2'].map((id):Entity=>({...base('knowledge',id),knowledgeKind:'hypothesis',text:byId(id),epistemic:'hypothetical',validity:'current',humanPinned:false,evidenceRefs:[ref('evidence',`origin:${id}`)]})),
    {...base('knowledge','C1'),knowledgeKind:'inference',text:byId('C1'),epistemic:'inferred',validity:'current',humanPinned:false,evidenceRefs:[]},
    {...base('knowledge','U1'),knowledgeKind:'unknown',text:byId('U1'),epistemic:'unknown',validity:'current',humanPinned:false,evidenceRefs:[]},
    {...base('inference','I1'),premiseRefs:[ref('knowledge','P1'),ref('knowledge','P2')],conclusionRefs:[ref('knowledge','C1')],technique:byId('I1'),evidenceRefs:[]},
    ...operations.map((op):Entity=>({...base('operation',op.id),operator:op.operator,title:op.name,inputRefs:(inputIds[op.id]??[]).map(lookup),outputRefs:(outputIds[op.id]??[]).map(lookup),dependsOn:[],branchRef:ref('branch','main'),parameters:null})),
    ...stages.flatMap(stage=>stageTargets(stage.id).map((target):Entity=>({...base('response',target.id),stage:stage.id,text:selectionLabel(target),refs:(refsFor(target)??[]).map(lookup),publication:'draft'}))),
  ]
  return {schemaVersion:1,scope,entities,budget:null}
}
