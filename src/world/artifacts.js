import {Masonry,relief} from './masonry.js';
import {carveGuardian} from './guardian-sculpt.js';
export async function build(ctx){
 const {THREE,M,geom}=ctx,m=new Masonry(ctx,'Carved objects'),b=new geom.Builder(),r=ctx.rng('artifacts');
 // Guardians: stylized original anthropomorphic stone figures, monumental shoulders, carved eyes,
 // nose, lips and solar headdresses. Geometry is layered, not a texture-only face.
 for(let i=0;i<6;i++){
  const x=-19,z=52-i*6.7,sc=1-r.float(0,.08),y=0;
  m.stone(M.basalt,x,.36,z,4.4,.72,3.8,0,0);
  m.stone(M.limestone,x,.93,z,3.8,.42,3.4,0,0);
  m.stone(M.basalt,x,2.9,z,2.8*sc,3.5,1.8,0,.02);
  m.stone(M.limestone,x,4.35,z,3.5*sc,.85,2.1,0,.01);
  for(const side of [-1,1]){
   m.stone(M.basalt,x+side*1.55,3.3,z+.2,.8,2.5,.94,0,.02);

  }
  if(i!==4){
   carveGuardian(ctx,b,x,z);
  }
  relief(ctx,b,x,3.0,z+.94,.67,M.paint);
 }
 // Archive tablet partially submerged, with tessellated original geometric script.
 m.stone(M.wet,40,-.88,15,1.9,2.3,.36,0,0);
 for(let x=39.45;x<=40.55;x+=.55)for(let y=-1.55;y<.05;y+=.5)relief(ctx,b,x,y,15.20,.16,M.limestone);
 // Pillar close-up on the east front of the monument.
 m.stone(M.basalt,15,5.6,-1.6,2.2,4.1,.85,0,0);
 relief(ctx,b,15,7.3,-1.13,.77,M.limestone);
 // Broken vessels, pottery, stone and mosaic detritus scattered near ruins but not in the primary path.
 const pot=geom.lathe([[.20,0],[.35,.12],[.44,.45],[.34,.74],[.22,.82],[.23,.91],[.30,.93],[.30,.88],[.18,.84],[.16,.73],[.28,.43],[.25,.16],[.10,.06]],24);
 const rocks=[],pots=[];
 for(let i=0;i<360;i++){
  const x=r.float(-70,70),z=r.float(-55,92);if(Math.abs(x)<7||ctx.L.pools.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))continue;
  const y=ctx.modules.terrain?.heightAt(x,z)??0;
  if(r.chance(.10))pots.push(geom.mat4([x,y+.08,z],[r.float(-.7,.7),r.float(0,6.28),r.float(-.5,.5)],r.float(.5,1.1)));
  else rocks.push(geom.mat4([x,y+.18,z],[r.float(-1,1),r.float(0,6.28),r.float(-1,1)],[r.float(.16,.8),r.float(.12,.45),r.float(.2,.75)]));
 }
 const object=new THREE.Group();object.add(m.finish(),b.build({name:'Sculpted guardian faces'}),geom.instanced(pot,M.sand,pots),geom.instanced(new THREE.IcosahedronGeometry(1,1),M.basalt,rocks));return {object};
}
