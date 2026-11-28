// Review metrics with explicit global start frame and actual stream rate.
// Pixel differences include legitimate motion; regional high-pass luma is
// complementary, not proof of absence of flicker.
import {spawn,spawnSync} from 'node:child_process';
const [file,first='0']=process.argv.slice(2);if(!file||!Number.isInteger(+first)||+first<0)throw Error('Usage: node tools/temporal-metrics.mjs clip.mp4 firstFilmFrame');
const probe=spawnSync('ffprobe',['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=nb_read_frames,r_frame_rate,width,height','-of','json',file],{encoding:'utf8'});if(probe.status!==0)throw Error(probe.stderr);
const meta=JSON.parse(probe.stdout).streams[0],fps=meta.r_frame_rate.split('/').map(Number).reduce((a,b)=>a/b);
const W=480,H=270,N=W*H,G=4,frames=[];let buf=Buffer.alloc(0),count=0,cuts=0,skipped=0;
const metrics=[],ff=spawn('ffmpeg',['-v','error','-i',file,'-vf',`scale=${W}:${H},format=gray`,'-f','rawvideo','-']);
const code=new Promise((res,rej)=>{ff.on('error',rej);ff.on('close',res)});
ff.stdout.on('data',chunk=>{
 buf=Buffer.concat([buf,chunk]);
 while(buf.length>=N){
  const a=buf.subarray(0,N);buf=buf.subarray(N);const cells=new Float64Array(G*G),sizes=new Uint32Array(G*G);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=Math.floor(y*G/H)*G+Math.floor(x*G/W);cells[k]+=a[y*W+x];sizes[k]++;}
  for(let k=0;k<cells.length;k++)cells[k]/=sizes[k];
  const frame=+first+count++;const shot=Math.floor(frame/(7*fps));if(frames.length&&shot!==frames.at(-1).shot)cuts++;
  frames.push({a,cells,shot,frame});
  if(frames.length!==3)continue;
  const [p,q,r]=frames;frames.shift();
  if(p.shot!==q.shot||q.shot!==r.shot){skipped++;continue;}
  let d1=0,d2=0,reg=0,maxReg=0;
  for(let k=0;k<N;k++){d1+=Math.abs(r.a[k]-q.a[k]);d2+=Math.abs(2*q.a[k]-p.a[k]-r.a[k]);}
  for(let k=0;k<cells.length;k++){const e=Math.abs(q.cells[k]-.5*(p.cells[k]+r.cells[k]));reg+=e;maxReg=Math.max(maxReg,e);}
  metrics.push({frame:q.frame,firstDiff:d1/N,secondDiff:d2/N,regionalHighPass:reg/cells.length,maxRegion:maxReg});
 }
});
if(await code!==0||buf.length||count!==+meta.nb_read_frames)throw Error('Decode/count failure');
const mean=k=>metrics.length?metrics.reduce((a,b)=>a+b[k],0)/metrics.length:null;
const max=k=>metrics.length?Math.max(...metrics.map(v=>v[k])):null;
console.log(JSON.stringify({file,meta,first:+first,cuts,cutAdjacentTripletsExcluded:skipped,measuredTriplets:metrics.length,meanFirstDiff:mean('firstDiff'),meanSecondDiff:mean('secondDiff'),meanRegionalHighPass:mean('regionalHighPass'),maxRegionalHighPass:max('regionalHighPass'),maxSingleRegion:max('maxRegion'),metrics},null,2));
