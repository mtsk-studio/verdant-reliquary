// Sculpted face details follow the face's parametric surface rather than floating
// in front of it. A stylized stone guardian, not a reproduction of a historic statue.
import {taperTube} from './botany.js';
export function facialDetail(ctx,b,x,z){
 const {THREE,M,geom}=ctx,Y=5.92;
 const g=(a,c,cx,cy,wx,wy)=>Math.exp(-(((a-cx)/wx)**2+((c-cy)/wy)**2));
 function surface(a,c){
  const uy=c/1.18,ux=Math.sign(a)*Math.pow(Math.abs(a)/(1.09*(.94+.06*uy)),1/.78),uz=Math.sqrt(Math.max(.001,1-ux*ux-uy*uy));
  let relief=0;
  for(const s of [-1,1]){
   relief+=.26*g(a,c,s*.47,.32,.39,.115)-.24*g(a,c,s*.46,.14,.29,.13)+.24*g(a,c,s*.46,.10,.22,.075)+.15*g(a,c,s*.59,-.19,.30,.24)+.06*g(a,c,s*.23,-.26,.16,.18);
  }
  relief+=.39*g(a,c,0,.10,.17,.40)+.48*g(a,c,0,-.18,.23,.16)-.058*g(a,c,.13,-.28,.052,.055)-.058*g(a,c,-.13,-.28,.052,.055)+.105*g(a,c,0,-.43,.37,.085)-.115*g(a,c,0,-.52,.38,.036)+.09*g(a,c,0,-.59,.33,.068)+.12*g(a,c,0,-.78,.37,.17);
  return Math.pow(uz,.83)*.91+relief*Math.min(1,uz*3);
 }
 function sweep(points,radii,mat){const p=points.map(([a,c,d=0])=>[x+a,Y+c,z+surface(a,c)+d]);b.add(taperTube(THREE,p,radii,24,10),mat);}
 function inset(cx,cy,w,h,mat,offset=.02){
  const P=[x+cx,Y+cy,z+surface(cx,cy)+offset+.014],uv=[.5,.5],idx=[],N=48;
  for(let i=0;i<=N;i++){const t=i/N*Math.PI*2,a=cx+w*Math.cos(t),c=cy+h*Math.sin(t)*Math.abs(Math.sin(t))*.90;P.push(x+a,Y+c,z+surface(a,c)+offset);uv.push(.5+.5*Math.cos(t),.5+.5*Math.sin(t));}
  for(let i=0;i<N;i++)idx.push(0,i+1,i+2);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();b.add(geo,mat);
 }
 for(const side of [-1,1]){
  const cx=side*.46,cy=.13;
  inset(cx,cy,.24,.082,M.wet,.020);inset(cx,cy-.005,.165,.045,M.basalt,.035);
  const top=[],bottom=[],brow=[];
  for(let i=0;i<=12;i++){const t=i/12,a=cx-.255+t*.51;top.push([a,cy+.081*Math.sin(t*Math.PI),.022]);bottom.push([a,cy-.068*Math.sin(t*Math.PI),.015]);brow.push([a,cy+.18+.042*Math.sin(t*Math.PI),.013]);}
  sweep(top,[.018,.035,.018],M.limestone);sweep(bottom,[.012,.021,.012],M.limestone);sweep(brow,[.035,.055,.032],M.limestone);
 }
 const mouth=[],lip=[];
 for(let i=0;i<=14;i++){const t=i/14,a=-.34+.68*t;mouth.push([a,-.52+.025*Math.cos(t*Math.PI*2),.009]);lip.push([a,-.58+.025*Math.sin(t*Math.PI),.006]);}
 sweep(mouth,[.012,.026,.012],M.basalt);sweep(lip,[.015,.037,.015],M.limestone);
 for(const s of [-1,1]){
  const cx=s*.15;inset(cx,-.27,.053,.031,M.basalt,.013);
  const nose=[];for(let i=0;i<=8;i++){const t=i/8;nose.push([s*(.07+.13*t),-.21-.067*Math.sin(t*Math.PI),.01]);}sweep(nose,[.019,.038,.016],M.limestone);
 }
}
