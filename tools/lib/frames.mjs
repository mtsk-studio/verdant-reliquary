import {rename,stat,writeFile} from 'node:fs/promises';
import {join,dirname,extname,basename} from 'node:path';
import {randomUUID} from 'node:crypto';
import {FILM_FRAMES,FPS,SHOT_FRAMES,shots} from '../../src/shots.js';
import {integer,nameOfFrame,output} from './cli.mjs';
import {command,ffmpegPath} from './bin.mjs';

export function frameRange(arg) {
  if(arg.shot!==undefined&&(arg.start!==undefined||arg.end!==undefined)) throw new Error('Use --shot or --start/--end');
  if(arg.shot!==undefined){
    const first=(integer(arg.shot,'shot',1,shots.length)-1)*SHOT_FRAMES;
    return {start:first,end:first+SHOT_FRAMES};
  }
  const start=integer(arg.start,'start',0,FILM_FRAMES-1,0);
  return {start,end:integer(arg.end,'end',start+1,FILM_FRAMES,FILM_FRAMES)};
}

export async function atomic(path,bytes) {
  const temp=join(dirname(path),'.'+basename(path)+'.'+randomUUID()+'.part');
  await writeFile(temp,bytes);
  await rename(temp,path);
}
export const json = (path,data)=>atomic(path,JSON.stringify(data,null,2)+'\n');

export async function encode(dir,start,end,path,crf=18) {
  for(let frame=start;frame<end;frame++){
    const filename=join(dir,nameOfFrame(frame));
    const stats=await stat(filename).catch(()=>null);
    if(!stats?.isFile()||stats.size<100) throw new Error('Missing or invalid input frame '+filename);
  }
  const target=await output(path);
  if(extname(target).toLowerCase()!=='.mp4') throw new Error('Movie output must end in .mp4');
  const temp=target.slice(0,-4)+'.'+randomUUID()+'.partial.mp4';
  await command(await ffmpegPath(),['-hide_banner','-loglevel','error','-y','-framerate',String(FPS),
    '-start_number',String(start),'-i',join(dir,'frame_%05d.png'),'-frames:v',String(end-start),
    '-an','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-c:v','libx264','-crf',String(crf),'-preset','fast','-pix_fmt','yuv420p',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','iec61966-2-1','-color_range','tv',
    '-movflags','+faststart',temp]);
  await rename(temp,target);
  return target;
}
