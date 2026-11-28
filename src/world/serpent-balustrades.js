// Monumental stone serpent balustrades, integrated into the actual stair.
import {STAIR,stairStep} from './processional-stair.js';
import {cutStone} from './architectural-ornament.js';
import {feather,stoneRibbon} from './carved-stone.js';
export function serpentHead(THREE){
 // Loft a broad, angular carved skull from explicit stone cross-sections.
 // The snout steps down from the brow; the jaw is a separate stone course.
 const rings=[[-1.22,.54,.03,.58],[-1.10,.70,.05,.70],[-.76,.96,.06,.82],[-.30,1.00,.07,.83],[.14,.94,.04,.78],[.47,.86,-.01,.64],[.76,.77,-.10,.47],[1.09,.73,-.18,.33],[1.40,.66,-.18,.30],[1.49,.57,-.18,.24]];
 const N=48,pos=[],col=[],idx=[];
 for(let k=0;k<rings.length;k++){
  const [z,w,c,h]=rings[k];
  for(let j=0;j<N;j++){
   const t=j/N*Math.PI*2,cs=Math.cos(t),sn=Math.sin(t);
   const x=w*Math.sign(cs)*Math.pow(Math.abs(cs),.40),y=c+h*Math.sign(sn)*Math.pow(Math.abs(sn),.40);
   const wear=.003*Math.sin(x*29+y*17)*Math.sin(z*19+y*23);
   pos.push(x+cs*wear,y+sn*wear,z+wear*.3);
   const tone=.94+.055*Math.sin(k*1.76+j*.16);
   col.push(tone,tone*.99,tone*.97);
  }
 }
 for(let k=0;k<rings.length-1;k++)for(let j=0;j<N;j++){
  const a=k*N+j,b=k*N+(j+1)%N,c=(k+1)*N+j,d=(k+1)*N+(j+1)%N;
  idx.push(a,b,c,b,d,c);
 }
 for(const k of [0,rings.length-1]){
  const [z,w,c,h]=rings[k],v=pos.length/3;pos.push(0,c,z);col.push(.96,.95,.93);
  for(let j=0;j<N;j++){const a=k*N+j,b=k*N+(j+1)%N;k===0?idx.push(v,b,a):idx.push(v,a,b);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function serpentBalustrades(ctx){
 const {THREE,geom,M,L}=ctx,z=L.sanctuary.z,b=new geom.Builder(),head=serpentHead(THREE);
 const angle=Math.atan2(STAIR.rise,STAIR.run),bodyX=6.69;
 const B=(mat,w,h,d,x,y,zz,rot=[0,0,0],bev=.035)=>b.box(mat,w,h,d,[x,y,zz],rot,bev);
 for(const s of [-1,1]){
  // The carved terminus is part of the balustrade, on an actual plinth.
  const x=s*7.65,zz=z+39.8;
  for(let k=0;k<3;k++)B(k===1?M.darkFrieze:M.ashlar,2.72-k*.28,.24,3.0-k*.36,x,.14+k*.24,zz);
  b.add(head,M.sculptureFace,geom.mat4([x,1.78,zz+.16],[0,0,0],[1.09,.94,1.19]));
  B(M.ashlar,1.53,.37,.58,x,1.67,zz+1.30,[0,0,0],.095);
  B(M.darkFrieze,1.64,.16,.36,x,1.39,zz+1.79,[0,0,0],.04);
  for(const q of [-1,1]){B(M.darkFrieze,.22,.115,.075,x+q*.38,1.76,zz+1.97,[0,0,q*.18],.024); B(M.ashlar,.32,.10,.13,x+q*.38,1.88,zz+1.95,[0,0,q*.18],.025);}
  B(M.ashlar,1.83,.29,.77,x,1.15,zz+1.55,[0,0,0],.075);
  for(const sign of [-1,1]){
   b.add(new THREE.TorusGeometry(.29,.073,14,48),M.ashlar,geom.mat4([x+sign*.87,2.27,zz+1.00],[0,sign*.64,0],[1,.82,1]));
   b.add(new THREE.SphereGeometry(.24,32,20),M.darkFrieze,geom.mat4([x+sign*.895,2.27,zz+1.04],[0,sign*.64,0],[1,.76,.42]));
   b.add(new THREE.SphereGeometry(.125,24,16),M.ochre,geom.mat4([x+sign*.94,2.27,zz+1.14],[0,sign*.64,0],[1,.90,.38]));
   B(M.ashlar,.60,.20,.34,x+sign*.82,2.59,zz+1.02,[0,0,sign*.18],.065);
   for(let j=0;j<3;j++){
    const tx=x+sign*(.20+j*.22);
    cutStone(ctx,b,[[-.09,.10],[.09,.10],[.05,-.16],[-.05,-.16]],tx,1.40,zz+1.91,.15,M.limestone,.02);
   }
   for(let k=0;k<5;k++){
    const a=(k-2)*.28;
    feather(ctx,b,x+sign*(.79+.075*k),2.36-.12*k,zz+.32-.12*k,.76+.04*k,sign*(-.72+a*.35),k%3===0?M.paint:M.ashlar);
   }
  }
  // Interlocked stone scutes follow the exact stair pitch, in repeated
  // tapered sections seated on the existing rail cap.
  for(let i=1;i<STAIR.n-2;i++){
   const {y,z:sz}=stairStep(i,z),t=i/STAIR.n,scale=1-.20*t,h=.23*scale;
   B(M.ashlar,1.32*scale,h,.64,s*bodyX,y+.65+h/2,sz,[angle,0,0],.05);
   const sh=new THREE.Shape();sh.moveTo(-.54,-.30);sh.lineTo(.54,-.30);sh.lineTo(.43,.12);sh.lineTo(0,.34);sh.lineTo(-.43,.12);sh.closePath(); const g=new THREE.ExtrudeGeometry(sh,{depth:.13,bevelEnabled:true,bevelSize:.055,bevelThickness:.032,bevelSegments:2,curveSegments:1}); g.rotateX(-Math.PI/2);
   b.add(g,i%7===0?M.ochre:M.ashlar,geom.mat4([s*bodyX,y+.66+h,sz],[angle,0,0],[scale,scale,scale]));
   if(i%3===0){
    const local=new geom.Builder();
    const sh=[[-.22,0],[0,.16],[.22,0],[0,-.17]];
    cutStone(ctx,local,sh,0,0,0,.065,M.ochre,.012);
    b.addBuilder(local,geom.mat4([s*(bodyX+.68*scale),y+.77,sz],[0,s*Math.PI/2,0]));
   }
  }
 }
 return b.build({name:'Sculpted serpent stair balustrades'});
}
