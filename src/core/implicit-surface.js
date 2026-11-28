// Surface-net extraction, Newton projection and normal-ray cavity estimate.
// Method adapted from Leon Lin's MIT Golden Temple interior-sdf.js; original
// generic scalar-field implementation. See CREDITS.md. Negative is inside.
export function implicitSurface(THREE,field,min,max,h,{aoDist=.11}={}){
 if(!(h>0&&Number.isFinite(h)))throw new RangeError('cell size');
 const dims=max.map((v,i)=>Math.ceil((v-min[i])/h)+1),[nx,ny,nz]=dims,S=nx*ny,N=S*nz;
 if(N>4e6)throw new RangeError('implicit grid budget');
 const V=new Float32Array(N),C=new Int32Array(N).fill(-1),pos=[],normal=[],color=[],indices=[];
 for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
  const v=field(min[0]+x*h,min[1]+y*h,min[2]+z*h);
  if(!Number.isFinite(v))throw Error('nonfinite field');
  if((x===0||y===0||z===0||x===nx-1||y===ny-1||z===nz-1)&&v<=0)throw Error('field intersects extraction boundary');
  V[x+y*nx+z*S]=v;
 }
 const offsets=[0,1,nx,nx+1,S,S+1,S+nx,S+nx+1],edges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 const val=new Float32Array(8);
 const grad=(x,y,z,e)=>[(field(x+e,y,z)-field(x-e,y,z))/(2*e),(field(x,y+e,z)-field(x,y-e,z))/(2*e),(field(x,y,z+e)-field(x,y,z-e))/(2*e)];
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
  const i=x+y*nx+z*S;let mask=0;
  for(let k=0;k<8;k++){val[k]=V[i+offsets[k]];if(val[k]<0)mask|=1<<k;}
  if(!mask||mask===255)continue;
  const q=[0,0,0];let count=0;
  for(const [a,b] of edges){if((val[a]<0)===(val[b]<0))continue;const t=val[a]/(val[a]-val[b]);for(let k=0;k<3;k++)q[k]+=((a>>k)&1)*(1-t)+((b>>k)&1)*t;count++;}
  const p=q.map((v,k)=>min[k]+([x,y,z][k]+v/count)*h);
  const start=p.slice(),g=grad(...p,h*.28),d=field(...p),g2=g.reduce((s,v)=>s+v*v,0);
  if(g2>1e-10){const step=Math.min(h,Math.abs(d)/Math.sqrt(g2))*Math.sign(d);for(let k=0;k<3;k++)p[k]-=step*g[k]/Math.sqrt(g2);}
  const n=grad(...p,h*.24),len=Math.hypot(...n)||1;for(let k=0;k<3;k++)n[k]/=len;
  let occ=0,w=1;for(let k=1;k<=5;k++){const t=aoDist*k/5;occ+=Math.max(0,t-field(p[0]+n[0]*t,p[1]+n[1]*t,p[2]+n[2]*t))*w;w*=.6;}
  const a=Math.max(.52,1-occ/aoDist*.45);
  C[i]=pos.length/3;pos.push(...p);normal.push(...n);color.push(a,a,a);
 }
 function tri(a,b,c){
  const A=a*3,B=b*3,D=c*3,ux=pos[B]-pos[A],uy=pos[B+1]-pos[A+1],uz=pos[B+2]-pos[A+2],vx=pos[D]-pos[A],vy=pos[D+1]-pos[A+1],vz=pos[D+2]-pos[A+2];
  const dot=(uy*vz-uz*vy)*(normal[A]+normal[B]+normal[D])+(uz*vx-ux*vz)*(normal[A+1]+normal[B+1]+normal[D+1])+(ux*vy-uy*vx)*(normal[A+2]+normal[B+2]+normal[D+2]);
  indices.push(a,...(dot<0?[c,b]:[b,c]));
 }
 function quad(a,b,c,d){if(Math.min(a,b,c,d)<0)return;tri(a,b,c);tri(a,c,d);}
 for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
  const i=x+y*nx+z*S,s=V[i]<0;
  if(s!==(V[i+1]<0))quad(C[i-nx-S],C[i-S],C[i],C[i-nx]);
  if(s!==(V[i+nx]<0))quad(C[i-1-S],C[i-1],C[i],C[i-S]);
  if(s!==(V[i+S]<0))quad(C[i-1-nx],C[i-nx],C[i],C[i-1]);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(indices);g.computeBoundingBox();g.computeBoundingSphere();return g;
}
