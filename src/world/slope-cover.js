import {canopyMaterial} from './canopy-lighting.js';
// Terrain-conforming secondary forest. Sampling a jittered grid avoids exposed
// swathes between randomly distributed high-canopy trees, while slope and
// moisture control species and height. The deep forest is rendered as leaf sprays.
import {heightAt,L} from '../layout.js';
import {forestHabitat,approachClearance} from '../core/landscape-profile.js';
import {foliageAtlas,foliageCloud} from './foliage-atlas.js';
export function slopeCover(ctx){
 const {THREE,geom}=ctx,r=ctx.rng('slope cover r17'),object=new THREE.Group(),arr=[],tr=[];
 const step=ctx.mobile?39:ctx.quality==='final'?12:19;
 for(let z=-485;z<490;z+=step)for(let x=-485;x<490;x+=step){
  const xx=x+r.float(-step*.47,step*.47),zz=z+r.float(-step*.47,step*.47),d=Math.hypot(xx,zz);
  if(d<126||Math.abs(xx)>490||Math.abs(zz)>490||approachClearance(xx,zz,2.2))continue;
  const y=heightAt(xx,zz),slope=Math.hypot(heightAt(xx+2,zz)-heightAt(xx-2,zz),heightAt(xx,zz+2)-heightAt(xx,zz-2))/4;
  if(slope>.95&&r.chance(.55))continue;
  const moisture=.5+.5*Math.sin(xx*.034+Math.cos(zz*.026)*2.1)*Math.cos(zz*.036);
  const habitat=forestHabitat(xx,zz);if(r.chance(1-habitat.density*(.88-.16*(1-moisture))))continue;
  const h=r.float(4.5,11.5)*habitat.height*(1-.24*Math.min(1,slope)),w=h*r.float(.45,.77);
  tr.push(geom.mat4([xx,y+h*.38,zz],[r.float(-.12,.12),0,r.float(-.12,.12)],[h*.035,h*.76,h*.035]));
  for(let k=0;k<2;k++){
   const a=r.float(0,6.28),rad=w*.2,sz=k? .83:1;
   arr.push({m:geom.mat4([xx+Math.cos(a)*rad,y+h*(.72+k*.17),zz+Math.sin(a)*rad],[r.float(-.25,.25),a,r.float(-.2,.2)],[w*sz,h*.40,w*sz]),c:new THREE.Color().setHSL(r.float(.17,.30),r.float(.19,.44),r.float(.34,.68))});
  }
 }
 const mat=canopyMaterial(THREE,{map:foliageAtlas(THREE,ctx.rng('slope atlas')),color:0xbfcfae,vertexColors:true,alphaTest:.39,roughness:.88,side:THREE.DoubleSide});
 const mesh=geom.instanced(foliageCloud(THREE,ctx.rng('slope crown'),0),mat,arr.map(a=>a.m),{castShadow:false});
 arr.forEach((a,i)=>mesh.setColorAt(i,a.c.clone().lerp(new THREE.Color(0xffffff),.42)));mesh.instanceColor.needsUpdate=true;
 object.add(mesh,geom.instanced(new THREE.CylinderGeometry(.35,1,1,5),ctx.M.bark,tr,{castShadow:false}));return object;
}
