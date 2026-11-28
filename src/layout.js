// All distances are metres. +Z is the processional approach.
import { fbm2 } from './core/rng.js';
import {valleyProfile,gradedApproach} from './core/landscape-profile.js';
export const L = Object.freeze({
  extent: 1000, sanctuary: {x:0,z:-28,w:64,d:54},
  gate: {x:0,z:84}, court:{x:-43,z:25}, archive:{x:42,z:12},
  reliquary:{x:0,z:-29,y:1.5}, guardian:{x:-19,z:52},
  heroTrees:[[-42.15,44.6],[33,56],[-40,-43],[79,-79],[14,94],[-21,103]],
  observatories:[{id:"west",x:-65,z:-31,w:30,d:42,scale:1.28},{id:"east",x:58,z:-51,w:26,d:43,scale:1}],
  pavilions:[{id:"east",x:37.15,z:-31,w:10.7,d:29,base:3.65,preserved:true},{id:"west",x:-37.15,z:-31,w:10.7,d:26,base:2.55,preserved:false}],
  pools:[{x:-43,z:24,w:31,d:36,y:-.4},{x:43,z:12,w:30,d:40,y:-.5}]
});
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export function heightAt(x,z){
  const r=Math.hypot(x*.8,(z-4)*.9);
  const base=(fbm2(x*.014,z*.014,5,271)-.45)*48 + (fbm2(x*.004,z*.004,4,72)-.4)*78;
  const ridge=Math.pow(smooth(105,420,r),1.2)* (20+62*fbm2(x*.007,z*.007,4,93));
  let y=(base+ridge)*smooth(72,155,r); const north=smooth(165,425,-z),ridgeLine=16+21*fbm2(x*.0057,z*.009,5,451)+10*Math.sin(x*.008-z*.004); y+=north*Math.max(0,ridgeLine+30*fbm2(x*.019,z*.018,4,812));
    // Eroded ridgelines are continuous with the ground and vegetation placement.
  for(const [cx,cz,wx,wz,h,skew] of [[-300,-360,105,64,48,.55],[-130,-420,86,54,46,-.3],[120,-430,100,66,39,.4],[285,-310,98,55,49,-.55]]){
    const u=(x-cx+skew*(z-cz))/wx,v=(z-cz)/wz,q=u*u+v*v;
    y+=h*Math.exp(-q*1.9)*smooth(1.7,.40,q)*(.77+.35*fbm2(x*.041,z*.037,3,182));
  }
  const valleyWeight=smooth(145,245,r)*smooth(100,205,-z);
  if(valleyWeight>0)y=y*(1-valleyWeight)+valleyProfile(x,z).height*valleyWeight;
  y+=(fbm2(x*.12,z*.12,3,4)-.5)*.65;
  y=gradedApproach(x,z,y);
  // Centimetre-scale soil undulations around, not beneath, the processional path.
  const court=smooth(6.95,8.5,Math.abs(x))*(1-smooth(45,67,Math.abs(x)))*smooth(3,9,z)*(1-smooth(82,99,z));
  const broadMud=(fbm2(x*.26,z*.29,4,1102)-.5)*.64;
  const clods=(fbm2(x*1.15,z*1.10,3,1103)-.5)*.29;
  const erosion=1-Math.abs(2*fbm2(x*.60,z*.92,3,8102)-1);
  const wash=-.13*Math.pow(erosion,5);
  // Keep planted foundations, pool banks and paved walkway on their established grade.
  const footing=(1-smooth(2.2,5.2,Math.abs(Math.abs(x)-19)))*smooth(40,46,z)*(1-smooth(66,73,z));
  const gallery=(1-smooth(4.4,6.2,Math.abs(x-21)))*smooth(21,27,z)*(1-smooth(64,70,z));
  let mask=court*(1-footing)*(1-gallery);
  for(const p of L.pools){const d=Math.max(Math.abs(x-p.x)-p.w*.5,Math.abs(z-p.z)-p.d*.5);mask*=smooth(1.3,4.3,d);}
  // Continuous rain-eroded hollows in the exposed path shoulders.
  // Exact same world coordinates drive the material's moisture response.
  const hollowA=Math.exp(-((x-10.9)**2/3.5+(z-43.1)**2/9.6));
  const hollowB=Math.exp(-((x+12.2)**2/5.5+(z-35.5)**2/13.5));
  const basin=Math.max(hollowA,hollowB);
  y+=mask*(broadMud+clods*(1-.78*basin)+wash-.23*basin);
  // The east outlet has a depressed drain bed beneath its water sheet.
  const outlet=(1-smooth(1.1,2.4,Math.abs(x-43)))*smooth(31,32.2,z)*(1-smooth(35.5,39,z));
  y=y*(1-outlet)+Math.min(y,-1.35)*outlet;
  for(const p of L.pools){
    const dx=Math.abs(x-p.x)-p.w*.5,dz=Math.abs(z-p.z)-p.d*.5;
    const dist=Math.max(dx,dz);
    y-=2.5*(1-smooth(-1,3,dist));
  }
  for(const o of L.observatories){const d=Math.max(Math.abs(x-o.x)-o.w/2,Math.abs(z-o.z)-o.d/2);y*=smooth(0,8,d);}
  return y;
}
export const inPrecinct=(x,z)=>Math.abs(x)<35&&z>-64&&z<90;

export const inBuildingFootprint=(x,z)=>[...L.observatories,...L.pavilions].some(o=>Math.abs(x-o.x)<=o.w/2+1&&Math.abs(z-o.z)<=o.d/2+1);