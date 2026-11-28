import {fretworkPanel} from './fretwork-panel.js';
// Original geometric stone mosaic and corbelled relief vocabulary.
// Each fret is a single beveled extruded stone silhouette, not floating boxes.
import {solarMedallion} from './stonecraft.js';
export function cutStone(ctx,b,points,x,y,z,depth,mat,bevel=.022){
 const {THREE,geom}=ctx,sh=new THREE.Shape();
 points.forEach(([a,c],i)=>i?sh.lineTo(a,c):sh.moveTo(a,c));sh.closePath();
 b.add(new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:6}),mat,geom.mat4([x,y,z]));
}
export function stoneFret(ctx,b,x,y,z,s,mirror=1,mat=ctx.M.ashlar){
 const pts=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5],[-.5,.30],[.30,.30],[.30,-.30],[-.29,-.30],[-.29,.08],[.08,.08],[.08,-.10],[-.09,-.10],[-.09,-.14],[.17,-.14],[.17,.18],[-.39,.18],[-.39,-.40],[-.5,-.40]];
 cutStone(ctx,b,pts.map(([a,c])=>[a*s*mirror,c*s]),x,y,z,.12*s,mat,.014*s);
}
export function mosaicFrieze(ctx,b,x,y,z,w,h,variant=0){
 const {M,geom,THREE}=ctx;
 const B=(m,W,H,D,X,Y,Z,rot=[0,0,0])=>b.box(m,W,H,D,[X,Y,Z],rot,.016);
 B(M.darkFrieze,w,h,.19,x,y,z);
 B(M.redPlaster,w-.13,h-.13,.095,x,y,z+.11);
 for(const s of [-1,1]){
  B(M.ashlar,w-.07,.085,.23,x,y+s*(h/2-.06),z+.18);
  for(let i=0;i<Math.floor(w/.28);i++){
   const n=Math.floor(w/.28),xx=x+(i+.5-n/2)*w/n;
   B(i%5===0?M.ochre:M.ashlar,.10,.10,.06,xx,y+s*(h/2-.15),z+.25);
  }
 }
 const n=Math.max(1,Math.floor(w/(h*.88))),cw=(w-.19)/n;
 for(let j=0;j<n;j++){
  const xx=x+(j+.5-n/2)*cw,s=Math.min(cw*.85,h*.65);
  if((j+variant)%4===0&&h>.8){solarMedallion(ctx,b,xx,y,z+.19,s*.46,M.ashlar);}
  else stoneFret(ctx,b,xx,y,z+.19,s,(j+variant)%2===0?1:-1,(j+variant)%3===0?M.paint:M.ashlar);
 }
}
export function shrineSideRegister(ctx){
 const {THREE,M,geom,L}=ctx,b=new geom.Builder(),z=L.sanctuary.z,o=new THREE.Group();
 o.name='Narrative carved shrine side registers';
 for(const side of [-1,1]){
  const l=new geom.Builder(),yaw=side*Math.PI/2;
  for(let i=0;i<3;i++){
   const x=(i-1)*3.7,y=26.22;
   // Deeply framed continuous reliefs recessed between structural piers.
   l.box(M.darkFrieze,3.09,3.94,.31,[x,y,.18],[0,0,0],.05);
   l.box(M.ashlar,2.90,3.75,.16,[x,y,.40],[0,0,0],.035);
   for(const s of [-1,1]){
    l.box(M.ashlar,.20,4.02,.46,[x+s*1.50,y,.44],[0,0,0],.035);
    l.box(M.darkFrieze,.32,.23,.54,[x+s*1.50,y-1.90,.46],[0,0,0],.035);
    l.box(M.ashlar,.43,.24,.66,[x+s*1.50,y+1.95,.48],[0,0,0],.035);
    l.box(M.ashlar,3.12,.17,.53,[x,y+s*1.97,.47],[0,0,0],.035);
   }
   const panel=fretworkPanel(ctx,2.67,3.43,side>0?i:2-i,side);
   panel.position.set(side*(13.04+.505),y,z-x*side);panel.rotation.y=yaw;o.add(panel);
  }
  for(let i=0;i<4;i++){
   const x=(i-1.5)*3.70;
   l.box(M.basalt,.65,4.62,.76,[x,26.33,.38],[0,0,0],.045);
   l.box(M.ashlar,.47,3.96,.24,[x,26.33,.78],[0,0,0],.035);
   l.box(M.darkFrieze,.86,.31,.86,[x,24.15,.46],[0,0,0],.035);
   l.box(M.ashlar,.94,.22,.95,[x,28.64,.48],[0,0,0],.035);
   for(let j=0;j<4;j++)stoneFret(ctx,l,x,25.10+j*.77,.91,.32,side,j%2?M.ochre:M.ashlar);
  }
  b.addBuilder(l,geom.mat4([side*13.04,0,z],[0,yaw,0]));
  // Front wing panels share the language, but are narrower and taller.
  const x=side*10.12,y=26.44,front=z+7.83;
  b.box(M.darkFrieze,3.13,4.52,.24,[x,y,front+.12],[0,0,0],.045);
  b.box(M.ashlar,2.95,4.28,.13,[x,y,front+.30],[0,0,0],.025);
  for(const t of [-1,1]){
   b.box(M.ashlar,.21,4.45,.35,[x+t*1.53,y,front+.32],[0,0,0],.035);
   b.box(M.ashlar,3.30,.22,.45,[x,y+t*2.25,front+.34],[0,0,0],.035);
  }
  const wing=fretworkPanel(ctx,2.73,3.98,1,side);wing.position.set(x,y,front+.40);o.add(wing);
 }
 o.add(b.build({name:'Structural frames of shrine narrative reliefs'}));return o;
}