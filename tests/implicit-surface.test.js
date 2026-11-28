import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {implicitSurface} from '../src/core/implicit-surface.js';
import {guardianField,implicitGuardian} from '../src/world/guardian-field.js';
import {guardianHead} from '../src/world/guardian-sculpt.js';
function closed(g){
 const edges=new Map(),ix=g.index.array;
 for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){
  const a=ix[i+j],b=ix[i+(j+1)%3],k=Math.min(a,b)+':'+Math.max(a,b);edges.set(k,(edges.get(k)||0)+1);
 }
 return [...edges.values()].every(n=>n===2);
}
test('implicit sphere: closed mesh, accurate gradient normals, Newton projected radius',()=>{
 const g=implicitSurface(THREE,(x,y,z)=>Math.hypot(x,y,z)-1,[-1.2,-1.2,-1.2],[1.2,1.2,1.2],.08),p=g.attributes.position,n=g.attributes.normal;
 assert.ok(closed(g));
 for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i),w=new THREE.Vector3().fromBufferAttribute(n,i);assert.ok(Math.abs(v.length()-1)<.001);assert.ok(v.normalize().dot(w)>.999);}
});
test('guardian implicit face uses fewer triangles than old sphere, has finite normalized normals and AO',()=>{
 const g=implicitGuardian(THREE),p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color;
 assert.ok(g.index.count<guardianHead(THREE).index.count);assert.ok(closed(g));
 let min=1,max=0;for(let i=0;i<p.count;i++){
  const q=new THREE.Vector3().fromBufferAttribute(p,i),v=new THREE.Vector3().fromBufferAttribute(n,i);
  assert.ok(Math.abs(v.length()-1)<.001);assert.ok(Math.abs(guardianField(...q.toArray()))<.05);
  min=Math.min(min,c.getX(i));max=Math.max(max,c.getX(i));
 }
 assert.ok(min<.8&&max>.98);
});
test('surface extraction rejects clipped fields',()=>assert.throws(()=>implicitSurface(THREE,(x,y,z)=>Math.hypot(x,y,z)-1,[-.5,-.5,-.5],[.5,.5,.5],.1),/boundary/));
