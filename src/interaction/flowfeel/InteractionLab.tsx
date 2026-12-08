import { useRef, useState } from 'react'
import PenetrationInspector from './PenetrationInspector'
import DetachWorkspace from './DetachWorkspace'
import ConfrontWorkspace from './ConfrontWorkspace'
import StretchWorkspace from './StretchWorkspace'
import PinWorkspace from './PinWorkspace'
import ResumeWorkspace from './ResumeWorkspace'
import { startPenetration } from './penetration.model'
import type { PinShelf, PinCommand } from './pin.model'
import type { DetachShelf } from './detach.model'
import type { CSSProperties, PointerEvent } from 'react'
import { useSelection } from '../SelectionCoordinator'
import { eligibility, finishGesture, gestureProgress, makePreview, moveGesture, recordTrial, resolveTarget, startGesture, verbs } from './interaction.model'
import type { CognitiveInteraction, CognitiveVerb, GestureSession, InputSource, InteractionTarget } from './interaction.model'

export default function InteractionLab({investigationId,pieces,onDetach,onRemove,pins,onPin,onUnpin}:{investigationId:string;pieces:DetachShelf;onDetach:(command:CognitiveInteraction)=>void;onRemove:(id:string)=>void;pins:PinShelf;onPin:(command:PinCommand)=>void;onUnpin:(id:string)=>void}) {
  const { selection, exploration, dispatch } = useSelection()
  const target = resolveTarget(selection)
  const [open,setOpen] = useState(false)
  const [detachOpen,setDetachOpen]=useState(false)
  const [confrontOpen,setConfrontOpen]=useState(false)
  const [stretchOpen,setStretchOpen]=useState(false)
  const [pinOpen,setPinOpen]=useState(false)
  const [resumeOpen,setResumeOpen]=useState(false)
  return <><SelectedLab key={`${target?`${target.surface}:${target.id}`:'none'}:${exploration.restoration}`} initialPath={exploration.context.depthPath} target={target} investigationId={investigationId} open={open} toggle={()=>setOpen(v=>!v)} pieces={pieces} onDetach={command=>{onDetach(command);dispatch({type:'command',command});setDetachOpen(true)}} onRemove={onRemove} detachOpen={detachOpen} setDetachOpen={setDetachOpen} onConfront={()=>setConfrontOpen(true)} onStretch={()=>setStretchOpen(true)} onPin={()=>setPinOpen(true)} onResume={()=>setResumeOpen(true)}/><ConfrontWorkspace target={target} pieces={pieces} investigationId={investigationId} open={confrontOpen} setOpen={setConfrontOpen}/><StretchWorkspace target={target} investigationId={investigationId} open={stretchOpen} setOpen={setStretchOpen}/><PinWorkspace target={target} investigationId={investigationId} pins={pins} onCommit={command=>{onPin(command);dispatch({type:'command',command})}} onRemove={onUnpin} open={pinOpen} setOpen={setPinOpen}/><ResumeWorkspace open={resumeOpen} setOpen={setResumeOpen}/></>
}
function SelectedLab({target,investigationId,open,toggle,pieces,onDetach,onRemove,detachOpen,setDetachOpen,onConfront,onStretch,onPin,onResume,initialPath}:{target:InteractionTarget|null;initialPath:readonly string[]|null;investigationId:string;open:boolean;toggle:()=>void;pieces:DetachShelf;onDetach:(command:CognitiveInteraction)=>void;onRemove:(id:string)=>void;detachOpen:boolean;setDetachOpen:(open:boolean)=>void;onConfront:()=>void;onStretch:()=>void;onPin:()=>void;onResume:()=>void}) {
  const {dispatch}=useSelection()
  const [penetrating,setPenetrating]=useState(!!initialPath)
  function openDepth(){if(penetrating)return;setPenetrating(true);if(target){const session=startPenetration(target);if(session)dispatch({type:'depth',target,path:session.path,active:true})}}
  function closeDepth(){setPenetrating(false);if(target)dispatch({type:'close-depth',target})}
  return <section className="flowfeel-lab" aria-label="Laboratorio Flowfeel">
    <div className="flowfeel-lab-heading"><span><strong>Flowfeel</strong> · Laboratorio de interacción</span><div className="flowfeel-actions">{target && <button type="button" className="text-button flowfeel-confirm" aria-expanded={penetrating} onClick={()=>{if(penetrating)closeDepth();else openDepth()}}>{penetrating?'Cerrar profundidad':'Penetrar selección ↘'}</button>}<button type="button" className="text-button" aria-expanded={open} aria-controls="flowfeel-lab-content" onClick={toggle}>{open?'Cerrar laboratorio':'Abrir laboratorio'}</button></div></div>
    {target && penetrating && <PenetrationInspector target={target} initialPath={initialPath} active onClose={closeDepth}/>}
    <DetachWorkspace target={target} investigationId={investigationId} pieces={pieces} onCommit={onDetach} onRemove={onRemove} open={detachOpen} setOpen={setDetachOpen}/>
    {open && <div id="flowfeel-lab-content" className="flowfeel-lab-body">
      <p className="local-notice">Ensayos locales sobre el caso simulado. Penetrar inspecciona referencias existentes; Desprender conserva referencias locales; Enfrentar compara referencias y relaciones explícitas. Tensar prepara una solicitud de esfuerzo local. Fijar conserva una decisión humana de trabajo, no una verificación. Retomar recupera el contexto visual, no revierte comandos. Ningún comando modifica conocimiento, prioridades ni ejecuta APIs.</p>
      <GestureTrial target={target} investigationId={investigationId} onPenetrate={openDepth} onDetach={onDetach} onConfront={onConfront} onStretch={onStretch} onPin={onPin} onResume={onResume}/>
    </div>}
  </section>
}
function GestureTrial({target,investigationId,onPenetrate,onDetach,onConfront,onStretch,onPin,onResume}:{target:InteractionTarget|null;investigationId:string;onPenetrate:()=>void;onDetach:(command:CognitiveInteraction)=>void;onConfront:()=>void;onStretch:()=>void;onPin:()=>void;onResume:()=>void}) {
  const [verb,setVerb]=useState<CognitiveVerb>('penetrate')
  const [gesture,setGesture]=useState<GestureSession|null>(null)
  const active=useRef<GestureSession|null>(null)
  const source=useRef<InputSource>('mouse')
  const handle=useRef<HTMLButtonElement>(null)
  const [preview,setPreview]=useState<CognitiveInteraction|null>(null)
  const [trial,setTrial]=useState<CognitiveInteraction|null>(null)
  const [message,setMessage]=useState('')
  const blocked=eligibility(verb,target)
  function clearGesture() {
    const current=active.current;active.current=null;setGesture(null)
    if(current && handle.current?.hasPointerCapture(current.pointerId)) handle.current.releasePointerCapture(current.pointerId)
  }
  function cancel() {clearGesture();setPreview(null);setMessage('Ensayo cancelado. El objeto no cambió.')}
  function propose(input:InputSource) {
    if(!target || blocked) return
    const next=makePreview(verb,target,investigationId,input)
    if(next){setPreview(next);setMessage('Previsualización preparada. No se ejecutó ninguna operación.')}
  }
  function start(e:PointerEvent<HTMLButtonElement>) {
    if(blocked || preview || active.current || e.button!==0 || !e.isPrimary) return
    e.preventDefault();e.currentTarget.focus();e.currentTarget.setPointerCapture(e.pointerId)
    source.current=e.pointerType==='touch'?'touch':e.pointerType==='pen'?'pen':'mouse'
    active.current=startGesture(e.pointerId,e.clientX,e.clientY);setGesture(active.current);setMessage('Arrastra para explorar la activación.')
  }
  function move(e:PointerEvent<HTMLButtonElement>) {
    if(!active.current || active.current.pointerId!==e.pointerId) return
    active.current=moveGesture(active.current,e.pointerId,e.clientX,e.clientY);setGesture(active.current)
  }
  function finish(e:PointerEvent<HTMLButtonElement>,cancelled=false) {
    if(!active.current || active.current.pointerId!==e.pointerId) return
    const final=cancelled?active.current:moveGesture(active.current,e.pointerId,e.clientX,e.clientY)
    const accepted=finishGesture(final,e.pointerId,cancelled);clearGesture()
    if(accepted) propose(source.current)
    else setMessage(cancelled?'Gesto cancelado.':'Gesto por debajo del umbral; no se creó un comando.')
  }
  function commit() {
    if(!preview||!target)return
    const result=recordTrial(preview,target,investigationId)
    setPreview(null);setTrial(result)
    if(result?.verb==='penetrate'){onPenetrate();setMessage('Profundidad abierta. Solo se consultaron referencias del ejemplo.')}
    else if(result?.verb==='detach'){onDetach(result);setMessage('Referencia enviada al espacio de extracción; las piezas repetidas no se duplican.')}
    else if(result?.verb==='stretch'){onStretch();setMessage('Tensión abierta. Ajusta y previsualiza la intensidad antes de registrar una solicitud.') }
    else setMessage(result?'Ensayo registrado localmente. No se ejecutó el verbo cognitivo.':'La referencia cambió; vuelve a previsualizar.')
  }
  return <div className="flowfeel-trial" onKeyDown={e=>{if(e.key==='Escape'&&(active.current||preview)){e.preventDefault();e.stopPropagation();cancel()}}}>
    <div className="flowfeel-target"><span>OBJETO DE INTERACCIÓN</span><strong>{target?.label??'Sin selección'}</strong><small>{target?`${target.surface} · ${target.id} · ${target.refs.join(' / ')}`:'Selecciona una frase, nodo u operación en cualquiera de las tres superficies.'}</small></div>
    <div className="flowfeel-verbs" aria-label="Registro de verbos">{verbs.map(v=><button type="button" key={v.id} className="flowfeel-verb" aria-pressed={verb===v.id} onClick={()=>{clearGesture();setVerb(v.id);setPreview(null);setTrial(null);setMessage('')}}><strong>{v.label}</strong><small>{v.build} · {v.id==='penetrate'?'exploración local':v.id==='detach'?'extracción local':v.id==='confront'?'comparación local':v.id==='stretch'?'esfuerzo local':v.id==='pin'?'fijación local':'recuperación local'}</small><span>{v.description}</span></button>)}</div>
    {verb==='stretch'&&<button type="button" className="text-button flowfeel-confirm" disabled={!!blocked} onClick={onStretch}>Abrir tensión de esfuerzo</button>}
    {verb==='confront'&&<button type="button" className="text-button flowfeel-confirm" onClick={onConfront}>Abrir comparador de dos objetos</button>}
    {verb==='resume'?<button type="button" className="text-button flowfeel-confirm" onClick={onResume}>Abrir historial y Retomar</button>:verb==='pin'?<button type="button" className="text-button flowfeel-confirm" disabled={!!blocked} onClick={onPin}>Abrir fijación deliberada</button>:<div className="flowfeel-gesture-zone">
      <button ref={handle} type="button" className="flowfeel-handle" disabled={!!blocked||!!preview} aria-label="Arrastrar para previsualizar; Enter o Espacio también previsualiza" onPointerDown={start} onPointerMove={move} onPointerUp={e=>finish(e)} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>finish(e,true)} onClick={e=>{if(e.detail===0&&!active.current&&!preview)propose('keyboard')}}>
        <span className="flowfeel-ring" style={{'--gesture-progress':`${gestureProgress(gesture)*100}%`} as CSSProperties} data-active={gesture?.activated??false}><span aria-hidden="true">↔</span></span><strong>{gesture?'Arrastrando…':'Arrastra para ensayar'}</strong>
      </button>
      <div className="flowfeel-gesture-description"><strong>{verbs.find(v=>v.id===verb)?.label}</strong><span>{blocked??'Arrastra al menos 12 px y suelta, o usa la alternativa de previsualización. Escape cancela.'}</span><button type="button" className="text-button" disabled={!!blocked||!!preview||!!gesture} onClick={()=>propose('button')}>Previsualizar sin arrastrar</button></div>
    </div>}
    {preview && <div className="flowfeel-preview"><div><strong>Previsualización del comando · sin costo</strong><p>{preview.verb} → {preview.targets[0]?.id} · {preview.source}</p><small>{preview.verb==='penetrate'?'Abrir consulta las referencias del caso; no modifica el conocimiento.':preview.verb==='detach'?'Conservar una referencia local sin alterar el original.':preview.verb==='stretch'?'Abrir el control de intensidad; no modifica prioridades.':'Registrar solo confirma el ensayo del protocolo; la mecánica real llegará en su build.'}</small></div><div className="flowfeel-actions"><button type="button" className="text-button" onClick={cancel}>Cancelar</button><button type="button" className="text-button flowfeel-confirm" onClick={commit}>{preview.verb==='penetrate'?'Abrir profundidad':preview.verb==='detach'?'Desprender pieza':preview.verb==='stretch'?'Abrir tensión':'Registrar ensayo'}</button></div></div>}
    <div role="status" aria-live="polite" className="flowfeel-status">{message}</div>
    {trial && <details className="flowfeel-trace"><summary>Último comando de prueba (JSON)</summary><pre>{JSON.stringify(trial,null,2)}</pre></details>}
  </div>
}
