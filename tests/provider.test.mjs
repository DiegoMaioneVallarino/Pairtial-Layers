import assert from 'node:assert/strict'
import { once } from 'node:events'
import { buildRequest, catalog, generate, normalize, parseRequest } from '../server/providers/bridge.mjs'
import { createProviderServer } from '../server/provider-server.mjs'
const env={OPENAI_API_KEY:'test-key',OPENAI_MODEL:'test-openai',ANTHROPIC_API_KEY:'test-key',ANTHROPIC_MODEL:'test-claude',GEMINI_API_KEY:'test-key',GEMINI_MODEL:'test-gemini'}
const base={prompt:'Test intent',maxOutputTokens:512,confirmed:true}
const cases={openai:{choices:[{message:{content:'answer'},finish_reason:'stop'}],usage:{prompt_tokens:8,completion_tokens:3,total_tokens:11},model:'test-model',id:'r1'},anthropic:{content:[{type:'thinking',thinking:'ignore'},{type:'text',text:'answer'}],usage:{input_tokens:8,output_tokens:3},stop_reason:'end_turn',model:'test-model',id:'r2'},gemini:{candidates:[{content:{parts:[{text:'ignore',thought:true},{text:'answer'}]},finishReason:'STOP'}],usageMetadata:{promptTokenCount:8,candidatesTokenCount:3,totalTokenCount:11},modelVersion:'test-model',responseId:'r3'}}
assert.equal(catalog({}).filter(p=>p.available).length,1)
assert.equal(catalog(env).filter(p=>p.available).length,4)
assert.ok(!JSON.stringify(catalog(env)).includes('test-key'))
for(const invalid of [null,{}, {...base,provider:'openai',confirmed:false},{...base,provider:'mock',prompt:' '},{...base,provider:'mock',maxOutputTokens:99999},{...base,provider:'evil'},{...base,provider:'mock',prompt:'a'.repeat(16001)}]) assert.throws(()=>parseRequest(invalid))
let calls=0
const mock=await generate({...base,provider:'mock'},{env:{},fetcher:()=>{throw Error('must not call')}})
assert.equal(mock.usage.totalTokens,0);assert.equal(mock.mode,'mock')
for(const [provider,data] of Object.entries(cases)){
  const req={...base,provider}, mapped=buildRequest(req,env)
  assert.ok(mapped.url.startsWith('https://'));assert.ok(!mapped.url.includes('test-key'));assert.ok(JSON.stringify(mapped.headers).includes('test-key'))
  const result=await generate(req,{env,fetcher:async(url,init)=>{calls++;assert.equal(url,mapped.url);assert.equal(init.redirect,'error');assert.equal(init.method,'POST');assert.deepEqual(JSON.parse(init.body),mapped.body);return Response.json(data)}})
  assert.equal(result.text,'answer');assert.equal(result.mode,'external');assert.equal(result.usage.inputTokens,8);assert.equal(result.usage.outputTokens,3);assert.equal(result.usage.costUsd,null);assert.equal(result.usage.totalTokens,provider==='anthropic'?null:11)
  assert.ok(!JSON.stringify(result).includes('test-key'))
  assert.throws(()=>normalize(provider,{}),{code:'no_text_output'})
}
assert.equal(calls,3)
for(const [status,code] of [[401,'provider_auth'],[429,'provider_rate_limit'],[404,'provider_request_rejected'],[503,'provider_unavailable']])await assert.rejects(generate({...base,provider:'openai'},{env,fetcher:async()=>new Response('secret',{status})}),{code})
await assert.rejects(generate({...base,provider:'openai'},{env:{}}),{code:'provider_not_configured'})
await assert.rejects(generate({...base,provider:'openai'},{env,fetcher:async()=>{throw Error('secret')}}),{code:'provider_network_error'})
await assert.rejects(generate({...base,provider:'openai'},{env,fetcher:async()=>new Response('not JSON')}),{code:'invalid_provider_response'})
const keepAlive=setInterval(()=>{},1000)
try{await assert.rejects(generate({...base,provider:'openai'},{env,timeoutMs:5,fetcher:async(_url,{signal})=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}))}),{code:'provider_timeout'})}finally{clearInterval(keepAlive)}
const server=createProviderServer({env,fetcher:async()=>Response.json(cases.openai)})
server.listen(0,'127.0.0.1');await once(server,'listening');const url=`http://127.0.0.1:${server.address().port}`
const headers={Origin:'http://localhost:5173','X-Silvana-Bridge':'1','Content-Type':'application/json'}
try{
  assert.equal((await fetch(url+'/providers')).status,403)
  assert.equal((await fetch(url+'/providers',{headers:{...headers,Origin:'https://evil.test'}})).status,403)
  assert.equal((await fetch(url+'/providers',{headers:{Origin:headers.Origin}})).status,403)
  const catalogRes=await fetch(url+'/providers',{headers});assert.equal(catalogRes.status,200);assert.equal(catalogRes.headers.get('access-control-allow-origin'),headers.Origin);assert.ok(!(await catalogRes.text()).includes('test-key'))
  const pre=await fetch(url+'/generate',{method:'OPTIONS',headers:{Origin:headers.Origin}});assert.equal(pre.status,204)
  const post=body=>fetch(url+'/generate',{method:'POST',headers,body:JSON.stringify(body)})
  assert.equal((await post({...base,provider:'openai',confirmed:false})).status,400)
  const response=await post({...base,provider:'mock'});assert.equal(response.status,200);assert.equal((await response.json()).result.usage.totalTokens,0)
  const external=await post({...base,provider:'openai'});assert.equal(external.status,200);assert.equal((await external.json()).result.text,'answer')
}finally{server.close();await once(server,'close')}
console.log('Provider bridge: mock, 3 adapter fixtures, failure paths, timeout and loopback HTTP/CORS passed.')
