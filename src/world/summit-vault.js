// The summit is an actual corbelled stone chamber roof rather than a stack
// of solid boxes. Each course has a central void until the cap closes it.
import {Masonry} from './masonry.js';
import {celestialReliefBand,stoneRibbon} from './carved-stone.js';
import {solarMedallion} from './stonecraft.js';
export const VAULT=Object.freeze(Array.from({length:9},(_,i)=>({y:32.18+i*.38,h:.38,w:26.8-i*.56,d:15.6-i*1.14,iw:22.1-i*.61,id:11.15-i*1.30})));
export function summitVault(ctx){
 const {THREE,M,geom,L}=ctx,z=L.sanctuary.z,m=new Masonry(ctx,'Summit corbel masonry'),b=new geom.Builder();
 const B=(mat,w,h,d,x,y,zz,rot=[0,0,0],bev=.035)=>b.box(mat,w,h,d,[x,y,zz],rot,bev);
 for(let k=0;k<VAULT.length;k++){
  const {y,h,w,d,iw,id}=VAULT[k],innerD=Math.max(.42,id),innerW=Math.max(.6,iw);
  const depth=(d-innerD)/2,width=(w-innerW)/2,mat=k%3===0?M.ashlar:M.basalt;
  for(const s of [-1,1]){
   const zz=z+s*(innerD/2+depth/2);
   const n=Math.ceil(w/1.36),cw=w/n;
   for(let j=0;j<n;j++)m.stone(mat,(j+.5-n/2)*cw,y+h/2,zz,cw-.018,h-.009,depth,0,.0015);
   const n2=Math.ceil(innerD/1.25),ch=innerD/n2;
   for(let j=0;j<n2;j++)m.stone(mat,s*(innerW/2+width/2),y+h/2,z+(j+.5-n2/2)*ch,width,h-.009,ch-.018,0,.0015);
  }
  // Layered limestone drip ledges are integral to the stepped roof courses.
  if(k===0||k===3||k===6){
   for(const s of [-1,1]){
    B(M.darkFrieze,w+.19,.13,.39,0,y+.085,z+s*(d/2+.10));
    B(M.ashlar,w+.34,.13,.52,0,y+.23,z+s*(d/2+.13));
    B(M.darkFrieze,.39,.13,d-.28,s*(w/2+.10),y+.085,z);
    B(M.ashlar,.52,.13,d-.22,s*(w/2+.13),y+.23,z);
   }
  }
 }
 // The roof's load is carried down through four stone banks. Narrow cap
 // spans the final small opening and seats the large stone screen.
 for(let k=0;k<2;k++)m.stone(k?M.ashlar:M.darkFrieze,0,35.68+k*.15,z-.32,22.1-k*.20,.16,5.95-k*.22,0,0);
 for(let side=0;side<4;side++){
  const yaw=side*Math.PI/2,local=new geom.Builder(),w=side%2?14.9:26.2,face=side%2?13.30:7.76,n=Math.floor(w/.84);
  for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*w/n;
   // Sculpted stepped corbel with a curved underside, embedded in the
   // outer springing course, projecting just below the drip edge.
   const sh=new THREE.Shape();
   const pts=[[-.26,-.26],[.25,-.26],[.25,-.05],[.37,.08],[.37,.28],[-.37,.28],[-.37,.06],[-.26,-.05]];
   pts.forEach(([a,c],j)=>j?sh.lineTo(a,c):sh.moveTo(a,c));sh.closePath();
   local.add(new THREE.ExtrudeGeometry(sh,{depth:.44,bevelEnabled:true,bevelSegments:2,bevelSize:.035,bevelThickness:.035}),M.ashlar,geom.mat4([x,32.31,face-.20]));
   local.box(M.darkFrieze,.24,.09,.075,[x,32.37,face+.26],[0,0,0],.012);
   if(i%2===0)local.box(M.ochre,.12,.13,.08,[x,32.51,face+.28],[0,0,0],.016);
  }
  b.addBuilder(local,geom.mat4([0,0,z],[0,yaw,0]));
 }
 // A recessed interior sanctuary, visible through the main corbel portal.
 // The existing rear masonry remains the load-bearing back wall.
 const back=z-4.67;
 for(const s of [-1,1]){
  const x=s*5.9;
  B(M.darkFrieze,3.65,5.10,.29,x,26.50,back);
  B(M.ashlar,3.22,4.66,.21,x,26.50,back+.18);
  for(const d of [-1,1]){
   B(M.basalt,.37,4.87,.47,x+d*1.72,26.52,back+.24);
   B(M.ashlar,.55,.21,.65,x+d*1.72,28.99,back+.27);
  }
  celestialReliefBand(ctx,b,x,28.30,back+.31,3.02,.90,s===1?1:0);
  solarMedallion(ctx,b,x,26.55,back+.35,.84,M.limestone);
 }
 // Stepped central interior recess, without enclosing the entrance.
 B(M.darkFrieze,5.24,6.32,.42,0,26.91,back-.05);
 B(M.basalt,4.56,5.53,.18,0,26.92,back+.21);
 for(const s of [-1,1]){
  for(let k=0;k<9;k++)m.stone(M.ashlar,s*2.34,23.72+k*.59,back+.19,.54,.58,.68,0,.002);
  for(let j=0;j<5;j++)B(M.ashlar,.62+j*.35,.37,.65,s*(2.32-j*.18),28.76+j*.35,back+.27);
 }
 B(M.ashlar,5.42,.24,.73,0,30.52,back+.22);
 solarMedallion(ctx,b,0,27.18,back+.36,1.20,M.ochre);
 for(let k=0;k<3;k++)B(k===1?M.darkFrieze:M.ashlar,4.5-k*.55,.26,2.7-k*.38,0,23.26+k*.26,back+1.13);
 const o=new THREE.Group();o.add(m.finish(),b.build({name:'Corbel vault carvings and interior solar recess'}));return o;
}
