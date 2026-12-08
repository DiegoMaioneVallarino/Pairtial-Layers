import { createContext, useContext, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { SelectionProvider } from '../interaction/SelectionCoordinator'
import SelectionStatus from '../interaction/SelectionStatus'
import InteractionLab from '../interaction/flowfeel/InteractionLab'
import { addPiece, removePiece } from '../interaction/flowfeel/detach.model'
import { addPin, removePin } from '../interaction/flowfeel/pin.model'
import type { PinShelf } from '../interaction/flowfeel/pin.model'
import type { DetachShelf } from '../interaction/flowfeel/detach.model'
import { focusPanel, gridTracks, initialLayout, isCollapsed, panelIds, resizePair, togglePanel } from './adaptive.model'
import type { AdaptiveLayout, PanelId } from './adaptive.model'

const labels: Record<PanelId, string> = { live: 'Investigación en vivo', response: 'Respuesta', reasoning: 'Razonamiento' }
interface PanelControls { collapsed: boolean; focused: boolean; toggle: () => void; focus: () => void }
const LayoutContext = createContext<{ state: AdaptiveLayout; toggle: (id: PanelId) => void; focus: (id: PanelId) => void } | null>(null)
export function usePanelControls(id: string): PanelControls | null {
  const context = useContext(LayoutContext)
  if (!context || !panelIds.includes(id as PanelId)) return null
  const panel = id as PanelId
  return { collapsed: isCollapsed(context.state, panel), focused: context.state.focus === panel, toggle: () => context.toggle(panel), focus: () => context.focus(panel) }
}
interface Drag { pointerId: number; x: number; leftPx: number; rightPx: number; state: AdaptiveLayout }
export default function AdaptiveWorkspace({ live, response, reasoning, investigationId, example }: { live: ReactNode; response: ReactNode; reasoning: ReactNode; investigationId: string; example: boolean }) {
  const [state, setState] = useState(initialLayout)
  const [shelves,setShelves]=useState<Record<string,DetachShelf>>({})
  const [pinShelves,setPinShelves]=useState<Record<string,PinShelf>>({})
  const [dragging, setDragging] = useState(false)
  const drag = useRef<Drag | null>(null)
  const grid = useRef<HTMLDivElement>(null)
  function measure(left: PanelId, right: PanelId) {
    const a = grid.current?.querySelector(`[data-panel="${left}"]`)
    const b = grid.current?.querySelector(`[data-panel="${right}"]`)
    return a && b ? { leftPx: a.getBoundingClientRect().width, rightPx: b.getBoundingClientRect().width } : null
  }
  function separator(left: PanelId, right: PanelId) {
    const disabled = isCollapsed(state, left) || isCollapsed(state, right)
    function start(e: PointerEvent<HTMLDivElement>) {
      if (disabled || e.button !== 0 || drag.current) return
      const sizes = measure(left, right)
      if (!sizes) return
      e.preventDefault(); e.currentTarget.focus(); e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = { pointerId: e.pointerId, x: e.clientX, ...sizes, state }; setDragging(true)
    }
    function move(e: PointerEvent<HTMLDivElement>) {
      const d = drag.current
      if (!d || d.pointerId !== e.pointerId) return
      setState(resizePair(d.state, left, right, d.leftPx, d.rightPx, e.clientX - d.x))
    }
    function finish(e: PointerEvent<HTMLDivElement>, cancel = false) {
      const d = drag.current
      if (!d || d.pointerId !== e.pointerId) return
      if (cancel) setState(d.state)
      drag.current = null; setDragging(false)
      if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
    }
    function keyboard(e: KeyboardEvent<HTMLDivElement>) {
      if (e.key === 'Escape' && drag.current) { const d = drag.current; setState(d.state); drag.current = null; setDragging(false); if (e.currentTarget.hasPointerCapture(d.pointerId)) e.currentTarget.releasePointerCapture(d.pointerId); return }
      if (disabled || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
      const sizes = measure(left, right)
      if (!sizes) return
      e.preventDefault()
      const delta = e.key === 'Home' ? -sizes.leftPx : e.key === 'End' ? sizes.rightPx : (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 50 : 15)
      setState(s => resizePair(s, left, right, sizes.leftPx, sizes.rightPx, delta))
    }
    const total = state.weights[left] + state.weights[right]
    return <div className="workspace-divider" role="separator" aria-label={`Redimensionar ${labels[left]} y ${labels[right]}`} aria-orientation="vertical" aria-controls={`${left}-surface ${right}-surface`} aria-disabled={disabled} aria-valuemin={0} aria-valuemax={100} aria-valuenow={total ? Math.round(100 * state.weights[left] / total) : 50} tabIndex={disabled ? -1 : 0} onPointerDown={start} onPointerMove={move} onPointerUp={e => finish(e)} onPointerCancel={e => finish(e, true)} onLostPointerCapture={e => finish(e, true)} onKeyDown={keyboard}><span /></div>
  }
  return <LayoutContext.Provider value={{ state, toggle: id => setState(s => togglePanel(s, id)), focus: id => setState(s => focusPanel(s, id)) }}>
    <div className="workspace-layout-bar"><span>Distribución adaptable</span><button type="button" className="text-button" onClick={() => setState(initialLayout())}>Restablecer vista</button></div>
    <SelectionProvider key={`${investigationId}:${example}`} investigationId={investigationId}>
    {example && <><SelectionStatus /><InteractionLab investigationId={investigationId} pieces={shelves[investigationId]??[]} pins={pinShelves[investigationId]??[]} onPin={command=>setPinShelves(prev=>({...prev,[investigationId]:addPin(prev[investigationId]??[],command,investigationId)}))} onUnpin={id=>setPinShelves(prev=>({...prev,[investigationId]:removePin(prev[investigationId]??[],id)}))} onDetach={command=>setShelves(prev=>({...prev,[investigationId]:addPiece(prev[investigationId]??[],command,investigationId)}))} onRemove={id=>setShelves(prev=>({...prev,[investigationId]:removePiece(prev[investigationId]??[],id)}))}/></>}
    <div ref={grid} className={`surfaces-grid adaptive-grid${dragging ? ' is-resizing' : ''}`} style={{ '--workspace-tracks': gridTracks(state) } as CSSProperties} key={investigationId}>
      {live}{separator('live', 'response')}{response}{separator('response', 'reasoning')}{reasoning}
    </div>
    </SelectionProvider>
  </LayoutContext.Provider>
}
