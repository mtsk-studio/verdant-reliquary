import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {terraceProfile,ashlarWedge,weatheredBlock} from '../src/world/terrace-architecture.js';
test('terraces have tapered load-bearing courses and selective decoration',()=>{
 const a=Array.from({length:5},(_,i)=>terraceProfile(i));
 assert.deepEqual(a.map(p=>p.register),[false,false,true,false,true]);
 for(let i=1;i<a.length;i++){assert.ok(a[i].w<a[i-1].w);assert.ok(a[i].d<a[i-1].d);assert.ok(a[i].batter>0)}
 const g=ashlarWedge(THREE,1.5,.5,1.4,.20);g.computeBoundingBox();
 assert.ok(g.boundingBox.max.z>.0&&g.boundingBox.max.z<.03);
 assert.ok(g.boundingBox.min.z< -1.39);
 const p=g.attributes.position;let top=-Infinity,base=-Infinity;
 for(let i=0;i<p.count;i++){if(p.getY(i)>.48)top=Math.max(top,p.getZ(i));if(p.getY(i)<.02)base=Math.max(base,p.getZ(i));}
 assert.ok(base-top>.14);
 assert.throws(()=>terraceProfile(5),RangeError);g.dispose();
});
test('weathered ashlar bevels leave a positive mortar gap and retain deterministic vertex colours',()=>{
 const r={float:(a,b)=>(a+b)/2,chance:()=>false};
 const g=weatheredBlock(THREE,1.5,.5,1.4,.20,r);g.computeBoundingBox();
 assert.ok(g.boundingBox.max.x-g.boundingBox.min.x<1.49);
 assert.ok(g.boundingBox.max.y-g.boundingBox.min.y<.49);
 assert.equal(g.attributes.color.count,g.attributes.position.count);
 const h=weatheredBlock(THREE,1.5,.5,1.4,.20,r);
 assert.deepEqual(g.attributes.position.array,h.attributes.position.array);
 g.dispose();h.dispose();
});