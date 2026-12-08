import { randomUUID } from 'node:crypto'

export const providerIds = ['mock', 'openai', 'anthropic', 'gemini']
const configs = {
  openai: ['OPENAI_API_KEY', 'OPENAI_MODEL'],
  anthropic: ['ANTHROPIC_API_KEY', 'ANTHROPIC_MODEL'],
  gemini: ['GEMINI_API_KEY', 'GEMINI_MODEL'],
}
export class BridgeError extends Error {
  constructor(code, status = 400) { super(code); this.code = code; this.status = status }
}
const count = n => Number.isSafeInteger(n) && n >= 0 ? n : null
const string = v => typeof v === 'string' && v.length ? v : null
export function catalog(env = process.env) {
  return providerIds.map(id => id === 'mock' ? { id, model: 'local-echo-v1', available: true, mode: 'mock' } : {
    id, model: string(env[configs[id][1]]), available: Boolean(env[configs[id][0]] && env[configs[id][1]]), mode: 'external',
  })
}
export function parseRequest(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !providerIds.includes(value.provider) || typeof value.prompt !== 'string' || !value.prompt.trim() || value.prompt.length > 16000 || ![256, 512, 1024, 2048].includes(value.maxOutputTokens)) throw new BridgeError('invalid_request')
  if (value.provider !== 'mock' && value.confirmed !== true) throw new BridgeError('confirmation_required')
  return {provider:value.provider,prompt:value.prompt,maxOutputTokens:value.maxOutputTokens,confirmed:value.confirmed===true}
}
export function buildRequest(req, env) {
  const [keyVar, modelVar] = configs[req.provider] ?? []
  const key = env[keyVar], model = env[modelVar]
  if (!key || !model) throw new BridgeError('provider_not_configured', 409)
  if (req.provider === 'openai') return {url:'https://api.openai.com/v1/chat/completions',headers:{Authorization:`Bearer ${key}`},body:{model,messages:[{role:'user',content:req.prompt}],max_completion_tokens:req.maxOutputTokens,store:false}}
  if (req.provider === 'anthropic') return {url:'https://api.anthropic.com/v1/messages',headers:{'x-api-key':key,'anthropic-version':'2023-06-01'},body:{model,messages:[{role:'user',content:req.prompt}],max_tokens:req.maxOutputTokens}}
  if (req.provider === 'gemini') {
    const id = model.replace(/^models\//,'')
    if (!/^[A-Za-z0-9._-]+$/.test(id)) throw new BridgeError('invalid_model_config',409)
    return {url:`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(id)}:generateContent`,headers:{'x-goog-api-key':key},body:{contents:[{role:'user',parts:[{text:req.prompt}]}],generationConfig:{maxOutputTokens:req.maxOutputTokens,candidateCount:1}}}
  }
  throw new BridgeError('invalid_provider')
}
export function normalize(provider, data) {
  if (!data || typeof data !== 'object') throw new BridgeError('invalid_provider_response',502)
  let text, finishReason, inputTokens, outputTokens, totalTokens, model, responseId
  if (provider==='openai') {
    const c=data.choices?.[0]; text=c?.message?.content; finishReason=c?.finish_reason; inputTokens=data.usage?.prompt_tokens; outputTokens=data.usage?.completion_tokens; totalTokens=data.usage?.total_tokens; model=data.model; responseId=data.id
  } else if (provider==='anthropic') {
    text=Array.isArray(data.content)?data.content.filter(p=>p?.type==='text'&&typeof p.text==='string').map(p=>p.text).join('\n'):null
    finishReason=data.stop_reason; inputTokens=data.usage?.input_tokens; outputTokens=data.usage?.output_tokens; model=data.model; responseId=data.id
    // Anthropic reports cache categories separately; do not invent a total.
  } else if (provider==='gemini') {
    const c=data.candidates?.[0]; text=Array.isArray(c?.content?.parts)?c.content.parts.filter(p=>!p?.thought&&typeof p?.text==='string').map(p=>p.text).join('\n'):null
    finishReason=c?.finishReason; inputTokens=data.usageMetadata?.promptTokenCount; outputTokens=data.usageMetadata?.candidatesTokenCount; totalTokens=data.usageMetadata?.totalTokenCount; model=data.modelVersion; responseId=data.responseId
  } else throw new BridgeError('invalid_provider')
  if (typeof text!=='string'||!text.trim()) throw new BridgeError('no_text_output',502)
  return {text,finishReason:string(finishReason),reportedModel:string(model),responseId:string(responseId),usage:{inputTokens:count(inputTokens),outputTokens:count(outputTokens),totalTokens:count(totalTokens),costUsd:null}}
}
const httpCode = status => status===401||status===403?'provider_auth':status===429?'provider_rate_limit':status===400||status===404?'provider_request_rejected':status>=500?'provider_unavailable':'provider_http_error'
export async function generate(raw, {env=process.env,fetcher=fetch,timeoutMs=60000,signal}={}) {
  const req=parseRequest(raw), start=performance.now(), attemptId=randomUUID()
  const meta={attemptId,provider:req.provider,requestedModel:catalog(env).find(p=>p.id===req.provider).model,maxOutputTokens:req.maxOutputTokens}
  if (req.provider==='mock') return {...meta,mode:'mock',text:`[Ensayo determinista, no IA]\n${req.prompt.trim().slice(0,2000)}`,finishReason:'mock',reportedModel:'local-echo-v1',responseId:null,usage:{inputTokens:0,outputTokens:0,totalTokens:0,costUsd:0},durationMs:Math.round(performance.now()-start)}
  const request=buildRequest(req,env)
  const timeout=AbortSignal.timeout(timeoutMs), combined=signal?AbortSignal.any([timeout,signal]):timeout
  try {
    const response=await fetcher(request.url,{method:'POST',headers:{'Content-Type':'application/json',...request.headers},body:JSON.stringify(request.body),signal:combined,redirect:'error'})
    if (!response.ok) { await response.body?.cancel(); throw new BridgeError(httpCode(response.status),502) }
    const data=await response.json().catch(()=>{throw new BridgeError('invalid_provider_response',502)})
    return {...meta,mode:'external',...normalize(req.provider,data),durationMs:Math.round(performance.now()-start)}
  } catch(e) {
    if (timeout.aborted) throw new BridgeError('provider_timeout',504)
    if (signal?.aborted) throw new BridgeError('request_cancelled',499)
    if (e instanceof BridgeError) throw e
    throw new BridgeError('provider_network_error',502)
  }
}
