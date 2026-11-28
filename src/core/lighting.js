import * as T from 'three';
import {sunDirection} from './env.js';

let patched=false;
function stabilizeShadowKernel() {
  if(patched) return;
  // Fixed PCF rotation adapted from Golden Temple src/core/fog.js (MIT).
  const source=T.ShaderChunk.shadowmap_pars_fragment;
  const pattern=/interleavedGradientNoise\( gl_FragCoord\.xy \)\s*\*\s*PI2/g;
  if(!pattern.test(source)) throw new Error('Directional shadow shader changed');
  T.ShaderChunk.shadowmap_pars_fragment=source.replace(pattern,'0.78539816');
  patched=true;
}

export function makeLighting(scene,preset) {
  stabilizeShadowKernel();
  const hemisphere=new T.HemisphereLight('#e0f5da','#6a684f',1.75);
  const sun=new T.DirectionalLight('#fff0ce',3.25);
  sun.castShadow=true;
  sun.shadow.mapSize.set(preset.shadow,preset.shadow);
  sun.shadow.normalBias=.09;
  sun.shadow.bias=-.00024;
  sun.shadow.radius=2.3;
  const bounce=new T.DirectionalLight('#adcbbf',.76);
  bounce.position.set(20,17,17);
  scene.add(sun,sun.target,hemisphere,bounce);
  const right=new T.Vector3().crossVectors(sunDirection,new T.Vector3(0,1,0)).normalize();
  const up=new T.Vector3().crossVectors(right,sunDirection).normalize();
  const center=new T.Vector3(), direction=new T.Vector3(), cam=sun.shadow.camera;
  return (sample,tap)=>{
    const {shadowRadius:radius, underground}=sample;
    const step=radius*2/preset.shadow;
    center.fromArray(sample.shadowCenter);
    // Keep the frustum aligned with whole shadow texels in the fixed light basis.
    for(const axis of [right,up]){
      const projected=center.dot(axis);
      center.addScaledVector(axis,Math.round(projected/step)*step-projected);
    }
    direction.copy(sunDirection).addScaledVector(right,tap.sunX).addScaledVector(up,tap.sunY).normalize();
    sun.target.position.copy(center);
    sun.position.copy(center).addScaledVector(direction, radius+52);
    cam.left=cam.bottom=-radius;
    cam.right=cam.top=radius;
    cam.near=.15;
    cam.far=2*radius+92;
    cam.updateProjectionMatrix();
    sun.intensity=underground?0.0:3.25;
    sun.castShadow=!underground;
    hemisphere.intensity=underground?.35:1.75;
    bounce.intensity=underground?.17:.76;
  };
}
