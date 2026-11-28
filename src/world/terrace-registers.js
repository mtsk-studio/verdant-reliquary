// Original talud/tablero-inspired facade. Deeply recessed relief registers
// and battered lower courses create a stronger material and shadow hierarchy.
import {glyphPanel,solarMedallion} from './stonecraft.js';
export function terraceRegisters(ctx){
 const {THREE,M,geom,L}=ctx,b=new geom.Builder(),z=L.sanctuary.z,r=ctx.rng('terrace registers r18');
 const box=(m,w,h,d,x,y,zz,rot=[0,0,0],bev=.025)=>b.box(m,w,h,d,[x,y,zz],rot,bev);
 function faceBlock(w,h,depth){
  const sh=new THREE.Shape();sh.moveTo(-depth*.25,0);sh.lineTo(depth,0);sh.lineTo(depth*.31,h);sh.lineTo(-depth*.25,h);sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:true,bevelSegments:1,bevelSize:.025,bevelThickness:.025});
  // x is originally profile depth, z extrusion length; convert to world front.
  g.rotateY(-Math.PI/2);g.translate(w/2,-h/2,0);return g;
 }
 for(let k=0;k<5;k++){
  const w=60-k*9,d=49-k*7,y=5.8+k*3.4,zz=z+d/2+.91;
  for(const side of [-1,1]){
   const min=7.65,max=w/2-.6;if(max<=min)continue;
   const len=max-min,mid=side*(min+len/2),N=Math.ceil(len/1.6),cw=len/N;
   for(let i=0;i<N;i++){
    const xx=side*(min+(i+.5)*cw);
    b.add(faceBlock(cw*.98,.73,.36),M.basalt,geom.mat4([xx,y+.38,zz]));
    if(r.chance(.08))continue;
    box(M.limestone,cw*.98,.13,.30,xx,y+.87,zz+.21);
    box(M.paint,cw*.98,.13,.19,xx,y+2.43,zz+.13);
   }
   box(M.basalt,len,.25,.48,mid,y+2.78,zz+.16);
   box(M.limestone,len,.18,.57,mid,y+2.99,zz+.20);
   // Deliberately sparse patches of original coloured pigment in sheltered recesses.
   for(let i=0;i<Math.floor(len/2.5);i++){
    const xx=side*(min+1.25+i*2.5);
    if(r.chance(.24))continue;
    box(M.ochre,.92,.20,.055,xx,y+2.18,zz+.09,[0,0,0],.012);
    box(M.ochre,.20,.47,.055,xx+.36,y+1.91,zz+.09,[0,0,0],.012);
   }
  }
 }
 // Solid stone stair pylons give the approach a ceremonial focal point.
 for(const s of [-1,1]){
  const x=s*8.35,zz=z+37.1;
  for(let j=0;j<3;j++)box(j%2?M.limestone:M.basalt,2.45-j*.34,.25,2.22-j*.29,x,.15+j*.25,zz);
  box(M.basalt,1.45,3.5,1.35,x,2.40,zz,[0,0,s*.025],.12);
  box(M.limestone,1.75,.33,1.58,x,4.24,zz,[0,0,0],.07);
  solarMedallion(ctx,b,x,3.35,zz+.70,.54,M.limestone);
  glyphPanel(ctx,b,{x,y:1.92,z:zz+.68,w:1.22,h:1.08,seed:70+s});
 }
 return b.build({name:'Battered terrace registers and ceremonial pylons'});
}
