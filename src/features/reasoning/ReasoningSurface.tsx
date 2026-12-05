import type { Investigation } from '../investigations/investigation.model'
import ReasoningExample from './ReasoningExample'
import Surface from '../../shared/components/Surface'

export default function ReasoningSurface({ investigation }: { investigation: Investigation }) {
  const { example } = investigation
  return <Surface id="reasoning" title="Razonamiento" index="03" className="reasoning-surface">
    {example ? <ReasoningExample /> : <div className="empty-state">
      <svg viewBox="0 0 96 84" className="surface-illustration" aria-hidden="true"><path d="M19 19L48 41L77 19M48 41V66"/><circle cx="19" cy="19" r="8"/><circle cx="77" cy="19" r="8"/><rect x="38" y="31" width="20" height="20" rx="5"/><circle cx="48" cy="66" r="8"/></svg>
      <h3>Espacio de conocimiento</h3><p>Aquí se explorarán premisas, hipótesis, inferencias y evidencias.</p>
      <span className="empty-label">Sin grafo generado</span>
    </div>}
  </Surface>
}
