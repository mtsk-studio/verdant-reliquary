// Low cliff-edge scrub, anchored to the rendered triangle surface rather than floating above it.
import {karstRelief,ease} from '../core/landscape-profile.js';
import {surfaceSampler} from './distant-forest.js';
import {foliageAtlas,foliageCloud} from './foliage-atlas.js';
export function scrubProbability(k,slope){
 const edge=ease(.06,.30,k.rock)*(1-ease(.64,.94,k.rock));
 const apron=ease(.12,.65,k.talus)*(1-ease(.45,.90,k.rock));
 return Math.min(.78,(.52*edge+.56*apron)*(1-.82*ease(.7,1.65,slope)));
}
export function karstScrub(ctx,terrain,axis){
 const {THREE,geom}=ctx,group=new THREE.Group(),r=ctx.rng('R85 karst ledge scrub');
 const ground=surfaceSampler(axis,i=>terrain.attributes.position.getY(i)),step=ctx.mobile?13:ctx.quality==='final'?5:8,items=[];
 for(let z=-520;z<-170;z+=step)for(let x=-440;x<250;x+=step){
  const xx=x+r.float(-step*.47,step*.47),zz=z+r.float(-step*.47,step*.47);
  const k=karstRelief(xx,zz),y=ground(xx,zz);
  if(k.rock<.06&&k.talus<.12)continue;
  const slope=Math.hypot(ground(xx+2,zz)-ground(xx-2,zz),ground(xx,zz+2)-ground(xx,zz-2))/4;
  if(!r.chance(scrubProbability(k,slope)))continue;
  const w=r.float(.8,2.7),h=r.float(.65,1.7);
  items.push({m:geom.mat4([xx,y+h*.4,zz],[0,r.float(0,6.28),0],[w,h,w*r.float(.65,1.12)]),c:new THREE.Color(r.pick([0x607646,0x647b46,0x82905a,0x506b43])).multiplyScalar(r.float(.82,1.18))});
 }
 if(items.length){
  const map=foliageAtlas(THREE,ctx.rng('R85 scrub atlas'),1),g=foliageCloud(THREE,ctx.rng('R85 scrub geometry'),0,1);
  const m=new THREE.MeshStandardMaterial({color:0xffffff,map,alphaTest:.32,roughness:1,vertexColors:true,side:THREE.DoubleSide});
  const batch=geom.instanced(g,m,items.map(v=>v.m),{castShadow:false,receiveShadow:false});
  items.forEach((v,i)=>batch.setColorAt(i,v.c));batch.instanceColor.needsUpdate=true;group.add(batch);
 }
 group.name='Terrain-anchored karst ledge scrub and talus vegetation';return group;
}
