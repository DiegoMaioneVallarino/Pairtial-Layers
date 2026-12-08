import type { ReactNode } from 'react'

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="wordmark"><span>PAIRTIAL <b>LAYERS</b></span></div>
        <span className="app-subtitle">Entorno experimental de razonamiento</span>
        <div className="build-label"><span className="status-dot"/> <span>v0.27 · Verification & Intervention</span></div>
      </header>
      <main className="app-main">{children}</main>
      <footer className="app-footer"><span>Cognitive Runtime · Build 25 de 123</span><span>Bridge local · conexión bajo demanda</span></footer>
    </div>
  )
}
