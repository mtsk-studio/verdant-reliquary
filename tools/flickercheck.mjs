import {writeFile} from 'node:fs/promises';
import {execute,flag,integer,number,options,output,value} from './lib/cli.mjs';
import {ffmpegPath,command} from './lib/bin.mjs';
import {SHOT_FRAMES} from '../src/shots.js';

const width=96,height=54,pixels=width*height;
const cellWidth=12,cellHeight=9,columns=width/cellWidth,rows=height/cellHeight;

function grid(bytes,frame) {
  const offset=frame*pixels;
  const average=new Float64Array(columns*rows);
  const edges=new Float64Array(average.length);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=offset+y*width+x;
    const value=bytes[i];
    const cell=Math.floor(y/cellHeight)*columns+Math.floor(x/cellWidth);
    const dx=x>0?Math.abs(value-bytes[i-1]):0;
    const dy=y>0?Math.abs(value-bytes[i-width]):0;
    average[cell]+=value/(255*cellWidth*cellHeight);
    edges[cell]+=(dx+dy)/(510*cellWidth*cellHeight);
  }
  return {average,edges};
}

function residual(a,b,c) {
  let sum=0;
  for(let i=0;i<b.length;i++) sum+=Math.abs(b[i]-(a[i]+c[i])*.5);
  return sum/b.length;
}

await execute(async args=>{
  const arg=options(args,{input:value,out:value,'first-frame':value,threshold:value,'edge-threshold':value,strict:flag});
  if(!arg.input) throw new Error('--input is required');
  const first=integer(arg['first-frame'],'first-frame',0,4199,0);
  const limit=number(arg.threshold,'threshold',0,1,.022);
  const edgeLimit=number(arg['edge-threshold'],'edge-threshold',0,1,.015);
  const data=await command(await ffmpegPath(),['-v','error','-i',arg.input,'-an','-vf',
    'scale='+width+':'+height+':flags=area,format=gray','-threads','1','-f','rawvideo','-'],{capture:true});
  if(data.length<pixels*3||data.length%pixels) throw new Error('A decoded sequence of at least three frames is required');
  const count=data.length/pixels, ranking=[];
  let a=grid(data,0), b=grid(data,1);
  for(let i=1;i<count-1;i++){
    const c=grid(data,i+1);
    const frame=first+i, local=frame%SHOT_FRAMES;
    if(local!==0&&local!==SHOT_FRAMES-1) ranking.push({frame,luma:residual(a.average,b.average,c.average),
      edgeEnergy:residual(a.edges,b.edges,c.edges)});
    a=b;b=c;
  }
  const warnings=ranking.filter(r=>r.luma>limit||r.edgeEnergy>edgeLimit);
  const top=ranking.slice().sort((a,b)=>Math.max(b.luma,b.edgeEnergy)-Math.max(a.luma,a.edgeEnergy)).slice(0,15);
  const report={frames:count,analyzed:ranking.length,first,threshold:limit,edgeThreshold:edgeLimit,warnings,top,
    metric:'Mean absolute second temporal difference of region luminance/edge energy over an 8×6 grid. Camera/subject movement can produce spikes.'};
  const target=await output(arg.out||'out/flicker.json');
  await writeFile(target,JSON.stringify(report,null,2)+'\n');
  console.log('Analyzed '+ranking.length+' frame neighborhoods; '+warnings.length+' above threshold. '+target);
  if(arg.strict&&warnings.length) throw new Error('Flicker threshold exceeded');
});
