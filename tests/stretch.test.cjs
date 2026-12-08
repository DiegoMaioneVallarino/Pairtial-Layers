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
const m=load(path.resolve(__dirname,'../.stretch-test/interaction/flowfeel/stretch.model.js'));
const i=load(path.resolve(__dirname,'../.stretch-test/interaction/flowfeel/interaction.model.js'));
const selection=load(path.resolve(__dirname,'../.stretch-test/interaction/selection.model.js'));
const fixture=load(path.resolve(__dirname,'../.stretch-test/shared/fixtures/threeSurfaces.js'));
const u=i.resolveTarget({surface:'reasoning',id:'U1'}),c=i.resolveTarget({surface:'reasoning',id:'C1'});
assert.equal(m.effortFromDrag(0),0);assert.equal(m.effortFromDrag(12),0);assert.equal(m.effortFromDrag(120),100);assert.equal(m.effortFromDrag(999),100);assert.equal(m.effortFromDrag(NaN),0);
let last=0;
for(let effort=0;effort<=100;effort++) {
 const plan=m.describeEffort(effort);assert.ok(plan.steps.length>=last);last=plan.steps.length;
 assert.equal(plan.band,effort<30?'light':effort<65?'contrast':'deep');
 for(const source of ['mouse','touch','pen','keyboard','button']) {
  const p=m.previewStretch(u,'INV-1',effort,source);assert.ok(p);assert.equal(p.mode,'preview');assert.equal(p.focusRef,'U1');
  const q=m.commitStretch(p,u,'INV-1');assert.equal(q.mode,'commit');assert.equal(q.effort,effort);assert.equal(p.mode,'preview');
  assert.equal(m.commitStretch(p,u,'INV-2'),null);assert.equal(m.commitStretch(p,c,'INV-1'),null);
  assert.equal(m.commitStretch({...p,plannedStepIds:['forged']},u,'INV-1'),null);
  assert.equal(m.commitStretch({...p,focusRef:'C1'},u,'INV-1'),null);
  assert.equal(m.commitStretch({...p,band:plan.band==='deep'?'light':'deep'},u,'INV-1'),null);
  assert.equal(m.commitStretch(q,u,'INV-1'),null);
 }
}
const targets=[...fixture.nodes.map(n=>({surface:'reasoning',id:n.id})),...fixture.operations.map(n=>({surface:'live',id:n.id})),...fixture.stages.flatMap(s=>selection.stageTargets(s.id))];
let eligible=0;
for(const t of targets){const canonical=i.resolveTarget(t);const p=m.previewStretch(canonical,'INV-1',35,'button');assert.equal(!!p,canonical.refs.includes('U1'));if(p)eligible++;}
assert.equal(m.previewStretch(c,'INV-1',35,'button'),null);assert.equal(m.previewStretch(null,'INV-1',35,'button'),null);assert.equal(m.previewStretch({...c,refs:['U1']},'INV-1',35,'button'),null);assert.equal(m.previewStretch(u,'',35,'button'),null);
for(const invalid of [-1,101,1.5,NaN,Infinity])assert.equal(m.previewStretch(u,'INV-1',invalid,'button'),null);
const low=m.commitStretch(m.previewStretch(u,'INV-1',20,'button'),u,'INV-1'),high=m.commitStretch(m.previewStretch(u,'INV-1',90,'mouse'),u,'INV-1');
const initial=m.emptyStretch(),one=m.registerStretch(initial,low),two=m.registerStretch(one,high);assert.equal(initial.current,null);assert.deepEqual(two.current,high);assert.deepEqual(two.previous,low);assert.deepEqual(m.undoStretch(two).current,low);assert.equal(m.undoStretch(one).current,null);
assert.equal(m.registerStretch(two,{...high,investigationId:'INV-2'}),two);assert.equal(m.registerStretch(two,{...high,mode:'preview'}),two);
console.log(`Stretch: 505 intensity/source combinations; ${eligible}/${targets.length} eligible targets; all assertions passed.`);
