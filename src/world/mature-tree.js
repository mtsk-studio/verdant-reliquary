// Three original tropical tree growth forms. All dimensions are metric.
import {taperTube} from './botany.js';
export const TREE_SPECIES=Object.freeze([
 {name:'ceiba / emergent',spread:.39,rise:.14,base:1.34,leaf:.65,shape:.69,color:0x789447},
 {name:'fig / spreading',spread:.46,rise:.095,base:1.55,leaf:.80,shape:1.02,color:0x567b3c},
 {name:'laurel / upright',spread:.27,rise:.23,base:1.18,leaf:.53,shape:.60,color:0x8b9b54}
]);
export function leafBlade(THREE,{segments=12,across=6,aspect=.85,curve=.13,serrate=.015,twist=.12}={}){
 const pos=[],uv=[],idx=[];
 for(let j=0;j<=segments;j++){
  const t=j/segments,profile=Math.pow(Math.sin(Math.PI*t),.78)*(1.05-.28*t),w=.26*aspect*profile+.0007;
  for(let k=0;k<=across;k++){
   const u=k/across*2-1,edge=Math.abs(u),width=w*(1+serrate*Math.sin(t*segments*2.9)*Math.pow(edge,5)-.065*Math.pow(edge,6)*Math.pow(.5+.5*Math.sin(t*37),5)-.027*Math.pow(edge,7)*Math.pow(.5+.5*Math.sin(t*71+u*3),7));
   pos.push(u*width+.04*Math.sin(Math.PI*t),curve*Math.sin(Math.PI*t)-.13*edge*edge*w+twist*u*t*t*profile+.012*Math.exp(-u*u*85)*profile+.008*Math.cos((t-Math.abs(u)*.20)*55.)*Math.sin(Math.PI*t)*edge+.007*Math.sin(t*27+u*5)*edge*edge*Math.sin(Math.PI*t),t);
   uv.push((u+1)/2,t);
  }
 }
 for(let j=0;j<segments;j++)for(let k=0;k<across;k++){const a=j*(across+1)+k;idx.push(a,a+across+1,a+1,a+1,a+across+1,a+across+2);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
// Connected, fluted, terrain-conforming buttress plate. Root apex at trunk
// and decreasing ridge height toward soil, with two distinct flanks.
export function buttress(THREE,{x,y,z,angle,len,rad,height,ground,curve=.2,steps=26}){
 const p=[],uv=[],idx=[],sides=10,dx=Math.cos(angle),dz=Math.sin(angle);
 for(let i=0;i<=steps;i++){
  const t=i/steps,d=rad*.52+len*t,bend=Math.sin(t*Math.PI)*len*curve;
  const xx=x+dx*d-dz*bend,zz=z+dz*d+dx*bend,base=ground(xx,zz)-.13;
  const high=Math.max(.045,height*Math.pow(1-t,2.4)*(.95+.05*Math.cos(t*8))),w=Math.max(.018,rad*.76*Math.pow(1-t,.92));
  for(let j=0;j<=sides;j++){
   const a=j/sides*2-1,u=Math.abs(a),px=xx-dz*a*w,pz=zz+dx*a*w,py=ground(px,pz)-.13+high*Math.pow(Math.max(0,1-u*u),.84);
   p.push(px,py,pz);uv.push((a+1)/2,t);
  }
 }
 for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){const a=i*(sides+1)+j;idx.push(a,a+1,a+sides+1,a+1,a+sides+2,a+sides+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function matureSkeleton(r,{x,y,z,h,rad,species=0}){
 const spec=TREE_SPECIES[species],nodes=[],limbs=[],tips=[];
 const add=(p)=>{nodes.push(p);return nodes.length-1;};
 const stem=[add([x,y-.12,z])],phase=r.float(0,6.28),lean=r.float(-.09,.09)*h,lz=r.float(-.09,.09)*h;
 for(const t of [.15,.31,.48,.63,.77,.89,1])stem.push(add([x+lean*t*t+Math.sin(t*6+phase)*h*.023*t,y+h*t,z+lz*t*t+Math.cos(t*5+phase)*h*.018*t]));
 limbs.push({nodes:stem,radii:[rad*spec.base,rad*.99,rad*.78,rad*.58,rad*.39,rad*.25,rad*.13,rad*.025],trunk:true});
 const P=(id)=>nodes[id];
 const limb=(root,a,len,rise,radius,depth)=>{
  const p=P(root),bend=r.float(-.24,.24),u=add([p[0]+Math.cos(a+bend)*len*.41,p[1]+rise*.43,p[2]+Math.sin(a+bend)*len*.41]),v=add([p[0]+Math.cos(a)*len,p[1]+rise,p[2]+Math.sin(a)*len]);
  limbs.push({nodes:[root,u,v],radii:[radius,radius*.59,radius*.12],trunk:false});
  if(depth>0){
   for(let k=0;k<3;k++){
    const side=k===0?-1:1,aa=a+side*r.float(.40,1.03)+(k===2?.44:0);
    limb(k===0?u:v,aa,len*r.float(.39,.57),Math.max(.23,rise*r.float(.28,.67)),radius*r.float(.25,.41),depth-1);
   }
  }else tips.push({node:v,from:u,yaw:a,scale:r.float(.66,1.25)});
 };
 for(let j=0;j<9;j++){
  const a=phase+j*2.399963+r.float(-.25,.25),root=stem[3+Math.floor(j/3)],len=h*spec.spread*r.float(.68,1.08)*(1-.044*j);
  limb(root,a,len,h*spec.rise*r.float(.70,1.23),rad*r.float(.23,.39),2);
 }
 // terminal crown attached to the upper stem
 for(let j=0;j<4;j++)limb(stem[6],phase+j*1.57,h*.12,h*.09,rad*.10,1);
 return {nodes,limbs,tips};
}
export function growMature(ctx,b,leafSets,{x,z,h,rad,species=0,hero=false,crownSets,rootAvoid},r,ground){
 const {THREE,M,geom}=ctx,y=ground(x,z),spec=TREE_SPECIES[species],tree=matureSkeleton(r,{x,y,z,h,rad,species}),P=id=>tree.nodes[id];
 for(const l of tree.limbs)b.add(taperTube(THREE,l.nodes.map(P),l.radii,l.trunk?48:hero?9:5,l.trunk?22:hero?9:6),M.bark);
 // Fluted buttresses merge with the trunk instead of isolated cylindrical roots.
 if(hero)for(let j=0;j<7;j++){
  const a=j*2.399963+r.float(-.18,.18);let len=rad*r.float(3.2,5.6);
  const curve=r.float(-.18,.18);
  // Shorten rather than penetrate an archaeological obstruction or pool.
  if(rootAvoid){
   let safe=0;
   for(let t=.12;t<=1.001;t+=.08){
    const d=rad*.52+len*t,bend=Math.sin(t*Math.PI)*len*curve,xx=x+Math.cos(a)*d-Math.sin(a)*bend,zz=z+Math.sin(a)*d+Math.cos(a)*bend;
    if(rootAvoid(xx,zz,rad*.82*Math.pow(1-t,.92)+.10))break;safe=t;
   }
   if(safe<.24)continue;len*=safe;
  }
  b.add(buttress(THREE,{x,y,z,angle:a,len,rad,height:rad*r.float(2.1,3.0),ground,curve}),M.root);
 }
 const set=leafSets[species],crowns=crownSets?.[species];
 if(hero)for(let i=0;i<7;i++){
  const a=r.float(0,6.28),ht=h*r.float(.10,.39),rr=rad*(1-.55*ht/h),px=x+Math.sin(a)*rr,pz=z+Math.cos(a)*rr,py=y+ht;
  const center=[px,py,pz],size=r.float(.27,.62);
  for(let j=0;j<7;j++){
   const yaw=a+(j-3)*.46;
   set.push({m:geom.mat4(center,[-r.float(.3,.92),yaw,r.float(-.18,.18)],[size,size,size]),color:new THREE.Color(0xa7b97b)});
  }
 }
 for(const t of tree.tips){
  const p=P(t.node),q=P(t.from),ax=Math.atan2(p[0]-q[0],p[2]-q[2]);
  // Fine-scale crowns have the same connected endpoints as the visible
  // twig skeleton; irregular overlaps fill the crown without solid balls.
  if(crowns){
   const size=h*(species===1?.098:species===2?.075:.088)*t.scale;
   const color=new THREE.Color(spec.color).lerp(new THREE.Color(0xffffff),.31).multiplyScalar(r.float(.78,1.12));
   crowns.push({m:geom.mat4([p[0]+Math.sin(ax)*size*.15,p[1]+size*.20,p[2]+Math.cos(ax)*size*.15],[r.float(-.25,.25),ax,r.float(-.22,.22)],[size,size*(species===2?.87:.60),size*r.float(.78,1.17)]),color});
  }
  // Leaves grow from short branchlets; no floating random sphere of blades.
  for(let j=0;j<(hero?5:2);j++){
   const a=ax+(j-1.5)*.55+r.float(-.24,.24),l=spec.leaf*r.float(1.6,3.0)*t.scale;
   const end=[p[0]+Math.sin(a)*l,p[1]+l*r.float(-.15,.45),p[2]+Math.cos(a)*l];
   b.add(taperTube(THREE,[p,end],[.025,.006],3,5),M.bark);
   const count=species===0?(hero?5:3):(hero?8:5);
   for(let k=1;k<=count;k++){
    const v=k/(count+1),pp=p.map((x,i)=>x+(end[i]-x)*v);
    if(species===0){
     const hub=[pp[0]+Math.sin(a+.65)*.18,pp[1]+.07,pp[2]+Math.cos(a+.65)*.18];
     b.add(taperTube(THREE,[pp,hub],[.006,.0028],3,4),M.bark);
     for(let k2=0;k2<5;k2++){
      const fan=(k2-2)*.63,yaw=a+.65+fan,s=spec.leaf*t.scale*(1-.16*Math.abs(k2-2))*r.float(.70,1.03);
      const color=new THREE.Color(spec.color).lerp(new THREE.Color(0xffffff),.26).multiplyScalar(r.float(.76,1.16));
      set.push({m:geom.mat4(hub,[r.float(-.25,.18),yaw,fan*.13],[s,s,s]),color});
     }
     continue;
    }
    for(const side of [-1,1]){
     const yaw=a+side*r.float(.63,1.23),s=spec.leaf*t.scale*r.float(.72,1.35)*(1-.26*v);
     const c=new THREE.Color(spec.color).lerp(new THREE.Color(0xffffff),.27).multiplyScalar(r.float(.70,1.22));
     set.push({m:geom.mat4(pp,[r.float(-.53,.30),yaw,r.float(-.22,.22)],[s,s,s]),color:c});
    }
   }
  }
 }
 return tree;
}
