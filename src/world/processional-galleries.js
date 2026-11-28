// Original precinct architecture: lower processional galleries articulated by
// actual corbel openings, raised porticoes, cut-stone mosaics and pilasters.
import {Masonry} from './masonry.js';
import {mosaicFrieze,stoneFret,cutStone} from './architectural-ornament.js';
import {solarMedallion} from './stonecraft.js';
export const GALLERY=Object.freeze({centerX:19.55,frontZ:5.25,depth:5.8,width:21.0,base:.48,bays:4});
export function galleryOpening(y){
 if(y<.72||y>5.05)return 0;
 return y<=3.58?3.14:Math.max(0,3.14*(5.05-y)/1.47);
}
export function processionalGalleries(ctx){
 const {THREE,M,geom,L}=ctx,m=new Masonry(ctx,'Lower ceremonial galleries'),o=new THREE.Group();
 const {centerX,frontZ,depth,width,base,bays}=GALLERY,cz=L.sanctuary.z+28+frontZ-depth/2,front=cz+depth/2;
 const pitch=width/bays;
 for(const side of [-1,1]){
  const x=side*centerX,b=new geom.Builder();
  const B=(mat,w,h,d,X,Y,Z,rot=[0,0,0],bev=.035)=>b.box(mat,w,h,d,[X,Y,Z],rot,bev);
  const cap=(mat,w,h,d,y,zz=cz)=>m.stone(mat,x,y,zz,w,h,d,0,0);
  cap(M.basalt,width+.70,.47,depth+.50,.24);
  cap(M.ashlar,width+.95,.18,depth+.70,.56);
  // Real rear wall, floor and lateral returns; the open front is supported
  // by independently built masonry piers and corbel courses.
  m.wall(M.basalt,x,.66,cz-depth/2+.40,width,4.42,.76,0,.015,.54);
  for(const sign of [-1,1])m.wall(M.ashlar,x+sign*(width/2-.32),.66,cz,depth-.35,4.46,.65,Math.PI/2,.02,.53);
  for(let j=0;j<=bays;j++){
   const px=x+(j-bays/2)*pitch;
   const w=j===0||j===bays?1.64:1.93;
   m.stone(M.darkFrieze,px,.82,front-.48,w+.30,.34,1.63,0,0);
   m.stone(M.ashlar,px,1.08,front-.48,w+.20,.21,1.54,0,0);
   for(let k=0;k<5;k++)m.stone(M.ashlar,px,1.25+(k+.5)*.43,front-.48,w,.424,1.33,0,.002);
   m.stone(M.darkFrieze,px,3.52,front-.48,w+.23,.18,1.53,0,0);
   m.stone(M.ashlar,px,3.69,front-.48,w+.39,.16,1.66,0,0);
   // Stacked square cut-stone pilaster ornament with recessed channel.
   B(M.darkFrieze,w*.66,1.75,.16,px,2.25,front+.22);
   B(M.redPlaster,w*.54,1.60,.10,px,2.25,front+.32);
   stoneFret(ctx,b,px,2.53,front+.43,w*.46,side,M.ashlar);
   solarMedallion(ctx,b,px,1.76,front+.40,w*.24,M.ochre);
   for(const s of [-1,1])B(M.ashlar,.11,1.77,.18,px+s*w*.36,2.25,front+.30);
  }
  for(let i=0;i<bays;i++){
   const px=x+(i+.5-bays/2)*pitch;
   for(let j=0;j<5;j++){
    const yy=3.78+j*.27,opening=galleryOpening(yy+.135),len=(pitch-opening)/2;
    for(const s of [-1,1])m.stone(M.ashlar,px+s*(opening/2+len/2),yy,front-.48,len+.025,.265,1.60,0,0);
   }
   // Arch relief follows and does not cover the real opening.
   const outline=[[-1.80,0],[-1.45,.30],[-.83,1.18],[0,1.50],[.83,1.18],[1.45,.30],[1.80,0],[1.57,-.06],[.63,1.01],[0,1.28],[-.63,1.01],[-1.57,-.06]];
   cutStone(ctx,b,outline,px,3.55,front+.30,.19,M.darkFrieze,.022);
   // Recessed room floor with individually cut flags.
   for(let u=0;u<4;u++)for(let v=0;v<5;v++)B(M.ashlar,pitch/4-.026,.10,depth/5-.024,px+(u-1.5)*pitch/4,.70,cz+(v-2)*depth/5);
   solarMedallion(ctx,b,px,5.22,front+.40,.34,M.ashlar);
  }
  // Stepped roof and continuous deep upper entablature; room interior
  // remains open below it. The two ranges end in taller pavilion shoulders.
  cap(M.darkFrieze,width+.70,.22,depth+.56,5.27);
  cap(M.ashlar,width+.98,.20,depth+.83,5.49);
  cap(M.basalt,width+.48,.81,depth+.16,5.97);
  for(let j=0;j<bays;j++)mosaicFrieze(ctx,b,x+(j+.5-bays/2)*pitch,5.97,front+.14,pitch-.05,.74,j);
  cap(M.darkFrieze,width+.78,.18,depth+.64,6.45);
  cap(M.ashlar,width+1.05,.23,depth+1.0,6.67);
  cap(M.basalt,width+.18,.19,depth+.12,6.90);
  for(let j=0;j<Math.floor(width/.78);j++){
   const xx=x+(j+.5-Math.floor(width/.78)/2)*.78;
   B(M.ashlar,.39,.27,.42,xx,6.37,front+.42);
  }
  for(const s of [-1,1]){
   const px=x+s*(width/2-1.22);
   B(M.basalt,2.70,.69,depth+.29,px,7.19,cz);
   B(M.ashlar,2.93,.19,depth+.55,px,7.64,cz);
   B(M.darkFrieze,2.35,.54,depth-.23,px,7.97,cz);
   B(M.ashlar,2.62,.18,depth+.01,px,8.32,cz);
   solarMedallion(ctx,b,px,7.94,front-.07,.32,M.ochre);
  }
  // Separate approach stairs align with the gallery bays.
  for(let j=0;j<3;j++)m.stone(M.ashlar,x,.10+(j+.5)*.20,front+1.32-j*.42,width-.60,.21,.48,0,0);
  o.add(b.build({name:'Corbel gallery cut-stone facade '+side}));
 }
 o.add(m.finish());o.name='Lower ceremonial gallery pair';return o;
}
