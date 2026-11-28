import test from 'node:test';
import assert from 'node:assert/strict';
import * as env from '../src/core/env.js';
test('art lighting controls produce a single normalized sun and reject invalid input',()=>{
 assert.equal(typeof env.resolveLightingProfile,'function');
 const p=env.resolveLightingProfile(new URLSearchParams('sunElev=8.5&sunAz=5&sunPower=7.4&skyFill=.72'));
 assert.equal(p.elevation,8.5);assert.equal(p.azimuth,5);
 assert.equal(p.sunIntensity,7.4);assert.equal(p.envIntensity,.72);
 assert.ok(Math.abs(Math.hypot(...p.direction)-1)<1e-9);
 assert.ok(Math.abs(p.direction[1]-Math.sin(8.5*Math.PI/180))<1e-9);
 const d=env.resolveLightingProfile(new URLSearchParams('sunElev=NaN&sunAz=Infinity&sunPower=-1&skyFill='));
 assert.deepEqual(d,env.resolveLightingProfile(new URLSearchParams()));
});