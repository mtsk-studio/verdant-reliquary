import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {crownExitDistance,canopyMaterial} from '../src/world/canopy-lighting.js';
test('canopy optical depth is greater on shaded side than sunward side',()=>{
 assert.ok(crownExitDistance([-.8,0,0],[1,0,0])>crownExitDistance([.8,0,0],[1,0,0]));
 assert.equal(crownExitDistance([2,0,0],[1,0,0]),0);
 assert.equal(crownExitDistance([0,0,0],[0,0,0]),0);
 assert.equal(crownExitDistance([0,0,0],[1,0,0]),1.25);
 const m=canopyMaterial(THREE,{alphaTest:.4,side:THREE.DoubleSide});
 assert.ok(m.userData.patch.fragLight.includes('crownPath'));
 assert.equal(m.alphaTest,.4);
});