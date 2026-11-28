import {heightAt} from '../layout.js';
// Stratified karst outcrops rising through the far rainforest; original eroded indexed meshes.
export function escarpments(ctx){
 const {THREE,M,geom}=ctx,r=ctx.rng('karst escarpments'),b=new geom.Builder();
 function outcrop(cx,cz,w,d,h){
  const S=ctx.mobile?14:32,H=ctx.mobile?9:23,P=[],UV=[],ix=[];
  const base=heightAt(cx,cz)-6;
  for(let j=0;j<=H;j++){
   const t=j/H,profile=(1-t*.55)*Math.pow(Math.max(.02,1-t*t),.34);
   for(let k=0;k<=S;k++){
    const a=k/S*2*Math.PI,warp=1+.11*Math.sin(a*5+t*3)+.06*Math.sin(a*11+t*15);
    const ledge=.97+.035*Math.sin(t*52+Math.sin(a*3)*.7);
    const x=cx+Math.cos(a)*w*profile*warp*ledge+Math.sin(t*2.4)*w*.1;
    const z=cz+Math.sin(a)*d*profile*warp*ledge;
    const y=base+h*t+(Math.sin(a*3+t*11)*.9+Math.cos(a*8)*.35)*Math.sin(t*Math.PI);
    P.push(x,y,z);UV.push(k/S,t);
   }
  }
  for(let j=0;j<H;j++)for(let k=0;k<S;k++){const a=j*(S+1)+k,c=a+S+1;ix.push(a,c,a+1,c,c+1,a+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(ix);g.computeVertexNormals();b.add(g,M.cliff);
 }
 for(const [x,z,w,d,h] of [[-266,-310,64,57,35],[-197,-380,69,76,47],[-112,-430,74,70,33],[0,-459,80,67,54],[112,-417,55,63,23],[194,-359,76,68,41],[298,-285,55,49,27],[-372,-195,45,47,82]]){
  outcrop(x,z,w,d,h);
  for(let i=0;i<4;i++){const a=r.float(0,6.28),q=r.float(.4,.83);outcrop(x+Math.cos(a)*w*q,z+Math.sin(a)*d*q,w*r.float(.2,.43),d*r.float(.22,.46),h*r.float(.30,.64));}
 }
 return b.build({name:'Eroded limestone karst escarpments'});
}
