import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as geom from '../src/core/geom.js';
import {stoneShapes} from '../src/world/stone-erosion.js';
test('stone spalling creates distinct inward-only finite geometry without expanding structural envelope',()=>{
 const a=stoneShapes(THREE,geom),b=stoneShapes(THREE,geom);
 assert.equal(a.length,4);
 let ids=[];
 for(let j=0;j<a.length;j++){
  const g=a[j];assert.deepEqual(g.attributes.position.array,b[j].attributes.position.array);
  assert.ok(g.attributes.normal.array.every(Number.isFinite));g.computeBoundingBox();
  for(const val of [...g.boundingBox.min,...g.boundingBox.max])assert.ok(Math.abs(val)<=.500001);
  ids.push(g.attributes.position.array.reduce((s,v)=>s+Math.abs(v),0));
 }
 assert.equal(new Set(ids).size,4);assert.ok(ids[0]>ids[3]);
});