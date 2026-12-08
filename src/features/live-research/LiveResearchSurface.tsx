import GateG1Panel from './GateG1Panel'
import IntentExtractionPanel from './IntentExtractionPanel'
import ExperimentalPanel from './ExperimentalPanel'
import CheckpointPanel from './CheckpointPanel'
import type { Investigation } from '../investigations/investigation.model'
import OperationExample from './OperationExample'
import LocalRuntimePanel from './LocalRuntimePanel'
import ProviderBridgePanel from './ProviderBridgePanel'
import OperatorRegistryPanel from './OperatorRegistryPanel'
import TaskSchedulerPanel from './TaskSchedulerPanel'
import Surface from '../../shared/components/Surface'

export default function LiveResearchSurface({ investigation }: { investigation: Investigation }) {
  const { example } = investigation
  return <Surface id="live" title="Investigación en vivo" index="01" className="live-surface">
    {example ? <OperationExample /> : investigation.intention ? <><IntentExtractionPanel key={"intent:"+JSON.stringify([investigation.id,investigation.intention])} investigationId={investigation.id} intention={investigation.intention}/><LocalRuntimePanel key={JSON.stringify([investigation.id,investigation.intention])} investigationId={investigation.id} intention={investigation.intention} /><TaskSchedulerPanel key={"scheduler:"+JSON.stringify([investigation.id,investigation.intention])} investigationId={investigation.id} intention={investigation.intention}/><OperatorRegistryPanel/><ProviderBridgePanel key={"provider:"+JSON.stringify([investigation.id,investigation.intention])} intention={investigation.intention}/></> : <><div className="empty-state">
      <svg viewBox="0 0 96 84" className="surface-illustration" aria-hidden="true"><path d="M17 23H48M48 23V61M48 42H78M17 61H48"/><circle cx="17" cy="23" r="7"/><circle cx="48" cy="23" r="7"/><circle cx="78" cy="42" r="7"/><circle cx="17" cy="61" r="7"/><circle cx="48" cy="61" r="7"/></svg>
      <h3>Sin operaciones activas</h3><p>Introduce una intención para preparar el diagnóstico determinista local.</p>
      <span className="empty-label">Runtime local y bridge de proveedores disponibles</span>
    </div><CheckpointPanel key={investigation.id+":manual"} investigationId={investigation.id} mode="manual" run={null}/><CheckpointPanel key={investigation.id+":scheduler"} investigationId={investigation.id} mode="scheduler" run={null}/></>}
    <ExperimentalPanel/>
    <GateG1Panel/>
  </Surface>
}
