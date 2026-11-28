import * as T from 'three';
import {Pipeline} from './post.js';
import {samplePattern} from './sampling.js';
import {presets} from './env.js';
import {makeSky} from './sky.js';
import {makeLighting} from './lighting.js';
import {atmosphere} from './atmosphere.js';
import {FPS, frameLocation, shotAt} from '../shots.js';

function planarReflection(renderer,scene,hydrology,preset) {
  if(!hydrology) return ()=>{};
  const target=new T.WebGLRenderTarget(preset.reflection,Math.round(preset.reflection*.62),{
    type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace
  });
  const mirror=new T.PerspectiveCamera();
  const {reflection,reflectorLevel:level,reflectors}=hydrology;
  const plane=new T.Plane(new T.Vector3(0,1,0),-level);
  const clip=new T.Vector4(), q=new T.Vector4();
  const viewPlane=new T.Plane();
  const direction=new T.Vector3();
  reflection.texture.value=target.texture;
  return camera=>{
    reflection.active.value=0;
    if(camera.position.y<level+.04 || camera.position.y>62) return;
    mirror.position.copy(camera.position);
    mirror.position.y=2*level-mirror.position.y;
    camera.getWorldDirection(direction);
    direction.y*=-1;
    mirror.up.set(0,1,0);
    mirror.lookAt(direction.add(mirror.position));
    mirror.updateMatrixWorld(true);
    mirror.projectionMatrix.copy(camera.projectionMatrix);
    reflection.matrix.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    // Oblique near plane, following the technique used by the Three.js Reflector addon.
    viewPlane.copy(plane).applyMatrix4(mirror.matrixWorldInverse);
    clip.set(...viewPlane.normal,viewPlane.constant);
    const e=mirror.projectionMatrix.elements;
    q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
    clip.multiplyScalar(2/clip.dot(q));
    e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1-.002;e[14]=clip.w;
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
    const previous=reflectors.map(mesh=>mesh.visible);
    reflectors.forEach(mesh=>{mesh.visible=false;});
    renderer.setRenderTarget(target);
    renderer.clear(true,true,false);
    try {
      renderer.render(scene,mirror);
    } finally {
      reflectors.forEach((mesh,i)=>{mesh.visible=previous[i];});
    }
    reflection.active.value=1;
  };
}

export function makeRenderer(canvas,built) {
  const preset=presets[built.quality];
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,stencil:false,
    powerPreference:'high-performance',preserveDrawingBuffer:true});
  const gl=renderer.getContext();
  if(!gl.getExtension('EXT_color_buffer_float')) throw new Error('This WebGL 2 device cannot render half-float HDR targets');
  const debug=gl.getExtension('WEBGL_debug_renderer_info');
  const device={
    vendor:gl.getParameter(debug?.UNMASKED_VENDOR_WEBGL??gl.VENDOR),
    renderer:gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL??gl.RENDERER),
    version:gl.getParameter(gl.VERSION)
  };
  renderer.toneMapping=T.NoToneMapping;
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.info.autoReset=false;
  renderer.debug.onShaderError=(context,program,vertex,fragment)=>{
    const log=[context.getProgramInfoLog(program),context.getShaderInfoLog(vertex),context.getShaderInfoLog(fragment)].filter(Boolean);
    throw new Error('GLSL compilation failed\n'+log.join('\n'));
  };

  const scene=new T.Scene();
  const sky=makeSky();
  scene.add(sky,built.world);
  const fitLight=makeLighting(scene,preset);
  const setFog=atmosphere(scene);
  const reflect=planarReflection(renderer,scene,built.modules.hydrology,preset);
  const camera=new T.PerspectiveCamera(42,16/9,.045,510);
  const post=new Pipeline(renderer,preset);
  let width=0,height=0;
  const update=(sample,time,tap)=>{
    built.update(time,sample.underground);
    for(const [name,module] of Object.entries(built.modules)) if(name!=='reliquary'&&name!=='effects') {
      module.object.visible=!sample.underground;
    }
    sky.visible=!sample.underground&&!sample.underwater;
    fitLight(sample,tap);
    setFog(camera,built,sample);
  };
  const resize=(w,h)=>{
    if(w===width&&h===height) return;
    width=w;height=h;
    renderer.setSize(w,h,false);
    post.resize(w,h);
    camera.aspect=w/h;
  };
  const place=(sample,tap)=>{
    camera.position.copy(sample.position);
    camera.lookAt(sample.look);
    const sensor=36/camera.aspect;
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(sensor/(2*sample.focal)));
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8]+=2*tap.x/width;
    camera.projectionMatrix.elements[9]+=2*tap.y/height;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
  };
  function draw(getSample,time,spp,shutter=.5) {
    renderer.info.reset();
    post.begin();
    let sample;
    const taps=samplePattern(spp);
    for(const tap of taps){
      const offset=tap.shutter*shutter/FPS;
      sample=getSample(offset);
      place(sample,tap);
      update(sample,time+offset,tap);
      renderer.shadowMap.autoUpdate=true;
      if(!sample.underground&&!sample.underwater){
        reflect(camera);
        if(built.modules.hydrology?.reflection.active.value) renderer.shadowMap.autoUpdate=false;
      } else if(built.modules.hydrology) built.modules.hydrology.reflection.active.value=0;
      post.accumulate(scene,camera,tap.weight);
    }
    const frame=getSample(0);
    post.finish(frame);
    return report(frame);
  }
  function renderShot(index,seconds,spp=1,shutter=.5) {
    return draw(offset=>shotAt(index,seconds+offset),index*7+seconds,spp,shutter);
  }
  function renderFrame(frame,spp=8,shutter=.5) {
    const {index,seconds}=frameLocation(frame);
    return renderShot(index,seconds,spp,shutter);
  }
  function report(sample) {
    const {calls,triangles,points}=renderer.info.render;
    return {width,height,device,calls,triangles,points,
      camera:{position:sample.position.toArray(),look:sample.look.toArray(),focal:sample.focal,
        focus:sample.focus,fstop:sample.fstop,exposure:sample.exposure,underwater:sample.underwater,underground:sample.underground}};
  }
  return {renderer,camera,resize,draw,renderShot,renderFrame,device};
}
