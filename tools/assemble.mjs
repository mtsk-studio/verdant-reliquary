import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const [out,...segments]=process.argv.slice(2);
if(!out||segments.length<2)throw new Error('Usage: node tools/assemble.mjs out/final.mp4 segment1.mp4 segment2.mp4 ...');
const probe=f=>{const r=spawnSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=codec_name,width,height,pix_fmt,r_frame_rate','-of','json',f],{encoding:'utf8'});if(r.status!==0)throw new Error('Cannot probe '+f);return JSON.stringify(JSON.parse(r.stdout).streams[0]);};
const sig=probe(segments[0]);for(const s of segments)if(probe(s)!==sig)throw new Error('Incompatible segment '+s);
fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});
const list=path.resolve(out+'.concat.txt'),tmp=out+'.partial.mp4';
try{fs.writeFileSync(list,segments.map(s=>"file '"+path.resolve(s).replaceAll('\\','/').replaceAll("'","'\\''")+"'").join('\n'));
const r=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',list,'-c','copy','-movflags','+faststart',tmp],{stdio:'inherit'});if(r.status!==0)throw new Error('FFmpeg failed');fs.renameSync(tmp,out);console.log('Assembled',out);}
finally{fs.rmSync(list,{force:true});fs.rmSync(tmp,{force:true});}
