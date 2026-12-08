import {useEffect,useRef,useState} from 'react'
import {createScheduledRun,TaskScheduler} from '../../core/runtime/taskScheduler'
import type {SchedulerView} from '../../core/runtime/taskScheduler'
import {attemptsOf,latestAttempt,localDiagnostic,operationsOf,readyOperations} from '../../core/runtime/localRuntime'

export default function TaskSchedulerPanel({investigationId,intention}:{investigationId:string;intention:string}){
  const [limit,setLimit]=useState(2)
  const [view,setView]=useState<SchedulerView|null>(null)
  const [error,setError]=useState('')
  const session=useRef<{scheduler:TaskScheduler;unsubscribe:()=>void}|null>(null)
  function close(){const active=session.current;session.current=null;if(active){active.unsubscribe();active.scheduler.dispose()}}
  useEffect(()=>()=>{const active=session.current;session.current=null;if(active){active.unsubscribe();active.scheduler.dispose()}},[])
  function prepare(){close();setError('');try{const scheduler=new TaskScheduler(createScheduledRun(investigationId,intention,crypto.randomUUID()),limit);session.current={scheduler,unsubscribe:scheduler.subscribe(setView)}}catch(e){setError(e instanceof Error?e.message:'No se pudo preparar el plan')}}
  const terminal=view?.status==='completed'||view?.status==='cancelled'
  const operations=view?operationsOf(view.run):[]
  const ready=view?new Set(readyOperations(view.run).map(o=>o.id)):new Set<string>()
  const output=view?localDiagnostic(view.run):undefined
  const labels={idle:'Preparado',running:'En ejecución',paused:'Pausado',completed:'Completado',blocked:'Bloqueado',cancelled:'Cancelado'}
  return <details className="example-stack local-runtime scheduler-panel">
    <summary>Task Scheduler · v0.17</summary>
    <p>Plan local con dependencias. No utiliza modelos ni consume APIs. La concurrencia corresponde a tareas asíncronas, no a hilos de CPU.</p>
    {!view?<><span className="example-caption">CONCURRENCIA MÁXIMA</span><div className="scheduler-controls" role="group" aria-label="Concurrencia">{[1,2,3,4].map(n=><button className="text-button runtime-action" aria-pressed={limit===n} key={n} type="button" onClick={()=>setLimit(n)}>{n}</button>)}</div><button className="text-button runtime-action" type="button" onClick={prepare}>Preparar plan DAG</button></>:<>
      <div className="runtime-status" role="status"><strong>{labels[view.status]}</strong><small>{view.active}/{view.concurrency} plazas ocupadas · Pico {view.peak} · {view.run.events.length} eventos</small></div>
      <div className="scheduler-graph" aria-label="Grafo de dependencias"><svg viewBox="0 0 260 164" role="img" aria-label="Normalización y medición independientes; verificación depende de normalización; composición reúne las tres"><path d="M67 42 V62 M67 98 V115 H130 V126 M193 42 V115 H130 M67 42 H7 V115 H130" fill="none" stroke="var(--muted)" strokeWidth="1.2" opacity=".55"/>{[{id:'understand',x:10,y:6,title:'Normalizar'},{id:'measure',x:136,y:6,title:'Medir'},{id:'verify',x:10,y:62,title:'Verificar'},{id:'compose',x:73,y:126,title:'Componer'}].map(n=>{const state=latestAttempt(view.run,n.id)?.state??'pending';return <g key={n.id}><rect x={n.x} y={n.y} width="114" height="36" rx="6" fill="var(--selected)" stroke={state==='running'?'var(--spectral-purple)':state==='verified'?'var(--spectral-blue)':state==='failed'?'var(--spectral-orange)':'var(--line)'} /><text x={n.x+57} y={n.y+14} textAnchor="middle" fill="var(--text)" fontSize="10">{n.title}</text><text x={n.x+57} y={n.y+27} textAnchor="middle" fill="var(--muted)" fontSize="8">{state==='pending'&&ready.has(n.id)?'ready':state}</text></g>})}</svg></div>
      <div className="scheduler-controls"><button type="button" className="text-button runtime-action" disabled={terminal||view.status==='running'||view.status==='blocked'} onClick={()=>session.current?.scheduler.start()}>{view.status==='paused'?'Continuar':'Ejecutar plan'}</button><button type="button" className="text-button runtime-action" disabled={view.status!=='running'} onClick={()=>session.current?.scheduler.pause()}>Pausar nuevos pasos</button><button type="button" className="text-button" disabled={terminal} onClick={()=>session.current?.scheduler.cancelAll()}>Cancelar plan</button></div>
      <div className="operation-list">{operations.map(op=>{const last=latestAttempt(view.run,op.id)!;return <div key={op.id} className="operation-example"><span className="operation-title">{op.title}</span><small>{op.dependsOn.length?'Depende de '+op.dependsOn.map(d=>d.id).join(', '):'Sin dependencias'}</small><span className="operation-meta"><span>{op.operator}</span><span>{last.state==='pending'?(ready.has(op.id)?'ready':'esperando dependencias'):last.state}</span></span>{attemptsOf(view.run,op.id).map(e=><div key={e.id} className="runtime-attempt">#{e.attempt} · {e.state}{e.error&&<p role="alert">{e.error}</p>}</div>)}{last.state==='failed'&&!terminal&&<button className="text-button" type="button" onClick={()=>session.current?.scheduler.retry(op.id)}>Reintentar</button>}{['pending','running'].includes(last.state)&&!terminal&&<button type="button" className="text-button" onClick={()=>session.current?.scheduler.cancel(op.id)}>Cancelar tarea</button>}</div>})}</div>
      {output&&<div className="runtime-diagnostic"><span className="example-caption">BORRADOR LOCAL</span><p>{output.text}</p></div>}
      <details className="runtime-events"><summary>Registro ({view.run.events.length})</summary><ol>{view.run.events.map(e=><li key={e.eventId}>{e.sequence} · {e.type}<small>{e.type==='entity.recorded'?`${e.ref.kind}:${e.ref.id}`:e.type==='execution.transitioned'?`${e.executionRef.id}: ${e.from} → ${e.to}`:e.commandId}</small><time dateTime={e.occurredAt}>{e.occurredAt}</time></li>)}</ol></details>
      <button type="button" className="text-button" onClick={()=>{close();setView(null)}}>Cerrar ensayo</button>
    </>}{error&&<p role="alert">{error}</p>}
  </details>
}
