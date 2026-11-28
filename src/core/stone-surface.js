// P2 stone shading: physically scaled triplanar microstructure, dielectric
// reflectance, local joint geometry, and orientation-dependent weathering.
// All color calculations are linear; height is measured in metres.
import * as THREE from 'three';
import {std} from './materials.js';
import {stoneTile} from './stone-texture.js';
const glColor=c=>{const v=new THREE.Color(c);return 'vec3('+[v.r,v.g,v.b].map(x=>x.toFixed(6)).join(',')+')';};
export const STONE_PROFILES=Object.freeze({
 ashlar:{color:0xa49b86,rough:.86,porosity:1,weather:1,pigment:0,wet:.05,height:.010},
 limestone:{color:0xa79c84,rough:.88,porosity:1.2,weather:1.05,pigment:0,wet:.08,height:.012},
 basalt:{color:0x63665e,rough:.81,porosity:.58,weather:.85,pigment:0,wet:.11,height:.0065},
 frieze:{color:0x494c43,rough:.83,porosity:.65,weather:.8,pigment:0,wet:.09,height:.006},
 cliff:{color:0x787769,rough:.91,porosity:1.3,weather:1.2,pigment:0,wet:.09,height:.018},
 sculpture:{color:0x9e957e,rough:.88,porosity:1.12,weather:1.04,pigment:0,wet:.09,height:.0105},
 wet:{color:0x74766a,rough:.79,porosity:1.38,weather:1.22,pigment:0,wet:.34,height:.024},
 inscription:{color:0x92836b,rough:.91,porosity:1.46,weather:1.31,pigment:0,wet:.12,height:.017},
 paving:{color:0x8b8779,rough:.93,porosity:1.35,weather:1.16,pigment:0,wet:.11,height:.042},
 paint:{color:0x39776d,rough:.82,porosity:.8,weather:1,pigment:.88,wet:.06,height:.010},
 ochre:{color:0xa56e43,rough:.87,porosity:1,weather:1,pigment:.90,wet:.06,height:.012},
 plaster:{color:0xa96845,rough:.88,porosity:.8,weather:1,pigment:1,wet:.05,height:.011}
});
const vertexHead='varying vec2 vStoneUV; varying vec3 vStoneLocal; varying vec3 vStoneSpan; varying float vStoneSeed;';
const vertexWorld=`vStoneUV=uv;vStoneLocal=transformed;vStoneSpan=vec3(1.);vStoneSeed=0.;
#ifdef USE_INSTANCING
 vStoneSpan=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vStoneSeed=n_hash13(instanceMatrix[3].xyz*31.7);
#endif
`;
const fragHead=`
uniform sampler2D uStoneTile;uniform vec3 uStoneBase;uniform vec4 uStoneA;uniform vec2 uStoneB;
varying vec2 vStoneUV; varying vec3 vStoneLocal; varying vec3 vStoneSpan; varying float vStoneSeed;
float sHeight,sWet,sRough,sCavity,sRepair,sPigmentLoss;
vec4 stoneTri(vec3 p,vec3 weights,float scale){
 return texture2D(uStoneTile,p.zy*scale+vec2(.137,.361))*weights.x+
        texture2D(uStoneTile,p.xz*scale+vec2(.619,.084))*weights.y+
        texture2D(uStoneTile,p.xy*scale+vec2(.348,.752))*weights.z;
}
// Magnitude of the tangent-space gradient of an interpolated scalar,
// giving metric distance to an encoded face boundary independent of zoom.
float stoneGradient(vec3 p,vec3 n,float v){
 vec3 a=dFdx(p),b=dFdy(p);vec3 r1=cross(b,n),r2=cross(n,a);
 return length(dFdx(v)*r1+dFdy(v)*r2)/max(abs(dot(a,r1)),1.e-9);
}
`;
export function stoneHooks(p){
 // Uniform values remain per material; all profiles share GLSL source.
 return {vertexHead,vertexWorld,fragHead,uniforms:{uStoneTile:stoneTile(),uStoneBase:{value:new THREE.Color(p.color)},uStoneA:{value:new THREE.Vector4(p.rough,p.porosity,p.weather,p.pigment)},uStoneB:{value:new THREE.Vector2(p.wet,p.height)}},
 fragColor:`
 {
 vec3 p=vWPos,wn=normalize(vWNrm),tw=n_triw(wn);
 float up=max(0.,wn.y),down=max(0.,-wn.y),vertical=1.-abs(wn.y);
 float broad=n_fbm3(p*.39,3),mid=n_fbm3(p*2.9,3);
 float seamDist=100.,stoneTone=0.,bottomDist=100.,topDist=100.,repairSeed=0.;
 #ifdef USE_INSTANCING
 vec3 dd=max(vec3(0.),(.5-abs(vStoneLocal))*vStoneSpan);
  if(vStoneUV.x>=2.&&vStoneUV.x<66.){
  seamDist=max(min(dd.x,dd.y),min(max(dd.x,dd.y),dd.z));
  repairSeed=vStoneSeed;bottomDist=max(0.,(.5+vStoneLocal.y)*vStoneSpan.y);
  topDist=max(0.,(.5-vStoneLocal.y)*vStoneSpan.y);
 }
 // Instance colors already provide per-stone tone.
 #else
 float code=floor(max(0.,vStoneUV.x-2.)*.5);
 float sx=vStoneUV.x-2.-code*2.,sy=vStoneUV.y;
 float gx=stoneGradient(p,wn,sx),gy=stoneGradient(p,wn,sy);
 float distX=min(sx,1.-sx)/max(gx,.00001),distY=min(sy,1.-sy)/max(gy,.00001);
 if(vStoneUV.x>=2.&&vStoneUV.x<66.&&sy>=0.&&sy<=1.){
 seamDist=max(0.,min(distX,distY));stoneTone=(code/31.-.5)*.22;repairSeed=code/31.;bottomDist=sy/max(gy,.00001);topDist=(1.-sy)/max(gy,.00001);
 }
 #endif
 float edge=1.-smoothstep(.009,.060,seamDist);
 float joint=1.-smoothstep(.003,.018,seamDist);
 // Spatially warped tri-planar mineral texture at two physical scales;
 // shared mip-filtered tile avoids high-frequency aliasing during motion.
 vec3 offset=vec3(broad*.31,mid*.11,broad*.17);
 vec4 meso=stoneTri(p+offset,tw,.61);
 vec4 micro=stoneTri(p+offset*.13,tw,2.83);
 float pixel=max(length(dFdx(p)),length(dFdy(p)));
 float detail=1.-smoothstep(.016,.055,pixel);
 float grains=mix(meso.r,micro.r,.16*detail);
 float cavity=clamp(meso.g*.78+micro.g*.24*detail,0.,1.);
 float cracks=meso.a*smoothstep(-.16,.24,broad+.35*mid)*.95;
 // Sparse branched fractures with physical widths, concentrated on weathered vertical faces.
 vec2 fractureUV=vec2(dot(p,vec3(.71,0.,.71)),p.y);
 vec2 warp=vec2(n_fbm(fractureUV*2.2,3),n_fbm(fractureUV*2.5+vec2(9.2,3.7),3));
 vec2 fractureCell=n_worley(fractureUV*1.48+warp*.33);
 float fDistance=fractureCell.y-fractureCell.x;
 float fAA=max(.007,length(fwidth(fractureUV))*1.5);
 float localFracture=(1.-smoothstep(.013,.028+fAA,fDistance))*smoothstep(.035,.21,n_fbm(fractureUV*.92,3)+.11*mid)*vertical*(1.-uStoneA.w)*smoothstep(.15,.38,abs(broad)+.10);
 cracks=max(cracks,localFracture*.90);
 float beds=n_fbm3(p*vec3(1.5,2.1,1.5),3);float tool=n_fbm3(p*vec3(13.,16.,13.),3)*smoothstep(-.17,.18,broad)*vertical*detail;float mineralPatches=n_fbm3(p*7.8+vec3(mid*.34),3);float pits=(1.-smoothstep(.06,.29,n_worley3(p*19.).x))*detail;float brokenGrain=n_fbm3(p*32.,3)*detail;
 float calcite=smoothstep(.06,.38,n_fbm3(p*vec3(4.8,.52,4.8)+vec3(broad*.7,0.,broad*.7),3));
 // Wet deposition follows gravity: lower courses / waterline, horizontal
 // catchments and lee-facing sheltered walls; no global noise-only overlay.
  float baseDamp=1.-smoothstep(.14,2.65+.55*broad,p.y);
 float inSanctuary=(1.-smoothstep(30.,35.,abs(p.x)))*(1.-smoothstep(24.,30.,abs(p.z+28.)));
 float terracePhase=mod(p.y-5.8,3.4);
 float terraceBand=inSanctuary*step(5.8,p.y)*(1.-step(22.7,p.y))*vertical;
 float ledgeBelow=terraceBand*(1.-smoothstep(.12,1.12,3.4-terracePhase));
 float footOfTier=terraceBand*(1.-smoothstep(.08,.52,terracePhase));
 float jointWet=vertical*(1.-smoothstep(.015,.125,bottomDist));
 float overhang=vertical*(1.-smoothstep(.025,.18,topDist));
 float nearPool=(1.-smoothstep(13.,23.,length((p.xz-vec2(-43.,24.))*vec2(1.,.80))))+
                (1.-smoothstep(13.,23.,length((p.xz-vec2(43.,12.))*vec2(1.,.74))));
 float waterline=clamp(nearPool,0.,1.)*(1.-smoothstep(.10,1.58+.25*mid,p.y));
 float streakField=n_fbm3(p*vec3(3.7,.27,3.7)+vec3(mid*.15,0.,mid*.15),4);
  float runoff=smoothstep(.035,.25,streakField+.10*broad)*vertical;
 // Gravity-driven trails: broad damp streaks taper into fine pale channels,
 // originating under ledges and from mortar/stone capillary contact.
 float narrowRunoff=smoothstep(.20,.40,streakField+.13*mid)*vertical;
 float ledgeRunoff=ledgeBelow*runoff+.55*overhang*narrowRunoff;
 float rising=clamp(.82*footOfTier+.32*jointWet,0.,1.);
 float lee=1.-max(0.,dot(wn,normalize(vec3(.96,.24,.28)))); float sheltered=down*.66+lee*vertical*.34;float walkWear=up*(1.-smoothstep(1.6,6.1,abs(p.x)))*smoothstep(-27.,-19.,p.z)*(1.-smoothstep(63.,83.,p.z));
 float damp=clamp(uStoneB.x+.29*baseDamp+.24*waterline+.21*up+.16*sheltered+.25*runoff+.16*ledgeRunoff+.19*rising+.08*edge+.13*broad,0.,.93);
 float eastBand=vertical*(1.-smoothstep(14.,20.,length((p.xz-vec2(43.,12.))*vec2(1.,.74))))*(1.-smoothstep(.025,.26,abs(p.y+.50+.065*mid)));
 // Waterfall walls receive constant spray, streaked flow and wet mortar, not generic green paint.
 float cascadeX=1.-smoothstep(13.4,15.4,abs(p.x+43.));
 float upperSpray=(1.-smoothstep(.20,1.9,abs(p.z+2.75)))*smoothstep(3.25,3.85,p.y)*(1.-smoothstep(8.85,9.5,p.y));
 float lowerSpray=(1.-smoothstep(.22,1.9,abs(p.z-5.15)))*smoothstep(-.9,-.25,p.y)*(1.-smoothstep(3.55,4.2,p.y));
 float cascadeWet=cascadeX*vertical*clamp(upperSpray+lowerSpray,0.,1.);
 float flowTracks=smoothstep(-.25,.35,n_fbm3(p*vec3(1.8,.14,2.8),4)+.21*streakField);
 float splashBase=clamp((1.-smoothstep(.08,1.35,abs(p.y-3.56)))+(1.-smoothstep(.06,1.0,abs(p.y+.38))),0.,1.);float bioFilm=n_fbm3(p*vec3(3.6,.92,3.6),4);float greenBio=cascadeWet*smoothstep(-.18,.24,bioFilm+.23*edge+.17*splashBase-.22*flowTracks);
 damp=clamp(damp+.14*eastBand+.37*cascadeWet+.12*cascadeWet*flowTracks,0.,.97);
 float stairMask=(1.-smoothstep(5.8,6.35,abs(p.x)))*smoothstep(-18.,-17.,p.z)*(1.-smoothstep(12.5,13.5,p.z));
 float stairDirt=stairMask*smoothstep(-.15,.29,n_fbm3(p*vec3(1.7,3.6,2.9),4)+.31*edge+.19*vertical);
 damp=clamp(damp+.19*stairDirt,0.,.97);damp*=1.-.15*walkWear;sWet=damp;
 float bio=smoothstep(.12,.34,n_fbm3(p*.49+vec3(mid*.32),4)+.15*up+.29*damp+.13*edge+.16*rising-.18*down);bio*=1.-.82*walkWear;
 float lichBase=n_fbm3(p*2.7,3)+.10*damp+.05*edge; float lichCore=smoothstep(.13,.27,lichBase); float lichRim=smoothstep(.055,.13,lichBase)*(1.-lichCore);float lichen=lichCore*smoothstep(-.12,.18,broad);
 float mineral=clamp(.50+(meso.b-.5)*1.18+(micro.b-.5)*.32*detail+mid*.34,0.,1.);
 vec3 substrate=uStoneBase*mix(vec3(.65,.69,.72),vec3(1.25,1.21,1.12),mineral);
 float chalk=smoothstep(.08,.31,beds+.32*mid);
 substrate=mix(substrate,substrate*vec3(1.18,1.16,1.10),chalk*.38);
 vec3 col=substrate*(1.+stoneTone+.48*broad+.39*mid+.23*mineralPatches+.15*brokenGrain-.20*pits);
 // Preserve the preexisting instanced / vertex tones without applying
 // the base color twice (diffuseColor is already multiplied by them).
 vec3 tint=diffuseColor.rgb/max(uStoneBase,vec3(.001));
 col*=clamp(tint,vec3(.45),vec3(1.25));
 float pigment=uStoneA.w;
 float flakeField=mid+.32*broad+(meso.b-.5)*.46+(micro.b-.5)*.14*detail+.10*edge+.13*damp+.13*up-.12*sheltered; float flake=smoothstep(.015,.14,flakeField);float chipRim=smoothstep(-.015,.055,flakeField)*(1.-smoothstep(.065,.155,flakeField));
 vec3 lime=${glColor(0xb4aa92)}*(.75+.40*mineral+.16*broad);
 sPigmentLoss=flake*pigment;col=mix(col,lime,flake*pigment*.94);col=mix(col,col*.72,chipRim*pigment*.24);
 // Dark capillary grime and light carbonate runoff are spatially related,
 // with distinct material heights and roughness, rather than generic spots.
 float deposit=calcite*vertical*(.14+.56*runoff+.38*ledgeRunoff)*smoothstep(-.10,.28,broad+.11);float limeRim=smoothstep(.06,.14,calcite*runoff)*(1.-smoothstep(.16,.34,calcite*runoff));
 float grime=runoff*(.20+.42*damp)+narrowRunoff*.42+ledgeRunoff*.48+rising*.34+edge*.26*bio;
 col=mix(col,col*vec3(.53,.57,.54),clamp(grime*uStoneA.z,0.,.68));
 col=mix(col,lime*vec3(1.12,1.10,1.0),(deposit*.64+limeRim*.14)*uStoneA.z);
 col=mix(col,vec3(.063,.081,.039)*(.7+.55*mineral),bio*(.23+.55*damp)*uStoneA.z);
 col=mix(col,col*vec3(.43,.39,.29),stairDirt*.53);
 col=mix(col,vec3(.018,.046,.015)*(.6+.90*mineral),greenBio*.88);
 col*=1.-cascadeWet*(.23+.25*flowTracks);float wetVeil=cascadeWet*smoothstep(.02,.36,streakField+.12*mid);col=mix(col,col*vec3(.58,.66,.57),wetVeil*.36);
 col=mix(col,vec3(.13,.14,.095)*(.7+.5*mineral),cascadeWet*calcite*(1.-flowTracks)*.22);
 col=mix(col,vec3(.18,.20,.11)*(.62+.65*mineral),lichen*.34*uStoneA.z);
 float iron=smoothstep(.09,.35,n_fbm3(p*vec3(1.7,.44,1.7)+vec3(4.,8.,3.),3))*(.32+.68*runoff)*(1.-bio);col=mix(col,col*vec3(1.11,.79,.58),iron*.38);col=mix(col,col*vec3(.80,.84,.68),lichRim*.12); col*=1.+tool*.12;col*=1.-.19*eastBand;col*=1.-damp*.19-cavity*.29*uStoneA.y-cracks*.43-joint*.20;
  // Sparse hand-packed lime repairs at eroded lower corners of individual
 // blocks. Do not affect carved motifs or create fictitious mortar grids.
 float repairField=1.-smoothstep(.018,.095,seamDist+(meso.b-.5)*.050);
 float repair=step(.965,repairSeed)*repairField*vertical*smoothstep(-.15,.16,mid+.12*broad)*
   (1.-.70*bio)*(1.-pigment)*(.34+.66*baseDamp);
 sRepair=repair;
 col=mix(col,lime*vec3(1.10,1.07,1.0),repair*.63);
 diffuseColor.rgb=max(vec3(.003),col);
 sCavity=clamp(cavity*.43+cracks*.66+joint*.46,0.,1.);
 sHeight=uStoneB.y*((meso.r-.5)*.67+(micro.r-.5)*.095*detail+mid*.30+beds*.19+tool*.09-meso.g*.17*uStoneA.y-micro.g*.024*detail-cracks*.49+lichen*.09+deposit*.15-flake*pigment*.18-chipRim*pigment*.054)*(1.-.36*walkWear-.21*damp);
 sHeight+=uStoneB.y*(.63*mineralPatches+.32*brokenGrain-.51*pits)-.012*localFracture+.004*greenBio+.002*greenBio*brokenGrain;sHeight=mix(sHeight,sHeight*.38,repair);sRough=clamp(uStoneA.x-.24*damp+.15*cavity+.085*bio+.045*deposit-.025*mineral-.07*walkWear+.045*repair-.18*cascadeWet*(.5+.5*flowTracks),.34,.98);
 }
 `,
 fragNormal:'normal=n_bumpView(-vViewPosition,normal,sHeight,1.0);',
 fragRough:'roughnessFactor=sRough;',
 fragLight:'reflectedLight.indirectDiffuse *= 1.-sCavity*.37; reflectedLight.indirectSpecular *= 1.-sCavity*.24;'
 };
}
export function stoneMaterial(key,{vertexColors=false}={}){
 const p=STONE_PROFILES[key];if(!p)throw new RangeError('stone profile '+key);
 const m=std({color:p.color,roughness:p.rough,metalness:0,vertexColors},stoneHooks(p));m.name='P2 '+key+(vertexColors?' / per-block tone':'');m.userData.stoneSurface=true;return m;
}
