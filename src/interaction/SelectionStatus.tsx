import { useSelection } from './SelectionCoordinator'
import { directRefs, selectionLabel, surfaceCount } from './selection.model'
export default function SelectionStatus() {
  const { selection, clear } = useSelection()
  return <div className="shared-selection-bar">
    <div role="status" aria-live="polite" className="selection-summary">
      {selection ? <><span className="selection-light" aria-hidden="true"/><strong>Selección compartida</strong><span className="selection-description">{selectionLabel(selection)}</span><span className="selection-refs">{directRefs(selection).join(' · ')}</span><span className="selection-counts">{surfaceCount(selection,'live')} operaciones · {surfaceCount(selection,'reasoning')} nodos · {surfaceCount(selection,'response')} referencias en las etapas</span></> : <span>Selecciona una afirmación, nodo u operación para seguir sus relaciones.</span>}
    </div>
    {selection && <button type="button" className="text-button" onClick={clear}>Limpiar selección</button>}
  </div>
}
