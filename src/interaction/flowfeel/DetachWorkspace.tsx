import { useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import { useSelection } from '../SelectionCoordinator'
import { sameTarget } from '../selection.model'
import { eligibility, finishGesture, moveGesture, recordTrial, startGesture } from './interaction.model'
import type { CognitiveInteraction, GestureSession, InteractionTarget, InputSource } from './interaction.model'
import { previewDetach, withinDropZone } from './detach.model'
import type { DetachShelf } from './detach.model'
import PenetrationInspector from './PenetrationInspector'
import { resolveTarget } from './interaction.model'

interface Drag { gesture: GestureSession; source: InputSource; x:number;y:number;inside:boolean }
export default function DetachWorkspace({target,investigationId,pieces,onCommit,onRemove,open,setOpen}:{target:InteractionTarget|null;investigationId:string;pieces:DetachShelf;onCommit:(command:CognitiveInteraction)=>void;onRemove:(id:string)=>void;open:boolean;setOpen:(open:boolean)=>void}) {
  const {selection,select}=useSelection()
  const [preview,setPreview]=useState<CognitiveInteraction|null>(null)
  const [drag,setDrag]=useState<Drag|null>(null)
  const active=useRef<Drag|null>(null)
  const handle=useRef<HTMLButtonElement>(null)
  const drop=useRef<HTMLDivElement>(null)
  const [message,setMessage]=useState('')
  const [inspectId,setInspectId]=useState<string|null>(null)
  const blocked=eligibility('detach',target)
  const inspected=pieces.find(p=>p.id===inspectId)
  const inspectedTarget=inspected?resolveTarget(inspected.origin):null
  function clearDrag(){const d=active.current;active.current=null;setDrag(null);if(d&&handle.current?.hasPointerCapture(d.gesture.pointerId))handle.current.releasePointerCapture(d.gesture.pointerId)}
  function cancel(){clearDrag();setPreview(null);setMessage('Extracción cancelada. El original permanece intacto.')}
  function propose(source:InputSource){const next=previewDetach(target,investigationId,source);if(next){setPreview(next);setMessage('Previsualización: confirma para conservar la referencia.')}}
  function start(e:PointerEvent<HTMLButtonElement>){if(blocked||preview||active.current||e.button!==0||!e.isPrimary)return;e.preventDefault();e.currentTarget.focus();e.currentTarget.setPointerCapture(e.pointerId);const d:Drag={gesture:startGesture(e.pointerId,e.clientX,e.clientY),source:e.pointerType==='touch'?'touch':e.pointerType==='pen'?'pen':'mouse',x:e.clientX,y:e.clientY,inside:false};active.current=d;setDrag(d);setMessage('Arrastra la pieza hasta el espacio de extracción.')}
  function measure(e:PointerEvent<HTMLButtonElement>){const d=active.current;if(!d||d.gesture.pointerId!==e.pointerId)return null;const rect=drop.current?.getBoundingClientRect();return {...d,gesture:moveGesture(d.gesture,e.pointerId,e.clientX,e.clientY),x:e.clientX,y:e.clientY,inside:!!rect&&withinDropZone(e.clientX,e.clientY,rect)}}
  function move(e:PointerEvent<HTMLButtonElement>){const next=measure(e);if(next){active.current=next;setDrag(next)}}
  function finish(e:PointerEvent<HTMLButtonElement>,cancelled=false){const next=measure(e);if(!next)return;clearDrag();if(!cancelled&&next.inside&&finishGesture(next.gesture,e.pointerId))propose(next.source);else setMessage('No se extrajo ninguna pieza. Suelta dentro de la zona de extracción.')}
  function commit(){if(!preview||!target)return;const command=recordTrial(preview,target,investigationId);setPreview(null);if(!command){setMessage('La selección cambió. Repite el ensayo.');return}const exists=pieces.some(p=>p.id===`${target.surface}:${target.id}`);onCommit(command);setMessage(exists?'Esta referencia ya está en el espacio.':'Referencia conservada. No se modificó el original.')}
  return <section className="detach-workspace" aria-label="Espacio de extracción" onKeyDown={e=>{if(e.key==='Escape'&&(preview||active.current)){e.preventDefault();e.stopPropagation();cancel()}}}>
    <div className="detach-heading"><div><strong>Desprender · espacio de extracción</strong><small>{pieces.length} {pieces.length===1?'pieza':'piezas'} · referencias de esta investigación</small></div><button type="button" className="text-button" aria-expanded={open} onClick={()=>{if(open)cancel();setOpen(!open)}}>{open?'Cerrar espacio':'Abrir espacio'}</button></div>
    {open&&<div className="detach-body">
      <p className="local-notice">Extrae una referencia del caso simulado sin copiar ni modificar su conocimiento. Las piezas se conservan durante la sesión, incluso al cambiar de investigación.</p>
      <div className="detach-stations">
        <button ref={handle} type="button" className="detach-source" disabled={!!blocked||!!preview} aria-label="Arrastrar referencia al espacio de extracción; Enter o Espacio previsualiza" onPointerDown={start} onPointerMove={move} onPointerUp={e=>finish(e)} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>finish(e,true)} onClick={e=>{if(e.detail===0&&!preview&&!active.current)propose('keyboard')}}>
          <span>ORIGEN · {target?.id??'—'}</span><strong>{target?.label??'Selecciona una afirmación o nodo'}</strong><small>{blocked??'Arrastra esta pieza ↗'}</small>
        </button>
        <div ref={drop} className="detach-drop" data-active={!!drag?.inside&&drag.gesture.activated}><span aria-hidden="true">＋</span><strong>{drag?.inside?'Suelta para previsualizar':'Espacio de extracción'}</strong><small>El original no se mueve</small></div>
      </div>
      {drag?.gesture.activated&&<div className="detach-ghost" aria-hidden="true" style={{'--drag-x':`${drag.x}px`,'--drag-y':`${drag.y}px`} as CSSProperties}>{target?.label}</div>}
      <button type="button" className="text-button detach-alternative" disabled={!!blocked||!!preview||!!drag} onClick={()=>propose('button')}>Previsualizar extracción sin arrastrar</button>
      {preview&&<div className="flowfeel-preview"><div><strong>Conservar referencia</strong><p>{target?.label}</p><small>Referencias: {preview.targets[0]?.refs.join(' · ')}. Sin verificación nueva.</small></div><div className="flowfeel-actions"><button type="button" className="text-button" onClick={cancel}>Cancelar</button><button type="button" className="text-button flowfeel-confirm" onClick={commit}>Desprender pieza</button></div></div>}
      <div role="status" className="flowfeel-status">{message}</div>
      <div className="detach-pieces">{pieces.map(piece=><article className="detach-piece" key={piece.id}><span className="example-caption">{piece.origin.id} · {piece.origin.surface} · Simulada</span><strong>{piece.label}</strong><small>Referencias: {piece.refs.join(' · ')}</small><div className="flowfeel-actions"><button className="text-button" type="button" onClick={()=>{if(!sameTarget(selection,piece.origin))select(piece.origin)}}>Localizar original</button><button className="text-button" type="button" onClick={()=>setInspectId(piece.id)}>Penetrar</button><button className="text-button" type="button" onClick={()=>{if(inspectId===piece.id)setInspectId(null);onRemove(piece.id)}}>Retirar</button></div></article>)}</div>
      {!pieces.length&&<p className="local-notice">Todavía no hay piezas desprendidas.</p>}
      {inspectedTarget&&<PenetrationInspector key={inspectId} target={inspectedTarget} onClose={()=>setInspectId(null)}/>}
    </div>}
  </section>
}
