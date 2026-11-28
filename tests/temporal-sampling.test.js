import test from 'node:test';
import assert from 'node:assert/strict';
import {shutterSamples,shotSampleTime,filmFade} from '../src/core/temporal-sampling.js';
test('P8 deterministic normalized shutter samples have centered spatial, angular and temporal moments',()=>{
 for(let n=1;n<=64;n++){
  const s=shutterSamples(n);assert.equal(s.length,n);assert.deepEqual(s,shutterSamples(n));
  const moment=f=>s.reduce((a,q)=>a+q.weight*f(q),0);
  assert.ok(Math.abs(moment(()=>1)-1)<1e-12);
  for(const f of [q=>q.time,q=>q.aa?.[0]??0,q=>q.aa?.[1]??0,q=>q.sun?.[0]??0,q=>q.sun?.[1]??0])assert.ok(Math.abs(moment(f))<1e-12);
  assert.ok(s.every(q=>Math.abs(q.time)<.5&&q.weight>0&&Math.hypot(...(q.aa??[0,0]))<=1));
 }
});
test('P8 samples stay in the authored shot at both cut boundaries',()=>{
 for(const s of shutterSamples(8))for(const t of [0,1/60,6.95,7-1/60,7]){
  const k=shotSampleTime(t,s.time*.5/60,7);assert.ok(k>=0&&k<7);
 }
});
test('P8 editorial fade begins and ends exactly black, monotone at edges',()=>{
 for(const fps of [24,30,60]){const n=70*fps;assert.equal(filmFade(0,fps,70),0);assert.equal(filmFade(n-1,fps,70),0);assert.equal(filmFade(3*fps,fps,70),1);
 for(let i=1;i<fps*.9;i++)assert.ok(filmFade(i,fps,70)>=filmFade(i-1,fps,70));
 for(let i=n-Math.floor(fps*1.4);i<n;i++)assert.ok(filmFade(i,fps,70)<=filmFade(i-1,fps,70));}
});

// R99: regression for the actual R98 flowering-crown intersection at 19.5s.
import {evalShot} from '../src/shots.js';
import {heightAt} from '../src/layout.js';
test('P8 cascade crane clears the west flowering-tree crown safety envelope at 60 Hz',()=>{
 const x=-61,z=48,h=9.2,ground=heightAt(x,z);
 // Conservative design envelope, not an exhaustive mesh intersection test.
 let minMargin=Infinity;
 for(let i=0;i<=420;i++){
  const q=evalShot(2,i/60).pos;
  const horizontal=Math.hypot(q.x-x,q.z-z)-7,vertical=q.y-(ground+1.3*h+1);
  minMargin=Math.min(minMargin,Math.max(horizontal,vertical));
 }
 assert.ok(minMargin>=0,'camera intersects conservative crown envelope');
});
