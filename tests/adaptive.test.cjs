const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const filename = path.resolve(__dirname, '../.adaptive-test/adaptive.model.js');
const compiled = new Module(filename, module); compiled.filename = filename;
compiled._compile(fs.readFileSync(filename, 'utf8'), filename);
const { initialLayout, isCollapsed, togglePanel, focusPanel, resizePair, gridTracks, panelIds, panelMinimum } = compiled.exports;
let s = initialLayout();
assert.equal(panelIds.filter(p => !isCollapsed(s,p)).length,3);
s = togglePanel(s,'live'); assert.equal(isCollapsed(s,'live'),true);
s = togglePanel(s,'reasoning'); assert.equal(isCollapsed(s,'reasoning'),true);
assert.equal(togglePanel(s,'response'),s,'cannot collapse all');
const previous = s; s = focusPanel(s,'reasoning'); assert.equal(isCollapsed(s,'reasoning'),false);
assert.equal(isCollapsed(s,'response'),true);
s = focusPanel(s,'reasoning'); assert.deepEqual(s,previous,'focus restores previous layout');
s = focusPanel(s,'response'); s = togglePanel(s,'live'); assert.equal(s.focus,null); assert.equal(isCollapsed(s,'live'),false); assert.equal(isCollapsed(s,'response'),false);
s = initialLayout();
let r = resizePair(s,'live','response',290,460,80);
assert.ok(r.weights.live>s.weights.live); assert.ok(r.weights.response<s.weights.response);
assert.equal(r.weights.live+r.weights.response,3); assert.equal(r.weights.reasoning,1);
r = resizePair(s,'live','response',290,460,-10000); assert.equal(r.weights.live,0);
r = resizePair(s,'live','response',290,460,10000); assert.equal(r.weights.response,0);
assert.equal(resizePair(s,'live','response',100,120,100),s);
assert.equal(resizePair(s,'live','response',290,460,NaN),s);
const c=togglePanel(s,'live'); assert.equal(resizePair(c,'live','response',290,460,20),c);
assert.equal(gridTracks(s).split(' 10px ').length,3);
assert.ok(gridTracks(c).startsWith('54px 10px '));
// Track math: every open column retains its minimum and all tracks sum to container width.
function widths(layout,w){ const open=panelIds.filter(id=>!isCollapsed(layout,id));const fixed=20+54*(3-open.length)+open.reduce((n,id)=>n+panelMinimum[id],0);const total=open.reduce((n,id)=>n+layout.weights[id],0);return panelIds.map(id=>isCollapsed(layout,id)?54:panelMinimum[id]+(w-fixed)*(total?layout.weights[id]/total:1/open.length)); }
for(const layout of [s,r,c,focusPanel(c,'reasoning')]) {const sizes=widths(layout,1200);assert.ok(Math.abs(sizes.reduce((a,b)=>a+b,20)-1200)<1e-8);sizes.forEach((n,i)=>assert.ok(n>=(isCollapsed(layout,panelIds[i])?54:panelMinimum[panelIds[i]])));}
console.log('Adaptive workspace: all assertions passed.');
