// Two-stage continuous cascade, from upper reservoir to lower shelf and pool.
// Flow distance is encoded along the ribbon and drives deterministic advection.
import {NOISE} from '../core/glsl.js';
export function cascadeFlow(ctx){
 const {THREE,G}=ctx,object=new THREE.Group(),r=ctx.rng('cascade r25');
 const uniforms={uTime:G?.uTime||{value:0},uSun:{value:ctx.sunDir||new THREE.Vector3(.9,.3,.3)}};
 const water=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms,
 vertexShader:`varying vec2 vUV;varying vec3 vP;varying vec3 vN;void main(){vUV=uv;vP=(modelMatrix*vec4(position,1.)).xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float uTime;uniform vec3 uSun;varying vec2 vUV;varying vec3 vP;varying vec3 vN;${NOISE}
 void main(){
 float u=vUV.x,s=vUV.y;vec3 p=vP;
 float adv=s*18.-uTime*3.1;
 float coarse=n_fbm3(vec3(p.x*2.4,adv*.42,3.1),3);
 float fine=n_fbm3(vec3(p.x*13.+coarse*1.9,adv*1.02,7.2),3); fine*=1.-smoothstep(.12,.85,fwidth(p.x*13.));
 float streak=n_fbm3(vec3(p.x*4.7+coarse*1.5,adv*.48,1.),4);
 float edge=smoothstep(0.,.075,u)*smoothstep(0.,.075,1.-u);
 float fall=1.-abs(normalize(vN).y);
 float entrain=smoothstep(.19,.54,s)*fall;float air=smoothstep(-.10,.36,fine*.39+streak*.62+.19*entrain);
 float fres=.025+.975*pow(1.-abs(dot(normalize(cameraPosition-p),normalize(vN))),5.);
 vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;
 float spec=pow(max(0.,dot(normalize(uSun+normalize(cameraPosition-p)),N)),88.);
 float lit=.57+.43*max(dot(N,uSun),0.);vec3 col=mix(vec3(.021,.045,.038),vec3(.27,.34,.30),fres);
 col=mix(col,vec3(.63,.67,.60)*lit*(.87+.25*coarse+.10*fine),air*(.28+.66*fall));
 col+=spec*.30*vec3(1.,.83,.58);
 gl_FragColor=vec4(col,edge*clamp(.20+fres*.40+air*.64,.08,.96));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const foam=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms,
 vertexShader:`varying vec2 vUV;varying vec3 vP;void main(){vUV=uv;vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float uTime;varying vec2 vUV;varying vec3 vP;${NOISE}
 void main(){vec2 q=(vUV-.5)*2.;float d=length(q);float f=n_fbm3(vec3(vP.x*3.,vP.z*3.-uTime*.9,1.),4);float c=n_worley3(vec3(vP.x*12.,vP.z*16.-uTime*.5,3.)).x;float a=(1.-smoothstep(.25,1.,d))*smoothstep(-.22,.24,f+(.32-c)*.35);gl_FragColor=vec4(.53,.65,.59,a*.76);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const streams=[[-8.2,7.1],[-2.4,2.4],[4.8,4.5],[10.7,1.45]];
 // [z,y] curve knots; upper shelf front -2.75; lower shelf front 5.15.
 const path=[[-5.7,8.90],[-3.1,8.88],[-2.30,8.72],[-1.85,7.92],[-1.40,5.65],[-.90,3.60],[.25,3.53],[3.7,3.53],[5.20,3.51],[5.58,3.20],[6.18,1.45],[6.72,-.35],[7.45,-.34]];
 const spline=new THREE.CatmullRomCurve3(path.map(([z,y])=>new THREE.Vector3(0,y,z)),false,'centripetal');
 for(let j=0;j<streams.length;j++){
  const [offset,w]=streams[j],cx=-43+offset;
  const P=[],uv=[],ix=[],U=ctx.mobile?12:56,V=ctx.mobile?40:112;
  for(let k=0;k<=V;k++){
   const t=k/V,q=spline.getPointAt(t);
   for(let i=0;i<=U;i++){
    const u=i/U,x=(u-.5)*w*(.93+.11*Math.sin(t*22+j)+.10*Math.sin(t*6+j));
    P.push(cx+x+.09*Math.sin(t*16+j),q.y+.026*Math.sin(u*43+t*35+j),q.z+.025*Math.sin(u*31+t*26));
    uv.push(u,t);
   }
  }
  for(let k=0;k<V;k++)for(let i=0;i<U;i++){const a=k*(U+1)+i,b=a+U+1;ix.push(a,b,a+1,b,b+1,a+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();object.add(new THREE.Mesh(g,water));
  for(const [y,z,d] of [[3.55,.25,2.9],[-.36,8.3,4.1]]){
   const m=new THREE.Mesh(new THREE.PlaneGeometry(w*1.36,d),foam);m.rotation.x=-Math.PI/2;m.position.set(cx,y,z);object.add(m);
  }
 }
 const count=ctx.mobile?200:ctx.quality==='final'?2100:900;
 const p=new Float32Array(count*3),seed=Array.from({length:count},()=>{const [x,w]=streams[r.int(0,3)];return {x:-43+x+r.float(-w*.55,w*.55),upper:r.chance(.38),a:r.float(0,1),v:r.float(.65,1.9),dx:r.float(-1,1),dz:r.float(.2,2.3)}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
 const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(95./max(1.,-p.z),1.,12.);}',fragmentShader:'void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.65,.78,.72,(1.-smoothstep(.15,1.,d))*.26);}'});
 const points=new THREE.Points(g,pm);points.frustumCulled=false;object.add(points);
 const update=t=>{for(let i=0;i<count;i++){const a=seed[i],q=((a.a+t*a.v*.53)%1+1)%1;p[i*3]=a.x+a.dx*q;p[i*3+1]=(a.upper?3.58:-.35)+q*(1-q)*a.v*2.2;p[i*3+2]=(a.upper?-.85:6.7)+a.dz*q;}g.attributes.position.needsUpdate=true;};
 update(0);return {object,update};
}
