import {canopyMaterial} from './canopy-lighting.js';
// A sanctuary strangler fig growing on a damaged second terrace. Its root
// networks follow the physical terrace ledges and descend into the foundation.
import {taperTube,blade} from './botany.js';
import {foliageAtlas,foliageCloud} from './foliage-atlas.js';
export function sanctuaryFig(ctx){
 const {THREE,geom,M}=ctx,b=new geom.Builder(),o=new THREE.Group(),r=ctx.rng('sanctuary strangler fig r20');
 const base=new THREE.Vector3(-23.1,12.55,-12.0),crowns=[],leaves=[];
 const vec=p=>new THREE.Vector3(...p);
 const tube=(p,rr,n=25,s=12)=>b.add(taperTube(THREE,p,rr,n,s),M.bark);
 // Thick intertwined stems with separate axes, weathered cavities, and broad forks.
 const main=[base.toArray(),[-23.7,16.6,-12.5],[-24.2,21.7,-13.9],[-25.1,26.6,-14.7],[-26.0,30.1,-15.4]];
 tube(main,[1.48,1.04,.75,.45,.14],40,20);
 tube([[-24.1,12.55,-11.5],[-24.8,16.0,-11.7],[-24.5,19.2,-13.4],[-24.2,22.0,-14.1]],[.62,.51,.33,.10],28,13);
 tube([[-22.2,12.55,-12.2],[-22.5,15.2,-11.8],[-23.4,18.0,-12.8],[-23.9,21.7,-13.8]],[.68,.46,.26,.085],28,13);
 // Roots cross horizontal coping, follow the outer face and turn down at the next ledge.
 const routes=[
 [[-23,15.0,-12],[-22.4,13.1,-10.1],[-22.8,12.74,-7.6],[-23.7,11.0,-6.65],[-24.0,9.35,-6.25],[-26.8,9.25,-4.25],[-27.9,7.2,-2.48],[-28.4,5.78,-2.1],[-32,5.65,-.3],[-33.3,3.6,.3],[-35.5,.35,3.4],[-38,.12,6]],
 [[-23.6,14.1,-12],[-25.2,12.8,-12.6],[-25.9,12.45,-14.6],[-26.2,9.3,-15.0],[-30.2,9.25,-17.0],[-31.2,7.3,-17.3],[-31.7,5.65,-18.0],[-33.3,2.6,-19.4],[-34.6,.18,-22.4]],
 [[-22.4,14.4,-12],[-22.1,13.0,-16.2],[-22.7,12.7,-19.8],[-25.3,12.7,-21.0],[-26.1,10.7,-22.4],[-26.7,9.3,-24.1],[-30.8,9.22,-26.0],[-31.8,6.2,-27.1]],
 [[-23.6,14.3,-11.5],[-24.7,13,-9.8],[-25.4,12.7,-8.5],[-26.4,11,-8],[-26.7,9.4,-7.4],[-28.4,9.25,-4.1],[-30.2,8.8,-3.2],[-31.7,6.2,-2.4],[-32.6,5.6,-1.1],[-34.0,2.0,0],[-34.8,.12,1.4]]
 ];
 for(let i=0;i<routes.length;i++){
  const p=routes[i],n=p.length,rr=p.map((_,j)=>.83*Math.pow(1-j/(n-.65),.9)+.024);
  tube(p,rr,Math.max(40,n*9),15);
  // Thin subsidiary roots remain close to each parent and diverge on ledges.
  for(let j=2;j<n-2;j+=3){
   const a=p[j],d=p[j+1];tube([a,[a[0]-.48,a[1]-.2,a[2]+.28],[d[0]-.7,d[1]+.06,d[2]+.37]],[.20,.12,.018],14,8);
  }
 }
 function crown(p,sz){
  crowns.push({m:geom.mat4(p,[r.float(-.25,.25),r.float(0,6.28),r.float(-.25,.25)],[sz,sz*.60,sz]),c:new THREE.Color().setHSL(r.float(.18,.30),r.float(.20,.40),r.float(.52,.77))});
 }
 function branch(from,to,rad,depth){
  const mid=from.clone().lerp(to,.55);mid.y+=rad*.8;
  tube([from.toArray(),mid.toArray(),to.toArray()],[rad,rad*.52,Math.max(.018,rad*.09)],depth?16:9,depth?12:7);
  if(depth){
   for(let i=0;i<3;i++){
    const a=r.float(0,6.28),len=from.distanceTo(to)*r.float(.34,.59),p=from.clone().lerp(to,.54+i*.17);
    const q=p.clone().add(new THREE.Vector3(Math.cos(a)*len,len*r.float(.18,.48),Math.sin(a)*len));branch(p,q,rad*.43,depth-1);
   }
  }else{
   crown(to.toArray(),r.float(.95,1.85));
   if(!ctx.mobile)for(let i=0;i<19;i++){
    const p=to.clone().add(new THREE.Vector3(r.float(-.7,.7),r.float(-.35,.52),r.float(-.7,.7))),sz=r.float(.22,.50);
    leaves.push({m:geom.mat4(p.toArray(),[r.float(-.8,.8),r.float(0,6.28),r.float(-.4,.4)],[sz,sz,sz]),c:new THREE.Color().setHSL(r.float(.20,.30),r.float(.25,.52),r.float(.43,.68))});
   }
  }
 }
 for(let i=0;i<10;i++){
  const a=i*2.399963,from=vec(main[1]).lerp(vec(main[4]),.32+i*.065),len=r.float(4.8,8.3);
  branch(from,from.clone().add(new THREE.Vector3(Math.cos(a)*len,r.float(1.4,3.8),Math.sin(a)*len)),r.float(.25,.55),2);
 }
 for(let i=0;i<12;i++){
  const a=r.float(0,6.28),x=-24+Math.cos(a)*r.float(1,3.6),z=-13+Math.sin(a)*r.float(1,3.6),y=r.float(19,23),len=r.float(2,6);
  tube([[x,y,z],[x+.25,y-len*.35,z+.1],[x+.34,y-len*.7,z+.25],[x+.52,y-len,z+.20]],[.043,.036,.022,.010],15,7);
 }
 const mat=canopyMaterial(THREE,{map:foliageAtlas(THREE,ctx.rng('fig leaf atlas')),color:0xd0ddbf,vertexColors:true,alphaTest:.40,roughness:.84,side:THREE.DoubleSide});
 const mesh=geom.instanced(foliageCloud(THREE,ctx.rng('fig leaf cloud'),1),mat,crowns.map(v=>v.m),{castShadow:false});
 crowns.forEach((v,i)=>mesh.setColorAt(i,v.c.clone().lerp(new THREE.Color(0xffffff),.45)));mesh.instanceColor.needsUpdate=true;
 o.add(b.build({name:'Strangler fig and architecture-following root network'}),mesh);
 if(leaves.length){const m=geom.instanced(blade(THREE,8,1.4),M.leaf,leaves.map(v=>v.m));leaves.forEach((v,i)=>m.setColorAt(i,v.c));m.instanceColor.needsUpdate=true;m.customDepthMaterial=M.leafDepth;o.add(m);}
 return o;
}
