export async function build(ctx){
 const {THREE}=ctx,object=new THREE.Group(),r=ctx.rng('effects'),count=ctx.quality==='preview'?280:800;
 const pos=new Float32Array(count*3),base=new Float32Array(count*3),phase=new Float32Array(count);
 for(let i=0;i<count;i++){const spray=i<count*.7;const x=spray?-43+r.float(-13,13):r.float(-7,7),y=spray?r.float(-.3,5):r.float(.3,4.4),z=spray?r.float(3,10):r.float(-39,-16);base.set([x,y,z],i*3);phase[i]=r.float(0,6.28);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const mat=new THREE.PointsMaterial({color:0xd5e8cf,size:.055,transparent:true,opacity:.28,depthWrite:false,blending:THREE.AdditiveBlending});
 const points=new THREE.Points(geo,mat);points.frustumCulled=false;object.add(points);
 return {object,update(t){for(let i=0;i<count;i++){const j=i*3,p=phase[i],v=t*.55+p;pos[j]=base[j]+Math.sin(v)*.36;pos[j+1]=base[j+1]+Math.sin(v*1.7)*.5;pos[j+2]=base[j+2]+Math.cos(v)*.25;}geo.attributes.position.needsUpdate=true;}};
}
