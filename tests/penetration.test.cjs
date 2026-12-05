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
const m=load(path.resolve(__dirname,'../.penetration-test/interaction/flowfeel/penetration.model.js'));
const s=load(path.resolve(__dirname,'../.penetration-test/interaction/selection.model.js'));
const f=load(path.resolve(__dirname,'../.penetration-test/shared/fixtures/threeSurfaces.js'));
const targets=[...f.stages.flatMap(x=>s.stageTargets(x.id)),...f.nodes.map(x=>({surface:'reasoning',id:x.id})),...f.operations.map(x=>({surface:'live',id:x.id}))];
for(const target of targets){
 const state=m.startPenetration(target);assert.ok(state,target.id);
 const walk=(session)=>{for(const l of m.currentDepth(session).links){const next=m.descend(session,l.to);assert.notEqual(next,session);assert.equal(m.currentDepth(next).id,l.to);assert.deepEqual(m.ascend(next).path,session.path);walk(next);}};
 walk(state);
}
const original=m.startPenetration({surface:'reasoning',id:'C1'});
assert.deepEqual(m.currentDepth(original).links.map(l=>l.to),['I1','U1']);
assert.match(m.currentDepth(original).links[1].relation,/no es una premisa/);
const inference=m.descend(original,'I1');assert.deepEqual(m.currentDepth(inference).links.map(l=>l.to),['P1','P2']);
const premise=m.descend(inference,'P1');const origin=m.descend(premise,'origin:P1');assert.match(m.currentDepth(origin).kind,/no evidencia externa/);assert.equal(m.currentDepth(origin).links.length,0);
assert.deepEqual(original.path,['C1']);assert.deepEqual(m.ascend(origin,0).path,['C1']);assert.equal(m.descend(original,'P1'),original);assert.equal(m.descend(original,'toString'),original);assert.equal(m.ascend(original),original);assert.equal(m.ascend(origin,1.5),origin);
const unknown=m.descend(m.descend(original,'U1'),'missing:U1');assert.equal(m.currentDepth(unknown).kind,'Sin evidencia disponible');assert.equal(m.currentDepth(unknown).links.length,0);
assert.equal(m.startPenetration({surface:'reasoning',id:'missing'}),null);assert.equal(m.startPenetration(null),null);
assert.deepEqual(m.startPenetration({surface:'live',id:'OP1'}).entries.selection.links.map(l=>l.to),['O1','O2','O3']);
console.log(`Penetration: all ${targets.length} selection targets and depth paths passed.`);
