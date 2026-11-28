// One shared, camera-aligned color/depth capture for both pools, with recursion
// prevented and renderer state restored even if the nested render throws.
export function withHiddenObjects(objects,render){
 const states=objects.map(o=>[o,o.visible]);
 try{for(const o of objects)o.visible=false;return render();}
 finally{for(const [o,visible] of states)o.visible=visible;}
}
export function transmissionKey(camera,time,target,face=0,mip=0){
 return [camera.uuid,target?.texture?.uuid||'screen',face,mip,time,...camera.matrixWorld.elements,...camera.projectionMatrix.elements].join('|');
}
export function createPoolTransmission(ctx){
 const {THREE}=ctx;
 let target=null,lastKey=null;
 const res=new THREE.Vector2(),viewProjection=new THREE.Matrix4(),invProjection=new THREE.Matrix4(),camWorld=new THREE.Matrix4();
 function capture(renderer,scene,camera,surfaces){
  const previous=renderer.getRenderTarget(),face=renderer.getActiveCubeFace?.()||0,mip=renderer.getActiveMipmapLevel?.()||0;
  const key=transmissionKey(camera,ctx.G?.uTime?.value||0,previous,face,mip);
  if(target&&lastKey===key)return target;
  const base=previous?res.set(previous.width,previous.height):renderer.getDrawingBufferSize(res);
  const scale=ctx.quality==='final'?(base.x>=1280?.77:.60):.40,w=Math.max(192,Math.round(base.x*scale)),h=Math.max(108,Math.round(base.y*scale));
  if(!target||target.width!==w||target.height!==h){
   target?.dispose();
   const depth=new THREE.DepthTexture(w,h,THREE.FloatType);depth.format=THREE.DepthFormat;
   target=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthTexture:depth,depthBuffer:true,samples:0,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
  }
  const xr=renderer.xr.enabled,shadows=renderer.shadowMap.autoUpdate,auto=renderer.autoClear;
  const excluded=[...surfaces];
  scene.traverseVisible(o=>{if(o.userData.excludePoolTransmission)excluded.push(o);});
  try{
   renderer.xr.enabled=false;renderer.shadowMap.autoUpdate=false;renderer.autoClear=true;
   withHiddenObjects([...new Set(excluded)],()=>{
    renderer.setRenderTarget(target);
    renderer.state.buffers.depth.setMask(true);
    renderer.render(scene,camera);
   });
   viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   invProjection.copy(camera.projectionMatrixInverse);camWorld.copy(camera.matrixWorld);
   lastKey=key;
   return target;
  }finally{
   renderer.xr.enabled=xr;renderer.shadowMap.autoUpdate=shadows;renderer.autoClear=auto;
   renderer.setRenderTarget(previous,face,mip);
   if(camera.viewport)renderer.state.viewport(camera.viewport);
  }
 }
 return {capture,viewProjection,invProjection,camWorld,dispose(){target?.dispose();target=null;lastKey=null;}};
}
