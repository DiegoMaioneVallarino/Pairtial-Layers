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
const m=load(path.resolve(__dirname,'../.confront-test/interaction/flowfeel/confront.model.js'));
const i=load(path.resolve(__dirname,'../.confront-test/interaction/flowfeel/interaction.model.js'));
const d=load(path.resolve(__dirname,'../.confront-test/interaction/flowfeel/detach.model.js'));
const selection=load(path.resolve(__dirname,'../.confront-test/interaction/selection.model.js'));
const fixture=load(path.resolve(__dirname,'../.confront-test/shared/fixtures/threeSurfaces.js'));
const t=(id,surface='reasoning')=>({surface,id});
const a=t('P1'),b=t('P2'),c=t('C1'),u=t('U1');
let pair=m.emptyPair(); assert.equal(m.comparePair(pair),null);
pair=m.placeTarget(pair,0,a);assert.equal(m.previewConfront(pair,'INV-1','button'),null);
assert.equal(m.placeTarget(pair,1,a),pair);assert.equal(m.placeTarget(pair,1,t('missing')),pair);
pair=m.placeTarget(pair,1,b);assert.deepEqual(pair,[a,b]);
const result=m.comparePair(pair);assert.deepEqual(result.shared,[]);assert.deepEqual(result.onlyA,['P1']);assert.deepEqual(result.onlyB,['P2']);assert.match(result.observation,/2 llamadas/);assert.equal(result.links.length,0);
assert.match(m.comparePair([b,a]).observation,/A \(P2\).*3 llamadas/);
assert.deepEqual(m.comparePair([c,u]).links,[{from:'C1',to:'U1',relation:'Límite de la conclusión (no es una premisa)',direction:'A→B'}]);
assert.equal(m.comparePair([u,c]).links[0].direction,'B→A');
assert.deepEqual(m.comparePair([c,t('final:claim:1','response')]).shared,['C1']);
assert.equal(m.comparePair([c,c]),null);
assert.deepEqual(m.removeTarget(pair,0),[null,b]);
const p=m.previewConfront(pair,'INV-1','touch');assert.equal(p.targets.length,2);assert.equal(m.commitConfront(p,pair,'INV-1').mode,'commit');assert.equal(p.mode,'preview');
for(const bad of [{...p,investigationId:'INV-2'},{...p,mode:'commit'},{...p,verb:'detach'},{...p,schemaVersion:2},{...p,scope:'real'},{...p,source:'fake'},{...p,targets:[p.targets[0]]},{...p,targets:[p.targets[0],{...p.targets[1],refs:['U1']}]}])assert.equal(m.commitConfront(bad,pair,'INV-1'),null);
assert.equal(m.commitConfront(p,[b,a],'INV-1'),null);assert.equal(m.commitConfront(p,pair,'INV-2'),null);
const shelf=d.addPiece([],i.recordTrial(i.makePreview('detach',i.resolveTarget(a),'INV-1','button'),i.resolveTarget(a),'INV-1'),'INV-1');
assert.equal(m.candidatesFor(i.resolveTarget(a),shelf,'INV-1').length,1);assert.equal(m.candidatesFor(null,shelf,'INV-2').length,0);assert.equal(m.candidatesFor(i.resolveTarget(b),shelf,'INV-1').length,2);
const all=[...fixture.nodes.map(n=>t(n.id)),...fixture.operations.map(o=>t(o.id,'live')),...fixture.stages.flatMap(s=>selection.stageTargets(s.id))];
let tested=0;for(const a of all)for(const b of all){if(selection.sameTarget(a,b))continue;const pair=[a,b];const res=m.comparePair(pair);assert.ok(res);assert.ok(res.detailsA.length&&res.detailsB.length);const p=m.previewConfront(pair,'INV-1','keyboard');assert.ok(m.commitConfront(p,pair,'INV-1'));assert.equal(res.shared.some(r=>res.onlyA.includes(r)||res.onlyB.includes(r)),false);tested++}
console.log(`Confront: ${tested} parejas ordenadas, contratos, límites y aislamiento de piezas OK`);
