// Cut-stone mosaic reliefs, built as a coherent assembly of individually
// bevelled stones, inset channels and smaller carved accents.
import {carvedRidge} from './carved-stone.js';
export function mosaicPanel(ctx,width,height,kind='bird',mirror=1){
 const {THREE,M,geom}=ctx,b=new geom.Builder(),X=width/2,Y=height/2;
 const poly=(pts,z,d,mat=M.ashlar,bev=.012)=>{
  const sh=new THREE.Shape();pts.forEach(([x,y],i)=>i?sh.lineTo(x*X*mirror,y*Y):sh.moveTo(x*X*mirror,y*Y));sh.closePath();
  b.add(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:bev,bevelThickness:bev*.65,bevelSegments:2,curveSegments:8}),mat,geom.mat4([0,0,z]));
 };
 const rect=(x,y,w,h,z,d,mat,bev=.012)=>poly([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],z,d,mat,bev);
 const diamond=(x,y,w,h,z,d,mat)=>poly([[x,y+h/2],[x+w/2,y],[x,y-h/2],[x-w/2,y]],z,d,mat,.008);
 const bezel=(x,y,rx,ry,z,d,mat)=>{
  const sh=new THREE.Shape();sh.absellipse(x*X*mirror,y*Y,rx*X,ry*Y,0,Math.PI*2,false);
  const h=new THREE.Path();h.absellipse(x*X*mirror,y*Y,rx*X*.66,ry*Y*.66,0,Math.PI*2,true);sh.holes.push(h);
  b.add(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:.009,bevelThickness:.006,bevelSegments:2,curveSegments:24}),mat,geom.mat4([0,0,z]));
 };
 const boss=(x,y,rx,ry,z,mat)=>b.add(new THREE.SphereGeometry(1,20,12),mat,geom.mat4([x*X*mirror,y*Y,z],[0,0,0],[rx*X,ry*Y,.065]));
 const plume=(x,y,len,w,a,z,mat)=>{
  const c=Math.cos(a),s=Math.sin(a),p=(u,v)=>[x+u*c-v*s,y+u*s+v*c];
  poly([p(-w*.42,0),p(w*.42,0),p(w*.50,len*.38),p(w*.28,len*.78),p(0,len),p(-w*.28,len*.78),p(-w*.50,len*.38)],z,.055,mat,.009);
  const q=[p(0,len*.08),p(0,len*.42),p(0,len*.81)].map(([a,c])=>[a*X*mirror,c*Y]);
  b.add(carvedRidge(THREE,q,.011,.018,5),M.ashlar,geom.mat4([0,0,z+.054]));
  for(let j=0;j<3;j++)for(const s of [-1,1]){
   const t=.19+j*.18;poly([p(0,len*t),p(s*w*.29,len*(t+.12)),p(s*w*.32,len*(t+.09)),p(0,len*(t-.025))],z+.058,.012,M.darkFrieze,.002);
  }
 };
 const fret=(x,y,size,z,mat)=>{
  const p=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5],[-.5,.27],[.27,.27],[.27,-.27],[-.26,-.27],[-.26,.07],[.07,.07],[.07,-.10],[-.10,-.10],[-.10,-.13],[.15,-.13],[.15,.17],[-.37,.17],[-.37,-.37],[-.5,-.37]];
  poly(p.map(([a,c])=>[x+a*size,y+c*size*X/Y]),z,.045,mat,.005);
 };
 // Stone frame, recessed ochre ground and individual geometric bead course.
 rect(0,0,1.99,1.99,0,.055,M.basalt);
 rect(0,0,1.75,1.75,.057,.035,M.redPlaster);
 for(const s of [-1,1]){
  rect(s*.93,0,.11,1.93,.05,.095,M.ashlar);
  rect(0,s*.93,1.80,.11,.05,.095,M.ashlar);
  for(let j=0;j<10;j++){
   const u=(j-4.5)*.17;
   diamond(s*.83,u,.064,.071,.095,.036,j%3===0?M.paint:M.ashlar);
   diamond(u,s*.83,.073,.060,.095,.036,j%3===0?M.ochre:M.ashlar);
  }
 }
 if(kind==='sky'){
  poly([[-.58,.48],[-.42,.70],[.42,.70],[.58,.48],[.53,-.24],[.30,-.52],[-.30,-.52],[-.53,-.24]],.091,.085,M.basalt,.017);
  for(const s of [-1,1]){
   poly([[s*.08,.30],[s*.46,.36],[s*.55,.08],[s*.45,-.17],[s*.15,-.17],[s*.08,-.02]],.176,.092,M.ashlar,.018);
   poly([[s*.13,-.14],[s*.47,-.14],[s*.49,-.28],[s*.29,-.40],[s*.10,-.28]],.176,.081,M.ashlar);
   bezel(s*.30,.20,.218,.17,.267,.060,M.ochre);
   bezel(s*.30,.20,.154,.122,.328,.041,M.ashlar);
   boss(s*.30,.20,.070,.069,.340,M.darkFrieze);
   boss(s*.30,.20,.028,.028,.397,M.paint);
   bezel(s*.61,.02,.15,.17,.13,.072,M.ashlar);
   bezel(s*.61,.02,.10,.113,.202,.043,M.paint);
   boss(s*.61,.02,.041,.044,.23,M.ochre);
   poly([[s*.07,.36],[s*.13,.52],[s*.52,.51],[s*.59,.36],[s*.39,.32],[s*.32,.40],[s*.14,.40]],.173,.095,M.ashlar,.014);
   for(let j=0;j<3;j++)plume(s*(.14+j*.16),.57,.19,.11,-s*.16,.182,j%2?M.paint:M.ashlar);
   fret(s*.40,-.48,.20,.13,M.ochre);
  }
  poly([[-.13,.37],[.13,.37],[.19,-.08],[.15,-.19],[-.15,-.19],[-.19,-.08]],.178,.160,M.ashlar,.018);
  for(const s of [-1,1])rect(s*.105,-.125,.047,.043,.34,.022,M.darkFrieze,.006);
  poly([[-.35,-.23],[.35,-.23],[.38,-.34],[.24,-.47],[-.24,-.47],[-.38,-.34]],.177,.09,M.ashlar,.012);
  rect(0,-.31,.51,.073,.267,.027,M.darkFrieze);
  for(let i=0;i<5;i++)rect((i-2)*.091,-.31,.065,.063,.294,.025,M.ashlar,.005);
  diamond(0,-.66,.37,.27,.092,.085,M.ashlar);bezel(0,-.66,.11,.085,.18,.04,M.paint);
 }else if(kind==='bird'){
  poly([[-.43,.32],[-.35,.55],[-.10,.66],[.13,.53],[.17,.29],[.02,.10],[.20,.06],[.47,.02],[.60,-.18],[.39,-.40],[.12,-.49],[-.19,-.35],[-.25,-.09],[-.18,.17],[-.44,.18]],.092,.11,M.ashlar,.018);
  poly([[-.42,.39],[-.67,.28],[-.65,.13],[-.52,.11],[-.43,.22],[-.24,.26],[-.25,.42]],.119,.112,M.ochre,.014);
  poly([[-.65,.14],[-.49,.10],[-.37,.18],[-.49,.23]],.12,.081,M.ashlar,.009);
  bezel(-.20,.40,.16,.12,.202,.063,M.darkFrieze);
  bezel(-.20,.40,.12,.088,.265,.042,M.ashlar);boss(-.20,.40,.057,.052,.305,M.paint);
  for(let j=0;j<5;j++)plume(-.13+j*.12,.55-j*.02,.23,.10,-.32-j*.10,.13,j%2?M.paint:M.ashlar);
  poly([[-.11,.06],[.22,.17],[.46,.02],[.53,-.16],[.32,-.35],[.05,-.30],[-.13,-.12]],.202,.075,M.ochre);
  for(let j=0;j<6;j++)plume(-.02+j*.060,-.10-j*.023,.33+.01*j,.115,-1.82+j*.06,.279,j%3===0?M.paint:M.ashlar);
  for(let j=0;j<4;j++)plume(.16+j*.085,-.34+j*.02,.36,.10,2.92-j*.14,.12,j%2?M.ashlar:M.ochre);
  for(const s of [-1,1]){
   rect(s*.12,-.48,.067,.16,.10,.05,M.ashlar);
   rect(s*.12-.05,-.57,.16,.059,.10,.05,M.ashlar);
  }
  fret(-.57,-.57,.28,.092,M.ashlar);fret(.53,.56,.26,.092,M.paint);
 }else{
  // Interlocking angled scutes follow a broad S-shaped body, with a
  // recessed channel and secondary inset stone chevrons.
  const path=[[-.46,-.54],[-.21,-.64],[.12,-.59],[.37,-.42],[.35,-.19],[.08,-.05],[-.27,-.07],[-.46,.10],[-.39,.34],[-.13,.46],[.20,.43],[.39,.27]];
  for(let i=0;i<path.length-1;i++){
   const [a,c]=path[i],[x,y]=path[i+1],dx=x-a,dy=y-c,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
   const w=.136,pts=[[a+nx*w,c+ny*w],[x+nx*w,y+ny*w],[x-nx*w,y-ny*w],[a-nx*w,c-ny*w]];
   poly(pts,.095,.10,i%3===0?M.ochre:M.ashlar,.023);
   const mx=(a+x)/2,my=(c+y)/2;
   diamond(mx,my,.15,.115,.207,.036,i%3===0?M.paint:M.darkFrieze);
   diamond(mx,my,.074,.058,.244,.025,M.ashlar);
  }
  poly([[.20,.46],[.31,.62],[.54,.63],[.70,.48],[.63,.30],[.46,.25],[.28,.29]],.096,.13,M.ashlar,.016);
  poly([[.39,.39],[.60,.44],[.74,.35],[.72,.27],[.49,.23],[.38,.28]],.135,.13,M.ochre,.014);
  bezel(.49,.49,.11,.087,.228,.062,M.darkFrieze);
  bezel(.49,.49,.082,.063,.291,.034,M.ashlar);boss(.49,.49,.036,.030,.32,M.paint);
  rect(.65,.34,.055,.045,.267,.026,M.darkFrieze,.006);
  for(let j=0;j<4;j++)poly([[.42+j*.067,.26],[.47+j*.067,.26],[.445+j*.067,.18]],.151,.061,M.ashlar,.006);
  for(let j=0;j<4;j++)plume(.27+j*.106,.60,.19,.105,-.32+j*.13,.12,j%2?M.paint:M.ashlar);
  bezel(-.46,-.54,.13,.105,.18,.06,M.ashlar);boss(-.46,-.54,.059,.05,.22,M.paint);
  fret(-.62,.58,.23,.095,M.ochre);fret(.62,-.61,.23,.095,M.ashlar);
 }
 return b.build({name:'Cut-stone '+kind+' relief mosaic'});
}
