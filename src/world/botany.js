// Indexed tapered sweeps and leaf blades, both original geometry.
export function taperTube(THREE,points,radii,steps=14,sides=9){
 const path=new THREE.CatmullRomCurve3(points.map(p=>p.isVector3?p:new THREE.Vector3(...p)));
 const frames=path.computeFrenetFrames(steps,false),P=[],uv=[],ix=[];
 for(let i=0;i<=steps;i++){
  const t=i/steps,c=path.getPointAt(t),f=t*(radii.length-1),j=Math.min(radii.length-2,Math.floor(f)),rr=THREE.MathUtils.lerp(radii[j],radii[j+1],f-j);
  for(let k=0;k<=sides;k++){const a=k/sides*Math.PI*2,rad=rr*(1+.11*Math.sin(a*5+t*9));const p=c.clone().addScaledVector(frames.normals[i],Math.cos(a)*rad).addScaledVector(frames.binormals[i],Math.sin(a)*rad);P.push(p.x,p.y,p.z);uv.push(k/sides,t);}
 }
 for(let i=0;i<steps;i++)for(let k=0;k<sides;k++){const a=i*(sides+1)+k,b=a+sides+1;ix.push(a,a+1,b,b,a+1,b+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 // Weld normal direction at the duplicated longitudinal UV seam.
 const n=g.attributes.normal;
 for(let i=0;i<=steps;i++){
  const a=i*(sides+1),b=a+sides,v=new THREE.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();
  n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z);
 }
 n.needsUpdate=true;return g;
}
export function blade(THREE,segments=6,shape=1){
 const P=[],uv=[],idx=[];
 for(let j=0;j<=segments;j++){
   const t=j/segments,w=Math.pow(Math.sin(Math.PI*t),.8)*.25*shape+.002;
   for(let i=-1;i<=1;i++){P.push(i*w,.11*Math.sin(t*Math.PI)-Math.abs(i)*w*.24,t);uv.push((i+1)/2,t);}
 }
 for(let j=0;j<segments;j++)for(let i=0;i<2;i++){const a=j*3+i;idx.push(a,a+3,a+1,a+1,a+3,a+4);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
