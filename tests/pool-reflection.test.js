import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as geom from '../src/core/geom.js';
import * as mat from '../src/core/materials.js';
import {jungleMaterials} from '../src/core/jungle-materials.js';
import {rng} from '../src/core/rng.js';
import {L} from '../src/layout.js';
import {build} from '../src/world/hydrology.js';
import * as water from '../src/world/pool-surface.js';
import {CASCADE_STAGES,CASCADE_STREAMS,flowSample,impactZ} from '../src/world/cascade-profile.js';

test('both full-quality pools use planar reflections with actual scene geometry',async()=>{
 const ctx={THREE,geom,mat,M:jungleMaterials(),L,rng,quality:'final'};
 const {object}=await build(ctx);
 const reflectors=[];
 object.traverse(o=>{if(o.isReflector)reflectors.push(o)});
 assert.equal(reflectors.length,L.pools.length+2);
 for(const [i,p] of L.pools.entries()){
  assert.deepEqual(reflectors[i].position.toArray(),[p.x,p.y,p.z]);
  assert.ok(reflectors[i].material.uniforms.tDiffuse.value.isTexture);

 }
 const upper=reflectors.find(o=>o.name.includes('upstream cistern')),lower=reflectors.find(o=>o.name.includes('middle receiving'));
 assert.ok(upper&&lower);assert.equal(upper.position.y,CASCADE_STAGES[0].top);assert.equal(lower.position.y,CASCADE_STAGES[1].top);
 const spans=o=>[o.position.z-o.geometry.parameters.height/2,o.position.z+o.geometry.parameters.height/2];
 const [u0,u1]=spans(upper),[l0,l1]=spans(lower);
 assert.ok(u0<-16.5&&u1>=CASCADE_STAGES[0].lipZ-.001);assert.ok(l0<=impactZ(CASCADE_STAGES[0])&&l1>=CASCADE_STAGES[1].lipZ-.02);
 for(const st of CASCADE_STREAMS){const a=flowSample(CASCADE_STAGES[0],0,st);assert.ok(a.z>u0&&a.z<u1);const b=flowSample(CASCADE_STAGES[1],0,st);assert.ok(b.z>l0&&b.z<l1);}
 for(const o of reflectors)o.dispose();
});
test('reflection pass excludes sibling reflectors and restores visibility even on failure',()=>{
 const a={visible:true},b={visible:true},c={visible:false};
 let called=0;
 assert.equal(typeof water.withReflectionExclusion,'function');
 assert.throws(()=>water.withReflectionExclusion([a,b,c],a,()=>{
  called++;assert.equal(b.visible,false);assert.equal(c.visible,false);
  throw new Error('render failure');
 }),/render failure/);
 assert.equal(called,1);
 assert.equal(a.visible,true);assert.equal(b.visible,true);assert.equal(c.visible,false);
});