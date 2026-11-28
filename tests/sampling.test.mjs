import test from 'node:test';
import assert from 'node:assert/strict';
import {samplePattern} from '../src/core/sampling.js';

test('sampling is deterministic, normalized, and shutter-bounded',()=>{
 for(const spp of [1,2,3,4,5,8,16,32]){
  const a=samplePattern(spp), b=samplePattern(spp);
  assert.deepEqual(a,b);
  assert.equal(a.length,spp);
  assert.ok(Math.abs(a.reduce((s,p)=>s+p.weight,0)-1)<1e-12);
  for(const tap of a){
   assert.ok(tap.shutter>=-.5&&tap.shutter<=.5);
   assert.ok(tap.x>=-1&&tap.x<=1&&tap.y>=-1&&tap.y<=1);
   assert.ok(Number.isFinite(tap.sunX)&&Number.isFinite(tap.sunY));
  }
 }
});

test('sampling rejects unsafe sample counts',()=>{
 for(const invalid of [-1,0,1.5,33,Infinity]) assert.throws(()=>samplePattern(invalid));
});
