import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {karstRelief,intermediateRidge,forestHabitat} from '../src/core/landscape-profile.js';
import {terrainGeometry,terrainAxis,landscapeHeight} from '../src/world/terrain.js';
test('intervening ridge has a prominent crest, saddle and smooth margins',()=>{
 const a=intermediateRidge(-430,-690), b=intermediateRidge(-100,-690);
 assert.ok(a.height>55);assert.ok(a.height>b.height+20);
 assert.equal(intermediateRidge(0,0).height,0);
 for(let x=-850;x<=300;x+=5){const v=intermediateRidge(x,-690);assert.ok(v.height>=0&&v.open>=0&&v.open<=1);assert.ok(Math.abs(v.height-intermediateRidge(x+.1,-690).height)<2);}
 const ridgeSamples=Array.from({length:81},(_,i)=>{const x=-650+i*7;return {p:intermediateRidge(x,-690),f:forestHabitat(x,-690)};}); const covered=ridgeSamples.filter(v=>v.p.height>30); assert.ok(covered.some(v=>v.p.open>.7&&v.f.density<.45)); assert.ok(covered.some(v=>v.p.open<.3&&v.f.density>.65));
 assert.ok(landscapeHeight(-430,-690)>100);
});
test('terrain carries bounded geological and ridge-opening masks on actual mesh',()=>{
 const g=terrainGeometry(THREE,true,false),n=terrainAxis(true,false).length;
 for(const name of ['aKarst','aRidgeOpen']){
  const a=g.getAttribute(name);assert.equal(a.count,n*n);
  assert.ok(a.array.some(v=>v>.5));assert.ok(a.array.every(v=>v>=0&&v<=1));
 }
 g.dispose();
});
test('talus apron is distinct from bedrock and zero at the protected site',()=>{
 assert.equal(karstRelief(0,0).talus,0);
 let max=0,rock=0;
 for(let x=-350;x<-190;x+=1){const k=karstRelief(x,-288);max=Math.max(max,k.talus);if(k.talus>.7)rock=Math.max(rock,k.rock);}
 assert.ok(max>.75);assert.ok(rock<.7);
});


test('R84 separate eastern spur retains a low watershed saddle and smooth margins',()=>{
 const west=intermediateRidge(-430,-785),saddle=intermediateRidge(-100,-785),east=intermediateRidge(180,-785);
 assert.ok(west.height>saddle.height+30&&east.height>saddle.height+20);
 assert.equal(intermediateRidge(600,-785).height,0);
 assert.equal(intermediateRidge(180,-500).height,0);
 for(let x=-100;x<=600;x+=5){const a=intermediateRidge(x,-785),b=intermediateRidge(x+.1,-785);assert.ok(Math.abs(a.height-b.height)<1&&a.open>=0&&a.open<=1);}
});
