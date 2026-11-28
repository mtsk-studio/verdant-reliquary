import {heightAt,L,inBuildingFootprint} from '../layout.js';
import {taperTube,blade} from './botany.js';
export function palms(ctx){
 const {THREE,M,geom}=ctx,r=ctx.rng('palms/v2'),b=new geom.Builder(),leaves=[],o=new THREE.Group();
 const final=ctx.quality==='final';
 function palm(x,z,h){if(inBuildingFootprint(x,z))return;
  const y=heightAt(x,z),rad=h*.031,lean=r.float(-.9,.9),cz=z+r.float(-.8,.8),cx=x+lean;
  b.add(taperTube(THREE,[[x,y,z],[x+lean*.35,y+h*.43,z],[cx,y+h,cz]],[rad*1.2,rad*.8,rad*.65],14,9),M.bark);
  for(let j=0;j<10;j++){
   const a=j*Math.PI*.2+r.float(-.12,.12),len=h*r.float(.42,.62),dx=Math.cos(a),dz=Math.sin(a),pts=[];
   for(let k=0;k<9;k++){const t=k/8;pts.push([cx+dx*len*t,y+h+len*(.65*t-.9*t*t),cz+dz*len*t]);}
   b.add(taperTube(THREE,pts,[.027,.018,.006],10,5),M.bark);
   for(let k=1;k<11;k++){
    const t=k/11,px=cx+dx*len*t,py=y+h+len*(.65*t-.9*t*t),pz=cz+dz*len*t;
    for(const side of [-1,1]){
      const yaw=Math.atan2(dx,dz)+side*.83,sz=len*(.07+.28*Math.sin(Math.PI*t));
      leaves.push({m:geom.mat4([px,py,pz],[.17+t*.55,yaw,side*.13],[sz*.54,sz,sz]),c:new THREE.Color().setHSL(r.float(.20,.31),r.float(.4,.68),r.float(.33,.58))});
    }
   }
  }
 }
 for(const [x,z] of [[-28,24],[-28,69],[30,35],[30,74],[-57,49],[57,56],[-55,-15],[64,-16],[-46,84],[46,94]])palm(x,z,r.float(5.5,9.4));
 for(let i=0;i<(ctx.mobile?8:final?110:56);i++){const a=r.float(0,6.28),d=r.float(75,180),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x)<35&&z>0&&z<110)continue;palm(x,z,r.float(5,12));}
 const leaf=geom.instanced(blade(THREE,6,.78),M.leaf,leaves.map(v=>v.m));leaf.customDepthMaterial=M.leafDepth;leaves.forEach((a,i)=>leaf.setColorAt(i,a.c));leaf.instanceColor.needsUpdate=true;
 o.add(b.build({name:'Curved palm trunks and fronds'}),leaf);return o;
}
