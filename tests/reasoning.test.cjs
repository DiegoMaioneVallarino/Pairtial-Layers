const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const cache=new Map();function load(filename){filename=path.resolve(filename);if(cache.has(filename))return cache.get(filename).exports;const m=new Module(filename,module);m.filename=filename;cache.set(filename,m);const native=m.require.bind(m);m.require=request=>{if(!request.startsWith('.'))return native(request);const p=path.resolve(path.dirname(filename),request);return load(fs.existsSync(p+'.js')?p+'.js':path.join(p,'index.js'));};m._compile(fs.readFileSync(filename,'utf8'),filename);return m.exports;}
const root=path.join(__dirname,'../.reasoning-test'),m=load(path.join(root,'pipeline/knowledgeAtomizer.js')),i=load(path.join(root,'pipeline/intentExtraction.js')),r=load(path.join(root,'pipeline/minimalRetrieval.js')),c=load(path.join(root,'contracts/index.js'));
const intentDraft=i.extractLocal('INV-23','Compara latencia y costo. Incluye métricas. Sin llamadas externas. No sé la calidad.');
const intent=i.confirmIntent(intentDraft,intentDraft.items.map(x=>x.id),true);
const sources=[{id:'D1',title:'Medición',text:'Latencia: 200.5 ms. Costo: desconocido. Hipótesis: la calidad puede variar. Restricción: sin llamadas externas. Definición: métricas de ensayo 😀.'},{id:'D2',title:'No pertinente',text:'Naranjas y manzanas.'}];
const plan=r.prepareRetrieval(intent,sources,{maxExcerpts:4,maxChars:2400}),context=r.confirmRetrieval(plan,plan.excerpts.map(e=>e.id),true),before=JSON.stringify(context);
const p=load(path.join(root,'pipeline/reasoningPlan.js'));
const draft=m.atomizeLocal(context);let cases=0;
for(let mask=0;mask<2**draft.atoms.length;mask++){
 const ids=draft.atoms.filter((_,j)=>mask&(1<<j)).map(a=>a.id),knowledge=m.confirmAtomization(draft,ids,true),original=JSON.stringify(knowledge),plan=p.prepareReasoning(knowledge),packet=p.confirmReasoning(plan,true);
 assert.deepEqual(plan,p.prepareReasoning(knowledge));assert.equal(JSON.stringify(knowledge),original);assert.equal(c.validateSnapshot(packet.snapshot).length,0);
 assert.equal(plan.targets.length,intent.selectedIds.length);assert.equal(plan.steps.length,plan.targets.length+3);assert.equal(plan.layers.length,4);assert.deepEqual(plan.layers[0],['trace']);assert.deepEqual(plan.layers[2],['verify']);assert.deepEqual(plan.layers[3],['compose']);
 assert.deepEqual(packet.snapshot.entities.slice(0,knowledge.snapshot.entities.length),knowledge.snapshot.entities);assert.equal(packet.snapshot.entities.filter(e=>e.kind==='execution').length,0);assert.equal(packet.snapshot.entities.filter(e=>e.kind==='inference').length,0);assert.ok(packet.snapshot.entities.filter(e=>e.kind==='obligation').every(e=>e.status==='open'));
 assert.ok(plan.steps.every(s=>s.capability==='proposed-only'&&s.inputRefs.every(r=>knowledge.snapshot.entities.some(e=>e.kind===r.kind&&e.id===r.id))));
 for(const t of plan.targets){assert.ok(t.candidateRefs.every(r=>ids.includes(r.id.slice(5))));assert.ok(t.unknownRefs.every(r=>ids.includes(r.id.slice(5))));assert.ok(t.candidateRefs.every(r=>knowledge.snapshot.entities.find(e=>e.kind===r.kind&&e.id===r.id).knowledgeKind!=='unknown'));assert.ok(t.unknownRefs.every(r=>knowledge.snapshot.entities.find(e=>e.kind===r.kind&&e.id===r.id).knowledgeKind==='unknown'));if(t.status==='missing-premises')assert.equal(plan.steps.find(s=>s.id==='target:'+t.id).operator,'Challenge')}
 if(!ids.length)assert.ok(plan.targets.every(t=>t.status==='missing-premises'));cases++;
}
const knowledge=m.confirmAtomization(draft,draft.atoms.map(a=>a.id),true),prepared=p.prepareReasoning(knowledge);
assert.throws(()=>p.confirmReasoning(prepared,false));assert.throws(()=>p.confirmReasoning({...prepared,steps:prepared.steps.slice(1)},true));assert.throws(()=>p.confirmReasoning({...prepared,layers:[]},true));assert.throws(()=>p.prepareReasoning({...knowledge,snapshot:{...knowledge.snapshot,entities:[]}}));assert.throws(()=>p.prepareReasoning({...knowledge,selectedIds:['fake']}));
for(const bad of [[{id:'a',dependsOn:['a']}],[{id:'a',dependsOn:['b']}],[{id:'a',dependsOn:[]},{id:'a',dependsOn:[]}],[{id:'a',dependsOn:['b']},{id:'b',dependsOn:['a']}],[{id:'a',dependsOn:[]},{id:'b',dependsOn:['a','a']}]])assert.throws(()=>p.dependencyLayers(bad));
assert.deepEqual(p.dependencyLayers([{id:'c',dependsOn:['a','b']},{id:'a',dependsOn:[]},{id:'b',dependsOn:[]}]),[['a','b'],['c']]);
const emptyContext=r.confirmRetrieval(plan,[],true),empty=m.confirmAtomization(m.atomizeLocal(emptyContext),[],true);assert.ok(p.prepareReasoning(empty).targets.every(t=>t.status==='missing-premises'));
console.log(`Reasoning Plan: ${cases} atom subsets; canonical snapshots, dependency layers, cycles, dangling references, empty context and unchanged obligations.`);
