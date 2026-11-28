import {writeFile,unlink,rename} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {parseArgs} from 'node:util';
import {execute,output,value,isFile} from './lib/cli.mjs';
import {command,ffmpegPath} from './lib/bin.mjs';

await execute(async args=>{
  const {values:arg,positionals}=parseArgs({args,allowPositionals:true,strict:true,options:{out:value}});
  if(positionals.length<2) throw new Error('Supply at least two MP4 segments in playback order');
  const target=await output(arg.out||'out/verdant-reliquary-spliced.mp4');
  if(!/\.mp4$/i.test(target))throw new Error('Output must end with .mp4');
  const probe=await ffmpegPath('ffprobe');
  let format;
  for(const input of positionals){
    if(!await isFile(input)) throw new Error('Missing segment '+input);
    if(target===resolve(input)) throw new Error('Output must differ from each input segment');
    if(/[\r\n]/.test(input)) throw new Error('Input paths must be on one line');
    const raw=await command(probe,['-v','error','-show_entries',
      'stream=codec_type,codec_name,width,height,pix_fmt,avg_frame_rate,time_base,color_space,color_transfer,color_primaries',
      '-of','json',input],{capture:true});
    const {streams}=JSON.parse(raw);
    if(streams.length!==1||streams[0].codec_name!=='h264') throw new Error('Expected a single H.264 video stream in '+input);
    const signature=JSON.stringify(streams);
    if(format&&signature!==format) throw new Error('Segment video settings differ for '+input);
    format=signature;
  }
  const id=randomUUID();
  const list=join(dirname(target),'.segments-'+id+'.txt'),temp=join(dirname(target),'.segments-'+id+'.mp4');
  const line=input=> "file '" + resolve(input).replaceAll('\\','/').replaceAll("'","'\\''") + "'";
  await writeFile(list,positionals.map(line).join('\n')+'\n');
  try {
    await command(await ffmpegPath(),['-v','error','-y','-f','concat','-safe','0','-i',list,'-c','copy','-movflags','+faststart',temp]);
    await rename(temp,target);
  } finally {
    await unlink(list).catch(()=>{});
    await unlink(temp).catch(()=>{});
  }
  console.log(target);
});
