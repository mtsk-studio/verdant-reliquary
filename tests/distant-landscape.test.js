import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {ridgeForestProbability,distantForest} from '../src/world/distant-forest.js';
import {terrainAxis,terrainGeometry} from '../src/world/terrain.js';
import {rng} from '../src/core/rng.js';
import * as geom from '../src/core/geom.js';
test('ridge canopy clusters avoid exposed geological faces and open ridge patches',()=>{
 const forest={density:.9,height:1,patch:.7,rock:0,ridgeOpen:.1};
 const open={...forest,density:.25,ridgeOpen:.9};
 const rock={...forest,rock:1};
 assert.ok(ridgeForestProbability(forest,.3,720)>.7);
 assert.ok(ridgeForestProbability(open,.3,720)<.22);
 assert.ok(ridgeForestProbability(rock,.3,720)<.12);
 assert.ok(ridgeForestProbability(forest,1.6,720)<.4);
});
test('mobile distant landscape uses textured crown batches with finite matrices',()=>{
 const terrain=terrainGeometry(THREE,true,false),axis=terrainAxis(true,false);
 const obj=distantForest({THREE,geom,rng,quality:'preview',mobile:true},terrain,axis);
 let count=0,leaf=false;obj.traverse(o=>{if(!o.isInstancedMesh)return;count+=o.count;assert.ok(o.instanceMatrix.array.every(Number.isFinite));if(o.material.map&&o.material.alphaTest>0)leaf=true;});
 assert.ok(count>50&&count<4000);assert.ok(leaf);
 obj.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose();}});terrain.dispose();
});