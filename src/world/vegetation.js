import {floweringTrees} from './flowering-trees.js';
import {habitatVegetation,habitatClear} from './habitat-vegetation.js';
import {growMature,leafBlade,TREE_SPECIES} from './mature-tree.js';
import {canopyMaterial} from './canopy-lighting.js';
import {computeCrownExposure,crownVolumes} from './forest-exposure.js';
import {midTreeSkeleton} from './tree-morphology.js';
export {midTreeSkeleton} from './tree-morphology.js';
import {slopeCover} from './slope-cover.js';
import {forestHabitat,approachClearance} from '../core/landscape-profile.js';
import {forestStrata} from './forest-strata.js';
import {heightAt,inPrecinct,inBuildingFootprint,L} from '../layout.js';
import {taperTube,blade} from './botany.js';
import {foliageAtlas,foliageCloud} from './foliage-atlas.js';
import {orchidCluster,canopyCloseup} from './orchids.js';
import {forestFloor} from './forest-floor.js';
import {palms} from './palms.js';
export async function build(ctx){
 const {THREE,M,geom}=ctx,object=new THREE.Group(),r=ctx.rng('rainforest/strata'),final=ctx.quality==='final';
 const trunks=new geom.Builder(),leaves=[],fronds=[],farTrunks=[],canopy=[],midCanopy=[],flower=[],flowerCenters=[];
 const structuralBranches=[[],[],[]],treeRand=ctx.rng("mid tree structure r29"),terrainRand=ctx.rng('P4 distant forest thinning');
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const matrix=(p,rot,scale)=>geom.mat4(p,rot,scale);
 function addLeaf(p,yaw,scale,tilt=.2){leaves.push({m:matrix(p,[r.float(-.8,.8)+tilt,yaw,r.float(-.7,.7)],[scale,scale,scale]),color:new THREE.Color().setHSL(r.float(.19,.30),r.float(.28,.65),r.float(.35,.58))});}
 const matureLeaves=[[],[],[]],matureCrowns=[[],[],[]],matureRand=ctx.rng('mature tree growth R66');
 const rootAvoid=(x,z,m=0)=>inBuildingFootprint(x,z)||L.pools.some(p=>Math.abs(x-p.x)<p.w*.5+m&&Math.abs(z-p.z)<p.d*.5+m)||(Math.abs(x+39)<1.08+m&&Math.abs(z-42)<11.4+m)||(Math.abs(x)<32+m&&Math.abs(z+28)<27+m);
 for(const [i,[x,z]] of L.heroTrees.entries())
  growMature(ctx,trunks,matureLeaves,{x,z,h:i<2?25:31,rad:i<2?1.65:1.9,species:i%3,hero:!ctx.mobile,crownSets:matureCrowns,rootAvoid},matureRand,heightAt);
 for(let i=0;i<(ctx.mobile?3:final?25:14);i++){
  const a=r.float(0,6.28),rr=r.float(84,142),x=Math.cos(a)*rr,z=Math.sin(a)*rr;
  if(inPrecinct(x,z)||inBuildingFootprint(x,z)||L.heroTrees.some(([u,v])=>Math.hypot(u-x,v-z)<18))continue;
  growMature(ctx,trunks,matureLeaves,{x,z,h:r.float(18,33),rad:r.float(.65,1.3),species:i%3,crownSets:matureCrowns},matureRand,heightAt);
 }
 // Distant forest: low-cost trunks and irregular crowns. Spatial exclusion preserves the processional clearing.
 for(let i=0;i<(ctx.mobile?600:final?7600:4200);i++){
   const x=r.float(-490,490),z=r.float(-490,490);
   if(Math.hypot(x,z)<235||inPrecinct(x,z))continue;
   const habitat=forestHabitat(x,z),keep=terrainRand.next()<habitat.density&&!approachClearance(x,z,1.8);
   const y=heightAt(x,z),h=r.float(11,31)*habitat.height,s=r.float(.45,1.05);
   const trunk=matrix([x,y+h*.41,z],[0,r.float(0,6.28),r.float(-.07,.07)],[s,h*.82,s]);if(keep)farTrunks.push(trunk);
   for(let j=0;j<4;j++){
    const a=j*2.4+r.float(0,1),rad=h*.15,px=x+Math.cos(a)*rad,pz=z+Math.sin(a)*rad;
    const crown={m:matrix([px,y+h*(.66+j*.085),pz],[r.float(-.4,.4),a,r.float(-.3,.3)],[h*r.float(.17,.30),h*r.float(.11,.19),h*r.float(.17,.30)]),color:new THREE.Color().setHSL(r.float(.18,.28),r.float(.14,.42),r.float(.41,.72))};if(keep){crown.tree='far-'+i;canopy.push(crown);}
   }
 }
 // Dense mid-distance crowns around the archaeological clearing, with more geometric leaf detail.
 for(let i=0;i<(ctx.mobile?180:final?1480:900);i++){
   const a=r.float(0,6.28),rr=Math.sqrt(r.float(88*88,240*240)),x=Math.cos(a)*rr,z=Math.sin(a)*rr;
   if(inPrecinct(x,z)||inBuildingFootprint(x,z))continue;
   const habitat=forestHabitat(x,z),keep=terrainRand.next()<habitat.density&&!approachClearance(x,z,1.8);
   const y=heightAt(x,z),h=r.float(13,28)*habitat.height,s=r.float(.4,.9);
   if(rr<156&&!ctx.mobile){
    const region=Math.sin(x*.029+Math.cos(z*.021)*2.1)+.7*Math.cos(z*.042);
    const species=region>.52?1:region<-.62?2:0;
    const tree=midTreeSkeleton(treeRand,{x,y,z,h,radius:s*1.18,species});
    for(const branch of tree.segments){
     if(!keep)continue;
     const a=new THREE.Vector3(...tree.nodes[branch.from]),b=new THREE.Vector3(...tree.nodes[branch.to]),delta=b.clone().sub(a);
     const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.clone().normalize());
     const ratio=branch.r1/branch.r0,idx=ratio>.69?0:ratio>.4?1:2;
     structuralBranches[idx].push(geom.mat4(a.clone().lerp(b,.5).toArray(),[0,0,0],[branch.r0,delta.length()+.02,branch.r0],q));
    }
    for(const c of tree.crowns){
     const pos=tree.nodes[c.node];
     const crown={m:matrix(pos,[treeRand.float(-.18,.18),c.yaw,treeRand.float(-.18,.18)],c.scale),color:new THREE.Color().setHSL(treeRand.float(.18,.29),treeRand.float(.16,.43),treeRand.float(.42,.72))};if(keep){crown.tree='mid-'+i;midCanopy.push(crown);}
    }
    continue;
   }
   const trunk=matrix([x,y+h*.43,z],[0,r.float(0,6.28),r.float(-.07,.07)],[s,h*.86,s]);if(keep)farTrunks.push(trunk);
   for(let j=0;j<4;j++){
    const aa=j*2.4+r.float(0,1),rad=h*.14,px=x+Math.cos(aa)*rad,pz=z+Math.sin(aa)*rad;
    const crown={m:matrix([px,y+h*(.69+j*.07),pz],[r.float(-.4,.4),aa,r.float(-.3,.3)],[h*r.float(.17,.27),h*r.float(.12,.18),h*r.float(.17,.27)]),color:new THREE.Color().setHSL(r.float(.18,.28),r.float(.18,.43),r.float(.41,.74))};if(keep){crown.tree='mid-'+i;midCanopy.push(crown);}
   }
 }
 // Understory clumps with alternating paired leaflets (fern fronds), banana-like leaves and palms.
 function fern(x,y,z,s){
  for(let f=0;f<7;f++){
   const a=f*Math.PI*2/7+r.float(-.16,.16),len=s*r.float(.75,1.2);
   for(let j=1;j<=7;j++){
    const t=j/8,d=len*t,py=y+len*(.85*t-.55*t*t);
    for(const side of [-1,1]){
      const yaw=a+side*.9,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;
      fronds.push(matrix([px,py,pz],[-.1,Math.PI/2-yaw,.1*side],[len*.35*Math.sin(Math.PI*t)+.08,len*.38,len*.35*Math.sin(Math.PI*t)+.08]));
    }
   }
  }
 }
 for(let i=0;i<(ctx.mobile?95:final?1100:450);i++){
  const x=r.float(-95,95),z=r.float(-90,122);
  if(!habitatClear(x,z,.9)||(inPrecinct(x,z)&&Math.abs(x)<13)||inBuildingFootprint(x,z))continue;
  if(L.pools.some(p=>Math.abs(x-p.x)<p.w*.55&&Math.abs(z-p.z)<p.d*.55))continue;
  const y=heightAt(x,z);if(r.chance(.42))continue;
  else for(let j=0;j<7;j++)addLeaf([x+r.float(-.6,.6),y+r.float(.25,1.1),z+r.float(-.6,.6)],r.float(0,6.28),r.float(.6,1.7),-.7);
 }
 const leafGeo=blade(THREE,final?8:5);
 function coloredBatch(geo,mat,arr,shadows){
  if(!arr.length)return;if(mat.userData.neighborExposure){geo=geo.clone();geo.setAttribute('aExposure',new THREE.InstancedBufferAttribute(new Float32Array(arr.map(v=>shadows?1:(v.exposure??1))),1));}const m=geom.instanced(geo,mat,arr.map(v=>v.m),{castShadow:shadows});for(let i=0;i<arr.length;i++)m.setColorAt(i,mat.userData.canopyDepth?arr[i].color.clone().lerp(new THREE.Color(0xffffff),.39):arr[i].color);m.instanceColor.needsUpdate=true;if(shadows)m.customDepthMaterial=mat===M.leaf?M.leafDepth:(mat.userData.canopyDepth||new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:mat.map,alphaTest:mat.alphaTest,side:THREE.DoubleSide}));object.add(m);
 }
 object.add(trunks.build({name:'Tapered rainforest branch skeletons'}));
 coloredBatch(leafGeo,M.leaf,leaves,true);
 const macroA=new THREE.Vector3(38.3,24.8,61.3),macroB=new THREE.Vector3(37,24.3,59.8),ray=macroB.clone().sub(macroA);
 const clearMacro=(m,radius)=>{
  const p=new THREE.Vector3().setFromMatrixPosition(m),t=THREE.MathUtils.clamp(p.clone().sub(macroA).dot(ray)/ray.lengthSq(),0,1);
  return p.distanceTo(macroA.clone().addScaledVector(ray,t))>radius+.18;
 };
 for(let i=0;i<3;i++){
  matureLeaves[i]=matureLeaves[i].filter(v=>clearMacro(v.m,.57));
  matureCrowns[i]=matureCrowns[i].filter(v=>clearMacro(v.m,1.1*Math.max(Math.hypot(...v.m.elements.slice(0,3)),Math.hypot(...v.m.elements.slice(8,11)))));
  coloredBatch(leafBlade(THREE,{segments:final?10:6,across:4,aspect:TREE_SPECIES[i].shape,curve:.12,twist:.07}),M.leaf,matureLeaves[i],true);
 }
 const fernBatch=geom.instanced(blade(THREE,4,.7),M.leaf,fronds);fernBatch.customDepthMaterial=M.leafDepth;object.add(fernBatch);
  object.add(geom.instanced(new THREE.CylinderGeometry(.32,1,1,6),M.bark,farTrunks,{castShadow:false}));
 for(let i=0;i<3;i++)if(structuralBranches[i].length){
  const batch=geom.instanced(new THREE.CylinderGeometry([.8,.56,.22][i],1,1,7),M.bark,structuralBranches[i],{castShadow:true});
  batch.name='Connected mid-distance tree stems and branches '+i;object.add(batch);
 }
  // Existing crown instances get broad species/stand-level variation; no floating
 // branches or new disconnected crowns. Darker understory and distant stand,
 // with brighter sun-facing canopy tips retained by the lighting shader.
 for(const v of [...canopy,...midCanopy,...matureCrowns.flat()]){
  const e=v.m.elements,x=e[12],y=e[13],z=e[14];
  const stand=.86+.12*Math.sin(x*.047+Math.cos(z*.043)*1.9)+.085*Math.cos(z*.071)+.035*Math.sin(x*.36+z*.28);
  const back=1-.17*Math.exp(-((x/46)**2+((z+73)/38)**2));
  const lower=.89+.11*THREE.MathUtils.smoothstep(y-heightAt(x,z),10,29);
  v.color.multiplyScalar(stand*back*lower);
 }
 const crownMat=canopyMaterial(THREE,{color:0xa4b58a,map:foliageAtlas(THREE,ctx.rng('leaf atlas')),vertexColors:true,alphaTest:.40,roughness:.82,side:THREE.DoubleSide});
  if(ctx.forestExposure){const all=[...canopy,...midCanopy],values=computeCrownExposure(crownVolumes(all),ctx.sunDir.toArray(),heightAt);all.forEach((v,i)=>v.exposure=values[i]);}
  function speciesBatch(arr,detail,tag){
  const sets=[[],[],[]];
  for(const v of arr){const p=v.m.elements,region=Math.sin(p[12]*.029+Math.cos(p[14]*.021)*2.1)+.7*Math.cos(p[14]*.042);const k=region>.52?1:region<-.62?2:0;sets[k].push(v);}
  const tint=[0xd6ddc4,0xc8d9bb,0xe1e0c0];
  for(let i=0;i<3;i++){
   const material=canopyMaterial(THREE,{color:tint[i],map:foliageAtlas(THREE,ctx.rng(tag+' atlas '+i),i),vertexColors:true,alphaTest:.40,roughness:.82,side:THREE.DoubleSide},{neighborExposure:!!ctx.forestExposure});material.userData.neighborExposure=!!ctx.forestExposure;
      const cloud=foliageCloud(THREE,ctx.rng(tag+' crown '+i),detail,i);
   if(detail&&!ctx.mobile){
    const near=[],far=[];
    for(const v of sets[i]){const m=v.m.elements;(Math.hypot(m[12],m[14])<145?near:far).push(v);}
    coloredBatch(cloud,material,near,true);coloredBatch(cloud,material,far,false);
   }else coloredBatch(cloud,material,sets[i],false);
  }
 }
  // Connected fine foliage at mature tree terminals. Lower count clouds
 // are supported by visible modeled leaflets and actual branch structure.
 for(let i=0;i<3;i++){
  const mat=canopyMaterial(THREE,{color:[0xd6dfc7,0xc4d5b7,0xe1dfbb][i],map:foliageAtlas(THREE,ctx.rng('mature atlas '+i),i),vertexColors:true,alphaTest:.42,roughness:.69,side:THREE.DoubleSide});
  coloredBatch(foliageCloud(THREE,ctx.rng('mature foliage '+i),0,i),mat,matureCrowns[i],true);
 }
 speciesBatch(canopy,0,'far species');
 speciesBatch(midCanopy,ctx.mobile?0:1,'middle species');
 object.add(orchidCluster(ctx),canopyCloseup(ctx),forestFloor(ctx),palms(ctx),forestStrata(ctx),slopeCover(ctx),habitatVegetation(ctx),floweringTrees(ctx));
 
 return {object,anchors:{heroOrchid:[31.4,1.5,61]}};
}
