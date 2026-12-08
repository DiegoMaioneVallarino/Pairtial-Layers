import { defaultRegistry } from '../../core/operators/registry'
const labels={local:'Local ejecutable','provider-trial':'Ensayo con proveedor',planned:'Planificado'} as const
export default function OperatorRegistryPanel(){
  return <details className="provider-bridge"><summary>Operator Registry · 13 contratos</summary><div className="example-stack"><p>Catálogo de transformaciones. Las operaciones planificadas todavía no son ejecutables.</p>{defaultRegistry.list().map(d=><details className="runtime-diagnostic" key={d.id}><summary>{d.id} v{d.version} · {labels[d.availability]}</summary><p>{d.purpose}</p><small>Entrada: {d.inputKinds.join(', ')}</small><small>Salida prevista: {d.outputKinds.join(', ')}</small><small>{d.validation}</small>{d.availability==='provider-trial'&&<small>Ensayo en Provider Bridge. No produce entidades verificadas ni modifica el snapshot.</small>}</details>)}</div></details>
}
