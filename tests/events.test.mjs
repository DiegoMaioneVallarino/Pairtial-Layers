import assert from 'node:assert/strict'
import {once} from 'node:events'
import Module,{createRequire} from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createProviderServer} from '../server/provider-server.mjs'
const require=createRequire(import.meta.url),cache=new Map()
function load(filename){filename=path.resolve(filename);if(cache.has(filename))return cache.get(filename).exports;const m=new Module(filename);m.filename=filename;cache.set(filename,m);m.require=request=>{if(!request.startsWith('.'))return require(request);const p=path.resolve(path.dirname(filename),request);return load(fs.existsSync(p+'.js')?p+'.js':path.join(p,'index.js'))};m._compile(fs.readFileSync(filename,'utf8'),filename);return m.exports}
const root=fileURLToPath(new URL('../.events-test/',import.meta.url))
const {createScheduledRun,TaskScheduler}=load(path.join(root,'runtime/taskScheduler.js'))
const {EventJournal}=load(path.join(root,'events/eventJournal.js'))
const run=createScheduledRun('INV','Texto privado que no debe enviarse','TEST-RUN')
const scheduler=new TaskScheduler(run,2)
scheduler.start();await new Promise(r=>setImmediate(r))
const complete=scheduler.view().run.events;assert.equal(complete.length,22)
const journal=new EventJournal(run.id,run.snapshot.scope)
assert.throws(()=>journal.accept(complete[1],complete),/Hueco/)
assert.equal(journal.accept(complete[0],complete),'accepted')
assert.equal(journal.accept(complete[0],complete),'duplicate')
assert.throws(()=>journal.accept({...complete[0],correlationId:'other'},complete))
assert.throws(()=>journal.accept({...complete[1],sequence:2,eventId:'wrong'},complete))
for(const e of complete.slice(1))journal.accept(e,complete)
assert.equal(journal.cursor,22)
const server=createProviderServer({env:{}});server.listen(0,'127.0.0.1');await once(server,'listening')
const base=`http://127.0.0.1:${server.address().port}/events/`,url=base+run.id,origin='http://localhost:5173'
const headers={Origin:origin,'X-Silvana-Bridge':'1','Content-Type':'application/json'}
const post=(events,target=url,h=headers)=>fetch(target,{method:'POST',headers:h,body:JSON.stringify({events})})
async function open(target=url,after=0,last){const controller=new AbortController();const res=await fetch(`${target}?after=${after}`,{headers:{Origin:origin,...(last===undefined?{}:{'Last-Event-ID':String(last)})},signal:controller.signal});assert.equal(res.status,200);const reader=res.body.getReader();let buffer='',frames=[];const decoder=new TextDecoder();return {async take(n){const timeout=setTimeout(()=>controller.abort(),3000);try{while(frames.length<n){const {value,done}=await reader.read();if(done)throw Error('SSE ended');buffer+=decoder.decode(value,{stream:true});let i;while((i=buffer.indexOf('\n\n'))>=0){const frame=buffer.slice(0,i);buffer=buffer.slice(i+2);const data=frame.split('\n').find(s=>s.startsWith('data: '));if(data)frames.push(JSON.parse(data.slice(6)))}}return frames.splice(0,n)}finally{clearTimeout(timeout)}},close(){controller.abort();void reader.cancel().catch(()=>{})}}}
let a,b
try{
 assert.equal((await fetch(url)).status,403)
 assert.equal((await fetch(url,{headers:{Origin:origin}})).status,404)
 assert.equal((await post(run.events,url,{...headers,Origin:'https://evil.test'})).status,403)
 assert.equal((await post(run.events,url,{'Origin':origin,'Content-Type':'application/json'})).status,403)
 assert.equal((await post([complete[1]])).status,400)
 assert.equal((await post([{...complete[0],text:'unexpected'}])).status,400)
 assert.equal((await post(run.events)).status,200)
 a=await open();assert.deepEqual(await a.take(10),run.events)
 assert.equal((await post(run.events)).status,200)
 assert.equal((await post([{...complete[0],occurredAt:'2000-01-01T00:00:00Z'}])).status,409)
 assert.equal((await post(complete)).status,200);assert.deepEqual(await a.take(12),complete.slice(10))
 a.close();a=null
 b=await open(url,0,19);assert.deepEqual(await b.take(3),complete.slice(19));b.close();b=null
 assert.equal((await fetch(url+'?after=23',{headers:{Origin:origin}})).status,409)
 assert.equal((await post(complete.slice(0,10))).status,200)
 assert.equal((await fetch(base+'OTHER',{headers:{Origin:origin}})).status,404)
 assert.ok(!JSON.stringify(complete).includes('Texto privado'))
 console.log('Live events: journal, duplicates, gap, mismatch, SSE live 10+12, Last-Event-ID replay, cursor, conflict, scope and CORS passed.')
}finally{a?.close();b?.close();scheduler.dispose();server.closeAllConnections();server.close();await once(server,'close')}
