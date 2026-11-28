import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as geom from '../src/core/geom.js';
import {rng} from '../src/core/rng.js';
import {L,heightAt} from '../src/layout.js';
import {SHOTS,SHOT_DUR,FILM_DURATION,evalShot} from '../src/shots.js';
import {jungleMaterials} from '../src/core/jungle-materials.js';
import * as mat from '../src/core/materials.js';
import {createHash} from 'node:crypto';
test('seed sequences reproducible and independent',()=>{const a=rng('verdant'),b=rng('verdant'),c=rng('other');const x=Array.from({length:1000},()=>a.next());assert.deepEqual(x,Array.from({length:1000},()=>b.next()));assert.notDeepEqual(x,Array.from({length:1000},()=>c.next()));});
test('site spans 1 km and water is below terrain datum',()=>{assert.equal(L.extent,1000);for(const p of L.pools)assert.ok(heightAt(p.x,p.z)<p.y);for(let x=-500;x<=500;x+=25)for(let z=-500;z<=500;z+=25)assert.ok(Number.isFinite(heightAt(x,z)));});
test('ten finite shots and valid optics at 60fps',()=>{assert.equal(SHOTS.length,10);assert.equal(FILM_DURATION,70);for(let i=0;i<10;i++)for(let f=0;f<=SHOT_DUR*60;f++){const c=evalShot(i,f/60);assert.ok([...c.pos.toArray(),...c.look.toArray(),c.focal,c.fstop,c.focusDist].every(Number.isFinite));assert.ok(c.focal>=18&&c.focal<=85);assert.ok(c.fstop>=1.4&&c.focusDist>c.near);assert.ok(c.pos.y>heightAt(c.pos.x,c.pos.z)+.05,SHOTS[i].name+' below terrain');}});
const names=['terrain','hydrology','sanctuary','ruins','reliquary','vegetation','roots','artifacts','wildlife','effects'];
async function buildAll(){
 const M=jungleMaterials(),ctx={THREE,geom,mat,M,L,rng,quality:'preview',modules:{}},hash=createHash('sha256');
 let triangles=0;
 for(const name of names){
  const {build}=await import('../src/world/'+name+'.js'),r=await build(ctx);ctx.modules[name]=r;
  assert.ok(r.object?.isObject3D,name);r.update?.(3.5,ctx);
  let moduleTris=0;
  r.object.traverse(o=>{
   if(!o.isMesh)return;
   const g=o.geometry,a=g.attributes.position;assert.ok(a.count>0);
   assert.ok(Number.isFinite(a.getX(0)));
   moduleTris+=(g.index?g.index.count:a.count)/3*(o.isInstancedMesh?o.count:1);
   for(const attr of Object.values(g.attributes))hash.update(Buffer.from(attr.array.buffer,attr.array.byteOffset,attr.array.byteLength));
   if(g.index)hash.update(Buffer.from(g.index.array.buffer,g.index.array.byteOffset,g.index.array.byteLength));
   if(o.isInstancedMesh){const a=o.instanceMatrix.array;hash.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));}
   hash.update(JSON.stringify(o.position.toArray()));
  });
  if(name!=='effects')assert.ok(moduleTris>0,name+' empty');triangles+=moduleTris;
 }
 return {digest:hash.digest('hex'),triangles};
}
test('all ten modules integrate and reproduce geometry from fixed seeds',async()=>{const a=await buildAll(),b=await buildAll();assert.deepEqual(a,b);assert.ok(a.triangles>1000000);console.log('deterministic geometry',a);});
