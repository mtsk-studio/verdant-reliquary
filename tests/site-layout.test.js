import test from 'node:test';
import assert from 'node:assert/strict';
import * as layout from '../src/layout.js';

test('secondary observatory occupies a clear separate west precinct',()=>{
 const obs=layout.L.observatories?.find(o=>o.id==='west');
 assert.ok(obs,'West observatory must have a shared layout definition');
 assert.ok(obs.x+obs.w/2 < -layout.L.sanctuary.w/2-3,'West observatory overlaps the main sanctuary');
 for(const dx of [-obs.w/2,0,obs.w/2])for(const dz of [-obs.d/2,0,obs.d/2]){
   assert.ok(layout.inBuildingFootprint(obs.x+dx,obs.z+dz),'Building footprint must exclude tree and floor clutter');
   assert.ok(Math.abs(layout.heightAt(obs.x+dx,obs.z+dz))<1.2,'Observatory needs a level foundation');
 }
 assert.equal(layout.inBuildingFootprint(-100,80),false,'Do not clear the surrounding forest');
});