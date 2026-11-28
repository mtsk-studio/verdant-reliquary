import test from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';import {jungleMaterials} from '../src/core/jungle-materials.js';import {carvedPanel} from '../src/world/architectural-relief.js';
test('narrative reliefs are distinct continuous sculpted surfaces with finite normals',()=>{
 const ctx={THREE,M:jungleMaterials()},signatures=[];
 for(const k of ['bird','sky','serpent']){
  const m=carvedPanel(ctx,2.67,3.43,k),g=m.geometry;g.computeBoundingBox();
  assert.ok(g.boundingBox.max.z>.40);assert.equal(g.attributes.position.count,g.attributes.color.count);
  assert.ok(g.attributes.normal.array.every(Number.isFinite));
  signatures.push(g.attributes.position.array.reduce((sum,v,i)=>sum+(i%3===2?v:0),0));g.dispose();
 }
 assert.equal(new Set(signatures).size,3);
});