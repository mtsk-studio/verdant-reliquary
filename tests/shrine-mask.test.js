import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as geom from '../src/core/geom.js';
import { jungleMaterials } from '../src/core/jungle-materials.js';
import { L } from '../src/layout.js';
import { rng } from '../src/core/rng.js';
import { shrineMask } from '../src/world/shrine-mask.js';

test('monumental shrine mask has deep sculpted surfaces and preserves its entrance',()=>{
 const ctx={THREE,geom,M:jungleMaterials(),L,rng,quality:'preview'};
 const group=shrineMask(ctx);
 group.updateMatrixWorld(true);
 const z=L.sanctuary.z+8.35;
 const ray=(x,y)=>new THREE.Raycaster(new THREE.Vector3(x,y,z+5),new THREE.Vector3(0,0,-1),0,6).intersectObject(group,true);
 assert.equal(ray(0,27).length,0);
 assert.ok(ray(4.8,28.7).length);
 assert.ok(ray(-4.8,28.7).length);
 assert.ok(ray(0,31).length);
 let verts=0,depth=0;
 group.traverse(o=>{if(o.isMesh&&o.name.includes('sculpted')){o.geometry.computeBoundingBox();depth=Math.max(depth,o.geometry.boundingBox.max.z-o.geometry.boundingBox.min.z);verts+=o.geometry.attributes.position.count;}});
 assert.ok(verts>10000);
 assert.ok(depth>.38);
});
