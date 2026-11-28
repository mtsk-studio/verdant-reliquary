// Resumable native 1080p60 candidate production. An immutable built-bundle digest
// prevents mixing segments from different art revisions. Only completed validated segments are reused.
import fs from 'node:fs';
import path from 'node:path';
import {spawn,spawnSync} from 'node:child_process';
import {bundleDigest,tree} from './lib/bundle-digest.mjs';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
process.chdir(ROOT);
const digest=()=>bundleDigest(ROOT);
const hash=digest();const fps=+(process.env.FILM_FPS||24),total=70*fps,segment=7*fps;
if(![24,60].includes(fps))throw new Error('Unsupported production FPS');
const approvalFile=path.join('out','preproduction-approval.json');
if(!fs.existsSync(approvalFile))throw new Error('Production blocked: reviewed artistic parity evidence is required before the full export.');
const approval=JSON.parse(fs.readFileSync(approvalFile,'utf8'));
const criteria=['architecture','vegetation','materials','water','lighting','macroDetail','composition','temporalSamples'];
if(approval.bundleSHA256!==hash||approval.reference!=='Leonxlnx/golden-temple@97fd9ec35ee5c0f02769addb4e35cb5e22f951dd'||approval.visualParity!==true||criteria.some(k=>approval.criteria?.[k]?.passed!==true||typeof approval.criteria[k].notes!=='string'||approval.criteria[k].notes.trim().length<40)||!Array.isArray(approval.reviewedEvidence)||approval.reviewedEvidence.length<10||approval.reviewedEvidence.some(p=>typeof p!=='string'||!fs.existsSync(p)))throw new Error('Production blocked: approval incomplete, stale, or missing reviewed evidence.');
if(process.platform!=='linux'||process.env.COLAB_GPU!=='1')throw new Error('Production is reserved for the selected Colab GPU runtime.');
const preflight=spawnSync(process.execPath,['tools/colab-preflight.mjs'],{stdio:'inherit'});if(preflight.status!==0)throw new Error('Colab hardware preflight failed');
const dir=path.join('out','production-'+hash.slice(0,12)+'-'+fps+'fps');
fs.mkdirSync(dir,{recursive:true});
const lock=path.join('out','.production.lock');
try{const fd=fs.openSync(lock,'wx');fs.writeFileSync(fd,String(process.pid));fs.closeSync(fd);}catch(e){throw new Error('Production lock already exists; inspect owning PID before restarting');}
const statusFile=path.join(dir,'status.json'),current=path.join('out','production-current.json');
let state={bundleSHA256:hash,dir,phase:'rendering',framesVerified:0,totalFrames:total,fps,activeSegment:null,activeFrames:0,started:new Date().toISOString(),pid:process.pid,technicalPass:false,visualApproval:false};
function status(patch={}){Object.assign(state,patch,{updated:new Date().toISOString()});for(const p of [statusFile,current]){fs.writeFileSync(p+'.tmp',JSON.stringify(state,null,2));fs.renameSync(p+'.tmp',p);}}
function inspect(f,frames){
 if(!fs.existsSync(f))return false;
 const p=spawnSync('ffprobe',['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=width,height,codec_name,r_frame_rate,nb_read_frames,pix_fmt','-of','json',f],{encoding:'utf8'});
 if(p.status!==0)return false;
 try{const v=JSON.parse(p.stdout).streams[0];return v.width===1920&&v.height===1080&&v.codec_name==='h264'&&v.r_frame_rate===fps+'/1'&&v.pix_fmt==='yuv420p'&&Number(v.nb_read_frames)===frames;}catch{return false;}
}
async function run(args,onLine){
 return new Promise((resolve,reject)=>{
  const c=spawn(process.execPath,args,{stdio:['ignore','pipe','pipe'],env:{...process.env,VITE_PORT:process.env.VITE_PORT||'5180'}});
  let buf='';c.stdout.on('data',d=>{process.stdout.write(d);buf+=d.toString();const lines=buf.split(/\r?\n/);buf=lines.pop();for(const line of lines)onLine?.(line);});c.stderr.on('data',d=>process.stderr.write(d));
  c.on('error',reject);c.on('close',code=>code===0?resolve():reject(new Error(args[0]+' exit '+code)));
 });
}
status();
try{
 const segments=[];
 for(let from=0;from<total;from+=segment){
  const to=Math.min(total,from+segment),f=path.join(dir,'seg-'+String(from).padStart(4,'0')+'-'+String(to).padStart(4,'0')+'.mp4');
  segments.push(f);if(digest()!==hash)throw new Error('Source bundle changed; refusing mixed-revision film');
  status({activeSegment:[from,to],activeFrames:0});
  if(!inspect(f,to-from)){
   if(fs.existsSync(f))fs.renameSync(f,f+'.invalid-'+Date.now());
   await run(['tools/render.mjs','--w','1920','--h','1080','--fps',String(fps),'--spp','8','--from',String(from),'--to',String(to),'--out',f,'--crf','14','--preset','medium','--extra','v8=1&q=final&probeSize=256&cool=60&restEvery='+segment+'&rest=10','--timeout','300'],line=>{
    const m=line.match(/\[render\] (\d+)\/(\d+) frames/);if(m)status({activeFrames:Number(m[1])});
   });
   if(!inspect(f,to-from))throw new Error('Segment validation failed '+f);
  }
  status({framesVerified:to,activeFrames:0});
 }
 if(digest()!==hash)throw new Error('Source bundle changed before assembly');
 const film=path.join(dir,'verdant-reliquary-candidate.mp4'),report=path.join(dir,'temporal-report.json');
 status({phase:'assembling',activeSegment:null});
 if(!inspect(film,total))await run(['tools/assemble.mjs',film,...segments]);
 status({phase:'validating',film,report});
 await run(['tools/verify-film.mjs',film,report,String(fps)]);
 const results=JSON.parse(fs.readFileSync(report,'utf8'));
 if(!results.technicalPass)throw new Error('Technical film verification failed');
 // Extract one real decoded frame per shot and a 30-image sheet for manual visual approval.
 const shots=path.join(dir,'decoded-review');fs.mkdirSync(shots,{recursive:true});
 for(let i=0;i<10;i++)for(let j=0;j<3;j++){
   const t=i*7+[.4,3.5,6.5][j],out=path.join(shots,'s'+String(i).padStart(2,'0')+'-'+j+'.jpg');
   const r=spawnSync('ffmpeg',['-v','error','-y','-ss',String(t),'-i',film,'-frames:v','1','-vf','scale=640:360','-q:v','3',out],{stdio:'inherit'});if(r.status!==0)throw new Error('Decoded review extraction failed');
 }
 const list=tree(shots).filter(x=>x.endsWith('.jpg')),out=path.join(dir,'decoded-contact-sheet.jpg');
 const args=['-v','error','-y',...list.flatMap(x=>['-i',x]),'-filter_complex',list.map((_,i)=>'['+i+':v]').join('')+'xstack=inputs='+list.length+':layout='+list.map((_,i)=>(i%3)*640+'_'+Math.floor(i/3)*360).join('|')+',scale=1440:-1','-q:v','3',out];
 const tile=spawnSync('ffmpeg',args,{stdio:'inherit'});if(tile.status!==0)throw new Error('Review sheet failed');
 status({phase:'awaiting_visual_approval',technicalPass:true,visualApproval:false,review:out,framesVerified:total});
 console.log('TECHNICAL CANDIDATE READY',film,'VISUAL APPROVAL REQUIRED');
}catch(e){status({phase:'failed',error:e.message});console.error(e);process.exitCode=1;}
finally{try{if(Number(fs.readFileSync(lock,'utf8'))===process.pid)fs.unlinkSync(lock);}catch{}}
