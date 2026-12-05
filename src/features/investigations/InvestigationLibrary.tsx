import type { InvestigationWorkspace } from './investigation.model'

interface Props {
  workspace: InvestigationWorkspace
  onOpen: (id: string) => void
  onCreate: () => void
}

/** A compact, opt-in library. Existing three-surface layout is untouched. */
export default function InvestigationLibrary({ workspace, onOpen, onCreate }: Props) {
  return <section className="investigation-library" aria-label="Biblioteca de investigaciones">
    <button type="button" className="investigation-new text-button" onClick={onCreate}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
      <span>Nueva investigación</span>
    </button>
    <div className="investigation-cards">
      {workspace.investigations.map(item => <button key={item.id} type="button"
        className="investigation-card" aria-pressed={item.id === workspace.activeId}
        onClick={() => onOpen(item.id)}>
        <span className="investigation-card-id">{item.id}{item.id === workspace.activeId ? ' · Activa' : ''}</span>
        <strong>{item.title}</strong>
        <span className="investigation-card-meta">{item.example ? 'Caso simulado' : item.intention ? 'Intención local' : 'Sin intención'}{item.draft.trim() ? ' · Borrador' : ''}</span>
      </button>)}
    </div>
  </section>
}
