import * as T from 'three';

const vertex=`varying vec2 uv0;
  void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const depthFunctions=`
uniform sampler2D depth;
uniform float nearClip,farClip;
float distanceAt(vec2 p){
  float z=texture2D(depth,p).r;
  return (nearClip*farClip)/(farClip-z*(farClip-nearClip));
}
`;

function target(width,height,more={}) {
  return new T.WebGLRenderTarget(width,height,{
    type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace,depthBuffer:false, ...more
  });
}

function pass(fragment, uniforms, options={}) {
  return new T.ShaderMaterial({
    depthWrite:false,depthTest:false,toneMapped:false,uniforms,
    vertexShader:vertex, fragmentShader:'varying vec2 uv0;\n'+fragment, ...options
  });
}

const occlusionShader=depthFunctions+`
uniform mat4 inverseProjection;
uniform vec2 px;
vec3 pointAt(vec2 p){vec4 q=inverseProjection*vec4(p*2.-1.,texture2D(depth,p).r*2.-1.,1.);return q.xyz/q.w;}
void main(){
 vec3 p=pointAt(uv0);
 if(p.z< -160.){gl_FragColor=vec4(1.);return;}
 vec3 dvx=pointAt(uv0+vec2(px.x,0.))-p,dvy=pointAt(uv0+vec2(0.,px.y))-p;
 vec3 dvx0=p-pointAt(uv0-vec2(px.x,0.)),dvy0=p-pointAt(uv0-vec2(0.,px.y));
 vec3 n=normalize(cross(abs(dvx.z)<abs(dvx0.z)?dvx:dvx0,abs(dvy.z)<abs(dvy0.z)?dvy:dvy0));
 float occ=0., scale=clamp(1.35/max(.5,-p.z),.005,.085);
 for(int i=0;i<9;i++){
   float k=float(i), angle=k*2.39996323+.52;
   vec2 dir=vec2(cos(angle),sin(angle))*vec2(px.x/px.y,1.);
   vec3 d=pointAt(uv0+dir*scale*sqrt((k+.7)/9.))-p;
   float range=length(d);
   occ+=max(0.,dot(n,d)/(range+.00001)-.12)*(1.-smoothstep(.2,1.57,range));
 }
 gl_FragColor=vec4(vec3(1.-clamp(occ*.28,0.,.88)),1.);
}`;

const gatherShader=depthFunctions+`
uniform sampler2D source,occlusion;
uniform vec2 px;
uniform float amount,weight;
void main(){
 float base=distanceAt(uv0), sum=0., lum=0.;
 for(int i=0;i<5;i++){
   float a=float(i)*1.5707963;
   vec2 p=uv0+(i==4?vec2(0.):vec2(cos(a),sin(a))*px*1.5);
   float w=1./(1.+abs(base-distanceAt(p))*5.);
   lum+=texture2D(occlusion,p).r*w;
   sum+=w;
 }
 vec3 c=texture2D(source,uv0).rgb;
 gl_FragColor=vec4(c*mix(1.,lum/max(.0001,sum),amount)*weight,weight);
}`;

const dofShader=depthFunctions+`
uniform sampler2D source;
uniform vec2 px;
uniform float lens,focus,aperture,strength;
float blurRadius(float z){
 float m=focus*1000., d=z*1000.;
 return clamp(lens*lens*abs(d-m)/(max(1.,d)*max(1.,m-lens)*aperture)/36./px.x*.5*strength,0.,10.);
}
void main(){
 float z=distanceAt(uv0), r=blurRadius(z);
 vec3 c=texture2D(source,uv0).rgb;
 if(r<.37){gl_FragColor=vec4(c,1.);return;}
 vec3 total=c;float wt=1.;
 for(int i=0;i<14;i++){
   float k=float(i);
   vec2 p=uv0+vec2(cos(k*2.39996),sin(k*2.39996))*px*r*sqrt((k+.5)/14.);
   float zz=distanceAt(p);
   float w=zz<z ? clamp(blurRadius(zz)/max(.5,r),.04,1.) : .82;
   total+=texture2D(source,p).rgb*w;wt+=w;
 }
 gl_FragColor=vec4(total/wt,1.);
}`;

const brightShader=`
uniform sampler2D source;
uniform vec2 px;
void main(){
 vec3 c=vec3(0.);
 for(int i=0;i<4;i++){
   float k=float(i)*1.5707963+.785398;
   vec3 q=texture2D(source,uv0+vec2(cos(k),sin(k))*px*1.5).rgb;
   float y=dot(q,vec3(.2126,.7152,.0722));
   c+=q*smoothstep(.78,2.1,y)/(1.+y*.35);
 }
 gl_FragColor=vec4(c*.25,1.);
}`;
const blurShader=`
uniform sampler2D source;
uniform vec2 axis;
void main(){
 vec3 c=texture2D(source,uv0).rgb*.227027;
 c+=(texture2D(source,uv0+axis*1.384615).rgb+texture2D(source,uv0-axis*1.384615).rgb)*.316216;
 c+=(texture2D(source,uv0+axis*3.230769).rgb+texture2D(source,uv0-axis*3.230769).rgb)*.070270;
 gl_FragColor=vec4(c,1.);
}`;
const gradingShader=`
uniform sampler2D source,bloom,nearBloom;
uniform float exposure,water;
vec3 filmic(vec3 c){return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
vec3 srgb(vec3 c){return mix(12.92*c,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){
 vec3 c=texture2D(source,uv0).rgb;
 c+=texture2D(bloom,uv0).rgb*vec3(.16,.173,.144)+texture2D(nearBloom,uv0).rgb*.1;
 c=filmic(c*exposure*vec3(1.025,1.018,.969));
 float y=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(y),c,.94);
 c+=vec3(.012,.029,.025)*water*(1.-y);
 vec2 edge=(uv0-.5)*vec2(1.16,.94);
 c*=1.-.18*smoothstep(.17,.68,length(edge));
 gl_FragColor=vec4(srgb(max(c,0.)),1.);
}`;

const uniform = value => ({value});
const vector = () => uniform(new T.Vector2());
const lensUniforms = () => ({depth:uniform(null),nearClip:uniform(.045),farClip:uniform(520)});

export class Pipeline {
  constructor(renderer,preset) {
    this.renderer=renderer;
    this.preset=preset;
    this.camera=new T.Camera();
    this.fullscreen=new T.Mesh(new T.PlaneGeometry(2,2));
    this.fullscreen.frustumCulled=false;
    this.scene=new T.Scene();
    this.scene.add(this.fullscreen);
    this.ao=pass(occlusionShader,{...lensUniforms(),px:vector(),inverseProjection:uniform(new T.Matrix4())});
    this.gather=pass(gatherShader,{...lensUniforms(),px:vector(),source:uniform(null),occlusion:uniform(null),
      amount:uniform(preset.ao),weight:uniform(1)},
    {transparent:true,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor});
    this.dof=pass(dofShader,{...lensUniforms(),px:vector(),source:uniform(null),lens:uniform(35),focus:uniform(8),
      aperture:uniform(5.6),strength:uniform(preset.dof)});
    this.bright=pass(brightShader,{source:uniform(null),px:vector()});
    this.blur=pass(blurShader,{source:uniform(null),axis:vector()});
    this.grade=pass(gradingShader,{source:uniform(null),bloom:uniform(null),nearBloom:uniform(null),
      exposure:uniform(1),water:uniform(0)});
  }

  resize(width,height) {
    for(const old of Object.values(this.targets || {})) old.dispose();
    const w2=Math.ceil(width/2),h2=Math.ceil(height/2),w4=Math.ceil(width/4),h4=Math.ceil(height/4);
    const w8=Math.ceil(width/8),h8=Math.ceil(height/8);
    const depth=new T.DepthTexture(width,height,T.UnsignedIntType);
    this.targets={
      main:target(width,height,{depthBuffer:true,depthTexture:depth}),
      ao:target(w2,h2,{type:T.UnsignedByteType}), sum:target(width,height), focus:target(width,height),
      bloom:target(w4,h4), bloomTemp:target(w4,h4), glow:target(w8,h8), glowTemp:target(w8,h8)
    };
    this.ao.uniforms.px.value.set(1/w2,1/h2);
    for(const p of [this.gather,this.bright,this.dof]) p.uniforms.px.value.set(1/width,1/height);
  }

  screen(material,target,clear=true) {
    const r=this.renderer;
    this.fullscreen.material=material;
    r.setRenderTarget(target);
    if(clear) r.clear(true,false,false);
    r.render(this.scene,this.camera);
  }

  begin() {
    const r=this.renderer;
    r.autoClear=false;
    r.setClearColor(0x000000,0);
    r.setRenderTarget(this.targets.sum);
    r.clear(true,false,false);
  }

  accumulate(scene,camera,weight) {
    const r=this.renderer, t=this.targets;
    r.setRenderTarget(t.main);
    r.clear(true,true,false);
    r.render(scene,camera);
    for(const p of [this.ao,this.gather,this.dof]){
      p.uniforms.depth.value=t.main.depthTexture;
      p.uniforms.nearClip.value=camera.near;
      p.uniforms.farClip.value=camera.far;
    }
    this.ao.uniforms.inverseProjection.value.copy(camera.projectionMatrixInverse);
    this.screen(this.ao,t.ao);
    const u=this.gather.uniforms;
    u.source.value=t.main.texture;
    u.occlusion.value=t.ao.texture;
    u.weight.value=weight;
    this.screen(this.gather,t.sum,false);
  }

  finish(sample) {
    const t=this.targets;
    const d=this.dof.uniforms;
    d.source.value=t.sum.texture;
    d.lens.value=sample.focal;
    d.focus.value=sample.focus;
    d.aperture.value=sample.fstop;
    this.screen(this.dof,t.focus);

    this.bright.uniforms.source.value=t.focus.texture;
    this.screen(this.bright,t.bloom);
    const blur=(input,output,x,y)=>{
      this.blur.uniforms.source.value=input.texture;
      this.blur.uniforms.axis.value.set(x/input.width,y/input.height);
      this.screen(this.blur,output);
    };
    blur(t.bloom,t.bloomTemp,1,0);
    blur(t.bloomTemp,t.bloom,0,1);
    blur(t.bloom,t.glowTemp,2,0);
    blur(t.glowTemp,t.glow,0,1.65);
    const grade=this.grade.uniforms;
    grade.source.value=t.focus.texture;
    grade.bloom.value=t.glow.texture;
    grade.nearBloom.value=t.bloom.texture;
    grade.exposure.value=sample.exposure;
    grade.water.value=Number(sample.underwater);
    this.screen(this.grade,null);
    this.renderer.autoClear=true;
  }
}
