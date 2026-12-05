import type { ReactNode } from 'react'

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="wordmark"><span>SILVANA <b>LAYERS</b></span></div>
        <span className="app-subtitle">Entorno experimental de razonamiento</span>
        <div className="build-label"><span className="status-dot"/> <span>v0.6 · Interaction Foundation</span></div>
      </header>
      <main className="app-main">{children}</main>
      <footer className="app-footer"><span>Flowfeel Laboratory · Build 6 de 123</span><span>Sin conexión a proveedores</span></footer>
    </div>
  )
}
