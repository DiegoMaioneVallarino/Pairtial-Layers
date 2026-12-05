import { useState } from 'react'
import { operations } from '../../shared/fixtures/threeSurfaces'

export default function OperationExample() {
  const [id, setId] = useState<string>('OP3')
  const current = operations.find(item => item.id === id) ?? operations[2]
  return <div className="example-stack">
    <div className="example-caption">INSTANTÁNEA SIMULADA</div>
    <div className="operation-list">{operations.map(op => <button type="button" key={op.id} className="operation-example" aria-pressed={id === op.id} onClick={() => setId(op.id)}><span className="operation-title">{op.name}</span><span className="operation-meta"><span>{op.operator}</span><span>{op.status}</span></span></button>)}</div>
    <div className="example-inspector" aria-live="polite"><span className="example-caption">{current.id} · {current.operator}</span><p>{current.description}</p><span className="example-caption">Referencias: {current.refs.join(' · ')}</span></div>
    <p className="local-notice">Estados de una maqueta estática. No hay operaciones reales en curso.</p>
  </div>
}
