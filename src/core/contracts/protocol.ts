import type { Execution, ExecutionState, JsonValue, Ref, Scope } from './domain'

export const transitions: Readonly<Record<ExecutionState, readonly ExecutionState[]>> = {
  pending: ['running','skipped','cancelled','invalidated'],
  running: ['verified','failed','cancelled','invalidated'],
  verified: ['invalidated'], failed: ['invalidated'], skipped: ['invalidated'], cancelled: ['invalidated'], invalidated: [],
}
export const canTransition = (from: ExecutionState, to: ExecutionState): boolean => transitions[from].includes(to)
export const isTerminal = (state: ExecutionState): boolean => state !== 'pending' && state !== 'running'
/** Retry = new execution ID and attempt. A finished attempt is never reset. */
export function transitionExecution(execution: Execution, to: ExecutionState, at: string, error: string | null = null): Execution {
  if (!canTransition(execution.state,to)) throw new Error(`Illegal transition: ${execution.state} -> ${to}`)
  const t = Date.parse(at)
  if (!Number.isFinite(t) || (execution.startedAt !== null && t < Date.parse(execution.startedAt)) || (execution.endedAt !== null && t < Date.parse(execution.endedAt))) throw new Error('Invalid transition timestamp')
  if (to === 'failed' ? !error?.trim() : error !== null) throw new Error('Failure must carry an error; other transitions must not')
  return {...execution,state:to,startedAt:to==='running'?at:execution.startedAt,endedAt:isTerminal(to)?execution.endedAt??at:null,error:to==='invalidated'?execution.error:error}
}
export type RuntimeEventBody =
  | { readonly type: 'execution.transitioned'; readonly executionRef: Ref<'execution'>; readonly from: ExecutionState; readonly to: ExecutionState }
  | { readonly type: 'entity.recorded'; readonly ref: Ref }
  | { readonly type: 'command.accepted' | 'command.rejected'; readonly commandId: string; readonly reason: string | null }
export type RuntimeEvent = RuntimeEventBody & {
  readonly schemaVersion: 1; readonly eventId: string; readonly scope: Scope; readonly sequence: number; readonly occurredAt: string
  readonly correlationId: string; readonly causationId: string | null
}
export interface RuntimeCommand {
  readonly schemaVersion: 1; readonly commandId: string; readonly scope: Scope; readonly expectedRevision: number
  readonly type: 'execution.cancel' | 'execution.retry' | 'interaction.request'; readonly targets: readonly Ref[]; readonly payload: JsonValue
}
export interface ProtocolIssue { readonly code: string; readonly message: string }
/** Validates an in-memory typed event stream, not a transport decoder or executor. */
export function validateEventStream(events: readonly RuntimeEvent[], scope: Scope): ProtocolIssue[] {
  const issues: ProtocolIssue[] = [], seen = new Set<string>()
  let sequence = 0
  for (const e of events) {
    const add = (code: string, message: string) => issues.push({code,message:`${e.eventId}: ${message}`})
    if (e.schemaVersion!==1 || e.scope.investigationId!==scope.investigationId || e.scope.revision!==scope.revision || e.scope.origin!==scope.origin) add('scope','Wrong schema or scope')
    if (!e.eventId.trim() || seen.has(e.eventId)) add('identity','Duplicate or empty event ID')
    if (!Number.isSafeInteger(e.sequence) || e.sequence!==sequence+1) add('sequence','Expected contiguous sequence starting at 1')
    if (!Number.isFinite(Date.parse(e.occurredAt)) || !e.correlationId.trim()) add('metadata','Invalid timestamp or correlation')
    if (e.causationId!==null && !seen.has(e.causationId)) add('causation','Causation must point to an earlier event in this stream')
    if (e.type==='execution.transitioned' && !canTransition(e.from,e.to)) add('transition','Illegal execution transition')
    seen.add(e.eventId); sequence=e.sequence
  }
  return issues
}
