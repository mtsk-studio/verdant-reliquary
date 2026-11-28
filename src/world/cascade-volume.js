// Continuous closed water sheets; arc from the masonry lips under gravity.
import {CASCADE_STAGES,CASCADE_STREAMS,CASCADE_TRICKLES,flowSample,impactZ,impactParticle,CASCADE_CENTER} from './cascade-profile.js';
import {NOISE} from '../core/glsl.js';

export function waterSheetGeometry(THREE,stage,stream,segments=104,ring=24){
 const pos=[],uv=[],flow=[],ix=[];
 for(let j=0;j<=segments;j++){
  const t=j/segments,q=flowSample(stage,t,stream);
  const a=flowSample(stage,Math.max(0,t-.002),stream),b=flowSample(stage,Math.min(1,t+.002),stream);
  const dy=b.y-a.y,dz=b.z-a.z,len=Math.hypot(dy,dz)||1,ny=dz/len,nz=-dy/len;
  for(let k=0;k<ring;k++){
   const theta=k/ring*Math.PI*2,c=Math.cos(theta),s=Math.sin(theta);
   const u=Math.sign(c)*Math.pow(Math.abs(c),.72);
   const ripple=(.021*Math.sin(u*16+q.age*5+stream.phase)+.008*Math.sin(u*32-q.age*9+stream.phase))*q.fall;
   const bulge=q.fall*(.018*Math.sin(u*9.7-q.age*7.2+stream.phase)+.009*Math.sin(u*23.1+q.age*13.));
   const normalOffset=s*q.thickness*(.5+.10*Math.sin(u*13.2+q.age*5.1+stream.phase))+ripple+bulge;
   pos.push(q.x+u*q.width*.5,q.y+ny*normalOffset,q.z+nz*normalOffset);
   uv.push(u*.5+.5,q.age);
   flow.push(q.fall,q.speed,stream.phase);
  }
 }
 for(let j=0;j<segments;j++)for(let k=0;k<ring;k++){
  const a=j*ring+k,b=j*ring+(k+1)%ring,c=a+ring,d=b+ring;
  ix.push(a,b,c,b,d,c);
 }
 // Explicit caps: closed section, including both lateral edges and end faces.
 for(const j of [0,segments]){
  const q=flowSample(stage,j/segments,stream),center=pos.length/3;
  pos.push(q.x,q.y,q.z);uv.push(.5,q.age);flow.push(q.fall,q.speed,stream.phase);
  for(let k=0;k<ring;k++){
   const a=j*ring+k,b=j*ring+(k+1)%ring;
   if(j===0)ix.push(center,b,a);else ix.push(center,a,b);
  }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.setAttribute('aFlow',new THREE.Float32BufferAttribute(flow,3));
 g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
 return g;
}
export function cascadeWaterMaterial(THREE,uniforms){
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.FrontSide,fog:true,uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),...uniforms},
 vertexShader:`uniform float uTime;attribute vec3 aFlow;varying vec2 vUV;varying vec3 vP,vN,vFlow;
 #include <fog_pars_vertex>
 void main(){vUV=uv;vFlow=aFlow;vec3 p=position;float s=uv.y-uTime;
 float edge=max(0.,sin(3.14159265*uv.x));float r=sin(s*14.+position.x*18.)*.009+sin(s*8.-position.x*8.+aFlow.z)*.016+sin(s*5.3+position.x*3.7+aFlow.z)*.025*aFlow.x;
 p+=normal*r*(.3+.7*aFlow.x)*(.35+.65*edge);
 vP=(modelMatrix*vec4(p,1.)).xyz;
 #ifdef USE_FOG
 vFogWorldPos=vP;
 #endif
 vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform float uTime;uniform vec3 uSun;varying vec2 vUV;varying vec3 vP,vN,vFlow;${NOISE}
 #include <fog_pars_fragment>
 float waterNoise(float x,float age,float phase){
  return n_fbm(vec2(x*4.5+phase,age*4.4),3)*.60+n_fbm(vec2(x*13.5+phase,age*7.2),2)*.24;
 }
 void main(){
 float u=vUV.x,s=vUV.y-uTime;float x=vP.x;float fall=vFlow.x;float phase=vFlow.z;
 float large=n_fbm(vec2(x*2.1+phase,s*2.25),3);
 float shear=n_fbm(vec2(x*7.+large*1.3,s*4.6+phase),3);
 float detail=n_fbm(vec2(x*24.+shear*2.,s*13.),2);
 float aa=1.-smoothstep(.12,.85,length(fwidth(vec2(x*24.,s*13.))));detail*=aa;
 float eddy=n_fbm(vec2(x*.73+phase,s*1.43),3);float advect=s+fall*(.23*eddy+.12*sin(s*3.8+phase));float ribbons=n_fbm(vec2(x*3.4+large*2.9+eddy*1.6,advect*3.7),3);
 float pockets=n_fbm(vec2(x*2.9+shear*.8,s*5.1+phase),3);
 float boils=n_fbm(vec2(x*1.55+phase,s*7.4+large*1.5),3);float pulsing=n_fbm(vec2(x*.89+phase*2.7,s*2.15+large*.65),3);float channels=smoothstep(-.17,.26,pulsing+.35*large);float air=smoothstep(-.10,.48,.37*ribbons+.16*shear+.08*detail+.26*pockets+.30*boils+.17*fall+.28*channels-.12);
 float foam=smoothstep(.12,.50,.30*shear+.32*large+.10*detail+.28*pockets+.26*boils+.12*fall+.25*channels);float porous=smoothstep(.01,.29,n_fbm(vec2(x*10.4+large*2.2,advect*9.1),3));foam=clamp(foam*(.72+.28*porous),0.,1.);
 vec3 N=normalize(vN);vec3 axis=abs(N.x)>.98?vec3(0.,0.,1.):vec3(1.,0.,0.);vec3 X=normalize(axis-N*dot(axis,N)),T=normalize(cross(X,N));
 float h=waterNoise(x,s,phase);
 float dx=(waterNoise(x+.03,s,phase)-h)/.03,dy=(waterNoise(x,s+.03,phase)-h)/.03;
 N=normalize(N-X*dx*.079-T*dy*.060);
 vec3 V=normalize(cameraPosition-vP);float nv=clamp(dot(N,V),0.,1.);
 float fres=.0204+.9796*pow(1.-nv,5.);
 vec3 R=reflect(-V,N);
 vec3 sky=mix(vec3(.055,.096,.076),vec3(.28,.39,.45),smoothstep(-.1,.8,R.y));
 vec3 clearWater=mix(vec3(.018,.037,.033),vec3(.075,.115,.105),clamp(.5+large,0.,1.));
 float lit=.35+.65*max(dot(N,uSun),0.);
 vec3 aerated=mix(vec3(.10,.17,.16),vec3(.49,.60,.57),clamp(foam+.28*air,0.,1.))*mix(.62,1.,lit);
 vec3 col=mix(clearWater,sky,fres*.86);
 col=mix(col,aerated,clamp(air*(.38+.62*fall)+foam*fall*.20,0.,1.));col=mix(col,vec3(.23,.32,.31)*lit,fall*.13*(1.-foam));
 float glint=pow(max(0.,dot(normalize(uSun+V),N)),mix(145.,48.,air))*.42;
 col+=vec3(1.,.87,.65)*glint*(.38+.62*(1.-air));
 float margin=min(u,1.-u);float fringe=clamp(.055+.065*pockets+.038*shear+.04*boils,.012,.14);
 float edge=smoothstep(0.,fringe,margin);
 float breakup=smoothstep(-.25,.09,pockets+.22*air);
 float alpha=clamp(.065+.26*fall+.62*air+.28*fres+.13*channels*fall,.08,.96)*mix(.22+.35*breakup,1.,edge);
 // Falling water is aerated and optically thicker; avoid opaque approach sheet.
 alpha=mix(alpha*.72,alpha,smoothstep(.05,.65,fall));
 gl_FragColor=vec4(col,alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
 }`});
 m.name='Gravity-driven aerated water sheet';return m;
}

function impactFoamMaterial(THREE,uniforms){
 return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true,uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),...uniforms},
 vertexShader:`varying vec2 vUV;varying vec3 vP;
 #include <fog_pars_vertex>
 void main(){vUV=uv;vP=(modelMatrix*vec4(position,1.)).xyz;
 #ifdef USE_FOG
 vFogWorldPos=vP;
 #endif
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float uTime;varying vec2 vUV;varying vec3 vP;${NOISE}
 #include <fog_pars_fragment>
 void main(){
 vec2 q=(vUV-.5)*2.;float d=length(q*vec2(1.,.8));vec2 p=vP.xz;
 float broad=n_fbm(p*vec2(2.5,2.)+vec2(0.,-uTime*.9),4);
 vec2 cells=n_worley(p*vec2(12.,16.)+vec2(broad*1.5,-uTime*1.1));
 float bubble=1.-smoothstep(.025,.095,cells.y-cells.x);
 float aa=1.-smoothstep(.12,.75,length(fwidth(p*14.)));
 bubble=mix(.35,bubble,aa);
 float crest=sin(d*29.-uTime*5.+broad*5.);
 float ring=smoothstep(.73,.97,crest)*smoothstep(.15,.45,d);
 float mask=(1.-smoothstep(.18,.94,d+.23*broad))*smoothstep(-.18,.30,broad+.15*ring);
 float core=exp(-dot(q*vec2(.92,1.9),q*vec2(.92,1.9))*2.5);
 float alpha=mask*clamp(.14+.36*bubble+.22*ring+.22*core,0.,.90);
 gl_FragColor=vec4(mix(vec3(.36,.45,.42),vec3(.80,.85,.79),bubble*.65+ring*.20),alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
 }`});
}
export function spraySeeds(ctx,count){
 const r=ctx.rng('P5 R86 ballistic splash'),result=[];
 for(let i=0;i<count;i++){
  const stageIndex=r.chance(.43)?0:1,stage=CASCADE_STAGES[stageIndex],stream=r.pick(CASCADE_STREAMS);
  const vy=r.float(1.6,4.8)*(stageIndex===0?1.1:1),life=2*vy/9.81,period=life+r.float(.13,.70);
  result.push({stageIndex,x:CASCADE_CENTER+stream.offset+r.float(-stream.width*.45,stream.width*.45),
   vx:r.float(-1.45,1.45),vy,vz:r.float(.32,2.7),life,period,phase:r.float(0,period),
   size:r.float(.012,.048),mist:r.chance(.36)?1:0});
 }
 return result;
}
function impactSpray(ctx,uniforms){
 const {THREE}=ctx,count=ctx.mobile?280:ctx.quality==='final'?4400:1600,seed=spraySeeds(ctx,count);
 const pos=new Float32Array(count*3),alpha=new Float32Array(count),size=new Float32Array(count),mist=new Float32Array(count);
 for(let i=0;i<count;i++){size[i]=seed[i].size*(seed[i].mist?5.0:1);mist[i]=seed[i].mist;}
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aAlpha',new THREE.BufferAttribute(alpha,1));
 g.setAttribute('aSize',new THREE.BufferAttribute(size,1));g.setAttribute('aMist',new THREE.BufferAttribute(mist,1));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...uniforms,uPixels:{value:ctx.renderer?.getDrawingBufferSize(new THREE.Vector2()).y||1080}},
 vertexShader:`uniform float uPixels;attribute float aAlpha,aSize,aMist;varying float vA,vMist;
 void main(){vA=aAlpha;vMist=aMist;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
 gl_PointSize=clamp(aSize*uPixels*projectionMatrix[1][1]/max(.15,-p.z),.8,64.);}`,
 fragmentShader:`varying float vA,vMist;void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.;
 float edge=1.-smoothstep(.62,1.,d);float glint=pow(max(0.,1.-length(p+vec2(.16,.16))*2.4),3.);
 vec3 col=mix(vec3(.28,.46,.43),vec3(.90,.94,.86),glint*.75+.25);
 float soft=exp(-d*d*4.)*(1.-smoothstep(.65,1.,d));float a=vA*mix(edge*.64,soft*.24,vMist);
 gl_FragColor=vec4(mix(col,vec3(.53,.68,.63),vMist),a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const points=new THREE.Points(g,m);points.name='Ballistic droplets and localized splash mist';points.frustumCulled=false;
 const update=t=>{for(let i=0;i<count;i++){const a=seed[i],q=impactParticle(a,t,CASCADE_STAGES[a.stageIndex]);pos.set([q.x,q.y,q.z],i*3);alpha[i]=q.alpha;}
 g.attributes.position.needsUpdate=true;g.attributes.aAlpha.needsUpdate=true;};
 update(0);return {object:points,update};
}
export function cascadeFlow(ctx){
 const {THREE,G}=ctx,object=new THREE.Group();
 const uniforms={uTime:G?.uTime||{value:0},uSun:{value:ctx.sunDir||new THREE.Vector3(.9,.3,.3).normalize()}};
 const water=cascadeWaterMaterial(THREE,uniforms),foam=impactFoamMaterial(THREE,uniforms);
 for(const [i,stage] of CASCADE_STAGES.entries())for(const stream of CASCADE_STREAMS){
  const g=waterSheetGeometry(THREE,stage,stream,ctx.mobile?50:ctx.quality==='final'?180:100,ctx.mobile?12:24);
  const mesh=new THREE.Mesh(g,water);mesh.name='Weir '+(i+1)+' volumetric stream';object.add(mesh);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(stream.width*1.56,i===0?3.0:5.0),foam);
  m.rotation.x=-Math.PI/2;m.position.set(CASCADE_CENTER+stream.offset,stage.bottom+.012,impactZ(stage)+.50);m.name='Impact foam apron';object.add(m);
 }
 for(const [i,stage] of CASCADE_STAGES.entries())for(const stream of CASCADE_TRICKLES){
  const g=waterSheetGeometry(THREE,stage,stream,ctx.mobile?40:100,ctx.mobile?8:12);
  const mesh=new THREE.Mesh(g,water);mesh.name='Weir '+(i+1)+' minor spill channel';object.add(mesh);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(stream.width*2.8,1.25),foam);m.rotation.x=-Math.PI/2;m.position.set(CASCADE_CENTER+stream.offset,stage.bottom+.015,impactZ(stage)+.30);m.name='Minor impact foam';object.add(m);
 }
 const spray=impactSpray(ctx,uniforms);object.add(spray.object);object.name='Two-stage gravity cascade';object.userData.excludePoolTransmission=true;
 const update=t=>{if(!G)uniforms.uTime.value=t;spray.update(t);};update(0);return {object,update};
}
