// Original aquatic vegetation: broad floating leaves with radial veins, folded
// younger foliage and emergent sedges. All positions respect water boundaries.
import {blade,taperTube} from './botany.js';
export function aquaticPlants(ctx){
 const {THREE,M,geom,L}=ctx,o=new THREE.Group(),b=new geom.Builder(),r=ctx.rng('aquatic habitat'),leaves=[],sedges=[],rocks=[];
 function padGeo(){
  const P=[0,.022,0],UV=[.5,.5],ix=[],N=40,R=8;
  for(let j=1;j<=R;j++)for(let i=0;i<=N;i++){
   const t=j/R,a=.18+(Math.PI*2-.36)*i/N,rad=t*(.96+.055*Math.sin(a*5)+.04*Math.sin(a*9));
   const x=Math.sin(a)*rad,z=Math.cos(a)*rad,y=.028*t*t*Math.sin(a*7)+.015*Math.cos(a*3)*t;
   P.push(x,y,z);UV.push(x*.5+.5,z*.5+.5);
  }
  for(let i=0;i<N;i++)ix.push(0,1+i+1,1+i);
  for(let j=1;j<R;j++)for(let i=0;i<N;i++){const a=1+(j-1)*(N+1)+i,c=a+N+1;ix.push(a,a+1,c,c,a+1,c+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(ix);g.computeVertexNormals();return g;
 }
 const mat=ctx.mat.phys({color:0x56772b,roughness:.49,clearcoat:.18,side:THREE.DoubleSide},{
  vertexHead:'varying vec2 vPad;',vertexWorld:'vPad=uv;',
  fragHead:'varying vec2 vPad;float hPad;',
  fragColor:'vec2 d=vPad-.5;float a=atan(d.y,d.x),r=length(d);float veins=pow(max(0.,cos(a*13.+sin(r*11.)*.3)),20.);float fine=n_fbm3(vec3(vPad*42.,0.),3);hPad=.12*veins+.22*fine;diffuseColor.rgb*=.77+.34*veins+.25*fine;',
  fragNormal:'normal=n_bumpView(-vViewPosition,normal,hPad,.006);'
 });
 for(const p of L.pools){
  for(let k=0;k<(ctx.mobile?7:23);k++){
   const side=k%2?1:-1,cx=p.x+side*p.w*r.float(.25,.43),cz=p.z+r.float(-p.d*.29,p.d*.43);
   for(let j=0;j<r.int(5,14);j++){
    const x=cx+r.float(-2.3,2.3),z=cz+r.float(-2.0,2.0);
    if(Math.abs(x-p.x)>p.w*.45||Math.abs(z-p.z)>p.d*.45)continue;
    const s=r.float(.14,.46);leaves.push({m:geom.mat4([x,p.y+.035,z],[0,r.float(0,6.28),r.float(-.045,.045)],[s,s,s]),c:new THREE.Color().setHSL(r.float(.16,.29),r.float(.22,.50),r.float(.50,.80))});
   }
  }
  for(let i=0;i<70;i++){
   const side=i%2?1:-1,x=p.x+side*(p.w*.47+r.float(-.25,.45)),z=p.z+r.float(-p.d*.38,p.d*.43),h=r.float(.25,.95);
   for(let j=0;j<5;j++)sedges.push(geom.mat4([x+r.float(-.12,.12),p.y+.03,z+r.float(-.12,.12)],[-.2-j*.19,j*2.4,r.float(-.18,.18)],[h*.21,h,h]));
   const s=r.float(.16,.55);rocks.push(geom.mat4([x,p.y-.04,z],[r.float(-.4,.4),r.float(0,6.28),0],[s,.5*s,s]));
  }
 }
 const pad=geom.instanced(padGeo(),mat,leaves.map(v=>v.m),{castShadow:false});leaves.forEach((v,i)=>pad.setColorAt(i,v.c));pad.instanceColor.needsUpdate=true;
 const sedge=geom.instanced(blade(THREE,9,.33),M.leaf,sedges,{castShadow:false});o.add(pad,sedge,geom.instanced(new THREE.IcosahedronGeometry(1,2),M.wet,rocks,{castShadow:false}));return o;
}
