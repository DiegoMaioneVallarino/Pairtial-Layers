import { useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import { useSelection } from '../SelectionCoordinator'
import { sameTarget } from '../selection.model'
import type { SelectionTarget } from '../selection.model'
import { finishGesture, moveGesture, resolveTarget, startGesture } from './interaction.model'
import type { CognitiveInteraction, GestureSession, InputSource, InteractionTarget } from './interaction.model'
import type { DetachShelf } from './detach.model'
import { withinDropZone } from './detach.model'
import { candidatesFor, commitConfront, comparePair, emptyPair, placeTarget, previewConfront, removeTarget, resolvePair } from './confront.model'
import type { ConfrontPair } from './confront.model'
import PenetrationInspector from './PenetrationInspector'

interface Drag { gesture:GestureSession; source:InputSource; target:InteractionTarget; x:number;y:number;slot:0|1|null }
export default function ConfrontWorkspace({target,pieces,investigationId,open,setOpen}:{target:InteractionTarget|null;pieces:DetachShelf;investigationId:string;open:boolean;setOpen:(open:boolean)=>void}) {
  const {selection,select,dispatch}=useSelection()
  const [pair,setPair]=useState<ConfrontPair>(emptyPair)
  const [preview,setPreview]=useState<CognitiveInteraction|null>(null)
  const [committed,setCommitted]=useState<CognitiveInteraction|null>(null)
  const [message,setMessage]=useState('')
  const [drag,setDrag]=useState<Drag|null>(null)
  const active=useRef<Drag|null>(null), handle=useRef<HTMLButtonElement|null>(null)
  const slotA=useRef<HTMLDivElement>(null),slotB=useRef<HTMLDivElement>(null)
  const input=useRef<InputSource>('button')
  const [inspect,setInspect]=useState<SelectionTarget|null>(null)
  const candidates=candidatesFor(target,pieces,investigationId)
  const pairTargets=pair.map(resolveTarget)
  const result=committed?comparePair(pair):null
  function clearDrag(){const d=active.current,h=handle.current;active.current=null;handle.current=null;setDrag(null);if(d&&h?.hasPointerCapture(d.gesture.pointerId))h.releasePointerCapture(d.gesture.pointerId)}
  function clearComparison(){setPreview(null);setCommitted(null);setInspect(null)}
  function place(slot:0|1,t:SelectionTarget,source:InputSource){const next=placeTarget(pair,slot,t);if(next===pair){setMessage('Ese origen ya ocupa el otro espacio o no está disponible.');return}input.current=source;setPair(next);clearComparison();setMessage(`Objeto acoplado en ${slot===0?'A':'B'}.`)}
  function start(e:PointerEvent<HTMLButtonElement>,t:InteractionTarget){if(active.current||preview||e.button!==0||!e.isPrimary)return;e.preventDefault();e.currentTarget.focus();e.currentTarget.setPointerCapture(e.pointerId);handle.current=e.currentTarget;const next:Drag={gesture:startGesture(e.pointerId,e.clientX,e.clientY),source:e.pointerType==='touch'?'touch':e.pointerType==='pen'?'pen':'mouse',target:t,x:e.clientX,y:e.clientY,slot:null};active.current=next;setDrag(next)}
  function measure(e:PointerEvent<HTMLButtonElement>):Drag|null{const d=active.current;if(!d||d.gesture.pointerId!==e.pointerId)return null;const a=slotA.current?.getBoundingClientRect(),b=slotB.current?.getBoundingClientRect();const slot=a&&withinDropZone(e.clientX,e.clientY,a)?0:b&&withinDropZone(e.clientX,e.clientY,b)?1:null;return {...d,gesture:moveGesture(d.gesture,e.pointerId,e.clientX,e.clientY),x:e.clientX,y:e.clientY,slot}}
  function move(e:PointerEvent<HTMLButtonElement>){const d=measure(e);if(d){active.current=d;setDrag(d)}}
  function finish(e:PointerEvent<HTMLButtonElement>,cancelled=false){const d=measure(e);if(!d)return;clearDrag();if(!cancelled&&d.slot!==null&&finishGesture(d.gesture,e.pointerId))place(d.slot,d.target,d.source);else setMessage('Acoplamiento cancelado; los espacios no cambiaron.')}
  function propose(){const next=previewConfront(pair,investigationId,input.current);if(next){setPreview(next);setMessage('Confirma para comparar las referencias. Sin costo ni cambios al original.')}}
  function commit(){if(!preview)return;const next=commitConfront(preview,pair,investigationId);setPreview(null);setCommitted(next);if(next)dispatch({type:'command',command:next});setMessage(next?'Comparación estructural disponible. No constituye una nueva verificación.':'La pareja cambió; vuelve a previsualizar.')}
  function locate(t:SelectionTarget){if(!sameTarget(selection,t))select(t)}
  const inspected=resolveTarget(inspect)
  return <section className="confront-workspace" aria-label="Comparador Flowfeel" onKeyDown={e=>{if(e.key==='Escape'&&(active.current||preview)){e.stopPropagation();clearDrag();setPreview(null);setMessage('Ensayo cancelado.')}}}>
    <div className="detach-heading"><div><strong>Enfrentar · comparador</strong><small>{pairTargets.filter(Boolean).length}/2 objetos · ensayo estructural</small></div><button type="button" className="text-button" aria-expanded={open} onClick={()=>{clearDrag();setOpen(!open)}}>{open?'Cerrar comparador':'Abrir comparador'}</button></div>
    {open&&<div className="confront-body">
      <p className="local-notice">Acopla dos objetos distintos desde la selección o la colección. Arrastra hacia A/B o utiliza sus botones. Solo compara el escenario simulado.</p>
      <div className="confront-slots">{pairTargets.map((t,i)=>{const slot=i===0?0:1;return <div key={i} ref={slot===0?slotA:slotB} className="confront-slot" data-slot={slot===0?'a':'b'} data-active={drag?.slot===slot&&drag.gesture.activated} data-filled={!!t}><span className="example-caption">OBJETO {slot===0?'A':'B'}</span><strong>{t?.label??'Acoplar objeto aquí'}</strong><small>{t?`${t.id} · ${t.refs.join(' · ')}`:'Zona de destino'}</small>{t&&<div className="flowfeel-actions"><button className="text-button" type="button" onClick={()=>locate(t)}>Localizar</button><button className="text-button" type="button" onClick={()=>setInspect(t)}>Penetrar</button><button className="text-button" type="button" disabled={!!drag} onClick={()=>{setPair(removeTarget(pair,slot));clearComparison()}}>Retirar</button></div>}</div>})}</div>
      <div className="confront-candidates">{candidates.map(t=><article className="confront-candidate" key={`${t.surface}:${t.id}`}><button type="button" className="confront-grip" disabled={!!preview} onPointerDown={e=>start(e,t)} onPointerMove={move} onPointerUp={e=>finish(e)} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>finish(e,true)} onClick={e=>{if(e.detail===0&&!preview){const slot=pair[0]?1:0;place(slot,t,'keyboard')}}}><span className="example-caption">{t.id} · {t.surface}</span><strong>{t.label}</strong><small>Arrastrar a A o B</small></button><div className="flowfeel-actions">{([0,1] as const).map(slot=><button key={slot} type="button" className="text-button" disabled={!!preview||!!drag||sameTarget(pair[slot===0?1:0],t)} onClick={()=>place(slot,t,'button')}>Acoplar {slot===0?'A':'B'}</button>)}</div></article>)}</div>
      {!candidates.length&&<p className="local-notice">Selecciona un objeto en las tres superficies o desprende una pieza.</p>}
      {drag?.gesture.activated&&<div className="detach-ghost" aria-hidden="true" style={{'--drag-x':`${drag.x}px`,'--drag-y':`${drag.y}px`} as CSSProperties}>{drag.target.label}</div>}
      <div className="flowfeel-actions"><button type="button" className="text-button" disabled={!!drag||(!pair[0]&&!pair[1])} onClick={()=>{setPair(emptyPair());clearComparison();setMessage('Comparador restablecido.')}}>Limpiar pareja</button><button type="button" className="text-button" disabled={!resolvePair(pair)||!!drag||!!preview} onClick={()=>{setPair([pair[1],pair[0]]);clearComparison()}}>Intercambiar A/B</button><button type="button" className="text-button flowfeel-confirm" disabled={!resolvePair(pair)||!!preview||!!drag} onClick={propose}>Previsualizar comparación</button></div>
      {preview&&<div className="flowfeel-preview"><div><strong>Enfrentar dos referencias</strong><p>{pairTargets[0]?.id} ↔ {pairTargets[1]?.id}</p><small>Se compararán referencias y relaciones explícitas, sin inferir equivalencia ni contradicción.</small></div><div className="flowfeel-actions"><button type="button" className="text-button" onClick={()=>{setPreview(null);setMessage('Previsualización cancelada.')}}>Cancelar</button><button type="button" className="text-button flowfeel-confirm" onClick={commit}>Confirmar comparación</button></div></div>}
      <div role="status" className="flowfeel-status">{message}</div>
      {result&&<div className="confront-result"><strong>Comparación sincronizada · referencias</strong><div className="confront-aligned" role="table" aria-label="Comparación de referencias"><div role="row" className="confront-row"><div role="columnheader">Objeto A</div><div role="columnheader">Objeto B</div></div>{([{label:'Coincidencias directas',a:result.shared,b:result.shared},{label:'Referencias exclusivas',a:result.onlyA,b:result.onlyB}] as const).map(r=><div role="row" className="confront-row" key={r.label}><div role="cell"><small>{r.label}</small><p>{r.a.join(' · ')||'Ninguna'}</p></div><div role="cell"><small>{r.label}</small><p>{r.b.join(' · ')||'Ninguna'}</p></div></div>)}<div role="row" className="confront-row">{[result.detailsA,result.detailsB].map((ds,i)=><div role="cell" key={i}>{ds.map(d=><div className="confront-detail" key={d.id}><strong>{d.id} · {d.title}</strong><small>{d.kind}</small><p>{d.text}</p></div>)}</div>)}</div></div>
      <div className="confront-links"><strong>Relaciones explícitas entre referencias exclusivas</strong>{result.links.length?result.links.map(l=><div key={`${l.from}:${l.to}:${l.direction}`}>{l.direction} · {l.from} → {l.to} · {l.relation}</div>):<p>No se encontró una relación directa en el escenario. No implica independencia.</p>}</div>
      {result.observation&&<p className="confront-observation">{result.observation}</p>}
      <div className="confront-links"><strong>Límites de la comparación</strong>{result.limits.map(l=><p key={l}>{l}</p>)}</div><details className="flowfeel-trace"><summary>Comando de comparación (JSON)</summary><pre>{JSON.stringify(committed,null,2)}</pre></details></div>}
      {inspected&&<PenetrationInspector key={`${inspected.surface}:${inspected.id}`} target={inspected} onClose={()=>setInspect(null)}/>}
    </div>}
  </section>
}
