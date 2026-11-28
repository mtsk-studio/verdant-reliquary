// A single watertight, nonuniform terrain grid: near-field metre-scale detail,
// coarse surrounding valley and low-resolution landscape beyond the 1 km site.
import {heightAt,L} from '../layout.js';
import {outerRelief,karstRelief,approachClearance,intermediateRidge} from '../core/landscape-profile.js';
import {distantForest,closedForest} from './distant-forest.js';
import {karstScrub} from './karst-scrub.js';
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export function terrainAxis(mobile=false,final=false){
 const p=[0]; const near=mobile?2.5:final?1:1.5;
 for(let v=final&&!mobile?.25:near;v<110;v+=(final&&!mobile&&v<86?.25:near))p.push(v);
 p.push(110);
 for(let v=110+(mobile?10:final?3.5:6);v<500;v+=(mobile?10:final?3.5:6))p.push(v);
 p.push(500);
 const mid=mobile?30:10,far=mobile?60:20,last=mobile?80:40;
 for(let v=500+mid;v<800;v+=mid)p.push(v);p.push(800);
 for(let v=800+far;v<1200;v+=far)p.push(v);p.push(1200);
 for(let v=1200+last;v<=2400;v+=last)p.push(v);
 return [...p.slice(1).reverse().map(v=>-v),...p];
}
export function landscapeHeight(x,z){
 const q=Math.max(Math.abs(x),Math.abs(z));
 if(q<=500)return heightAt(x,z);
 const base=heightAt(x,z);
 const outer=outerRelief(x,z);
 return base*(1-smooth(500,820,q))+outer*smooth(500,820,q)+intermediateRidge(x,z).height;
}
export function terrainGeometry(THREE,mobile=false,final=false){
 const a=terrainAxis(mobile,final),n=a.length,p=new Float32Array(n*n*3),uv=new Float32Array(n*n*2),rock=new Float32Array(n*n),ridgeOpen=new Float32Array(n*n),talus=new Float32Array(n*n),ix=new Uint32Array((n-1)*(n-1)*6);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=a[i],z=a[j],k=j*n+i;
  p.set([x,landscapeHeight(x,z),z],k*3);uv.set([x*.01,z*.01],k*2);
  if(z<-150&&z>-540&&Math.abs(x)<500){const profile=karstRelief(x,z);rock[k]=profile.rock;talus[k]=profile.talus;}
  if(z<-515&&z>-1100&&x>-880&&x<550)ridgeOpen[k]=intermediateRidge(x,z).open;
 }
 let k=0;
 for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){
  const a=j*n+i,b=a+1,c=a+n,d=c+1;ix.set([a,c,b,b,c,d],k);k+=6;
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('aKarst',new THREE.BufferAttribute(rock,1));g.setAttribute('aRidgeOpen',new THREE.BufferAttribute(ridgeOpen,1));g.setAttribute('aTalus',new THREE.BufferAttribute(talus,1));g.setIndex(new THREE.BufferAttribute(ix,1));g.computeVertexNormals();g.computeBoundingSphere();return g;
}
export async function build(ctx){
 const {THREE,M,geom}=ctx,object=new THREE.Group();
 const g=terrainGeometry(THREE,ctx.mobile,ctx.quality==='final');
 const mesh=new THREE.Mesh(g,M.earth);mesh.name='Continuous valley and distant landscape';mesh.receiveShadow=true;mesh.castShadow=true;object.add(mesh);
 const rng=ctx.rng('verdant/terrain/rocks'),matrices=[];
 for(let i=0;i<(ctx.mobile?300:ctx.quality==='preview'?1400:3600);i++){
  const x=rng.float(-475,475),z=rng.float(-475,475);
  if(Math.abs(x)<70&&Math.abs(z)<110)continue;
  const s=rng.float(.4,3.2)*(rng.chance(.04)?2:1);
  const m=geom.mat4([x,heightAt(x,z)-s*.18,z],[rng.float(-.6,.6),rng.float(0,6.28),rng.float(-.6,.6)],[s,rng.float(.35,.9)*s,s*rng.float(.7,1.4)]);
  if(!approachClearance(x,z,s*1.5))matrices.push(m);
 }
 object.add(geom.instanced(new THREE.IcosahedronGeometry(1,1),M.basalt,matrices,{castShadow:false}));
 const axis=terrainAxis(ctx.mobile,ctx.quality==='final');
 object.add(distantForest(ctx,g,axis),karstScrub(ctx,g,axis),closedForest(ctx,g,axis));
 return {object,heightAt};
}
