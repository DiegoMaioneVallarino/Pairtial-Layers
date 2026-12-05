export const panelIds = ['live', 'response', 'reasoning'] as const
export type PanelId = typeof panelIds[number]
export interface AdaptiveLayout { weights: Record<PanelId, number>; collapsed: PanelId[]; focus: PanelId | null }
export const panelMinimum: Record<PanelId, number> = { live: 190, response: 260, reasoning: 190 }
export function initialLayout(): AdaptiveLayout {
  return { weights: { live: 1, response: 2, reasoning: 1 }, collapsed: [], focus: null }
}
export function isCollapsed(state: AdaptiveLayout, id: PanelId) { return state.focus !== null ? state.focus !== id : state.collapsed.includes(id) }
export function togglePanel(state: AdaptiveLayout, id: PanelId): AdaptiveLayout {
  if (state.focus) {
    const previous = { ...state, focus: null, collapsed: state.collapsed.filter(p => p !== state.focus) }
    return id === state.focus ? togglePanel(previous, id) : { ...previous, collapsed: previous.collapsed.filter(p => p !== id) }
  }
  const collapsed = state.collapsed.includes(id) ? state.collapsed.filter(p => p !== id) : [...state.collapsed, id]
  return collapsed.length === panelIds.length ? state : { ...state, collapsed }
}
export function focusPanel(state: AdaptiveLayout, id: PanelId): AdaptiveLayout {
  return { ...state, focus: state.focus === id ? null : id }
}
export function resizePair(state: AdaptiveLayout, left: PanelId, right: PanelId, leftPx: number, rightPx: number, delta: number): AdaptiveLayout {
  if (left === right || isCollapsed(state, left) || isCollapsed(state, right)) return state
  const sum = leftPx + rightPx
  if (![leftPx, rightPx, delta].every(Number.isFinite) || sum < panelMinimum[left] + panelMinimum[right]) return state
  // Track weights represent excess over the minimum widths, not total widths.
  const available = sum - panelMinimum[left] - panelMinimum[right]
  if (available <= 0) return state
  const nextLeft = Math.max(panelMinimum[left], Math.min(sum - panelMinimum[right], leftPx + delta))
  const weight = state.weights[left] + state.weights[right] || 1
  const fraction = (nextLeft - panelMinimum[left]) / available
  return { ...state, weights: { ...state.weights, [left]: weight * fraction, [right]: weight * (1 - fraction) } }
}
export function gridTracks(state: AdaptiveLayout): string {
  const open = panelIds.filter(id => !isCollapsed(state, id))
  const fixed = 20 + 54 * (panelIds.length - open.length) + open.reduce((n, id) => n + panelMinimum[id], 0)
  const total = open.reduce((n, id) => n + state.weights[id], 0)
  return panelIds.map(id => {
    if (isCollapsed(state, id)) return '54px'
    const share = total > 0 ? state.weights[id] / total : 1 / open.length
    const offset = panelMinimum[id] - fixed * share
    return `calc(${share * 100}% ${offset < 0 ? "-" : "+"} ${Math.abs(offset)}px)`
  }).join(' 10px ')
}
