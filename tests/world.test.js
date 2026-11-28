import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {buildWorld,moduleNames,worldStats} from '../src/core/world.js';
import {heightField} from '../src/layout.js';
import {samplePattern} from '../src/core/sampling.js';
import {random} from '../src/core/rng.js';
import {cameraClearance,frameLocation,shotAt,shots,FILM_FRAMES,SHOT_FRAMES} from '../src/shots.js';

const scene=await buildWorld({quality:'draft'});

function fingerprint(build) {
  const hash=createHash('sha256');
  build.world.traverse(object=>{
    if(object.isMesh || object.isPoints) {
      const a=(object.instanceMatrix||object.geometry.attributes.position).array;
      hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));
    }
  });
  return hash.digest('hex');
}

test('seed streams, height, and scene buffers are repeatable',async()=>{
  assert.deepEqual(Array.from({length:16},random('valley').next),Array.from({length:16},random('valley').next));
  const one=heightField('first'),two=heightField('second');
  assert.notEqual(one(-30,23),two(-30,23));
  const same=await buildWorld({quality:'draft'});
  const other=await buildWorld({quality:'draft',seed:'alternate-valley'});
  assert.equal(fingerprint(scene),fingerprint(same));
  assert.notEqual(fingerprint(scene),fingerprint(other));
});

test('all modules build independently and resolve shared anchors after integration',async()=>{
  assert.equal(moduleNames.length,10);
  assert.deepEqual(Object.keys(scene.modules),moduleNames);
  assert.equal(scene.world.children.length,10);
  const stats=worldStats(scene);
  for(const name of moduleNames){
    assert.ok(stats[name].drawables>0,name);
    const result=await buildWorld({quality:'draft',names:[name]});
    assert.equal(result.world.children.length,1);
    assert.equal(typeof scene.modules[name].finalize,'function');
    assert.equal(typeof scene.modules[name].update,'function');
  }
  assert.equal(scene.anchors.passageVines.length,22);
  assert.ok(scene.anchors.rootMasonry.length>0);
  assert.ok(stats.vegetation.instances>300);
  const interior=scene.modules.reliquary.object;
  assert.equal(interior.visible,false);
  scene.update(41,true);
  assert.equal(interior.visible,true);
  scene.update(42,false);
  assert.equal(interior.visible,false);
  await assert.rejects(buildWorld({names:['missing']}),/Unknown world module/);
});

test('timeline has ten seven-second cuts and finite lenses through every frame',()=>{
  assert.equal(shots.length,10);
  assert.equal(FILM_FRAMES,4200);
  for(let index=0;index<shots.length;index++){
    assert.deepEqual(frameLocation(index*SHOT_FRAMES),{index,seconds:0});
    assert.equal(frameLocation((index+1)*SHOT_FRAMES-1).index,index);
    assert.deepEqual(shotAt(index,0).position.toArray(),shots[index].keys[0][0]);
    assert.deepEqual(shotAt(index,7).position.toArray(),shots[index].keys.at(-1)[0]);
    for(let j=0;j<SHOT_FRAMES;j++){
      const sample=shotAt(index,j/60);
      assert.ok(sample.focus>0&&sample.focal>0&&sample.fstop>=1);
      assert.ok(sample.position.distanceTo(sample.look)>.1);
      const clearance=cameraClearance(sample,scene);
      assert.deepEqual(clearance.hits,[]);
      assert.ok(clearance.groundClearance>=.12);
    }
  }
  assert.throws(()=>frameLocation(FILM_FRAMES),RangeError);
  assert.throws(()=>frameLocation(-1),RangeError);
  assert.throws(()=>frameLocation(.5),RangeError);
  assert.equal(shotAt(6,0).underground,true);
  assert.equal(shotAt(7,0).underwater,true);
  assert.equal(shotAt(7,7).underwater,false);
});

test('the fixed filter and shutter ranks are normalized at all valid sample counts',()=>{
  for(let count=1;count<=32;count++){
    const taps=samplePattern(count);
    assert.deepEqual(taps,samplePattern(count));
    assert.equal(new Set(taps.map(tap=>tap.shutter)).size,count);
    assert.ok(Math.abs(taps.reduce((a,b)=>a+b.weight,0)-1)<1e-12);
    assert.ok(Math.abs(taps.reduce((a,b)=>a+b.shutter,0))<1e-12);
  }
});
