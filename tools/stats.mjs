import {writeFile} from 'node:fs/promises';
import {buildWorld,worldStats} from '../src/core/world.js';
import {shotAt,shots} from '../src/shots.js';
import {captureConfig,captureOptions,withBrowser} from './lib/capture.mjs';
import {execute,flag,integer,value,options,output} from './lib/cli.mjs';

await execute(async args=>{
  const arg=options(args,{...captureOptions,gpu:flag,shot:value,out:value});
  const config=captureConfig(arg,{width:960,height:540,spp:1,quality:'preview'});
  const t0=performance.now();
  const world=await buildWorld({quality:config.quality,seed:config.seed,names:arg.modules?.split(',').filter(Boolean)});
  const buildMilliseconds=Number((performance.now()-t0).toFixed(2));
  const modules=worldStats(world);
  const result={quality:config.quality,seed:world.seed,buildMilliseconds,modules};
  if(arg.gpu){
    const index=integer(arg.shot,'shot',1,shots.length,6)-1;
    result.gpu=await withBrowser(config,async ({page,device})=>{
      const timings=[];
      let report;
      for(let i=0;i<7;i++){
        const t=performance.now();
        const value=await page.evaluate(([shot,spp,shutter])=>window.verdant.renderShot(shot,6.3,spp,shutter),[index,config.spp,config.shutter]);
        if(i>0)timings.push(performance.now()-t);
        report=value.stats;
      }
      timings.sort((a,b)=>a-b);
      const [min,,,,,max]=timings;
      const median=(timings[2]+timings[3])/2;
      return {device,shot:shotAt(index,6.3).index+1,spp:config.spp,minimumMs:min,medianMs:median,maximumMs:max,
        includes:'GPU rendering, PNG compression, canvas readback and Puppeteer transport',report};
    });
  }
  const dest=await output(arg.out||'out/stats.json');
  await writeFile(dest,JSON.stringify(result,null,2)+'\n');
  console.table(modules);
  if(result.gpu)console.log(result.gpu);
  console.log(dest);
});
