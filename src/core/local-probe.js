// Local interior IBL: adapted from Golden Temple's MIT-licensed
// interior-mats.js / finalizeInterior, with the installed Three.js chunk
// preserved (including anisotropy/retroreflection) and safe ray denominators.
import * as THREE from 'three';
import {patch} from './materials.js';
export function boxProject(material,box){
 const prev=material.onBeforeCompile,key=material.customProgramCacheKey.bind(material);
 const uniforms={uRoomMin:{value:new THREE.Vector3(...box.min)},uRoomMax:{value:new THREE.Vector3(...box.max)},uRoomProbe:{value:new THREE.Vector3(...box.probe)}};
 material.onBeforeCompile=(s,r)=>{
  prev(s,r);Object.assign(s.uniforms,uniforms);
  const chunk=THREE.ShaderChunk.envmap_physical_pars_fragment;
  const anchor='reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );';
  if(!chunk.includes(anchor))throw Error('Local probe: unsupported environment shader chunk');
  s.fragmentShader=s.fragmentShader.replace('#include <envmap_physical_pars_fragment>',`
   uniform vec3 uRoomMin,uRoomMax,uRoomProbe;
   ${chunk.replace(anchor,anchor+`
    vec3 insideRoom=step(uRoomMin,vWPos)*step(vWPos,uRoomMax);
    if(insideRoom.x*insideRoom.y*insideRoom.z>.5){
     vec3 rd=reflectVec;
     vec3 safeDir=mix(vec3(-1.),vec3(1.),step(vec3(0.),rd))*max(abs(rd),vec3(1.e-5));
     vec3 tf=max((uRoomMin-vWPos)/safeDir,(uRoomMax-vWPos)/safeDir);
     float t=max(0.,min(tf.x,min(tf.y,tf.z)));
     vec3 bp=vWPos+rd*t-uRoomProbe;
     if(dot(bp,bp)>1.e-8)reflectVec=normalize(mix(normalize(bp),rd,smoothstep(.35,.9,roughness)));
    }
   `)}
  `);
 };
 material.customProgramCacheKey=()=>key()+'-room-box-v1';material.needsUpdate=true;return material;
}
// New instances preserve the original procedural hooks and shared uniforms.
// Material.clone() does not preserve onBeforeCompile, and copies userData
// through JSON, so explicitly use the source parameters/hooks instead.
export function isolateMaterial(source){
 const copy=new source.constructor();
 const userData=source.userData;
 // Three Material.copy serializes userData. Keep shader metadata and texture
 // uniforms out of that operation without mutating the source.
 const proxy=Object.create(source);Object.defineProperty(proxy,'userData',{value:{}});
 copy.copy(proxy);copy.name='Reliquary | '+source.name;
 copy.userData={...userData};
 if(userData.patch)patch(copy,userData.patch);
 return copy;
}
export function makeRoomMaterials(M,box){
 const local={...M};for(const k of ['copper','relic','iris','wet','basalt','limestone','paint']){
  local[k]=isolateMaterial(M[k]);
 }
 for(const k of ['copper','relic','iris','wet'])boxProject(local[k],box);
 return local;
}
export function captureRoomProbe(ctx,materials,box){
 const list=[materials.copper,materials.relic,materials.iris,materials.wet];
 const hidden=new Set(ctx.poolReflectors||[]);
 ctx.scene.traverseVisible(o=>{if(o.isPoints)hidden.add(o);});
 const visibility=[...hidden].map(o=>[o,o.visible]),old=list.map(m=>[m,m.envMap,m.envMapIntensity]);
 const owned=[];let env;
 try{
  for(const o of hidden)o.visible=false;
  for(let pass=0;pass<2;pass++){
   env=ctx.captureEnv(box.probe,{size:256,near:.1});owned.push(env);
   for(const m of list){m.envMap=env;m.envMapIntensity=2.2;m.needsUpdate=true;}
  }
  owned[0].dispose();
  return env;
 }catch(error){
  for(const [m,map,intensity] of old){m.envMap=map;m.envMapIntensity=intensity;m.needsUpdate=true;}
  for(const e of owned)e.dispose();
  throw error;
 }finally{for(const [o,v] of visibility)o.visible=v;}
}
