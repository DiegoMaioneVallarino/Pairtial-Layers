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
const base=path.resolve(__dirname,'../.detach-test/interaction/flowfeel');
const d=load(path.join(base,'detach.model.js')), m=load(path.join(base,'interaction.model.js'));
const s=load(path.join(base,'../selection.model.js')), depth=load(path.join(base,'penetration.model.js'));
const fixture=load(path.join(base,'../../shared/fixtures/threeSurfaces.js'));
const target=(surface,id)=>m.resolveTarget({surface,id});
const c=target('reasoning','C1'), initial=[];
const p=d.previewDetach(c,'INV-1','mouse');
assert.equal(p.mode,'preview');assert.equal(d.addPiece(initial,p,'INV-1'),initial);
const cmd=m.recordTrial(p,c,'INV-1');const next=d.addPiece(initial,cmd,'INV-1');
assert.equal(initial.length,0);assert.equal(next.length,1);assert.deepEqual(next[0].refs,['C1']);assert.equal(next[0].scope,'synthetic-lab');assert.deepEqual(next[0].origin,{surface:'reasoning',id:'C1'});
assert.equal(d.addPiece(next,cmd,'INV-1'),next);assert.equal(d.addPiece(initial,cmd,'INV-2'),initial);
assert.equal(d.addPiece(initial,{...cmd,verb:'penetrate'},'INV-1'),initial);
assert.equal(d.addPiece(initial,{...cmd,targets:[{...cmd.targets[0],refs:['P1']}]},'INV-1'),initial);
assert.equal(d.addPiece(initial,{...cmd,targets:[]},'INV-1'),initial);
assert.equal(d.previewDetach(target('live','OP1'),'INV-1','button'),null);assert.equal(d.previewDetach(null,'INV-1','button'),null);
const cmd2=m.recordTrial(d.previewDetach(c,'INV-2','keyboard'),c,'INV-2');assert.equal(d.addPiece(next,cmd2,'INV-2'),next);
assert.equal(d.removePiece(next,'missing'),next);assert.deepEqual(d.removePiece(next,next[0].id),[]);assert.equal(next.length,1);
const before=JSON.stringify(fixture);let shelf=[];const targets=[...fixture.stages.flatMap(stage=>s.stageTargets(stage.id)),...fixture.nodes.map(n=>({surface:'reasoning',id:n.id}))];
for(const t of targets){const obj=m.resolveTarget(t),preview=d.previewDetach(obj,'INV-1','button');assert.ok(preview,t.id);const command=m.recordTrial(preview,obj,'INV-1');shelf=d.addPiece(shelf,command,'INV-1');const piece=shelf.at(-1);assert.deepEqual(piece.refs,obj.refs);assert.equal(piece.label,obj.label);assert.ok(depth.startPenetration(piece.origin));}
assert.equal(shelf.length,targets.length);assert.equal(JSON.stringify(fixture),before);
const multi=shelf.find(p=>p.origin.id==='final:claim:0');assert.deepEqual(multi.refs,['P1','P2','C1']);
const rect={left:10,right:50,top:20,bottom:70};assert.equal(d.withinDropZone(30,30,rect),true);assert.equal(d.withinDropZone(10,70,rect),true);assert.equal(d.withinDropZone(51,30,rect),false);assert.equal(d.withinDropZone(30,19,rect),false);
console.log(`Detach: ${targets.length} eligible targets; provenance, deduplication, isolation, removal, drop bounds and immutability passed.`);
