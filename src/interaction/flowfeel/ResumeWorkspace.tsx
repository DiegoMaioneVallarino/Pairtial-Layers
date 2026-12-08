import { useState } from 'react'
import type { CSSProperties } from 'react'
import { useSelection } from '../SelectionCoordinator'
import { motionPresets, trailLabels } from './resume.model'
import type { TrailEntry } from './resume.model'
import { selectionLabel } from '../selection.model'
import { stages } from '../../shared/fixtures/threeSurfaces'
const stageLabel=(id:string)=>stages.find(s=>s.id===id)?.label??id
const symbols={selection:'◎',stage:'▤',penetrate:'↘',detach:'↗',confront:'↔',stretch:'⤢',pin:'◆',checkpoint:'◇',resume:'↶'}
export default function ResumeWorkspace({open,setOpen}:{open:boolean;setOpen:(v:boolean)=>void}) {
  const {exploration,dispatch}=useSelection()
  const [preview,setPreview]=useState<number|null>(null)
  const [message,setMessage]=useState('')
  const entry=exploration.entries.find(e=>e.id===preview)
  const last=exploration.entries.at(-1)
  function confirm(item:TrailEntry){dispatch({type:'resume',id:item.id,investigationId:item.investigationId});setPreview(null);setMessage(`Contexto #${item.id} recuperado. No se repitieron ni deshicieron operaciones.`)}
  return <section className="resume-workspace" aria-label="Retomar exploración" onKeyDown={e=>{if(e.key==='Escape'&&preview!==null){e.preventDefault();e.stopPropagation();setPreview(null)}}}>
    <div className="flowfeel-lab-heading"><span><strong>Retomar</strong> · Rastro de exploración · {exploration.entries.length} puntos</span><button type="button" className="text-button" aria-expanded={open} onClick={()=>{setOpen(!open);setPreview(null)}}>{open?'Cerrar historial':'Abrir historial'}</button></div>
    {open&&<div className="resume-body">
      <p className="local-notice">Recupera selección, estado de respuesta y ruta de profundidad registrada. No es deshacer: las colecciones, comparaciones y solicitudes actuales no se restauran ni se ejecutan de nuevo. Historial temporal del caso activo (hasta 100 puntos).</p>
      <div className="resume-current"><div><strong>Contexto actual</strong><small>{stageLabel(exploration.context.stageId)} · {exploration.context.selection?selectionLabel(exploration.context.selection):'Sin selección'}</small></div><button className="text-button flowfeel-confirm" type="button" onClick={()=>{dispatch({type:'checkpoint'});setMessage('Punto de retorno registrado.')}}>◇ Marcar punto</button></div>
      {exploration.entries.length===0?<p className="resume-empty">Selecciona una afirmación o explora el caso para construir tu rastro.</p>:<ol className="resume-trail" aria-label="Puntos registrados">{exploration.entries.map(item=><li key={item.id}><button type="button" className="resume-entry" aria-pressed={item.id===preview} data-last={item.id===last?.id} onClick={()=>{setPreview(item.id);setMessage('')}}><span className="resume-symbol" aria-hidden="true">{symbols[item.kind]}</span><span className="resume-entry-content"><small>#{item.id} · {trailLabels[item.kind]}</small><strong>{item.label}</strong><small>{stageLabel(item.context.stageId)}{item.context.depthPath?` · ${item.context.depthPath.length} niveles`:''}</small></span></button></li>)}</ol>}
      {entry&&<div className="resume-preview"><strong>Retomar #{entry.id} · {trailLabels[entry.kind]}</strong><span>Selección: {entry.context.selection?selectionLabel(entry.context.selection):'Sin selección'}</span><span>Respuesta: {stageLabel(entry.context.stageId)}</span><span>Profundidad: {entry.context.depthPath?.join(' → ')??'Sin ruta guardada'}</span><small>Solo se recupera el contexto visual. Escape cancela.</small><div className="flowfeel-actions"><button type="button" className="text-button" onClick={()=>setPreview(null)}>Cancelar</button><button type="button" className="text-button flowfeel-confirm" onClick={()=>confirm(entry)}>Retomar este punto</button></div></div>}
      {preview!==null&&!entry&&<p>Este punto ya no está disponible en el historial.</p>}
      <div role="status" className="flowfeel-status">{message}</div>
      <MotionLab/>
    </div>}
  </section>
}
function MotionLab(){
  const [preset,setPreset]=useState<typeof motionPresets[number]['id']>('fluid')
  const [sample,setSample]=useState(0)
  const [verb,setVerb]=useState<keyof typeof symbols>('penetrate')
  const current=motionPresets.find(p=>p.id===preset)!
  return <section className="motion-lab" aria-label="Laboratorio de movimiento"><div><strong>Motion Lab</strong><p className="local-notice">Muestras visuales aisladas; no cambian los gestos ni los umbrales existentes. Se respeta la preferencia de movimiento reducido del sistema.</p></div>
    <div className="motion-presets">{motionPresets.map(p=><button type="button" className="text-button" key={p.id} aria-pressed={preset===p.id} onClick={()=>{setPreset(p.id);setSample(n=>n+1)}}>{p.label} · {p.duration} ms</button>)}</div>
    <div className="motion-verbs">{(['penetrate','detach','confront','stretch','pin','resume'] as const).map(v=><button type="button" className="text-button" key={v} aria-pressed={verb===v} onClick={()=>{setVerb(v);setSample(n=>n+1)}}>{trailLabels[v]}</button>)}</div>
    <div className="motion-sample" style={{'--motion-duration':`${current.duration}ms`} as CSSProperties} aria-hidden="true"><div className="motion-guide"/><div className="motion-object" data-verb={verb} key={sample}>{symbols[verb]}</div></div>
    <button className="text-button flowfeel-confirm" type="button" onClick={()=>setSample(n=>n+1)}>Repetir muestra · {trailLabels[verb]}</button>
  </section>
}
