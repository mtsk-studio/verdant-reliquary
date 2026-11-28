import test from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';import * as geom from '../src/core/geom.js';import {jungleMaterials} from '../src/core/jungle-materials.js';import {mosaicPanel} from '../src/world/mosaic-relief.js';
test('cut-stone mosaic motifs have real bevelled projection and fit their architectural frames',()=>{
 const ctx={THREE,geom,M:jungleMaterials()};
 for(const kind of ['bird','sky','serpent']){
  const o=mosaicPanel(ctx,2.67,3.43,kind,1);let count=0;
  o.traverse(m=>{if(m.isMesh){count+=m.geometry.attributes.position.count;assert.ok(m.geometry.attributes.normal.array.every(Number.isFinite));}});
  const box=new THREE.Box3().setFromObject(o);assert.ok(count>3000);assert.ok(box.max.z>.30&&box.max.z<.60);assert.ok(box.max.x-box.min.x<2.73);assert.ok(box.max.y-box.min.y<3.49);
 }
});