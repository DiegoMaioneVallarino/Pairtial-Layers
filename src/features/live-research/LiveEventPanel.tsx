import {useEffect,useRef,useState} from 'react'
import type {LocalRun} from '../../core/runtime/localRuntime'
import {EventRelayClient} from '../../core/events/eventRelayClient'
import type {RelayView} from '../../core/events/eventRelayClient'
export default function LiveEventPanel({run}:{run:LocalRun}){
 const [relay,setRelay]=useState<RelayView>({status:'offline',cursor:0,error:null})
 const [filter,setFilter]=useState<'all'|'execution.transitioned'|'entity.recorded'>('all')
 const [selected,setSelected]=useState<number|null>(null)
 const client=useRef<EventRelayClient|null>(null)
 useEffect(()=>{const c=new EventRelayClient(run.id,run.snapshot.scope,setRelay);client.current=c;return()=>{client.current=null;c.disconnect()}},[run.id,run.snapshot.scope])
 useEffect(()=>{client.current?.update(run.events)},[run.events])
 const events=run.events.filter(e=>filter==='all'||e.type===filter)
 const event=run.events.find(e=>e.sequence===selected)
 return <details className="runtime-events live-event-panel"><summary>Live Event Engine · {run.events.length} eventos</summary>
  <p>Registro real del scheduler local. El relay SSE opcional envía únicamente metadatos de eventos al servidor de este equipo, no el texto de la intención ni el snapshot.</p>
  <div className="runtime-status" role="status"><strong>{relay.status} · SSE</strong><small>Cursor recibido {relay.cursor}/{run.events.length} · Fuente local disponible</small></div>
  <div className="scheduler-controls"><button className="text-button runtime-action" type="button" onClick={()=>client.current?.connect()}>{relay.status==='offline'?'Conectar SSE':'Reconectar desde cursor'}</button><button className="text-button" type="button" disabled={relay.status==='offline'} onClick={()=>client.current?.disconnect()}>Desconectar</button></div>
  {relay.error&&<p role="status">{relay.error}</p>}
  <div className="scheduler-controls" role="group" aria-label="Filtrar eventos">{(['all','execution.transitioned','entity.recorded'] as const).map(f=><button className="text-button runtime-action" type="button" key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f==='all'?'Todos':f==='execution.transitioned'?'Transiciones':'Entidades'}</button>)}</div>
  <ol>{events.map(e=><li key={e.eventId}><button type="button" className="event-inspect text-button" aria-pressed={selected===e.sequence} onClick={()=>setSelected(e.sequence)}><span>{e.sequence} · {e.type}</span><small>{e.type==='entity.recorded'?`${e.ref.kind}:${e.ref.id}`:e.type==='execution.transitioned'?`${e.executionRef.id}: ${e.from} → ${e.to}`:e.commandId}</small><time dateTime={e.occurredAt}>{e.occurredAt}</time></button></li>)}</ol>
  {event&&<div className="runtime-diagnostic"><span className="example-caption">EVENTO {event.sequence}</span><pre className="event-json">{JSON.stringify(event,null,2)}</pre><button type="button" className="text-button" onClick={()=>setSelected(null)}>Cerrar inspección</button></div>}
 </details>
}
