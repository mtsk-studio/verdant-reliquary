import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as geom from '../src/core/geom.js';
import {stoneSample,buildStoneTile,stoneTile} from '../src/core/stone-texture.js';
import {encodeStoneFaceUV} from '../src/core/stone-face-uv.js';
import {stoneMaterial,STONE_PROFILES} from '../src/core/stone-surface.js';
import {Masonry} from '../src/world/masonry.js';
import {rng} from '../src/core/rng.js';
test('stone microstructure is deterministic, periodic, bounded and contains actual cavities',()=>{
 const a=buildStoneTile(128,1931),b=buildStoneTile(128,1931);
 assert.deepEqual(a,b);assert.notDeepEqual(a,buildStoneTile(128,1932));
 for(const [x,y] of [[.037,.68],[-.08,.23],[.987,.001],[.12,.13]])for(let c=0;c<4;c++){
  assert.ok(Math.abs(stoneSample(x,y)[c]-stoneSample(x+1,y-1)[c])<1e-8);
  assert.ok(stoneSample(x,y)[c]>=0&&stoneSample(x,y)[c]<=1);
 }
 const stats=[0,0,0,0];let max=0,cracks=0;
 for(let i=0;i<a.length;i+=4){for(let j=0;j<4;j++)stats[j]+=a[i+j];max=Math.max(max,a[i+1]);if(a[i+3]>60)cracks++;}
 assert.ok(max>130);assert.ok(cracks>10&&cracks<a.length*.05);assert.ok(stats[0]>stats[1]);
 assert.equal(stoneTile().value.colorSpace,THREE.NoColorSpace);
 assert.equal(stoneTile().value.wrapS,THREE.RepeatWrapping);
 assert.ok(stoneTile().value.generateMipmaps);
});
test('stone face encoding survives nested and rotated builders with no new vertex attributes',()=>{
 const g=new THREE.BoxGeometry(2,.5,1).toNonIndexed();encodeStoneFaceUV(g,17);
 const uv=g.attributes.uv;assert.equal(uv.count,g.attributes.position.count);
 for(let i=0;i<uv.count;i++){assert.ok(uv.getX(i)>=36&&uv.getX(i)<37);assert.ok(uv.getY(i)>=0&&uv.getY(i)<=1);}
 const mat=stoneMaterial('ashlar'),a=new geom.Builder(),b=new geom.Builder();
 a.box(mat,2,.5,1,[2,3,4],[0,0,0],.025);b.addBuilder(a,geom.mat4([1,0,0],[0,.6,0]));
 const m=b.build().children[0],u=m.geometry.attributes.uv;
 assert.ok(u.array.some((v,i)=>i%2===0&&v>=2));const plain=new geom.Builder();plain.box(mat,2,.5,1,[0,0,0]);assert.ok(plain.build().children[0].geometry.attributes.uv.getX(0)>=2);assert.deepEqual(Object.keys(m.geometry.attributes).sort(),['normal','position','uv']);
 const ctx={THREE,geom,rng,M:{ashlar:mat}},ms=new Masonry(ctx,'test unit');ms.stone(mat,1,2,3,2,.5,1,0,0);
 const inst=ms.finish().children[0];assert.ok(inst.geometry.attributes.uv.array.some((v,i)=>i%2===0&&v>=2));
});
test('stone profiles use dielectric materials, wet/dry and pigment-specific parameters',()=>{
 for(const key of Object.keys(STONE_PROFILES)){const m=stoneMaterial(key);assert.equal(m.metalness,0);assert.equal(m.userData.stoneSurface,true);assert.ok(m.userData.patch.fragColor.includes('waterline'));assert.ok(m.userData.patch.fragColor.includes('runoff'));assert.ok(m.userData.patch.fragNormal.includes('sHeight'));}
 assert.ok(STONE_PROFILES.wet.wet>STONE_PROFILES.ashlar.wet);assert.ok(STONE_PROFILES.wet.rough<STONE_PROFILES.ashlar.rough);assert.ok(STONE_PROFILES.limestone.porosity>STONE_PROFILES.basalt.porosity);assert.ok(STONE_PROFILES.plaster.pigment>STONE_PROFILES.ashlar.pigment);
});
test('shared stone program has independent physical parameters and rare joint repair controls',()=>{
 const a=stoneMaterial('ashlar'),b=stoneMaterial('wet'),c=stoneMaterial('plaster');
 assert.equal(a.customProgramCacheKey(),b.customProgramCacheKey());
 assert.equal(b.customProgramCacheKey(),c.customProgramCacheKey());
 assert.notEqual(a.userData.patch.uniforms.uStoneB,b.userData.patch.uniforms.uStoneB);
 assert.ok(b.userData.patch.uniforms.uStoneB.value.x>a.userData.patch.uniforms.uStoneB.value.x);
 assert.ok(c.userData.patch.uniforms.uStoneA.value.w>a.userData.patch.uniforms.uStoneA.value.w);
 assert.ok(a.userData.patch.fragColor.includes('repairSeed'));
 assert.ok(a.userData.patch.fragColor.includes('walkWear'));
});