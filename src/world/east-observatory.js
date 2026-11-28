// East horizon observatory: a distinct stepped, open-sided astronomical
// tower with a stone meridian screen. All load paths and apertures are geometry.
import {Masonry} from './masonry.js';
import {cutStone,stoneFret} from './architectural-ornament.js';
import {celestialReliefBand,radialAshlarRing,feather} from './carved-stone.js';
import {solarMedallion} from './stonecraft.js';
export const EAST=Object.freeze({w:24,d:25,base:8.4,shaft:19.0,chamber:26.3,height:36.8});
export function eastObservatory(ctx,site){
 const {THREE,M,geom}=ctx,{x,z}=site,m=new Masonry(ctx,'Eastern meridian observatory'),b=new geom.Builder();
 const S=(mat,a,y,c,w,h,d,yaw=0)=>m.stone(mat,x+a,y,z+c,w,h,d,yaw,0);
 const B=(mat,w,h,d,a,y,c,rot=[0,0,0],bevel=.035)=>b.box(mat,w,h,d,[x+a,y,z+c],rot,bevel);
 // Three low platforms, each built from continuous bonded retaining courses.
 for(let k=0;k<3;k++){
  const y=k*2.8,w=24-k*2.8,d=25-k*2.8;
  m.platform(k===1?M.ashlar:M.basalt,x,y,z,w,d,2.66);
  S(M.darkFrieze,0,y+2.66,0,w+.24,.18,d+.24);
  S(M.ashlar,0,y+2.78,0,w+.52,.20,d+.52);
 }
 // Stair from court to upper landing with actual risers and side retaining banks.
 const n=32,run=.40,rise=8.4/n,front=19.4;
 for(let i=0;i<n;i++){
  const y=(i+1)*rise,c=front-i*run;
  S(M.ashlar,0,y-rise/2,c,6.1,rise+.013,run+.027);
  S(M.basalt,0,y*.5-.12,c,6.22,Math.max(.05,y-.24),run+.026);
  for(const s of [-1,1]){
   S(M.basalt,s*3.41,y*.5,c,.83,y+.45,run+.023);
   S(M.ashlar,s*3.41,y+.31,c,1.03,.23,run+.038);
  }
 }
 // Slightly tapering square shaft, alternating recessed vertical registers
 // and corner pilasters. Real chamber at its top, not a solid roof block.
 const y0=8.4,h=10.6,half=6.05;
 // Hollow load-bearing shaft with an accessible internal stair.
 for(let side=0;side<4;side++){
  const yaw=side*Math.PI/2,local=new geom.Builder(),c=Math.cos(yaw),s=Math.sin(yaw);
  const P=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c];
  for(let j=0;j<18;j++){
   const yy=y0+(j+.5)*h/18,face=half-j*.028,w=2*face;
   const pitch=w/9,shift=j%2?pitch*.5:0;
   for(let i=-1;i<9;i++){
    const aa=Math.max(-face,-face+i*pitch+shift),bb=Math.min(face,-face+(i+1)*pitch+shift);
    // Front doorway: solid side banks below and a true corbel closing
    // over the opening. The interior is not occupied by a solid core.
    const aperture=side===0&&yy<13.25?Math.min(1.52,Math.max(0,(13.25-yy)*1.35)):0;
    const spans=aperture>0?[[aa,Math.min(bb,-aperture)],[Math.max(aa,aperture),bb]]:[[aa,bb]];
    for(const [l,r] of spans)if(r-l>.09)m.stone(j%6===0?M.basalt:M.ashlar,...P((l+r)/2,yy,face-.54),r-l-.022,h/18-.012,1.20,yaw,0);
   }
  }
  for(const sign of [-1,1]){
   for(let j=0;j<15;j++){
    const yy=y0+(j+.5)*h/15,face=half-j*.034;
    local.box(M.ashlar,1.14-j*.018,h/15-.018,1.02,[sign*(face-.68),yy,face+.11],[0,0,0],.035);
   }
   for(const yy of [8.65,13.2,18.65]){
    const face=half-(yy-y0)*.048;
    local.box(M.darkFrieze,1.50,.21,1.31,[sign*(face-.68),yy,face+.18],[0,0,0],.035);
    local.box(M.ashlar,1.67,.18,1.43,[sign*(face-.68),yy+.20,face+.18],[0,0,0],.035);
   }
  }
  const face=half-.26;
  if(side===0){
   // Solid moulded entrance jambs on the masonry banks, actual opening
   // 3.04 m wide at the foot. Ornament stays outside its clear width.
   for(const sign of [-1,1]){
    local.box(M.darkFrieze,1.34,4.18,.26,[sign*2.34,10.83,face+.04],[0,0,0],.035);
    local.box(M.redPlaster,1.10,3.88,.12,[sign*2.34,10.83,face+.20],[0,0,0],.025);
    for(let j=0;j<4;j++)stoneFret(ctx,local,sign*2.34,9.47+j*.91,face+.30,.68,sign,j%2?M.ochre:M.ashlar);
    local.box(M.ashlar,.21,4.60,.46,[sign*1.72,10.69,face+.18],[0,0,0],.035);
   }
   for(let j=0;j<5;j++){
    const y=11.92+j*.28,clear=Math.max(.15,3.04-j*.63),len=(4.3-clear)/2;
    for(const sign of [-1,1])local.box(M.ashlar,len,.27,.49,[sign*(clear/2+len/2),y,face+.17],[0,0,0],.025);
   }
   celestialReliefBand(ctx,local,0,13.93,face+.17,4.46,.69,1);
   for(let j=0;j<3;j++)for(let k=0;k<3;k++){
    const xx=(k-1)*1.38,yy=14.75+j*.93;
    stoneFret(ctx,local,xx,yy,face+.16,.66,(j+k)%2?1:-1,j===1?M.paint:M.ashlar);
   }
  }else{
  // Recessed tall panel with an original stone lattice, inset within piers.

  local.box(M.darkFrieze,5.50,6.74,.34,[0,13.83,face-.19],[0,0,0],.035);
  local.box(M.redPlaster,4.97,6.20,.18,[0,13.83,face+.02],[0,0,0],.025);
  for(const sign of [-1,1]){
   local.box(M.ashlar,.24,6.64,.47,[sign*2.64,13.83,face+.11],[0,0,0],.035);
   local.box(M.ashlar,5.68,.25,.56,[0,13.83+sign*3.28,face+.11],[0,0,0],.035);
  }
  // Diamond lattice cut from individual interlocking stone blocks.
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   const xx=(i-1)*1.40,yy=11.63+j*1.42;
   const p=[[0,.57],[.59,0],[0,-.57],[-.59,0],[0,.35],[-.35,0],[0,-.35],[.35,0]];
   const outer=[[0,.59],[.59,0],[0,-.59],[-.59,0]];
   cutStone(ctx,local,outer,xx,yy,face+.15,.21,M.ashlar,.028);
   cutStone(ctx,local,outer.map(([a,b])=>[a*.70,b*.70]),xx,yy,face+.37,.065,M.darkFrieze,.014);
   stoneFret(ctx,local,xx,yy,face+.45,.43,(j+i)%2?1:-1,(i+j)%3===0?M.paint:M.ochre);
  }

  }
  celestialReliefBand(ctx,local,0,17.82,face+.16,7.48,1.0,side);
  for(let i=0;i<12;i++){
   const xx=(i-5.5)*.89;
   local.box(M.darkFrieze,.50,.38,.79,[xx,18.76,5.80],[0,0,0],.035);
   local.box(M.ashlar,.64,.23,.95,[xx,19.00,5.91],[0,0,0],.035);
  }
  b.addBuilder(local,geom.mat4([x,0,z],[0,yaw,0]));
 }
 // Four-sided open observation chamber. Deep corner piers carry corbel roof.
 // Four supported switchback flights climb around a central masonry
 // pier, with a real opening in the observation deck at the last flight.
 const flights=[
  {x:-3.35,z:3.30,dx:0,dz:-1},{x:-3.30,z:-3.35,dx:1,dz:0},
  {x:3.35,z:-3.30,dx:0,dz:1},{x:3.30,z:3.35,dx:-1,dz:0}
 ];
 const N=11,dy=11.30/(N*4),innerRun=.505,sw=1.60;
 S(M.basalt,0,13.82,0,2.8,10.86,2.8);
 for(let f=0;f<4;f++){
  const {x:ax,z:az,dx,dz}=flights[f],ybase=8.4+f*N*dy;
  for(let j=0;j<N;j++){
   const y=ybase+(j+1)*dy,xx=ax+dx*(j+.5)*innerRun,zz=az+dz*(j+.5)*innerRun;
   S(M.basalt,xx,(8.4+y)/2,zz,dx?innerRun+.018:sw,y-8.4,dz?innerRun+.018:sw);
   S(M.ashlar,xx,y-.045,zz,dx?innerRun+.035:sw+.06,.09,dz?innerRun+.035:sw+.06);
  }
  const xx=ax+dx*(N*innerRun+.44),zz=az+dz*(N*innerRun+.44),y=ybase+N*dy;
  S(M.basalt,xx,(8.4+y)/2,zz,1.68,y-8.4,1.68);
  S(M.ashlar,xx,y-.045,zz,1.74,.09,1.74);
 }
 // Four perimeter slabs form a deck around the final approach hatch.
 for(const [y,w,h,mat] of [[19.06,13.1,.22,M.darkFrieze],[19.34,13.5,.34,M.ashlar],[19.62,12.5,.22,M.basalt]]){
  const hlf=w/2,ax=-4.7,bx=3.90,az=1.95,bz=4.55;
  for(const [l,r,lo,hi] of [[-hlf,ax,-hlf,hlf],[bx,hlf,-hlf,hlf],[ax,bx,-hlf,az],[ax,bx,bz,hlf]])S(mat,(l+r)/2,y,(lo+hi)/2,r-l,h,hi-lo);
 }
 // Low stone rail protects the deck's stair hatch on its long edge.
 for(let i=0;i<9;i++)S(M.ashlar,-4.36+i*.91,20.04,1.72,.32,.72,.42);
 S(M.ashlar,-.72,20.43,1.72,8.10,.18,.53);
 for(const a of [-1,1])for(const c of [-1,1]){
  const xx=a*4.40,zz=c*4.40;
  S(M.darkFrieze,xx,19.93,zz,2.65,.38,2.65);
  S(M.ashlar,xx,20.26,zz,2.32,.27,2.32);
  for(let j=0;j<9;j++)S(M.ashlar,xx,20.63+j*.46,zz,1.98,.45,1.98);
  S(M.darkFrieze,xx,24.89,zz,2.37,.27,2.37);
  S(M.ashlar,xx,25.19,zz,2.79,.33,2.79);
 }
 // Stone balustrade with uninterrupted central aperture in each direction.
 for(let side=0;side<4;side++){
  const yaw=side*Math.PI/2,local=new geom.Builder(),c=Math.cos(yaw),s=Math.sin(yaw);
  const P=(a,y,d)=>[x+a*c+d*s,y,z-a*s+d*c];
  for(const sign of [-1,1]){
   for(let j=0;j<3;j++){
    const xx=sign*(2.70+j*.58);
    m.stone(M.ashlar,...P(xx,20.27,5.2),.34,1.05,.46,yaw,0);
   }
   m.stone(M.darkFrieze,...P(sign*3.28,19.93,5.2),2.11,.25,.69,yaw,0);
   m.stone(M.ashlar,...P(sign*3.28,20.92,5.2),2.11,.19,.72,yaw,0);
  }
  for(let j=0;j<5;j++){
   const yy=24.54+j*.34,clear=6.72-j*1.20,len=(10.5-clear)/2;
   for(const sign of [-1,1])m.stone(M.ashlar,...P(sign*(clear/2+len/2),yy,4.76),len+.025,.33,1.43,yaw,0);
  }
  const r=3.35;
  cutStone(ctx,local,[[-r-.22,0],[-r+.07,.40],[-r*.55,1.20],[0,1.85],[r*.55,1.20],[r-.07,.40],[r+.22,0],[r-.05,-.12],[r*.45,.98],[0,1.60],[-r*.45,.98],[-r+.05,-.12]],0,24.23,5.51,.34,M.darkFrieze,.035);
  celestialReliefBand(ctx,local,0,26.20,5.65,10.65,.88,side);
  b.addBuilder(local,geom.mat4([x,0,z],[0,yaw,0]));
 }
 // The upper roof is made of inward-stepping stone banks, leaving a real
 // vault until the narrow cap. Four stepped cornice layers are exposed.
 for(let k=0;k<8;k++){
  const yy=26.82+k*.46,outer=12.1-k*.73,inner=Math.max(.32,9.15-k*1.38),bank=(outer-inner)/2;
  for(const s of [-1,1]){
   S(k%3===0?M.ashlar:M.basalt,0,yy,s*(inner/2+bank/2),outer,.45,bank);
   S(k%3===0?M.ashlar:M.basalt,s*(inner/2+bank/2),yy,0,bank,.45,inner+.03);
  }
  if(k%2===0)for(const s of [-1,1]){
   B(M.ashlar,outer+.48,.13,.46,0,yy+.20,s*(outer/2+.11));
   B(M.ashlar,.46,.13,outer-.05,s*(outer/2+.11),yy+.20,0);
  }
 }
 S(M.ashlar,0,30.51,0,7.06,.30,7.06);
 // A thick perforated meridian screen with one real crescent opening
 // and an asymmetric broken upper shoulder. Distinct from main solar crest.
 const shape=new THREE.Shape(),outline=[[-3.45,0],[3.45,0],[3.45,2.0],[2.8,2.0],[2.8,3.85],[1.98,3.85],[1.98,5.5],[.62,5.5],[.62,6.25],[-1.12,6.25],[-1.12,5.48],[-2.5,5.48],[-2.5,3.5],[-3.45,3.5]];
 outline.forEach(([a,c],i)=>i?shape.lineTo(a,c):shape.moveTo(a,c));shape.closePath();
 const hole=new THREE.Path();hole.absarc(0,3.0,1.60,0,Math.PI*2,true);shape.holes.push(hole);
 b.add(new THREE.ExtrudeGeometry(shape,{depth:1.19,bevelEnabled:true,bevelSize:.045,bevelThickness:.045,bevelSegments:2}),M.basalt,geom.mat4([x,30.68,z-.595]));
 radialAshlarRing(ctx,b,x,33.68,z+.66,1.60);
 // Meridian pointer attached at the bottom of the aperture.
 cutStone(ctx,b,[[-.31,0],[.31,0],[.16,1.83],[0,2.44],[-.16,1.83]],x,32.08,z+.59,.42,M.ochre,.035);
 for(const s of [-1,1]){
  for(let j=0;j<5;j++)feather(ctx,b,x+s*(2.10+j*.17),31.16+j*.35,z+.67,.64,s*.48,j%3===0?M.paint:M.ashlar);
 }
 celestialReliefBand(ctx,b,x,31.46,z+.65,3.10,.80,1);
 for(const [w,y] of [[7.15,30.79],[6.10,32.68],[4.8,34.53],[3.5,36.18],[1.92,36.94]]){
  // Only cap the shoulders: do not bridge the astronomical aperture.
  if(y>35.5||y<31.0)B(M.ashlar,w,.19,1.64,-.20,y,0);
 }
 const o=new THREE.Group();o.name='Eastern meridian observatory';o.add(m.finish(),b.build({name:'Eastern meridian carved architecture'}));return o;
}
