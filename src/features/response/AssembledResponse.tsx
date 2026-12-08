import {assemblyLabels,assemblyStatus,assemblyNotice} from '../../core/pipeline/responseAssembly'
import type {ResponseAssembly} from '../../core/pipeline/responseAssembly'
import {refKey} from '../../core/contracts'
export default function AssembledResponse({assembly}:{assembly:ResponseAssembly}) {
 const {draft,snapshot}=assembly
 const exportText=()=>{const url=URL.createObjectURL(new Blob([draft.text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='pairtial-response-draft.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 return <article className="assembled-response example-stack"><div className="intention-heading"><span>BORRADOR POSTCOMPUESTO</span><button className="text-button" onClick={exportText}>Exportar TXT</button></div><p className="local-notice">{assemblyNotice}</p>
 {draft.parts.map(p=><section key={p.id} className={`assembly-part assembly-${p.role}`}><small>{assemblyLabels[p.role]} · {assemblyStatus[p.status]}</small><p className="assembly-text">{p.text}</p><details><summary>Procedencia · {p.semanticId}</summary><small>Objetivos: {p.targetIds.join(', ')||'Sin asociación'}</small>{p.refs.map(r=>{const e=snapshot.entities.find(x=>refKey(x)===refKey(r));return <div className="runtime-diagnostic" key={refKey(r)}><strong>{refKey(r)}</strong>{e?.kind==='knowledge'&&<><p>{e.text}</p><small>{e.epistemic}</small>{e.evidenceRefs.map(er=>{const ev=snapshot.entities.find(x=>refKey(x)===refKey(er));return ev?.kind==='evidence'&&<details key={er.id}><summary>{ev.locator}</summary><p>{ev.excerpt}</p></details>})}</>}{e?.kind==='obligation'&&<small>Estado: {e.status}</small>}</div>})}</details></section>)}
 <details className="runtime-diagnostic"><summary>Inspeccionar snapshot JSON</summary><pre>{JSON.stringify(snapshot,null,2)}</pre></details></article>
}
