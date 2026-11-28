import {habitatClear} from './habitat-vegetation.js';
import {canopyMaterial} from './canopy-lighting.js';
import {heightAt,L,inBuildingFootprint} from '../layout.js';
import {foliageCloud,foliageAtlas} from './foliage-atlas.js';
import {blade,taperTube} from './botany.js';
export function forestStrata(ctx){
 const {THREE,M,geom}=ctx,r=ctx.rng('understory strata v2'),b=new geom.Builder(),o=new THREE.Group(),crowns=[],leaves=[],logs=[];
 const mobile=!!ctx.mobile,final=ctx.quality==='final';
 const clear=(x,z)=>!habitatClear(x,z,.9)||inBuildingFootprint(x,z)||Math.abs(x)<9&&z>0&&z<91||Math.abs(x)<34&&z>-57&&z<8||L.pools.some(p=>Math.abs(x-p.x)<p.w*.55&&Math.abs(z-p.z)<p.d*.55);
 const crownMat=canopyMaterial(THREE,{map:foliageAtlas(THREE,ctx.rng('understory texture')),color:0xc4d0b2,vertexColors:true,alphaTest:.42,roughness:.86,side:THREE.DoubleSide});
 for(let i=0;i<(mobile?120:final?2300:1100);i++){
  const x=r.float(-146,146),z=r.float(-115,138);
  if(clear(x,z)||Math.hypot(x,z-22)<82||r.chance(.1))continue;
  const y=heightAt(x,z),h=r.float(.65,4.8),w=r.float(.75,2.6);
  // Ecological patches cluster in moist hollows rather than independent uniform trees.
  if(Math.sin(x*.075+Math.cos(z*.06))*Math.cos(z*.11)<-.32&&r.chance(.64))continue;
  crowns.push({m:geom.mat4([x,y+h*.65,z],[0,r.float(0,6.28),r.float(-.14,.14)],[w,h*.48,w*r.float(.7,1.3)]),c:new THREE.Color().setHSL(r.float(.20,.32),r.float(.15,.45),r.float(.48,.78))});
  if(h>2.4)b.add(taperTube(THREE,[[x,y,z],[x-.13,y+h*.55,z+.05],[x+.08,y+h*.88,z]],[.11,.065,.019],7,6),M.bark);
 }
 for(const [cx,cz] of [[-25,16],[-59,19],[-57,40],[-33,45],[-25,66],[25,73],[57,41],[62,-5],[14,83],[-12,83],[-51,-10]]){
  for(let i=0;i<(mobile?4:final?27:14);i++){
   const x=cx+r.float(-3,3),z=cz+r.float(-3,3);if(clear(x,z)||Math.hypot(x,z-22)<65)continue;const y=heightAt(x,z),s=r.float(.55,1.8);
   for(let j=0;j<9;j++)leaves.push({m:geom.mat4([x+r.float(-.17,.17),y+r.float(.08,.25),z+r.float(-.17,.17)],[-r.float(.32,1.15),j*2.399+r.float(-.18,.18),r.float(-.25,.25)],[s*1.12,s,s]),c:new THREE.Color().setHSL(r.float(.19,.31),r.float(.22,.53),r.float(.39,.64))});
  }
 }
 for(const [cx,cz] of [[-33,75],[25,92],[-60,38],[46,65],[-43,-45]]){
  const a=r.float(0,6.28),len=r.float(3.5,7),end=[cx+Math.cos(a)*len,cz+Math.sin(a)*len],y=heightAt(cx,cz),y2=heightAt(...end);
  b.add(taperTube(THREE,[[cx,y+.38,cz],[(cx+end[0])/2,(y+y2)/2+.32,(cz+end[1])/2],[end[0],y2+.28,end[1]]],[.40,.31,.22],15,12),M.bark);
  for(let j=0;j<4;j++){
   const t=.2+j*.19,x=cx+(end[0]-cx)*t,z=cz+(end[1]-cz)*t,yy=heightAt(x,z)+.5;
   for(let k=0;k<5;k++)leaves.push({m:geom.mat4([x,yy,z],[-.45,k*2.4,.15],[.6,.6,.7]),c:new THREE.Color(0x889d63)});
  }
 }
 function batch(g,m,a,shadow){if(!a.length)return;const mesh=geom.instanced(g,m,a.map(v=>v.m),{castShadow:shadow});a.forEach((v,i)=>mesh.setColorAt(i,m.userData.canopyDepth?v.c.clone().lerp(new THREE.Color(0xffffff),.45):v.c));mesh.instanceColor.needsUpdate=true;if(shadow)mesh.customDepthMaterial=M.leafDepth;o.add(mesh);}
 batch(foliageCloud(THREE,ctx.rng('low strata clouds'),0),crownMat,crowns,false);
 batch(blade(THREE,final?12:8,1.55),M.leaf,leaves,true);
 o.add(b.build({name:'Understory trunks and fallen nurse logs'}));return o;
}
