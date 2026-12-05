import { useState } from 'react'
import { stages } from '../../shared/fixtures/threeSurfaces'

export default function ResponseExample() {
  const [stageId, setStageId] = useState<string>('final')
  const stage = stages.find(item => item.id === stageId) ?? stages[5]
  return <div className="example-stack">
    <div className="example-caption">CASO SIMULADO · COMPARACIÓN DE DISEÑOS</div>
    <nav aria-label="Estados del mensaje" className="stage-nav">
      {stages.map(item => <button key={item.id} type="button" aria-pressed={stageId === item.id} onClick={() => setStageId(item.id)}>{item.label}</button>)}
    </nav>
    <article className="example-article" aria-live="polite">
      <h3>{stage.title}</h3><p>{stage.text}</p>
      <div className="semantic-items">{stage.items.map(item => <div key={item}>{item}</div>)}</div>
    </article>
    <p className="local-notice">Contenido de referencia ficticio, no generado ni verificado por IA.</p>
  </div>
}
