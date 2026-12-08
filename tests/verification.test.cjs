const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const cache=new Map();function load(filename){filename=path.resolve(filename);if(cache.has(filename))return cache.get(filename).exports;const m=new Module(filename,module);m.filename=filename;cache.set(filename,m);const native=m.require.bind(m);m.require=request=>{if(!request.startsWith('.'))return native(request);const p=path.resolve(path.dirname(filename),request);return load(fs.existsSync(p+'.js')?p+'.js':path.join(p,'index.js'));};m._compile(fs.readFileSync(filename,'utf8'),filename);return m.exports;}
const root=path.join(__dirname,'../.verification-test'),m=load(path.join(root,'pipeline/knowledgeAtomizer.js')),i=load(path.join(root,'pipeline/intentExtraction.js')),r=load(path.join(root,'pipeline/minimalRetrieval.js')),c=load(path.join(root,'contracts/index.js'));
const intentDraft=i.extractLocal('INV-23','Compara latencia y costo. Incluye métricas. Sin llamadas externas. No sé la calidad.');
const intent=i.confirmIntent(intentDraft,intentDraft.items.map(x=>x.id),true);
const sources=[{id:'D1',title:'Medición',text:'Latencia: 200.5 ms. Costo: desconocido. Hipótesis: la calidad puede variar. Restricción: sin llamadas externas. Definición: métricas de ensayo 😀.'},{id:'D2',title:'No pertinente',text:'Naranjas y manzanas.'}];
const plan=r.prepareRetrieval(intent,sources,{maxExcerpts:4,maxChars:2400}),context=r.confirmRetrieval(plan,plan.excerpts.map(e=>e.id),true);
const p=load(path.join(root,'pipeline/reasoningPlan.js'));
const s=load(path.join(root,'pipeline/semanticMessage.js'));
const a=load(path.join(root,'pipeline/responseAssembly.js'));
const v=load(path.join(root,'pipeline/verification.js'));
const atomDraft=m.atomizeLocal(context);
const k=m.confirmAtomization(atomDraft,atomDraft.atoms.map(x=>x.id),true),rp=p.confirmReasoning(p.prepareReasoning(k),true),req=s.prepareSemantic(rp,'openai');
const target=rp.draft.targets[0].id,atom=atomDraft.atoms[0].id;
const raw={attemptId:'test',provider:'openai',requestedModel:'test-model',reportedModel:null,responseId:null,mode:'external',text:JSON.stringify({blocks:[{role:'claim',text:'Propuesta <script>alert(1)</script> 😀',targetIds:[target],atomIds:[atom]},{role:'argument',text:'Hipótesis sin cita',targetIds:[target],atomIds:[]}]}),finishReason:'stop',maxOutputTokens:req.request.maxOutputTokens,durationMs:1,usage:{inputTokens:null,outputTokens:null,totalTokens:null,costUsd:null}};
const sd=s.decodeSemantic(req,raw),message=s.confirmSemantic(sd,sd.blocks.map(b=>b.id),true),first=a.prepareAssembly(message),second=a.prepareAssembly(message,'evidence-first');
const out=a.confirmAssembly(first,true),report=v.auditAssembly(out),before=JSON.stringify(out);
assert.equal(report.integrity,'passed');assert.equal(report.factual,'not-evaluated');assert.equal(report.semantic,'not-evaluated');assert.equal(report.removableIds.length,2);assert.equal(report.findings.filter(f=>f.code==='no-document-reference').length,1);
for(let mask=1;mask<4;mask++){
 const ids=report.removableIds.filter((_,j)=>mask&(1<<j)),preview=v.previewIntervention(out,ids),after=v.confirmIntervention(out,preview,true);
 assert.equal(JSON.stringify(out),before);assert.equal(after.draft.parts.length,out.draft.parts.length-ids.length);assert.deepEqual(after.draft.parts,out.draft.parts.filter(p=>!ids.includes(p.semanticId)));assert.equal(c.validateSnapshot(after.snapshot).length,0);
 assert.deepEqual(after.snapshot.entities.filter(e=>e.kind==='obligation'||e.kind==='knowledge'||e.kind==='evidence'),out.snapshot.entities.filter(e=>e.kind==='obligation'||e.kind==='knowledge'||e.kind==='evidence'));
 assert.ok(after.snapshot.entities.filter(e=>e.kind==='response').every(e=>e.publication==='draft'));assert.equal(preview.report.removableIds.length,2-ids.length);
 assert.throws(()=>v.confirmIntervention(out,preview,false));assert.throws(()=>v.confirmIntervention(after,preview,true));assert.throws(()=>v.confirmIntervention(out,{...preview,after:out},true));
}
assert.throws(()=>v.previewIntervention(out,[]));assert.throws(()=>v.previewIntervention(out,['scope']));assert.throws(()=>v.previewIntervention(out,[report.removableIds[0],report.removableIds[0]]));assert.throws(()=>v.auditAssembly({...out,snapshot:{...out.snapshot,entities:[]}}));assert.throws(()=>v.auditAssembly({...out,draft:{...out.draft,text:'changed'}}));
let cases=0;
for(let mask=0;mask<2**atomDraft.atoms.length;mask++){
 const ids=atomDraft.atoms.filter((_,j)=>mask&(1<<j)).map(x=>x.id),k=m.confirmAtomization(atomDraft,ids,true),rp=p.confirmReasoning(p.prepareReasoning(k),true),sd=s.composeLocal(rp),msg=s.confirmSemantic(sd,sd.blocks.map(b=>b.id),true);
 for(const order of ['answer-first','evidence-first']){const ass=a.confirmAssembly(a.prepareAssembly(msg,order),true),audit=v.auditAssembly(ass);assert.equal(audit.removableIds.length,0);assert.ok(audit.targets.every(t=>t.status==='no-proposal'));assert.ok(audit.findings.some(f=>f.code==='plan-not-executed'));assert.equal(audit.findings.filter(f=>f.code==='obligation-open').length,ass.snapshot.entities.filter(e=>e.kind==='obligation').length);cases++;}
}
console.log(`Verification: ${cases} local audits, 3 selective removals, integrity, open obligations, no unsupported verification, stale/tampered intervention rejection.`);
