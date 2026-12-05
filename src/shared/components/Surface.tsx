import type { ReactNode } from 'react'
import { usePanelControls } from '../../layouts/AdaptiveWorkspace'

import { useOptionalSelection } from '../../interaction/SelectionCoordinator'
import { surfaceCount } from '../../interaction/selection.model'
import type { SurfaceId } from '../../interaction/selection.model'

interface SurfaceProps { id: string; title: string; index: string; children: ReactNode; className?: string }
export default function Surface({ id, title, index, children, className = '' }: SurfaceProps) {
  const controls = usePanelControls(id)
  const selection = useOptionalSelection()
  const count = selection && ['live','response','reasoning'].includes(id) ? surfaceCount(selection.selection,id as SurfaceId) : 0
  const collapsed = controls?.collapsed ?? false
  return <section id={`${id}-surface`} data-panel={id} data-collapsed={collapsed} data-focused={controls?.focused ?? false} className={`surface ${className}`} aria-labelledby={`${id}-title`}>
    <header className="surface-header"><span className="surface-index" aria-hidden="true">{index}</span><h2 id={`${id}-title`}>{title}</h2>{count>0&&<span className="surface-linked-indicator" role="img" title={`${count} referencias vinculadas`} aria-label={`${count} referencias vinculadas`}><span className="selection-light" aria-hidden="true"/></span>}
      {controls && <div className="surface-actions">
        <button type="button" className="surface-action" aria-label={`${collapsed ? 'Expandir' : 'Contraer'} ${title}`} title={`${collapsed ? 'Expandir' : 'Contraer'} ${title}`} aria-expanded={!collapsed} aria-controls={`${id}-content`} onClick={controls.toggle}><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="4" width="14" height="12" rx="2"/><path d={collapsed ? 'M7 10h6m-3-3v6' : 'M7 10h6'}/></svg></button>
        {!collapsed && <button type="button" className="surface-action" aria-pressed={controls.focused} aria-label={`${controls.focused ? 'Salir de enfoque de' : 'Enfocar'} ${title}`} title={controls.focused ? 'Salir de enfoque' : 'Enfocar superficie'} onClick={controls.focus}><svg viewBox="0 0 20 20" aria-hidden="true"><path d={controls.focused ? 'M3 7h4V3m10 4h-4V3M3 13h4v4m10-4h-4v4' : 'M3 7V3h4m6 0h4v4M3 13v4h4m6 0h4v-4'}/></svg></button>}
      </div>}
    </header>
    <div className="surface-content" id={`${id}-content`} hidden={collapsed}>{children}</div>
  </section>
}
