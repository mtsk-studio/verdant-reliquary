// Actual submerged sediment and organic detritus, not painted surface color.
import {heightAt} from '../layout.js';
import {poolBedHeight,poolEdge,poolWave} from './pool-profile.js';
export function poolBedGeometry(THREE,p,ground=heightAt,step=.65){
 const nx=Math.ceil(p.w/step),nz=Math.ceil(p.d/step),pos=[],uv=[],ix=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const x=p.x-p.w*.5+p.w*i/nx,z=p.z-p.d*.5+p.d*j/nz;
  pos.push(x,poolBedHeight(p,x,z,ground),z);uv.push(i/nx,j/nz);
 }
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,b,a+1,a+1,b,b+1);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
export function driftLeafGeometry(THREE){
 const p=[],uv=[],col=[],ix=[],n=10;
 for(let i=0;i<=n;i++){
  const t=i/n,x=(t-.5)*2,w=.37*Math.pow(Math.sin(Math.PI*t),.82)*(1+.13*Math.sin(t*19));
  for(const side of [-1,0,1]){
   p.push(x,.045*Math.sin(Math.PI*t)+Math.abs(side)*(.04*Math.sin(t*12)-.028),side*w+.055*Math.sin(t*5));
   uv.push(t,(side+1)/2);const a=side===0?1.13:.76+.24*Math.sin(t*7)**2;col.push(a,a*.95,a*.76);
  }
 }
 for(let i=0;i<n;i++)for(let j=0;j<2;j++){const a=i*3+j;ix.push(a,a+1,a+3,a+1,a+4,a+3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
export function poolDebrisSeeds(ctx,p){
 const r=ctx.rng('P5 organic pool debris '+p.x),a=[];
 const count=ctx.mobile?24:ctx.quality==='final'?95:55;
 for(let i=0;i<count;i++){
  const side=i%2===0?-1:1;
  let x=p.x+side*p.w*r.float(.29,.41),z=p.z+r.float(-p.d*.33,p.d*.36);
  if(r.chance(.20)){x=p.x+r.float(-p.w*.27,p.w*.27);z=p.z+r.float(.15,.39)*p.d;}
  if(p.x<0&&Math.abs(z-(p.z+9.5))<2.5)continue;
  if(p.x>0&&[32,54].some(cx=>Math.hypot(x-cx,((z+3+3.75)%7.5+7.5)%7.5-3.75)<1.4))continue;
  a.push({x,z,yaw:r.float(0,Math.PI*2),phase:r.float(0,Math.PI*2),size:r.float(.08,.24),drift:r.float(.04,.17),tone:r.pick([0x594322,0x78532c,0x697843,0x8b6c3a,0x455f32])});
 }
 return a;
}
export function floatingLeafPose(p,s,t){
 const x=s.x+s.drift*Math.sin(t*.23+s.phase),z=s.z+s.drift*.7*Math.cos(t*.19+s.phase);
 const y=p.y+.035+poolWave(p,x,z,t),dx=(poolWave(p,x+.05,z,t)-poolWave(p,x-.05,z,t))/.1,dz=(poolWave(p,x,z+.05,t)-poolWave(p,x,z-.05,t))/.1;
 return {x,y,z,rx:Math.atan(dz),rz:-Math.atan(dx),yaw:s.yaw+.12*Math.sin(t*.31+s.phase)};
}
export function poolBed(ctx,p){
 const {THREE,M,geom}=ctx,group=new THREE.Group(),ground=ctx.modules?.terrain?.heightAt||heightAt;
 const bed=new THREE.Mesh(poolBedGeometry(THREE,p,ground,ctx.mobile?1.6:ctx.quality==='final'?.55:1),M.sand);
 bed.name='Submerged sediment bed and marginal shelf';bed.receiveShadow=true;group.add(bed);
 const r=ctx.rng('P5 submerged pebbles '+p.x),stones=[];
 for(let i=0;i<(ctx.mobile?55:230);i++){
  const x=p.x+r.float(-p.w*.45,p.w*.45),z=p.z+r.float(-p.d*.45,p.d*.45);
  if(poolEdge(p,x,z)>5&&r.chance(.72))continue;
  const s=r.float(.06,.38),y=poolBedHeight(p,x,z,ground);
  stones.push(geom.mat4([x,y+.16*s,z],[r.float(-.25,.25),r.float(0,6.28),r.float(-.25,.25)],[s,s*.48,s*r.float(.7,1.3)]));
 }
 if(stones.length)group.add(geom.instanced(new THREE.IcosahedronGeometry(1,1),M.wet,stones,{castShadow:false}));
 const leaves=poolDebrisSeeds(ctx,p);
 const mat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,side:THREE.DoubleSide,roughness:.57});
 const batch=geom.instanced(driftLeafGeometry(THREE),mat,leaves.map(s=>geom.mat4([s.x,p.y+.04,s.z],[0,s.yaw,0],s.size)),{castShadow:false});
 leaves.forEach((s,i)=>batch.setColorAt(i,new THREE.Color(s.tone)));batch.instanceColor.needsUpdate=true;
 batch.name='Floating individual leaf fragments';batch.userData.excludePoolTransmission=true;batch.frustumCulled=false;group.add(batch);
 const update=t=>{const phaseTime=ctx.G?.uTime?.value??t;for(let i=0;i<leaves.length;i++){const s=leaves[i],q=floatingLeafPose(p,s,phaseTime);batch.setMatrixAt(i,geom.mat4([q.x,q.y,q.z],[q.rx,q.yaw,q.rz],s.size));}batch.instanceMatrix.needsUpdate=true;};
 update(0);group.name='Pool sediment and organic debris';return {object:group,update};
}
