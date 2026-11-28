import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as geom from '../src/core/geom.js';
import * as mat from '../src/core/materials.js';
import {jungleMaterials} from '../src/core/jungle-materials.js';
import {rng} from '../src/core/rng.js';
import {ceremonialChamber,CHAMBER_STAGE} from '../src/world/chamber-ceremonial.js';
import {evalShot} from '../src/shots.js';
test('R103 original chamber staging: supported props, bounded geometry and matched lights',()=>{
 const ctx={THREE,geom,mat,M:jungleMaterials(),rng,quality:'final'};
 const o=ceremonialChamber(ctx);o.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(o);assert.ok(bounds.min.y>=.24);assert.ok(bounds.max.y<=5.0);
 assert.ok(bounds.min.x>-8&&bounds.max.x<8&&bounds.min.z>-41&&bounds.max.z<-16);
 let lights=0,meshes=0;o.traverse(v=>{if(v.isPointLight){lights++;assert.ok(v.position.y>1&&v.position.y<3);}if(v.isMesh){meshes++;assert.ok(v.geometry.attributes.position.count>0);}});
 assert.equal(lights,4);assert.ok(meshes>=5);
 for(let i=0;i<=420;i++){const p=evalShot(6,i/60).pos;assert.ok(p.y<4.50);for(const [x,z] of CHAMBER_STAGE.stands)assert.ok(Math.hypot(x-p.x,z-p.z)>1.0);}
});
