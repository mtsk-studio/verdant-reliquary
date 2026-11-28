import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {L,heightAt} from '../src/layout.js';
import {rng} from '../src/core/rng.js';
import {poolBedHeight,poolEdge,poolWave,waterTransmission,POOL_IMPACTS} from '../src/world/pool-profile.js';
import {poolBedGeometry,driftLeafGeometry,poolDebrisSeeds,floatingLeafPose} from '../src/world/pool-bed.js';
import {transmissionKey,withHiddenObjects,createPoolTransmission} from '../src/world/pool-transmission.js';

test('P5 actual sediment shelves remain submerged and the waterfall scour channel remains deep',()=>{
 for(const p of L.pools){
  const center=poolBedHeight(p,p.x,p.z,heightAt);
  const side=poolBedHeight(p,p.x+p.w*.5-.85,p.z,heightAt);
  assert.ok(center<p.y-1&&side>center+.5&&side<p.y-.15);
  const g=poolBedGeometry(THREE,p,heightAt,1.2);
  const pos=g.attributes.position;
  for(let i=0;i<pos.count;i++)assert.ok(pos.getY(i)<p.y&&poolEdge(p,pos.getX(i),pos.getZ(i))>=-.001);
  assert.ok(g.attributes.normal.array.every(Number.isFinite));
  g.dispose();
 }
 const p=L.pools[0],z=p.z-p.d*.5+.7;
 assert.ok(poolBedHeight(p,p.x,z,heightAt)<p.y-.9);
});
test('P5 spectral extinction is monotonic and chromatically distinct',()=>{
 assert.deepEqual(waterTransmission(0),[1,1,1]);
 const a=waterTransmission(1),b=waterTransmission(3);
 assert.ok(a[0]<a[2]&&a[2]<a[1]);
 assert.ok(b.every((v,i)=>v<a[i]&&v>0));
});
test('P5 wind and impact ripples plus floating leaves are bounded and deterministic',()=>{
 for(const p of L.pools){
  const seeds=poolDebrisSeeds({rng,quality:'final'},p);
  assert.deepEqual(seeds,poolDebrisSeeds({rng,quality:'final'},p));
  assert.ok(seeds.length>30);
  for(const s of seeds)for(const t of [0,.2,6.8,70]){
   const q=floatingLeafPose(p,s,t);
   assert.ok(poolEdge(p,q.x,q.z)>.1&&Math.abs(q.y-p.y)<.18&&Object.values(q).every(Number.isFinite));
   assert.deepEqual(q,floatingLeafPose(p,s,t));
   assert.ok(Math.abs(poolWave(p,q.x,q.z,t))<.18);
  }
 }
 assert.equal(POOL_IMPACTS.length,5);
 const g=driftLeafGeometry(THREE);
 assert.ok(g.attributes.color.count===g.attributes.position.count&&g.attributes.normal.array.every(Number.isFinite));
 g.dispose();
});
test('P5 shared transmission capture key reacts to jitter, time and camera position; visibility restores on failure',()=>{
 const camera=new THREE.PerspectiveCamera(45,16/9,.12,6000);camera.updateMatrixWorld(true);
 const target=new THREE.WebGLRenderTarget(32,32);
 const a=transmissionKey(camera,0,target);
 assert.equal(a,transmissionKey(camera,0,target));
 assert.notEqual(a,transmissionKey(camera,.01,target));
 camera.projectionMatrix.elements[8]+=.001;
 assert.notEqual(a,transmissionKey(camera,0,target));
 camera.position.y=2;camera.updateMatrixWorld(true);
 assert.notEqual(a,transmissionKey(camera,0,target));
 const items=[{visible:true},{visible:false}];
 assert.throws(()=>withHiddenObjects(items,()=>{assert.ok(items.every(o=>!o.visible));throw Error('test');}),/test/);
 assert.deepEqual(items.map(o=>o.visible),[true,false]);target.dispose();
});
test('P5 transmission capture restores renderer state and caches only matching camera/time',()=>{
 const a=new THREE.Object3D(),b=new THREE.Object3D();b.userData.excludePoolTransmission=true;
 const scene=new THREE.Scene();scene.add(a,b);
 const cam=new THREE.PerspectiveCamera(45,16/9,.12,6000);cam.position.y=3;cam.updateMatrixWorld(true);
 const prev=new THREE.WebGLRenderTarget(480,270),G={uTime:{value:0}};
 let current=prev,renders=0;
 const renderer={xr:{enabled:true},shadowMap:{autoUpdate:true},autoClear:false,state:{buffers:{depth:{setMask(){}}}},
  getRenderTarget:()=>current,setRenderTarget(t){current=t;},getActiveCubeFace:()=>0,getActiveMipmapLevel:()=>0,
  render(){renders++;assert.equal(a.visible,false);assert.equal(b.visible,false);assert.equal(this.xr.enabled,false);assert.equal(this.shadowMap.autoUpdate,false);}
 };
 const capture=createPoolTransmission({THREE,quality:'final',G});
 const r=capture.capture(renderer,scene,cam,[a]);
 assert.equal(r.width,288);assert.equal(r.height,162);assert.equal(renders,1);
 assert.equal(capture.capture(renderer,scene,cam,[a]),r);assert.equal(renders,1);
 G.uTime.value=.01;capture.capture(renderer,scene,cam,[a]);assert.equal(renders,2);
 assert.equal(current,prev);assert.ok(a.visible&&b.visible&&renderer.xr.enabled&&renderer.shadowMap.autoUpdate&&!renderer.autoClear);
 G.uTime.value=.02;renderer.render=()=>{throw Error('nested failure');};
 assert.throws(()=>capture.capture(renderer,scene,cam,[a]),/nested failure/);
 assert.equal(current,prev);assert.ok(a.visible&&b.visible&&renderer.xr.enabled&&renderer.shadowMap.autoUpdate&&!renderer.autoClear);
 capture.dispose();prev.dispose();
});
