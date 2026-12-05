import { useState } from 'react'
import { nodes, edges } from '../../shared/fixtures/threeSurfaces'

export default function ReasoningExample() {
  const [id, setId] = useState<string>('C1')
  const current = nodes.find(node => node.id === id) ?? nodes[3]
  return <div className="example-stack">
    <div className="example-caption">GRAFO SIMULADO · 5 UNIDADES</div>
    <div className="example-graph">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="example-edges">{edges.map(([from,to]) => { const a=nodes.find(n=>n.id===from)!, b=nodes.find(n=>n.id===to)!; return <line key={`${from}-${to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--accent)" strokeOpacity={id===from||id===to ? .9 : .35} strokeWidth="1.3" vectorEffect="non-scaling-stroke" /> })}</svg>
      {nodes.map(node => <button type="button" key={node.id} className="graph-object" style={{left:`${node.x}%`,top:`${node.y}%`}} aria-label={`${node.kind} ${node.id}: ${node.label}`} aria-pressed={id===node.id} onClick={()=>setId(node.id)}><span>{node.id}</span><small>{node.label}</small></button>)}
    </div>
    <div className="example-inspector" aria-live="polite"><span className="example-caption">{current.id} · {current.kind}</span><p>{current.detail}</p></div>
    <p className="local-notice">Selección local de nodos. La sincronización entre superficies llega en v0.5.</p>
  </div>
}
