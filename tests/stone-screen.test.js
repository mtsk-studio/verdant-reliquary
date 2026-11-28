import test from 'node:test';import assert from 'node:assert/strict';
import {combCourseSegments} from '../src/world/stone-screen.js';
test('cut-stone screen courses preserve circle and corbel apertures',()=>{
 const steps=[[0,15,10]],holes=[{type:'circle',x:0,y:3,h:4},{type:'arch',x:6,y:2,w:2,h:2}];
 for(const [l,r] of combCourseSegments(4.8,5.1,steps,holes))assert.ok(r<=-2||l>=2);
 for(const [l,r] of combCourseSegments(2.2,2.6,steps,holes))assert.ok(r<=5||l>=7);
});