// Seasonal flowering trees of the tropical forest margin. Branches and
// flowering sprays share a skeleton. Each flower has a five-lobed corolla;
// distant cluster cards preserve the small flower scale, not giant blooms.
import {habitatClear,moistureAt} from './habitat-vegetation.js';
import {heightAt,L} from '../layout.js';
import {taperTube} from './botany.js';
import {leafBlade} from './mature-tree.js';
import {foliageAtlas,foliageCloud} from './foliage-atlas.js';
import {canopyMaterial} from './canopy-lighting.js';
export function trumpetFlower(THREE){
 const p=[],uv=[],ix=[],rows=9,n=30;
 for(let i=0;i<=rows;i++){
  const t=i/rows,rad=.022+.078*Math.pow(t,1.65);
  for(let j=0;j<=n;j++){
   const a=j/n*Math.PI*2,lobe=Math.cos(a*5),r=rad*(1+.18*Math.pow(t,2.5)*lobe);
   p.push(Math.cos(a)*r,Math.sin(a)*r,.125*t+.025*Math.pow(t,2.5)*lobe);
   uv.push(j/n,t);
  }
 }
 for(let i=0;i<rows;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
}
export function floweringTrees(ctx){
 const {THREE,geom,M}=ctx,o=new THREE.Group(),b=new geom.Builder(),r=ctx.rng('seasonal forest margin R70'),leaves=[],blooms=[[],[]],crowns=[[],[]];
 const sites=[[-61,48,9.2,0],[-54,79,8.3,1],[38,87,9.8,0],[65,42,8.8,1],[-32,-68,9.6,0],[55,-69,11.4,1],[-81,-19,11.0,1],[83,76,9.3,0],[-31,98,8.9,1]];
 for(const [x,z,h,type] of sites){
  if(!habitatClear(x,z,1.5)||moistureAt(x,z)<.15||L.heroTrees.some(([u,v])=>Math.hypot(u-x,v-z)<8))continue;
  const y=heightAt(x,z),lean=r.float(-.8,.8),lz=r.float(-.8,.8),phase=r.float(0,6.28);
  const trunk=[[x,y-.08,z],[x+lean*.3,y+h*.28,z+lz*.2],[x+lean*.8,y+h*.58,z+lz*.8],[x+lean,y+h*.88,z+lz]];
  b.add(taperTube(THREE,trunk,[.47,.35,.23,.065],28,12),M.bark);
  for(let i=0;i<7;i++){
   const a=phase+i*2.399963,p=trunk[i<4?2:3],len=h*r.float(.24,.39),rise=h*r.float(.08,.20),q=[p[0]+Math.sin(a)*len*.45,p[1]+rise*.45,p[2]+Math.cos(a)*len*.45],end=[p[0]+Math.sin(a)*len,p[1]+rise,p[2]+Math.cos(a)*len];
   b.add(taperTube(THREE,[p,q,end],[.145,.09,.026],12,8),M.bark);
   for(let j=0;j<4;j++){
    const aa=a+(j-1.5)*.63,l=r.float(.65,1.35),tip=[end[0]+Math.sin(aa)*l,end[1]+r.float(.25,.85),end[2]+Math.cos(aa)*l];
    b.add(taperTube(THREE,[end,tip],[.037,.008],5,6),M.bark);
    const s=r.float(.75,1.3),c=new THREE.Color(0xffffff).multiplyScalar(r.float(.75,1.05));
    crowns[type].push({m:geom.mat4(tip,[r.float(-.2,.2),aa,r.float(-.15,.15)],[s,s*.65,s]),c});
    for(let k=0;k<8;k++){
     const f=(k+.5)/8,pp=end.map((v,i)=>v+(tip[i]-v)*f),ss=r.float(.22,.46);
     leaves.push({m:geom.mat4(pp,[r.float(-.55,.30),aa+(k%2?-1:1)*.95,r.float(-.3,.3)],[ss,ss,ss]),c:new THREE.Color(0xa1b477).multiplyScalar(r.float(.78,1.18))});
    }
    for(let k=0;k<(ctx.mobile?4:22);k++){
     const a2=k*2.399963,rr=r.float(.09,.57),pp=[tip[0]+Math.sin(a2)*rr,tip[1]+r.float(-.10,.36),tip[2]+Math.cos(a2)*rr],s2=r.float(.5,1.15);
     blooms[type].push({m:geom.mat4(pp,[r.float(-.9,.5),r.float(0,6.28),r.float(-.8,.8)],[s2,s2,s2]),c:new THREE.Color(type?0xffd07b:0xe69ba4).multiplyScalar(r.float(.78,1.10))});
    }
   }
  }
 }
 function batch(g,m,a,shadow){
  if(!a.length)return;const mesh=geom.instanced(g,m,a.map(v=>v.m),{castShadow:shadow});a.forEach((v,i)=>mesh.setColorAt(i,v.c));mesh.instanceColor.needsUpdate=true;
  if(m===M.leaf)mesh.customDepthMaterial=M.leafDepth;else if(m.userData.canopyDepth)mesh.customDepthMaterial=m.userData.canopyDepth;o.add(mesh);
 }
 for(let i=0;i<2;i++){
  const mat=canopyMaterial(THREE,{map:foliageAtlas(THREE,ctx.rng('flowering atlas '+i),i+3),color:0xffffff,vertexColors:true,alphaTest:.42,roughness:.74,side:THREE.DoubleSide});
  batch(foliageCloud(THREE,ctx.rng('flowering crown '+i),0,i),mat,crowns[i],true);
  const flower=ctx.mat.std({color:0xffffff,side:THREE.DoubleSide,roughness:.64},{fragLight:'reflectedLight.indirectDiffuse+=diffuseColor.rgb*uSunColor*.035*max(0.,dot(normalize(vWNrm),-uSunDir));'});
  batch(trumpetFlower(THREE),flower,blooms[i],false);
 }
 batch(leafBlade(THREE,{segments:8,across:3,aspect:.72}),M.leaf,leaves,true);
 o.add(b.build({name:'Seasonal flowering forest margin trees'}));return o;
}
