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
const m=load(path.resolve(__dirname,'../.interaction-test/interaction/flowfeel/interaction.model.js'));
const target=(surface,id)=>m.resolveTarget({surface,id});
assert.equal(m.verbs.length,6);
assert.equal(new Set(m.verbs.map(v=>v.id)).size,6);
assert.equal(m.resolveTarget(null),null);
assert.equal(target('reasoning','missing'),null);
const c=target('reasoning','C1'), u=target('reasoning','U1'), op=target('live','OP4');
assert.deepEqual(c.refs,['C1']);
assert.equal(m.eligibility('penetrate',c),null);
assert.ok(m.eligibility('stretch',c));
assert.equal(m.eligibility('stretch',u),null);
assert.equal(m.eligibility('stretch',op),null);
assert.ok(m.eligibility('detach',op));
assert.ok(m.eligibility('pin',op));
assert.ok(m.eligibility('confront',c));
assert.ok(m.eligibility('resume',c));
for(const source of ['mouse','touch','pen','keyboard','button']) {
 const p=m.makePreview('penetrate',c,'INV-1',source);
 assert.equal(p.mode,'preview'); assert.equal(p.source,source); assert.equal(p.scope,'synthetic-lab');
 assert.equal(m.recordTrial(p,c,'INV-1').mode,'commit');
 assert.equal(p.mode,'preview','preview immutable');
 assert.equal(m.recordTrial(p,u,'INV-1'),null);
 assert.equal(m.recordTrial(p,c,'INV-2'),null);
 assert.equal(m.recordTrial({...p,targets:[{...p.targets[0],refs:['U1']}]},c,'INV-1'),null);
 assert.equal(m.recordTrial({...p,mode:'commit'},c,'INV-1'),null);
}
assert.equal(m.makePreview('confront',c,'INV-1','mouse'),null);
assert.equal(m.makePreview('penetrate',c,'','mouse'),null);
let g=m.startGesture(1,100,100);
assert.equal(m.gestureProgress(g),0);
assert.equal(m.finishGesture(g,1),false);
g=m.moveGesture(g,1,111,100);assert.equal(g.activated,false);
g=m.moveGesture(g,1,112,100);assert.equal(g.activated,true);
assert.equal(m.finishGesture(g,1),true);assert.equal(m.finishGesture(g,2),false);assert.equal(m.finishGesture(g,1,true),false);
assert.equal(m.moveGesture(g,2,999,999),g);
g=m.moveGesture(g,1,101,100);assert.equal(g.activated,false,'return below threshold cancels activation');
g=m.moveGesture(g,1,200,100);assert.equal(m.gestureProgress(g),1);
assert.equal(m.finishGesture(null,1),false);
console.log('Interaction foundation: all assertions passed.');
