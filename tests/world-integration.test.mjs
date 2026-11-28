import test from 'node:test';
import assert from 'node:assert/strict';
import {buildWorld, moduleNames, worldStats} from '../src/core/world.js';

test('all ten procedural modules build and integrate', async () => {
  const built = await buildWorld({seed:726114, quality:'preview'});
  assert.equal(Object.keys(built.modules).length,10);
  assert.deepEqual(Object.keys(built.modules), moduleNames);
  const stats=worldStats(built);
  assert.ok(Object.values(stats).every(s=>s.triangles>0),'all modules must contribute geometry');
  assert.ok(Object.values(stats).reduce((n,s)=>n+s.triangles,0)>1000);
  built.update(1.25); built.update(0.25);
});

test('seeded world generation has repeatable geometry statistics', async () => {
  const first=await buildWorld({seed:726114,quality:'preview'});
  const second=await buildWorld({seed:726114,quality:'preview'});
  assert.deepEqual(worldStats(first),worldStats(second));
});
