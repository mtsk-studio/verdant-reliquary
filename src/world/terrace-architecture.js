import {upperMosaic,cornerGlyph} from './upper-mosaic.js';
import {celestialReliefBand} from './carved-stone.js';
import {mosaicFrieze,stoneFret,cutStone} from './architectural-ornament.js';
// Coherent original terrace architecture. Lower load-bearing battered ashlar,
// distinct upper recessed registers, limited surviving lime pigments. Geometry
// replaces the old overlapping decorative layers rather than covering them.
import {Masonry} from './masonry.js';
import {solarMedallion} from './stonecraft.js';
export function terraceProfile(level){
 if(!Number.isInteger(level)||level<0||level>4)throw new RangeError('terrace level');
 return {w:60-level*9,d:49-level*7,y:5.8+level*3.4,batter:[1.18,.94,.75,.62,.49][level],register:level===2||level===4};
}
export function ashlarWedge(THREE,w,h,d,inset){
 const sh=new THREE.Shape();sh.moveTo(-d,0);sh.lineTo(0,0);sh.lineTo(-inset,h);sh.lineTo(-d,h);sh.closePath();
 const g=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:true,bevelThickness:.012,bevelSize:.014,bevelSegments:1,curveSegments:1});
 g.rotateY(-Math.PI/2);g.translate(w/2,0,0);return g;
}
export function weatheredBlock(THREE,w,h,d,inset,r){
 // Gaps are larger than the combined bevel extents, so seams remain open.
 const g=ashlarWedge(THREE,w-.056,h-.049,d,inset);
 const p=g.attributes.position,c=new Float32Array(p.count*3),tone=r.float(.78,1.08),warm=r.float(-.045,.055);
 const damage=r.chance(.19)?r.float(.014,.073):.006;
 const phase=r.float(0,6.28);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const edge=Math.min(1,Math.max(0,Math.min((w*.5-Math.abs(x))/.10,y/.075,(h-y)/.075)));
  const chip=damage*Math.pow(1-edge,1.7)*(.4+.6*Math.pow(.5+.5*Math.sin(x*27.+y*41.+z*22.+phase),2.4));
  p.setXYZ(i,x*(1-chip*.65),y+chip*(h*.5-y),z-chip*.66);
  const shade=tone*(.81+.19*edge+chip*.36);
  c.set([shade*(1+warm),shade,shade*(1-warm*.65)],i*3);
 }
 g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();g.userData.stoneBox=true;return g;
}
function veneer(ctx,b,w,h,x,y,z,r){
 const {THREE,M,geom}=ctx,rows=Math.ceil(h/.55),ch=h/rows,cols=Math.ceil(w/1.30),cw=w/cols;
 for(let j=0;j<rows;j++){
  const shift=j%2?cw*.44:0;
  for(let i=-1;i<cols;i++){
   const a=Math.max(-w/2,-w/2+i*cw+shift),q=Math.min(w/2,-w/2+(i+1)*cw+shift);
   if(q-a<.10)continue;
   const g=weatheredBlock(THREE,q-a,ch,.34,0,r);
   b.add(g,M.ashlarBlock,geom.mat4([x+(a+q)/2,y-h/2+j*ch+.021,z]));
  }
 }
}
function mosaic(ctx,b,cx,cy,z,w,h,variant){
 const {THREE,M,geom}=ctx;
 const box=(m,W,H,D,x,y,zz,rot=[0,0,0])=>b.box(m,W,H,D,[x,y,zz],rot,.025);
 box(M.darkFrieze,w,h,.23,cx,cy,z);
 box(M.redPlaster,w-.16,h-.16,.11,cx,cy,z+.145);
 // Each register has a single readable glyph with a continuous recessed ground.
 if(variant%3===0){
  for(const s of [-1,1])for(let j=0;j<4;j++){
   const L=h*.35*(1-j*.17),x=cx+s*(w*.30-j*.10),y=cy+(j-1.5)*h*.19;
   box(M.ashlar,L,.085,.19,x,y,z+.26);
   box(M.ashlar,.08,L*.56,.19,x+s*L*.42,y+L*.20,z+.26);
  }
  solarMedallion(ctx,b,cx,cy,z+.22,h*.29,M.limestone);
 }else if(variant%3===1){
  const N=Math.max(2,Math.floor(w/(h*.55)));
  for(let j=0;j<N;j++){
   const x=cx+(j+.5-N/2)*w/N,ss=Math.min(h*.44,w/N*.71);
   box(M.ashlar,ss,ss,.18,x,cy,z+.25,[0,0,Math.PI/4]);
   box(M.paint,ss*.57,ss*.57,.12,x,cy,z+.37,[0,0,Math.PI/4]);
   box(M.darkFrieze,ss*.21,ss*.21,.09,x,cy,z+.44,[0,0,Math.PI/4]);
  }
 }else{
  for(const s of [-1,1]){
   const x=cx+s*w*.22;
   box(M.ashlar,h*.49,h*.49,.19,x,cy,z+.25,[0,0,Math.PI/4]);
   box(M.redPlaster,h*.24,h*.24,.13,x,cy,z+.36,[0,0,Math.PI/4]);
  }
  box(M.paint,.105,h*.78,.20,cx,cy,z+.26);
 }
}
export function batteredTerraces(ctx){
 const {THREE,M,geom,L}=ctx,m=new Masonry(ctx,'Terrace structural cores'),shell=new geom.Builder(),detail=new geom.Builder(),r=ctx.rng('coherent terrace v1'),z=L.sanctuary.z;
 for(let k=0;k<5;k++){
  const {w,d,y,batter,register}=terraceProfile(k),lowH=register?1.89:2.42,depth=1.46;
  m.stone(M.basalt,0,y+1.53,z,w-1.02,3.06,d-1.02,0,0);
  for(let side=0;side<4;side++){
   const yaw=side*Math.PI/2,sideWall=side%2===1,face=(sideWall?w:d)/2+.83;
   const len=(sideWall?d:w)+1.64-(sideWall?depth*1.65:0);
   const local=new geom.Builder(),rows=register?4:5;
   for(let row=0;row<rows;row++){
    const a=row/rows,b=(row+1)/rows,h=lowH/rows;
    const line=face-batter*a;
    const width=len-2*batter*a,cell=width/Math.ceil(width/(1.55+.08*k)),shift=row%2?cell*.46:0;
    for(let j=-1;j<Math.ceil(width/cell);j++){
     const l=Math.max(-width/2,-width/2+j*cell+shift),rr=Math.min(width/2,-width/2+(j+1)*cell+shift);
     if(rr-l<.10)continue;
     const g=weatheredBlock(THREE,rr-l,h,depth,batter/rows,r); local.add(g,M.ashlarBlock,geom.mat4([(l+rr)/2,a*lowH+.021,line]));
    }
   }
   const front=face-batter,topLen=len-2*batter;
   local.box(M.darkFrieze,topLen,.16,.82,[0,lowH+.02,front-.17],[0,0,0],.025);
   // Omit decorative register across the main processional stair.
   const ranges=side===0?[[-topLen/2,-7.65],[7.65,topLen/2]]:[[-topLen/2,topLen/2]];
   for(const [a,b] of ranges){
    if(b-a<.2)continue;
    const length=b-a,mid=(a+b)/2;
    if(register){
     local.box(M.darkFrieze,length,.80,.61,[mid,2.44,front-.12],[0,0,0],.035);
     const N=Math.max(1,Math.round(length/2.65)),cw=length/N;
     for(let j=0;j<N;j++){
      const x=a+(j+.5)*cw;
      mosaic(ctx,local,x,2.43,front+.21,cw-.10,.65,(j+side+k)%3);
     }
    }else{
     local.box(M.ashlar,length,.37,.67,[mid,2.71,front-.13],[0,0,0],.04);
    }
   }
   local.box(M.darkFrieze,topLen+.40,.18,.87,[0,3.00,front-.04],[0,0,0],.04);
   local.box(M.ashlar,topLen+.65,.24,1.18,[0,3.17,front+.04],[0,0,0],.045);
   // Structural buttress piers articulate the long side retaining walls.
   // Width and projection shrink on upper terraces and never intrude
   // into the central stair. They are seated on the underlying terrace.
   if(k===0||k===1||k===3){
    const n=k===0?7:k===1?5:3;
    for(let i=0;i<n;i++){
     const xx=(i+.5-n/2)*topLen/n;
     if(side===0&&Math.abs(xx)<9.0)continue;
     const pw=k===0?1.62:k===1?1.28:1.05;
     const g=ashlarWedge(THREE,pw,lowH,1.0,batter);
     local.add(g,M.ashlar,geom.mat4([xx,.02,face+.39]));
     local.box(M.darkFrieze,pw+.34,.24,1.12,[xx,.15,face+.13],[0,0,0],.045);
     local.box(M.ashlar,pw+.49,.20,1.26,[xx,.37,face+.10],[0,0,0],.045);
     local.box(M.darkFrieze,pw+.29,.19,1.12,[xx,lowH-.16,front+.26],[0,0,0],.035);
     local.box(M.ashlar,pw+.44,.18,1.23,[xx,lowH+.03,front+.20],[0,0,0],.04);
    }
   }
   // Individually assembled cornice corbels with a recessed shadow course.
   // Segments terminate at the stair opening rather than crossing the route.
   for(const [aa,bb] of ranges){
    if(bb-aa<.4)continue;
    const n=Math.max(1,Math.floor((bb-aa)/.86)),pitch=(bb-aa)/n;
    local.box(M.darkFrieze,bb-aa,.16,.65,[(aa+bb)/2,2.93,front+.12],[0,0,0],.02);
    for(let i=0;i<n;i++){
     const xx=aa+(i+.5)*pitch;
     local.box(M.ashlar,pitch*.51,.17,.50,[xx,2.94,front+.44],[0,0,0],.028);
     local.box(M.limestone,pitch*.63,.09,.55,[xx,3.04,front+.45],[0,0,0],.015);
    }
   }
   // Selective deep framed stone relief on the larger plain retaining tiers.
   // Keep quiet structural masonry between emblems rather than blanket ornament.
   if(k===1||k===3){
    for(const [aa,bb] of ranges){
     const len=bb-aa;if(len<3)continue;
     const n=Math.max(1,Math.round(len/5.4)),pitch=len/n;
     for(let i=0;i<n;i++){
      const xx=aa+(i+.5)*pitch,cy=1.32,pw=Math.min(1.72,pitch*.45),hh=1.42;
      const fz=face-batter*cy/lowH;
      const panel=new geom.Builder();
      panel.box(M.basalt,pw+.19,hh+.21,.24,[0,0,.02],[0,0,0],.045);
      panel.box(M.redPlaster,pw-.13,hh-.16,.14,[0,0,.15],[0,0,0],.025);
      for(const ss of [-1,1]){
       panel.box(M.ashlar,.12,hh+.11,.27,[ss*pw*.49,0,.20],[0,0,0],.025);
       panel.box(M.ashlar,pw+.10,.13,.30,[0,ss*hh*.49,.20],[0,0,0],.025);
      }
      const pts=[[0,.47],[.47,0],[0,-.47],[-.47,0]];
      cutStone(ctx,panel,pts,0,0,.24,.075,M.darkFrieze,.02);
      stoneFret(ctx,panel,0,0,.32,.59,(i+side)%2?1:-1,M.ashlar);
      local.addBuilder(panel,geom.mat4([xx,cy,fz],[Math.atan2(-batter,lowH),0,0]));
     }
    }
   }
   shell.addBuilder(local,geom.mat4([0,y,z],[0,yaw,0]));
  }
  // Continuous terrace paving, with a muted old lime surface.
  m.stone(M.ashlar,0,y+3.15,z,w+.35,.23,d+.35,0,0);
  // Load-bearing corner pilasters are different on each level.
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const x=sx*(w/2+.28-batter*.32),zz=z+sz*(d/2+.28-batter*.32);
   detail.box(M.basalt,1.05,2.83,1.05,[x,y+1.42,zz],[0,0,0],.07);
   detail.box(M.ashlar,1.30,.23,1.30,[x,y+.19,zz],[0,0,0],.06);
   detail.box(M.ashlar,1.38,.24,1.38,[x,y+2.84,zz],[0,0,0],.055);
  }
 }
 const o=new THREE.Group();o.name='Coherent battered terrace architecture';
 o.add(m.finish(),shell.build({name:'Battered ashlar courses and recessed masonry registers'}),detail.build({name:'Terrace corner supports'}));return o;
}
export function summitCornice(ctx){
 const {THREE,M,geom,L}=ctx,b=new geom.Builder(),z=L.sanctuary.z,r=ctx.rng('summit stone veneer');
 // Deliberate plain lower wall / broad, rich upper frieze. Cornice casts
 // deep shadows, creating a clear silhouette against the forest and sky.
 const box=(m,w,h,d,x,y,zz,rot=[0,0,0],bevel=.04)=>b.box(m,w,h,d,[x,y,zz],rot,bevel);
 for(const side of [-1,1]){
  const f=new geom.Builder();
  veneer(ctx,f,12.7,5.40,0,26.0,.22,r);
  f.box(M.darkFrieze,13.1,.28,.62,[0,28.86,.12],[0,0,0],.05);
  f.box(M.ashlar,13.25,.25,.72,[0,29.11,.15],[0,0,0],.045);
  const count=5;
  upperMosaic(ctx,f,0,30.31,.32,12.48,1.86,side===1?1:2);
  f.box(M.darkFrieze,13.4,.32,.70,[0,31.51,.25],[0,0,0],.055);
  f.box(M.ashlar,13.7,.26,.91,[0,31.84,.30],[0,0,0],.055);
  b.addBuilder(f,geom.mat4([side*13.04,0,z],[0,side*Math.PI/2,0]));
  // Wing walls beside the open central mask, below the upper cornice.
  const x=side*10.12;
  veneer(ctx,b,3.9,5.38,x,26.13,z+7.77,r);
  box(M.darkFrieze,4.13,.31,.92,x,29.03,z+7.50);
  upperMosaic(ctx,b,x,30.19,z+7.66,3.85,1.68,side===1?1:2);
  box(M.ashlar,4.25,.27,1.01,x,31.28,z+7.74);
 }
 // Four continuous corner stone piers tie together the long and short
 // cornice fields, with sculpted original angular glyphs.
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const xx=sx*12.68,zz=z+sz*6.64;
  box(M.basalt,1.52,2.15,1.47,xx,30.30,zz);
  box(M.ashlar,1.80,.22,1.78,xx,29.27,zz);
  box(M.ashlar,1.91,.24,1.91,xx,31.39,zz);
  cornerGlyph(ctx,b,sx*13.05,30.32,z+sz*7.03,Math.atan2(sx,sz),.88);
 }
 return b.build({name:'Unified shrine masonry and corbelled cornice'});
}
