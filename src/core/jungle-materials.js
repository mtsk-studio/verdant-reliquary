import {stoneMaterial} from './stone-surface.js';
import * as THREE from 'three';
import { std, phys, depthMaterialFor } from './materials.js';
const rgb=c=>{const v=new THREE.Color(c);return 'vec3('+[v.r,v.g,v.b].map(x=>x.toFixed(5)).join(',')+')'};
function rock(name,base,lichen,rough=.86,wet=.1){
  const hooks={
    fragHead:'float microH; float wetMask;',
    fragColor:`vec3 p=vWPos; float macro=n_fbm3(p*.38,3); float grains=n_fbm3(p*13.0,3);
    vec2 cell=n_worley3(p*3.2+vec3(n_fbm3(p*1.9,3)*.44)); float crack=1.-smoothstep(.013,.045,cell.y-cell.x); float pits=n_worley3(p*18.).x; float veins=1.0-smoothstep(.018,.07,abs(n_snoise3(p*1.7+vec3(2.0*macro))));
    float nY=normalize(vWNrm).y;float mPatch=n_fbm3(p*.32+vec3(n_fbm3(p*1.2,3)),4);float moss=smoothstep(-.035,.24,mPatch+.17*max(nY,0.));
    wetMask=clamp(${wet.toFixed(2)}+.38*smoothstep(.0,.3,macro)+.12*(1.0-normalize(vWNrm).y),0.0,.85);
    float aa=clamp(length(fwidth(p))*14.,0.,1.); float erosion=n_fbm3(p*3.1,4);float pores=pow(max(0.,1.-pits*2.),3.);microH=mix(grains*.12+erosion*.16-pores*.09-veins*.023-crack*.021,erosion*.08,aa);
    float colorVariation=clamp(.5+macro*.70+erosion*.36,0.,1.); diffuseColor.rgb*=mix(.66,1.22,colorVariation);
    diffuseColor.rgb=mix(diffuseColor.rgb,${rgb(lichen)}*(.7+grains*.6),moss*.68);
    float strata=n_fbm3(p*vec3(.31,4.8,.31),3); float stain=smoothstep(.04,.38,n_fbm3(p*vec3(3.5,.24,3.5),3)); diffuseColor.rgb*=max(.34,1.-.19*wetMask-.15*veins-.12*crack-.13*stain)*(1.+strata*.17);`,
    fragNormal:'normal=n_bumpView(-vViewPosition,normal,microH,.031);',
    fragRough:`roughnessFactor=clamp(${rough.toFixed(2)}-wetMask*.38+microH*.4,.25,1.);`
  };
  const m=std({color:base,roughness:rough},hooks);m.name=name;return m;
}
export function jungleMaterials(){
  const M={};
  M.basalt=stoneMaterial('basalt'); M.cliff=stoneMaterial('cliff');
  M.limestone=stoneMaterial('limestone');
  M.moss=rock('Moss-covered stone',0x40552a,0x718342,.93);
  M.wet=stoneMaterial('wet'); M.paving=stoneMaterial('paving');
    M.earth=std({color:0x544a33,roughness:.96},{
   vertexHead:'attribute float aKarst; attribute float aRidgeOpen; attribute float aTalus; varying vec3 vTerrainMasks;',vertexWorld:'vTerrainMasks=vec3(aKarst,aRidgeOpen,aTalus);',
   fragHead:'float soilH; float courtWet; float mudHollow; varying vec3 vTerrainMasks;',
   fragColor:'vec3 p=vWPos;float n=n_fbm3(p*.18,4);float g=n_fbm3(p*4.,4);float grain=n_vnoise3(p*56.);float floorCover=smoothstep(-.24,.23,n+.25*max(normalize(vWNrm).y,0.));float litter=smoothstep(.20,.45,g);float microSoil=n_fbm3(p*vec3(1.6,4.,1.6),3);float grit=n_worley3(p*vec3(7.,12.,7.)).x;float microFade=1.-smoothstep(.2,1.5,length(fwidth(p*5.)));soilH=.12*g+.055*microSoil+.025*grain*microFade;vec3 dirt=diffuseColor.rgb*(.74+.52*n+.24*g);vec3 humus=mix(vec3(.044,.035,.019),vec3(.106,.085,.041),clamp(.5+g,0.,1.));diffuseColor.rgb=mix(dirt,humus,floorCover*.72);float mulch=n_fbm3(p*vec3(.79,2.3,.79),4);float leafBed=smoothstep(-.13,.24,mulch+.32*n);float aggregate=n_fbm3(p*vec3(12.,16.,12.),3);float mossPatch=smoothstep(.08,.36,n_fbm3(p*.62,4)+.30*g);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.065,.030)*(1.+.6*g+.35*aggregate),leafBed*.58);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.083,.025)*(1.+.4*g),mossPatch*.48);soilH+=.13*mulch+.04*aggregate*microFade;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.080,.031),litter*.58);float soilPatch=smoothstep(-.06,.25,microSoil+.22*n);diffuseColor.rgb=mix(diffuseColor.rgb,dirt*(.92+.22*microSoil),soilPatch*.27);diffuseColor.rgb*=1.+.24*microSoil-.11*(1.-smoothstep(.12,.48,grit))*microFade;float slope=1.-max(normalize(vWNrm).y,0.);float exposure=smoothstep(.16,.48,slope+.14*g);vec3 cliff=mix(vec3(.115,.118,.097),vec3(.245,.237,.19),clamp(.5+g*.75,0.,1.));float strata=n_fbm3(p*vec3(.4,2.7,.4),3);float ledges=n_fbm3(p*vec3(.12,.78,.12),4);float seams=pow(max(0.,1.-abs(n_snoise3(p*vec3(.30,1.1,.30)))*3.),5.);cliff*=.79+.28*strata+.15*ledges-.14*seams;diffuseColor.rgb=mix(diffuseColor.rgb,cliff,exposure*.91);float rocky=smoothstep(.12,.75,vTerrainMasks.x);float bed=n_fbm3(p*vec3(.13,1.65,.13),4);float weather=n_fbm3(p*.17,3);float fissure=pow(max(0.,1.-abs(n_snoise3(p*vec3(.56,.20,.56)))*3.5),7.);float blocks=n_fbm3(p*vec3(.16,.075,.16),4);float runoff=n_fbm3(p*vec3(.42,.038,.42),3);float strataBand=sin(p.y*.72+n_fbm3(p*.13,3)*3.1);float joints=1.-smoothstep(.035,.12,abs(n_snoise3(p*vec3(.19,.055,.19))));float benchShade=clamp(.46+bed*.65+weather*.42+blocks*.70+.14*strataBand-fissure*.32-joints*.27,0.,1.);vec3 limestone=mix(vec3(.024,.032,.028),vec3(.145,.148,.126),benchShade);float mossVeins=smoothstep(.015,.32,runoff+.35*blocks);limestone=mix(limestone,vec3(.031,.059,.021),mossVeins*.72);limestone*=1.-.22*joints;diffuseColor.rgb=mix(diffuseColor.rgb,limestone,rocky*.98);soilH=mix(soilH,.14*bed-.09*fissure+.24*blocks-.12*joints,rocky);float far=smoothstep(500.,850.,max(abs(p.x),abs(p.z)));float landscape=n_fbm3(p*vec3(.035,.045,.035),4);float fineCanopy=n_fbm3(p*vec3(.44,.23,.44),3);vec3 forest=mix(vec3(.017,.044,.015),vec3(.056,.111,.037),clamp(.5+landscape*.75+fineCanopy*.55,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,mix(forest,cliff,exposure*.50),far*.86);float ridgeOpen=smoothstep(.04,.85,vTerrainMasks.y);float gully=n_fbm3(p*vec3(.065,.026,.065),4);float scrub=n_fbm3(p*vec3(.22,.08,.22),3);float ribs=n_fbm3(p*vec3(.055,.32,.055),4);float exposureRidge=smoothstep(.20,.58,slope+.24*gully);vec3 openRidge=mix(vec3(.017,.038,.011),vec3(.072,.119,.035),clamp(.42+gully*1.1+.64*scrub,0.,1.));vec3 outcrop=mix(vec3(.027,.033,.023),vec3(.093,.097,.067),clamp(.46+.85*ribs+.35*scrub,0.,1.));openRidge=mix(openRidge,outcrop,exposureRidge*.85);diffuseColor.rgb=mix(diffuseColor.rgb,openRidge,ridgeOpen*.97);soilH+=ridgeOpen*(.22*ribs+.12*scrub);float talus=smoothstep(.15,.8,vTerrainMasks.z);float chips=n_fbm3(p*vec3(1.2,.8,1.2),3);vec3 scree=mix(vec3(.043,.052,.035),vec3(.122,.112,.079),clamp(.5+chips*.9+weather*.36,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,scree,talus*.70);soilH=mix(soilH,.17*chips,talus*.75);float forestFloorMask=smoothstep(102.,180.,length(p.xz))*smoothstep(78.,118.,max(abs(p.x),abs(p.z)));vec3 forestUnderstory=mix(vec3(.014,.037,.012),vec3(.054,.102,.026),clamp(.47+.65*landscape+.60*fineCanopy,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,forestUnderstory,forestFloorMask*.89);float t=p.z-91.;float center=2.8*sin(t*.055)+.033*max(0.,t);float halfWidth=3.3-1.4*smoothstep(95.,148.,p.z);float trail=smoothstep(89.,96.,p.z)*(1.-smoothstep(143.,157.,p.z))*(1.-smoothstep(halfWidth*.65,halfWidth+1.05,abs(p.x-center)+.38*g));vec3 track=mix(vec3(.073,.049,.026),vec3(.128,.091,.050),clamp(.5+g*.65,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,track,trail*.76);soilH*=1.-.44*trail;float mudMask=smoothstep(6.95,8.5,abs(p.x))*(1.-smoothstep(45.,67.,abs(p.x)))*smoothstep(3.,9.,p.z)*(1.-smoothstep(82.,99.,p.z));float mudMacro=n_fbm3(p*vec3(.77,.24,.77),4);float clod=n_fbm3(p*vec3(5.2,3.1,5.2)+vec3(mudMacro*.73),4);vec2 gritCell=n_worley(p.xz*19.+vec2(clod*1.2));float grainHeight=1.-smoothstep(.11,.48,gritCell.x);float fineAA=1.-smoothstep(.16,.85,length(fwidth(p.xz*19.)));float drain=n_fbm(p.xz*vec2(.62,1.25)+vec2(mudMacro*.8),4);float hollowA=exp(-((p.x-10.9)*(p.x-10.9)/3.5+(p.z-43.1)*(p.z-43.1)/9.6));float hollowB=exp(-((p.x+12.2)*(p.x+12.2)/5.5+(p.z-35.5)*(p.z-35.5)/13.5));mudHollow=max(hollowA,hollowB)*mudMask;float dampSoil=clamp(smoothstep(-.10,.30,-drain+.16*mudMacro)*.68+.82*mudHollow,0.,1.);vec3 clay=mix(vec3(.062,.035,.016),vec3(.161,.092,.043),smoothstep(-.29,.29,mudMacro+.60*clod));clay*=1.+.22*grainHeight*fineAA-.19*dampSoil;vec3 dampClay=clay*vec3(.55,.58,.62);clay=mix(clay,dampClay,dampSoil*.67);float soilMoss=smoothstep(.18,.40,mudMacro+.32*clod);clay=mix(clay,vec3(.065,.081,.027)*(1.+.55*clod),soilMoss*.60);diffuseColor.rgb=mix(diffuseColor.rgb,clay,mudMask*.84);soilH+=mudMask*(.24*clod+.12*drain+.045*grainHeight*fineAA);soilH*=1.-.83*mudHollow;courtWet=dampSoil*mudMask;',
   fragNormal:'normal=n_bumpView(-vViewPosition,normal,soilH,.105);',fragRough:'roughnessFactor=clamp(mix(.96,.49,courtWet*.83)-.17*mudHollow,.29,.96);'
  });
  M.sand=rock('Sediment',0x887456,0x617047,.9,.24);
  M.paint=stoneMaterial('paint'); M.ochre=stoneMaterial('ochre');
  M.bark=std({color:0x807663,roughness:.89},{
    fragHead:'float barkH;float barkWet;',
    fragColor:'vec3 wp=vWPos;vec3 p=wp*vec3(4.2,.55,4.2);float big=n_fbm3(wp*.37,3);float twist=n_fbm3(wp*vec3(.64,.20,.64),3);float fissure=pow(1.-abs(n_snoise3(p+vec3(twist*.75))),9.);float fine=n_fbm3(p*vec3(5.,1.6,5.),3);float scales=n_fbm3(p*vec3(1.9,.72,1.9),3);float lich=smoothstep(.10,.30,n_fbm3(wp*1.35,3)+.10*big);float moss=smoothstep(.08,.32,n_fbm3(wp*.66,3)+.15*(1.-smoothstep(0.,3.,wp.y)));barkWet=clamp(.15+.30*moss+.15*big,0.,.70);float barkGrain=n_fbm3(wp*vec3(41.,17.,41.),3);float barkPits=1.-smoothstep(.025,.16,n_worley3(wp*vec3(18.,9.,18.)).x);barkH=.34*scales-.47*fissure+.16*fine+.080*barkGrain-.075*barkPits;diffuseColor.rgb*=.72+big*.54+scales*.37-fissure*.42+.21*barkGrain-.16*barkPits;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.18,.13),lich*.36);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.065,.105,.029),moss*.48);',
    fragNormal:'normal=n_bumpView(-vViewPosition,normal,barkH,.065);',
    fragRough:'roughnessFactor=clamp(.89-.21*barkWet+.09*abs(barkH),.58,.98);'
  });
  M.ashlar=stoneMaterial('ashlar');M.ashlarBlock=stoneMaterial('ashlar',{vertexColors:true});
  M.darkFrieze=stoneMaterial('frieze');
  M.redPlaster=stoneMaterial('plaster');
  M.root=std({color:0x665c46,roughness:.93},{
  vertexHead:'varying vec2 vRootUV;',vertexWorld:'vRootUV=uv;',
  fragHead:'varying vec2 vRootUV;float rootH;float rootWet;',
  fragColor:'vec3 p=vWPos;vec3 n=normalize(vWNrm);float broad=n_fbm3(p*.49,4);float plate=n_fbm3(p*vec3(4.8,2.4,4.8),4);vec3 w=p*vec3(5.2,2.8,5.2)+vec3(broad*.75);vec2 cell=n_worley3(w);float fissure=1.-smoothstep(.018,.18,cell.y-cell.x);float fiber=n_fbm3(p*vec3(31.,11.,31.)+plate*.4,3);float grains=n_fbm3(p*75.,2);float lichen=smoothstep(.11,.32,n_fbm3(p*2.7,4)+.15*plate);float damp=smoothstep(-.17,.36,broad+.2*plate);float moss=smoothstep(.09,.34,n_fbm3(p*.91,4)+.20*damp+.15*max(n.y,0.));rootWet=clamp(.15+.44*damp+.22*moss,0.,.84);float along=n_fbm(vec2(vRootUV.x*67.+2.*sin(vRootUV.y*6.283),vRootUV.y*8.),3);float alongAA=1.-smoothstep(.13,.90,length(fwidth(vRootUV*vec2(67.,8.))));float split=pow(max(0.,1.-abs(n_snoise3(vec3(vRootUV.x*37.+1.6*sin(vRootUV.y*19.),vRootUV.y*5.,2.)))),8.)*alongAA;rootH=.29*plate-.33*fissure+.14*fiber+.038*grains+.12*moss+.10*along*alongAA-.14*split;vec3 wood=diffuseColor.rgb*(.66+.46*broad+.31*plate+.24*fiber-.32*fissure+.18*along*alongAA-.21*split);wood=mix(wood,vec3(.14,.15,.10),lichen*.34);wood=mix(wood,vec3(.030,.066,.019)*(1.+.5*fiber),moss*.64);diffuseColor.rgb=wood*(1.-.24*rootWet);',
  fragNormal:'normal=n_bumpView(-vViewPosition,normal,rootH,.095);',
  fragRough:'roughnessFactor=clamp(.94-.30*rootWet+.09*abs(rootH),.51,.98);'
 }); M.inscription=stoneMaterial('inscription');
  M.sculpture=stoneMaterial('sculpture');M.sculptureFace=stoneMaterial('sculpture',{vertexColors:true});
  const weatheredMetal=(name,color,corrosion)=>{
    const m=std({color,metalness:.94,roughness:.54},{
      fragHead:'float metalH;float metalOx;float metalR;',
      fragColor:'vec3 p=vWPos; float broad=n_fbm3(p*.92,4);float local=n_fbm3(p*12.,4);float grain=n_fbm3(p*64.,3);float stria=n_fbm3(p*vec3(38.,4.,38.),3);float pits=1.-smoothstep(.04,.30,n_worley3(p*68.).x);float q=n_fbm3(p*4.8+vec3(broad*.7),3);float oxide=smoothstep(-.035,.30,broad+.25*local+.12*q+0.07*(1.-abs(normalize(vWNrm).y)));metalOx=clamp(oxide*'+corrosion.toFixed(3)+'+.08*pits,0.,.93);float dark=smoothstep(.05,.35,local+.35*q);vec3 alloy=diffuseColor.rgb*(.73+.36*broad+.24*local+.12*grain);vec3 tarnish=mix(vec3(.069,.039,.019),vec3(.10,.18,.121),smoothstep(-.18,.26,q));vec3 verdigris=mix(vec3(.028,.095,.075),vec3(.12,.23,.16),smoothstep(-.10,.23,grain+q*.25));vec3 corroded=mix(tarnish,verdigris,smoothstep(.20,.74,oxide));diffuseColor.rgb=mix(alloy,corroded,metalOx)* (1.-.17*pits-.13*dark);metalH=.00030*stria+.00035*grain-.00085*pits+.0015*metalOx+.0008*local;metalR=clamp(.42+.10*dark+.36*metalOx+.07*pits,.32,.92);',
      fragNormal:'normal=n_bumpView(-vViewPosition,normal,metalH,1.);',
      fragRough:'roughnessFactor=metalR;',
      fragMetal:'metalnessFactor=mix(.96,.08,metalOx);'
    });m.name=name;return m;
  };
  M.copper=weatheredMetal('Aged cast bronze / oxide and pitting',0x946a41,.83);
  M.relic=weatheredMetal('Hammered pale bronze / surviving polished relief',0x9a805a,.58);
  const leafWind='wPos4.xyz+=windOffset(wPos4.xyz,.36+.77*uv.y);';
  const leafHooks={vertexHead:'varying vec2 vLeaf;',vertexWorld:'vLeaf=uv;'+leafWind,fragHead:'varying vec2 vLeaf;float leafH;float leafVein;float leafWet;',
    fragColor:'float t=vLeaf.y,u=abs(vLeaf.x-.5)*2.;float v=n_fbm3(vWPos*3.1,3);float life=n_fbm3(vWPos*1.4,2);float a=1.-smoothstep(.012,.040,u);float bent=t-u*.20-.09*u*u+.013*sin(t*17.+u*3.);float spacing=fract(bent*8.7+.025*sin(t*21.));float lateral=1.-smoothstep(.018,.052,min(spacing,1.-spacing));float fine=1.-smoothstep(.025,.065,abs(fract((bent+u*.071)*27.)-.5));float fine2=1.-smoothstep(.016,.045,abs(fract((t+u*.105+.009*sin(t*88.))*37.)-.5));float fineFade=1.-smoothstep(.004,.022,length(fwidth(vLeaf)));float cells=n_fbm3(vec3(vLeaf*97.,1.0),3);float edge=smoothstep(.82,1.,u);float yellow=smoothstep(.15,.36,life)*edge;leafVein=clamp(a*.85+lateral*.52+(fine*.13+fine2*.08)*fineFade,0.,1.);float cuticle=n_fbm3(vec3(vLeaf*vec2(225.,155.),2.),2);float pigment=n_fbm3(vec3(vLeaf*vec2(18.,28.),vWPos.x*.1),3);leafH=.28*a+.15*lateral+(.060*fine+.034*fine2+.064*cells+.028*cuticle)*fineFade;leafWet=smoothstep(.04,.34,v)*.43;float fleck=smoothstep(.19,.39,n_fbm3(vec3(vLeaf*vec2(76.,62.),4.),3))*fineFade;diffuseColor.rgb*=.78+v*.32+leafVein*.47+(cells*.26+cuticle*.09)*fineFade-.14*fleck+.24*pigment;float blemish=smoothstep(.22,.40,pigment+.35*fleck)*smoothstep(.25,.9,u);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.086,.021),blemish*.43+yellow*.20);',
    fragNormal:'normal=n_bumpView(-vViewPosition,normal,leafH,.0025);',
    fragRough:'roughnessFactor=clamp(.48-.25*leafWet+.19*leafVein,.22,.76);',
    fragLight:'float back=max(0.,dot(normalize(vWNrm),-uSunDir));float forward=pow(clamp(dot(normalize(vWPos-cameraPosition),uSunDir),0.,1.),2.);vec3 transmit=diffuseColor.rgb*vec3(.85,1.04,.44);reflectedLight.indirectDiffuse+=transmit*uSunColor*(.024+.084*back*(.35+.65*forward))*(1.-leafVein*.50);'};
  M.leaf=std({color:0x789c58,roughness:.58,side:THREE.DoubleSide},leafHooks);
  M.leafDepth=depthMaterialFor({vertexWorld:leafWind},{side:THREE.DoubleSide});
  M.crown=std({color:0x82905d,roughness:.84,vertexColors:true,side:THREE.DoubleSide},{
    fragHead:'float crownH;',
    fragColor:'vec3 p=vWPos; float cells=n_vnoise3(p*vec3(3.7,6.0,3.7)); float patches=n_fbm3(p*.75,3); float fine=n_vnoise3(p*vec3(15.,24.,15.)); float a=clamp(length(fwidth(p))*5.,0.,1.); crownH=mix(cells*.83+fine*.17,.5,a); float d=smoothstep(.19,.83,crownH); diffuseColor.rgb*=mix(.67,1.33,d)*(.82+.40*patches);',
    fragNormal:'normal=n_bumpView(-vViewPosition,normal,crownH,.024);',
    fragLight:'reflectedLight.indirectDiffuse += diffuseColor.rgb * .045 * max(0.,dot(normalize(vWNrm),-uSunDir));'
  });
  M.algae=rock('Algae',0x344a26,0x5e722c,.7,.4);
  M.orchid=std({color:0xe7c4c7,side:THREE.DoubleSide,roughness:.63});
   M.iris=phys({color:0x356652,emissive:0x113e30,emissiveIntensity:.009,roughness:.47,metalness:0,clearcoat:.19,clearcoatRoughness:.37},{
  fragHead:'float jadeH;',
  fragColor:'vec3 p=vWPos*7.;float a=n_fbm3(p,4);float vein=1.-smoothstep(.016,.065,abs(n_snoise3(p*.32+vec3(a*.8))));float fiber=n_fbm3(vWPos*vec3(9.,31.,9.),3);float cloudy=smoothstep(-.23,.33,a+.12*fiber);float grain=n_fbm3(vWPos*75.,3);float pits=1.-smoothstep(.04,.22,n_worley3(vWPos*58.).x);jadeH=.045*a+.009*vein+.023*grain-.024*pits;diffuseColor.rgb=mix(diffuseColor.rgb*.74,diffuseColor.rgb*1.27,cloudy);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.18,.09),vein*.18);diffuseColor.rgb*=1.-pits*.15;',
  fragNormal:'normal=n_bumpView(-vViewPosition,normal,jadeH,.002);'
 });
  M.water=phys({color:0x2b6457,metalness:.45,roughness:.16,transparent:true,opacity:.76,side:THREE.DoubleSide},{
    fragHead:'float waves;',
    fragColor:'vec3 p=vWPos; waves=sin(p.x*4.+p.z*2.+uTime*1.8)*.18+sin(p.z*9.-p.x*2.-uTime*2.2)*.09+n_fbm3(vec3(p.x*3.,p.z*3.,uTime*.3),3)*.25; diffuseColor.rgb*=.85+waves*.2;',
    fragNormal:'normal=n_bumpView(-vViewPosition,normal,waves,.032);'
  });
  return M;
}
