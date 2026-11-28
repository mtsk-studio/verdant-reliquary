import * as T from 'three';
import {sunDirection} from './env.js';

export function makeSky() {
  const sky=new T.Mesh(new T.SphereGeometry(350,30,16),new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false, fog:false,
    uniforms:{sun:{value:sunDirection}},
    vertexShader:`varying vec3 ray;
      void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 ray; uniform vec3 sun;
      float hatch(vec3 p) { p=fract(p*.3183099+vec3(.21,.61,.37))*13.;
        return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float cloud(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(hatch(i),hatch(i+vec3(1,0,0)),f.x),mix(hatch(i+vec3(0,1,0)),hatch(i+vec3(1,1,0)),f.x),f.y),
        mix(mix(hatch(i+vec3(0,0,1)),hatch(i+vec3(1,0,1)),f.x),mix(hatch(i+vec3(0,1,1)),hatch(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){
        vec3 r=normalize(ray); float h=max(0.,r.y),d=max(0.,dot(r,sun));
        vec3 c=mix(vec3(.56,.69,.61),vec3(.16,.39,.43),pow(h,.55));
        vec3 p=vec3(r.x,h*.54,r.z)*7.;
        float wisps=cloud(p)*.64+cloud(p*2.22)*.24+cloud(p*4.15)*.12;
        c=mix(c,vec3(1.34,1.45,1.25),smoothstep(.39,.79,wisps)*smoothstep(.02,.48,h)*.47);
        c+=vec3(1.36,.97,.55)*pow(d,14.)*.45;
        c+=vec3(7.5,5.8,3.6)*smoothstep(.99974,.99991,d);
        gl_FragColor=vec4(c,1.);
      }`
  }));
  sky.renderOrder=-100;
  return sky;
}
