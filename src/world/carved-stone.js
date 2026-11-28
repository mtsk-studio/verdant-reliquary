// Procedural stone relief: tapered half-elliptic cross-sections with sculpted
// crests, real cut-stone scrolls and feathered serpentine bas-relief. The
// original motifs are not replicas of actual sacred glyphs.
export function carvedRidge(THREE,points,width,height,segments=9){
 if(points.length<2||segments<3)throw new RangeError('Relief ridge requires a path');
 const p=[],uv=[],idx=[],n=points.length,W=typeof width==='function'?width:()=>width,H=typeof height==='function'?height:()=>height;
 let total=0;const lengths=[0];
 for(let i=1;i<n;i++){total+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);lengths.push(total);}
 if(total<=0)throw new RangeError('Degenerate relief ridge');
 for(let i=0;i<n;i++){
  const t=lengths[i]/total,a=points[Math.max(0,i-1)],b=points[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,w=Math.max(.0001,W(t)),h=Math.max(.0001,H(t));
  for(let j=0;j<segments;j++){
   const a=j*Math.PI/(segments-1),c=Math.cos(a),s=Math.sin(a);
   p.push(points[i][0]+nx*w*c,points[i][1]+ny*w*c,h*Math.pow(s,.82));uv.push(t,j/(segments-1));
  }
 }
 for(let i=0;i<n-1;i++)for(let j=0;j<segments-1;j++){
  const a=i*segments+j,b=a+segments;
  idx.push(a,b,a+1,b,b+1,a+1);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 // Front must face +Z; the path tangent direction does not change orientation.
 const normal=g.attributes.normal;if(normal.getZ(Math.floor(segments/2))<0){for(let i=0;i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t;}g.setIndex(idx);g.computeVertexNormals();}
 return g;
}
function path(THREE,points,n=44){
 const c=new THREE.CatmullRomCurve3(points.map(([x,y])=>new THREE.Vector3(x,y,0)),false,'centripetal');
 return c.getPoints(n).map(v=>[v.x,v.y]);
}
export function stoneRibbon(ctx,b,points,w,h,x,y,z,mat){
 const {THREE,geom}=ctx;
 b.add(carvedRidge(THREE,path(THREE,points,Math.max(12,points.length*7)),w,h),mat,geom.mat4([x,y,z]));
}
export function feather(ctx,b,x,y,z,s,angle,mat){
 const {THREE,geom}=ctx,points=path(THREE,[[0,0],[.14*s,.25*s],[.12*s,.60*s],[0,.99*s]],15);
 const g=carvedRidge(THREE,points,t=>s*(.05+.17*Math.pow(Math.sin(Math.PI*t),.78)),t=>s*(.035+.10*Math.sin(Math.PI*t)),9);
 b.add(g,mat,geom.mat4([x,y,z],[0,0,angle]));
 const spine=carvedRidge(THREE,points,t=>s*(.014+.015*Math.sin(Math.PI*t)),t=>s*(.05+.115*Math.sin(Math.PI*t)),5);
 b.add(spine,ctx.M.ashlar,geom.mat4([x,y,z],[0,0,angle]));
}
export function celestialReliefBand(ctx,b,x,y,z,w,h,variant=0){
 const {THREE,M,geom}=ctx;
 const B=(m,W,H,D,X,Y,Z,rot=[0,0,0],v=.022)=>b.box(m,W,H,D,[X,Y,Z],rot,v);
 B(M.darkFrieze,w,h,.18,x,y,z);
 B(M.redPlaster,w-.12,h-.11,.10,x,y,z+.10);
 const front=z+.17,R=Math.min(h*.31,w*.12);
 // Central sun medallion: interlocked carved radial wedges and multiple rings.
 const rings=[R*.42,R*.67,R*.87];
 for(let i=0;i<rings.length;i++)b.add(new THREE.TorusGeometry(rings[i],R*(i===1?.047:.075),9,64),i===1?M.ochre:M.ashlar,geom.mat4([x,y,front+.045+i*.018]));
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,rad=R*1.03;
  const pts=[[0,-R*.14],[R*.11,0],[0,R*.19],[-R*.11,0]],s=new THREE.Shape();pts.forEach(([a,c],j)=>j?s.lineTo(a,c):s.moveTo(a,c));s.closePath();
  b.add(new THREE.ExtrudeGeometry(s,{depth:R*.09,bevelEnabled:true,bevelSize:R*.013,bevelThickness:R*.012,bevelSegments:1}),i%4===0?M.paint:M.ashlar,geom.mat4([x+Math.sin(a)*rad,y+Math.cos(a)*rad,front+.04],[0,0,-a]));
 }
 b.add(new THREE.SphereGeometry(R*.25,20,12),M.ochre,geom.mat4([x,y,front+.08],[0,0,0],[1,1,.30]));
 // Mirrored long-necked serpentine scrolls terminate in carved spiral tails.
 // Vary the curvature and plume count without repeating a square badge.
 for(const s of [-1,1]){
  const a=R*1.38,L=w/2-a-.18,h0=h*.21,n=Math.max(3,Math.floor(L/(h*.46)));
  const pts=[[a,h*.07],[a+L*.10,h*.17],[a+L*.24,-h0],[a+L*.44,-h*.13],[a+L*.67,h0],[a+L*.85,h*.09],[a+L*.91,-h*.08],[a+L*.82,-h*.17],[a+L*.76,-h*.04]];
  stoneRibbon(ctx,b,pts.map(([a,c])=>[s*a,c]),t=>h*(.082-.045*t),t=>h*(.09-.035*t),x,y,front,M.ashlar);
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,xx=s*(a+L*(.12+t*.61)),yy=-h*.12*Math.sin(t*Math.PI*2)+h*.035;
   feather(ctx,b,x+xx,y+yy,front+.035,h*(.20+.06*Math.sin(t*Math.PI)),s*(.57+variant*.08),j%4===0?M.paint:M.ochre);
  }
  // Thick original angular head and a sculpted eye boss.
  const xx=x+s*a,yy=y+h*.045;
  B(M.ashlar,h*.30,h*.23,.12,xx,yy,front+.07,[0,0,s*.12],.05);
  B(M.darkFrieze,h*.20,h*.065,.11,xx-s*h*.07,yy-h*.075,front+.12,[0,0,s*.12]);
  b.add(new THREE.SphereGeometry(h*.053,16,10),M.darkFrieze,geom.mat4([xx+s*h*.025,yy+h*.03,front+.15],[0,0,0],[1,1,.5]));
  b.add(new THREE.SphereGeometry(h*.027,12,8),M.ochre,geom.mat4([xx+s*h*.025,yy+h*.03,front+.177],[0,0,0],[1,1,.45]));
 }
 // Thin carved beaded frame, seated on the stone backing.
 for(const s of [-1,1]){
  B(M.ashlar,w-.04,h*.048,.26,x,y+s*(h*.47),front-.04);
  const n=Math.max(8,Math.floor(w/(h*.19)));
  for(let i=0;i<n;i++){
   const xx=x+(i+.5-n/2)*(w-.22)/n;
   B(i%5===0?M.ochre:M.ashlar,h*.065,h*.055,.065,xx,y+s*h*.385,front+.038);
  }
 }
}
export function radialAshlarRing(ctx,b,x,y,z,R){
 const {THREE,M,geom}=ctx;
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12+.006,bb=(i+1)*Math.PI/12-.006,pts=[];
  const r0=R-.09,r1=R+.32;
  for(let j=0;j<=5;j++){const t=a+(bb-a)*j/5;pts.push([Math.cos(t)*r1,Math.sin(t)*r1]);}
  for(let j=5;j>=0;j--){const t=a+(bb-a)*j/5;pts.push([Math.cos(t)*r0,Math.sin(t)*r0]);}
  const sh=new THREE.Shape();pts.forEach(([a,c],i)=>i?sh.lineTo(a,c):sh.moveTo(a,c));sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:.25,bevelEnabled:true,bevelSize:.022,bevelThickness:.024,bevelSegments:2});
  b.add(g,i%6===0?M.ochre:M.ashlar,geom.mat4([x,y,z]));
 }
 b.add(new THREE.TorusGeometry(R+.36,.060,8,128),M.paint,geom.mat4([x,y,z+.18]));
}
