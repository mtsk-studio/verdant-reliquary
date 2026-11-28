// P4 distant forest: terrain-triangle-anchored, clustered, textured crowns.
import {forestHabitat,ease} from '../core/landscape-profile.js';
import {foliageAtlas,foliageCloud} from './foliage-atlas.js';
export function surfaceSampler(axis,readY){
 const n=axis.length;
 function cell(v){let lo=0,hi=n-1;while(hi-lo>1){const m=(lo+hi)>>1;if(v<axis[m])hi=m;else lo=m;}return lo;}
 return (x,z)=>{
  const i=cell(x),j=cell(z),u=Math.max(0,Math.min(1,(x-axis[i])/(axis[i+1]-axis[i]))),v=Math.max(0,Math.min(1,(z-axis[j])/(axis[j+1]-axis[j])));
  const a=readY(j*n+i),b=readY(j*n+i+1),c=readY((j+1)*n+i),d=readY((j+1)*n+i+1);
  return u+v<=1?a+u*(b-a)+v*(c-a):d+(1-u)*(c-d)+(1-v)*(b-d);
 };
}
export function ridgeForestProbability(h,slope,dist){
 const edge=ease(370,540,dist);
 const open=h.ridgeOpen||0;
 return (.42+.58*edge)*(.25+.75*h.density)*(1-.76*ease(.65,1.45,slope))*(1-.96*h.rock)*(1-.76*open);
}
export function distantForest(ctx,terrain,axis){
 const {THREE,geom}=ctx,r=ctx.rng('P4 layered ridge forest R82'),pos=terrain.attributes.position,ground=surfaceSampler(axis,i=>pos.getY(i));
 const final=ctx.quality==='final',step=ctx.mobile?42:final?10.5:22;
 const items=[[],[],[]],group=new THREE.Group();
 for(let z=-1150;z<=-180;z+=step)for(let x=-975;x<=975;x+=step){
  const xx=x+r.float(-step*.48,step*.48),zz=z+r.float(-step*.48,step*.48),dist=Math.hypot(xx,zz);
  if(dist<370||dist>1250)continue;
  const slope=Math.hypot(ground(xx+4,zz)-ground(xx-4,zz),ground(xx,zz+4)-ground(xx,zz-4))/8;
  const habitat=forestHabitat(xx,zz);
  if(!r.chance(ridgeForestProbability(habitat,slope,dist)))continue;
  const region=.76+.50*habitat.patch,edge=ease(370,700,dist);
  const radius=r.float(3.2,8.6)*region*(.88+.22*edge),height=r.float(5.0,14.4)*(.70+.30*habitat.height)*region;
  const species=habitat.patch<.43?0:habitat.patch<.57?1:2;
  const color=new THREE.Color(r.pick([0x92b17c,0x9ab886,0x83a575,0xa6bf87,0xa5bf82])).multiplyScalar(r.float(.80,1.10));
  const crowns=ctx.mobile?2:habitat.patch>.46?3:2;
  const yaw=r.float(0,Math.PI*2);
  for(let j=0;j<crowns;j++){
   const a=yaw+j*2.399963,off=j===0?0:radius*r.float(.38,.68),X=xx+Math.cos(a)*off,Z=zz+Math.sin(a)*off,Y=ground(X,Z);
   const local=forestHabitat(X,Z);
   if(j&&local.rock>.75)continue;
   const scale=radius*r.float(.72,1.13),hy=height*r.float(.38,.55);
   const center=Y+hy*.79+Math.max(0,height*.20);
   items[species].push({m:geom.mat4([X,center,Z],[0,a,0],[scale,hy,scale*r.float(.78,1.17)]),c:color.clone().multiplyScalar(r.float(.86,1.10))});
  }
 }
 for(let i=0;i<3;i++){
  if(!items[i].length)continue;
  const map=foliageAtlas(THREE,ctx.rng('P4 horizon atlas '+i),i);
  const g=foliageCloud(THREE,ctx.rng('P4 horizon sprays '+i),0,i);
  const m=new THREE.MeshStandardMaterial({color:0xffffff,map,alphaTest:.26,roughness:1,vertexColors:true,side:THREE.DoubleSide});
  const batch=geom.instanced(g,m,items[i].map(v=>v.m),{castShadow:false,receiveShadow:false});
  items[i].forEach((v,k)=>batch.setColorAt(k,v.c));if(batch.instanceColor)batch.instanceColor.needsUpdate=true;
  batch.name='Clustered distant textured canopy species '+i;group.add(batch);
 }
 group.name='Terrain-anchored distant rainforest canopy clusters';return group;
}

// V12C canopy closure: independent, terrain-anchored forest layer.
// Original detailed trees and placements are untouched. Low-cost textured crowns
// close the spaces between stands; steep cliff faces use shorter vegetation.
export function closedForest(ctx,terrain,axis){
 const {THREE,geom}=ctx,r=ctx.rng('V12C continuous rainforest closure'),ground=surfaceSampler(axis,i=>terrain.attributes.position.getY(i)),o=new THREE.Group(),items=[[],[],[]],trunks=[];
 if(ctx.mobile)return o;
 const final=ctx.quality==='final';
 for(const [lo,hi,step] of [[108,260,final?10:16],[260,510,final?12:20],[510,1050,final?16:26],[1050,1900,final?24:39]]){
  for(let z=-hi;z<=hi;z+=step)for(let x=-hi;x<=hi;x+=step){
   const xx=x+r.float(-step*.38,step*.38),zz=z+r.float(-step*.38,step*.38),d=Math.hypot(xx,zz);
   if(d<lo||d>=hi)continue;
   // Preserve the archaeological footprint, gate approach and nearby hero views.
   if(d<260&&(Math.abs(xx)<76&&zz>-85&&zz<118||zz>89&&zz<175&&Math.abs(xx)<10))continue;
   const y=ground(xx,zz),slope=Math.hypot(ground(xx+3,zz)-ground(xx-3,zz),ground(xx,zz+3)-ground(xx,zz-3))/6;
   const h=forestHabitat(xx,zz),steep=ease(.5,1.55,slope),rock=ease(.25,.95,h.rock);
   const low=Math.max(steep,rock),sp=h.patch<.43?0:h.patch<.57?1:2;
   const height=r.float(13,27)*(1-.62*low)*(.83+.28*h.patch),width=step*r.float(.51,.76)*(1-.14*low);
   const color=new THREE.Color(r.pick([0x7da16b,0x8cac74,0x6d925d,0x9bb17b,0x779c67])).multiplyScalar(r.float(.75,1.09));
   const yaw=r.float(0,Math.PI*2);
   // Layered canopy and a smaller asymmetric crown. On steep rock, both
   // stay close to the surface instead of creating unsupported tall trunks.
   for(let j=0;j<(d<510?2:1);j++){
    const a=yaw+j*2.4,off=j?width*.35:0,X=xx+Math.cos(a)*off,Z=zz+Math.sin(a)*off,Y=ground(X,Z);
    const hy=height*(j?.31:.44),w=width*(j?.69:1);
    items[sp].push({m:geom.mat4([X,Y+height*(j?.77:.70),Z],[0,a,0],[w,hy,w*r.float(.86,1.14)]),c:color.clone().multiplyScalar(j?.91:1)});
   }
   if(d<510&&low<.65)trunks.push(geom.mat4([xx,y+height*.36,zz],[0,yaw,0],[height*.034,height*.72,height*.034]));
  }
 }
 for(let i=0;i<3;i++){
  const map=foliageAtlas(THREE,ctx.rng('V12C closure atlas '+i),i),g=foliageCloud(THREE,ctx.rng('V12C closure crown '+i),0,i);
  const m=new THREE.MeshStandardMaterial({color:0xffffff,map,alphaTest:.23,roughness:.96,vertexColors:true,side:THREE.DoubleSide});
  const batch=geom.instanced(g,m,items[i].map(a=>a.m),{castShadow:false,receiveShadow:false});
  items[i].forEach((a,j)=>batch.setColorAt(j,a.c));batch.instanceColor.needsUpdate=true;batch.name='V12C closed forest crown '+i;o.add(batch);
 }
 if(trunks.length){const batch=geom.instanced(new THREE.CylinderGeometry(.32,1,1,7),ctx.M.bark,trunks,{castShadow:false,receiveShadow:false});const tint=new THREE.Color();for(let i=0;i<trunks.length;i++){const a=trunks[i].elements;tint.setRGB(.52+.16*Math.sin(a[12]*.17),.57+.10*Math.cos(a[14]*.19),.48+.10*Math.sin(a[12]*.12+a[14]*.14));batch.setColorAt(i,tint);}batch.instanceColor.needsUpdate=true;batch.name='V12D dark tapered secondary trunks';o.add(batch);}
 o.name='V12C continuous rainforest canopy closure';
 console.log('[forest] V12C additional crowns='+items.reduce((n,a)=>n+a.length,0)+' trunks='+trunks.length);
 return o;
}
