import {blade} from './botany.js';
export async function build(ctx){
 const {THREE,M}=ctx,object=new THREE.Group(),r=ctx.rng('wildlife');const insects=[];
 const wings=new THREE.MeshStandardMaterial({color:0xdec38b,roughness:.7,side:THREE.DoubleSide});
 const g=blade(THREE,5,2);
 for(let i=0;i<18;i++){
  const x=r.float(-56,56),z=r.float(8,92),y=r.float(.9,4),phase=r.float(0,6.28),group=new THREE.Group();
  const a=new THREE.Mesh(g,wings),b=new THREE.Mesh(g,wings);a.rotation.y=Math.PI/2;b.rotation.y=-Math.PI/2;a.scale.setScalar(.15);b.scale.setScalar(.15);group.add(a,b);object.add(group);insects.push({x,y,z,phase,group,a,b});
 }
 return {object,update(t){
  for(const o of insects){const p=t*.58+o.phase;o.group.position.set(o.x+Math.sin(p)*1.7,o.y+Math.sin(p*1.6)*.65,o.z+Math.cos(p*.8)*1.4);o.group.rotation.y=p;o.a.rotation.z=Math.sin(t*25+o.phase)*.85;o.b.rotation.z=-o.a.rotation.z;}
 }};
}
