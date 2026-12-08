import {useState} from 'react'
import {auditAssembly,previewIntervention,confirmIntervention} from '../../core/pipeline/verification'
import type {VerificationReport,Intervention} from '../../core/pipeline/verification'
import type {ResponseAssembly} from '../../core/pipeline/responseAssembly'
export default function VerificationPanel({assembly,onReplace}:{assembly:ResponseAssembly;onReplace:(before:ResponseAssembly,after:ResponseAssembly)=>void}){
 const [report,setReport]=useState<VerificationReport|null>(null),[ids,setIds]=useState<string[]>([]),[preview,setPreview]=useState<Intervention|null>(null),[error,setError]=useState('')
 function run(){try{setReport(auditAssembly(assembly));setIds([]);setPreview(null);setError('')}catch(e){setError(e instanceof Error?e.message:'Auditoría fallida')}}
 function prepare(){try{setPreview(previewIntervention(assembly,ids));setError('')}catch(e){setError(e instanceof Error?e.message:'Intervención inválida')}}
 function accept(){if(!preview)return;try{onReplace(assembly,confirmIntervention(assembly,preview,true))}catch(e){setError(e instanceof Error?e.message:'Intervención obsoleta')}}
 return <details className="provider-bridge response-assembly" open><summary>Verification & Intervention · circuito G1 · 7/7</summary><div className="example-stack"><p>Auditoría estructural y revisión de pendientes. No comprueba hechos ni demuestra corrección semántica.</p><button className="text-button runtime-action" onClick={run}>Auditar respuesta</button>{error&&<p role="alert">{error}</p>}
 {report&&<><div className="runtime-diagnostic"><strong>Integridad estructural: superada</strong><small>Semántica y hechos: no evaluados. {report.findings.length} hallazgos de revisión.</small><small>{report.targets.filter(t=>t.status==='proposal-present').length}/{report.targets.length} objetivos con propuesta asociada (no satisfacción).</small></div>
 <details className="runtime-diagnostic" open><summary>Hallazgos · {report.findings.length}</summary>{report.findings.map(f=><div className="assembly-preview-part" key={f.id}><strong>{f.code} · {f.subjectId}</strong><p>{f.text}</p></div>)}</details>
 <details className="runtime-diagnostic"><summary>Informe JSON</summary><pre>{JSON.stringify(report,null,2)}</pre></details>
 {report.removableIds.length>0&&<><p>Selecciona propuestas que quieras retirar del borrador. Las citas, objetivos y límites permanecen intactos.</p>{assembly.draft.message.blocks.filter(b=>report.removableIds.includes(b.id)).map(b=><button key={b.id} className="provider-card" aria-pressed={ids.includes(b.id)} onClick={()=>{setIds(old=>old.includes(b.id)?old.filter(id=>id!==b.id):[...old,b.id]);setPreview(null)}}><strong>{b.id} · {ids.includes(b.id)?'Retirar':'Conservar'}</strong><span>{b.text}</span></button>)}
 {preview?<div className="runtime-diagnostic"><strong>Previsualización de intervención</strong><p>{preview.removeIds.length} propuestas retiradas · {preview.after.draft.parts.length} bloques conservados · {preview.report.findings.length} hallazgos restantes.</p><small>No constituye una mejora demostrada. No se cierran obligaciones.</small><button className="text-button runtime-action" onClick={accept}>Confirmar retirada selectiva</button><button className="text-button" onClick={()=>setPreview(null)}>Cancelar</button></div>:<button className="text-button runtime-action" disabled={!ids.length} onClick={prepare}>Previsualizar retirada</button>}</>}
 </>}
 </div></details>
}
