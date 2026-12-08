export type ProviderId = 'mock' | 'openai' | 'anthropic' | 'gemini'
export type ProviderInfo = { id: ProviderId; model: string | null; available: boolean; mode: 'mock' | 'external' }
export interface ProviderRequest { provider: ProviderId; prompt: string; maxOutputTokens: 256 | 512 | 1024 | 2048; confirmed: boolean }
export interface ProviderResult {
  attemptId: string; provider: ProviderId; requestedModel: string; reportedModel: string | null; responseId: string | null
  mode: 'mock' | 'external'; text: string; finishReason: string | null; maxOutputTokens: number; durationMs: number
  usage: { inputTokens: number | null; outputTokens: number | null; totalTokens: number | null; costUsd: number | null }
}
const base='http://127.0.0.1:4315'
const ids: readonly string[]=['mock','openai','anthropic','gemini']
const obj=(v:unknown): v is Record<string,unknown> => typeof v==='object'&&v!==null&&!Array.isArray(v)
const nullableString=(v:unknown)=>v===null||typeof v==='string'
const nullableNumber=(v:unknown)=>v===null||(typeof v==='number'&&Number.isFinite(v)&&v>=0)
export const isProviderInfo=(v:unknown):v is ProviderInfo=>obj(v)&&typeof v.id==='string'&&ids.includes(v.id)&&nullableString(v.model)&&typeof v.available==='boolean'&&v.mode===(v.id==='mock'?'mock':'external')
export function isProviderResult(v:unknown):v is ProviderResult {
  return obj(v)&&typeof v.provider==='string'&&ids.includes(v.provider)&&v.mode===(v.provider==='mock'?'mock':'external')&&typeof v.attemptId==='string'&&typeof v.requestedModel==='string'&&nullableString(v.reportedModel)&&nullableString(v.responseId)&&typeof v.text==='string'&&nullableString(v.finishReason)&&typeof v.maxOutputTokens==='number'&&typeof v.durationMs==='number'&&nullableNumber(v.durationMs)&&obj(v.usage)&&['inputTokens','outputTokens','totalTokens','costUsd'].every(k=>nullableNumber((v.usage as Record<string,unknown>)[k]))
}
async function call(path:string, init:RequestInit):Promise<Record<string,unknown>> {
  const res=await fetch(base+path,{...init,headers:{'X-Silvana-Bridge':'1',...init.headers}})
  const body:unknown=await res.json()
  if(!obj(body))throw new Error('invalid_bridge_response')
  if(!res.ok)throw new Error(typeof body.error==='string'?body.error:'bridge_error')
  if(body.schemaVersion!==1)throw new Error('invalid_bridge_version')
  return body
}
export async function listProviders(signal?:AbortSignal):Promise<ProviderInfo[]> {
  const body=await call('/providers',{method:'GET',signal})
  if(!Array.isArray(body.providers)||!body.providers.every(isProviderInfo))throw new Error('invalid_catalog')
  return body.providers
}
export async function requestGeneration(request:ProviderRequest,signal?:AbortSignal):Promise<ProviderResult> {
  const body=await call('/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request),signal})
  if(!isProviderResult(body.result)||body.result.provider!==request.provider||body.result.maxOutputTokens!==request.maxOutputTokens)throw new Error('invalid_result')
  return body.result
}
