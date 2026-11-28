import {celestialReliefBand} from './carved-stone.js';
import {stoneFret,mosaicFrieze,cutStone} from './architectural-ornament.js';
import {solarMedallion} from './stonecraft.js';
// Original fictional Chenes-inspired earth/sky portal: two carved stone cheeks
// and a continuous brow above the real doorway. Nothing fills the aperture.
export function shrineMask(ctx){
 const {THREE,geom,M,L}=ctx,z=L.sanctuary.z+8.35;
 const group=new THREE.Group();group.name='Monumental sculpted shrine portal';
 const frame=new geom.Builder();
 const smooth=(a,b,t)=>{const v=Math.max(0,Math.min(1,(t-a)/(b-a)));return v*v*(3-2*v)};
 const gauss=(x,y,cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
 const ring=(x,y,cx,cy,rx,ry,r,thick)=>Math.exp(-(((Math.hypot((x-cx)/rx,(y-cy)/ry)-r)/thick)**2));
 const stone=new THREE.Color(0xd4c4a7),red=new THREE.Color(0xb07852),green=new THREE.Color(0x6b8b79),dark=new THREE.Color(0x777b69);
 const col=new THREE.Color();
 const sqr=(x,y,cx,cy,rx,ry)=>Math.pow(Math.pow(Math.abs((x-cx)/rx),3.5)+Math.pow(Math.abs((y-cy)/ry),3.5),1/3.5);
 const rib=(q,r,w)=>Math.exp(-(((q-r)/w)**2));
 const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
 const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v};
 // Planar signed-distance bevels give each stone motif a readable silhouette
 // and tool-cut edge instead of a smooth Gaussian or floating primitive.
 function polygon(x,y,points,bevel=.032){
  let inside=false,d2=Infinity;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
   const [ax,ay]=points[j],[bx,by]=points[i],dx=bx-ax,dy=by-ay;
   if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
   const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
   d2=Math.min(d2,(x-ax-t*dx)**2+(y-ay-t*dy)**2);
  }
  return smooth(-bevel,bevel,(inside?1:-1)*Math.sqrt(d2));
 }
 const headOutline=[[-.83,.36],[-.61,.49],[-.41,.50],[-.37,.70],[.23,.70],[.61,.51],[.72,.24],[.57,-.05],[.62,-.32],[.34,-.53],[-.08,-.53],[-.10,-.31],[-.61,-.28],[-.78,-.09],[-.64,.09],[-.84,.16]];
 const snoutOutline=[[-.87,.16],[-.80,.34],[-.54,.34],[-.40,.22],[-.35,.02],[-.62,.02],[-.84,-.04]];
 const browOutline=[[-.46,.48],[-.28,.65],[.31,.65],[.52,.46],[.31,.39],[-.24,.46]];
 const jawOutline=[[-.82,-.13],[-.58,-.24],[-.21,-.24],[.12,-.18],[.37,-.31],[.18,-.43],[-.31,-.39],[-.70,-.32]];
 const neckOutline=[[-.05,-.42],[.47,-.35],[.67,-.58],[.56,-.83],[-.43,-.83],[-.45,-.61]];
 const neckSpiral=[[-.32,-.71],[-.32,-.57],[.48,-.57],[.48,-.76],[.07,-.76],[.07,-.68],[.33,-.68],[.33,-.63],[-.17,-.63],[-.17,-.71]];
 for(const side of [-1,1]){
  const width=3.9,height=6.65,x0=side*4.7,y0=27.22;
  const g=new THREE.PlaneGeometry(width,height,128,160),p=g.attributes.position,c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
   const x=side*p.getX(i)/(width*.5),y=p.getY(i)/(height*.5);
   const edge=smooth(0,.12,1-Math.max(Math.abs(x),Math.abs(y)));
   // Beveled serpent mask: an intentional, legible side-facing snout,
   // cut eyelid, articulated brow, incised mouth and geometric neck scroll.
   const head=polygon(x,y,headOutline,.038),snout=polygon(x,y,snoutOutline,.035);
   const brow=polygon(x,y,browOutline,.030),jaw=polygon(x,y,jawOutline,.027);
   const neck=polygon(x,y,neckOutline,.032),spiral=polygon(x,y,neckSpiral,.013);
   const qe=Math.pow(Math.pow(Math.abs((x-.065)/.34),2.7)+Math.pow(Math.abs((y-.32)/.135),2.7),1/2.7);
   const lid=rib(qe,1.08,.075),eyeInside=1-smooth(.60,.95,qe); const innerLid=rib(qe,.75,.065); const outerLid=rib(qe,1.32,.065);
   const iris=gauss(x,y,.015,.32,.085,.074)*eyeInside;
   const pupil=gauss(x,y,-.006,.32,.038,.073)*eyeInside;
   const nostril=gauss(x,y,-.70,.19,.060,.040)*snout;
   const mouth=polygon(x,y,[[-.84,-.055],[-.34,-.055],[.10,-.13],[.18,-.18],[-.28,-.19],[-.71,-.15]],.017);
   let tooth=0;
   for(let j=0;j<4;j++){
    const xx=-.63+j*.17;
    tooth=Math.max(tooth,polygon(x,y,[[xx-.048,-.04],[xx+.048,-.04],[xx,-.145]],.011));
   }
   let plume=0,plumeRidge=0;
   for(let j=0;j<5;j++){
    const xx=-.34+j*.23,yy=.70+Math.sin(j*.75)*.08;
    const f=polygon(x,y,[[xx-.09,yy-.065],[xx+.08,yy-.065],[xx+.13,yy+.12],[xx+.01,yy+.21],[xx-.13,yy+.12]],.023);
    plume=Math.max(plume,f);plumeRidge=Math.max(plumeRidge,f*gauss(x,y,xx,yy+.08,.027,.15));
   }
   const border=rib(sqr(x,y,0,0,.89,.90),1,.029);
   const w=noise(x*8+side*7,y*10),pits=Math.pow(Math.max(0,noise(x*54+side*19,y*62)-.68),1.4);
   const joint=rib(Math.abs(Math.sin((y+.013*Math.sin(x*12.)+.03)*Math.PI*5.5)),0,.037)*(.55+.45*noise(x*10,y*7));
   const damage=.010*(noise(x*19+side*19,y*23)-.5)+.005*(noise(x*39,y*46+side*11)-.5)-.035*pits;
   const relief=.075+.185*head+.235*snout+.205*brow+.145*jaw+.13*neck+.19*spiral+.18*plume+.065*plumeRidge+.16*lid+.075*outerLid+.04*innerLid-.105*eyeInside+.10*iris-.10*pupil-.14*nostril-.14*mouth+.16*tooth+.065*border+damage-.028*joint;
   p.setZ(i,Math.max(.021,relief*edge));
   col.copy(stone).lerp(red,Math.min(.52,.30*head+.36*brow+.24*jaw));
   col.lerp(green,Math.min(.68,.58*plume+.50*spiral+.20*lid)*(.50+.50*w));
   col.lerp(dark,Math.min(.74,.56*pupil+.52*nostril+.60*mouth*(1-tooth)+.16*eyeInside+.22*joint));
   col.lerp(new THREE.Color(0xe0cfab),Math.min(.60,.48*tooth+.24*lid));
   const wear=.85+.15*w-.20*pits;
   col.multiplyScalar(wear);c.set([col.r,col.g,col.b],i*3);
  }
  g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,M.sculptureFace);mesh.name='sculpted cheek '+side;mesh.position.set(x0,y0,z);
  mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
  frame.box(M.basalt,width+.12,height+.12,.86,[x0,y0,z-.43],[0,0,0],.07);
  // Stepped outer mouldings and deeply inset central jamb.
  frame.box(M.limestone,.24,6.78,.68,[side*6.75,y0,z+.18],[0,0,0],.06);
  frame.box(M.paint,.18,6.51,.46,[side*6.49,y0,z+.18],[0,0,0],.04);
  frame.box(M.limestone,.29,5.78,.77,[side*2.62,26.65,z+.12],[0,0,0],.07);
  frame.box(M.basalt,4.20,.48,.95,[x0,23.95,z+.05],[0,0,0],.07);
  frame.box(M.ochre,4.05,.20,.60,[x0,24.24,z+.13],[0,0,0],.035);
  // Monumental projecting canines flank the doorway, outside its clear width.
  const sh=new THREE.Shape();sh.moveTo(-.42,.45);sh.lineTo(.42,.45);sh.quadraticCurveTo(.37,-.15,0,-1.02);sh.quadraticCurveTo(-.37,-.15,-.42,.45);
  const fang=new THREE.ExtrudeGeometry(sh,{depth:.57,bevelEnabled:true,bevelSize:.09,bevelThickness:.09,bevelSegments:3,curveSegments:12});
  frame.add(fang,M.limestone,geom.mat4([side*2.93,29.83,z+.20]));
 }
 // The central lintel bears an original winged sun motif instead of another
 // repeated small medallion. The underside stays above the passage.
 frame.box(M.basalt,13.55,1.53,1.05,[0,31.20,z-.06],[0,0,0],.07);
 frame.box(M.ochre,13.30,.31,.76,[0,31.91,z+.37],[0,0,0],.04);
 frame.box(M.limestone,13.60,.19,.86,[0,32.12,z+.33],[0,0,0],.045);
 frame.box(M.paint,12.90,.17,.71,[0,30.54,z+.36],[0,0,0],.035);
 celestialReliefBand(ctx,frame,0,31.22,z+.47,12.65,1.14,1);
 // Real projecting stepped corbel stones frame the open upper doorway.
 for(const side of [-1,1]){
  for(let i=0;i<5;i++){
   const width=.46+i*.28,y=28.23+i*.43,xx=side*(2.56-width*.5);
   frame.box(i%2===0?M.ashlar:M.darkFrieze,width,.42,.78,[xx,y,z+.21],[0,0,0],.035);
   if(i<4)stoneFret(ctx,frame,xx,y,z+.65,.25,side,M.ochre);
  }
  for(let i=0;i<8;i++){
   const yy=24.77+i*.61;
   stoneFret(ctx,frame,side*6.49,yy,z+.47,.39,side,i%3===0?M.paint:M.ashlar);
  }
 }
 group.add(frame.build({name:'Structural jambs and winged sun lintel'}));return group;
}
