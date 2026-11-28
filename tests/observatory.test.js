import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as geom from '../src/core/geom.js';
import * as mat from '../src/core/materials.js';
import {jungleMaterials} from '../src/core/jungle-materials.js';
import {rng} from '../src/core/rng.js';
import {L} from '../src/layout.js';
import {satelliteTemples} from '../src/world/satellite-temples.js';
test('western astronomical chamber has an open observation aperture and solid diagonal wall',()=>{
 const ctx={THREE,geom,mat,M:jungleMaterials(),L,rng,quality:'preview'};
 const o=satelliteTemples(ctx),tower=o.getObjectByName('West astronomical drum');
 assert.ok(tower,'West observatory needs its own articulated drum');
 o.updateMatrixWorld(true);
 const {x,z}=L.observatories.find(o=>o.id==='west'),y=26.2;
 const check=a=>{
  const d=new THREE.Vector3(Math.cos(a),0,Math.sin(a));
  const ray=new THREE.Raycaster(new THREE.Vector3(x,y,z).addScaledVector(d,14),d.clone().negate(),0,13.8);
  return ray.intersectObject(tower,true);
 };
 assert.equal(check(Math.PI/2).length,0,'South astronomical opening must be an actual void');
 assert.ok(check(Math.PI/4).length>0,'Diagonal wall must remain solid');
 const bounds=new THREE.Box3().setFromObject(tower);
 assert.ok(bounds.max.y>32&&bounds.max.y<43);
});