import {useState} from 'react'
import {browserStorage,loadCheckpoint,saveCheckpoint} from '../../core/persistence/persistence'
import type {RunMode} from '../../core/persistence/persistence'
import type {LocalRun} from '../../core/runtime/localRuntime'
import {localDiagnostic} from '../../core/runtime/localRuntime'

export default function CheckpointPanel({investigationId,mode,run}:{investigationId:string;mode:RunMode;run:LocalRun|null}){
  const [loaded,setLoaded]=useState(()=>loadCheckpoint(browserStorage,investigationId,mode))
  const [message,setMessage]=useState('')
  const [confirm,setConfirm]=useState(false)
  const [inspect,setInspect]=useState(false)
  const saved=loaded.status==='ok'?loaded.value:null
  function save(){if(!run||loaded.status==='error')return;const result=saveCheckpoint(browserStorage,investigationId,mode,run,loaded.raw);setConfirm(false);if(result.status==='ok'){setLoaded(result);setMessage('Punto guardado localmente.')}else if(result.status==='error')setMessage(result.message)}
  function refresh(){setLoaded(loadCheckpoint(browserStorage,investigationId,mode));setConfirm(false);setMessage('')}
  return <details className="runtime-events"><summary>Persistencia · {mode==='manual'?'Runtime local':'Task Scheduler'}{saved?' · punto guardado':''}</summary>
    <p>Un punto por investigación y modo. Recuperación de solo lectura; no reanuda tareas ni llamadas.</p>
    {loaded.status==='error'&&<p role="alert">No se puede leer el punto: {loaded.message}. No se sobrescribirá.</p>}
    {run&&loaded.status!=='error'&&(!confirm?<button type="button" className="text-button runtime-action" onClick={()=>saved?setConfirm(true):save()}>{saved?'Reemplazar punto guardado':'Guardar punto'}</button>:<div><p>¿Sustituir el punto anterior por el estado actual?</p><button type="button" className="text-button" onClick={()=>setConfirm(false)}>Cancelar</button><button type="button" className="text-button runtime-action" onClick={save}>Confirmar reemplazo</button></div>)}
    {message&&<p role="status">{message}</p>}
    {saved&&<div className="runtime-diagnostic"><div className="example-caption">CHECKPOINT · SOLO LECTURA</div><p>{saved.savedAt} · {saved.run.snapshot.entities.length} entidades · {saved.run.events.length} eventos</p><small>{saved.run.id}</small><p>{saved.run.snapshot.entities.some(e=>e.kind==='execution'&&e.state==='running')?'Contiene tareas activas al guardar; no están ejecutándose desde este archivo.':'Estado histórico, no ejecución activa.'}</p><button type="button" className="text-button" aria-expanded={inspect} onClick={()=>setInspect(v=>!v)}>{inspect?'Cerrar inspección':'Inspeccionar punto guardado'}</button>{inspect&&<><p>{localDiagnostic(saved.run)?.text??'Sin diagnóstico compuesto.'}</p><details><summary>Snapshot y eventos JSON</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{JSON.stringify(saved.run,null,2)}</pre></details></>}</div>}
    <button type="button" className="text-button" onClick={refresh}>Volver a leer almacenamiento</button>
  </details>
}
