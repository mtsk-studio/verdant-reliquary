import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rng} from '../src/core/rng.js';
import {CASCADE_STAGES,CASCADE_STREAMS,flightDuration,impactZ,travelDuration,flowSample,impactParticle} from '../src/world/cascade-profile.js';
import {waterSheetGeometry,spraySeeds,cascadeFlow} from '../src/world/cascade-volume.js';

test('P5 water leaves each masonry lip and accelerates under gravity into connected impact aprons',()=>{
 for(const stage of CASCADE_STAGES){
  const stream=CASCADE_STREAMS[1],travel=travelDuration(stage),approach=(stage.lipZ-stage.sourceZ)/stage.velocity,f=flightDuration(stage);
  const start=flowSample(stage,0,stream),lip=flowSample(stage,approach/travel,stream),mid=flowSample(stage,(approach+f*.5)/travel,stream),impact=flowSample(stage,(approach+f)/travel,stream),end=flowSample(stage,1,stream);
  assert.ok(Math.abs(start.z-stage.sourceZ)<1e-6&&Math.abs(lip.y-stage.top)<.001);
  assert.ok(Math.abs(mid.y-(stage.top-.25*(stage.top-stage.bottom)))<.001);
  assert.ok(mid.speed>stage.velocity&&mid.z>stage.lipZ);
  assert.ok(Math.abs(impact.y-stage.bottom)<.001&&Math.abs(impact.z-impactZ(stage))<.001);
  assert.ok(Math.abs(end.z-impactZ(stage)-stage.apron)<.001);
  for(let i=0;i<=100;i++){const q=flowSample(stage,i/100,stream);assert.ok(q.width>0&&q.thickness>0&&q.fall>=0&&q.fall<=1&&Object.values(q).every(Number.isFinite));}
 }
 assert.ok(flowSample(CASCADE_STAGES[0],1,CASCADE_STREAMS[0]).z>=CASCADE_STAGES[1].sourceZ);
});

test('P5 cascade sheets have closed manifold thickness and outward upper surface normals',()=>{
 const g=waterSheetGeometry(THREE,CASCADE_STAGES[0],CASCADE_STREAMS[0],40,16);
 const p=g.attributes.position,n=g.attributes.normal,idx=g.index.array,edges=new Map();
 for(let i=0;i<idx.length;i+=3)for(let j=0;j<3;j++){
  const a=idx[i+j],b=idx[i+(j+1)%3],k=a<b?a+':'+b:b+':'+a;edges.set(k,(edges.get(k)||0)+1);
 }
 assert.ok([...edges.values()].every(v=>v===2));
 assert.ok([...p.array,...n.array].every(Number.isFinite));
 assert.ok(n.getY(16+4)>.8);
 assert.ok(p.getY(16+4)-p.getY(16+12)>.015);
 g.dispose();
});

test('P5 ballistic spray is seeded and rewindable with bounded lifetime and height',()=>{
 const ctx={rng},a=spraySeeds(ctx,60),b=spraySeeds(ctx,60);assert.deepEqual(a,b);
 for(const seed of a){
  const stage=CASCADE_STAGES[seed.stageIndex];
  for(const t of [0,.13,1.4,7,1.4]){
   const q=impactParticle(seed,t,stage);assert.deepEqual(q,impactParticle(seed,t,stage));
   assert.ok(Object.values(q).every(Number.isFinite)&&q.alpha>=0&&q.alpha<=1&&q.y>=stage.bottom);
   assert.ok(q.y<=stage.bottom+seed.vy*seed.vy/(2*9.81)+.026);
  }
 }
 const c=cascadeFlow({THREE,rng,quality:'preview',mobile:true});
 const points=c.object.children.find(o=>o.isPoints);
 c.update(1.4);const p=Array.from(points.geometry.attributes.position.array);
 c.update(7);assert.notDeepEqual(Array.from(points.geometry.attributes.position.array),p);
 c.update(1.4);assert.deepEqual(Array.from(points.geometry.attributes.position.array),p);
 assert.equal(c.object.children.filter(o=>o.name.includes('volumetric stream')).length,10);
});


import {CASCADE_TRICKLES} from '../src/world/cascade-profile.js';
test('P5 minor spill channels are distinct, narrower and connected to both weir lips',()=>{
 const c=cascadeFlow({THREE,rng,quality:'preview',mobile:true});
 assert.equal(c.object.children.filter(o=>o.name.includes('minor spill channel')).length,8);
 for(const s of CASCADE_TRICKLES)for(const stage of CASCADE_STAGES){
  const a=flowSample(stage,0,s),b=flowSample(stage,.72,s);
  assert.ok(a.width<.65&&b.width<.7&&b.thickness<.09);
  assert.ok(Math.abs(s.offset)<13&&a.z===stage.sourceZ);
 }
});
