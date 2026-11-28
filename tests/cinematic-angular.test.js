import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {compileShot} from '../src/core/cinematic-track.js';
import {evalShot,SHOTS} from '../src/shots.js';
test('P7 angular tracks unwrap yaw across the branch cut and preserve exact target keys',()=>{
 const mk=(t,a,r)=>({t,pos:[0,0,0],look:[Math.sin(a)*r,0,Math.cos(a)*r],focal:45,fstop:5.6});
 const keys=[mk(0,3.1,1.5),mk(7,-3.1,90)],f=compileShot(THREE,keys,{angular:true});
 for(const k of keys)assert.ok(f(k.t).look.distanceTo(new THREE.Vector3(...k.look))<1e-8);
 assert.ok(f(3.5).look.z<0&&Math.abs(f(3.5).look.x)<1e-6);
});
test('P7 authored orientation remains below one degree per 60Hz frame',()=>{
 for(let i=0;i<SHOTS.length;i++){
  let prev=evalShot(i,0);
  for(let j=1;j<=420;j++){
   const c=evalShot(i,j/60);
   const delta=prev.look.clone().sub(prev.pos).angleTo(c.look.clone().sub(c.pos))*180/Math.PI;
   assert.ok(delta<1.01,SHOTS[i].name+' rotation '+delta+' at '+j/60);
   prev=c;
  }
 }
});
