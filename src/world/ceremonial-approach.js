// Ceremonial approach: bonded corbel gate and a partially collapsed,
 // genuinely vaulted processional gallery. Open routes remain walkable.
import {Masonry} from './masonry.js';
import {stoneFret,cutStone} from './architectural-ornament.js';
import {celestialReliefBand,feather} from './carved-stone.js';
import {solarMedallion} from './stonecraft.js';
export function ceremonialApproach(ctx){
 const {THREE,M,geom,L}=ctx,m=new Masonry(ctx,'Bonded ceremonial approach'),b=new geom.Builder();
 const z=L.gate.z,B=(mat,w,h,d,x,y,zz,rot=[0,0,0],v=.035)=>b.box(mat,w,h,d,[x,y,zz],rot,v);
 // Gate piers with thick moulded socles and carved stone jambs.
 for(const s of [-1,1]){
  const x=s*7.2;
  m.wall(M.basalt,x,.50,z,6.4,9.0,3.8,0,.025,.56);
  m.stone(M.basalt,x,.24,z,7.02,.48,4.22,0,0);
  m.stone(M.ashlar,x,.56,z,6.82,.18,4.04,0,0);
  for(const face of [-1,1]){
   const l=new geom.Builder();
   l.box(M.darkFrieze,4.94,5.75,.25,[0,3.95,.12],[0,0,0],.035);
   l.box(M.redPlaster,4.54,5.30,.13,[0,3.95,.29],[0,0,0],.026);
   for(const a of [-1,1]){
    l.box(M.ashlar,.31,5.83,.54,[a*2.50,3.95,.25],[0,0,0],.04);
    l.box(M.darkFrieze,.48,.20,.63,[a*2.50,1.12,.28],[0,0,0],.035);
    l.box(M.ashlar,.64,.23,.72,[a*2.50,6.85,.28],[0,0,0],.04);
   }
   // Central sun panel surrounded by individually shaped radial plumes.
   solarMedallion(ctx,l,0,4.16,.38,1.05,M.ashlar);
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6,rad=1.15;
    feather(ctx,l,Math.sin(a)*rad,4.16+Math.cos(a)*rad,.39,.94,-a,i%4===0?M.paint:M.ashlar);
   }
   for(const yy of [1.58,6.23])celestialReliefBand(ctx,l,0,yy,.35,4.28,.67,s);
   b.addBuilder(l,geom.mat4([x,0,z+face*1.96],[0,face===1?0:Math.PI,0]));
  }
  for(const y of [7.12,9.12]){
   m.stone(M.darkFrieze,x,y,z,6.78,.22,4.16,0,0);
   m.stone(M.ashlar,x,y+.24,z,7.15,.24,4.42,0,0);
  }
  // Outer retaining walls continue away from the gate in damaged courses.
  m.wall(M.basalt,s*20,0,z,16,4,2.3,0,.4);
 }
 // Each corbel bank closes inward from a real 8m lower opening.
 for(let i=0;i<8;i++){
  const y=7.45+i*.40,inner=Math.max(.20,8.0-i*1.14),outer=21.2,bank=(outer-inner)/2;
  // The innermost corbel is a long cantilevered stone, with sufficient
  // bearing on the previous course. Remaining ashlar is bonded outward.
  for(const s of [-1,1]){
   const tip=inner/2,first=Math.min(bank,2.32+(i%2)*.24);
   m.stone(M.ashlar,s*(tip+first/2),y,z,first-.012,.398,3.88,0,0);
   const rem=bank-first,n=Math.max(1,Math.ceil(rem/1.52)),cw=rem/n;
   for(let j=0;j<n;j++)if(cw>.04)m.stone(M.ashlar,s*(tip+first+(j+.5)*cw),y,z,cw-.018,.398,3.88,0,0);
  }
 }
 for(const [y,w,h,d,mat] of [[10.64,21.5,.28,4.20,M.darkFrieze],[10.92,22.0,.29,4.56,M.ashlar],[11.23,20.7,.32,4.09,M.basalt],[11.54,20.7,.34,4.09,M.basalt],[11.89,21.3,.29,4.45,M.ashlar],[12.13,20.2,.21,4.12,M.darkFrieze]]){
  const n=Math.ceil(w/1.72),cw=w/n,shift=Math.round(y*100)%2?cw*.44:0;
  for(let i=-1;i<n;i++){
   const a=Math.max(-w/2,-w/2+i*cw+shift),q=Math.min(w/2,-w/2+(i+1)*cw+shift);
   if(q-a>.045)m.stone(mat,(a+q)/2,y,z,q-a-.014,h,d,0,0);
  }
 }
 for(const face of [-1,1]){
  const l=new geom.Builder();
  celestialReliefBand(ctx,l,0,11.38,.08,19.85,.62,1);
  for(let i=0;i<23;i++)l.box(M.ashlar,.49,.22,.44,[(i-11)*.86,10.64,.13],[0,0,0],.023);
  b.addBuilder(l,geom.mat4([0,0,z+face*2.13],[0,face===1?0:Math.PI,0]));
 }
 // Broken roof comb at the sides leaves a lower open central silhouette.
 for(const s of [-1,1]){
  for(let k=0;k<3;k++){
   const w=6.1-k*1.42;
   m.stone(M.basalt,s*(7.15-k*.10),12.37+k*.62,z,w,.62,2.36-k*.33,0,0);
   m.stone(M.ashlar,s*(7.15-k*.10),12.65+k*.62,z,w+.28,.16,2.59-k*.33,0,0);
  }
 }
 // Long gallery aligned on the original Emerald Passage route.
 // Preserved roof groups are supported by both rows of piers; missing
 // vault bays remain open to the sky, not floating disconnected lintels.
 const cx=21,pitch=5.1,front=64;
 for(let j=0;j<9;j++){
  const zz=front-j*pitch;
  for(const s of [-1,1]){
   const x=cx+s*3.8,broken=j===3&&s===1,H=broken?2.02:6.2;
   m.stone(M.basalt,x,.39,zz,2.42,.45,2.42,0,0);
   m.stone(M.ashlar,x,.71,zz,2.18,.20,2.18,0,0);
   const n=Math.ceil((H-.95)/.53);
   for(let k=0;k<n;k++)m.stone(M.ashlar,x,.84+(k+.5)*(H-.95)/n,zz,1.77,(H-.95)/n-.012,1.77,0,0);
   if(!broken){
    m.stone(M.darkFrieze,x,5.83,zz,2.04,.24,2.04,0,0);
    m.stone(M.ashlar,x,6.12,zz,2.47,.31,2.47,0,0);
    const local=new geom.Builder();
    local.box(M.darkFrieze,1.17,2.70,.16,[0,3.05,.06],[0,0,0],.028);
    local.box(M.redPlaster,.97,2.45,.09,[0,3.05,.17],[0,0,0],.021);
    for(const yy of [2.35,3.75])stoneFret(ctx,local,0,yy,.25,.70,s,M.ashlar);
    solarMedallion(ctx,local,0,3.05,.26,.32,M.ochre);
    b.addBuilder(local,geom.mat4([x+s*.90,0,zz],[0,s*Math.PI/2,0]));
   }
  }
 }
 // A genuine corbel vault runs along each preserved bay. Its side walls
 // open between pilasters, with short structural corbels at each end.
 for(let j=0;j<8;j++){
  if([2,3,6,7].includes(j))continue;
  const zz=front-(j+.5)*pitch;
  for(const s of [-1,1]){
   const x=cx+s*3.8;
   for(let k=0;k<5;k++){
    const yy=6.20+k*.27,clear=Math.max(.23,3.10-k*.68),len=(pitch-clear)/2;
    for(const t of [-1,1])m.stone(M.ashlar,x,yy,zz+t*(clear/2+len/2),1.62,.265,len+.024,0,0);
   }
   const l=new geom.Builder();
   cutStone(ctx,l,[[-1.73,0],[-1.29,.44],[-.73,.95],[0,1.43],[.73,.95],[1.29,.44],[1.73,0],[1.43,-.05],[.57,.70],[0,1.19],[-.57,.70],[-1.43,-.05]],0,6.00,.11,.22,M.darkFrieze,.028);
   celestialReliefBand(ctx,l,0,7.53,.15,pitch-.08,.61,j);
   b.addBuilder(l,geom.mat4([x+s*.90,0,zz],[0,s*Math.PI/2,0]));
  }
  for(let k=0;k<7;k++){
   const outer=9.30-k*.39,inner=Math.max(.22,6.80-k*1.12),bank=(outer-inner)/2,y=7.80+k*.25;
   for(const s of [-1,1])m.stone(k%3===0?M.ashlar:M.basalt,cx+s*(inner/2+bank/2),y,zz,bank,.25,pitch+.04,0,0);
  }
  m.stone(M.ashlar,cx,9.52,zz,7.05,.22,pitch+.06,0,0);
 }
 const o=new THREE.Group();o.name='Ceremonial approach and vaulted galleries';o.add(m.finish(),b.build({name:'Carved gate and gallery details'}));return o;
}
