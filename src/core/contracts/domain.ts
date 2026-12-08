/** Versioned, JSON-compatible boundary. No React or provider dependencies. */
export const SCHEMA_VERSION = 1 as const
export type JsonValue = null | boolean | number | string | readonly JsonValue[] | { readonly [key: string]: JsonValue }
export const knowledgeKinds = ['fact','hypothesis','constraint','inference','definition','decision','unknown','contradiction','prediction','observation'] as const
export type KnowledgeKind = typeof knowledgeKinds[number]
export const epistemicStates = ['unassessed','hypothetical','inferred','verified','refuted','unknown'] as const
export const executionStates = ['pending','running','verified','failed','invalidated','skipped','cancelled'] as const
export type ExecutionState = typeof executionStates[number]
export const operatorIds = ['Understand','Retrieve','Atomize','Derive','Compare','Challenge','Verify','Reconcile','Trace','Invalidate','Compose','Simulate','Abstract'] as const
export type OperatorId = typeof operatorIds[number]
export const responseStages = ['intent','blueprint','semantic','argument','materialized','final'] as const
export const entityKinds = ['intent','obligation','knowledge','evidence','inference','operation','execution','response','branch'] as const
export type EntityKind = typeof entityKinds[number]
export type Ref<K extends EntityKind = EntityKind> = { readonly kind: K; readonly id: string }
export interface Scope { readonly investigationId: string; readonly revision: number; readonly origin: 'synthetic-lab' | 'runtime' }
interface Base<K extends EntityKind> { readonly kind: K; readonly id: string; readonly scope: Scope }
export interface Intent extends Base<'intent'> { readonly text: string; readonly obligationRefs: readonly Ref<'obligation'>[] }
export interface Obligation extends Base<'obligation'> { readonly text: string; readonly required: boolean; readonly status: 'open' | 'satisfied' | 'unsatisfied' | 'waived' }
export interface Evidence extends Base<'evidence'> { readonly sourceKind: 'synthetic' | 'document' | 'web' | 'measurement' | 'user'; readonly locator: string; readonly excerpt: string }
export interface KnowledgeUnit extends Base<'knowledge'> {
  readonly knowledgeKind: KnowledgeKind; readonly text: string
  readonly epistemic: typeof epistemicStates[number]; readonly validity: 'current' | 'invalidated'
  readonly humanPinned: boolean; readonly evidenceRefs: readonly Ref<'evidence'>[]
}
export interface Inference extends Base<'inference'> { readonly premiseRefs: readonly Ref<'knowledge'>[]; readonly conclusionRefs: readonly Ref<'knowledge'>[]; readonly technique: string; readonly evidenceRefs: readonly Ref<'evidence'>[] }
export interface Operation extends Base<'operation'> { readonly operator: OperatorId; readonly title: string; readonly inputRefs: readonly Ref[]; readonly outputRefs: readonly Ref[]; readonly dependsOn: readonly Ref<'operation'>[]; readonly branchRef: Ref<'branch'>; readonly parameters: JsonValue }
export interface Execution extends Base<'execution'> { readonly operationRef: Ref<'operation'>; readonly attempt: number; readonly state: ExecutionState; readonly startedAt: string | null; readonly endedAt: string | null; readonly error: string | null; readonly usage: Usage | null }
export interface Usage { readonly inputTokens: number; readonly outputTokens: number; readonly costUsd: number | null; readonly durationMs: number }
export interface ResponseComponent extends Base<'response'> { readonly stage: typeof responseStages[number]; readonly text: string; readonly refs: readonly Ref[]; readonly publication: 'draft' | 'published' | 'withdrawn' }
export interface Branch extends Base<'branch'> { readonly label: string; readonly parentRef: Ref<'branch'> | null }
export type Entity = Intent | Obligation | Evidence | KnowledgeUnit | Inference | Operation | Execution | ResponseComponent | Branch
export interface Budget { readonly maxCalls: number; readonly maxTokens: number; readonly maxCostUsd: number | null; readonly maxDurationMs: number }
export interface Snapshot { readonly schemaVersion: 1; readonly scope: Scope; readonly entities: readonly Entity[]; readonly budget: Budget | null }
export const ref = <K extends EntityKind>(kind: K, id: string): Ref<K> => ({kind,id})
export const refKey = (value: Ref): string => `${value.kind}:${value.id}`
