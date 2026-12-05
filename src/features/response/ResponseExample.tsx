import { useState } from 'react'
import { stages } from '../../shared/fixtures/threeSurfaces'
import { useSelection } from '../../interaction/SelectionCoordinator'
import { finalFragments, itemId, stageTargets } from '../../interaction/selection.model'

export default function ResponseExample() {
  const [stageId, setStageId] = useState<string>('final')
  const stage = stages.find(item => item.id === stageId) ?? stages[5]
  const { select, mark } = useSelection()
  return <div className="example-stack">
    <div className="example-caption">CASO SIMULADO · COMPARACIÓN DE DISEÑOS</div>
    <nav aria-label="Estados del mensaje" className="stage-nav">
      {stages.map(item => { const related=stageTargets(item.id).some(target=>mark(target)!=='none'); return <button key={item.id} type="button" aria-pressed={stageId === item.id} data-linked-stage={related} aria-label={`${item.label}${related ? ' · contiene referencias relacionadas' : ''}`} onClick={() => setStageId(item.id)}>{item.label}{related && <span className="stage-link-dot" aria-hidden="true"/>}</button> })}
    </nav>
    <article className="example-article"><h3>{stage.title}</h3>
      <p>{stage.id === 'final' ? finalFragments.map((fragment,i)=>{ const target={surface:'response' as const,id:fragment.id}; const state=mark(target); return <span key={fragment.id}>{i>0?' ':''}<button type="button" className="claim-span" data-selection={state} aria-pressed={state==='primary'} aria-label={`${fragment.text}${state==='related'?' · relacionada':''}`} onClick={()=>select(target)}>{fragment.text}</button></span> }) : stage.text}</p>
      <div className="semantic-items">{stage.items.map((item,i)=>{const target={surface:'response' as const,id:itemId(stage.id,i)};const state=mark(target);return <button type="button" className="semantic-item" key={target.id} data-selection={state} aria-pressed={state==='primary'} aria-label={`${item}${state==='related'?' · relacionada':''}`} onClick={()=>select(target)}>{item}</button>})}</div>
    </article>
    <p className="local-notice">Contenido de referencia ficticio, no generado ni verificado por IA.</p>
  </div>
}
