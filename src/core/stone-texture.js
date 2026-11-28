// Deterministic seamless material microstructure, not a photographic asset.
// Linear channels: relief, cavity, mineral variation, fracture. Periodic
// lattice noise and wrapped cellular distances guarantee seamless repeat.
import * as THREE from 'three';
const mix=(a,b,t)=>a+(b-a)*t, clamp=(a)=>Math.max(0,Math.min(1,a));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
function hash(x,y,s){let h=Math.imul(x+0x1555,0x9e3779b1)^Math.imul(y+0x27d4,0x85ebca77)^s;h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return ((h^(h>>>16))>>>0)/4294967296;}
const wrap=(i,n)=>((i%n)+n)%n;
function noise(x,y,n,seed){x*=n;y*=n;const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(wrap(i,n),wrap(j,n),seed),hash(wrap(i+1,n),wrap(j,n),seed),a),mix(hash(wrap(i,n),wrap(j+1,n),seed),hash(wrap(i+1,n),wrap(j+1,n),seed),a),b);}
function cell(x,y,n,seed){x*=n;y*=n;const i=Math.floor(x),j=Math.floor(y);let d1=8,d2=8,id=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const ix=i+a,iy=j+b,hx=wrap(ix,n),hy=wrap(iy,n),dx=ix+.13+.74*hash(hx,hy,seed)-x,dy=iy+.13+.74*hash(hx,hy,seed+23)-y,d=dx*dx+dy*dy;if(d<d1){d2=d1;d1=d;id=hash(hx,hy,seed+71);}else if(d<d2)d2=d;}return [Math.sqrt(d1),Math.sqrt(d2),id];}
export function stoneSample(x,y,seed=1931){
 // Distorted mineral grains with variable size, angular boundaries and
 // sparse, nonuniform solution pits. The finest details are mip-filtered.
 const warpX=(noise(x,y,9,seed)-.5)*.023,warpY=(noise(x,y,11,seed+18)-.5)*.023;
 const u=x+warpX,v=y+warpY;
 const a=noise(u,v,8,seed+2),b=noise(u,v,25,seed+3),c=noise(u,v,79,seed+4),d=noise(x,y,193,seed+5);
 const [near,next,id]=cell(u,v,54,seed+6);
 const [pore,,pid]=cell(x+(c-.5)*.002,y+(b-.5)*.002,116,seed+7);
 const poreMask=(1-smooth(.095,.29,pore))*(.35+.65*smooth(.22,.75,pid));
 const larger=(1-smooth(.085,.28,near))*smooth(.70,.95,id)*(.35+.65*b);
 const grainEdge=(1-smooth(.015,.11,next-near))*(.3+.7*smooth(.28,.76,c));
 const [f1,f2]=cell(x+warpX*1.6,y+warpY*1.6,5,seed+8);
 const fissure=(1-smooth(.003,.027,f2-f1))*smooth(.55,.75,noise(x,y,13,seed+9));
 const cavity=clamp(poreMask*.76+larger*.80+grainEdge*.12+fissure*.73);
 const height=clamp(.50+(a-.5)*.19+(b-.5)*.30+(c-.5)*.19+(d-.5)*.095+(id-.5)*.07-poreMask*.34-larger*.22-grainEdge*.08-fissure*.27);
 const mineral=clamp(.50+(a-.5)*.35+(b-.5)*.33+(id-.5)*.23+(c-.5)*.21);
 return [height,cavity,mineral,fissure];
}
export function buildStoneTile(size=512,seed=1931){
 if(!Number.isInteger(size)||size<16||size>2048||(size&(size-1)))throw new RangeError('power-of-two stone tile size');
 const bytes=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const c=stoneSample((x+.5)/size,(y+.5)/size,seed);for(let j=0;j<4;j++)bytes[(y*size+x)*4+j]=Math.round(clamp(c[j])*255);}
 return bytes;
}
let shared;
export function stoneTile(){
 if(shared)return shared;
 const size=typeof window==="undefined"?64:1024,texture=new THREE.DataTexture(buildStoneTile(size),size,size,THREE.RGBAFormat,THREE.UnsignedByteType);
 texture.name='Procedural porous stone / height cavity mineral fissure';texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
 texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.colorSpace=THREE.NoColorSpace;texture.anisotropy=8;texture.needsUpdate=true;
 return shared={value:texture};
}
