import { useRef, useState } from 'react'
import type { SelectionTarget } from '../selection.model'
import { ascend, currentDepth, descend, startPenetration } from './penetration.model'
import type { DepthSession } from './penetration.model'
import { useSelection } from '../SelectionCoordinator'
import { restoreDepth } from './resume.model'

export default function PenetrationInspector({target,onClose,initialPath,active=false}:{target:SelectionTarget;onClose:()=>void;initialPath?:readonly string[]|null;active?:boolean}) {
  const {dispatch}=useSelection()
  const [session,setSession]=useState(()=>restoreDepth(target,initialPath??null)??startPenetration(target))
  const heading=useRef<HTMLHeadingElement>(null)
  if (!session) return <div className="penetration-inspector"><p>No hay referencias navegables para esta selección.</p><button type="button" className="text-button" onClick={onClose}>Cerrar</button></div>
  const entry=currentDepth(session)
  function navigate(next:DepthSession) {setSession(next);dispatch({type:'depth',target,path:next.path,active});heading.current?.focus()}
  return <section className="penetration-inspector" aria-label="Profundidad semántica" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();if(session.path.length>1)navigate(ascend(session));else onClose()}}}>
    <header className="penetration-heading"><div><strong>Penetrar · profundidad semántica</strong><small>Exploración local · caso simulado</small></div><button type="button" className="text-button" onClick={onClose}>Cerrar</button></header>
    <nav className="penetration-path" aria-label="Ruta de profundidad">{session.path.map((id,i)=><button key={id} type="button" className="text-button" aria-current={i===session.path.length-1?'location':undefined} disabled={i===session.path.length-1} onClick={()=>navigate(ascend(session,i))}>{i+1}. {id==='selection'?'Selección':id.startsWith('origin:')?'Origen':id.startsWith('missing:')?'Sin evidencia':id}</button>)}</nav>
    <h3 ref={heading} tabIndex={-1} className="penetration-title">{entry.title}</h3>
    <div key={entry.id} className="penetration-layer" style={{borderInlineStartWidth:Math.min(5,session.path.length+1)}}>
      <span className="example-caption">NIVEL {session.path.length} · {entry.kind}</span><p>{entry.text}</p>
      {entry.links.length ? <div className="penetration-links">{entry.links.map(l=><button key={l.to} type="button" className="penetration-link" onClick={()=>navigate(descend(session,l.to))}><span><small>{l.relation}</small><strong>{session.entries[l.to]?.title}</strong></span><span aria-hidden="true">↘</span></button>)}</div> : <div className="penetration-end">Fin de la traza disponible. No se generan fuentes ni inferencias adicionales.</div>}
    </div>
    <div className="penetration-footer"><button type="button" className="text-button" disabled={session.path.length===1} onClick={()=>navigate(ascend(session))}>← Subir un nivel</button><small>La selección original permanece intacta.</small></div>
  </section>
}
