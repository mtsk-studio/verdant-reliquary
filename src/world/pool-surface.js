import {Reflector} from 'three/addons/objects/Reflector.js';
import {NOISE} from '../core/glsl.js';
import {POOL_IMPACTS} from './pool-profile.js';
import {createPoolTransmission,withHiddenObjects} from './pool-transmission.js';

// The mirror pass and camera-aligned color/depth transmission pass are independent.
// The latter captures actual submerged masonry, plants and sediment, not a fake painted floor.
export function withReflectionExclusion(surfaces,current,render){
 return withHiddenObjects(surfaces.filter(o=>o!==current),render);
}
export function poolSurface(ctx,p){
 const {THREE}=ctx,geometry=new THREE.PlaneGeometry(p.w,p.d),advanced=!!ctx.waterOptics&&!!ctx.sun;
 const dummyShadow=advanced?new THREE.DepthTexture(1,1,THREE.UnsignedIntType):null;
 if(dummyShadow){dummyShadow.format=THREE.DepthFormat;dummyShadow.compareFunction=THREE.LessEqualCompare;dummyShadow.minFilter=THREE.NearestFilter;dummyShadow.magFilter=THREE.NearestFilter;dummyShadow.needsUpdate=true;}
 const shader={
  name:'Rainforest pool optical surface',
  uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},tTransmission:{value:null},tTransmissionDepth:{value:null},
   uInvProjection:{value:new THREE.Matrix4()},uCamWorld:{value:new THREE.Matrix4()},uViewProjection:{value:new THREE.Matrix4()},
   tReflDepth:{value:null},uMirrorInvProj:{value:new THREE.Matrix4()},uMirrorWorldUV:{value:new THREE.Matrix4()},uMirrorPosition:{value:new THREE.Vector3()},
   uTime:{value:0},uSun:{value:ctx.sunDir?.clone()||new THREE.Vector3(-.8,.4,.4).normalize()},tSunShadow:{value:dummyShadow},uSunShadowMatrix:{value:new THREE.Matrix4()},uSunRadiance:{value:new THREE.Vector3(1,1,1)},uShadowReady:{value:0},uReflectionRes:{value:new THREE.Vector2(1024,576)},
   uPoolRect:{value:new THREE.Vector4(p.x-p.w*.5,p.z-p.d*.5,p.x+p.w*.5,p.z+p.d*.5)},
   uWest:{value:p.x<0&&!p.header?1:0},uHeader:{value:p.header?1:0},uImpacts:{value:POOL_IMPACTS.map(a=>new THREE.Vector3(...a))}},
  vertexShader:`uniform mat4 textureMatrix; varying vec4 vReflect,vClip; varying vec3 vWorld;
  #include <fog_pars_vertex>
  void main(){vReflect=textureMatrix*vec4(position,1.);vWorld=(modelMatrix*vec4(position,1.)).xyz;
  
  #ifdef USE_FOG
  vFogWorldPos=vWorld;
  #endif
  vClip=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vClip;}`,
  fragmentShader:`uniform vec3 color;uniform sampler2D tDiffuse,tTransmission,tTransmissionDepth,tReflDepth;
  uniform mat4 uMirrorInvProj,uMirrorWorldUV;uniform vec3 uMirrorPosition;
  uniform float uTime,uWest,uHeader;uniform vec3 uSun,uImpacts[5];uniform vec4 uPoolRect;
  ${advanced?`precision highp sampler2DShadow;
  uniform sampler2DShadow tSunShadow;uniform mat4 uSunShadowMatrix;uniform vec3 uSunRadiance;uniform float uShadowReady;uniform vec2 uReflectionRes;
  float poolShadow(vec3 p){if(uShadowReady<.5)return 1.;vec4 s=uSunShadowMatrix*vec4(p+vec3(0.,.018,0.),1.);vec3 q=s.xyz/s.w;
  if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return 1.;return texture(tSunShadow,vec3(q.xy,q.z-.0002));}`:''}
  uniform mat4 uInvProjection,uCamWorld,uViewProjection;
  varying vec4 vReflect,vClip;varying vec3 vWorld;
  ${NOISE}
  #include <fog_pars_fragment>
  float bandFade(float fp,float lambda){return 1.-smoothstep(.18,.8,fp/lambda);}
  float windPatch(vec2 p){return smoothstep(.40,.72,.5+.5*n_fbm(p*.085-vec2(uTime*.025,uTime*.011),3));}
  float wave(vec2 p,float fp){
   float gust=windPatch(p);
   float h=.0045*sin(dot(p,vec2(1.12,.68))-uTime*1.48)+.0020*sin(dot(p,vec2(-2.5,3.2))+uTime*2.1)*bandFade(fp,1.4);
   vec2 q=vec2(dot(p,vec2(.88,.475)),dot(p,vec2(-.475,.88)));float amp=.07+.93*gust;
   h+=amp*(.0024*n_fbm(vec2(q.x/1.15-uTime*.23,q.y/2.1),3)*bandFade(fp,1.15)+.0011*n_fbm(vec2(q.x/.43-uTime*.49,q.y/.83+3.),2)*bandFade(fp,.43)+.00044*n_fbm(vec2(q.x/.16-uTime*.8,q.y/.29+8.),2)*bandFade(fp,.16)+.00012*n_fbm(vec2(q.x/.055-uTime*1.3,q.y/.09),2)*bandFade(fp,.055));
   float crossWave=n_fbm(p*.17+vec2(uTime*.06,-uTime*.05),3);h+=.0012*sin(dot(p,vec2(3.8,1.7))-uTime*2.7+crossWave*3.)*bandFade(fp,1.5);
   if(uHeader>.5){float drift=n_fbm(vec2(p.x*.65,p.y*.95-uTime*.72),3);h+=.008*drift*bandFade(fp,1.0)+.004*sin(p.y*5.-uTime*3.+drift*2.)*bandFade(fp,1.25);}
   if(uWest>.5){for(int i=0;i<5;i++){vec3 a=uImpacts[i];float d=length((p-a.xy)*vec2(.85,1.));
    h+=.032*exp(-d*.38)*sin(d*4.4-uTime*4.6+a.x*.6)*smoothstep(0.,.5,d)*min(1.,a.z/3.)*bandFade(fp,1.4);}}
   return h;
  }
  vec3 reconstruct(vec2 uv,float d){
   vec4 v=uInvProjection*vec4(uv*2.-1.,d*2.-1.,1.);
   return (uCamWorld*vec4(v.xyz/v.w,1.)).xyz;
  }
  bool submerged(vec3 p,float d){
   return d<.999999 && p.y<vWorld.y-.012 && p.x>uPoolRect.x-.3 && p.x<uPoolRect.z+.3 && p.z>uPoolRect.y-.3 && p.z<uPoolRect.w+.3;
  }
  vec2 projectPoint(vec3 p){vec4 clip=uViewProjection*vec4(p,1.);return clip.xy/max(.0001,clip.w)*.5+.5;}
  vec2 safeUV(vec2 p){return clamp(p,vec2(.002),vec2(.998));}
  void main(){
   vec2 p=vWorld.xz;
   float fp=max(length(fwidth(p)),.0001),eps=clamp(fp*.6,.006,.06);float h=wave(p,fp);vec2 grad=vec2(wave(p+vec2(eps,0.),fp)-h,wave(p+vec2(0.,eps),fp)-h)/eps;
   // Reduce distortion over shallow east shelves while preserving grazing reflection.
   float shore=min(min(p.x-uPoolRect.x,uPoolRect.z-p.x),min(p.y-uPoolRect.y,uPoolRect.w-p.y));
   float eastShallow=(1.-smoothstep(.25,3.8,shore));
   float aa=1.-smoothstep(.12,.75,length(fwidth(p*6.)));
   float farCalm=smoothstep(24.,95.,length(cameraPosition-vWorld));grad*=mix(.38,1.,aa)*mix(1.,.72,eastShallow)*mix(1.,.52,farCalm);
   vec3 N=normalize(vec3(-grad.x,1.,-grad.y)),V=normalize(cameraPosition-vWorld);
   float cosV=clamp(dot(N,V),.0,1.);
   float fres=.0204+.9796*pow(1.-cosV,5.);
   vec2 screen=safeUV(vClip.xy/vClip.w*.5+.5);
   float d=texture2D(tTransmissionDepth,screen).r;
   vec3 bottom=reconstruct(screen,d);
   bool valid=submerged(bottom,d);
   float depth=valid?clamp(vWorld.y-bottom.y,.015,5.):2.4;
   vec3 ray=refract(-V,N,1./1.333);
   if(ray.y>-.08)ray=normalize(vec3(ray.x,-.08,ray.z));
   vec3 projected=vWorld+ray*depth/max(.12,-ray.y);
   vec2 delta=projectPoint(projected)-screen;
   delta*=min(1.,.065/max(.0001,length(delta)));
   vec2 uv=safeUV(screen+delta);
   float d2=texture2D(tTransmissionDepth,uv).r;vec3 hit=reconstruct(uv,d2);
   if(!submerged(hit,d2)||abs(hit.y-bottom.y)>1.65){uv=screen;hit=bottom;d2=d;}
   bool hasFloor=submerged(hit,d2);
   float path=hasFloor?clamp((vWorld.y-hit.y)/max(.16,-ray.y),.02,12.):mix(4.0,.85,uHeader);
   vec3 sediment=hasFloor?texture2D(tTransmission,uv).rgb:vec3(.038,.062,.045);
   // Approximate true optical extinction along the bent ray.
   vec3 transmittance=exp(-mix(vec3(.92,.52,.68),vec3(.38,.18,.27),eastShallow)*path);
   float silt=n_fbm3(vec3(p*.34,uTime*.036),3);
   vec3 scatter=mix(vec3(.005,.010,.009),vec3(.016,.032,.029),eastShallow)*(1.+.36*silt);
   // Filtered caustic-like focusing, modulated by the captured bottom radiance.
   vec2 cp=hit.xz*2.1+vec2(sin(uTime*.9),cos(uTime*.71))*.24;
   vec2 cells=n_worley(cp+vec2(.16*sin(cp.y*2.+uTime),.19*cos(cp.x*2.-uTime*.8)));
   float caustic=1.-smoothstep(.025,.12,cells.y-cells.x);
   caustic*=1.-smoothstep(.15,.75,length(fwidth(cp)));
   sediment*=1.+.44*caustic*exp(-path*.65)*float(hasFloor);
   vec3 transmitted=sediment*transmittance+scatter*(1.-transmittance);
   float impact=0.;
   if(uWest>.5){for(int i=0;i<5;i++){vec3 a=uImpacts[i];float dd=length((p-a.xy)*vec2(.85,1.));impact=max(impact,exp(-dd*.45)*min(1.,a.z/3.));}}
   vec2 uv0=vReflect.xy/max(vReflect.w,.001);vec2 rUV=uv0+grad*.021;
   float reflDistance=20.;
   ${advanced?`float rd=texture2D(tReflDepth,safeUV(uv0)).r;
   if(rd<.99995){vec4 v=uMirrorInvProj*vec4(uv0*2.-1.,rd*2.-1.,1.);reflDistance=clamp(length(v.xyz/max(abs(v.w),.00001))-length(uMirrorPosition-vWorld),.15,220.);}else reflDistance=180.;
   vec3 reflected=reflect(-V,N);reflected.y=max(reflected.y,.002);reflected=normalize(reflected);
   vec4 rp=uMirrorWorldUV*vec4(vWorld+reflected*reflDistance,1.);if(rp.w>.0001){vec2 projectedUV=rp.xy/rp.w;float inside=smoothstep(0.,.025,min(min(projectedUV.x,projectedUV.y),min(1.-projectedUV.x,1.-projectedUV.y)));rUV=mix(uv0,projectedUV,inside);}`:''}
   float reflectionEdge=smoothstep(0.,.035,min(min(rUV.x,rUV.y),min(1.-rUV.x,1.-rUV.y)));
   float blur=.0010+.0025*impact+.0012*(1.-aa);
   vec3 refl=texture2D(tDiffuse,safeUV(rUV)).rgb*.52;
   refl+=.12*(texture2D(tDiffuse,safeUV(rUV+vec2(blur,0.))).rgb+texture2D(tDiffuse,safeUV(rUV-vec2(blur,0.))).rgb+
      texture2D(tDiffuse,safeUV(rUV+vec2(0.,blur))).rgb+texture2D(tDiffuse,safeUV(rUV-vec2(0.,blur))).rgb);
   refl*=vec3(.94,.98,.97);
   vec3 H=normalize(uSun+V);float spec=pow(max(0.,dot(N,H)),mix(180.,65.,impact))*.58;
   vec3 mirrorPart=refl*fres;float mirrorWeight=fres;vec3 col=mix(transmitted,refl,fres)+spec*vec3(1.,.85,.65);
   ${advanced?`// Reference pond-water.js: unresolved slope variance sets reflection blur and
   // a normalized, shadowed Beckmann lobe, not an arbitrary Phong highlight.
   vec2 gx=dFdx(grad),gy=dFdy(grad);
   // Treat resolved normal changes separately from subpixel slope variance.
   // Broad calm reaches stay coherent in the finale rather than becoming a smeared matte patch.
   float gustVar=(.07+.93*windPatch(p))*.000065;float lost=min(.006,.075*(dot(gx,gx)+dot(gy,gy))+.00042*impact+gustVar*(1.-bandFade(fp,.16)));
   float px=2.*sqrt(.000008+lost)*reflDistance/(length(cameraPosition-vWorld)+reflDistance)*uReflectionRes.y;float lod=clamp(log2(max(1.,px*clamp(cosV*2.5,.12,1.))),0.,4.);
   float streak=min(px,mix(8.,38.,impact))/uReflectionRes.y;vec3 mipRefl=vec3(0.);float ws=0.;for(int k=-3;k<=3;k++){float o=float(k)/3.;float w=exp(-o*o*2.);mipRefl+=textureLod(tDiffuse,safeUV(rUV+vec2(0.,o*streak)),lod).rgb*w;ws+=w;}mipRefl/=ws;
   float ndv=max(dot(N,V),.001),ndh=max(dot(N,H),.001),ndl=max(dot(N,normalize(uSun)),0.),vdh=max(dot(V,H),.001);
   float a2=.00023+2.*lost,c2=ndh*ndh;
   float D=exp(-(1.-c2)/max(a2*c2,.000001))/max(3.14159265*a2*c2*c2,.000001);
   float F=.0204+.9796*pow(1.-vdh,5.);
   float Gm=min(1.,min(2.*ndh*ndv/vdh,2.*ndh*ndl/vdh));
   vec3 glint=min(uSunRadiance*(D*F*Gm/(4.*ndv))*poolShadow(vWorld),vec3(1000.));
   mirrorWeight=fres*reflectionEdge;mirrorPart=mipRefl*mirrorWeight;col=mix(transmitted,mix(vec3(.042,.065,.061),mipRefl,reflectionEdge),fres)+glint;`:''}
   // Broken surface froth follows the actual west-court impact zone, not the entire pool.
   float eddy=n_fbm(p*vec2(3.2,2.1)+vec2(0.,-uTime*.62),3);
   float foam=smoothstep(.04,.29,eddy)*smoothstep(.25,.71,impact);
   // Broad, filtered surface ripple structure and local disturbed water at the cascade.
   float ripple=n_fbm(p*vec2(.95,1.65)+vec2(uTime*.08,-uTime*.21),3);
   float surfaceAA=1.-smoothstep(.35,1.7,length(fwidth(p*2.)));
   float band=sin(dot(p,vec2(1.9,2.9))-uTime*1.8+ripple*3.8);
   float crest=smoothstep(.58,.95,band)*surfaceAA;
   vec3 Hsoft=normalize(uSun+V);
   float broadGlint=pow(max(0.,dot(N,Hsoft)),18.)*.10;
   col+=vec3(.65,.81,.78)*(broadGlint*.24+crest*.006*(.5+.5*impact));
   float rippleGain=1.+.035*ripple*surfaceAA;col*=rippleGain;mirrorPart*=rippleGain;float debris=(1.-smoothstep(.1,1.45,shore))*smoothstep(.17,.34,n_fbm(p*.87+vec2(8.,3.),3))*(1.-impact)*(1.-uHeader);col=mix(col,vec3(.05,.065,.025),debris*.18);mirrorPart*=1.-debris*.18;mirrorWeight*=1.-debris*.18;
   col=mix(col,vec3(.54,.65,.61),foam*.62);
   mirrorPart*=1.-foam*.62;mirrorWeight*=1.-foam*.62;
   // Reflected scene radiance already includes aerial perspective along the
   // virtual-camera path. Fog the remaining body/glint contribution once only.
   #ifdef USE_FOG
    float bodyWeight=max(.001,1.-mirrorWeight);
    #ifdef FOG_EXP2
    col=applyAerial(max(col-mirrorPart,vec3(0.))/bodyWeight,vWorld,cameraPosition,fogDensity)*bodyWeight+mirrorPart;
    #else
    col=applyAerial(max(col-mirrorPart,vec3(0.))/bodyWeight,vWorld,cameraPosition,1.)*bodyWeight+mirrorPart;
    #endif
   #endif
   gl_FragColor=vec4(max(col,vec3(0.)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 };
 const size=ctx.renderer?.getDrawingBufferSize?.(new THREE.Vector2())||new THREE.Vector2(1920,1080);
 const mesh=new Reflector(geometry,{color:0x506e56,textureWidth:advanced?Math.max(256,Math.round(size.x*1.0)):ctx.quality==='final'?1024:512,textureHeight:advanced?Math.max(144,Math.round(size.y*1.0)):ctx.quality==='final'?576:288,multisample:advanced?4:0,shader});
 if(advanced){const rt=mesh.getRenderTarget();rt.depthTexture=new THREE.DepthTexture(rt.width,rt.height,THREE.UnsignedIntType);rt.depthTexture.format=THREE.DepthFormat;rt.depthTexture.minFilter=THREE.NearestFilter;rt.depthTexture.magFilter=THREE.NearestFilter;mesh.material.uniforms.tReflDepth.value=rt.depthTexture;rt.texture.generateMipmaps=true;rt.texture.minFilter=THREE.LinearMipmapLinearFilter;mesh.material.uniforms.uReflectionRes.value.set(rt.width,rt.height);}
 mesh.material.fog=true;mesh.name='Depth-aware reflecting and refracting pool';mesh.rotation.x=-Math.PI/2;mesh.position.set(p.x,p.y,p.z);
 mesh.material.uniforms.uTime=ctx.G?.uTime||{value:0};
 const surfaces=ctx.poolReflectors??(ctx.poolReflectors=[]);surfaces.push(mesh);
 const transmission=ctx.poolTransmission??(ctx.poolTransmission=createPoolTransmission(ctx));
 const renderReflection=mesh.onBeforeRender;
 mesh.onBeforeRender=function(renderer,scene,camera,...rest){
  if(camera.getWorldPosition(new THREE.Vector3()).y<=p.y)return;
  const target=transmission.capture(renderer,scene,camera,surfaces),u=mesh.material.uniforms;
  u.tTransmission.value=target.texture;u.tTransmissionDepth.value=target.depthTexture;
  u.uInvProjection.value.copy(transmission.invProjection);u.uCamWorld.value.copy(transmission.camWorld);u.uViewProjection.value.copy(transmission.viewProjection);
  if(advanced){const sh=ctx.sun.shadow;const depth=sh.map?.depthTexture,valid=!!depth&&depth.compareFunction!=null;u.tSunShadow.value=valid?depth:dummyShadow;u.uShadowReady.value=valid?1:0;u.uSunShadowMatrix.value.copy(sh.matrix);u.uSunRadiance.value.copy(ctx.G.uSunColor.value);}
  const result=withReflectionExclusion(surfaces,mesh,()=>renderReflection.call(mesh,renderer,scene,camera,...rest));
  if(advanced){const rc=mesh.getReflectionCamera(camera);u.uMirrorInvProj.value.copy(rc.projectionMatrix).invert();u.uMirrorWorldUV.value.copy(u.textureMatrix.value).multiply(new THREE.Matrix4().copy(mesh.matrixWorld).invert());u.uMirrorPosition.value.setFromMatrixPosition(rc.matrixWorld);}
  return result;
 };
 if(dummyShadow){const dispose=mesh.dispose.bind(mesh);mesh.dispose=()=>{dummyShadow.dispose();dispose();};}
 return mesh;
}
