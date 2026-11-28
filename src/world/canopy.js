// Multi-lobed crowns with actual branch-tip leaf geometry and depth-varying vertex colours.
import {blade} from './botany.js';
export function crownGeometry(THREE,geom,r,detail=0){
 const parts=[];
 const base=new THREE.IcosahedronGeometry(1,detail?1:0);
 const leaf=blade(THREE,detail?3:2,1.25);
 const paint=(g,tone)=>{
  const p=g.attributes.position,c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),s=tone*(.86+.20*Math.max(0,Math.min(1,(y+1.1)/2.2)));
    c.set([s*.96,s,s*.91],i*3);
  }g.setAttribute('color',new THREE.BufferAttribute(c,3));return g;
 };
 function clump(x,y,z,sx,sy,sz,tone){
  const g=base.clone(),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const x0=p.getX(i),y0=p.getY(i),z0=p.getZ(i);
   const rr=1+.14*Math.sin(x0*5+z0*7)*Math.cos(y0*6);
   p.setXYZ(i,x0*rr,y0*rr,z0*rr);
  }
  g.deleteAttribute('normal');g.deleteAttribute('uv');
  const welded=geom.mergeVertices(g,.0001);welded.computeVertexNormals();
  const m=welded.attributes.position;const uv=new Float32Array(m.count*2);
  for(let i=0;i<m.count;i++){uv[i*2]=m.getX(i)*.5+.5;uv[i*2+1]=m.getY(i)*.5+.5;}
  welded.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  const p2=geom.clean(welded);p2.applyMatrix4(geom.mat4([x,y,z],[0,r.float(0,6.28),r.float(-.3,.3)],[sx,sy,sz]));parts.push(paint(p2,tone));
 }
 // Nested irregular clumps with openings instead of one solid sphere.
 clump(0,-.06,0,.61,.49,.64,.54);
 for(let i=0;i<(detail?9:6);i++){
  const a=i*2.399963+r.float(-.3,.3),radius=r.float(.37,.70),y=r.float(-.21,.40);
  const x=Math.cos(a)*radius,z=Math.sin(a)*radius;
  const s=r.float(.31,.52);
  clump(x,y,z,s*r.float(.9,1.2),s*r.float(.75,1),s*r.float(.9,1.25),r.float(.66,1));
  if(detail)for(let j=0;j<9;j++){
   const aa=a+j*2.4,h=r.float(-.07,.36),rad=r.float(.20,.42);
   const pp=[x+Math.cos(aa)*rad,y+h,z+Math.sin(aa)*rad],ss=r.float(.24,.44);
   const g=leaf.clone().applyMatrix4(geom.mat4(pp,[r.float(-.45,.45),aa,r.float(-.45,.45)],[ss,ss,ss]));
   parts.push(paint(geom.clean(g),r.float(.70,1.12)));
  }
 }
 const merged=geom.mergeGeometries(parts,false);if(!merged)throw new Error('Crown geometry merge failed');merged.computeBoundingSphere();return merged;
}
