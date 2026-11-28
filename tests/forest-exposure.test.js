import test from 'node:test';
import assert from 'node:assert/strict';
import {computeCrownExposure} from '../src/world/forest-exposure.js';
const c=(x,y,z,tree)=>({x,y,z,radius:4,halfHeight:3,tree});
test('crown exposure follows upwind neighbour height and terrain, not random tint',()=>{
 const sun=[1,.12,0],base=c(0,8,0,'a');
 assert.equal(computeCrownExposure([base],sun,()=>0)[0],1);
 assert.ok(computeCrownExposure([base,c(9,15,0,'b')],sun,()=>0)[0]<.3);
 assert.equal(computeCrownExposure([base,c(-9,15,0,'b')],sun,()=>0)[0],1);
 assert.equal(computeCrownExposure([base,c(9,15,0,'a')],sun,()=>0)[0],1);
 assert.ok(computeCrownExposure([base],sun,()=>30)[0]<.3);
 assert.equal(computeCrownExposure([base,c(9,15,0,'b')],[-1,.12,0],()=>0)[0],1);
});
