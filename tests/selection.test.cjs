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
const base=path.resolve(__dirname,'../.selection-test');
const m=load(path.join(base,'interaction/selection.model.js'));
const f=load(path.join(base,'shared/fixtures/threeSurfaces.js'));
const response=id=>({surface:'response',id}), graph=id=>({surface:'reasoning',id}), live=id=>({surface:'live',id});
const known = new Set([...f.nodes.map(n=>n.id),'O1','O2','O3']);
const targets=[...f.stages.flatMap(s=>m.stageTargets(s.id)),...f.nodes.map(n=>graph(n.id)),...f.operations.map(n=>live(n.id))];
assert.equal(new Set(targets.map(t=>`${t.surface}:${t.id}`)).size,targets.length);
for(const t of targets){assert.ok(m.refsFor(t)?.length,JSON.stringify(t));assert.ok(m.refsFor(t).every(ref=>known.has(ref)),JSON.stringify(t));assert.equal(m.markFor(t,t),'primary');assert.equal(m.selectTarget(t,t),null);assert.equal(m.markFor(null,t),'none');}
assert.equal(m.finalFragments.map(x=>x.text).join(' '),f.stages.find(x=>x.id==='final').text);
const c=response(m.itemId('final',0));
assert.equal(m.markFor(c,graph('C1')),'related');
assert.equal(m.markFor(c,graph('I1')),'related');
assert.equal(m.markFor(c,graph('U1')),'related');
assert.equal(m.markFor(c,graph('P1')),'none','no unbounded graph expansion');
assert.equal(m.markFor(c,live('OP3')),'related');
assert.equal(m.markFor(c,live('OP5')),'related');
assert.equal(m.markFor(c,live('OP4')),'none','graph neighbor does not count as direct operation ref');
assert.equal(m.markFor(graph('I1'),live('OP3')),'related');
assert.equal(m.markFor(live('OP1'),response(m.itemId('intent',0))),'related');
assert.equal(m.surfaceCount(live('OP1'),'reasoning'),0);
assert.equal(m.markFor(live('OP4'),response(m.itemId('final',1))),'related');
assert.equal(m.selectTarget(c,graph('missing')),c);
assert.equal(m.selectTarget(c,live('OP3')).id,'OP3');
assert.equal(m.surfaceCount(null,'response'),0);
console.log('Shared selection: all assertions passed ('+targets.length+' targets).');
