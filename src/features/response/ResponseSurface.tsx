import AssembledResponse from './AssembledResponse'
import {useAssemblyChannel} from './AssemblyContext'
import {matchesInvestigation} from '../../core/pipeline/responseAssembly'
import type { Investigation } from '../investigations/investigation.model'
import ResponseExample from './ResponseExample'
import Surface from '../../shared/components/Surface'

export default function ResponseSurface({ investigation, onClear }: { investigation: Investigation; onClear: () => void }) {
  const { intention, example } = investigation
  const {entry}=useAssemblyChannel()
  const assembly=entry&&matchesInvestigation(entry.assembly,investigation.id,intention,example)?entry.assembly:null
  return <Surface id="response" title="Respuesta" index="02" className="response-surface">
    {example ? <ResponseExample /> : intention ? <div className="local-intention"><div className="intention-heading"><span>INTENCIÓN LOCAL</span><button type="button" className="text-button" onClick={onClear}>Quitar</button></div><p className="intention-text">{intention}</p><p role="status" className="local-notice">{assembly?'Borrador experimental ensamblado.':'Aún no hay un borrador ensamblado en esta superficie.'}</p>{assembly&&<AssembledResponse assembly={assembly}/>}</div> : <div className="empty-state response-empty">
      <svg viewBox="0 0 96 84" className="surface-illustration" aria-hidden="true"><rect x="20" y="9" width="56" height="66" rx="8"/><path d="M31 25H64M31 36H64M31 47H55M31 58H62"/></svg>
      <h3>Una intención para empezar</h3><p>Este espacio alojará el mensaje postcompuesto y sus diferentes capas semánticas.</p><span className="empty-label">Shell experimental · sin generación de IA</span>
    </div>}
  </Surface>
}
