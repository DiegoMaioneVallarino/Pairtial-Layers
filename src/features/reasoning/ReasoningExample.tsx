import { nodes, edges } from '../../shared/fixtures/threeSurfaces'
import { useSelection } from '../../interaction/SelectionCoordinator'
import { directRefs, graphRefs } from '../../interaction/selection.model'

export default function ReasoningExample() {
  const { selection, select, mark } = useSelection()
  const refs = directRefs(selection)
  const current = nodes.find(node => selection?.surface==='reasoning' && node.id===selection.id) ?? nodes.find(node=>refs.includes(node.id))
  const related = graphRefs(selection)
  return <div className="example-stack">
    <div className="example-caption">GRAFO SIMULADO · 5 UNIDADES</div>
    <div className="example-graph">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="example-edges">{edges.map(([from,to]) => { const a=nodes.find(n=>n.id===from)!, b=nodes.find(n=>n.id===to)!; const linked=related.has(from)&&related.has(to); return <line key={`${from}-${to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={linked?'linked-edge':undefined} stroke={linked?'var(--spectral-purple)':'var(--accent)'} strokeOpacity={linked ? .95 : .28} strokeWidth={linked?2:1.3} vectorEffect="non-scaling-stroke" /> })}</svg>
      {nodes.map(node => {const target={surface:'reasoning' as const,id:node.id};const state=mark(target);return <button type="button" key={node.id} className="graph-object" style={{left:`${node.x}%`,top:`${node.y}%`}} aria-label={`${node.kind} ${node.id}: ${node.label}${state==='related'?' · relacionado':''}`} data-selection={state} aria-pressed={state==='primary'} onClick={()=>select(target)}><span>{node.id}</span><small>{node.label}</small></button>})}
    </div>
    <div className="example-inspector" aria-live="polite">{current ? <><span className="example-caption">{current.id} · {current.kind}{selection?.surface!=='reasoning'?' · referencia directa':''}</span><p>{current.detail}</p>{related.size>1&&<span className="example-caption">Nodos vinculados: {Array.from(related).join(' · ')}</span>}</> : <p>{selection?'La selección no tiene un nodo directo en este grafo de prueba.':'Selecciona una unidad para inspeccionar su significado y relaciones.'}</p>}</div>
    <p className="local-notice">Los vínculos indican relaciones del escenario, no veracidad. Se muestra un salto de vecindad.</p>
  </div>
}
