import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {terrainAxis,terrainGeometry,landscapeHeight} from '../src/world/terrain.js';
import {heightAt} from '../src/layout.js';
test('continuous adaptive terrain has no stacked surfaces or duplicate coordinates',()=>{
 const a=terrainAxis(false,true);assert.equal(a[0],-2400);assert.equal(a.at(-1),2400);
 for(let i=1;i<a.length;i++)assert.ok(a[i]>a[i-1]);
 for(const x of [-500,-110,0,110,500])for(const z of [-500,-25,0,25,500])assert.equal(landscapeHeight(x,z),heightAt(x,z));
 const g=terrainGeometry(THREE,true,false),b=terrainAxis(true,false);
 assert.equal(g.attributes.position.count,b.length**2);
 assert.equal(g.index.count,6*(b.length-1)**2);
 assert.ok(g.attributes.normal.getY(Math.floor(b.length**2/2))>.8);
 assert.ok(Math.abs(landscapeHeight(500.01,-200)-landscapeHeight(500,-200))<.1);
 g.dispose();
});