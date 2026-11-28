import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as geom from '../src/core/geom.js';
import {jungleMaterials} from '../src/core/jungle-materials.js';
import {rng} from '../src/core/rng.js';
import {L,heightAt} from '../src/layout.js';
import {build as roots} from '../src/world/roots.js';
import {STAIR,stairStep,processionalStair} from '../src/world/processional-stair.js';
import {evalShot} from '../src/shots.js';
const ctx=()=>({THREE,geom,M:jungleMaterials(),L,rng,quality:'final'});
test('V11 root vertices remain outside the retaining masonry envelope',async()=>{
 const c=ctx(),r=await roots(c);let vertices=0,inside=0;
 r.object.traverse(o=>{if(o.material!==c.M.root)return;
  const p=o.geometry.attributes.position;for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
   if(z>31.015&&z<52.985&&x>-39.810&&x<-38.190&&y>.015&&y<3.985)inside++;
   vertices++;
  }
 });
 assert.ok(vertices>1000);assert.equal(inside,0);
});
test('V11 stair surfaces retain all tread blocks and include substantial irregular losses',()=>{
 const c=ctx(),o=processionalStair(c),meshes=[];
 o.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&m.material===c.M.ashlar)meshes.push(m)});
 const h=STAIR.rise,d=STAIR.run+.041,template=new THREE.BoxGeometry(STAIR.width/8-.018,h-.008,d,24,8,12).toNonIndexed().attributes.position,probe=template.count;
 let blocks=0,severe=0;
 for(const m of meshes){
  const p=m.geometry.attributes.position;
  for(let start=0;start+probe<=p.count;start+=probe){
   const i=Math.floor(blocks/8),{y,z}=stairStep(i,L.sanctuary.z);
   let maxZ=-Infinity,lo=Infinity,hi=-Infinity,cut=0;
   for(let j=start;j<start+probe;j++){
    const yy=p.getY(j),zz=p.getZ(j);lo=Math.min(lo,yy);hi=Math.max(hi,yy);maxZ=Math.max(maxZ,zz);
    const j0=j-start;if(template.getY(j0)>h*.47&&template.getZ(j0)>d*.47&&z+template.getZ(j0)-zz>.20&&y-h/2+template.getY(j0)-yy>.12)cut++;
   }
   assert.ok(hi-lo>.34&&maxZ>z+.12,'solid bearing / intact nosing');
   if(cut>0)severe++;
   blocks++;
  }
 }
 assert.equal(blocks,STAIR.n*8);assert.ok(severe>10,'multiple substantial fracture surfaces');
});
test('V11 finale is a clear elevated crane with both pools within horizontal field',()=>{
 const c=evalShot(9,7),v=c.look.clone().sub(c.pos).normalize();
 assert.ok(c.pos.y<65&&c.pos.y>heightAt(c.pos.x,c.pos.z)+.1);
 const camera=new THREE.PerspectiveCamera(45,16/9,.06,6000);camera.position.copy(c.pos);camera.setFocalLength(c.focal);camera.lookAt(c.look);camera.updateMatrixWorld(true);
 for(const p of L.pools){const ndc=new THREE.Vector3(p.x,p.y,p.z).project(camera);assert.ok(Math.abs(ndc.x)<1&&Math.abs(ndc.y)<1,'pool not visible in finale');}
});
