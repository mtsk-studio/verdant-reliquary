import {heightAt,L,inBuildingFootprint} from '../layout.js';
import {habitatClear,moistureAt} from './habitat-vegetation.js';
import {blade,taperTube} from './botany.js';
export function forestFloor(ctx){
 const {THREE,M,geom}=ctx,object=new THREE.Group(),r=ctx.rng('floor/ecology/3'),f=ctx.quality==='final';
 const lit=[],grass=[],boulders=[],ferns=[],clods=[];const detailR=ctx.rng('R109 court ground detritus');
 const inside=(x,z)=>!habitatClear(x,z,.4)||inBuildingFootprint(x,z)|| (Math.abs(x)<7.7&&z>5&&z<90)||(Math.abs(x)<33&&z>-57&&z<3)||L.pools.some(p=>Math.abs(x-p.x)<p.w/2+1&&Math.abs(z-p.z)<p.d/2+1);
 for(let i=0;i<(ctx.mobile?1200:f?24000:10500);i++){
  const x=r.float(-108,108),z=r.float(-85,120);if(inside(x,z))continue;
  const y=heightAt(x,z)+.045,s=r.float(.055,.23);if(r.chance(.50*(1-moistureAt(x,z))))continue;
  lit.push({m:geom.mat4([x,y,z],[r.float(-.3,.3),r.float(0,6.28),r.float(-.3,.3)],[s,r.float(.5,1)*s,s]),color:new THREE.Color().setHSL(r.float(.065,.17),r.float(.25,.68),r.float(.16,.42))});
 }
 for(let i=0;i<(ctx.mobile?180:f?2800:1250);i++){
  const x=r.float(-84,84),z=r.float(-68,108);if(inside(x,z))continue;
  const y=heightAt(x,z),s=r.float(.2,.9);
  for(let j=0;j<5;j++)grass.push({m:geom.mat4([x+r.float(-.16,.16),y+.035,z+r.float(-.16,.16)],[-r.float(.7,1.45),j*2.4+r.float(-.3,.3),r.float(-.25,.25)],[s*.35,s,s]),color:new THREE.Color().setHSL(r.float(.19,.30),r.float(.35,.75),r.float(.25,.48))});
 }
 // Surface clusters with creeping ferns and broad aroid leaves, aligned to soil.
 for(let i=0;i<(ctx.mobile?40:f?350:150);i++){
  const x=r.float(-70,70),z=r.float(8,95);if(inside(x,z))continue;const y=heightAt(x,z)+.04,s=r.float(.4,1.35);
  for(let j=0;j<9;j++){const a=j*2.4;ferns.push({m:geom.mat4([x+.15*Math.cos(a),y+.05+j*.035,z+.15*Math.sin(a)],[-r.float(.3,.95),a,.13],[s,s,s]),color:new THREE.Color().setHSL(r.float(.20,.29),r.float(.30,.62),r.float(.22,.42))});}
 }
 // Smaller, clustered stones and decaying leaves along the court, including worn path shoulders.
 for(let i=0;i<(ctx.mobile?500:f?12500:4500);i++){
  const x=detailR.float(-31,31),z=detailR.float(8,82);
  if(inBuildingFootprint(x,z)||L.pools.some(p=>Math.abs(x-p.x)<p.w/2+1&&Math.abs(z-p.z)<p.d/2+1)||Math.abs(x-21)<4.9&&z<66)continue;
  const shoulder=Math.abs(x)>6.75;
  if(!shoulder)continue;
  const patch=.5+.5*Math.sin(x*.53+Math.cos(z*.44)*2.2)*Math.cos(z*.33);
  if(detailR.chance(.82-.32*patch))continue;
  const y=heightAt(x,z)+.008;
  const s=detailR.float(.040,.125);
  lit.push({m:geom.mat4([x,y,z],[detailR.float(-.18,.18),detailR.float(0,6.28),detailR.float(-.2,.2)],[s, s*.8,s]),color:new THREE.Color().setHSL(detailR.float(.06,.14),detailR.float(.24,.64),detailR.float(.12,.29))});
  if(shoulder&&detailR.chance(.14)){const a=detailR.float(.055,.22);boulders.push(geom.mat4([x,y-a*.21,z],[detailR.float(-.4,.4),detailR.float(0,6.28),detailR.float(-.4,.4)],[a,a*.35,a*detailR.float(.65,1.2)]));}
 }
  // Partially embedded earth aggregates: visible silhouettes and contact shadows.
 const mudR=ctx.rng('R111 embedded earth aggregates');
 for(let i=0;i<(ctx.mobile?800:f?18500:6500);i++){
  const x=mudR.float(-40,40),z=mudR.float(9,82);
  if(Math.abs(x)<7.15||inBuildingFootprint(x,z)||L.pools.some(p=>Math.abs(x-p.x)<p.w/2+3&&Math.abs(z-p.z)<p.d/2+3)||Math.abs(x-21)<5.9&&z<66)continue;
  const patch=.5+.5*Math.sin(x*.63+Math.sin(z*.72)*1.8)*Math.cos(z*.31);
  const hollow=Math.max(Math.exp(-((x-10.9)**2/3.5+(z-43.1)**2/9.6)),Math.exp(-((x+12.2)**2/5.5+(z-35.5)**2/13.5)));
  if(mudR.chance(Math.min(.98,.48+.36*(1-patch)+.48*hollow)))continue;
  const a=mudR.float(.035,.13)*(mudR.chance(.12)?2:1),h=a*mudR.float(.42,.84),y=heightAt(x,z)-h*.63;
  clods.push({m:geom.mat4([x,y,z],[mudR.float(-.22,.22),mudR.float(0,6.28),mudR.float(-.22,.22)],[a,h,a*mudR.float(.65,1.45)]),tone:new THREE.Color().setHSL(mudR.float(.055,.095),mudR.float(.26,.48),mudR.float(.085,.17))});
 }
 if(clods.length){
  const material=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.91,metalness:0});
  const mesh=geom.instanced(new THREE.IcosahedronGeometry(1,1),material,clods.map(c=>c.m),{castShadow:true});mesh.receiveShadow=true;
  clods.forEach((c,i)=>mesh.setColorAt(i,c.tone));mesh.instanceColor.needsUpdate=true;object.add(mesh);
 }
 if(boulders.length)object.add(geom.instanced(new THREE.IcosahedronGeometry(1,1),M.paving,boulders,{castShadow:true}));
 const litterMat=new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,roughness:.93});
 function batch(g,mat,arr,shadow=false){
  const mesh=geom.instanced(g,mat,arr.map(a=>a.m),{castShadow:shadow});for(let i=0;i<arr.length;i++)mesh.setColorAt(i,arr[i].color);mesh.instanceColor.needsUpdate=true;
  if(shadow)mesh.customDepthMaterial=M.leafDepth;object.add(mesh);
 }
 batch(blade(THREE,3,1.6),litterMat,lit);
 batch(blade(THREE,4,.42),M.leaf,grass,false);
 // Detailed fern and aroid geometry now supplied by habitatVegetation.
 return object;
}
