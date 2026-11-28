import {celestialReliefBand} from './carved-stone.js';
// Paired raised range buildings form a coherent attached sanctuary complex.
// The east range is better preserved; the west range has a missing end bay.
import {Masonry} from './masonry.js';
import {mosaicFrieze,stoneFret,cutStone} from './architectural-ornament.js';
import {solarMedallion} from './stonecraft.js';
export function sideChapels(ctx){
 const {THREE,M,geom,L}=ctx,o=new THREE.Group();
 for(const site of L.pavilions){
  const {x,z,w,d,base,preserved}=site,m=new Masonry(ctx,'Raised range '+site.id),b=new geom.Builder(),sign=Math.sign(x);
  const B=(m,W,H,D,X,Y,Z,rot=[0,0,0],v=.035)=>b.box(m,W,H,D,[X,Y,Z],rot,v);
  // The range faces outward along its long side, with the actual wall
  // architecture assembled in a local X/Y/Z frame then rotated in plan.
  const yaw=sign*Math.PI/2,cs=Math.cos(yaw),sn=Math.sin(yaw);
  const p=(a,y,c)=>[x+a*cs+c*sn,y,z-a*sn+c*cs];
  const S=(mat,a,y,c,W,H,D,v=0)=>m.stone(mat,...p(a,y,c),W,H,D,yaw,v);
  const W=(mat,a,y,c,len,H,thick,ang=0,damage=0)=>m.wall(mat,...p(a,y,c),len,H,thick,yaw+ang,damage,.62);
  const local=new geom.Builder(),face=w/2,pitch=d/4;
  const Q=(mat,W,H,D,X,Y,Z,rot=[0,0,0],v=.035)=>local.box(mat,W,H,D,[X,Y,Z],rot,v);
  for(let k=0;k<3;k++){
   const hh=base/3,ww=d+1.4-k*.47,dd=w+1.50-k*.47;
   S(k===1?M.ashlar:M.basalt,0,(k+.5)*hh,0,ww,hh-.016,dd);
   S(M.ashlar,0,(k+1)*hh-.085,0,ww+.38,.18,dd+.36);
  }
  S(M.ashlar,0,base+.08,0,d+.25,.19,w+.25);
  W(M.basalt,0,base+.18,-face+.62,d,5.35,1.22,0,.02);
  for(const side of [-1,1])W(M.ashlar,side*(d/2-.53),base+.18,0,w-.18,5.37,1.06,Math.PI/2,side===sign&&!preserved?.22:.03);
  for(let i=0;i<=4;i++){
   const xx=(i-2)*pitch,damage=!preserved&&i===4;
   const height=damage?3.15:5.25,pw=i===0||i===4?1.62:2.06;
   S(M.darkFrieze,xx,base+.41,face-.50,pw+.26,.43,1.77);
   S(M.ashlar,xx,base+.74,face-.50,pw+.19,.24,1.68);
   for(let k=0;k<Math.floor((height-.95)/.56);k++)S(M.ashlar,xx,base+1.02+k*.56,face-.50,pw,.55,1.45,.004);
   if(!damage){
    S(M.darkFrieze,xx,base+4.81,face-.48,pw+.30,.22,1.66);
    S(M.ashlar,xx,base+5.08,face-.46,pw+.44,.28,1.89);
   }
   Q(M.darkFrieze,pw*.75,Math.min(2.65,height-1),.19,xx,base+2.20,face+.23);
   Q(M.redPlaster,pw*.62,Math.min(2.44,height-1.2),.10,xx,base+2.20,face+.35);
   stoneFret(ctx,local,xx,base+2.66,face+.49,pw*.51,sign,M.ashlar);
   solarMedallion(ctx,local,xx,base+1.68,face+.45,pw*.24,M.ochre);
  }
  for(let bay=0;bay<4;bay++){
   if(!preserved&&bay===3)continue;
   const xx=(bay-1.5)*pitch;
   // Four corbelled open bays, with masonry progressively closing above
   // the 4.1 m high straight lower piers.
   for(let k=0;k<6;k++){
    const yy=base+4.04+k*.26,clear=Math.max(.08,pitch-2.15-k*.77),len=(pitch-clear)/2;
    for(const side of [-1,1])S(M.ashlar,xx+side*(clear/2+len/2),yy,face-.48,len+.012,.255,1.48);
   }
   const r=(pitch-2.1)/2;
   cutStone(ctx,local,[[-r-.21,0],[-r+.02,.36],[-r*.53,.95],[0,1.52],[r*.53,.95],[r-.02,.36],[r+.21,0],[r-.03,-.04],[r*.45,.75],[0,1.24],[-r*.45,.75],[-r+.03,-.04]],xx,base+3.79,face+.23,.23,M.darkFrieze,.025);
   solarMedallion(ctx,local,xx,base+5.45,face+.34,.41,M.ashlar);
  }
  const len=preserved?d:d-pitch,center=preserved?0:-pitch/2;
  // The deep corbelled vault is built from two inward-stepping stone banks.
  // No full-width slab closes the actual room at the springing level.
  for(let k=0;k<9;k++){
   const y=base+5.45+k*.34,inner=Math.max(.05,w-2.6-k*.93),sideW=(w-inner)/2;
   for(const side of [-1,1])S(M.basalt,center,y,side*(inner/2+sideW/2),len, .35,sideW+.04);
  }
  for(const [h,W,H,D,mat] of [[5.75,len+.35,.24,w+.40,M.darkFrieze],[5.99,len+.62,.21,w+.65,M.ashlar],[7.10,len+.33,.18,w+.30,M.darkFrieze],[7.33,len+.85,.27,w+.93,M.ashlar],[8.36,len+.12,.21,2.12,M.darkFrieze],[8.58,len+.40,.24,2.42,M.ashlar]]){
   S(mat,center,base+h,0,W,H,D);
  }
  // Rich upper mosaic band on the outward long facade, alternating
  // carved latticework and solar glyphs above the quieter structural wall.
  const n=preserved?4:3;
  for(let i=0;i<n;i++)celestialReliefBand(ctx,local,(i+.5-n/2)*len/n+center,base+6.52,face+.14,len/n-.09,.98,i);
  for(let i=0;i<Math.floor(len/.74);i++){
   const xx=center+(i+.5-Math.floor(len/.74)/2)*.74;
   Q(M.ashlar,.34,.24,.40,xx,base+7.08,face+.39);
  }
  // Low stepped perforated roof comb, shorter and more horizontal than
  // the main monument's tall astronomical crest.
  const combW=len*.78,combY=base+8.70,combDepth=1.27;
  const sh=new THREE.Shape(),pts=[[-combW/2,0],[combW/2,0],[combW/2,1.55],[combW*.38,1.55],[combW*.38,2.75],[combW*.22,2.75],[combW*.22,3.75],[-combW*.22,3.75],[-combW*.22,2.75],[-combW*.38,2.75],[-combW*.38,1.55],[-combW/2,1.55]];
  pts.forEach(([a,c],i)=>i?sh.lineTo(a,c):sh.moveTo(a,c));sh.closePath();
  for(const side of [-1,1]){
   const xx=side*combW*.28,ww=combW*.12;
   const h=new THREE.Path();h.moveTo(xx-ww/2,.36);h.lineTo(xx-ww/2,1.40);h.lineTo(xx,1.98);h.lineTo(xx+ww/2,1.40);h.lineTo(xx+ww/2,.36);h.closePath();sh.holes.push(h);
  }
  local.add(new THREE.ExtrudeGeometry(sh,{depth:combDepth,bevelEnabled:true,bevelSize:.042,bevelThickness:.042,bevelSegments:2}),M.basalt,geom.mat4([center,combY,-combDepth/2]));
  for(const [yy,ww] of [[1.55,combW+.40],[2.75,combW*.76+.40],[3.75,combW*.44+.36]])Q(M.ashlar,ww,.20,combDepth+.40,center,combY+yy,0);
  solarMedallion(ctx,local,center,combY+2.35,combDepth/2+.13,.96,M.ashlar);
  for(const side of [-1,1])stoneFret(ctx,local,center+side*combW*.14,combY+1.12,combDepth/2+.15,.92,side,M.paint);
  // Actual approach stair to an open front bay. The former south stair
  // faced a closed end wall. Keep the second staircase away from the fig.
  for(const bay of (preserved?[0,2]:[1])){
   const xx=(bay-1.5)*pitch,N=Math.ceil(base/.27),run=.32;
   for(let i=0;i<N;i++){
    const yy=(i+1)*base/N,zz=face+(N-i-.5)*run;
    S(M.ashlar,xx,yy-base/(2*N),zz,pitch*.67,base/N+.014,run+.022,.002);
    if(i>0)S(M.basalt,xx,yy*.5-.10,zz,pitch*.70,Math.max(.05,yy-.20),run+.026,0);
    for(const s of [-1,1])S(M.darkFrieze,xx+s*pitch*.37,yy+.13,zz,.42,.30,run+.025,0);
   }
  }
  b.addBuilder(local,geom.mat4([x,0,z],[0,yaw,0]));
  o.add(m.finish(),b.build({name:'Carved outer range facade '+site.id}));
 }
 o.name='Raised sanctuary range pavilions';return o;
}
