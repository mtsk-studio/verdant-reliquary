// A fictional corbel-vaulted solar sanctuary facade with sculpted roof comb,
// deep door surrounds, articulated cornices and individually carved plaques.
import {glyphPanel,solarMedallion} from './stonecraft.js';
import {taperTube} from './botany.js';
export function summitPortal(ctx){
 const {THREE,M,geom,L}=ctx,b=new geom.Builder(),z=L.sanctuary.z,r=ctx.rng('summit facade v4');
 const box=(m,w,h,d,x,y,zz,rot=[0,0,0],bvl=.04)=>b.box(m,w,h,d,[x,y,zz],rot,bvl);
 function contour(points,x,y,zz,s,mat,depth=.12){
  const sh=new THREE.Shape();points.forEach(([a,c],i)=>i?sh.lineTo(a*s,c*s):sh.moveTo(a*s,c*s));sh.closePath();
  b.add(new THREE.ExtrudeGeometry(sh,{depth:s*depth,bevelEnabled:true,bevelSize:s*.025,bevelThickness:s*.025,bevelSegments:2}),mat,geom.mat4([x,y,zz]));
 }
 // Layered battered summit facade, heavy lintel and stepped jamb mouldings.
 const zz=z+7.22;
 for(const x of [-10.7,-5.0,5.0,10.7]){
  for(let j=0;j<4;j++){
   const y=24.15+j*1.53;
   box(M.basalt,1.92,.22,.65,x,y,zz,[0,0,0],.045);
   box(M.limestone,1.55,.145,.68,x,y+.21,zz+.09,[0,0,0],.032);
   contour([[-.46,-.45],[.46,-.45],[.58,-.14],[.39,.08],[.58,.40],[-.58,.40],[-.39,.08],[-.58,-.14]],x,y+.88,zz+.32,1.06,M.limestone,.10);
   solarMedallion(ctx,b,x,y+.88,zz+.47,.25,M.basalt);
  }
 }
 for(let k=0;k<5;k++){
  const yy=32.62+k*.39,w=25.1-k*.48;
  box(k%2?M.basalt:M.limestone,w,.26,15.4-k*.39,0,yy,z,[0,0,0],.04);
  for(let i=0;i<Math.floor(w/1.0);i++){
   const x=(i+.5-Math.floor(w)/2);
   if(r.chance(.09))continue;
   box(k%2?M.limestone:M.paint,.72,.17,.34,x,yy+.04,z+(15.4-k*.39)/2+.1,[0,0,0],.025);
  }
 }
 // Central stepped openwork comb: three tiers with an elaborate raised sun-mask.
 // The comb is deliberately asymmetrical where masonry has failed.
 for(let k=0;k<4;k++){
  const y=35.95+k*.78,w=17.1-k*3.55;
  box(M.basalt,w,.72,1.15,0,y,z-1.0,[0,0,0],.055);
  box(M.limestone,w+.25,.16,1.38,0,y+.39,z-1.0,[0,0,0],.03);
  for(let i=0;i<Math.floor(w/1.2);i++){
   const x=(i+.5-Math.floor(w/1.2)/2)*1.2;
   if(Math.abs(x)<2.6||r.chance(.15))continue;
   contour([[-.45,-.26],[-.1,-.26],[-.1,-.06],[.33,-.06],[.33,.11],[.45,.11],[.45,.33],[-.45,.33]],x,y,z-.31,.78,M.limestone,.12);
  }
 }
 const cy=38.1,front=z-.10;
 // Sculpted, layered stylized mask, drawn from fictional ceremonial motifs.
 contour([[-2.2,-1.0],[-1.65,-1.0],[-1.65,-1.65],[1.65,-1.65],[1.65,-1.0],[2.2,-1.0],[2.2,.9],[1.5,1.6],[-1.5,1.6],[-2.2,.9]],0,cy,front,1,M.limestone,.24);
 for(const side of [-1,1]){
  const x=side*.88;
  contour([[-.72,0],[-.48,.43],[.48,.43],[.72,0],[.43,-.30],[-.43,-.30]],x,cy+.26,front+.24,1,M.basalt,.16);
  contour([[-.48,0],[0,.25],[.48,0],[0,-.21]],x,cy+.26,front+.42,1,M.paint,.09);
  b.add(new THREE.SphereGeometry(.19,20,12),M.basalt,geom.mat4([x,cy+.26,front+.56],[0,0,0],[1,1,.55]));
  box(M.limestone,1.53,.29,.51,x,cy+.83,front+.31,[0,0,side*.13],.075);
  for(let j=0;j<4;j++){box(M.limestone,.28,.55,.37,side*(1.62+j*.17),cy-1.02+j*.32,front+.34,[0,0,side*.20],.055);}
 }
 box(M.limestone,.62,.95,.65,0,cy-.03,front+.39,[.20,0,0],.13);
 contour([[-.86,.11],[.86,.11],[.62,-.25],[-.62,-.25]],0,cy-.77,front+.32,1,M.basalt,.15);
 for(let i=0;i<6;i++)box(M.limestone,.17,.22,.25,(i-2.5)*.23,cy-.73,front+.51,[0,0,0],.038);
 solarMedallion(ctx,b,0,cy+1.46,front+.38,.51,M.copper);
 // Radiating stone feathers and curled scroll accents, not a plain rectangular cap.
 for(let i=0;i<17;i++){
  const a=(i-8)*.143,x=Math.sin(a)*2.2,y=cy+Math.cos(a)*2.10;
  contour([[-.22,-.35],[.22,-.35],[.29,.15],[.12,.77],[-.12,.77],[-.29,.15]],x,y,front-.04,1,i%4===0?M.paint:M.limestone,.18);
 }
 return b.build({name:'Corbel shrine and sculpted solar roof mask'});
}
