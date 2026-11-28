// Timed, shape-preserving cubic Hermite tracks. Continuous first derivatives
// across keys, zero endpoint velocity, and no component overshoot.
export function scalarTrack(times,values,carry={}){
 if(times.length!==values.length||times.length<2||times.some((t,i)=>!Number.isFinite(t)||(i&&t<=times[i-1]))||values.some(v=>!Number.isFinite(v)))throw new Error('Invalid cinematic track');
 const n=times.length,h=[],d=[],m=Array(n).fill(0);
 for(let i=0;i<n-1;i++){h.push(times[i+1]-times[i]);d.push((values[i+1]-values[i])/h[i]);}
 m[0]=d[0]*Math.max(0,Math.min(1,carry.start||0));m[n-1]=d[n-2]*Math.max(0,Math.min(1,carry.end||0));
 for(let i=1;i<n-1;i++)if(d[i-1]*d[i]>0){
  const w1=2*h[i]+h[i-1],w2=h[i]+2*h[i-1];
  m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i]);
 }
 return t=>{
  if(t<=times[0])return values[0];if(t>=times[n-1])return values[n-1];
  let i=0;while(t>times[i+1])i++;
  const u=(t-times[i])/h[i],u2=u*u,u3=u2*u;
  return (2*u3-3*u2+1)*values[i]+(u3-2*u2+u)*h[i]*m[i]+(-2*u3+3*u2)*values[i+1]+(u3-u2)*h[i]*m[i+1];
 };
}
export function compileShot(THREE,keys,{angular=false,carry={}}={}){
 const times=keys.map(k=>k.t),vec=prop=>[0,1,2].map(i=>scalarTrack(times,keys.map(k=>k[prop][i]),carry));
 const p=vec('pos'),q=vec('look'),lens=scalarTrack(times,keys.map(k=>Math.log(k.focal))),stop=scalarTrack(times,keys.map(k=>Math.log(k.fstop)));
 // Ratio to aim distance permits separate focus without breaking the subject tracking.
 const focus=scalarTrack(times,keys.map(k=>Math.log((k.focus??Math.hypot(...k.pos.map((x,i)=>x-k.look[i])))/Math.hypot(...k.pos.map((x,i)=>x-k.look[i])))));
 // For large macro-to-wide rotations, track unwrapped yaw/pitch rather than
 // Cartesian targets whose distance can jump by two orders of magnitude.
 let direction=null;
 if(angular){
  const yaw=[],pitch=[],distance=[];
  for(const k of keys){const v=new THREE.Vector3(...k.look).sub(new THREE.Vector3(...k.pos)),d=v.length();let a=Math.atan2(v.x,v.z);if(yaw.length){while(a-yaw.at(-1)>Math.PI)a-=2*Math.PI;while(a-yaw.at(-1)<-Math.PI)a+=2*Math.PI;}yaw.push(a);pitch.push(Math.asin(v.y/d));distance.push(Math.log(d));}
  const a=scalarTrack(times,yaw,carry),b=scalarTrack(times,pitch,carry),d=scalarTrack(times,distance,carry);
  direction=t=>{const y=a(t),e=b(t),r=Math.exp(d(t));return new THREE.Vector3(Math.sin(y)*Math.cos(e),Math.sin(e),Math.cos(y)*Math.cos(e)).multiplyScalar(r);};
 }
 return t=>{
  const pos=new THREE.Vector3(...p.map(f=>f(t))),look=direction?pos.clone().add(direction(t)):new THREE.Vector3(...q.map(f=>f(t)));
  return {pos,look,focal:Math.exp(lens(t)),fstop:Math.exp(stop(t)),focusDist:pos.distanceTo(look)*Math.exp(focus(t))};
 };
}
