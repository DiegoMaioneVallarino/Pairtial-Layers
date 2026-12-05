import { useState } from 'react'
import type { FormEvent } from 'react'
import LiveResearchSurface from '../features/live-research/LiveResearchSurface'
import ResponseSurface from '../features/response/ResponseSurface'
import ReasoningSurface from '../features/reasoning/ReasoningSurface'

export default function InvestigationLayout() {
  const [draft, setDraft] = useState('')
  const [example, setExample] = useState(false)
  const [intention, setIntention] = useState<string | null>(null)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft.trim()) return
    setExample(false)
    setIntention(draft.trim())
    setDraft('')
  }
  return <div className="investigation-layout">
    <div className="investigation-heading"><div><div className="eyebrow">WORKSPACE EXPERIMENTAL</div><h1>Investigación</h1></div><div className="workspace-example-actions"><span className="local-tag">{example ? "Caso simulado · sin IA" : "Sesión local · sin persistencia"}</span><button className="text-button" type="button" aria-pressed={example} onClick={() => setExample(value => !value)}>{example ? "Salir del ejemplo" : "Cargar caso de prueba"}</button></div></div>
    <div className="surfaces-grid">
      <LiveResearchSurface example={example} />
      <ResponseSurface example={example} intention={intention} onClear={() => setIntention(null)} />
      <ReasoningSurface example={example} />
    </div>
    <form className="intention-composer" onSubmit={submit}>
      <label htmlFor="intention-draft" className="sr-only">Intención de investigación</label>
      <textarea id="intention-draft" rows={2} value={draft} onChange={e => setDraft(e.target.value)} placeholder="Formula una intención…" aria-describedby="composer-hint" onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.form?.requestSubmit() } }} />
      <div className="composer-actions"><span id="composer-hint">Entrada local de prueba · Ctrl + Enter</span><button type="submit" className="composer-submit" disabled={!draft.trim()}>Mostrar intención <span aria-hidden="true">↑</span></button></div>
    </form>
  </div>
}
