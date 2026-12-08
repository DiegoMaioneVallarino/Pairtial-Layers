const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
// Load commonjs output independently of the host Vite project's package type.
const cache = new Map();
function load(filename) {
  filename = path.resolve(filename);
  if (cache.has(filename)) return cache.get(filename).exports;
  const compiled = new Module(filename, module); compiled.filename = filename;
  cache.set(filename,compiled);
  const requireNative=compiled.require.bind(compiled);
  compiled.require = request => request.startsWith('.') ? load(path.resolve(path.dirname(filename),request+'.js')) : requireNative(request);
  compiled._compile(fs.readFileSync(filename,'utf8'),filename);
  return compiled.exports;
}
const m=load(path.resolve(__dirname,'../.pin-test/interaction/flowfeel/pin.model.js'));
const i=load(path.resolve(__dirname,'../.pin-test/interaction/flowfeel/interaction.model.js'));
const selection=load(path.resolve(__dirname,'../.pin-test/interaction/selection.model.js'));
const fixture=load(path.resolve(__dirname,'../.pin-test/shared/fixtures/threeSurfaces.js'));
const targets=[...fixture.nodes.map(n=>({surface:'reasoning',id:n.id})),...fixture.operations.map(n=>({surface:'live',id:n.id})),...fixture.stages.flatMap(s=>selection.stageTargets(s.id))];
let eligible=0,cases=0;
for(const t of targets){const target=i.resolveTarget(t);const p=m.previewPin(target,'INV-1','button');assert.equal(!!p,t.surface!=='live');if(!p)continue;eligible++;
 const alt=m.commitPin(p,target,'INV-1',{method:'explicit-confirmation'});assert.ok(alt);assert.equal(alt.mode,'commit');assert.equal(p.mode,'preview');
 assert.equal(m.commitPin(p,target,'INV-2',{method:'explicit-confirmation'}),null);
 assert.equal(m.commitPin({...p,targets:[{...p.targets[0],refs:['forged']}]},target,'INV-1',{method:'explicit-confirmation'}),null);
 assert.equal(m.commitPin(p,target,'INV-1',{method:'hold',elapsedMs:900}),null);
 for(const source of ['mouse','touch','pen','keyboard']){const q=m.previewPin(target,'INV-1',source);for(const ms of [-1,0,899,900,901,NaN,Infinity]){const c=m.commitPin(q,target,'INV-1',{method:'hold',elapsedMs:ms});assert.equal(!!c,Number.isFinite(ms)&&ms>=900);cases++;}assert.equal(m.commitPin(q,target,'INV-1',{method:'explicit-confirmation'}),null);}
 const empty=[];const shelf=m.addPin(empty,alt,'INV-1');assert.equal(shelf.length,1);assert.equal(empty.length,0);assert.equal(shelf[0].status,'human-pinned');assert.deepEqual(shelf[0].refs,target.refs);assert.equal(m.addPin(shelf,alt,'INV-1'),shelf);assert.equal(m.addPin(empty,alt,'INV-2'),empty);assert.equal(m.addPin(empty,p,'INV-1'),empty);assert.equal(m.removePin(shelf,shelf[0].id).length,0);assert.equal(shelf.length,1);
}
assert.equal(m.holdProgress(0),0);assert.equal(m.holdProgress(450),.5);assert.equal(m.holdProgress(900),1);assert.equal(m.holdProgress(Infinity),0);assert.equal(m.previewPin(null,'INV-1','button'),null);
const c=i.resolveTarget({surface:'reasoning',id:'C1'}),u=i.resolveTarget({surface:'reasoning',id:'U1'});const p=m.previewPin(c,'INV-1','button');assert.equal(m.commitPin(p,u,'INV-1',{method:'explicit-confirmation'}),null);assert.equal(m.previewPin(c,'','button'),null);
console.log(`Pin: ${eligible}/${targets.length} eligible objects; ${cases} hold/source combinations; explicit confirmation, deduplication, isolation and release passed.`);
