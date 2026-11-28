import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {jungleMaterials} from '../src/core/jungle-materials.js';
import {makeRoomMaterials,captureRoomProbe} from '../src/core/local-probe.js';
import {ROOM_PROBE} from '../src/world/reliquary.js';
test('R102 room materials preserve shader hooks without affecting global materials',()=>{
 const original=jungleMaterials(),room=makeRoomMaterials(original,ROOM_PROBE);
 for(const k of ['copper','relic','iris','wet','basalt','limestone','paint']){
  assert.notEqual(room[k],original[k]);assert.equal(room[k].userData.patch,original[k].userData.patch);
 }
 assert.equal(room.earth,original.earth);
 const s={uniforms:{},vertexShader:'#include <common>\n#include <project_vertex>',fragmentShader:'#include <common>\n#include <envmap_physical_pars_fragment>'};
 room.wet.onBeforeCompile(s,null);
 assert.ok(s.fragmentShader.includes('insideRoom'));assert.ok(s.fragmentShader.includes('getIBLAnisotropyRadiance'));
 assert.ok(s.uniforms.uStoneTile.value.isTexture);
 assert.deepEqual(s.uniforms.uRoomProbe.value.toArray(),ROOM_PROBE.probe);
 assert.notEqual(room.wet.customProgramCacheKey(),original.wet.customProgramCacheKey());
});
test('R102 two-pass probe owns intermediate map, leaves external materials and visibility intact',()=>{
 const original=jungleMaterials(),room=makeRoomMaterials(original,ROOM_PROBE),scene=new THREE.Scene(),mirror=new THREE.Group(),dust=new THREE.Points();
 scene.add(mirror,dust);let calls=0,disposed=0;const first=new THREE.Texture(),last=new THREE.Texture();first.addEventListener('dispose',()=>disposed++);
 const ctx={scene,poolReflectors:[mirror],captureEnv:(p,o)=>{assert.deepEqual(p,ROOM_PROBE.probe);assert.equal(o.size,256);assert.equal(mirror.visible,false);assert.equal(dust.visible,false);if(calls++===0)return first;assert.equal(room.copper.envMap,first);return last;}};
 assert.equal(captureRoomProbe(ctx,room,ROOM_PROBE),last);assert.equal(calls,2);assert.equal(disposed,1);assert.equal(room.iris.envMap,last);assert.equal(original.iris.envMap,null);assert.equal(mirror.visible,true);assert.equal(dust.visible,true);
});
test('R102 probe restores state after failed second capture',()=>{
 const room=makeRoomMaterials(jungleMaterials(),ROOM_PROBE),scene=new THREE.Scene(),mirror=new THREE.Group(),first=new THREE.Texture();scene.add(mirror);
 let n=0,disposed=0;first.addEventListener('dispose',()=>disposed++);
 assert.throws(()=>captureRoomProbe({scene,poolReflectors:[mirror],captureEnv:()=>{if(n++)throw Error('test');return first;}},room,ROOM_PROBE),/test/);
 assert.equal(room.copper.envMap,null);assert.equal(mirror.visible,true);assert.equal(disposed,1);
});
