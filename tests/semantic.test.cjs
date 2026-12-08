const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const cache=new Map();function load(filename){filename=path.resolve(filename);if(cache.has(filename))return cache.get(filename).exports;const m=new Module(filename,module);m.filename=filename;cache.set(filename,m);const native=m.require.bind(m);m.require=request=>{if(!request.startsWith('.'))return native(request);const p=path.resolve(path.dirname(filename),request);return load(fs.existsSync(p+'.js')?p+'.js':path.join(p,'index.js'));};m._compile(fs.readFileSync(filename,'utf8'),filename);return m.exports;}
const root=path.join(__dirname,'../.semantic-test'),m=load(path.join(root,'pipeline/knowledgeAtomizer.js')),i=load(path.join(root,'pipeline/intentExtraction.js')),r=load(path.join(root,'pipeline/minimalRetrieval.js')),c=load(path.join(root,'contracts/index.js'));
const intentDraft=i.extractLocal('INV-23','Compara latencia y costo. Incluye métricas. Sin llamadas externas. No sé la calidad.');
const intent=i.confirmIntent(intentDraft,intentDraft.items.map(x=>x.id),true);
const sources=[{id:'D1',title:'Medición',text:'Latencia: 200.5 ms. Costo: desconocido. Hipótesis: la calidad puede variar. Restricción: sin llamadas externas. Definición: métricas de ensayo 😀.'},{id:'D2',title:'No pertinente',text:'Naranjas y manzanas.'}];
const plan=r.prepareRetrieval(intent,sources,{maxExcerpts:4,maxChars:2400}),context=r.confirmRetrieval(plan,plan.excerpts.map(e=>e.id),true),before=JSON.stringify(context);
const p=load(path.join(root,'pipeline/reasoningPlan.js'));
const s=load(path.join(root,'pipeline/semanticMessage.js'));
const draft=m.atomizeLocal(context);let cases=0;
for(let mask=0;mask<2**draft.atoms.length;mask++){
 const ids=draft.atoms.filter((_,j)=>mask&(1<<j)).map(a=>a.id),knowledge=m.confirmAtomization(draft,ids,true),plan=p.confirmReasoning(p.prepareReasoning(knowledge),true),before=JSON.stringify(plan),d=s.composeLocal(plan);
 const packet=s.confirmSemantic(d,d.blocks.map(b=>b.id),true),minimal=s.confirmSemantic(d,d.blocks.filter(b=>b.mandatory).map(b=>b.id),true);
 assert.equal(JSON.stringify(plan),before);assert.equal(c.validateSnapshot(packet.snapshot).length,0);assert.equal(c.validateSnapshot(minimal.snapshot).length,0);
 assert.equal(packet.snapshot.entities.filter(e=>e.kind==='response').length,d.blocks.length);assert.ok(packet.snapshot.entities.filter(e=>e.kind==='response').every(e=>e.stage==='semantic'&&e.publication==='draft'));
 assert.deepEqual(packet.snapshot.entities.slice(0,plan.snapshot.entities.length),plan.snapshot.entities);assert.ok(packet.snapshot.entities.filter(e=>e.kind==='obligation').every(e=>e.status==='open'));assert.equal(packet.snapshot.entities.filter(e=>e.kind==='execution'||e.kind==='inference').length,0);
 assert.ok(d.blocks.every(b=>b.knowledgeRefs.every(r=>ids.includes(r.id.slice(5)))));assert.equal(d.blocks.filter(b=>b.role==='requirement').length,plan.draft.targets.length);assert.equal(d.blocks.filter(b=>b.status==='source-report').length,ids.length);assert.throws(()=>s.confirmSemantic(d,[],true));cases++;
}
const knowledge=m.confirmAtomization(draft,draft.atoms.map(a=>a.id),true),rp=p.confirmReasoning(p.prepareReasoning(knowledge),true),d=s.composeLocal(rp),target=rp.draft.targets[0].id,atom=draft.atoms[0].id;
const result=(req,blocks)=>({attemptId:'test',provider:req.request.provider,requestedModel:'test-model',reportedModel:null,responseId:null,mode:'external',text:JSON.stringify({blocks}),finishReason:'stop',maxOutputTokens:req.request.maxOutputTokens,durationMs:1,usage:{inputTokens:null,outputTokens:null,totalTokens:null,costUsd:null}});
const valid=[{role:'claim',text:'Propuesta no verificada',targetIds:[target],atomIds:[atom]},{role:'argument',text:'Inferencia tentativa sin apoyo documental',targetIds:[target],atomIds:[]}];
(async()=>{let n=0;for(const provider of ['openai','anthropic','gemini'])for(const limit of [256,512,1024,2048]){
 const req=s.prepareSemantic(rp,provider,limit),res=result(req,valid);assert.equal(req.request.confirmed,false);assert.ok(!req.request.prompt.includes('Naranjas y manzanas.'));let calls=0;
 const received=await s.callSemantic(req,true,undefined,async request=>{calls++;assert.equal(request.confirmed,true);return res});assert.equal(calls,1);
 const proposed=s.decodeSemantic(req,received);assert.equal(proposed.blocks.filter(b=>b.origin==='provider').length,2);assert.ok(proposed.blocks.filter(b=>b.origin==='provider').every(b=>b.status==='unassessed-proposal'&&!b.mandatory));assert.equal(c.validateSnapshot(s.confirmSemantic(proposed,proposed.blocks.map(b=>b.id),true).snapshot).length,0);
 await assert.rejects(()=>s.callSemantic(req,false,undefined,async()=>{throw Error('must not call')}));n++;
 }
 const req=s.prepareSemantic(rp,'openai'),res=result(req,valid);
 for(const blocks of [[],[{...valid[0],role:'evidence'}],[{...valid[0],atomIds:['fake']}],[{...valid[0],targetIds:['fake']}],[{...valid[0],targetIds:[]}],[{...valid[0],verified:true}],[valid[0],valid[0]],[{...valid[0],text:' '}],[{...valid[0],atomIds:[atom,atom]}]])assert.throws(()=>s.decodeSemantic(req,result(req,blocks)));
 for(const bad of [{...res,text:'not json'},{...res,finishReason:'MAX_TOKENS'},{...res,provider:'gemini'},{...res,mode:'mock'}])assert.throws(()=>s.decodeSemantic(req,bad));
 assert.throws(()=>s.decodeSemantic({...req,request:{...req.request,prompt:'modified'}},res));assert.throws(()=>s.confirmSemantic({...d,blocks:d.blocks.slice(1)},d.blocks.map(b=>b.id),true));assert.throws(()=>s.composeLocal({...rp,snapshot:{...rp.snapshot,entities:[]}}));assert.throws(()=>s.confirmSemantic(d,d.blocks.map(b=>b.id),false));
 const empty=m.confirmAtomization(draft,[],true),emptyPlan=p.confirmReasoning(p.prepareReasoning(empty),true),emptyReq=s.prepareSemantic(emptyPlan,'openai');assert.throws(()=>s.decodeSemantic(emptyReq,result(emptyReq,valid)));assert.ok(s.decodeSemantic(emptyReq,result(emptyReq,[{...valid[0],atomIds:[]}])).blocks.some(b=>b.origin==='provider'));
 const controller=new AbortController();controller.abort();await assert.rejects(()=>s.callSemantic(req,true,controller.signal,async()=>{throw Error('must not call')}));const c2=new AbortController();await assert.rejects(()=>s.callSemantic(req,true,c2.signal,async()=>{c2.abort();return res}));
 console.log(`Semantic Message: ${cases} atom subsets, ${n} provider/limit combinations, required limits, unassessed proposals, invalid refs, cancellation and canonical snapshots.`);
})().catch(e=>{console.error(e);process.exitCode=1});
