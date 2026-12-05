import type { ReactNode } from 'react'

interface SurfaceProps { id: string; title: string; index: string; children: ReactNode; className?: string }
export default function Surface({ id, title, index, children, className = '' }: SurfaceProps) {
  return <section className={`surface ${className}`} aria-labelledby={`${id}-title`}>
    <header className="surface-header"><span className="surface-index" aria-hidden="true">{index}</span><h2 id={`${id}-title`}>{title}</h2></header>
    <div className="surface-content">{children}</div>
  </section>
}
