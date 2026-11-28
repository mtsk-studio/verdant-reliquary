import {resolve} from 'node:path';
import {options,value,integer,execute} from './lib/cli.mjs';
import {frameRange,encode} from './lib/frames.mjs';

await execute(async args=>{
  const arg=options(args,{start:value,end:value,shot:value,dir:value,out:value,crf:value});
  if(!arg.dir) throw new Error('--dir is required');
  const {start,end}=frameRange(arg);
  console.log(await encode(resolve(arg.dir),start,end,arg.out||'out/verdant-reliquary.mp4',integer(arg.crf,'crf',0,51,18)));
});
