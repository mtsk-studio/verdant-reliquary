import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {random} from '../core/rng.js';
import {layer} from '../core/layer.js';
import {batch, branch, consolidate, mesh, petal} from '../core/geometry.js';
import {isCeremonial, isWet} from '../layout.js';

const TAU=Math.PI*2;
const greens=['#688849','#829a53','#a2ac62','#487354','#749e68','#7e9b7b'];

function compound(count, length, width, mode) {
  const pieces=[];
  for(let i=0;i<count;i++){
    const t=i/Math.max(1,count-1), phase=i*2.39996;
    const size=length*(.51+.49*Math.sin(Math.PI*t*.91+.1));
    const p=petal(size,width*(.55+.45*Math.sin(Math.PI*t)),size*(mode==='fern'?.18:.27),mode==='canopy'?3:6);
    if(mode==='fern'){
      const axis=(i%2?1:-1)*(.85+t*.29);
      p.rotateY(axis).translate(0,Math.sin(t*2.45)*.37,t*.91);
    } else {
      p.rotateX(-.14+Math.sin(i*1.77)*.45).rotateY(phase)
        .translate(Math.sin(phase)*t*length*.54,(t-.32)*length*.33,Math.cos(phase)*t*length*.54);
    }
    pieces.push(p);
  }
  const g=mergeGeometries(pieces);
  pieces.forEach(piece=>piece.dispose());
  return g;
}

function crownGeometry(quality) {
  const rng=random('crown geometry');
  const chunks=[];
  const branches=quality==='draft'?5:quality==='preview'?6:8;
  const leafCount=quality==='final'?8:5;
  for(let j=0;j<branches;j++){
    const a=j*2.399963, dist=j===0?0:rng.between(.34,.95);
    const center=[Math.cos(a)*dist,rng.between(-.24,.24)+(1-dist)*.28,Math.sin(a)*dist];
    for(let i=0;i<leafCount;i++){
      const s=rng.between(.29,.68), t=i*2.399963+a;
      const patch=petal(s,s*rng.between(.14,.23),s*.18,quality==='draft'?2:3)
        .rotateX(rng.between(-.52,.48)).rotateY(t)
        .translate(center[0]+rng.between(-.25,.25),center[1]+rng.between(-.13,.15),center[2]+rng.between(-.25,.25));
      chunks.push(patch);
    }
  }
  const result=mergeGeometries(chunks);
  chunks.forEach(geometry=>geometry.dispose());
  return result;
}
function orchid(g,m,p,scale,rotation) {
  const flower=new T.Group();
  flower.position.fromArray(p);
  flower.scale.setScalar(scale);
  flower.rotation.set(.03,rotation,-.13);
  g.add(flower);
  for(let i=0;i<5;i++){
    const angle=i/5*TAU;
    mesh(flower,petal(.38,.095,.093,11),m.petal,[0,0,0],[1,1,1],[.23,angle,0],false);
  }
  mesh(flower,petal(.31,.112,.14,12),m.lip,[0,.006,.01],[1,1,1],[.39,0,0],false);
  mesh(flower,new T.SphereGeometry(.043,12,8),m.amber,[0,.075,.035],[1,.73,1],undefined,false);
}

function growTree(g,m,rng,crowns,[x,y,z],height,radius,special=false) {
  const vx=rng.between(-1.8,1.8),vz=rng.between(-1.8,1.8);
  const fork=[x+vx,y+height*.64,z+vz];
  mesh(g,branch([[x,y-.42,z],[x+vx*.08,y+height*.17,z+vz*.16],fork,
    [x+vx*1.39,y+height*.91,z+vz*1.65],[x+vx,y+height,z+vz]],
    [radius*1.72,radius*.89,radius*.65,radius*.35,.095],special?13:8,special?26:13),m.bark);
  const arms=special?9:5;
  for(let j=0;j<arms;j++){
    const a=j*TAU/arms+rng.between(-.35,.35);
    const r=height*rng.between(.15,.35), dx=Math.sin(a)*r,dz=Math.cos(a)*r;
    const tip=[fork[0]+dx,y+height*rng.between(.73,1.11),fork[2]+dz];
    const mid=[fork[0]+dx*.52,y+height*.78,fork[2]+dz*.53];
    mesh(g,branch([fork,mid,tip],[radius*.42,radius*.20,.027],special?8:6,10),m.bark);
    const cluster=height*rng.between(.094,.18);
    for(let k=0;k<4;k++){
      const f=k/3, wing=k*2.39996;
      const p=[tip[0]+Math.cos(wing)*cluster*f,tip[1]+rng.between(-1.18,1.55),tip[2]+Math.sin(wing)*cluster*f];
      const s=cluster*rng.between(.62,1.07);
      crowns.push({p,s:[s,s*rng.between(.66,.95),s],r:[rng.between(-.2,.2),a+k*.59,rng.between(-.2,.2)],color:rng.pick(greens)});
    }
  }
  for(let j=0;j<3;j++){
    const s=height*.19;
    crowns.push({p:[x+vx+(j-1)*s*.7,y+height+j*.39,z+vz],s:[s,s,s],r:[.1,j*2,0],color:rng.pick(greens)});
  }
}

export async function build({materials:m,site,ground,rng,preset,quality}) {
  const result=layer('vegetation'),g=result.object;
  const crowns=[], understory=[], ferns=[], palms=[], reeds=[];
  for(const [tree,h,r] of [[site.tree,25.8,1.05],[site.secondTree,23.8,.88]]) {
    const [x,,z]=tree;
    growTree(g,m,rng,crowns,[x,ground(x,z),z],h,r,true);
  }
  for(let c=0;c<Math.floor(212*preset.foliage);c++){
    const x=rng.between(-93,89),z=rng.between(-93,85);
    if(isCeremonial(x,z)||isWet(x,z,1.09)||Math.hypot(x+20,z+10)<15 ||
       (z>22&&z<54&&Math.abs(x)<20)) continue;
    const y=ground(x,z);
    const h=rng.between(9,26);
    growTree(g,m,rng,crowns,[x,y,z],h,h*rng.between(.027,.044));
  }
  // Background canopy silhouettes use clusters without the branch and trunk workload.
  for(let i=0;i<Math.floor(370*preset.foliage);i++){
    const a=rng.next()*TAU, r=rng.between(63,105), x=Math.cos(a)*r,z=Math.sin(a)*r;
    const s=rng.between(3.3,8.5);
    crowns.push({p:[x,ground(x,z)+rng.between(8.5,18.5),z],
      s:[s,s*.7,s],r:[0,a,0],color:rng.pick(greens)});
  }
  const patches=[[-11,20],[5.2,23],[11.4,29],[-13,29],[-32,11],[-28,-13],[36,6],[14,-19],[-8,-26]];
  for(let i=0;i<Math.floor(1350*preset.foliage);i++){
    const [px,pz]=rng.pick(patches);
    const x=px+rng.between(-10,10),z=pz+rng.between(-9,9);
    if(isCeremonial(x,z)||isWet(x,z,.96)) continue;
    const size=rng.between(.29,1.37),y=ground(x,z);
    const item={p:[x,y+.07,z],s:[size,size,size],r:[rng.between(-.25,.23),rng.next()*TAU,rng.between(-.22,.22)],color:rng.pick(greens)};
    (i%3===0?understory:ferns).push(item);
  }
  for(const [x,z,h] of [[-32,15,11],[-30,24,13],[9.1,32,12],[36,14,11],[37,18,9],[16,-26,14],[-10,-27,11],[-37,-8,16],[-14,40,10]]){
    const y=ground(x,z),dx=1.5*Math.cos(x),dz=1.5*Math.sin(z);
    const tip=[x+dx,y+h,z+dz];
    mesh(g,branch([[x,y-.1,z],[x+dx*.23,y+h*.35,z+dz*.3],tip],[.35,.23,.16],8,18),m.bark);
    for(let j=0;j<10;j++){
      const s=rng.between(1.4,2.5);
      palms.push({p:tip,s:[s,s,s],r:[rng.between(-.67,.17),j/10*TAU,rng.between(-.21,.21)],color:rng.pick(greens)});
    }
  }
  for (const pool of [site.westPool,site.archivePool]) for(let i=0;i<110*preset.foliage;i++){
    const a=rng.next()*TAU,d=rng.between(.92,1.07),x=pool.x+Math.sin(a)*pool.rx*d,z=pool.z+Math.cos(a)*pool.rz*d;
    if(isCeremonial(x,z)) continue;
    const s=rng.between(.3,1.25);
    reeds.push({p:[x,Math.max(ground(x,z),pool.y-.3),z],s:[s,s,s],r:[-.88,a,.18],color:rng.pick(greens)});
  }
  const canopy=crownGeometry(quality);
  // Sector batches allow frustum culling of off-screen canopy.
  const sectors=new Map();
  for(const item of crowns){
    const key=Math.floor(item.p[0]/22)+':'+Math.floor(item.p[2]/22);
    if(!sectors.has(key)) sectors.set(key,[]);
    sectors.get(key).push(item);
  }
  for(const items of sectors.values()) batch(g,canopy,m.leaf,items,true);
  batch(g,compound(8,1.35,.188,'broad'),m.broad,understory);
  batch(g,compound(14,.49,.057,'fern'),m.fern,ferns);
  batch(g,compound(22,.68,.057,'fern'),m.broad,palms,true);
  batch(g,compound(5,.88,.047,'broad'),m.fern,reeds);
  const [ox,oy,oz]=site.orchid;
  const base=[ox-1.4,ground(ox-1.4,oz-.3),oz-.3];
  mesh(g,branch([base,[ox-.84,oy*.65,oz-.05],[ox-.29,oy-.34,oz],site.orchid],
    [.11,.068,.029,.013],7,19),m.root);
  for(let i=0;i<7;i++){
    const p=[ox-i*.23,oy-i*.105,oz-i*.075];
    orchid(g,m,p,1.02-i*.067,1.8+i*.19);
    mesh(g,petal(.74,.16,.12),m.broad,[p[0]-.07,p[1]-.16,p[2]],[1,1,1],[.47,i*2.39,0],false);
  }
  for(let i=0;i<18;i++){
    const [x,z]=rng.pick(patches);
    const xx=x+rng.between(-2,2),zz=z+rng.between(-2,2);
    if(!isWet(xx,zz)) orchid(g,m,[xx,ground(xx,zz)+.4,zz],rng.between(.5,.86),rng.next()*TAU);
  }
  const [lx,ly,lz]=site.canopyLeaf;
  const branchStart=[site.secondTree[0]+.7,ly+1.3,site.secondTree[2]-1];
  mesh(g,branch([branchStart,[lx-2,ly+.61,lz-.5],site.canopyLeaf],[.24,.125,.033],8,13),m.bark);
  for(let i=0;i<10;i++){
    mesh(g,petal(.81,.21,.14),m.broad,[lx-i*.24,ly+i*.044,lz-.04*i],[1,1,1],[-.1,i*2.399,.12],false);
  }
  const vineLeaves=[];
  function vine([x,y,z],length,phase,hero=false){
    const points=[];
    for(let j=0;j<8;j++){
      const u=j/7;
      points.push([x+Math.sin(u*6+phase)*.24,y-u*length,z+Math.sin(u*4+phase)*.15]);
    }
    mesh(g,branch(points,[hero?.043:.027,.026,.009],6,18),m.root);
    for(let j=1;j<points.length;j++){
      const scale=rng.between(.65,1.24)*(hero?1.3:1);
      vineLeaves.push({p:points[j],s:[scale,scale,scale],r:[.6,phase+j*2.5,j*.12],color:rng.pick(greens)});
    }
  }
  vine([site.vine[0],7.4,site.vine[2]],3.15,.9,true);
  result.finalize=({anchors})=>{
    for(const [x,y,z] of anchors.passageVines||[]) if(rng.next()<.74) {
      vine([x+rng.between(-.41,.41),y,z+.22],rng.between(1.8,4.1),rng.next()*TAU);
    }
    for(let i=0;i<44;i++){
      const x=rng.between(-9,9),z=rng.between(.45,1.03);
      vine([x,rng.between(12.1,12.7),z],rng.between(.6,3.1),rng.next()*TAU);
    }
    for(let i=0;i<26;i++) vine([-20+rng.between(-14,14),rng.between(10.1,12.4),-9.1],
      rng.between(.8,4.2),rng.next()*TAU);
    batch(g,petal(.38,.112,.09,7),m.broad,vineLeaves);
    consolidate(g);
  };
  Object.assign(result.anchors,{orchid:site.orchid,canopyLeaf:site.canopyLeaf,giantTree:site.tree});
  return result;
}
