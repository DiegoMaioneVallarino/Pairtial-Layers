/** Session-local domain model. No provider calls or durable persistence. */
export interface Investigation {
  id: string
  title: string
  intention: string | null
  draft: string
  example: boolean
}

export interface InvestigationWorkspace {
  investigations: Investigation[]
  activeId: string
  nextId: number
}

export type WorkspaceAction =
  | { type: 'create' }
  | { type: 'open'; id: string }
  | { type: 'draft'; id: string; value: string }
  | { type: 'submit'; id: string }
  | { type: 'clear'; id: string }
  | { type: 'toggleExample'; id: string }

function newInvestigation(n: number): Investigation {
  return { id: `INV-${n}`, title: `Investigación ${n}`, intention: null, draft: '', example: false }
}

export function createWorkspace(): InvestigationWorkspace {
  const first = newInvestigation(1)
  return { investigations: [first], activeId: first.id, nextId: 2 }
}

export function activeInvestigation(state: InvestigationWorkspace): Investigation {
  const active = state.investigations.find(item => item.id === state.activeId)
  if (!active) throw new Error('Investigación activa no encontrada')
  return active
}

export function workspaceReducer(state: InvestigationWorkspace, action: WorkspaceAction): InvestigationWorkspace {
  if (action.type === 'create') {
    const item = newInvestigation(state.nextId)
    return { investigations: [...state.investigations, item], activeId: item.id, nextId: state.nextId + 1 }
  }
  if (action.type === 'open') {
    return state.investigations.some(item => item.id === action.id)
      ? { ...state, activeId: action.id } : state
  }
  if (!state.investigations.some(item => item.id === action.id)) return state
  return { ...state, investigations: state.investigations.map(item => {
    if (item.id !== action.id) return item
    switch (action.type) {
      case 'draft': return { ...item, draft: action.value }
      case 'clear': return { ...item, intention: null }
      case 'toggleExample': return { ...item, example: !item.example }
      case 'submit': {
        const intention = item.draft.trim()
        if (!intention) return item
        const label = intention.replace(/\s+/g, ' ')
        const chars = Array.from(label)
        const title = chars.length > 52 ? chars.slice(0, 51).join('') + '…' : label
        return { ...item, intention, title, draft: '', example: false }
      }
    }
  }) }
}
