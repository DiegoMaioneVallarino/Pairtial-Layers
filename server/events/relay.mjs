// Local, bounded, append-only relay. No prompts, snapshots or provider credentials.
const kinds=new Set(['intent','obligation','knowledge','evidence','inference','operation','execution','response','branch']);
const transitions={pending:['running','skipped','cancelled','invalidated'],running:['verified','failed','cancelled','invalidated'],verified:['invalidated'],failed:['invalidated'],skipped:['invalidated'],cancelled:['invalidated'],invalidated:[]};
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=x=>typeof x==='string'&&x.trim().length>0&&x.length<=512;
const ref=x=>obj(x)&&kinds.has(x.kind)&&str(x.id);
const exact=(x,keys)=>Object.keys(x).every(k=>keys.includes(k));
const base=['schemaVersion','eventId','scope','sequence','type','occurredAt','correlationId','causationId'];
const sameScope=(a,b)=>a.investigationId===b.investigationId&&a.revision===b.revision&&a.origin===b.origin;
const scope=x=>obj(x)&&exact(x,['investigationId','revision','origin'])&&str(x.investigationId)&&Number.isSafeInteger(x.revision)&&x.revision>=0&&x.origin==='runtime';
const runIdValid=id=>/^[A-Za-z0-9_-]{1,80}$/.test(id);
function valid(e,id,i,previous,first){
  if(!obj(e)||e.schemaVersion!==1||e.correlationId!==id||e.sequence!==i+1||e.eventId!==`${id}:event:${i+1}`||!scope(e.scope)||!sameScope(e.scope,first)||!str(e.occurredAt)||!Number.isFinite(Date.parse(e.occurredAt))||e.causationId!==(previous?.eventId??null))return false;
  if(previous&&Date.parse(e.occurredAt)<Date.parse(previous.occurredAt))return false;
  if(e.type==='entity.recorded')return exact(e,[...base,'ref'])&&ref(e.ref)&&exact(e.ref,['kind','id']);
  if(e.type==='execution.transitioned')return exact(e,[...base,'executionRef','from','to'])&&ref(e.executionRef)&&exact(e.executionRef,['kind','id'])&&e.executionRef.kind==='execution'&&typeof e.from==='string'&&Object.hasOwn(transitions,e.from)&&transitions[e.from].includes(e.to);
  if(e.type==='command.accepted'||e.type==='command.rejected')return exact(e,[...base,'commandId','reason'])&&str(e.commandId)&&(e.reason===null||str(e.reason));
  return false;
}
const frame=e=>`id: ${e.sequence}\nevent: runtime\ndata: ${JSON.stringify(e)}\n\n`;
const canonical=x=>Array.isArray(x)?x.map(canonical):obj(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
export function createEventRelay({maxRuns=16,maxEvents=512,maxClients=32,heartbeatMs=15000}={}){
  const runs=new Map();let clients=0;
  const fail=(send,status,error)=>send(status,{error});
  function write(res,text){if(res.destroyed||res.writableEnded)return false; if(!res.write(text)){res.destroy();return false}return true;}
  return async function relay(req,res,send){
    const url=new URL(req.url,'http://127.0.0.1');const match=/^\/events\/([^/]+)$/.exec(url.pathname);if(!match)return false;
    const id=match[1];if(!runIdValid(id)){fail(send,400,'invalid_run');return true;}
    if(req.method==='POST'){
      if(req.headers['content-type']?.split(';')[0]?.trim()!=='application/json'){fail(send,415,'json_required');return true;}
      let bytes=0;const chunks=[];try{for await(const chunk of req){bytes+=chunk.length;if(bytes>1000000){fail(send,413,'body_too_large');return true;}chunks.push(chunk)}}catch{return true;}
      let body;try{body=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{fail(send,400,'invalid_json');return true;}
      const es=body?.events;
      if(!Array.isArray(es)||es.length===0||es.length>maxEvents||!scope(es[0]?.scope)||!es.every((e,i)=>valid(e,id,i,es[i-1],es[0].scope))){fail(send,400,'invalid_event_stream');return true;}
      let run=runs.get(id);
      if(run){const common=Math.min(run.events.length,es.length);for(let i=0;i<common;i++)if(!equal(es[i],run.events[i])){fail(send,409,'conflicting_prefix');return true;}}
      else {if(runs.size>=maxRuns){const victim=[...runs].find(([,r])=>r.clients.size===0);if(!victim){fail(send,503,'relay_capacity');return true;}runs.delete(victim[0]);}run={events:[],clients:new Set()};runs.set(id,run);}
      const added=es.slice(run.events.length);run.events.push(...added);
      for(const e of added)for(const client of run.clients)write(client,frame(e));
      send(200,{schemaVersion:1,sequence:run.events.length});return true;
    }
    if(req.method==='GET'){
      const run=runs.get(id);if(!run){fail(send,404,'unknown_run');return true;}
      const raw=req.headers['last-event-id']??url.searchParams.get('after')??'0';
      const after=typeof raw==='string'&&/^\d+$/.test(raw)?Number(raw):NaN;
      if(!Number.isSafeInteger(after)||after<0||after>run.events.length){fail(send,409,'invalid_cursor');return true;}
      if(clients>=maxClients){fail(send,503,'relay_capacity');return true;}
      res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-store, no-transform','X-Content-Type-Options':'nosniff','Connection':'keep-alive'});
      run.clients.add(res);clients++;const timer=setInterval(()=>write(res,': heartbeat\n\n'),heartbeatMs);timer.unref();
      res.once('close',()=>{clearInterval(timer);run.clients.delete(res);clients--;});
      if(write(res,'retry: 2000\n\n'))for(const e of run.events.slice(after))if(!write(res,frame(e)))break;
      return true;
    }
    fail(send,405,'method_not_allowed');return true;
  };
}
