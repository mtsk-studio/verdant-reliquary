import test from 'node:test';
import assert from 'node:assert/strict';
import {shots,shotAt,frameLocation,FILM_SECONDS,FILM_FRAMES,SHOT_FRAMES} from '../src/shots.js';

test('cinematic film has 10 valid 7-second shots and 4200 frames',()=>{
 assert.equal(shots.length,10);
 assert.equal(FILM_SECONDS,70);
 assert.equal(FILM_FRAMES,4200);
 assert.equal(SHOT_FRAMES,420);
 for(let i=0;i<10;i++){
  const shot=shots[i];
  assert.ok(shot.keys.length>=2);
  for(const s of [0,1,3.5,6.999,7]){
   const k=shotAt(i,s);
   for(const c of [k.position.x,k.position.y,k.position.z,k.look.x,k.look.y,k.look.z,k.focus,k.focal,k.fstop,k.exposure]) assert.ok(Number.isFinite(c),'Nonfinite camera parameter');
   assert.ok(k.fstop>0&&k.focal>0);
   assert.ok(k.position.distanceTo(k.look)>.001);
  }
  assert.equal(frameLocation(i*420).index,i);
 }
 assert.equal(frameLocation(4199).index,9);
 assert.throws(()=>frameLocation(4200),RangeError);
});
