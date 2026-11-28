import {mkdir,writeFile} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {captureConfig,captureOptions,withBrowser,pngFile} from './lib/capture.mjs';
import {options,value,integer,number,output,execute} from './lib/cli.mjs';
import {command,ffmpegPath} from './lib/bin.mjs';
import {SHOT_SECONDS,shots} from '../src/shots.js';

await execute(async args=>{
  const arg=options(args,{...captureOptions,times:value,columns:value,out:value});
  const config=captureConfig(arg,{width:432,height:243,spp:2,quality:'final'});
  const times=(arg.times||'0,6.5').split(',').map(t=>number(t,'time',0,SHOT_SECONDS));
  const count=times.length*shots.length;
  if(count>100) throw new Error('Use at most ten times per shot');
  const columns=integer(arg.columns,'columns',1,10,times.length===1?2:times.length);
  const destination=await output(arg.out||'out/verdant-contact-sheet.png');
  if(!/\.png$/i.test(destination)) throw new Error('Contact sheet output must end in .png');
  const stills=destination.replace(/\.png$/i,'')+'-stills';
  await mkdir(stills,{recursive:true});
  const rows=Math.ceil(count/columns);
  const index=[];
  await withBrowser(config,async context=>{
    console.log(context.device.renderer);
    for(const [i,shot] of shots.entries()) for(const t of times) {
      const file=join(stills,'view_'+String(index.length).padStart(3,'0')+'.png');
      const report=await pngFile(context.page,'renderShot',[i,t,config.spp,config.shutter],file);
      index.push({shot:i+1,title:shot.title,time:t,path:report.path,milliseconds:report.milliseconds,device:context.device});
      console.log(shot.title+' · '+t+' s ('+report.milliseconds+' ms)');
    }
  });
  await command(await ffmpegPath(),['-hide_banner','-loglevel','error','-y','-framerate','1','-start_number','0',
    '-i',join(stills,'view_%03d.png'),'-vf','tile='+columns+'x'+rows+':nb_frames='+count+':padding=6:margin=6:color=0x111b16',
    '-frames:v','1','-threads','1','-update','1',destination]);
  await writeFile(join(dirname(destination),destination.split(/[\\/]/).at(-1)+'.json'),JSON.stringify(index,null,2)+'\n');
  console.log(destination);
});
