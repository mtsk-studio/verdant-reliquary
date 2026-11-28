import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

const run=(tool,args)=>spawnSync(process.execPath,[`tools/${tool}.mjs`,...args],{cwd:process.cwd(),encoding:'utf8',timeout:15000});

test('offline render rejects frames outside the 4200-frame film with a nonzero status',()=>{
 const result=run('render',['--start','4200','--end','4201']);
 assert.notEqual(result.status,0,'Invalid frame range must fail');
 assert.match(result.stderr+result.stdout,/invalid|range|4200|start/i);
});

test('still renderer rejects invalid sampling before opening Chromium',()=>{
 const result=run('snap',['--spp','0']);
 assert.notEqual(result.status,0,'Zero-sample capture must fail');
 assert.match(result.stderr+result.stdout,/sample|spp|between|zero|0/i);
});
