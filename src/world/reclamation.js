import {fernGeometry} from './habitat-vegetation.js';
import {heightAt,L} from '../layout.js';
import {blade,taperTube} from './botany.js';
export function reclaim(ctx){
 const {THREE,M,geom}=ctx,o=new THREE.Group(),r=ctx.rng('reclamation/vegetation/v1'),b=new geom.Builder(),leaf=[],rubble=[],moss=[],ferns=[];
 const addLeaf=(x,y,z,sz,yaw,tilt)=>leaf.push({m:geom.mat4([x,y,z],[tilt,yaw,r.float(-.22,.22)],[sz,sz,sz]),c:new THREE.Color().setHSL(r.float(.21,.32),r.float(.35,.66),r.float(.33,.62))});
 const z0=L.sanctuary.z;
 for(let level=0;level<5;level++){
   const w=60-level*9,d=49-level*7,y=5.8+level*3.4+3.35;
   for(const side of [-1,1]){
    // Overgrowth grows in discrete cracks and on sheltered ledges rather than covering every wall equally.
    for(let n=0;n<12;n++){
     const x=side*r.float(w*.22,w*.48),z=z0+d*.5-r.float(.35,1.4),size=r.float(.28,.88);
     for(let j=0;j<8;j++)addLeaf(x+r.float(-.2,.2),y+r.float(-.08,.16),z+r.float(-.18,.18),size*r.float(.55,1.2),j*2.4,-r.float(.15,.80));
     // Low irregular moss colonies follow ledge edges; small fern
     // rosettes interrupt the former repetitive broadleaf pattern.
     for(let k=0;k<5;k++)moss.push(geom.mat4([x+r.float(-.45,.45),y-.022,z+r.float(-.25,.25)],[0,r.float(0,6.28),0],[size*r.float(.19,.42),r.float(.025,.060),size*r.float(.22,.55)]));
     if(n%3===0)for(let k=0;k<5;k++)ferns.push(geom.mat4([x,y+.04,z],[0,k*2.4+r.float(-.18,.18),.10],size*r.float(.68,1.18)));
    }
    for(let n=0;n<10;n++){
     const x=side*(w*.5-r.float(.25,1.3)),z=z0+r.float(-d*.43,d*.43),size=r.float(.36,.95);
     for(let j=0;j<7;j++)addLeaf(x+r.float(-.23,.23),y+.04,z+r.float(-.22,.22),size,j*2.4,-r.float(.2,.9));
    }
    for(let n=0;n<3;n++){
      const x=side*(w*.5-r.float(.3,1)),z=z0+d*.5-r.float(.3,.9);
      const len=r.float(1.2,3.05),pts=[];
      for(let j=0;j<8;j++){const t=j/7;pts.push([x+Math.sin(t*8+n)*.15,y-t*len,z+.65*Math.min(t*2,1)+.10*Math.sin(t*4)]);}
      b.add(taperTube(THREE,pts,[.047,.035,.016],18,7),M.root);
      for(let j=1;j<8;j++)addLeaf(...pts[j],r.float(.28,.52),j*2.4,r.float(-.8,.5));
    }
   }
 }
 // Collapsed masonry and moss colonies at corners, around monuments and under the outer trees.
 for(const [cx,cz] of [[-31,1],[31,1],[-34,-46],[34,-46],[-11,80],[12,80],[-27,34],[27,34]]){
  for(let i=0;i<32;i++){
   const x=cx+r.float(-4.3,4.3),z=cz+r.float(-4,4),y=heightAt(x,z),sz=r.float(.23,1.3);
   rubble.push(geom.mat4([x,y+sz*.22,z],[r.float(-.7,.7),r.float(0,6.28),r.float(-.6,.6)],[sz,r.float(.22,.66)*sz,r.float(.45,1)*sz]));
   if(r.chance(.4))for(let j=0;j<7;j++)addLeaf(x+r.float(-.2,.2),y+.11,z+r.float(-.2,.2),r.float(.28,.65),j*2.4,-r.float(.3,.85));
  }
 }
 if(ferns.length){const f=geom.instanced(fernGeometry(THREE,geom,0),M.leaf,ferns);f.customDepthMaterial=M.leafDepth;o.add(f);}
 const li=geom.instanced(blade(THREE,7,1.35),M.leaf,leaf.map(a=>a.m));li.customDepthMaterial=M.leafDepth;
 leaf.forEach((a,i)=>li.setColorAt(i,a.c));li.instanceColor.needsUpdate=true;
 o.add(li,geom.instanced(new geom.RoundedBoxGeometry(1,1,1,2,.08),M.wet,rubble),geom.instanced(new THREE.IcosahedronGeometry(1,1),M.moss,moss,{castShadow:false}),b.build({name:'Creeping roots'}));
 return o;
}
