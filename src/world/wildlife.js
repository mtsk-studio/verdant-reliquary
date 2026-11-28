import * as T from 'three';
import {layer} from '../core/layer.js';
import {mesh, petal} from '../core/geometry.js';

export async function build({materials:m,site,rng}) {
  const result=layer('wildlife'),g=result.object;
  const butterflies=[],fish=[];
  const wing=petal(.28,.127,.028,9);
  const blue=new T.MeshStandardMaterial({color:'#52979c',emissive:'#2e637f',emissiveIntensity:.54,
    metalness:.3,roughness:.35,side:T.DoubleSide});
  const ochre=new T.MeshStandardMaterial({color:'#cb903e',emissive:'#7c5f30',emissiveIntensity:.24,
    side:T.DoubleSide});
  for(let i=0;i<11;i++){
    const insect=new T.Group();g.add(insect);
    const a=mesh(insect,wing,i%3?blue:ochre,undefined,undefined,[0,Math.PI*.5,0],false);
    const b=mesh(insect,wing,i%3?blue:ochre,undefined,undefined,[0,-Math.PI*.5,0],false);
    mesh(insect,new T.SphereGeometry(.075,7,5),m.dark,[0,0,0],[.28,.25,1.19],undefined,false);
    butterflies.push({insect,a,b,x:rng.between(-10,10),y:rng.between(.8,3.7),
      z:rng.between(14,25),phase:rng.between(0,6.28),speed:rng.between(.24,.73)});
  }
  const body=new T.SphereGeometry(.3,9,6);
  for(let i=0;i<12;i++){
    const school=new T.Group();g.add(school);
    const p=i%2?site.westPool:site.archivePool;
    mesh(school,body,i%3?m.copper:m.bronze,[0,0,0],[1.52,.37,.54],undefined,false);
    const tail=mesh(school,new T.ConeGeometry(.114,.27,4),m.copper,[-.44,0,0],[.65,1,1],[0,0,Math.PI/2],false);
    fish.push({school,tail,p,phase:i*.59,radius:rng.between(2.5,7),speed:rng.between(.2,.45)});
  }
  result.update=t=>{
    for(const {insect,a,b,x,y,z,phase,speed} of butterflies){
      const u=phase+t*speed, flap=Math.sin(t*38+phase)*1.03;
      insect.position.set(x+Math.sin(u)*1.88,y+Math.sin(u*1.9)*.53,z+Math.cos(u*.86)*1.77);
      insect.rotation.y=Math.atan2(Math.cos(u),-Math.sin(u*.86));
      a.rotation.x=flap;b.rotation.x=-flap;
    }
    for(const {school,tail,p,phase,radius,speed} of fish){
      const u=t*speed+phase;
      school.position.set(p.x+Math.cos(u)*radius,p.y-.51+Math.sin(u*2.6)*.14,p.z+Math.sin(u)*radius*1.25);
      school.rotation.y=Math.atan2(-1.25*Math.cos(u),-Math.sin(u));
      tail.rotation.x=Math.sin(t*8+phase)*.54;
    }
  };
  return result;
}
