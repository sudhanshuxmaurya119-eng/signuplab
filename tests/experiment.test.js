import test from 'node:test';
import assert from 'node:assert/strict';
import { previewVariant, resolveVariant, summarise, syntheticEvents } from '../src/experiment.js';
test('preview assignment is stable and both arms receive traffic', () => {
  const arms = new Set();
  for(let i=0;i<100;i++) { const id=`visitor-${i}`; assert.equal(previewVariant(id),previewVariant(id)); arms.add(previewVariant(id)); }
  assert.equal(arms.size,2);
});
test('live assignments use known enabled values and fail closed', () => {
  assert.equal(resolveVariant({enabled:true,value:'control'}),'control');
  assert.equal(resolveVariant({enabled:true,value:'short',variant:'short'}),'short');
  assert.throws(()=>resolveVariant(null));
  assert.throws(()=>resolveVariant({enabled:false,value:'short'}));
  assert.throws(()=>resolveVariant({enabled:true,value:'unknown'}));
});
test('counts identities once and rejects conversions without an exposure', () => {
  const result=summarise([
    {identity:'a',variant:'control',type:'exposure'},
    {identity:'a',variant:'control',type:'exposure'},
    {identity:'a',variant:'control',type:'conversion'},
    {identity:'a',variant:'control',type:'conversion'},
    {identity:'b',variant:'short',type:'conversion'},
    {identity:'c',variant:'short',type:'exposure'},
  ]);
  assert.deepEqual(result.control,{exposed:1,converted:1,rate:1});
  assert.deepEqual(result.short,{exposed:1,converted:0,rate:0});
});
test('empty counts never imply zero measured conversion rate',()=>{
  assert.equal(summarise([]).control.rate,null);
});
test('synthetic fixture is reproducible, labelled, and contains 500 unique exposures',()=>{
  const a=syntheticEvents();
  assert.deepEqual(a,syntheticEvents());
  assert.ok(a.every(e=>e.source==='synthetic'));
  const stats=summarise(a);
  assert.equal(stats.control.exposed+stats.short.exposed,500);
  assert.ok(stats.control.converted<=stats.control.exposed);
  assert.ok(stats.short.converted<=stats.short.exposed);
});
