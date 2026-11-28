import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {scalarTrack,compileShot} from '../src/core/cinematic-track.js';
import {SHOTS,evalShot,SHOT_DUR,FILM_DURATION} from '../src/shots.js';
import {heightAt} from '../src/layout.js';
test('P7 timed cubic tracks interpolate exact keys without overshooting, C1 and settled endpoints',()=>{
 const t=[0,1.2,3.6,7],v=[2,3,17,12],f=scalarTrack(t,v),e=1e-5;
 for(let i=0;i<t.length;i++)assert.equal(f(t[i]),v[i]);
 for(let i=0;i<t.length-1;i++)for(let k=0;k<=100;k++){const a=f(t[i]+(t[i+1]-t[i])*k/100);assert.ok(a>=Math.min(v[i],v[i+1])-1e-8&&a<=Math.max(v[i],v[i+1])+1e-8);}
 for(let i=1;i<t.length-1;i++)assert.ok(Math.abs((f(t[i]+e)-f(t[i]))/e-(f(t[i])-f(t[i]-e))/e)<.001);
 assert.ok(Math.abs((f(e)-f(0))/e)<.001&&Math.abs((f(7)-f(7-e))/e)<.001);
 assert.throws(()=>scalarTrack([0,0],[1,2]));
});
test('P7 independently authored focus can differ from aim distance, lens and focus stay positive',()=>{
 const f=compileShot(THREE,[{t:0,pos:[0,0,0],look:[0,0,-10],focal:55,fstop:3.2,focus:.8},{t:7,pos:[0,0,1],look:[0,0,-10],focal:25,fstop:8,focus:11}]);
 assert.ok(Math.abs(f(0).focusDist-.8)<1e-8&&Math.abs(f(7).focusDist-11)<1e-8);
 for(let i=0;i<=420;i++){const c=f(i/60);assert.ok(c.focusDist>0&&c.focal>=25-1e-8&&c.focal<=55+1e-8);}
});
test('P7 all authored keys and 60Hz samples are finite, maintain terrain clearance and settle at both ends',()=>{
 assert.equal(FILM_DURATION,70);assert.equal(SHOTS.length,10);
 for(let i=0;i<10;i++){
  const s=SHOTS[i];assert.equal(s.keys[0].t,0);assert.equal(s.keys.at(-1).t,SHOT_DUR);
  for(const k of s.keys){const c=evalShot(i,k.t);assert.ok(c.pos.distanceTo(new THREE.Vector3(...k.pos))<1e-8);assert.ok(c.look.distanceTo(new THREE.Vector3(...k.look))<1e-8);}
  for(let j=0;j<=420;j++){const c=evalShot(i,j/60);assert.ok(c.pos.y>heightAt(c.pos.x,c.pos.z)+.05,s.name+' below terrain at '+j/60);assert.ok(c.focusDist>.06&&c.focal>=18&&c.focal<=85);}
  for(const [edge,side,a,b] of [[0,'start',0,1],[7,'end',s.keys.length-2,s.keys.length-1]]){const h=.0001,inside=edge===0?h:7-h;const measured=evalShot(i,inside).pos.clone().sub(evalShot(i,edge).pos).multiplyScalar((edge===0?1:-1)/h);const want=new THREE.Vector3(...s.keys[b].pos).sub(new THREE.Vector3(...s.keys[a].pos)).multiplyScalar((s.carry?.[side]||0)/(s.keys[b].t-s.keys[a].t));assert.ok(measured.distanceTo(want)<.01,s.name+' endpoint velocity');}
 }
});
