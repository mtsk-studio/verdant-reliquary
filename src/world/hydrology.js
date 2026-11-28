import * as T from 'three';
import {layer} from '../core/layer.js';
import {mesh, surface} from '../core/geometry.js';
import {waterMaterial} from '../core/materials.js';

const columns=30,rows=34;
const shared = `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}`;

function poolGeometry(pool) {
  const p=[pool.x,pool.y,pool.z], uv=[.5,.5], triangles=[];
  const sectors=72, rings=14;
  for(let ring=1;ring<=rings;ring++){
    const d=ring/rings;
    for(let j=0;j<sectors;j++){
      const a=j/sectors*Math.PI*2;
      const irregular=1+.015*Math.sin(a*5)+.021*Math.cos(a*9);
      const s=Math.sin(a)*d,c=Math.cos(a)*d;
      p.push(pool.x+s*pool.rx*irregular,pool.y,pool.z+c*pool.rz*irregular);
      uv.push(d*.5+.5,j/sectors);
      const next=1+(ring-1)*sectors+(j+1)%sectors, n=1+(ring-1)*sectors+j;
      if(ring===1) triangles.push(0,n,next);
      else triangles.push(n-sectors,n,next,n-sectors,next,next-sectors);
    }
  }
  return surface(p,uv,triangles);
}

function sheetGeometry(x,top,z,width,bottom,slant) {
  const p=[],uv=[],i=[];
  for(let y=0;y<=rows;y++)for(let c=0;c<=columns;c++){
    const v=y/rows,u=c/columns;
    p.push(x+(u-.5)*width*(.91+v*.15)+v*slant,top-(top-bottom)*v,
      z+Math.pow(v,1.55)*1.39+Math.sin(u*36+v*4)*.071);
    uv.push(u,v);
    if(y<rows&&c<columns){
      const n=y*(columns+1)+c;
      i.push(n,n+columns+1,n+1,n+1,n+columns+1,n+columns+2);
    }
  }
  return surface(p,uv,i);
}

function fallMaterial(time) {
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{time},
    vertexShader:`varying vec2 coord; varying float depth; uniform float time;
      void main(){coord=uv;vec3 p=position; p.z+=sin(uv.y*31.-time*5.+uv.x*24.)*.05*uv.y;
      vec4 q=modelViewMatrix*vec4(p,1.);depth=-q.z;gl_Position=projectionMatrix*q;}`,
    fragmentShader:shared+`
      varying vec2 coord; varying float depth; uniform float time;
      void main(){
        vec2 p=coord;
        float seam=noise(vec2(p.x*58.+sin(p.y*8.)*.42,p.y*5.-time*2.2));
        float foam=noise(vec2(p.x*21.,p.y*8.-time*3.1))*.55+seam*.45;
        float silk=.55+.45*sin(p.x*340.+3.1*noise(vec2(p.x*83.,p.y*13.-time*4.1)));
        float edges=smoothstep(0.,.13,p.x)*smoothstep(1.,.85,p.x);
        float a=edges*mix(.24,.77,smoothstep(.31,.79,foam+.1*silk));
        a*=smoothstep(1.0,.88,p.y)*smoothstep(0.,.042,p.y);
        vec3 col=mix(vec3(.22,.38,.35),vec3(1.73,1.95,1.75),smoothstep(.25,.90,foam+.15*silk));
        col=mix(col,vec3(.22,.40,.34),1.-exp(-depth*depth*.00008));
        gl_FragColor=vec4(col,a);
      }`
  });
}

function dropletField(time,rng,fall,count) {
  const p=[], params=[];
  for(let i=0;i<count;i++){
    p.push(fall[0]+rng.between(-4.5,4.5),0,fall[2]+rng.between(.2,2.7));
    params.push(rng.next(),rng.between(.45,1.35),rng.between(.04,.24),rng.next());
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('params',new T.Float32BufferAttribute(params,4));
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time},
    vertexShader:`uniform float time; attribute vec4 params; varying float fade; varying float q;
      void main(){
        vec3 p=position;
        float u=fract(params.x+time*params.y*.47);
        p.y=params.w>.65?11.35*(1.-u*u)-.57:-.57+sin(u*3.14159)*params.y*1.75;
        p.z+=u*(params.w>.65?1.6:4.2); p.x+=u*2.1*(params.w-.48);
        vec4 mv=modelViewMatrix*vec4(p,1.); q=params.w;
        gl_PointSize=clamp(params.z*510./max(1.,-mv.z),.9,17.);
        fade=sin(u*3.14159)*smoothstep(.17,.81,-mv.z);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`varying float fade,q;
      void main(){vec2 p=gl_PointCoord-.5; float d=length(vec2(p.x*1.2,p.y));
      float a=(1.-smoothstep(.05,.49,d))*fade*(.15+q*.46);
      gl_FragColor=vec4(1.25,1.54,1.36,a);}`
  });
  const points=new T.Points(g,material);
  points.frustumCulled=false;
  return points;
}

function foamMaterial(time) {
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time},
    vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:shared+`
      varying vec2 coord; uniform float time;
      void main(){vec2 p=(coord-.5)*2.; float d=length(p);
        float c=noise(vec2(p.x*17.,p.y*15.-time*.47))*.69+noise(p*42.+time*.67)*.31;
        float rip=.5+.5*sin(d*49.-time*3.2+5.*c);
        float a=(1.-smoothstep(.12,1.,d))*smoothstep(.46,.72,c+(.14*rip));
        gl_FragColor=vec4(.69,.86,.75,a*.67);
      }`
  });
}

export async function build({time,site,rng,preset}) {
  const result=layer('hydrology'),g=result.object,planes=[];
  const reflection={texture:{value:null},matrix:{value:new T.Matrix4()},active:{value:0}};
  for(const pool of [site.westPool,site.archivePool]){
    const water=mesh(g,poolGeometry(pool),waterMaterial(time,reflection,pool.y),undefined,undefined,undefined,false);
    water.renderOrder=2;
    planes.push(water);
  }
  const [x,top,z]=site.cascadeLip;
  const sheets=[
    sheetGeometry(x,top,z,5.35,-.55,.32),
    sheetGeometry(x-2.9,top-.33,z-.52,1.53,-.54,-.5),
    sheetGeometry(x+2.85,top-.1,z-.14,1.82,-.54,.53),
    sheetGeometry(x+4.25,top-2.4,z-.35,.56,-.54,.8),
    sheetGeometry(x-4.8,top-1.51,z-.74,.47,-.54,-.53)
  ];
  for(const geometry of sheets) mesh(g,geometry,fallMaterial(time),undefined,undefined,undefined,false).renderOrder=3;
  const foam=foamMaterial(time);
  for(let i=0;i<12;i++){
    const dx=rng.between(-5,5),dz=rng.between(.9,6.4);
    mesh(g,new T.PlaneGeometry(rng.between(1.3,4.6),rng.between(1.45,4.8)),foam,
      [x+dx,site.westPool.y+.015+i*.001,z+dz],[1,1,1],[-Math.PI/2,0,rng.between(-1,1)],false).renderOrder=4;
  }
  const mist=dropletField(time,rng,site.cascadeLip,Math.floor(1800*preset.foliage));
  mist.renderOrder=5;
  g.add(mist);
  result.reflection=reflection;
  result.planes=planes;
  result.reflectors=planes;
  result.reflectorLevel=(site.westPool.y+site.archivePool.y)/2;
  result.anchors.cascadeLip=site.cascadeLip;
  result.anchors.pools=[site.westPool,site.archivePool];
  return result;
}
