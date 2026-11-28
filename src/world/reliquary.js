import {chamberDetail} from './chamber-detail.js';
import {ceremonialChamber} from './chamber-ceremonial.js';
import {instrumentDetail} from './celestial-instrument.js';
import { Masonry,relief } from './masonry.js';
import {makeRoomMaterials,captureRoomProbe,isolateMaterial} from '../core/local-probe.js';
export const ROOM_PROBE={min:[-9,.2,-41],max:[9,4.8,-16],probe:[0,3.1,-23]};
export async function build(ctx){
 const source=ctx,local=ctx.quality==='final'&&ctx.localRoomProbe!==false;
 if(local)ctx={...ctx,M:makeRoomMaterials(ctx.M,ROOM_PROBE)};
 const {THREE,M,geom}=ctx,m=new Masonry(ctx,'Substructure chamber'),b=new geom.Builder(),object=new THREE.Group();
 const z=-29;
 m.stone(M.wet,0,.06,z,18,.22,25,0,0);
 m.wall(M.basalt,-9,.1,z,24,4.8,1.1,Math.PI/2);
 m.wall(M.basalt,9,.1,z,24,4.8,1.1,Math.PI/2);
 m.wall(M.basalt,0,.1,z-12,18,4.8,1.1);
 for(const side of [-1,1])for(let i=0;i<4;i++){
  m.column(M.limestone,side*6.5,.2,z+8-i*5.5,4.65,.62);
  relief(ctx,b,side*6.5,2.9,z+8-i*5.5+.6,.32,M.paint);
 }
 for(let i=0;i<5;i++)relief(ctx,b,-6+i*3,2.8,z-11.34,.8,M.limestone);
 for(let i=0;i<3;i++)m.stone(M.basalt,0,.24+i*.25,z+1,5.4-i*.8,.25,4.2-i*.6,0,0);
 // A celestial calculating mechanism: concentric bronze rings with individually shaped engraved teeth.
 const artifact=new THREE.Group();artifact.position.set(0,2.7,-26.4);object.add(artifact);
 function ring(radius,tube,mat){
  const mesh=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,16,96),mat);mesh.castShadow=true;mesh.receiveShadow=true;artifact.add(mesh);
 }
 ring(1.55,.10,M.copper);ring(1.26,.05,M.relic);ring(.92,.065,M.copper);ring(.59,.040,M.relic); artifact.add(instrumentDetail(ctx));
 const gearB=new geom.Builder();
 for(let i=0;i<72;i++){
  const a=i*Math.PI/36,rad=i%6===0?1.7:1.65;
  gearB.box(i%6===0?M.relic:M.copper,.065,i%6===0?.28:.14,.12,[Math.cos(a)*rad,Math.sin(a)*rad,0],[0,0,a-Math.PI/2],.015);
  if(i%3===0)gearB.box(M.paint,.032,.13,.04,[Math.cos(a)*1.35,Math.sin(a)*1.35,.12],[0,0,a-Math.PI/2],.008);
 }
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  gearB.box(M.copper,.11,.70,.13,[Math.cos(a)*.96,Math.sin(a)*.96,0],[0,0,a-Math.PI/2],.015);
  relief(ctx,gearB,Math.cos(a)*1.06,Math.sin(a)*1.06,.11,.13,M.relic);
 }
 artifact.add(gearB.build({name:'Celestial rings and engraving'}));
 const coreMat=isolateMaterial(M.iris);coreMat.color.multiplyScalar(.54);coreMat.emissiveIntensity*=.32;coreMat.roughness=.54;coreMat.envMapIntensity=.42;
 const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.46,5),coreMat);core.scale.z=.40;artifact.add(core);
 const inner=new THREE.Mesh(new THREE.TorusGeometry(.67,.026,8,72),M.relic);inner.rotation.y=.6;artifact.add(inner);
 // Contained warm light, restrained teal reflection.
 const lamp=new THREE.PointLight(0xffc58f,54,19,2);lamp.position.set(2,3.0,-23);object.add(lamp);
 const teal=new THREE.PointLight(0x77d8ca,1.55,7,2);teal.position.set(0,2.7,-25.8);object.add(teal);
 const fill=new THREE.SpotLight(0xffe4b1,102,24,.36,.88,2);fill.position.set(-4,4.6,-19);fill.target.position.set(0,2,-26);object.add(fill,fill.target);
 const bounce=new THREE.PointLight(0x9bb6ab,28,20,2);bounce.position.set(0,3.9,-17.5);object.add(bounce);
 const back=new THREE.PointLight(0x98b7a2,30,14,2);back.position.set(0,3.9,-35);object.add(back);
 // Continuous structural soffit below the sanctuary platform; no sky-visible slots.
 b.box(M.basalt,17.0,.18,24.1,[0,4.96,-28.5],[0,0,0],.015);
 for(let i=0;i<5;i++){
  const zz=-39+i*4.8;
  m.stone(M.basalt,0,4.65,zz,17.5,.45,.75,0,0);
  m.stone(M.limestone,0,4.39,zz,16.8,.18,.42,0,0);
 }
 object.add(m.finish(),b.build({name:'Chamber carving'}),chamberDetail(ctx));
 if(ctx.chamberStage!==false)object.add(ceremonialChamber(ctx));
 return {object,finalize:local?()=>captureRoomProbe(source,M,ROOM_PROBE):undefined,update(t){inner.rotation.z=.04*t;inner.rotation.y=.6+.06*Math.sin(t*.3);},ambientVolumes:[{min:[-8,.1,-41],max:[8,4.9,-17],tint:[.29,.32,.30],soft:.35}]};
}
