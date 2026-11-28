import test from 'node:test';
import assert from 'node:assert/strict';
import {rng} from '../src/core/rng.js';
import * as trees from '../src/world/vegetation.js';

test('middle distance species have connected tapering branch networks and crowns',()=>{
 assert.equal(typeof trees.midTreeSkeleton,'function','mid-distance trees need a connected structural skeleton');
 const shapes=[];
 for(let species=0;species<3;species++){
  const opts={x:12,y:3,z:45,h:23,radius:.82,species};
  const tree=trees.midTreeSkeleton(rng('shape'),opts);
  assert.deepEqual(tree,trees.midTreeSkeleton(rng('shape'),opts));
  assert.deepEqual(tree.nodes[0],[12,3,45]);
  const connected=new Set([0]);
  for(const s of tree.segments){
   assert.ok(connected.has(s.from),'disconnected branch');
   assert.ok(s.r0>s.r1&&s.r1>0,'segment must taper');
   const a=tree.nodes[s.from],b=tree.nodes[s.to];
   assert.ok(Math.hypot(...a.map((v,i)=>v-b[i]))>.05,'degenerate segment');
   connected.add(s.to);
  }
  assert.ok(tree.crowns.length>=5);
  for(const c of tree.crowns){
   assert.ok(connected.has(c.node));
   assert.ok(c.scale.every(v=>v>0&&Number.isFinite(v)));
  }
  shapes.push(tree.crowns.map(c=>c.scale));
 }
 assert.notDeepEqual(shapes[0],shapes[1]);
 assert.notDeepEqual(shapes[1],shapes[2]);
});