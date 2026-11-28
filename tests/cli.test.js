import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {frameRange} from '../tools/lib/frames.mjs';

const run = (file,...args)=>spawnSync(process.execPath,['tools/'+file+'.mjs',...args],{encoding:'utf8'});
test('frame ranges are half-open and shot numbers are one-based',()=>{
  assert.deepEqual(frameRange({shot:'6'}),{start:2100,end:2520});
  assert.deepEqual(frameRange({start:'4199',end:'4200'}),{start:4199,end:4200});
  assert.throws(()=>frameRange({start:'3',end:'3'}));
  assert.throws(()=>frameRange({start:'3',shot:'1'}));
});
test('offline commands return nonzero on bad input',()=>{
  for(const [file,args,message] of [
    ['snap',['--shot','11'],/shot must be an integer/],
    ['render',['--start','4200'],/start must be an integer/],
    ['encode',['--dir','out/nonexistent-test-input','--start','0','--end','1'],/Missing or invalid input frame/],
    ['camcheck',['--quality','none'],/Unknown quality/],
    ['stats',['--modules','none'],/Unknown world module/],
    ['sheet',['--times','8'],/time must be/],
    ['splice',[],/at least two/],
    ['flickercheck',[],/--input is required/]
  ]){
    const result=run(file,...args);
    assert.equal(result.status,1,result.stderr);
    assert.match(result.stderr,message);
  }
});
