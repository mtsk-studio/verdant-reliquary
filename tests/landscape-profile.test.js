import test from 'node:test';
import assert from 'node:assert/strict';
import {heightAt} from '../src/layout.js';
import {valleyProfile,outerRelief,forestHabitat} from '../src/core/landscape-profile.js';
import {landscapeHeight} from '../src/world/terrain.js';
test('P4 valley has an open drainage corridor and flanking slopes',()=>{
 for(const z of [-220,-320,-420]){
  const c=valleyProfile(0,z).center;
  assert.ok(valleyProfile(c,z).height+14<valleyProfile(c+150,z).height);
  assert.ok(valleyProfile(c,z).height+14<valleyProfile(c-150,z).height);
  assert.ok(forestHabitat(c,z).density<forestHabitat(c+100,z).density);
 }
});
test('P4 distal terrain is layered, deterministic and continuously joined',()=>{
 let low=Infinity,high=-Infinity;
 for(let x=-2000;x<=2000;x+=80)for(let z=-2000;z<=-650;z+=80){
  const h=outerRelief(x,z);assert.ok(Number.isFinite(h));assert.equal(h,outerRelief(x,z));low=Math.min(low,h);high=Math.max(high,h);
 }
 assert.ok(high-low>130);
 for(let z=-480;z<=480;z+=40)assert.ok(Math.abs(landscapeHeight(500.01,z)-heightAt(500,z))<.2);
});
test('P4 terrain preserves protected temple and camera envelope',()=>{
 for(const [x,z] of [[0,0],[0,84],[17,4],[61,53],[-65,-31],[58,-51],[38,62]])assert.ok(Math.abs(heightAt(x,z))<2);
});

import {surfaceSampler} from '../src/world/distant-forest.js';
import {SHOTS,evalShot,SHOT_DUR} from '../src/shots.js';
test('P4 distant canopy anchors use the exact terrain triangle plane',()=>{
 const axis=[0,10],sample=surfaceSampler(axis,i=>[0,10,20,80][i]);
 assert.equal(sample(2,3),8);
 assert.equal(sample(8,8),54);
 assert.equal(sample(5,5),15);
 assert.equal(sample(0,0),0);
 assert.equal(sample(10,10),80);
});
test('P4 terrain remains beneath all ten camera paths except intentional submerged pool macro',()=>{
 for(let i=0;i<SHOTS.length;i++)for(let t=0;t<=SHOT_DUR;t+=.1){
  const p=evalShot(i,t).pos;
  assert.ok(p.y>heightAt(p.x,p.z)-.25,'shot '+i+' at '+t);
 }
});

import {approachTrail} from '../src/core/landscape-profile.js';
import {habitatClear} from '../src/world/habitat-vegetation.js';
test('P4 worn approach connects the gate to the forest and fades out naturally',()=>{
 assert.equal(approachTrail(0,80),0);
 const z=115,x=2.8*Math.sin((z-91)*.055)+.033*(z-91);
 assert.ok(approachTrail(x,z)>.95);
 assert.ok(approachTrail(x+7,z)<.01);
 assert.equal(approachTrail(x,160),0);
 assert.equal(habitatClear(x,z),false);
 assert.equal(habitatClear(x+7,z),true);
});

import {karstRelief} from '../src/core/landscape-profile.js';
test('P4 erosion scarps are continuous, finite and naturally clear of dense forest',()=>{
 assert.ok(karstRelief(-274,-288).height>20);
 assert.equal(karstRelief(0,0).height,0);
 let face=0,mask=0;
 for(let x=-330;x<-220;x+=2){const k=karstRelief(x,-288);assert.ok(Number.isFinite(k.height));assert.ok(k.rock>=0&&k.rock<=1);if(k.rock>face){face=k.rock;mask=forestHabitat(x,-288).density;}}
 assert.ok(face>.95);assert.ok(mask<.25);
});


test('P4 jointed escarpments have exposed ribs, incised clefts and continuous height',()=>{
 const samples=[];
 for(let i=0;i<=360;i++){
  const a=i*Math.PI/180,z=-288+27*Math.sin(a),x=-274+40*Math.cos(a)-.45*(z+288);
  const k=karstRelief(x,z);assert.deepEqual(k,karstRelief(x,z));
  assert.ok(Number.isFinite(k.height)&&k.rock>=0&&k.rock<=1&&k.talus>=0&&k.talus<=1);
  if(i)assert.ok(Math.abs(k.height-samples.at(-1).height)<3,'discontinuous terrain joint');
  samples.push(k);
 }
 assert.ok(Math.max(...samples.map(k=>k.height))-Math.min(...samples.map(k=>k.height))>12);
 assert.ok(samples.some(k=>k.rock>.95)&&samples.some(k=>k.rock<.45));
});


import {approachCenter,gradedApproach,approachClearance} from '../src/core/landscape-profile.js';
import {scrubProbability} from '../src/world/karst-scrub.js';
test('R85 walking trail is graded, blends laterally and excludes intersecting rocks',()=>{
 assert.equal(gradedApproach(0,95,7),7);
 assert.equal(gradedApproach(30,130,15),15);
 assert.equal(gradedApproach(0,180,20),20);
 for(let z=112;z<145;z+=1){let x=approachCenter(z);assert.ok(heightAt(x,z)<=1.6+.255*(z-100)+.001);assert.ok(Math.abs(heightAt(approachCenter(z+1),z+1)-heightAt(x,z))<.5);}
 assert.ok(approachClearance(approachCenter(125)+5,125,2));
 assert.ok(!approachClearance(approachCenter(125)+9,125,2));
 assert.ok(!approachClearance(0,75,3));
});
test('R85 karst scrub inhabits ledges and talus but not sheer rock or protected precinct',()=>{
 assert.equal(scrubProbability({rock:0,talus:0},.1),0);
 assert.ok(scrubProbability({rock:.4,talus:.4},.35)>.3);
 assert.ok(scrubProbability({rock:.4,talus:.4},2)<.2);
 assert.equal(scrubProbability({rock:1,talus:0},1),0);
});
