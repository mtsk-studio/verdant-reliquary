import {mkdir,readFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {captureOptions,captureConfig,withBrowser,pngFile} from './lib/capture.mjs';
import {options,value,flag,integer,execute,nameOfFrame,isFile} from './lib/cli.mjs';
import {frameRange,encode,json} from './lib/frames.mjs';
import {FPS} from '../src/shots.js';

await execute(async args=>{
  const arg=options(args,{...captureOptions,start:value,end:value,shot:value,dir:value,movie:value,crf:value,resume:flag});
  const {start,end}=frameRange(arg);
  const config=captureConfig(arg,{width:1920,height:1080,spp:8});
  const dir=resolve(arg.dir||('out/frames/'+start+'-'+end));
  if(arg.movie&&(config.width%2||config.height%2)) throw new Error('MP4 capture dimensions must be even');
  const crf=integer(arg.crf,'crf',0,51,18);
  await mkdir(dir,{recursive:true});
  const manifest=join(dir,'manifest.json');
  const signature={start,end,fps:FPS,...config};
  let prior;
  if(await isFile(manifest)){
    if(!arg.resume) throw new Error('Frame directory has a manifest. Use --resume or choose a new --dir');
    prior=JSON.parse(await readFile(manifest,'utf8'));
  } else if(arg.resume) throw new Error('--resume requires an existing manifest');
  if(prior&&JSON.stringify(prior.settings)!==JSON.stringify(signature)) throw new Error('Resume settings differ from the saved manifest');
  const t0=performance.now();
  const frames={...prior?.frames};
  let device;
  if(Object.keys(frames).length<end-start||arg.resume) {
    await withBrowser(config,async context=>{
      device=context.device;
      if(prior&&prior.device.renderer!==device.renderer) throw new Error('Resume requires the same Chromium renderer');
      await json(manifest,{settings:signature,device,frames});
      for(let frame=start;frame<end;frame++){
        const path=join(dir,nameOfFrame(frame));
        if(frames[frame]&&await isFile(path)){
          const hash=createHash('sha256').update(await readFile(path)).digest('hex');
          if(hash===frames[frame].sha256) continue;
        }
        const {milliseconds,triangles,bytes}=await pngFile(context.page,'renderFrame',[frame,config.spp,config.shutter],path);
        const sha256=createHash('sha256').update(await readFile(path)).digest('hex');
        frames[frame]={milliseconds,triangles,bytes,sha256};
        await json(manifest,{settings:signature,device,frames});
        if(end-start<=32||frame===start||(frame-start+1)%30===0||frame===end-1) {
          console.log('Frame '+frame+' completed in '+milliseconds+' ms ('+(frame-start+1)+'/'+(end-start)+')');
        }
      }
    });
  }
  console.log('Rendered or verified '+(end-start)+' frames in '+((performance.now()-t0)/1000).toFixed(2)+' s — '+device.renderer);
  if(arg.movie) console.log(await encode(dir,start,end,arg.movie,crf));
});
