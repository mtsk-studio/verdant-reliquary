import test from 'node:test';
import assert from 'node:assert/strict';
import {MIST_VOLUMES,mistEnvelope,mistDensityAt,heightColumn,henyeyGreenstein} from '../src/core/atmosphere-profile.js';
test('P6 mist has smooth bounded world-space envelopes and vanishes outside the local regions',()=>{
 for(const v of MIST_VOLUMES){
  assert.equal(mistEnvelope(v.center,v),1);
  assert.equal(mistEnvelope(v.center.map((x,i)=>x+v.radius[i]*2),v),0);
  let prev=1;
  for(let k=0;k<=100;k++){
   const p=[v.center[0]+v.radius[0]*k/100,v.center[1],v.center[2]];
   const a=mistEnvelope(p,v);assert.ok(a<=prev+1e-12&&a>=0&&a<=1);prev=a;
  }
 }
 assert.equal(mistDensityAt([900,150,900]),0);
 assert.ok(mistDensityAt([-43,2.2,8])>.015);
 assert.ok(mistDensityAt([-85,22,-350])>.004);
});
test('P6 analytic height column is symmetric, nonnegative and agrees with numerical quadrature',()=>{
 for(const [a,b] of [[-6,10],[-10,-4],[0,0],[10,50],[0,70],[70,0],[.01,.011]]){
  const v=heightColumn(a,b,24);let s=0;
  for(let j=0;j<10000;j++)s+=Math.exp(-Math.max(a+(b-a)*(j+.5)/10000,0)/24)/10000;
  assert.ok(Math.abs(v-s)<1e-6&&v>=0&&v<=1);
  assert.equal(v,heightColumn(b,a,24));
 }
});
test('P6 scattering phase is positive, forward-biased and normalized over solid angle',()=>{
 assert.ok(henyeyGreenstein(1)>henyeyGreenstein(0)&&henyeyGreenstein(0)>henyeyGreenstein(-1));
 let integral=0;for(let j=0;j<20000;j++)integral+=henyeyGreenstein(-1+2*(j+.5)/20000)*4*Math.PI/20000;
 assert.ok(Math.abs(integral-1)<1e-5);
});
