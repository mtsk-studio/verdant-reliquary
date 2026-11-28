import fs from 'node:fs';
import {spawn,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const file=process.argv[2],report=process.argv[3],fps=+(process.argv[4]||60),total=70*fps,perShot=7*fps;
if(![24,30,60].includes(fps))throw new Error('Unsupported FPS');
if(!file||!report)throw new Error('Usage: verify-film.mjs input.mp4 report.json');
const probe=spawnSync('ffprobe',['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,avg_frame_rate,nb_read_frames,pix_fmt,duration','-of','json',file],{encoding:'utf8'});
if(probe.status!==0)throw new Error(probe.stderr);
const v=JSON.parse(probe.stdout).streams[0];
if(v.codec_name!=='h264'||v.width!==1920||v.height!==1080||v.r_frame_rate!==fps+'/1'||v.avg_frame_rate!==fps+'/1'||Number(v.nb_read_frames)!==total||Math.abs(Number(v.duration)-70)>.001||v.pix_fmt!=='yuv420p')throw new Error('Film metadata does not meet target '+JSON.stringify(v));
const W=320,H=180,N=W*H;
const ff=spawn('ffmpeg',['-v','error','-xerror','-i',file,'-map','0:v:0','-vf','scale=320:180:flags=area,format=gray','-f','rawvideo','-'],{stdio:['ignore','pipe','inherit']});
let rest=Buffer.alloc(0),count=0,last=null,prev=null,prevprev=null,dups=0,run=0,maxRun=0,unexpectedDark=[],high=[],shot=Array.from({length:10},()=>({count:0,sum:0,max:0})),digest=createHash('sha256');
const done=new Promise((res,rej)=>{ff.on('error',rej);ff.on('close',c=>c===0?res():rej(new Error('Decode failed '+c)));});
function frame(f){
 digest.update(f);const means=new Float64Array(16);let avg=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=f[y*W+x];avg+=v;means[Math.floor(y*4/H)*4+Math.floor(x*4/W)]+=v;}
 avg/=N;for(let i=0;i<16;i++)means[i]/=N/16;
 const fade=count<Math.ceil(.9*fps)||count>=total-Math.ceil(1.4*fps);
 if(!fade&&avg<8)unexpectedDark.push(count);
 if(last&&f.equals(last)&&!fade&&count%perShot!==0){dups++;run++;maxRun=Math.max(maxRun,run);}else run=0;
 if(prev&&prevprev){
   const at=count-1,within=at%perShot;
   if(within>2&&within<perShot-3&&at>Math.ceil(.9*fps)&&at<total-Math.ceil(1.4*fps)){let e=0;for(let i=0;i<16;i++)e+=Math.abs(prev[i]-(prevprev[i]+means[i])*.5);e/=16;
    high.push({frame:at,value:e});const s=shot[Math.floor(at/perShot)];s.count++;s.sum+=e;s.max=Math.max(s.max,e);
   }
 }
 prevprev=prev;prev=means;last=Buffer.from(f);count++;
}
for await(const chunk of ff.stdout){rest=Buffer.concat([rest,chunk]);while(rest.length>=N){frame(rest.subarray(0,N));rest=rest.subarray(N);}}
await done;
if(count!==total||rest.length)throw new Error('Decoded frame count/size mismatch '+count);
const sorted=high.map(x=>x.value).sort((a,b)=>a-b),pct=q=>sorted[Math.min(sorted.length-1,Math.floor(q*sorted.length))];
const worst=high.sort((a,b)=>b.value-a.value).slice(0,20);
const quality={technicalPass:unexpectedDark.length===0&&maxRun<3,visualApproval:false,metadata:v,decodedFrames:count,decodedLumaSHA256:digest.digest('hex'),unexpectedDarkFrames:unexpectedDark,adjacentIdenticalFrames:dups,maxConsecutiveDuplicateTransitions:maxRun,temporal:{mean:sorted.reduce((a,b)=>a+b,0)/sorted.length,p95:pct(.95),p99:pct(.99),worst,byShot:shot.map((s,i)=>({shot:i+1,frames:s.count,mean:s.sum/Math.max(1,s.count),max:s.max}))},notes:'Full decode and luma stability diagnostics. Natural motion is not necessarily flicker. Manual inspection of flagged frames, composition, realism and continuity is still required.'};
fs.writeFileSync(report,JSON.stringify(quality,null,2));
console.log(JSON.stringify(quality,null,2));
if(!quality.technicalPass)process.exitCode=1;
