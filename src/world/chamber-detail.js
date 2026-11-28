// A legible ceremonial interior behind the instrument: corbelled alcove, carved
// back wall, stone plinth, side niches, pavement and warm reflected light.
import {glyphPanel,solarMedallion} from './stonecraft.js';
export function chamberDetail(ctx){
 const {THREE,M,geom}=ctx,b=new geom.Builder(),o=new THREE.Group(),r=ctx.rng('reliquary/chamber/v16');
 const box=(m,w,h,d,x,y,z,rot=[0,0,0],bevel=.045)=>b.box(m,w,h,d,[x,y,z],rot,bevel);
 // A shallow, dark recessed dais sits 3.5m behind the astronomical instrument.
 const back=-31.6;
 for(let k=0;k<5;k++){
  const w=8.4-k*.84,h=.36;
  box(k%2?M.limestone:M.basalt,w,h,.78,0,4.76-k*.38,back,[0,0,0],.07);
  for(const s of [-1,1]){
    box(M.basalt,.44,3.65-k*.41,.71,s*(w/2-.17),2.18-k*.08,back,[0,0,0],.055);
  }
 }
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   const x=s*(2.65+j*.84),y=2.6,z=back-.16;
   glyphPanel(ctx,b,{x,y,z,w:.76,h:1.62,seed:s*10+j+902});
   box(M.wet,.86,.32,.76,x,.46,z,[0,0,0],.05);
  }
  // Corbelled wall recesses at the chamber sides, visible in the final pullback.
  for(let i=0;i<3;i++){
   const z=-22-i*5.1,x=s*8.45;
   box(M.limestone,.30,.30,3.2,x,3.72,z,[0,0,0],.05);
   box(M.basalt,.43,2.7,.41,x,2.0,z-1.4,[0,0,0],.07);
   box(M.basalt,.43,2.7,.41,x,2.0,z+1.4,[0,0,0],.07);
  }
 }
 for(let i=0;i<17;i++)for(let j=0;j<23;j++){
  const x=(i-8)*.91,z=-16.2-j*.97;
  if(Math.abs(x)<2.9&&z<-25&&z>-30)continue;
  const m=(i===2||i===14||j%7===0)?M.paint:(i+j)%6===0?M.limestone:M.wet;
  box(m,.89,.07,.95,x,.20+r.float(-.014,.014),z,[0,r.float(-.018,.018),0],.018);
 }
 for(const s of [-1,1]){
  const x=s*2.7;
  box(M.basalt,.67,.28,.67,x,.53,-27.2);
  const vessel=geom.lathe([[.12,0],[.23,.07],[.28,.18],[.19,.41],[.14,.49],[.24,.50],[.23,.54],[.12,.51],[.09,.41],[.18,.18],[.1,.07]],36);
  b.add(vessel,M.copper,geom.mat4([x,.68,-27.2]));
 }
 // Backlight reflects off the limestone alcove; light positions are not in shot path.
 const rear=new THREE.SpotLight(0xd4ddc3,185,22,.57,.92,2);rear.position.set(0,3.4,-24.5);rear.target.position.set(0,2.0,-32.0);o.add(rear,rear.target);
 const rim=new THREE.PointLight(0xe7b785,17,7,2);rim.position.set(-2.6,3.1,-29.0);o.add(rim);
 const side=new THREE.PointLight(0xc2d0c4,17,8,2);side.position.set(3.5,3.0,-30.0);o.add(side);
 o.add(b.build({name:'Corbelled reliquary alcove and mosaic pavement'}));return o;
}
