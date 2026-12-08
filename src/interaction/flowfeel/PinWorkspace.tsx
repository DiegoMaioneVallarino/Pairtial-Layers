import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import { useSelection } from '../SelectionCoordinator'
import { sameTarget } from '../selection.model'
import { eligibility, resolveTarget } from './interaction.model'
import type { InputSource, InteractionTarget } from './interaction.model'
import { commitPin, holdProgress, PIN_HOLD_MS, previewPin } from './pin.model'
import type { PinCommand, PinPreview, PinShelf } from './pin.model'
import PenetrationInspector from './PenetrationInspector'

export default function PinWorkspace({target,investigationId,pins,onCommit,onRemove,open,setOpen}:{target:InteractionTarget|null;investigationId:string;pins:PinShelf;onCommit:(command:PinCommand)=>void;onRemove:(id:string)=>void;open:boolean;setOpen:(v:boolean)=>void}) {
  const {selection,select}=useSelection()
  const [inspect,setInspect]=useState<string|null>(null),[release,setRelease]=useState<string|null>(null)
  const inspected=pins.find(p=>p.id===inspect)
  const inspectedTarget=inspected?resolveTarget(inspected.origin):null
  return <section className="pin-workspace" aria-label="Fijar conocimiento">
    <div className="flowfeel-lab-heading"><span><strong>Fijar</strong> · Referencias de trabajo · {pins.length} {pins.length===1?'pieza fijada':'piezas fijadas'}</span><button type="button" className="text-button" aria-expanded={open} onClick={()=>{setOpen(!open);setRelease(null);setInspect(null)}}>{open?'Cerrar referencias fijadas':'Abrir referencias fijadas'}</button></div>
    {open&&<div className="pin-body">
      <p className="local-notice">Fijar expresa una decisión humana de conservar una referencia durante esta investigación. No certifica su verdad, no elimina incertidumbre y todavía no bloquea cambios del futuro runtime.</p>
      <PinTrial key={`${investigationId}:${target?.surface}:${target?.id}`} target={target} investigationId={investigationId} already={pins.some(p=>p.id===`${target?.surface}:${target?.id}`)} onCommit={onCommit}/>
      <div className="pin-collection">{pins.map(p=><article key={p.id} className="pin-piece"><small className="pin-badge">◆ FIJADA POR EL USUARIO · NO VERIFICADA POR ESTA ACCIÓN</small><strong>{p.label}</strong><small>{p.origin.id} · {p.refs.join(' · ')} · Caso simulado</small><div className="flowfeel-actions"><button type="button" className="text-button" onClick={()=>{if(!sameTarget(selection,p.origin))select(p.origin)}}>Localizar original</button><button type="button" className="text-button" onClick={()=>setInspect(p.id)}>Penetrar</button><button type="button" className="text-button" onClick={()=>setRelease(p.id)}>Liberar</button></div>{release===p.id&&<div className="pin-release"><span>¿Retirar esta decisión de trabajo? La referencia original no cambia.</span><button type="button" className="text-button" onClick={()=>setRelease(null)}>Cancelar</button><button type="button" className="text-button flowfeel-confirm" onClick={()=>{onRemove(p.id);setRelease(null);if(inspect===p.id)setInspect(null)}}>Confirmar liberación</button></div>}<details className="flowfeel-trace"><summary>Comando local JSON</summary><pre>{JSON.stringify(p.command,null,2)}</pre></details></article>)}</div>
      {!pins.length&&<p className="local-notice">No hay referencias fijadas en esta investigación.</p>}
      {inspectedTarget&&<PenetrationInspector key={inspect} target={inspectedTarget} onClose={()=>setInspect(null)}/>}
    </div>}
  </section>
}
interface ActiveHold { start:number; preview:PinPreview; pointerId:number|null; key:string|null }
function PinTrial({target,investigationId,already,onCommit}:{target:InteractionTarget|null;investigationId:string;already:boolean;onCommit:(command:PinCommand)=>void}) {
  const [progress,setProgress]=useState(0),[holding,setHolding]=useState(false),[alternative,setAlternative]=useState<PinPreview|null>(null),[message,setMessage]=useState('')
  const active=useRef<ActiveHold|null>(null),frame=useRef<number>(0),handle=useRef<HTMLButtonElement>(null)
  const blocked=eligibility('pin',target)??(already?'Esta referencia ya está fijada.':null)
  function reset(){const h=active.current;active.current=null;cancelAnimationFrame(frame.current);setProgress(0);setHolding(false);if(h?.pointerId!=null&&handle.current?.hasPointerCapture(h.pointerId))handle.current.releasePointerCapture(h.pointerId)}
  function cancel(){reset();setAlternative(null);setMessage('Confirmación cancelada; no se fijó ninguna referencia.')}
  useEffect(()=>{function interrupt(){if(active.current){active.current=null;cancelAnimationFrame(frame.current);setProgress(0);setHolding(false);setMessage('Pulsación interrumpida; no se fijó nada.')}}function visibility(){if(document.hidden)interrupt()}window.addEventListener('blur',interrupt);document.addEventListener('visibilitychange',visibility);return()=>{active.current=null;cancelAnimationFrame(frame.current);window.removeEventListener('blur',interrupt);document.removeEventListener('visibilitychange',visibility)}},[])
  function begin(source:InputSource,pointerId:number|null,key:string|null){if(blocked||alternative||active.current)return false;const p=previewPin(target,investigationId,source);if(!p)return false;active.current={start:performance.now(),preview:p,pointerId,key};setHolding(true);setMessage('Mantén la pulsación hasta completar el círculo.');const tick=()=>{const h=active.current;if(!h)return;const value=holdProgress(performance.now()-h.start);setProgress(value);if(value<1)frame.current=requestAnimationFrame(tick);else setMessage('Umbral alcanzado. Suelta para fijar.');};frame.current=requestAnimationFrame(tick);return true}
  function finish(){const h=active.current;if(!h)return;const elapsedMs=performance.now()-h.start;const command=commitPin(h.preview,target,investigationId,{method:'hold',elapsedMs});reset();if(command&&!already){onCommit(command);setMessage('Referencia fijada por el usuario. No se verificó su verdad.')}else setMessage('Pulsación insuficiente o referencia no disponible; nada cambió.')}
  function inside(e:PointerEvent<HTMLButtonElement>){const r=e.currentTarget.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom}
  function propose(){const p=previewPin(target,investigationId,'button');if(p){setAlternative(p);setMessage('Revisa la referencia antes de confirmar.')}}
  function confirm(){if(!alternative)return;const command=commitPin(alternative,target,investigationId,{method:'explicit-confirmation'});setAlternative(null);if(command&&!already){onCommit(command);setMessage('Referencia fijada por confirmación explícita.')}else setMessage('La referencia cambió; repite la confirmación.')}
  return <div className="pin-trial" onKeyDown={e=>{if(e.key==='Escape'&&(active.current||alternative)){e.preventDefault();e.stopPropagation();cancel()}}}>
    <div className="pin-control"><button ref={handle} type="button" className="pin-handle" disabled={!!blocked||!!alternative} aria-label="Mantener pulsado y soltar para fijar; también con Espacio o Enter" onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;e.preventDefault();e.currentTarget.focus();if(begin(e.pointerType==='touch'?'touch':e.pointerType==='pen'?'pen':'mouse',e.pointerId,null))e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(active.current?.pointerId===e.pointerId&&!inside(e))cancel()}} onPointerUp={e=>{if(active.current?.pointerId===e.pointerId){if(inside(e))finish();else cancel()}}} onPointerCancel={e=>{if(active.current?.pointerId===e.pointerId)cancel()}} onLostPointerCapture={e=>{if(active.current?.pointerId===e.pointerId)cancel()}} onBlur={()=>{if(active.current)cancel()}} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)begin('keyboard',null,e.key)}}} onKeyUp={e=>{if(active.current?.key===e.key){e.preventDefault();finish()}}} onClick={e=>{if(e.detail===0&&!active.current&&!holding&&!blocked&&!alternative)propose()}}>
      <span className="pin-ring" style={{'--pin-progress':`${progress*100}%`} as CSSProperties}><span><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="10" y="18" width="20" height="16" rx="4" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M14 18 V12 a6 6 0 0 1 12 0 v6 M20 24 v5" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg></span></span><strong>{progress>=1?'Suelta para fijar':holding?'Mantén pulsado…':'Mantener para fijar'}</strong></button>
      <div className="pin-description"><small>REFERENCIA DE TRABAJO · {target?.id??'—'}</small><strong>{target?.label??'Selecciona una idea'}</strong><small>{blocked??`Mantén durante ${PIN_HOLD_MS/1000} s y suelta. Una pulsación breve no fija nada.`}</small><button type="button" className="text-button" disabled={!!blocked||holding||!!alternative} onClick={propose}>Alternativa: confirmar en dos pasos</button></div></div>
    {alternative&&<div className="flowfeel-preview"><div><strong>Fijar referencia de trabajo</strong><p>{target?.label}</p><small>Decisión humana; no evidencia nueva.</small></div><div className="flowfeel-actions"><button type="button" className="text-button" onClick={cancel}>Cancelar</button><button type="button" className="text-button flowfeel-confirm" onClick={confirm}>Confirmar fijación</button></div></div>}
    <div className="flowfeel-status" role="status" aria-live="polite">{message}</div>
  </div>
}
