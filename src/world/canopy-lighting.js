// Approximate canopy extinction for procedural leaf cards. No added geometry.
// The analytic ray length is in normalized crown space; the coefficients are
// optical-depth approximations, not a full radiative-transfer simulation.
import {patch,depthMaterialFor} from '../core/materials.js';
export function crownExitDistance(p,d,r=1.25){
 const len=Math.hypot(...d); if(!(len>0))return 0;
 const n=d.map(x=>x/len),b=p.reduce((s,x,i)=>s+x*n[i],0);
 const c=p.reduce((s,x)=>s+x*x,0)-r*r;
 if(c>=0)return 0;
 return Math.max(0,-b+Math.sqrt(Math.max(0,b*b-c)));
}
export function canopyMaterial(THREE,params,{neighborExposure=false}={}){
 const m=new THREE.MeshStandardMaterial(params);
 m.userData.canopyDepth=depthMaterialFor({vertexWorld:"wPos4.xyz+=windOffset(wPos4.xyz,.62);"},{map:params.map||null,alphaTest:params.alphaTest||0,side:THREE.DoubleSide});
 return patch(m,{
 vertexHead:'varying vec3 vCrownP; varying vec3 vCrownSun;'+(neighborExposure?'attribute float aExposure; varying float vExposure;':''),
 vertexWorld:`vCrownP=position/vec3(1.,.78,1.); vec3 localSun=uSunDir;
 #ifdef USE_INSTANCING
 localSun=inverse(mat3(instanceMatrix))*localSun;
 #endif
 vCrownSun=normalize(localSun/vec3(1.,.78,1.));wPos4.xyz+=windOffset(wPos4.xyz,.62);${neighborExposure?'vExposure=aExposure;':''}`, 
 fragHead:`varying vec3 vCrownP; varying vec3 vCrownSun; ${neighborExposure?'varying float vExposure;':''}
 float crownPath(vec3 p,vec3 d){float b=dot(p,d),c=dot(p,p)-1.5625;return c>=0.?0.:max(0.,-b+sqrt(max(0.,b*b-c)));}`,
 fragColor:`float leafCluster=n_fbm3(vWPos*vec3(.62,1.1,.62),3);float leafMicro=n_vnoise3(vWPos*5.);float leafAA=1.-smoothstep(.15,1.2,length(fwidth(vWPos*5.)));diffuseColor.rgb*=.94+.24*leafCluster+.13*(leafMicro-.5)*leafAA;`,
 fragLight:`vec3 cp=vCrownP; float path=crownPath(cp,normalize(vCrownSun));
 float upper=crownPath(cp,vec3(0.,1.,0.));float sunT=exp(-1.34*path);
 float skyT=mix(.34,1.,exp(-1.16*upper));
 ${neighborExposure?'float topLit=smoothstep(.12,.95,cp.y);sunT*=mix(topLit,1.,vExposure);skyT*=mix(.80,1.,vExposure);':''}
 reflectedLight.directDiffuse*=mix(.32,1.,sunT);
 reflectedLight.directSpecular*=sunT;
 reflectedLight.indirectDiffuse*=skyT;
 reflectedLight.indirectSpecular*=skyT;
 // modest diffuse transmission of thin foliage, attenuated through the crown
  // Leaf-layer diffuse scattering: small canopy bounce remains in
 // occluded crown interiors, rather than multiplying all light to black.
 float back=max(0.,dot(normalize(vWNrm),-uSunDir));
 vec3 foliageBounce=diffuseColor.rgb*vec3(.10,.145,.075)*mix(.50,1.,skyT);
 reflectedLight.indirectDiffuse+=foliageBounce+diffuseColor.rgb*uSunColor*.066*sunT*back;`
 });
}
