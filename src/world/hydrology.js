import {poolCauseway} from './pool-causeway.js';
import {cascadeFlow,cascadeWaterMaterial} from './cascade-volume.js';
import {CASCADE_STREAMS} from './cascade-profile.js';
import {aquaticPlants} from './water-plants.js';
import {poolSurface} from './pool-surface.js';
import {poolBed} from './pool-bed.js';
import { Masonry,relief } from './masonry.js';
export async function build(ctx){
 const {THREE,M,L,geom}=ctx;const object=new THREE.Group(), m=new Masonry(ctx,'Flooded embankments'), b=new geom.Builder();
 const poolUpdates=[];
 for(const p of L.pools){
  if(!ctx.mobile){object.add(poolSurface(ctx,p));}
  else{const water=new THREE.Mesh(new THREE.PlaneGeometry(p.w,p.d,1,1),M.water);water.rotation.x=-Math.PI/2;water.position.set(p.x,p.y,p.z);water.receiveShadow=true;object.add(water);}
  m.wall(M.wet,p.x-p.w/2,-.65,p.z,p.d,1.6,1.6,Math.PI/2,.12);
  m.wall(M.wet,p.x+p.w/2,-.65,p.z,p.d,1.6,1.6,Math.PI/2,.12);
  if(p.x<0)m.wall(M.wet,p.x,-.65,p.z+p.d/2,p.w,1.6,1.6,0,.12);
  else{
   // A narrow controlled spillway through the east basin's downstream coping.
   const gap=2.0,half=(p.w-gap)/2,front=p.z+p.d/2;
   for(const s of [-1,1])m.wall(M.wet,p.x+s*(gap/2+half/2),-.65,front,half,1.6,1.6,0,0);
   m.stone(M.wet,p.x,-.79,front,2.0,.55,2.1,0,0);
   const spillMat=cascadeWaterMaterial(THREE,{uTime:ctx.G?.uTime||{value:0},uSun:{value:ctx.sunDir||new THREE.Vector3(-.8,.4,.4).normalize()}});spillMat.side=THREE.DoubleSide;
   const pts=[[-1,p.y,front-.85],[1,p.y,front-.85],[-1,p.y-.03,front+.8],[1,p.y-.03,front+.8],[-.86,p.y-.24,front+1.32],[.86,p.y-.24,front+1.32],[-.66,p.y-.63,front+2.05],[.66,p.y-.63,front+2.05]];
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts.flatMap(([x,y,z])=>[x+p.x,y,z]),3));g.setIndex([0,2,1,1,2,3,2,4,3,3,4,5,4,6,5,5,6,7]);g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,.4,1,.4,0,.7,1,.7,0,1,1,1],2));g.computeVertexNormals();
   const flow=[];for(let i=0;i<8;i++)flow.push(i<4?0.:i<6?.45:.85,.85,3.7);g.setAttribute('aFlow',new THREE.Float32BufferAttribute(flow,3));
   const spill=new THREE.Mesh(g,spillMat);spill.name='East basin controlled overflow';object.add(spill);
   for(const s of [-1,1])m.stone(M.wet,p.x+s*1.20,-.92,front+1.0,.45,.72,3.8,0,.005);
   m.stone(M.wet,p.x,-1.40,front+2.0,1.98,.35,3.0,0,0);
  }
  const bottom=poolBed(ctx,p);object.add(bottom.object);poolUpdates.push(bottom.update);
 }
 // Cascade over two existing stone weirs at the north of the west court.
 const x=-43;
 // Deep, connected cisterns instead of water laid over solid top slabs.
 m.platform(M.wet,x,-.4,-7.1,28,7.0,8.58);
 m.platform(M.wet,x,-.4,-13.35,28,6.6,8.58);
 m.stone(M.wet,x,8.20,-9.92,26.8,.16,13.96,0,0);
 // Sill at actual hydraulic lip, continuous crest across every channel.
 m.stone(M.wet,x,8.52,-3.15,28,.67,1.0,0,0);
 m.platform(M.wet,x,-.4,.1,28,8.4,3.28);
 m.stone(M.wet,x,2.94,.1,26.6,.14,8.4,0,0);
 m.stone(M.wet,x,3.25,4.72,28,.59,1.0,0,0);
 for(const s of [-1,1]){
  m.stone(M.wet,x+s*13.46,3.25,.05,.88,.92,9.12,0,0);
  m.stone(M.wet,x+s*13.45,9.04,-13.4,.82,1.70,6.9,0,0);
 }
 m.wall(M.wet,x,8.20,-16.82,27.5,2.10,.78,0,0,.52);
 // Lower receiving basin connects the first fall to the second lip.
 const lower=ctx.mobile?new THREE.Mesh(new THREE.PlaneGeometry(26.02,9.18),M.water):poolSurface(ctx,{x,y:3.56,z:.62,w:26.02,d:9.18,header:true});
 if(ctx.mobile){lower.rotation.x=-Math.PI/2;lower.position.set(x,3.56,.62);}
 lower.name='Connected middle receiving basin';object.add(lower);
 for(const s of [-1,1]){
  for(let k=0;k<3;k++){
   const xx=x+s*(12.8-k*.21);
   m.stone(M.limestone,xx,1.1+k*1.14,4.25,1.7-k*.25,.85,1.32,0,.06);
  }
  m.stone(M.basalt,x+s*13.1,5.75,-3.8,1.65,5.5,2.0,0,.055);
  m.stone(M.limestone,x+s*13.1,8.69,-3.8,2.05,.31,2.3,0,.02);
  relief(ctx,b,x+s*13.1,6.9,-2.70,.58,M.limestone);
 }
 for(const off of [-12,-6.3,.9,8.3,13]){
  relief(ctx,b,x+off,7.37,-2.70,.46,M.limestone);
  relief(ctx,b,x+off,2.6,5.16,.34,M.basalt);
 }
 // Visible elevated header cistern with stone intake openings. The feeder
 // apron joins the exact start of the existing gravity-driven upper streams.
 const feeder=new THREE.Group();feeder.name='Elevated stone aqueduct and header reservoir';
 const capY=10.43, backZ=-9.72;
 // Open partition: the upstream cistern feeds these unobstructed sluices.
 // No solid wall behind the ports. Water passes beneath their lintels.
 for(const s of [-1,1]){
  m.stone(M.basalt,x+s*13.45,9.26,-6.64,.55,.82,7.0,0,.008);
  m.stone(M.limestone,x+s*13.45,9.75,-6.64,.83,.19,7.0,0,.008);
 }
 // Five open sluices feed the reservoir; piers occupy the gaps, not the openings.
 const ports=CASCADE_STREAMS.map(s=>({x:x+s.offset,w:Math.min(s.width*.66,2.7)}));
 let left=x-13.65;
 for(const port of ports){
  const right=port.x-port.w*.5;
  if(right>left)m.stone(M.wet,(left+right)*.5,9.28,backZ,right-left,1.80,.85,0,.008);
  m.stone(M.limestone,port.x,10.19,backZ,port.w+.28,.40,1.05,0,.006);
  left=port.x+port.w*.5;
 }
 if(left<x+13.65)m.stone(M.wet,(left+x+13.65)*.5,9.28,backZ,x+13.65-left,1.80,.85,0,.008);
 for(let i=0;i<15;i++)m.stone(M.limestone,x-12.6+i*1.8,capY,backZ,1.78,.24,1.34,0,.006);
 const feedMat=M.water.clone();feedMat.onBeforeCompile=M.water.onBeforeCompile;feedMat.customProgramCacheKey=M.water.customProgramCacheKey;feedMat.metalness=0;feedMat.roughness=.23;feedMat.opacity=.96;
 const sheet=new THREE.Mesh(new THREE.PlaneGeometry(26.1,14.0,1,1),feedMat);
 sheet.rotation.x=-Math.PI/2;sheet.position.set(x,8.91,-9.68);sheet.name='Visible connected upper reservoir water';
 if(!ctx.mobile){
  const header=poolSurface(ctx,{x,y:8.91,z:-9.68,w:26.1,d:14.0,header:true});
  header.name='V12D connected upstream cistern and spillway';feeder.add(header);sheet.geometry.dispose();feedMat.dispose();
 }else feeder.add(sheet);
 object.add(feeder);
 const cascade=cascadeFlow(ctx);object.add(cascade.object);
 object.add(m.finish(),b.build({name:'water reliefs'}),aquaticPlants(ctx),poolCauseway(ctx));
 return {object,update:t=>{cascade.update(t);for(const f of poolUpdates)f(t);},anchors:{waterfalls:[-43,5,5]}};
}
