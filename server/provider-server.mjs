import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'
import { createEventRelay } from './events/relay.mjs'
import { BridgeError, catalog, generate } from './providers/bridge.mjs'

export function createProviderServer({env=process.env,fetcher=fetch,timeoutMs=60000}={}) {
  const origins=new Set((env.SILVANA_UI_ORIGINS||'http://localhost:5173,http://127.0.0.1:5173').split(',').map(s=>s.trim()))
  let active=false
  const relay=createEventRelay()
  return createServer(async (req,res)=>{
    const origin=req.headers.origin, allowed=typeof origin==='string'&&origins.has(origin)
    const send=(status,data)=>{if(!res.destroyed&&!res.writableEnded){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))}}
    // Loopback only, strict browser origin and custom header; no wildcard CORS.
    if(!allowed) return send(403,{error:'origin_denied'})
    res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin')
    if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, X-Silvana-Bridge, Last-Event-ID'});return res.end()}
    // EventSource cannot set custom headers; GET is read-only and scoped to an opaque run ID.
    if(req.method==='GET'&&req.url?.startsWith('/events/')){await relay(req,res,send);if(!res.headersSent)send(404,{error:'not_found'});return}
    if(req.headers['x-silvana-bridge']!=='1') return send(403,{error:'bridge_header_required'})
    if(req.url?.startsWith('/events/')){if(!await relay(req,res,send))send(404,{error:'not_found'});return}
    if(req.method==='GET'&&req.url==='/providers')return send(200,{schemaVersion:1,providers:catalog(env)})
    if(req.method!=='POST'||req.url!=='/generate')return send(404,{error:'not_found'})
    if(req.headers['content-type']?.split(';')[0]?.trim()!=='application/json')return send(415,{error:'json_required'})
    if(active)return send(409,{error:'bridge_busy'})
    active=true
    const controller=new AbortController()
    res.on('close',()=>{if(!res.writableEnded)controller.abort()})
    try {
      let bytes=0;const chunks=[]
      for await(const chunk of req){bytes+=chunk.length;if(bytes>100000)throw new BridgeError('body_too_large',413);chunks.push(chunk)}
      let raw;try{raw=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{throw new BridgeError('invalid_json')}
      const result=await generate(raw,{env,fetcher,timeoutMs,signal:controller.signal})
      send(200,{schemaVersion:1,result})
    }catch(e){send(e instanceof BridgeError?e.status:500,{error:e instanceof BridgeError?e.code:'internal_error'})}
    finally{active=false}
  })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const server=createProviderServer();server.requestTimeout=75000;server.headersTimeout=10000
  server.listen(4315,'127.0.0.1',()=>console.log('Pairtial Layers Provider & Event Bridge · http://127.0.0.1:4315 · local only'))
}
