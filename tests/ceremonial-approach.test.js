import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as geom from '../src/core/geom.js';
import {jungleMaterials} from '../src/core/jungle-materials.js';
import {rng} from '../src/core/rng.js';
import {L} from '../src/layout.js';
import {ceremonialApproach} from '../src/world/ceremonial-approach.js';
test('ceremonial approach retains clear gate and passage, with supported actual vaults',()=>{
 const ctx={THREE,geom,M:jungleMaterials(),L,rng,quality:'preview'},o=ceremonialApproach(ctx);o.updateMatrixWorld(true);
 const ray=(p,d,far)=>new THREE.Raycaster(new THREE.Vector3(...p),new THREE.Vector3(...d),0,far).intersectObject(o,true);
 assert.equal(ray([0,4,89],[0,0,-1],10).length,0);
 assert.ok(ray([7.2,4,89],[0,0,-1],10).length>0);
 assert.ok(ray([0,11,89],[0,0,-1],10).length>0);
 assert.equal(ray([21,3,65],[0,0,-1],48).length,0);
 assert.ok(ray([21,5,61.45],[0,1,0],6).length>0);
 assert.equal(ray([21,5,46.15],[0,1,0],6).length,0);
});