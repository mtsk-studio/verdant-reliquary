// One continuous stair geometry, with an unobstructed route from the plaza
// to the summit landing. Its support stays above the underground reliquary.
import {Masonry} from './masonry.js';
import {solarMedallion} from './stonecraft.js';
import {encodeStoneFaceUV} from '../core/stone-face-uv.js';
export const STAIR=Object.freeze({n:54,rise:23.1/54,run:.55,startZ:40.45,width:11.8});
export function stairStep(i,z){return {y:(i+1)*STAIR.rise,z:z+STAIR.startZ-(i+.5)*STAIR.run};}
export function processionalStair(ctx){
 const {THREE,M,geom,L}=ctx,z=L.sanctuary.z,m=new Masonry(ctx,'Continuous processional stair'),b=new geom.Builder();
 const B=(mat,w,h,d,x,y,zz,rot=[0,0,0],bevel=.035)=>b.box(mat,w,h,d,[x,y,zz],rot,bevel);
 const r=ctx.rng('stair spall v10');
 function wornTread(w,h,d,x,y,z,damage,seed,severe){
  const g=new THREE.BoxGeometry(w,h,d,24,8,12),p=g.attributes.position;
  const c=r.float(-.34,.34)*w,spread=r.float(.14,.36)*w;const notchW=w*(.22+.18*damage),notchC=c*.75;
  for(let j=0;j<p.count;j++){
   const X=p.getX(j),Y=p.getY(j),Z=p.getZ(j),u=X/w,v=Y/h+.5,f=Z/d+.5;
   const jag=.68+.20*Math.sin(u*81+seed)+.12*Math.cos(u*137-seed);
   const patch=Math.exp(-Math.pow((X-c)/spread,4))*jag;
   const front=Math.pow(Math.max(0,f),5),upper=Math.pow(Math.max(0,v),3);
   const micro=.003*Math.sin(u*89+f*17+seed)*Math.cos(f*34-u*47),loss=damage*patch;
   let YY=Y-upper*(front*(.012+loss*.105)+micro),ZZ=Z-front*upper*(.008+loss*.17)+micro*front;
   if(severe){
    // Piecewise fracture plane: triangular fragments chipped from the top-front corner.
    // Asymmetric jagged notch leaves a continuous rear tread and lower bearing face.
    const offset=(X-notchC)/notchW,flank=Math.max(0,1-Math.abs(offset+.085*Math.sin(u*96+seed)));
    const strength=Math.min(1,flank*1.65);
    const bevel=.19*strength,cut=.32*strength;
    const plane=1-Math.max(0,1-(v+f-1.05)/.95);
    const active=Math.max(0,Math.min(1,(plane-.22)/.78));
    YY-=bevel*active*(.83+.17*Math.sin(u*57+seed));
    ZZ-=cut*active*(.86+.14*Math.cos(u*69-seed));
   }
   p.setXYZ(j,X,YY,ZZ);
  }
  g.computeVertexNormals();const solid=g.toNonIndexed();encodeStoneFaceUV(solid,Math.round(seed));b.add(solid,M.ashlar,geom.mat4([x,y,z]));
 }
 for(let i=0;i<STAIR.n;i++){
  const {y,z:zz}=stairStep(i,z),h=STAIR.rise;
  // The forward apron is solid to the ground; farther back support sits
  // above the substructure roof, not inside the reliquary passage.
  const floor=zz>z+27?0:5.80;
  if(y-h>floor+.04)m.stone(M.basalt,0,(floor+y-h)/2,zz,13.0,y-h-floor,STAIR.run+.018,0,0);
  const n=8,cw=STAIR.width/n;
  for(let k=0;k<n;k++){
   const x=(k+.5-n/2)*cw,damage=r.chance(.29)?r.float(.47,1):r.float(.025,.17);
   const severe=(i>1&&i<49&&((k===1&&i%9===3)||(k===6&&i%11===5)||(k===3&&i%13===8)||(damage>.85&&r.chance(.26))));
   wornTread(cw-.018,h-.008,STAIR.run+.041,x,y-h/2,zz,damage,i*9+k*1.77,severe);
   if((severe||damage>.72)&&Math.abs(x)>3.6&&r.chance(.75)){
    const sz=r.float(.075,severe?.19:.105),g=new THREE.DodecahedronGeometry(sz,0);
    b.add(g,M.basalt,geom.mat4([x+r.float(-.34,.34),y+sz*.40,zz+r.float(-.13,.12)],[r.float(0,3),r.float(0,3),r.float(0,3)],[1.35,.48,.74]));
   }
  }
  for(const side of [-1,1]){
   const x=side*6.68;
   if(y>floor+.1)m.stone(M.basalt,x,(y+floor)/2,zz,1.46,y-floor,STAIR.run+.02,0,0);
   m.stone(M.ashlar,x,y+.20,zz,1.52,.40,STAIR.run+.025,0,0);
   if(i%3===0){const a=Math.atan2(STAIR.rise,STAIR.run);B(M.darkFrieze,1.70,.13,3*Math.hypot(STAIR.run,STAIR.rise)+.025,x,y+.83,zz-STAIR.run,[a,0,0],.025);}
   if(i%6===0){
    B(M.redPlaster,.15,.35,.35,x+side*.78,y-.35,zz);
   }
  }
 }
 // A broad, unobstructed upper landing ties the stair to the shrine threshold.
 m.stone(M.ashlar,0,23.02,z+9.28,14.3,.24,4.0,0,0);
 const o=new THREE.Group();o.add(m.finish(),b.build({name:'Carved stair balustrade termini'}));return o;
}
