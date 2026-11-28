// P4: continuous, deterministic watershed and layered mountain ranges.
import {fbm2} from './rng.js';
export const ease=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// Karst escarpments are part of the watershed heightfield: weathered
// irregular ridges and steep exposed aprons, not floating rock objects.
export function karstRelief(x,z){
 let height=0,rock=0,talus=0;
 // Distinct profiles: western table ridge, eastern narrow tower, broken back ridge and long eastern buttress.
 for(const [cx,cz,wx,wz,h,skew,shape,axis] of [[-274,-288,68,39,40,.45,3.4,.16],[57,-305,46,32,39,-.34,2.2,-.40],[-329,-415,89,52,42,.55,2.8,.30],[146,-422,83,40,45,-.36,3.2,-.23]]){
  const dx=x-cx+skew*(z-cz),dz=z-cz;
  const u=(dx*Math.cos(axis)-dz*Math.sin(axis))/wx,v=(dx*Math.sin(axis)+dz*Math.cos(axis))/wz;
  const distance=Math.pow(Math.pow(Math.abs(u),shape)+Math.pow(Math.abs(v),shape),1/shape);if(distance>1.5)continue;
  const n=fbm2(x*.055,z*.055,3,941);
  const angle=Math.atan2(v,u),phase=cx*.031;
  const q=distance+.045*Math.sin(angle*5+phase)*ease(.05,.4,distance)+.025*Math.sin(angle*9-phase)*ease(.10,.5,distance)+.07*(n-.5);
  const asym=.045*Math.sin(angle*2+phase);
  const table=shape>3?.08:0;
  const crown=1-ease(.25+asym+table,.54+asym+table,q);
  const upper=1-ease(.46,.72,q+.035*Math.sin(angle*4+phase));
  const lower=1-ease(.68,.94,q+.025*Math.cos(angle*7+phase));
  const apron=1-ease(.87,1.29,q);
  const face=ease(.40,.58,q)*(1-ease(.85,1.04,q));
  // Distinct jointed rock masses: broad fault-guided ribs and narrower incised clefts.
  // The ridge phase follows each scarp, so shelves do not repeat between landforms.
  const joint=angle*(cx<0?4:5)+phase+q*1.8+.65*(n-.5);
  const cleft=Math.pow(.5+.5*Math.sin(joint),4);
  const buttress=Math.pow(.5+.5*Math.cos(joint+1.7),3);
  const shelfPhase=q+.055*Math.sin(angle*3+phase)+.04*(n-.5);
  const shelf=ease(.36,.51,shelfPhase)*(1-ease(.57,.73,shelfPhase));
  const toe=ease(.68,.80,q)*(1-ease(.94,1.13,q));
  const debris=ease(.84,1.00,q)*(1-ease(1.11,1.30,q));
  height+=h*(.36*crown+.27*upper+.22*lower+.15*apron)*(.90+.18*n)+h*.24*face*buttress+h*.12*shelf-h*.30*face*cleft+h*.085*toe*buttress;
  // Moist clefts and ledges permit narrow natural forest tongues; exposed ribs remain rock.
  const exposed=face*(1-.54*cleft)*(1-.22*shelf);
  rock=Math.max(rock,exposed);talus=Math.max(talus,debris*(.85+.15*cleft));
 }
 return {height,rock,talus};
}
export function valleyProfile(x,z){
 const center=.48*z+28+36*Math.sin(z*.009);
 const d=x-center,side=Math.abs(d);
 const n=fbm2(x*.009,z*.009,4,671);
 const fold=fbm2((x+24*n)*.018,z*.007,4,734);
 const shoulder=ease(33,175,side);
 const gully=Math.exp(-Math.pow((d-68*Math.sin(z*.018))/22,2));
 const valley=-15+7*n+5*Math.sin(z*.014)-4*gully;
 const flanks=shoulder*(44+27*n+16*fold);
 const spur=shoulder*12*Math.pow(1-Math.abs(2*fbm2(x*.021,z*.014,3,737)-1),3);
 // Asymmetric erosional benches and intersecting spurs, kept off the drainage floor.
 const bench=shoulder*(10*Math.sin(z*.015+d*.008)+6*Math.sin(z*.031-d*.012))*ease(150,350,-z);
 const spur2=24*ease(60,130,side)*Math.exp(-Math.pow((z+390+.30*d)/62,2))* (.5+.5*fold);
 const karst=karstRelief(x,z);
 const height=valley+flanks+spur+bench+spur2+karst.height;
 return {center,side,height,shoulder,rock:karst.rock};
}
// An asymmetric, dissected interfluve behind the inner drainage valley.
 // Its two ends and low eastern saddle read separately from the distant ranges.
export function intermediateRidge(x,z){
 const along=ease(-880,-690,x)*(1-ease(-140,160,x));
 const center=-725+.13*(x+430)+38*Math.sin((x+430)*.007);
 const d=z-center;
 const ridgeMask=1-ease(30,190,Math.abs(d));
 const gate=ease(515,590,-z)*(1-ease(900,1030,-z));
 const folds=fbm2(x*.016,z*.011,4,653);
 const crest=ease(-680,-460,x)*(1-ease(-340,-120,x));
 const peak=(24+39*crest+21*folds)*along;
 const flutes=1-.19*Math.pow(.5+.5*Math.sin(x*.031+z*.023+2*folds),5);
 const spur=14*along*gate*(1-ease(15,78,Math.abs(d+70+32*Math.sin(x*.014))))*(.35+.65*folds);
 // A diagonal, lower spur on the opposite side of the watershed. It is separated
 // from the main crest by a genuine low saddle, rather than a parallel wave of hills.
 const eastAlong=ease(-30,80,x)*(1-ease(360,550,x));
 const eastCenter=-785-.27*(x-180)+24*Math.sin(x*.012);
 const eastD=z-eastCenter;
 const eastMask=(1-ease(18,118,Math.abs(eastD)))*ease(600,675,-z)*(1-ease(980,1100,-z));
 const eastFold=fbm2(x*.018,z*.016,3,879);
 const eastHeight=eastAlong*eastMask*(28+38*eastFold)*(1-.22*Math.pow(.5+.5*Math.sin(x*.045+z*.031),4));
 const height=peak*ridgeMask*gate*flutes+spur+eastHeight;
 const patch=fbm2(x*.017,z*.015,4,663);
 const exposure=ease(.37,.69,patch+.10*Math.sin(x*.027+z*.011));
 const open=ease(10,40,height)*(.16+.84*exposure);
 return {height,open};
}
export function outerRelief(x,z){
 const r=Math.hypot(x,z),warp=(fbm2(x*.0018,z*.0018,4,862)-.5)*155;
 const u=x+warp,v=z+warp*.55;
 const n=fbm2(u*.0031,v*.0031,5,912);
 const ridge=(a,b,w,h,seed)=>{
  const line=a+b*u+95*Math.sin(u*.003+seed)+55*Math.sin(u*.007-seed);
  const d=(v-line)/w;
  const along=fbm2(u*.004,v*.002,4,seed);
  const crest=Math.pow(1-Math.abs(2*fbm2(u*.009,v*.005,4,seed+11)-1),2);
  return h*Math.exp(-d*d)*(.42+.58*along)*(.72+.28*crest);
 };
 const northern=ridge(-580,.31,105,64,117)+ridge(-850,-.12,145,116,151)+ridge(-1220,.08,205,165,193)+ridge(-1800,.12,310,290,249);
 const eastern=ridge(850,-.22,180,95,311)+ridge(1550,.22,320,225,419);
 const rim=ease(600,1950,r)*(30+55*n);
 return -9+32*n+rim+northern+eastern;
}
export function forestHabitat(x,z){
 const p=valleyProfile(x,z);
 const influence=ease(100,220,-z)*ease(130,220,Math.hypot(x,z));
 const patch=fbm2(x*.022,z*.022,4,513);
 const river=ease(15,80,p.side),ridge=intermediateRidge(x,z);
 return {density:((1-influence)+influence*(.23+.77*river)*(.72+.28*patch)*(1-.87*p.rock))*(1-.60*ridge.open),height:((1-influence)+influence*(.52+.48*river)*(1-.28*p.rock))*(1-.36*ridge.open),patch,rock:p.rock,ridgeOpen:ridge.open};
}

// Worn continuation beyond the old paving and gate, with natural taper.
export function approachTrail(x,z){
 const t=z-91,center=2.8*Math.sin(t*.055)+.033*Math.max(0,t);
 const half=3.3-1.4*ease(95,148,z);
 return ease(89,96,z)*(1-ease(143,157,z))*(1-ease(half*.65,half+1.05,Math.abs(x-center)));
}


// A narrow graded walking trail joins the gate to the natural hillside. The grade
// profile only cuts soil (never adds embankment through existing architecture).
export function approachCenter(z){return 2.8*Math.sin((z-91)*.055)+.033*Math.max(0,z-91);}
export function gradedApproach(x,z,y){
 if(z<=100||z>=174||Math.abs(x-approachCenter(z))>=12)return y;
 const along=ease(100,111,z)*(1-ease(150,174,z));
 const across=1-ease(2.8,12,Math.abs(x-approachCenter(z)));
 const grade=1.6+.255*(z-100);
 return y-Math.max(0,y-grade)*along*across;
}
export function approachClearance(x,z,radius=0){
 if(z+radius<89||z-radius>157)return false;
 const zz=Math.max(89,Math.min(157,z));
 return Math.abs(x-approachCenter(zz))<3.8+radius;
}
