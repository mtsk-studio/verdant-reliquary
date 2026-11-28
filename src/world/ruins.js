import {ceremonialApproach} from './ceremonial-approach.js';
import {inscriptionWeathering} from './inscription-weathering.js';
import { Masonry,relief } from './masonry.js';
export async function build(ctx){
 const {THREE,M,geom,L}=ctx;const m=new Masonry(ctx,'Ruined ceremonial buildings'), b=new geom.Builder(),r=ctx.rng('ruins');
 // Inscription pillar at shot one, independent of the gate opening.
 m.stone(M.basalt,-1.4,2.1,85.5,1.6,4.2,.8,0,0);
 relief(ctx,b,-1.4,3.2,85.875,.57,M.inscription);
 for(let y=1;y<2.6;y+=.49)relief(ctx,b,-1.4,y,85.94,.18,M.paint);
 // West courtyard low retaining wall broken by a colossal fig root.
 m.wall(M.limestone,-39,0,42,22,4,1.65,Math.PI/2,.32);
 // These reliefs belong on the EAST (+X) wall face, not on a Z-facing plane.
 // Mount each one onto the stone course nearest the desired location; place only
 // where the backing course exists. Base penetrates stone by 3cm.
 const retaining=m.batches.get(M.limestone).filter(a=>Math.abs(a.m.elements[12]+39)<.05&&Math.abs(a.m.elements[13]-2.5)<.5);
 for(let i=0;i<5;i++){
  const target=35+i*3, block=retaining.slice().sort((a,b)=>Math.abs(a.m.elements[14]-target)-Math.abs(b.m.elements[14]-target))[0];
  if(!block||Math.abs(block.m.elements[14]-target)>1.1)continue;
  const z=block.m.elements[14],y=block.m.elements[13],back=new geom.Builder();
  relief(ctx,back,0,0,0,.57,M.inscription);
  // Recessed rectangular stone seat spans the medallion and intersects wall.
  b.box(M.basalt,.16,1.22,1.29,[-38.19,y,z],[0,0,0],.025);
  b.addBuilder(back,geom.mat4([-38.13,y,z],[0,Math.PI/2,0]));
 }
 // Drowned archive: columns rise out of the pool; incomplete rear chamber.
 for(let i=0;i<5;i++)for(const x of [32,54]){
   const z=-3+i*7.5;
   // Retain a single structurally supported architrave per row; no detached remnants.
   const randomH=r.float(5,8),h=i<2?7.4:randomH;
   m.column(M.wet,x,-2.4,z,h,.9);
   if(i===1)m.stone(M.limestone,x,5.30,z-3.75,2.15,.55,8.7,0,0);
 }
 // The original 6.7 m wall is restored. Erosion only lowers the skyline;
 // no random holes inside lower load-bearing courses.
 const wallM=new Masonry(ctx,'East archive supported ancient wall');
 const length=26,rows=11,cw=length/16,ch=6.7/rows;
 const skyline=[10,11,11,10,9,9,10,11,11,10,10,8,9,10,11,11];
 const heightAtU=u=>skyline[Math.max(0,Math.min(15,Math.floor((u+length/2)/cw)))];
 let supported=[[-13,13]];
 for(let j=0;j<rows;j++){
  const next=[],shift=j%2?cw*.5:0;
  for(let i=-1;i<16;i++){
   const a=Math.max(-13,-13+i*cw+shift),b=Math.min(13,-13+(i+1)*cw+shift);
   if(b-a<.05)continue;
   const u=(a+b)*.5;
   if(j>=Math.min(heightAtU(a+.025),heightAtU(b-.025)))continue;
   const bearing=supported.reduce((s,[lo,hi])=>s+Math.max(0,Math.min(b,hi)-Math.max(a,lo)),0);
   if(bearing<(b-a)*.57||!supported.some(([lo,hi])=>u>=lo&&u<=hi))continue;
   next.push([a,b]);
   wallM.stone(M.wet,43+u,-2+(j+.5)*ch,-7,(b-a)*.997,ch*1.012,1.50,0,.002);
   if(b-a>cw*.9&&((j===6&&Math.abs(u+4.1)<.85)||(j===7&&Math.abs(u-5.7)<.85)||(j===5&&Math.abs(u-1.6)<.85)))wallM.batches.get(M.wet).at(-1).variant=5;
  }
  supported=next;
 }
 // Broad embedded foundation under the lowest course.
 wallM.stone(M.basalt,43,-2.37,-7,26.25,.78,1.83,0,0);
 // Flanking secondary stepped shrines, towers and open-air courts.
 for(const [x,z] of [[-73,62],[75,66]]){
   for(let i=0;i<3;i++)m.platform(M.basalt,x,i*2.4,z,19-i*4,18-i*4,2.3);
   for(const a of [-1,1])m.column(M.limestone,x+a*3,7.2,z+2,4.2,.75);
   m.wall(M.basalt,x,7.2,z-3,8,4.1,1.3,0,.28);
   m.stone(M.limestone,x,11.6,z,9,.65,8,0,.03);
 }
 // Broken mosaic paving, original alternating stepped pattern.
 const pathR=ctx.rng('R109 irregular worn processional pavement'),mossR=ctx.rng('R110 paving joints'),jointMoss=[];
 let zz=8.05;
 while(zz<79.7){
  const depth=Math.min(79.7-zz,pathR.float(1.2,2.25));if(depth<.15)break;
  let xx=-6.9;
  while(xx<6.9){
   const width=Math.min(6.9-xx,pathR.float(.85,1.72));if(width<.12)break;
   const x=xx+width*.5,z=zz+depth*.5,edge=Math.abs(x)>5.7;
   const damaged=pathR.chance(.065+(edge?.055:0));
   const gap=pathR.float(.018,.055);
   if(!damaged){
    const unused=pathR.chance(.22),y=.105+pathR.float(-.035,.032),h=.16+pathR.float(-.025,.025),yaw=pathR.float(-.018,.018);
    // Slabs sit in a continuous soil bed; variation is in the exposed top.
    m.stone(M.paving,x,y,z,width-gap,h,depth-gap,yaw,.019);
    for(let k=0;k<8;k++)if(mossR.chance(edge?.68:.31)){
     const side=mossR.chance(.5),mx=side?xx+mossR.float(.015,.065):xx+width*mossR.float(.10,.92),mz=side?zz+depth*mossR.float(.08,.92):zz+mossR.float(.015,.07);
     const s=mossR.float(.035,.115);
     jointMoss.push(geom.mat4([mx,Math.max(.015,y-h*.43),mz],[0,mossR.float(0,6.28),0],[s,s*.28,s*mossR.float(.7,1.5)]));
    }
   }
   else if(pathR.chance(.68)){
    m.stone(M.paving,x-width*.16,.065,z-depth*.15,width*.59,.12,depth*.58,pathR.float(-.12,.12),.06);
    if(pathR.chance(.65))m.stone(M.basalt,x+width*.22,.035,z+depth*.22,width*.24,.08,depth*.27,pathR.float(-.24,.24),.07);
   }
   xx+=width;
  }
  zz+=depth;
 }
 const object=new THREE.Group();object.add(wallM.finish(),m.finish(),b.build({name:'Ruins inscriptions'}),inscriptionWeathering(ctx),ceremonialApproach(ctx));if(jointMoss.length)object.add(geom.instanced(new THREE.IcosahedronGeometry(1,1),M.moss,jointMoss,{castShadow:true}));return {object};
}
