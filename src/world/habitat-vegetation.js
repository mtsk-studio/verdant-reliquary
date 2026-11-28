// Habitat-specific original plant geometry and deterministic placements.
import {heightAt,inBuildingFootprint,L} from '../layout.js';
import {approachClearance} from '../core/landscape-profile.js';
import {evalShot,SHOTS} from '../shots.js';
import {leafBlade} from './mature-tree.js';
import {taperTube} from './botany.js';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export function habitatClear(x,z,margin=.5){
 if(z>92&&approachClearance(x,z,margin))return false;
 // Preserve a small viewing pocket around the wall-crossing root.
 // All ground-layer generators share this exclusion, not just one mesh.
 if(Math.hypot(x+35.9,z-46.6)<2.75+margin)return false;
 if(inBuildingFootprint(x,z)||L.pools.some(p=>Math.abs(x-p.x)<p.w/2+margin&&Math.abs(z-p.z)<p.d/2+margin))return false;
 if(Math.abs(x)<8+margin&&z>-8&&z<93)return false;
 if(Math.abs(x)<34+margin&&z>-57&&z<5)return false;
 if(Math.abs(x-21)<5+margin&&z>18&&z<68)return false;
 if(Math.abs(z-84)<3.4+margin&&Math.abs(x)<29)return false;
 if(Math.abs(x+39)<2+margin&&Math.abs(z-42)<12)return false;
 if(Math.abs(x+19)<2.8+margin&&z>15&&z<55)return false;
 if(Math.abs(x+73)<11+margin&&Math.abs(z-62)<11+margin)return false;
 if(Math.abs(x-75)<11+margin&&Math.abs(z-66)<11+margin)return false;
 return true;
}
export function moistureAt(x,z){
 let wet=.5+.23*Math.sin(x*.065+Math.cos(z*.037)*1.7)+.18*Math.cos(z*.082-x*.025);
 for(const p of L.pools){
  const dx=Math.max(0,Math.abs(x-p.x)-p.w*.5),dz=Math.max(0,Math.abs(z-p.z)-p.d*.5);
  wet+=.36*Math.exp(-Math.hypot(dx,dz)/9);
 }
 return clamp(wet,0,1);
}
// Frond has an arching continuous rachis and paired pinnae, narrowing
// toward its tip. Leaflet geometry follows each individual rachis station.
export function fernGeometry(THREE,geom,detail=1){
 const parts=[],curve=t=>[0,.72*Math.sin(t*Math.PI*.82)-.17*t*t,t*1.18],N=detail?15:10;
 const leaf=leafBlade(THREE,{segments:detail?6:4,across:2,aspect:.46,curve:.075,serrate:.10,twist:.08});
 const pts=Array.from({length:11},(_,i)=>curve(i/10));
 parts.push(geom.clean(taperTube(THREE,pts,[.012,.007,.002],12,5)));
 for(let i=1;i<=N;i++){
  const t=i/(N+1),p=curve(t),s=(.09+.38*Math.pow(Math.sin(Math.PI*t),.82))*(1-.40*t);
  for(const a of [-1,1]){
   const g=leaf.clone().applyMatrix4(geom.mat4(p,[-.12+.55*t,a*(1.20-.50*t),a*.12],[s,s,s]));
   parts.push(geom.clean(g));
  }
 }
 const g=geom.mergeGeometries(parts,false);g.computeBoundingSphere();return g;
}
// Split aroid blades: continuous central lamina with deep marginal
// incisions and asymmetric lobes. Real geometry, not painted notches.
export function aroidGeometry(THREE,segments=40){
 const p=[],uv=[],idx=[],across=12;
 for(let j=0;j<=segments;j++){
  const t=j/segments,s=Math.sin(Math.PI*t),base=.46*Math.pow(s,.62)*(1.13-.37*t);
  const slot=Math.pow(.5+.5*Math.cos(t*11*Math.PI*2+.32),18)*Math.pow(s,.55)*.77;
  for(let k=0;k<=across;k++){
   const u=k/across*2-1,edge=Math.abs(u),w=base*(1-slot*Math.pow(edge,.85));
   p.push(u*w+.045*Math.sin(t*3.2),.22*s-.15*u*u*w+.035*Math.sin(t*27+u)*Math.pow(edge,4)*s,t);
   uv.push((u+1)/2,t);
  }
 }
 for(let j=0;j<segments;j++)for(let k=0;k<across;k++){const a=j*(across+1)+k;idx.push(a,a+across+1,a+1,a+1,a+across+1,a+across+2);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function habitatVegetation(ctx){
 const {THREE,M,geom}=ctx,r=ctx.rng('habitat communities R68'),o=new THREE.Group(),b=new geom.Builder(),fern=[],aroid=[],long=[],brome=[],flowers=[],final=ctx.quality==='final',mobile=!!ctx.mobile;
 const cam=[];
 for(let i=0;i<SHOTS.length;i++)for(let t=0;t<=7;t+=.25){const p=evalShot(i,t).pos;cam.push([p.x,p.y,p.z]);}
 const safe=(x,y,z,s)=>!cam.some(p=>Math.abs(p[1]-y)<s+1.4&&Math.hypot(p[0]-x,p[2]-z)<s+1.15);
 const palette=[0xa3b96c,0x94af6c,0xc0bd75,0x9db791];
 const put=(arr,p,rot,s,c)=>arr.push({m:geom.mat4(p,rot,s),c:new THREE.Color(c).multiplyScalar(r.float(.72,1.13))});
 function plant(x,z,size,kind){
  if(!habitatClear(x,z,size*.45))return;
  const y=heightAt(x,z)+.03;if(!safe(x,y+size*.5,z,size*.8))return;
  const phase=r.float(0,6.28),color=palette[kind%palette.length];
  if(kind===0){
   for(let i=0;i<r.int(6,9);i++)put(fern,[x,y,z],[r.float(-.16,.18),phase+i*2.399,r.float(-.1,.12)],size*r.float(.68,1.22),color);
  }else if(kind===1){
   for(let i=0;i<6;i++){
    const a=phase+i*2.399,s=size*r.float(.78,1.34),h=s*r.float(.48,1.0),px=x+Math.sin(a)*s*.28,pz=z+Math.cos(a)*s*.28;
    b.add(taperTube(THREE,[[x,y,z],[px,y+h*.48,pz],[px,y+h,pz]],[.018*s,.012*s,.008*s],5,5),M.root);
    put(aroid,[px,y+h,pz],[-r.float(.2,.77),a,r.float(-.3,.3)],s,color);
   }
  }else if(kind===2){
   for(let i=0;i<11;i++)put(brome,[x,y+.04+i*.018,z],[-r.float(.50,1.32),phase+i*2.399,r.float(-.13,.13)],size*r.float(.62,1.21),color);
  }else{
   for(let i=0;i<5;i++){
    const a=phase+i*2.399,h=size*r.float(1.1,1.8),px=x+Math.sin(a)*size*.21,pz=z+Math.cos(a)*size*.21;
    b.add(taperTube(THREE,[[x,y,z],[px,y+h*.55,pz],[px,y+h,pz]],[.024,.017,.008],6,5),M.root);
    put(long,[px,y+h,pz],[-r.float(.25,.62),a,.1],size*r.float(.9,1.5),color);
    if(i===0){
     // Heliconia-like alternating curved waxy bracts, a warm understory
     // accent restricted to suitable moist pockets.
     for(let k=0;k<5;k++)put(flowers,[px,y+h+k*.10*size,pz],[-.50,phase+k*Math.PI,.12],size*(.30-.032*k),k%2?0xf2b652:0xd86437);
    }
   }
  }
 }
 const centers=[[-30,52],[-48,48],[-62,22],[-56,72],[-32,76],[32,73],[59,42],[58,15],[59,-11],[-48,-8],[-30,-69],[35,-67],[55,-78],[71,-79],[43,-82],[-13,95],[15,98],[28,48],[-26,30],[65,77]];
 for(const [cx,cz] of centers){
  for(let i=0;i<(mobile?3:final?26:13);i++){
   const x=cx+r.float(-6,6),z=cz+r.float(-6,6),m=moistureAt(x,z);
   if(r.chance(.30*(1-m)))continue;
   const a=r.float(0,1),kind=a<.44?0:a<.72?1:a<.91?2:3;
   plant(x,z,r.float(.53,1.48)*(kind===3?1.1:1),kind);
  }
 }
 // Dense forest-edge colonies fill the under-canopy layer; coherent
 // moisture fields and short-distance neighbours, not a uniform carpet.
 for(let i=0;i<(mobile?75:final?1250:620);i++){
  const x=r.float(-135,135),z=r.float(-106,128),m=moistureAt(x,z);
  if(r.float(0,1)>m*.82||!habitatClear(x,z,1))continue;
  if(Math.abs(x)<35&&z<70&&z>0&&r.chance(.6))continue;
  plant(x,z,r.float(.50,1.22),m>.65?0:r.chance(.60)?2:1);
 }
 function batch(g,mat,arr,cast=true){
  if(!arr.length)return;const mesh=geom.instanced(g,mat,arr.map(v=>v.m),{castShadow:cast});
  arr.forEach((v,i)=>mesh.setColorAt(i,v.c));mesh.instanceColor.needsUpdate=true;if(mat===M.leaf)mesh.customDepthMaterial=M.leafDepth;o.add(mesh);
 }
 batch(fernGeometry(THREE,geom,final?1:0),M.leaf,fern);
 batch(aroidGeometry(THREE,final?32:20),M.leaf,aroid);
 batch(leafBlade(THREE,{aspect:.72,segments:12,across:4,curve:.15}),M.leaf,long);
 batch(leafBlade(THREE,{aspect:.30,segments:10,across:3,curve:.23,twist:.10}),M.leaf,brome);
 const bract=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.62,side:THREE.DoubleSide});
 batch(leafBlade(THREE,{aspect:.65,segments:10,across:4,curve:.26,twist:.22}),bract,flowers);
 o.add(b.build({name:'Connected aroid petioles and heliconia stems'}));o.name='Moisture-clustered fern, aroid, bromeliad and flowering colonies';return o;
}
