import {taperTube,blade} from './botany.js';
import {Masonry,relief} from './masonry.js';
export function architecturalDetail(ctx){
 const {THREE,M,geom,L}=ctx,b=new geom.Builder(),m=new Masonry(ctx,'Architectural detail'),r=ctx.rng('sanctuary/detail/v2'),z=L.sanctuary.z;
 const stone=(w,h,d,p,rot=[0,0,0],mat=M.limestone,bevel=.05)=>b.box(mat,w,h,d,p,rot,bevel);
 // A pierced roof comb and projecting sculptural cornices distinguish the skyline.
 for(const side of [-1,1]){
  for(let i=0;i<13;i++){
   const x=-10.8+i*1.8;
   stone(1.14,.45,1.1,[x,32.15,z+7.95],[0,0,0],M.basalt);
   stone(.75,.36,.65,[x,31.77,z+8.05],[0,0,0],M.paint);
  }
  for(let i=0;i<11;i++){
   const zz=z-5.5+i*1.15;
   stone(.6,.5,.82,[side*12.6,31.95,zz],[0,0,0],M.limestone);
  }
  for(let i=0;i<6;i++){
   const x=side*(1.5+i*1.35);
   const h=5.1-i*.55;
   stone(.75,h,.82,[x,35.65+h/2,z-.9],[0,0,0],M.basalt);
   stone(.91,.22,1.05,[x,35.65+h,z-.9],[0,0,0],M.limestone);
  }
  stone(7.6,.55,1.25,[side*4.7,36.2,z-.9],[0,0,0],M.paint);
 }
 stone(2.5,5.9,1.25,[0,38.5,z-.9],[0,0,0],M.limestone,.13);
 relief(ctx,b,0,39.6,z-.18,1.05,M.copper);
 for(let i=0;i<5;i++){
  const w=60-i*9,d=49-i*7,y=5.8+i*3.4;
  // Narrow alternating key-fret bands and individually chipped cornice blocks.
  for(let x=-w/2+.7;x<w/2-.7;x+=.92){
   if(Math.abs(x)<7.5||r.chance(.08))continue;
   const zz=z+d/2+.92;
   stone(.88,.27,.24,[x,y+2.64,zz],[0,0,r.float(-.06,.06)],M.limestone,.025);
   if(Math.round(x/.92)%2===0){
    stone(.52,.13,.11,[x,y+2.38,zz+.16],[0,0,0],M.paint,.012);
    stone(.13,.26,.11,[x+.20,y+2.25,zz+.16],[0,0,0],M.paint,.012);
   }
  }
  for(const side of [-1,1]){
   // Sculpted pilasters reinforce the corners of each terrace.
   const x=side*(w/2-.85),zz=z+d/2+.82;
   stone(1.6,2.75,.55,[x,y+1.42,zz],[0,0,0],M.basalt);
   for(let j=0;j<3;j++)stone(1.77,.22,.78,[x,y+.24+j*1.15,zz],[0,0,0],M.limestone);
   // Weathered ledges with attached vines, varying in length and leaf orientation.
   for(let j=0;j<6;j++){
    const xx=side*r.float(w*.22,w*.46),top=y+3.23,len=r.float(.65,2.85),phase=r.float(0,6.28);
    const pts=Array.from({length:9},(_,k)=>{const t=k/8;return [xx+.18*Math.sin(t*8+phase),top-t*len,zz+.55+.09*Math.cos(t*5)];});
    b.add(taperTube(THREE,pts,[.037,.023,.007],14,6),M.root);
    for(let k=1;k<8;k++){
     const pp=pts[k],sz=r.float(.18,.38);
     b.add(blade(THREE,5,1.2),M.leaf,geom.mat4(pp,[r.float(-1.1,.2),k*2.4,.2],[sz,sz,sz]));
    }
   }
  }
 }
 // Stylised serpent heads at the feet of the processional staircase: carved brow,
 // jaw, nostril, layered scales and eyes instead of a simple rectangular rail.
 for(const s of [-1,1]){
   const x=s*7.25,zz=z+37.5;
   const head=new geom.RoundedBoxGeometry(2.55,1.68,2.9,4,.34);
   b.add(head,M.basalt,geom.mat4([x,1.06,zz]));
   stone(2.5,.40,2.8,[x,.38,zz+.12],[0,0,0],M.limestone,.15);
   stone(2.1,.21,.24,[x,.76,zz+1.38],[0,0,0],M.basalt,.06);
   for(let j=0;j<5;j++)stone(.19,.25,.20,[x-.8+j*.4,.71,zz+1.52],[0,0,0],M.limestone,.03);
   for(const side of [-1,1]){
     b.add(new THREE.SphereGeometry(.30,16,10),M.paint,geom.mat4([x+side*.78,1.4,zz+1.20],[0,0,0],[1,1,.56]));
     b.add(new THREE.SphereGeometry(.12,12,8),M.basalt,geom.mat4([x+side*.78,1.4,zz+1.36],[0,0,0],[1,1,.5]));
     stone(.88,.28,.37,[x+side*.78,1.72,zz+1.13],[0,0,side*.18],M.limestone,.08);
   }
   for(let j=0;j<7;j++){
    const y=1.7+j*.3,z2=zz-1-j*.48;
    stone(1.75,.28,.52,[x,y,z2],[.3,0,0],j%2?M.basalt:M.paint,.06);
   }
 }
 return b.build({name:'Carved cornices, roof comb, serpents and vines'});
}
