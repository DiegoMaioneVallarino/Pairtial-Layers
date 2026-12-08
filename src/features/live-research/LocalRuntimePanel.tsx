import CheckpointPanel from './CheckpointPanel'
import { useState } from 'react'
import { attemptsOf, cancelLocalOperation, createLocalRun, latestAttempt, localDiagnostic, operationsOf, readyOperation, retryLocalOperation, runStatus, stepLocalRun } from '../../core/runtime/localRuntime'
import type { LocalRun } from '../../core/runtime/localRuntime'

export default function LocalRuntimePanel({ investigationId, intention }: { investigationId:string; intention:string }) {
  const [run,setRun]=useState<LocalRun|null>(null)
  function start(){setRun(createLocalRun(investigationId,intention,crypto.randomUUID()))}
  const ready=run?readyOperation(run):undefined
  const diagnostic=run?localDiagnostic(run):undefined
  return <div className="example-stack local-runtime">
    <div className="example-caption">RUNTIME LOCAL · DETERMINISTA · SIN IA</div>
    <p>Ejecuta un diagnóstico de la intención. No responde su contenido ni consulta fuentes.</p>
    {!run?<button type="button" className="text-button runtime-action" onClick={start}>Preparar ejecución</button>:<>
      <div className="runtime-status" role="status"><span>{runStatus(run)==='completed'?'Diagnóstico completado':ready?'Operación disponible':'Ejecución bloqueada'}</span><small>{run.events.length} eventos · 0 llamadas</small></div>
      <div className="operation-list">{operationsOf(run).map(op=>{const last=latestAttempt(run,op.id)!;return <div className="operation-example" key={op.id}>
        <span className="operation-title">{op.title}</span><span className="operation-meta"><span>{op.operator}</span><span>{last.state} · intento {last.attempt}</span></span>
        {attemptsOf(run,op.id).map(e=><div className="runtime-attempt" key={e.id}>#{e.attempt} · {e.state}{e.usage?` · ${e.usage.durationMs} ms`:''}{e.error&&<p role="alert">{e.error}</p>}</div>)}
        {last.state==='failed'&&<button type="button" className="text-button" onClick={()=>setRun(retryLocalOperation(run,op.id))}>Preparar reintento</button>}
        {last.state==='pending'&&<button type="button" className="text-button" onClick={()=>setRun(cancelLocalOperation(run,op.id))}>Cancelar operación pendiente</button>}
      </div>})}</div>
      <button className="text-button runtime-action" type="button" disabled={!ready} onClick={()=>setRun(stepLocalRun(run))}>Ejecutar siguiente operación</button>
      {diagnostic&&<div className="runtime-diagnostic"><div className="example-caption">BORRADOR LOCAL · NO RESPUESTA DE IA</div><p>{diagnostic.text}</p></div>}
      <details className="runtime-events"><summary>Eventos registrados ({run.events.length})</summary><ol>{run.events.map(e=><li key={e.eventId}><span>{e.sequence} · {e.type}</span><small>{e.type==='entity.recorded'?`${e.ref.kind}:${e.ref.id}`:e.type==='execution.transitioned'?`${e.executionRef.id}: ${e.from} → ${e.to}`:e.commandId}</small><time dateTime={e.occurredAt}>{e.occurredAt}</time></li>)}</ol></details>
      <button type="button" className="text-button" onClick={()=>setRun(null)}>Cerrar ensayo local</button>
    </>}
    <CheckpointPanel investigationId={investigationId} mode="manual" run={run}/>
  </div>
}
