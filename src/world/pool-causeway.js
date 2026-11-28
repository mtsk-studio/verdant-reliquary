// Original corbelled limestone causeway, spanning the west reflecting pool.
// Deck and pier positions are driven by the pool layout rather than camera tricks.
import {taperTube,blade} from './botany.js';
export function poolCauseway(ctx){
 const {THREE,M,geom,L}=ctx,b=new geom.Builder(),r=ctx.rng('causeway r26');
 const p=L.pools[0],z=p.z+9.5,x0=p.x-p.w/2-1,x1=p.x+p.w/2+1;
 const deckY=x=>1.18+1.28*Math.sin(Math.PI*(x-x0)/(x1-x0));
 const width=3.65;
 const stone=(m,w,h,d,x,y,zz,rot=[0,0,0],bev=.04)=>b.box(m,w,h,d,[x,y,zz],rot,bev);
 // Four immersed piers with stepped corbels that narrow the arch openings.
 const piers=[x0,x0+(x1-x0)/3,x0+2*(x1-x0)/3,x1];
 for(const x of piers){
  const h=deckY(x)-.30;
  stone(M.wet,2.45,1.18,width+.68,x,-.65,z);
  stone(M.basalt,1.65,h+.25,width+.16,x,h/2-.30,z);
  for(let j=0;j<3;j++){
   const yy=h-.62+j*.23;
   stone(j===2?M.limestone:M.wet,1.98+j*.62,.25,width+.26+j*.12,x,yy,z);
  }
 }
 const n=38,dx=(x1-x0)/n;
 for(let i=0;i<n;i++){
  const x=x0+(i+.5)*dx,y=deckY(x),a=Math.atan2(deckY(x+.05)-deckY(x-.05),.10);
  stone(M.basalt,dx*1.018,.38,width,x,y-.23,z,[0,0,a],.035);
  for(let j=0;j<3;j++){
   const zz=z+(j-1)*1.12;
   stone((i+j)%7===0?M.wet:M.limestone,dx*.97,.12,1.10,x,y+.03+r.float(-.014,.013),zz,[0,0,a],.018);
  }
  for(const s of [-1,1]){
   const zz=z+s*(width/2-.18);
   stone(M.wet,dx*1.02,.15,.43,x,y+.15,zz,[0,0,a],.025);
   if((i%2===0)&&!r.chance(.18)){
    stone(M.basalt,.42,.61,.41,x,y+.48,zz,[0,0,r.float(-.025,.025)],.047);
    stone(M.limestone,.57,.13,.58,x,y+.84,zz,[0,0,a],.036);
   }
   if(i%2===1&&!r.chance(.29)){
    stone(M.limestone,dx*1.65,.18,.39,x,y+.82,zz,[0,0,a],.028);
   }
  }
 }
 // End steps settle into the banks. The approach is deliberately weathered.
 for(const s of [-1,1])for(let i=0;i<4;i++){
  const x=(s<0?x0:x1)+s*(i+.5)*.48;
  const y=Math.max(.10,1.12-i*.26);
  stone(M.limestone,.50,.28,width+.10,x,y-.10,z,[0,0,r.float(-.018,.018)],.03);
 }
 // Small attached vines, growing from joints at the sides.
 for(let i=0;i<20;i++){
  const x=r.float(x0+1,x1-1),s=r.chance(.5)?-1:1,zz=z+s*width/2,y=deckY(x)+.12,h=r.float(.4,1.4);
  const pts=[[x,y,zz],[x+.16,y-h*.28,zz+s*.12],[x-.09,y-h*.70,zz+s*.16],[x+.22,y-h,zz+s*.11]];
  b.add(taperTube(THREE,pts,[.025,.017,.006],13,6),M.root);
  for(let k=1;k<pts.length;k++)b.add(blade(THREE,6,1.4),M.leaf,geom.mat4(pts[k],[r.float(-.5,.5),r.float(0,6.28),r.float(-.5,.5)],[.29,.29,.29]));
 }
 return b.build({name:'Corbelled pool causeway'});
}
