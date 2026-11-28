import * as THREE from 'three';
import * as geom from '../src/core/geom.js';
import * as mat from '../src/core/materials.js';
import {jungleMaterials} from '../src/core/jungle-materials.js';
import {L} from '../src/layout.js';
import {rng} from '../src/core/rng.js';
import {SHOTS,evalShot,SHOT_DUR} from '../src/shots.js';
const ctx={THREE,geom,mat,M:jungleMaterials(),L,rng,quality:'preview',modules:{}};
const blocks=[],im=new THREE.Matrix4(),world=new THREE.Matrix4();
for(const name of ['terrain','hydrology','sanctuary','ruins','reliquary','artifacts']){
 const r=await (await import('../src/world/'+name+'.js')).build(ctx);ctx.modules[name]=r;r.object.updateMatrixWorld(true);
 r.object.traverse(o=>{
 if(!o.isInstancedMesh||!o.userData.cameraSolid)return;
 for(let j=0;j<o.count;j++){o.getMatrixAt(j,im);world.multiplyMatrices(o.matrixWorld,im);blocks.push({name,inv:world.clone().invert(),bounds:new THREE.Box3(new THREE.Vector3(-.5,-.5,-.5),new THREE.Vector3(.5,.5,.5)).applyMatrix4(world)});}
 });
}
let failures=0;const p=new THREE.Vector3();
for(let s=0;s<SHOTS.length;s++){
 const hits=[];for(let f=0;f<=SHOT_DUR*60;f++){
 const t=f/60,c=evalShot(s,t);
 for(const b of blocks){if(!b.bounds.containsPoint(c.pos))continue;p.copy(c.pos).applyMatrix4(b.inv);if(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<.49){hits.push({t,name:b.name});break;}}
 }
 if(hits.length){failures++;console.log('FAIL',s,SHOTS[s].name,hits.length,'samples',hits[0],hits.at(-1));}else console.log('PASS',s,SHOTS[s].name);
}
console.log('Checked',blocks.length,'masonry boxes at 60Hz; failing shots:',failures);if(failures)process.exitCode=1;
