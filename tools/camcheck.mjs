import {writeFile} from 'node:fs/promises';
import {options,integer,value,output,execute} from './lib/cli.mjs';
import {buildWorld} from '../src/core/world.js';
import {cameraClearance,shotAt,shots,SHOT_SECONDS,SHOT_FRAMES,FPS} from '../src/shots.js';

await execute(async args=>{
  const arg=options(args,{out:value,seed:value,quality:value,steps:value});
  const steps=integer(arg.steps,'steps',2,5000,SHOT_FRAMES);
  const world=await buildWorld({seed:arg.seed,quality:arg.quality||'draft'});
  const reports=shots.map((shot,index)=>{
    let clearance=Infinity,maxSpeed=0,maxTurn=0,minFocus=Infinity,last;
    const violations=[];
    for(let k=0;k<=steps;k++){
      const t=k*SHOT_SECONDS/steps;
      const sample=shotAt(index,t);
      const {groundClearance,hits}=cameraClearance(sample,world);
      clearance=Math.min(clearance,groundClearance);
      minFocus=Math.min(minFocus,sample.focus);
      if(groundClearance<.12||hits.length) violations.push({t:Number(t.toFixed(4)),groundClearance,hits,position:sample.position.toArray()});
      const direction=sample.look.clone().sub(sample.position).normalize();
      if(last){
        maxSpeed=Math.max(maxSpeed,sample.position.distanceTo(last.position)*steps/SHOT_SECONDS);
        maxTurn=Math.max(maxTurn,direction.angleTo(last.direction)*180/Math.PI*steps/SHOT_SECONDS);
      }
      last={position:sample.position,direction};
    }
    return {shot:index+1,title:shot.title,samples:steps+1,clearance,minFocus,maxSpeed,maxTurn,violations};
  });
  const dest=await output(arg.out||'out/cameras.json');
  await writeFile(dest,JSON.stringify({fps:FPS,seed:world.seed,reports},null,2)+'\n');
  console.table(reports.map(({violations,...report})=>({...report,violations:violations.length})));
  console.log(dest);
  if(reports.some(report=>report.violations.length)) throw new Error('One or more camera rails intersect a known collider or lack terrain clearance');
});
