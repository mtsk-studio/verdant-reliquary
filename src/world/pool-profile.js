import {fbm2} from '../core/rng.js';
import {CASCADE_CENTER,CASCADE_STREAMS,CASCADE_STAGES,impactZ} from './cascade-profile.js';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const POOL_IMPACTS=Object.freeze(CASCADE_STREAMS.map(s=>Object.freeze([CASCADE_CENTER+s.offset,impactZ(CASCADE_STAGES[1]),s.width])));
export function poolEdge(p,x,z){return Math.min(p.w*.5-Math.abs(x-p.x),p.d*.5-Math.abs(z-p.z));}
export function poolBedHeight(p,x,z,ground){
 const edge=poolEdge(p,x,z),floor=ground(x,z);
 if(edge<0)return floor;
 const deposit=.72+.28*fbm2(x*.27,z*.27,3,520);
 const shelf=(1-ease(.45,4.8,edge))*deposit;
 // Scour channel below the waterfall remains deep.
 const scour=p.x<0?ease(0,5,z-(p.z-p.d*.5)):1;
 const high=p.y-.23-.10*fbm2(x*.8,z*.8,2,126);
 return Math.max(floor+.045,floor+(high-floor)*shelf*scour);
}
export function poolWave(p,x,z,t){
 let h=.0045*Math.sin(x*1.12+z*.68-t*1.48)+.0020*Math.sin(-x*2.5+z*3.2+t*2.1);
 if(p.x<0)for(const [cx,cz,w] of POOL_IMPACTS){
  const d=Math.hypot((x-cx)*.85,z-cz);
  h+=.032*Math.exp(-d*.38)*Math.sin(d*4.4-t*4.6+cx*.6)*ease(0,.5,d)*Math.min(1,w/3);
 }
 return h;
}
export function waterTransmission(path,extinction=[.68,.29,.44]){
 return extinction.map(k=>Math.exp(-k*Math.max(0,path)));
}
