import { operations } from '../../shared/fixtures/threeSurfaces'
import { useSelection } from '../../interaction/SelectionCoordinator'

export default function OperationExample() {
  const { selection, select, mark } = useSelection()
  const current = operations.find(op=>selection?.surface==='live'&&op.id===selection.id) ?? operations.find(op=>mark({surface:'live',id:op.id})==='related')
  return <div className="example-stack">
    <div className="example-caption">INSTANTÁNEA SIMULADA</div>
    <div className="operation-list">{operations.map(op => {const target={surface:'live' as const,id:op.id};const state=mark(target);return <button type="button" key={op.id} className="operation-example" data-selection={state} aria-label={`${op.name} · ${op.status}${state==='related'?' · relacionada':''}`} aria-pressed={state==='primary'} onClick={()=>select(target)}><span className="operation-title">{op.name}</span><span className="operation-meta"><span>{op.operator}</span><span>{op.status}</span></span></button>})}</div>
    <div className="example-inspector" aria-live="polite">{current ? <><span className="example-caption">{current.id} · {current.operator}{selection?.surface!=='live'?' · primera operación relacionada':''}</span><p>{current.description}</p><span className="example-caption">Referencias: {current.refs.join(' · ')}</span></> : <p>{selection?'No hay operaciones directamente asociadas en esta instantánea.':'Selecciona una operación para ver sus referencias.'}</p>}</div>
    <p className="local-notice">Estados de una maqueta estática. No hay operaciones reales en curso.</p>
  </div>
}
