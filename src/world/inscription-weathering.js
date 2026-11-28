import {blade,taperTube} from './botany.js';
export function inscriptionWeathering(ctx){
 const {THREE,M,geom}=ctx,o=new THREE.Group(),b=new geom.Builder(),r=ctx.rng('inscription epiphytes');
 const leaf=[],roots=[],beads=[],moss=[];
 // Moisture is concentrated on the sheltered corners of the carved pillar.
 const x=-1.4,y=3.2,z=85.90;
 for(let i=0;i<110;i++){
  const a=r.float(0,Math.PI*2),d=r.float(.47,.76);
  const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;
  if(Math.abs(px-x)>.77||py>4.0)continue;
  const pz=z+r.float(-.012,.018),s=r.float(.007,.029);
  moss.push(geom.mat4([px,py,pz],[0,r.float(0,6.28),r.float(0,6.28)],[s,s*r.float(.5,1.8),s*.44]));
  if(r.chance(.14))leaf.push(geom.mat4([px,py,pz+.009],[r.float(-1.6,-.6),0,r.float(0,6.28)],[s*1.6,s*1.6,s*1.6]));
 }
 for(let i=0;i<25;i++){
  const a=r.float(0,6.28),d=r.float(.25,.51),s=r.float(.004,.012);
  beads.push(geom.mat4([x+Math.sin(a)*d,y+Math.cos(a)*d,z+.104+r.float(0,.004)],[0,0,0],[s*.85,s*1.2,s*.72]));
 }
 const droplet=new THREE.MeshPhysicalMaterial({color:0xc3e0ce,roughness:.035,metalness:0,clearcoat:1,transparent:true,opacity:.22,depthWrite:false});
 o.add(geom.instanced(new THREE.IcosahedronGeometry(1,1),M.moss,moss,{castShadow:false}),geom.instanced(blade(THREE,6,.72),M.leaf,leaf,{castShadow:false}),geom.instanced(new THREE.SphereGeometry(1,14,10),droplet,beads,{castShadow:false}));
 return o;
}
