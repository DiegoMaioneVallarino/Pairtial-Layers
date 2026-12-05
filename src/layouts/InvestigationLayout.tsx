import { useReducer, useState } from 'react'
import type { FormEvent } from 'react'
import LiveResearchSurface from '../features/live-research/LiveResearchSurface'
import ResponseSurface from '../features/response/ResponseSurface'
import ReasoningSurface from '../features/reasoning/ReasoningSurface'
import AdaptiveWorkspace from './AdaptiveWorkspace'
import InvestigationLibrary from '../features/investigations/InvestigationLibrary'
import { activeInvestigation, createWorkspace, workspaceReducer } from '../features/investigations/investigation.model'

export default function InvestigationLayout() {
  const [workspace, dispatch] = useReducer(workspaceReducer, undefined, createWorkspace)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const investigation = activeInvestigation(workspace)
  const { id, draft, example } = investigation
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    dispatch({ type: 'submit', id })
  }
  return <div className="investigation-layout">
    <div className="investigation-heading"><div className="investigation-heading-title"><div className="eyebrow">WORKSPACE EXPERIMENTAL · {id}</div><h1>{investigation.title}</h1></div><div className="workspace-example-actions"><span className="local-tag">{example ? 'Caso simulado · sin IA' : 'Sesión local · sin persistencia'}</span><button className="text-button" type="button" aria-expanded={libraryOpen} aria-controls="investigation-library-region" onClick={() => setLibraryOpen(value => !value)}>Investigaciones ({workspace.investigations.length})</button><button className="text-button" type="button" aria-pressed={example} onClick={() => dispatch({ type: 'toggleExample', id })}>{example ? 'Salir del ejemplo' : 'Cargar caso de prueba'}</button></div></div>
    <div id="investigation-library-region" hidden={!libraryOpen}>
      <InvestigationLibrary workspace={workspace} onOpen={id => dispatch({ type: 'open', id })} onCreate={() => dispatch({ type: 'create' })} />
    </div>
    <AdaptiveWorkspace investigationId={id} example={example}
      live={<LiveResearchSurface investigation={investigation} />}
      response={<ResponseSurface investigation={investigation} onClear={() => dispatch({ type: 'clear', id })} />}
      reasoning={<ReasoningSurface investigation={investigation} />}
    />
    <form className="intention-composer" onSubmit={submit}>
      <label htmlFor="intention-draft" className="sr-only">Intención de {investigation.title}</label>
      <textarea id="intention-draft" rows={2} value={draft} onChange={e => dispatch({ type: 'draft', id, value: e.target.value })} placeholder="Formula una intención…" aria-describedby="composer-hint" onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.form?.requestSubmit() } }} />
      <div className="composer-actions"><span id="composer-hint">Entrada local de prueba · Ctrl + Enter</span><button type="submit" className="composer-submit" disabled={!draft.trim()}>Mostrar intención <span aria-hidden="true">↑</span></button></div>
    </form>
  </div>
}
