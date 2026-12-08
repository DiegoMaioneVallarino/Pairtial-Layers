const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const cache=new Map();function load(filename){filename=path.resolve(filename);if(cache.has(filename))return cache.get(filename).exports;const m=new Module(filename,module);m.filename=filename;cache.set(filename,m);const native=m.require.bind(m);m.require=request=>{if(!request.startsWith('.'))return native(request);const p=path.resolve(path.dirname(filename),request);return load(fs.existsSync(p+'.js')?p+'.js':path.join(p,'index.js'));};m._compile(fs.readFileSync(filename,'utf8'),filename);return m.exports;}
const root=path.join(__dirname,'../.assembly-test'),m=load(path.join(root,'pipeline/knowledgeAtomizer.js')),i=load(path.join(root,'pipeline/intentExtraction.js')),r=load(path.join(root,'pipeline/minimalRetrieval.js')),c=load(path.join(root,'contracts/index.js'));
const intentDraft=i.extractLocal('INV-23','Compara latencia y costo. Incluye métricas. Sin llamadas externas. No sé la calidad.');
const intent=i.confirmIntent(intentDraft,intentDraft.items.map(x=>x.id),true);
const sources=[{id:'D1',title:'Medición',text:'Latencia: 200.5 ms. Costo: desconocido. Hipótesis: la calidad puede variar. Restricción: sin llamadas externas. Definición: métricas de ensayo 😀.'},{id:'D2',title:'No pertinente',text:'Naranjas y manzanas.'}];
const plan=r.prepareRetrieval(intent,sources,{maxExcerpts:4,maxChars:2400}),context=r.confirmRetrieval(plan,plan.excerpts.map(e=>e.id),true),before=JSON.stringify(context);
const p=load(path.join(root,'pipeline/reasoningPlan.js'));
const s=load(path.join(root,'pipeline/semanticMessage.js'));
const a=load(path.join(root,'pipeline/responseAssembly.js'));
const atomDraft=m.atomizeLocal(context);let cases=0;
for(let mask=0;mask<2**atomDraft.atoms.length;mask++){
 const ids=atomDraft.atoms.filter((_,j)=>mask&(1<<j)).map(x=>x.id),k=m.confirmAtomization(atomDraft,ids,true),rp=p.confirmReasoning(p.prepareReasoning(k),true),sd=s.composeLocal(rp);
 for(const selection of [sd.blocks.map(b=>b.id),sd.blocks.filter(b=>b.mandatory).map(b=>b.id)]){
  const message=s.confirmSemantic(sd,selection,true),before=JSON.stringify(message);
  for(const order of ['answer-first','evidence-first']){
   const draft=a.prepareAssembly(message,order),out=a.confirmAssembly(draft,true);
   assert.equal(JSON.stringify(message),before);assert.equal(c.validateSnapshot(out.snapshot).length,0);assert.equal(out.status,'human-reviewed-draft');
   assert.equal(draft.parts.length,message.blocks.length);assert.equal(new Set(draft.parts.map(p=>p.semanticId)).size,message.blocks.length);
   for(const part of draft.parts){const block=message.blocks.find(b=>b.id===part.semanticId);assert.equal(part.text,block.text);assert.equal(part.status,block.status);assert.equal(part.mandatory,block.mandatory);assert.deepEqual(part.targetIds,block.targetIds);assert.ok(part.refs.some(r=>r.kind==='response'&&r.id===`semantic:${block.id}`));assert.ok(draft.text.includes(part.text));}
   assert.deepEqual(out.snapshot.entities.slice(0,message.snapshot.entities.length),message.snapshot.entities);
   assert.ok(out.snapshot.entities.filter(e=>e.kind==='obligation').every(e=>e.status==='open'));
   assert.equal(out.snapshot.entities.filter(e=>e.kind==='execution'||e.kind==='inference').length,0);
   assert.ok(out.snapshot.entities.filter(e=>e.kind==='response').every(e=>e.publication==='draft'));
   assert.equal(out.snapshot.entities.filter(e=>e.kind==='response'&&e.stage==='materialized').length,message.blocks.length);
   assert.ok(a.matchesInvestigation(out,'INV-23',intentDraft.source,false));assert.ok(!a.matchesInvestigation(out,'INV-24',intentDraft.source,false));assert.ok(!a.matchesInvestigation(out,'INV-23','different',false));assert.ok(!a.matchesInvestigation(out,'INV-23',intentDraft.source,true));assert.ok(!a.matchesInvestigation(out,'INV-23',null,false));
   cases++;
  }
 }
}
const k=m.confirmAtomization(atomDraft,atomDraft.atoms.map(x=>x.id),true),rp=p.confirmReasoning(p.prepareReasoning(k),true),req=s.prepareSemantic(rp,'openai');
const target=rp.draft.targets[0].id,atom=atomDraft.atoms[0].id;
const raw={attemptId:'test',provider:'openai',requestedModel:'test-model',reportedModel:null,responseId:null,mode:'external',text:JSON.stringify({blocks:[{role:'claim',text:'Propuesta <script>alert(1)</script> 😀',targetIds:[target],atomIds:[atom]},{role:'argument',text:'Hipótesis sin cita',targetIds:[target],atomIds:[]}]}),finishReason:'stop',maxOutputTokens:req.request.maxOutputTokens,durationMs:1,usage:{inputTokens:null,outputTokens:null,totalTokens:null,costUsd:null}};
const sd=s.decodeSemantic(req,raw),message=s.confirmSemantic(sd,sd.blocks.map(b=>b.id),true),first=a.prepareAssembly(message),second=a.prepareAssembly(message,'evidence-first');
assert.equal(first.parts[0].role,'claim');assert.equal(second.parts[0].role,'evidence');assert.deepEqual([...first.parts].sort((x,y)=>x.id.localeCompare(y.id)),[...second.parts].sort((x,y)=>x.id.localeCompare(y.id)));
assert.ok(first.parts.filter(p=>p.role==='claim'||p.role==='argument').every(p=>p.status==='unassessed-proposal'));
assert.throws(()=>a.confirmAssembly(first,false));assert.throws(()=>a.confirmAssembly({...first,parts:first.parts.slice(1)},true));assert.throws(()=>a.confirmAssembly({...first,text:'edited'},true));assert.throws(()=>a.confirmAssembly({...first,parts:first.parts.map((p,i)=>i===0?{...p,text:'changed'}:p)},true));assert.throws(()=>a.prepareAssembly({...message,blocks:[]},'answer-first'));assert.throws(()=>a.prepareAssembly(message,'bad'));
console.log(`Response Assembly: ${cases} local selection/order cases, provider fixture, exact text, all references, mandatory limits, draft states, tamper rejection and investigation scope.`);
