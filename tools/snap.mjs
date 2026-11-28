import {options,value,integer,number,execute} from './lib/cli.mjs';
import {captureOptions,captureConfig,withBrowser,pngFile} from './lib/capture.mjs';
import {FILM_FRAMES,SHOT_SECONDS,shots} from '../src/shots.js';

await execute(async args=>{
  const arg=options(args,{...captureOptions,shot:value,time:value,frame:value,out:value});
  if(arg.frame!==undefined&&(arg.shot!==undefined||arg.time!==undefined)) throw new Error('Use --frame or --shot and --time');
  const config=captureConfig(arg);
  const frame=arg.frame===undefined?null:integer(arg.frame,'frame',0,FILM_FRAMES-1);
  const index=integer(arg.shot,'shot',1,shots.length,6)-1;
  const time=number(arg.time,'time',0,SHOT_SECONDS,6.5);
  await withBrowser(config,async context=>{
    const method=frame===null?'renderShot':'renderFrame';
    const coordinates=frame===null?[index,time]:[frame];
    const report=await pngFile(context.page,method,[...coordinates,config.spp,config.shutter],arg.out||'out/verdant-reliquary.png');
    console.log(JSON.stringify({...report,device:context.device},null,2));
  });
});
