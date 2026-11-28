import * as T from 'three';
import {layer} from '../core/layer.js';
import {mesh} from '../core/geometry.js';
import {sunDirection} from '../core/env.js';

const hazeVertex=`
varying vec2 coord; varying vec3 world;
void main(){coord=uv; world=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const hazeFragment=`
varying vec2 coord; varying vec3 world;
uniform vec3 tint; uniform float opacity,time,shaft;
float hash(vec2 p){return fract(sin(dot(p,vec2(431.2,113.3)))*43186.4);}
float noise(vec2 p){vec2 q=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+vec2(1,1)),f.x),f.y);}
void main(){
 vec2 uv=coord*2.-1.;
 float edge=shaft>.5 ? (1.-smoothstep(.02,.99,abs(uv.x)))*pow(sin(coord.y*3.14159),.51)
   :1.-smoothstep(.08,1.,length(uv));
 float depth=smoothstep(.35,3.,length(cameraPosition-world));
 float clouds=.32+.68*noise(coord*vec2(6.,3.)+vec2(time*.055,-time*.04));
 gl_FragColor=vec4(tint,edge*clouds*opacity*depth);
}`;

export async function build({time,site,rng,preset}) {
  const result=layer('effects'), g=result.object;
  const mist=new T.Group(), dust=new T.Group();
  g.add(mist,dust);
  const haze=(color,opacity,shaft=0)=>new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,
    uniforms:{time,tint:{value:new T.Color(color)},opacity:{value:opacity},shaft:{value:shaft}},
    vertexShader:hazeVertex,fragmentShader:hazeFragment
  });
  const low=haze('#b0ceba',.107),cascade=haze('#cee3d7',.25),sun=haze('#fff0b7',.046,1);
  const geo=new T.PlaneGeometry(1,1);
  for(let i=0;i<26;i++){
    const close=i<9;
    const x=close?-20+rng.between(-7,7):rng.between(-39,36);
    const z=close?-7+rng.between(0,9):rng.between(-25,25);
    mesh(mist,geo,close?cascade:low,[x,rng.between(-.1,2.95),z],
      [rng.between(5,18),rng.between(1.15,3.95),1],[0,i*2.399,0],false).renderOrder=7;
  }
  for(const [x,y,z] of [[-8,14,7],[-14,10,4],[-20,13,-6],[-8,17,-4],[-24,19,5],[4,15,4],[9,16,16],[-16,19,21]]){
    for(let j=0;j<2;j++){
      const shaft=mesh(mist,geo,sun,[x,y,z],[2.1+j*.8,21+j*3,1],undefined,false);
      shaft.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),sunDirection);
      shaft.rotateY(j*Math.PI/2+.47);
      shaft.renderOrder=8;
    }
  }
  const p=[];
  for(let i=0;i<410*preset.foliage;i++) p.push(rng.between(-25,23),rng.between(.1,10),rng.between(-14,27));
  const points=new T.BufferGeometry();
  points.setAttribute('position',new T.Float32BufferAttribute(p,3));
  const glitter=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time},
    vertexShader:`uniform float time; varying float a;
      void main(){vec3 p=position;float u=position.x*.79+position.z*.47; p.x+=sin(time*.45+u)*.6;
        p.y+=cos(time*.63+u)*.31;vec4 q=modelViewMatrix*vec4(p,1.);
        a=pow(.5+.5*sin(time*.62+u),5.)*smoothstep(.1,2.,-q.z);
        gl_Position=projectionMatrix*q;gl_PointSize=clamp(11./max(.1,-q.z),1.,4.);}`,
    fragmentShader:`varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.5,1.35,.71,(1.-smoothstep(.04,.5,r))*a*.7);}`
  });
  const drifting=new T.Points(points,glitter); drifting.renderOrder=9; dust.add(drifting);
  result.ambientVolumes.push({center:[-20,1,-3],size:[15,4,15],density:.034,color:'#afcdb8'});
  result.update=(t,interior)=>{mist.visible=!interior;dust.visible=!interior;};
  return result;
}
