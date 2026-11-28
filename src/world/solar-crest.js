import {combAshlar,sunCorona} from './stone-screen.js';
import {celestialReliefBand,radialAshlarRing,feather} from './carved-stone.js';
// Original sun-gate roof comb. Hollow stone screen, stepped shoulders and
// a pierced astronomical aperture with a stone radial truss. No copied iconography.
import {solarMedallion} from './stonecraft.js';
import {mosaicFrieze,stoneFret,cutStone} from './architectural-ornament.js';
export function solarCrest(ctx){
 const {THREE,M,geom,L}=ctx,b=new geom.Builder(),z=L.sanctuary.z,y0=35.88,front=z+.1;
 const B=(m,w,h,d,x,y,zz,rot=[0,0,0],v=.035)=>b.box(m,w,h,d,[x,y,zz],rot,v);
 const outline=[[-10,0],[10,0],[10,3.3],[8.9,3.3],[8.9,6.4],[6.9,6.4],[6.9,9.6],[5.0,9.6],[5.0,12.7],[3.8,12.7],[3.8,15.0],[-3.8,15.0],[-3.8,12.7],[-5,12.7],[-5,9.6],[-6.9,9.6],[-6.9,6.4],[-8.9,6.4],[-8.9,3.3],[-10,3.3]];
 const shape=new THREE.Shape();outline.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
 function hole(points){const p=new THREE.Path();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();shape.holes.push(p);}
 const arch=(x,y,w,h)=>[[x-w/2,y],[x-w/2,y+h*.68],[x-w*.25,y+h*.85],[x,y+h],[x+w*.25,y+h*.85],[x+w/2,y+h*.68],[x+w/2,y]];
 for(const s of [-1,1]){
  hole(arch(s*6.5,.52,2.3,1.85));
  hole(arch(s*6.25,3.83,1.9,1.89));
  hole(arch(s*4.90,6.90,1.42,1.95));
 }
 const cy=11.15,R=2.45;
 hole(Array.from({length:80},(_,i)=>[Math.cos(-i*Math.PI/40)*R,cy+Math.sin(-i*Math.PI/40)*R]));
 b.add(new THREE.ExtrudeGeometry(shape,{depth:1.95,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:2}),M.darkFrieze,geom.mat4([0,y0,front-1.95]));
 // The stepped screen now exposes its individual cut masonry units.
 const steps=[[0,3.3,10],[3.3,6.4,8.9],[6.4,9.6,6.9],[9.6,12.7,5],[12.7,15,3.8]],holes=[{type:'circle',x:0,y:cy-R,h:2*R}];
 for(const s of [-1,1])for(const [x,y,w,h] of [[6.5,.52,2.3,1.85],[6.25,3.83,1.9,1.89],[4.90,6.90,1.42,1.95]])holes.push({type:'arch',x:s*x,y,w,h});
 combAshlar(ctx,b,y0,front,steps,holes);
 // Interlocking external masonry edges and deliberate load-bearing ledges.
 for(const s of [-1,1]){
  for(const [base,w,h] of [[0,10,3.3],[3.3,8.9,3.1],[6.4,6.9,3.2],[9.6,5,3.1],[12.7,3.8,2.3]]){
   const n=Math.ceil(h/.57);
   for(let i=0;i<n;i++)B(M.ashlar,.59,h/n-.018,2.08,s*(w-.36),y0+base+(i+.5)*h/n,front-.93,[0,0,0],.045);
   B(M.ashlar,1.27,.27,2.35,s*(w-.33),y0+base+h-.08,front-.95);
  }
  // Relief frames follow the actual open slots.
  for(const [x,y,w,h] of [[6.5,.52,2.3,1.85],[6.25,3.83,1.9,1.89],[4.90,6.90,1.42,1.95]]){
   const xx=s*x;
   for(const side of [-1,1])B(M.ashlar,.23,h*.72,.35,xx+side*(w/2+.13),y0+y+h*.36,front+.13);
   B(M.ashlar,w+.46,.20,.43,xx,y0+y-.13,front+.16);
   const pts=[[-w*.59,0],[-w*.32,h*.17],[0,h*.32],[w*.32,h*.17],[w*.59,0],[w*.44,-.14],[0,h*.12],[-w*.44,-.14]];
   cutStone(ctx,b,pts,xx,y0+y+h*.73,front+.13,.25,M.ashlar,.025);
  }
 }
 // Deep horizontal mouldings do not run across the circular aperture.
 for(const [y,w] of [[.1,20.4],[3.31,19.6],[6.41,17.5]]){
  B(M.ashlar,w,.23,2.50,0,y0+y,front-.94);
  B(M.redPlaster,w-.27,.11,2.30,0,y0+y+.17,front-.94);
 }
 // Main radial opening: a projecting carved annulus and thick stone spokes.
 radialAshlarRing(ctx,b,0,y0+cy,front+.06,R);
 
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,rad=R+.11;
  B(i%3===0?M.ochre:M.darkFrieze,.13,.20,.14,Math.sin(a)*rad,y0+cy+Math.cos(a)*rad,front+.27,[0,0,-a],.018);
 }
 // Open solar sighting aperture framed by a carved stone corona.
 sunCorona(ctx,b,0,y0+cy,front+.14,R);
 // Central descending woven mosaic, not repeated badge panels.
 celestialReliefBand(ctx,b,0,y0+1.66,front+.14,7.1,2.32,1);
 celestialReliefBand(ctx,b,0,y0+4.86,front+.14,7.9,2.33,2);
 for(const s of [-1,1]){
  const x=s*2.70;
  for(let i=0;i<5;i++){
   const a=.16+i*.15,xx=x+s*Math.sin(a)*1.35,yy=y0+7.03+Math.cos(a)*1.53;
   feather(ctx,b,xx,yy-.36,front+.20,.98,-s*a,i%3===0?M.paint:M.ashlar);
  }
  stoneFret(ctx,b,s*3.95,y0+10.96,front+.12,1.22,s,M.ochre);
  stoneFret(ctx,b,s*2.40,y0+14.22,front+.11,.92,s,M.ashlar);
 }
 // Stone shoulder finials, inspired by stepped geometric ornament but
 // kept within the original comb silhouette.
 for(const side of [-1,1]){
  for(const [x,y,w,h] of [[8.35,1.7,.72,2.15],[7.82,4.93,.82,2.18],[6.15,8.13,.75,1.86]]){
   B(M.darkFrieze,w+.16,h+.16,.21,side*x,y0+y,front+.14);
   B(M.ashlar,w,h,.15,side*x,y0+y,front+.26);
   for(let j=0;j<3;j++)stoneFret(ctx,b,side*x,y0+y+(j-1)*h*.30,front+.36,w*.68,side,j===1?M.ochre:M.darkFrieze);
  }
 }
 B(M.ashlar,8.1,.26,2.55,0,y0+15.03,front-.94);
 B(M.darkFrieze,6.2,.29,2.18,0,y0+15.31,front-.94);
 B(M.ashlar,4.8,.30,1.97,0,y0+15.59,front-.94);
 return b.build({name:'Pierced astronomical sun-gate roof comb'});
}
