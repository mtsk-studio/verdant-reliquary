import {mosaicFrieze,stoneFret,cutStone} from './architectural-ornament.js';
// Circular astronomical observatory, an original corbel-vaulted ruin.
// Radial ashlar courses form a genuine hollow drum, with four open apertures.
import {Masonry,relief} from './masonry.js';
import {glyphPanel,solarMedallion} from './stonecraft.js';
export function astronomicalTower(ctx,site){
 const {THREE,M,geom}=ctx,{x,z}=site,b=new geom.Builder(),m=new Masonry(ctx,'West observatory foundation'),r=ctx.rng('astronomical tower v1');
 const center=[x,0,z];
 const full=Math.PI*2;
 const baseY=9.45;
 // Low square terraces retain the larger sanctuary's stone building language.
 for(let k=0;k<3;k++){
  const y=k*3.15,w=25.6-k*3.6,d=24.4-k*3.6;
  m.platform(k===1?M.limestone:M.basalt,x,y,z,w,d,2.98);
  m.stone(M.limestone,x,y+3.04,z,w+.46,.24,d+.46,0,0);
  for(const side of [-1,1]){
   for(let j=0;j<Math.round(w/2.5);j++){
    const xx=x+(j+.5-Math.round(w/2.5)/2)*2.5;
    if(Math.abs(xx-x)<3.8&&side>0)continue;
    b.box(M.wet,1.65,.55,.23,[xx,y+2.2,z+side*(d/2+.9)],[0,side===1?0:Math.PI,0],.045);
   }
  }
 }
 for(let k=0;k<22;k++){
  const t=(k+.5)/22,yy=baseY*t,zz=z+20.9-k*.56;
  m.stone(M.limestone,x,yy,zz,5.8,baseY/22+.035,.66,0,.01);
  for(const s of [-1,1])m.stone(M.basalt,x+s*3.31,yy+.40,zz,.73,.83,.67,0,.016);
 }
 const drum=new geom.Builder();
 function wedge(a,b,outer,inner,y,h,mat,bevel=.025){
  if(b-a<.006)return;
  const sh=new THREE.Shape(),N=Math.max(2,Math.ceil((b-a)*outer/.6));
  for(let i=0;i<=N;i++){const t=a+(b-a)*i/N,px=outer*Math.cos(t),py=-outer*Math.sin(t);i?sh.lineTo(px,py):sh.moveTo(px,py);}
  for(let i=N;i>=0;i--){const t=a+(b-a)*i/N;sh.lineTo(inner*Math.cos(t),-inner*Math.sin(t));}sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:3});g.rotateX(-Math.PI/2);
  drum.add(g,mat,geom.mat4([x,y,z]));
 }
 function course(y,h,outer,inner,mat,n=32,gap=0,phase=0){
  // Four sectors with real cardinal gaps, no geometry across the aperture.
  if(gap>0){
   for(let q=0;q<4;q++){
    const a=q*Math.PI/2+gap,e=(q+1)*Math.PI/2-gap,sub=Math.max(3,Math.round((e-a)*outer/1.5));
    for(let j=0;j<sub;j++)wedge(a+(e-a)*j/sub+.002,a+(e-a)*(j+1)/sub-.002,outer,inner,y,h,mat,.012);
   }
  }else{
   for(let j=0;j<n;j++){const a=(j+phase)*full/n;wedge(a+.002,a+full/n-.002,outer,inner,y,h,mat,.012);}
  }
 }
 function ledge(y,h,R,inside=4.6,mat=M.limestone){course(y,h,R,inside,mat,40);}
 // Lower shaft: circular masonry courses with a subtly battered profile.
 for(let i=0;i<19;i++){
  const y=baseY+i*.59,R=6.95-i*.065,mat=i%5===3?M.limestone:M.basalt;
  course(y,.586,R,4.6,mat,32,0,i%2*.5);
 }
 ledge(20.70,.31,6.55);ledge(21.01,.25,6.77,4.55,M.wet);
 ledge(21.29,.38,7.10);ledge(21.69,.24,7.28,4.5,M.ochre);
 ledge(21.96,.37,7.46);ledge(22.36,.22,7.25,4.5,M.paint);
 // Genuine upper observation room. Wide openings face the cardinal directions.
 for(let i=0;i<11;i++){
  const y=22.62+i*.57,open=y>=24.25&&y<=28.0;
  course(y,.563,6.65,4.76,i%3===0?M.limestone:M.basalt,32,open?.225:0,i%2*.5);
 }
 // Stepped corbel roof with a thick, flared edge.
 ledge(28.94,.26,6.92);ledge(29.23,.31,7.30,4.5,M.basalt);
 ledge(29.58,.28,7.66);ledge(29.91,.18,7.44,4.3,M.paint);
 for(let k=0;k<6;k++)ledge(30.15+k*.49,.46,7.32-k*.65,Math.max(.24,4.55-k*.83),k%3===0?M.limestone:M.basalt);
 ledge(33.14,.25,3.82,.42,M.limestone);ledge(33.45,.33,3.05,.24,M.ochre);
 ledge(33.82,.38,2.45,.15,M.basalt);
 // Eight articulated structural ribs support the upper drum moulding.
 // They stop below the four open observation apertures.
 for(let i=0;i<8;i++){
  const a=Math.PI/8+i*Math.PI/4,yaw=Math.atan2(Math.cos(a),Math.sin(a)),local=new geom.Builder();
  for(let j=0;j<14;j++){
   const y=10.12+j*.70,R=7.17-j*.047;
   local.box(M.ashlar,1.12-j*.012,.68,.72,[0,y,R],[0,0,0],.045);
   if(j===3||j===9){
    local.box(M.darkFrieze,1.40,.24,.83,[0,y+.23,R+.05],[0,0,0],.04);
    local.box(M.ashlar,1.52,.18,.98,[0,y+.42,R+.08],[0,0,0],.035);
   }
  }
  local.box(M.darkFrieze,1.54,.31,.99,[0,10.05,7.19],[0,0,0],.05);
  local.box(M.ashlar,1.65,.25,1.13,[0,19.98,6.60],[0,0,0],.045);
  drum.addBuilder(local,geom.mat4([x,0,z],[0,yaw,0]));
 }
 // Four radial observation bays with double stepped jambs, strong capitals
 // and a sculpted corbel arch. The cardinal centerlines are kept empty.
 for(let q=0;q<4;q++){
  const a=q*Math.PI/2,yaw=Math.atan2(Math.cos(a),Math.sin(a)),local=new geom.Builder();
  for(const s of [-1,1]){
   for(let j=0;j<7;j++)local.box(M.ashlar,.39,.51,.62,[s*1.79,24.42+j*.55,.10],[0,0,0],.034);
   local.box(M.darkFrieze,.67,.22,.74,[s*1.79,28.28,.14],[0,0,0],.035);
   local.box(M.ashlar,.83,.23,.86,[s*1.79,28.49,.20],[0,0,0],.04);
   stoneFret(ctx,local,s*2.11,27.65,.35,.37,s,M.ochre);
  }
  const points=[[-2.03,0],[-1.48,.43],[-.88,.92],[0,1.26],[.88,.92],[1.48,.43],[2.03,0],[1.72,0],[.65,.66],[0,.96],[-.65,.66],[-1.72,0]];
  cutStone(ctx,local,points,0,28.41,.28,.28,M.ashlar,.034);
  drum.addBuilder(local,geom.mat4([x+Math.cos(a)*6.47,0,z+Math.sin(a)*6.47],[0,yaw,0]));
 }
 // A continuous ring of supported projecting cornice corbels.
 for(let i=0;i<32;i++){
  const a=i*full/32,yaw=Math.atan2(Math.cos(a),Math.sin(a)),xx=x+Math.cos(a)*7.25,zz=z+Math.sin(a)*7.25;
  drum.box(M.ashlar,.61,.48,.95,[xx,29.52,zz],[0,yaw,0],.042);
  drum.box(M.darkFrieze,.43,.19,.77,[xx,29.20,zz],[0,yaw,0],.027);
 }
 // Open four-sided crown above the roof: deliberately smaller than the central sanctuary.
 // A substantial, open cardinal lantern supported by four masonry piers.
 for(let i=0;i<4;i++){
  const a=Math.PI/4+i*Math.PI/2,xx=x+Math.cos(a)*2.03,zz=z+Math.sin(a)*2.03;
  drum.box(M.darkFrieze,1.28,.32,1.28,[xx,34.29,zz],[0,a,0],.05);
  for(let j=0;j<7;j++)drum.box(M.ashlar,.93,.48,.93,[xx,34.67+j*.49,zz],[0,a,0],.043);
  drum.box(M.darkFrieze,1.13,.22,1.13,[xx,38.00,zz],[0,a,0],.045);
  drum.box(M.ashlar,1.35,.24,1.35,[xx,38.24,zz],[0,a,0],.045);
 }
 ledge(38.36,.22,3.52,.02,M.darkFrieze);ledge(38.59,.31,3.82,.02,M.ashlar);
 ledge(38.92,.17,3.60,.02,M.redPlaster);
 for(let i=0;i<4;i++)ledge(39.09+i*.46,.43,3.58-i*.65,.02,i%2?M.ashlar:M.basalt);
 ledge(40.94,.23,1.23,.02,M.ashlar);
 drum.add(new THREE.CylinderGeometry(.13,.66,.61,8),M.ochre,geom.mat4([x,41.42,z],[0,Math.PI/8,0]));
 for(let q=0;q<4;q++){
  const a=q*Math.PI/2,yaw=Math.atan2(Math.cos(a),Math.sin(a)),local=new geom.Builder();
  mosaicFrieze(ctx,local,0,33.68,.12,2.20,.50,q);
  drum.addBuilder(local,geom.mat4([x+Math.cos(a)*3.11,0,z+Math.sin(a)*3.11],[0,yaw,0]));
 }
 // Sculpted exterior registers on diagonal piers, leaving observation slots empty.
 for(let i=0;i<8;i++){
  const a=Math.PI/8+i*Math.PI/4,yaw=Math.atan2(Math.cos(a),Math.sin(a)),p=[x+Math.cos(a)*6.32,17.8,z+Math.sin(a)*6.32],local=new geom.Builder();
  local.box(M.wet,1.85,1.72,.13,[0,0,.02],[0,0,0],.05);
  local.box(M.limestone,1.62,1.47,.12,[0,0,.12],[0,0,0],.045);
  solarMedallion(ctx,local,0,0,.21,.55,i%2===0?M.ochre:M.paint);
  drum.addBuilder(local,geom.mat4(p,[0,yaw,0]));
 }
 for(let q=0;q<4;q++){
  const a=Math.PI/4+q*Math.PI/2,yaw=Math.atan2(Math.cos(a),Math.sin(a)),local=new geom.Builder();
  for(let k=0;k<3;k++){
   const y=-1.2+k*1.12;
   local.box(M.limestone,2.02,.16,.20,[0,y+.48,.04],[0,0,0],.025);
   local.box(M.wet,1.96,.83,.15,[0,y,.02],[0,0,0],.035);
   glyphPanel(ctx,local,{x:0,y,z:.14,w:1.72,h:.66,seed:q*30+k});
  }
  drum.addBuilder(local,geom.mat4([x+Math.cos(a)*6.64,26.2,z+Math.sin(a)*6.64],[0,yaw,0]));
 }
 const o=new THREE.Group();o.name='West circular astronomical observatory';
 o.add(m.finish(),b.build({name:'Astronomical observatory foundation and stair'}),drum.build({name:'West astronomical drum'}));
 return o;
}
