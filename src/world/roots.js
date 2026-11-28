import {heightAt,L} from '../layout.js';
import {taperTube,blade} from './botany.js';
export async function build(ctx){
 const {THREE,M,geom}=ctx,b=new geom.Builder(),r=ctx.rng('root networks');
 // Hero buttresses fan naturally from trunk to terrain, and a major root crosses a broken retaining wall.
 // Principal buttress plates are built with the corresponding mature trees.
 // The ceiba now grows west of the retaining wall, on its soil bank.
 // The principal aerial root saddles the actual masonry top (4m), then
 // clings to the exposed east face before branching toward the soil.
 // Retaining wall spans x=[-39.825,-38.175], z=[31,53], top=4m.
 // The coarse solid envelope is conservative: roots may touch the coping,
 // but cannot thread through individual masonry blocks.
 const routes=[
 {p:[[-42.15,5.8,44.6],[-41.2,5.26,44.68],[-40.15,4.94,44.74],[-39.55,4.74,44.83],[-38.65,4.65,44.98],[-37.52,4.41,45.27],[-37.36,3.58,45.63],[-37.35,2.45,46.11],[-37.14,1.25,46.85],[-36.55,.36,48.1],[-35.48,.18,49.6],[-34.95,.0,50.7]],r:[.94,.79,.62,.51,.40,.31,.23,.17,.105,.065,.025,.009],hero:true},
 {p:[[-41.4,5.28,44.65],[-40.4,4.91,43.98],[-39.45,4.49,43.50],[-38.48,4.43,43.46],[-37.65,4.22,43.30],[-37.64,3.23,43.30],[-37.57,1.62,43.53],[-37.0,.15,44.20],[-35.9,0,45.1]],r:[.35,.29,.23,.18,.13,.10,.065,.025,.006]},
 {p:[[-37.51,4.34,45.27],[-37.47,3.70,45.72],[-37.46,2.85,46.60],[-37.40,1.83,47.55],[-36.93,.48,48.65],[-36.13,.13,50.3],[-35.8,0,51.4]],r:[.18,.15,.105,.075,.044,.018,.006]},
 {p:[[-37.35,2.45,46.11],[-37.18,1.72,45.70],[-36.96,.75,45.44],[-36.43,.13,45.57],[-35.6,0,46.35]],r:[.12,.095,.065,.028,.006]}
 ];
 for(const [idx,route] of routes.entries()){
  const pts=route.p.map(v=>v.slice());
  // Terminal roots gradually disappear into actual soil, not an arbitrary y=0.
  for(let j=pts.length-3;j<pts.length;j++){
   const [x,y,z]=pts[j],ground=heightAt(x,z),end=j===pts.length-1;
   pts[j][1]=ground+(end?-.025:Math.max(.055,Math.min(.40,y)));
  }
  const g=taperTube(THREE,pts,route.r,route.hero?160:72,route.hero?48:24);
  const pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
  for(let j=0;j<pos.count;j++){
   const t=uv.getY(j),a=uv.getX(j)*Math.PI*2;
   const ridge=Math.pow(.5+.5*Math.sin(a*7+2.1*Math.sin(t*13+idx)),5);
   const d=(route.hero?1:.38)*(.039*ridge-.018+.020*Math.sin(a*13+t*19)+.010*Math.sin(a*23-t*33))*Math.sin(Math.PI*t)*Math.min(1,(1-t)*8);
   let X=pos.getX(j)+n.getX(j)*d,Y=pos.getY(j)+n.getY(j)*d,Z=pos.getZ(j)+n.getZ(j)*d;
   if(Z>31&&Z<53&&X>-39.825&&X<-38.175&&Y>0&&Y<4.02){
    // Closest exposed surface: contact is allowed, solid penetration is not.
    const top=4.02-Y,west=X+39.825,east=-38.175-X;
    if(top<=west&&top<=east)Y=4.02;else X=west<east?-39.84:-38.16;
   }
   pos.setXYZ(j,X,Y,Z);
  }
  g.computeVertexNormals();
  // Restore smooth normals at the duplicate UV seam.
  const norm=g.attributes.normal,cols=(route.hero?48:24)+1;
  for(let j=0;j<pos.count;j+=cols){const a=j,c=j+cols-1;const v=new THREE.Vector3(norm.getX(a)+norm.getX(c),norm.getY(a)+norm.getY(c),norm.getZ(a)+norm.getZ(c)).normalize();norm.setXYZ(a,v.x,v.y,v.z);norm.setXYZ(c,v.x,v.y,v.z);}
  norm.needsUpdate=true;b.add(g,M.root);
 }
 // Fine lateral roots lie on the soil bank; branches originate near the existing tapered ends.
 for(const [sx,sz,angle,len] of [[-36.55,48.1,.44,2.3],[-36.13,50.3,1.25,1.6],[-36.43,45.57,-.68,1.8],[-35.9,45.1,-.18,1.35]]){
  const pts=[];for(let j=0;j<=12;j++){const t=j/12,d=len*t,xx=sx+Math.cos(angle)*d,zz=sz+Math.sin(angle)*d+.13*Math.sin(t*4.1);pts.push([xx,heightAt(xx,zz)+.115*Math.pow(1-t,1.5)-.025*t,zz]);}
  b.add(taperTube(THREE,pts,[.052,.027,.004],24,10),M.root);
 }
 // Rooted climbers hug the side of actual preserved gallery bays,
 // then droop from masonry ledges. Never cross the central camera path.
 const leaves=[],o=new THREE.Group();
 for(const j of [0,1,4,5])for(const side of [-1,1])for(let i=0;i<5;i++){
  const x=21+side*5.0,z=64-(j+.5)*5.1+r.float(-1.8,1.8),h=r.float(2.5,4.6),pts=[],phase=r.float(0,6.28);
  for(let k=0;k<=12;k++){const t=k/12;pts.push([x+side*(.05+.24*Math.sin(t*3.1+phase)*t),7.78-h*t,z+.27*Math.sin(t*7.+phase)*t]);}
  b.add(taperTube(THREE,pts,[.043,.025,.006],20,7),M.root);
  for(let k=2;k<12;k++)for(const a of [-1,1]){
   const s=r.float(.21,.42);leaves.push(geom.mat4(pts[k],[r.float(-.4,.55),side*Math.PI/2+a*.76,a*.22],[s,s,s]));
  }
 }
 if(leaves.length){const l=geom.instanced(blade(THREE,8,1.12),M.leaf,leaves);l.customDepthMaterial=M.leafDepth;o.add(l);}
 o.add(b.build({name:'Wall-crossing root and masonry-attached lianas'}));return {object:o};
}