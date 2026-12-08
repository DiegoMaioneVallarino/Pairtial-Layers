import VerificationPanel from './VerificationPanel'
import type {ResponseAssembly} from '../../core/pipeline/responseAssembly'
import {useLayoutEffect,useRef,useState} from 'react'
import {prepareAssembly,confirmAssembly,assemblyLabels,assemblyStatus} from '../../core/pipeline/responseAssembly'
import type {AssemblyDraft,AssemblyOrder} from '../../core/pipeline/responseAssembly'
import type {SemanticMessage} from '../../core/pipeline/semanticMessage'
import {useAssemblyChannel} from '../response/AssemblyContext'
export default function ResponseAssemblyPanel({message}:{message:SemanticMessage}){
 const [draft,setDraft]=useState<AssemblyDraft|null>(null),[review,setReview]=useState(false),[error,setError]=useState('')
 const owner=useRef({}),{entry,publish,withdraw}=useAssemblyChannel()
 const confirmed=entry?.owner===owner.current
 useLayoutEffect(()=>{const token=owner.current;return()=>withdraw(token)},[withdraw,message])
 function prepare(order:AssemblyOrder){try{const next=prepareAssembly(draft?.message??message,order);withdraw(owner.current);setDraft(next);setReview(false);setError('')}catch(e){setError(e instanceof Error?e.message:'Ensamblaje inválido')}}
 function accept(){if(!draft)return;try{publish(owner.current,confirmAssembly(draft,true));setReview(false);setError('')}catch(e){setError(e instanceof Error?e.message:'Confirmación inválida')}}
 function replace(before:ResponseAssembly,after:ResponseAssembly){if(entry?.owner!==owner.current||entry.assembly!==before)throw new Error('Borrador obsoleto');setDraft(after.draft);publish(owner.current,after);setReview(false)}
 return <details className="provider-bridge response-assembly" open><summary>Response Assembly · circuito G1 · 6/7</summary><div className="example-stack">
 <p>Materializa todos los bloques seleccionados, sin reescribirlos ni cerrar requisitos. Elige un orden y revisa el borrador.</p>
 <div className="provider-cards"><button className="provider-card" aria-pressed={draft?.order==='answer-first'} onClick={()=>prepare('answer-first')}><strong>Respuesta primero</strong><small>Tesis y argumentos antes de citas</small></button><button className="provider-card" aria-pressed={draft?.order==='evidence-first'} onClick={()=>prepare('evidence-first')}><strong>Evidencia primero</strong><small>Citas antes de propuestas</small></button></div>
 {error&&<p role="alert">{error}</p>}
 {draft&&<><div className="runtime-diagnostic"><strong>{draft.parts.length} bloques · {draft.parts.filter(p=>p.mandatory).length} obligatorios</strong><small>Sin llamadas adicionales. Los textos permanecen intactos.</small></div>
 <details className="runtime-diagnostic" open><summary>Previsualizar orden y referencias</summary>{draft.parts.map(p=><div className="assembly-preview-part" key={p.id}><small>{assemblyLabels[p.role]} · {assemblyStatus[p.status]}</small><p>{p.text}</p><small>{p.semanticId} · {p.refs.length} referencias</small></div>)}</details>
 {review?<div className="runtime-diagnostic"><strong>Mostrar borrador en Respuesta</strong><p>No se publica como resultado verificado.</p><button className="text-button runtime-action" onClick={accept}>Confirmar ensamblaje</button><button className="text-button" onClick={()=>setReview(false)}>Cancelar</button></div>:<button className="text-button runtime-action" disabled={confirmed} onClick={()=>setReview(true)}>Revisar ensamblaje</button>}
 {confirmed&&<div className="runtime-diagnostic"><strong>ResponseAssembly · borrador visible</strong><button className="text-button" onClick={()=>withdraw(owner.current)}>Retirar borrador</button></div>}
 {confirmed&&entry&&<VerificationPanel key={JSON.stringify(entry.assembly)} assembly={entry.assembly} onReplace={replace}/>}
 </>}
 </div></details>
}
