// Hydraulic model of the two existing stone weirs. Metres, seconds, +Z downstream.
export const CASCADE_CENTER=-43;
export const CASCADE_STREAMS=Object.freeze([
 {offset:-9.25,width:5.35,phase:1.1,speed:1.18},
 {offset:-4.0,width:2.6,phase:3.5,speed:.96},
 {offset:-.85,width:3.65,phase:.4,speed:1.12},
 {offset:4.65,width:5.6,phase:2.2,speed:1.26},
 {offset:10.25,width:2.65,phase:4.1,speed:.90}
].map(Object.freeze));
export const CASCADE_TRICKLES=Object.freeze([
 {offset:-12.45,width:.25,phase:2.8,speed:.84},
 {offset:-6.08,width:.42,phase:4.2,speed:1.04},
 {offset:1.43,width:.32,phase:1.8,speed:.92},
 {offset:8.27,width:.46,phase:5.5,speed:1.16}
].map(Object.freeze));
export const CASCADE_STAGES=Object.freeze([
 {sourceZ:-5.95,lipZ:-2.68,top:8.91,bottom:3.56,velocity:1.48,apron:1.20},
 {sourceZ:-.05,lipZ:5.22,top:3.56,bottom:-.38,velocity:1.32,apron:1.14}
].map(Object.freeze));
const G=9.81;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
export function flightDuration(stage){return Math.sqrt(2*(stage.top-stage.bottom)/G);}
export function impactZ(stage){return stage.lipZ+stage.velocity*flightDuration(stage);}
export function travelDuration(stage){return (stage.lipZ-stage.sourceZ)/stage.velocity+flightDuration(stage)+stage.apron/(stage.velocity*1.4);}
export function flowSample(stage,t,stream){
 const approach=(stage.lipZ-stage.sourceZ)/stage.velocity,flight=flightDuration(stage);
 const travel=travelDuration(stage),age=clamp(t)*travel;
 let z,y,fall=0,speed=stage.velocity;
 if(age<=approach){z=stage.sourceZ+age*stage.velocity;y=stage.top+.012*Math.sin(age*2.2)*ease((approach-age)/.25);}
 else if(age<approach+flight){
  const a=age-approach;z=stage.lipZ+stage.velocity*a;y=stage.top-.5*G*a*a;speed=Math.hypot(stage.velocity,G*a);fall=ease(a/.20);
 }else{
  const a=age-approach-flight;z=impactZ(stage)+a*stage.velocity*1.4;y=stage.bottom+.07*Math.exp(-a*4)*Math.sin(a*14);fall=1-ease(a/.22);speed=stage.velocity*1.4;
 }
 const s=clamp((age-approach)/flight);
 // Broad sheets narrow and stretch under gravity, then fan out in their impact apron.
 const lower=stage===CASCADE_STAGES[1];
 const phase=stream.phase+(lower?1.9:0);
 const swell=Math.sin(age*3.2*stream.speed+phase)*.055+Math.sin(age*8.3+phase*2.1)*.045*fall;
 const width=stream.width*(lower?.88+.14*Math.sin(phase):1)*(1-.19*fall*ease(s)+.18*ease((age-approach-flight)/.45))*(1+swell);
 const thickness=(.061+.092*fall)*(1+.22*Math.sin(age*4+phase))*Math.min(1,.35+.4*stream.width);
 const x=CASCADE_CENTER+stream.offset+(lower?.16*Math.cos(phase):0)+(.13*Math.sin(age*2.4+phase)+.07*Math.sin(age*6.1+phase))*ease(s);
 return {x,y,z,width,thickness,age,fall,speed};
}
export function impactParticle(seed,t,stage){
 const period=seed.period,age=((t+seed.phase)%period+period)%period;
 const life=seed.life;
 if(age>=life)return {x:seed.x,y:stage.bottom,z:impactZ(stage),alpha:0};
 const u=age/life;
 const z=impactZ(stage)+seed.vz*age;
 const y=Math.max(stage.bottom,stage.bottom+.025+seed.vy*age-.5*G*age*age);
 return {x:seed.x+seed.vx*age,y,z,alpha:ease(u/.10)*(1-ease((u-.65)/.35))};
}
