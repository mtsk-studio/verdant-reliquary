import {encodeStoneFaceUV} from '../core/stone-face-uv.js';
import {stoneShapes} from './stone-erosion.js';
import {solarMedallion} from './stonecraft.js';
// Instanced individually bevelled stone courses and original stepped geometry.
export class Masonry {
 constructor(ctx,name){this.ctx=ctx;this.name=name;this.batches=new Map();this.r=ctx.rng('stone/'+name);}
 stone(mat,x,y,z,w,h,d,yaw=0,variation=.035){
  const {geom}=this.ctx;
  if(!this.batches.has(mat))this.batches.set(mat,[]);
  this.batches.get(mat).push({m:geom.mat4([x,y,z],[this.r.float(-variation,variation),yaw+this.r.float(-variation,variation),this.r.float(-variation,variation)],[w,h,d]),tone:this.r.float(.81,1.12),variant:w<4&&h<3&&d<4?((q=>q<9?0:q<16?1:q<19?2:3)(Math.abs(Math.round(x*173+y*113+z*79))%20)):4});
 }
 wall(mat,x,y,z,length,height,thick,yaw=0,damage=0,course=.65){
  const cols=Math.ceil(length/1.6),rows=Math.ceil(height/course),cw=length/cols,ch=height/rows;
  const cos=Math.cos(yaw),sin=Math.sin(yaw);let support=[[-length/2,length/2]];
  for(let j=0;j<rows;j++){
   const shift=j%2?cw*.44:0,next=[];
   for(let i=-1;i<cols;i++){
    const a=Math.max(-length/2,-length/2+i*cw+shift),b=Math.min(length/2,-length/2+(i+1)*cw+shift);
    if(b-a<.01)continue;
    // Damaged walls can lose upper courses, never their load-bearing support.
    const removed=damage&&this.r.chance(damage*Math.pow(j/(rows||1),1.5));
    const bearing=support.reduce((sum,[lo,hi])=>sum+Math.max(0,Math.min(b,hi)-Math.max(a,lo)),0);
    if(removed||(j>0&&bearing<(b-a)*.985))continue;
    next.push([a,b]);
    const u=(a+b)/2;
    this.stone(mat,x+u*cos,y+(j+.5)*ch,z-u*sin,(b-a)*.999,ch*.998,thick,yaw,.005);
   }
   support=next;
  }
 }
 column(mat,x,y,z,h,r=1.3){
  const M=this.ctx.M;
  this.stone(M.basalt,x,y+.28,z,r*2.5,.55,r*2.5);
  this.stone(M.limestone,x,y+.72,z,r*2.18,.35,r*2.18);
  const n=Math.ceil((h-1.4)/.85),dy=(h-1.4)/n;
  for(let j=0;j<n;j++)this.stone(mat,x,y+.9+(j+.5)*dy,z,r*1.7,dy*.99,r*1.7,0,.012);
  this.stone(M.paint,x,y+h-.42,z,r*2.05,.37,r*2.05);
  this.stone(M.limestone,x,y+h-.12,z,r*2.6,.32,r*2.6);
 }
 platform(mat,x,y,z,w,d,h,open=false){
  this.wall(mat,x,y,z+d/2,w,h,1.7);
  this.wall(mat,x,y,z-d/2,w,h,1.7);
  this.wall(mat,x-w/2,y,z,d,h,1.7,Math.PI/2);
  this.wall(mat,x+w/2,y,z,d,h,1.7,Math.PI/2);
  if(!open)this.stone(mat,x,y+h/2,z,w-1.7,h*.98,d-1.7,0,0);
 }
 finish(){
  const {THREE,geom}=this.ctx, group=new THREE.Group();group.name=this.name;
  const shapes=stoneShapes(THREE,geom);shapes.push(new geom.RoundedBoxGeometry(1,1,1,1,.045));
  // Selective inward-only spall on an exposed face; top/bottom bearing faces stay intact.
  const spall=new THREE.BoxGeometry(1,1,1,26,18,8),sp=spall.attributes.position;
  for(let i=0;i<sp.count;i++){
   const x=sp.getX(i),y=sp.getY(i),z=sp.getZ(i);
   const front=Math.max(0,(z-.23)/.27),bearing=Math.max(0,1-Math.pow(Math.abs(y)*2,5));
   const line=.12+.24*x+.046*Math.sin(x*22);
   const taper=Math.max(0,Math.min(1,(x+.31)/.20));
   const fracture=Math.exp(-Math.pow((y-line)/.043,2))*taper;
   const lip=Math.exp(-Math.pow((y-line+.026)/.075,2))*taper;
   sp.setXYZ(i,x,y,z-front*bearing*(.11*fracture+.045*lip));
  }
  spall.computeVertexNormals();shapes.push(spall.toNonIndexed());
  // Independent high-resolution relief for paving, not an expensive change to every wall.
  const pavingShapes=Array.from({length:5},(_,k)=>{
   const g=new THREE.BoxGeometry(1,1,1,16,3,16),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const interior=Math.max(0,1-Math.pow(Math.max(Math.abs(x),Math.abs(z))*2,5));
    const top=Math.max(0,y+.5);
    const f=.46*Math.sin(x*13.7+z*8.2+k*2.3)*Math.cos(z*14.1-x*6.7)+.23*Math.sin(x*29.3+z*21.7+k)+.16*Math.cos(z*42.1-x*19.);
    const groove=Math.exp(-Math.pow((z-.16*Math.sin(x*11+k)-.11*k+.19)*26,2));
    const lip=.034*Math.sin(z*17+k)*Math.pow(Math.abs(x)*2,5);
    p.setXYZ(i,x*(1-.022*top)+lip*top,y+top*(.20*f*interior-.18*groove*interior-.055*(1-interior)),z*(1-.022*top));
   }
   g.computeVertexNormals();return g.toNonIndexed();
  });
  for(let i=0;i<shapes.length;i++)encodeStoneFaceUV(shapes[i],i);for(let i=0;i<pavingShapes.length;i++)encodeStoneFaceUV(pavingShapes[i],i);
  for(const [mat,all] of this.batches)for(let variant=0;variant<shapes.length;variant++){const arr=all.filter(a=>a.variant===variant);if(!arr.length)continue;
   const mesh=geom.instanced(mat===this.ctx.M.paving?pavingShapes[variant]:shapes[variant],mat,arr.map(a=>a.m)); mesh.userData.cameraSolid=true;
   for(let i=0;i<arr.length;i++)mesh.setColorAt(i,new THREE.Color().setScalar(arr[i].tone));
   mesh.instanceColor.needsUpdate=true;group.add(mesh);
  }
  return group;
 }
}
// Raised angular relief: original fictional stepped solar motifs (no real inscriptions).
export function relief(ctx,b,x,y,z,s=1,mat=ctx.M.limestone){
 const {THREE,geom}=ctx;
 solarMedallion(ctx,b,x,y,z,s,mat);
}
