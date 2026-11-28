// Original continuous upper-register stone mosaic inspired by the
// structural hierarchy of Puuc architecture, not a copied historic glyph.
export function upperMosaic(ctx,b,x,y,z,w,h,variant=0){
 const {THREE,M,geom}=ctx;
 const B=(m,W,H,D,X,Y,Z,r=[0,0,0],v=.024)=>b.box(m,W,H,D,[X,Y,Z],r,v);
 const cut=(pts,X,Y,Z,d,mat,v=.012)=>{
  const sh=new THREE.Shape();pts.forEach(([a,c],i)=>i?sh.lineTo(a,c):sh.moveTo(a,c));sh.closePath();
  b.add(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:v,bevelThickness:v*.65,bevelSegments:2,curveSegments:5}),mat,geom.mat4([X,Y,Z]));
 };
 B(M.basalt,w,h,.29,x,y,z);
 B(M.darkFrieze,w-.08,h-.12,.13,x,y,z+.18);
 // Three cut-stone moulding courses bound the entire field; the upper
 // fillet projects beyond the lower recessed ledge.
 for(const s of [-1,1]){
  B(M.darkFrieze,w+.12,h*.075,.38,x,y+s*h*.455,z+.16);
  B(M.ashlar,w+.19,h*.065,.46,x,y+s*h*.485,z+.22);
  B(M.ochre,w-.05,h*.042,.16,x,y+s*h*.365,z+.27);
 }
 const cells=Math.max(2,Math.round(w/(h*.60))),cw=w/cells;
 // Diamond lattice of paired beveled stone strips, each with its own
 // cut edge. The field is continuous, without a panel frame per motif.
 for(let i=0;i<cells;i++){
  const cx=x+(i+.5-cells/2)*cw;
  for(const s of [-1,1]){
   const xx=cx,yy=y+s*h*.165,rx=cw*.45,ry=h*.17;
   const pts=[[0,ry],[rx,0],[0,-ry],[-rx,0],[0,ry*.53],[-rx*.53,0],[0,-ry*.53],[rx*.53,0]];
   // Four wedge-cut segments form the diamond outline with real seams.
   const outer=[[0,ry],[rx,0],[0,-ry],[-rx,0]];
   for(let j=0;j<4;j++){
    const [a,c]=outer[j],[d,e]=outer[(j+1)%4];
    cut([[a*.985,c*.985],[d*.985,e*.985],[d*.55,e*.55],[a*.55,c*.55]],xx,yy,z+.255,.075,M.ashlar,.009);
   }
   cut([[0,ry*.32],[rx*.32,0],[0,-ry*.32],[-rx*.32,0]],xx,yy,z+.26,.07,(i+variant)%3===0?M.paint:M.ochre,.008);
  }
  // Join between lattice bands via stepped centre stone.
  const q=cw*.24,t=h*.075;
  cut([[-q,-t],[-q*.36,-t],[-q*.36,-t*1.48],[q*.36,-t*1.48],[q*.36,-t],[q,-t],[q,t],[q*.36,t],[q*.36,t*1.48],[-q*.36,t*1.48],[-q*.36,t],[-q,t]],cx,y,z+.265,.105,M.ashlar,.012);
  if(i%2===0)B(M.paint,cw*.115,h*.072,.05,cx,y,z+.39);
  for(const s of [-1,1]){
   // Tiny independently cut lozenges on the border, rather than a texture.
   cut([[0,h*.044],[cw*.11,0],[0,-h*.044],[-cw*.11,0]],cx,y+s*h*.377,z+.30,.046,i%4===0?M.paint:M.ashlar,.005);
  }
 }
 // Carved angular spiral pairs interrupt the lattice rhythm at selected
 // axes, nested in a genuine recessed central field.
 const n=Math.max(1,Math.floor(w/4.0)),pitch=w/n;
 for(let i=0;i<n;i++){
  const cx=x+(i+.5-n/2)*pitch,ss=Math.min(h*.48,pitch*.37);
  B(M.darkFrieze,ss*1.10,h*.69,.09,cx,y,z+.38);
  for(const s of [-1,1]){
   const p=[[-.47,-.37],[.47,-.37],[.47,.37],[-.47,.37],[-.47,.20],[.27,.20],[.27,-.20],[-.23,-.20],[-.23,.05],[.06,.05],[.06,-.07],[-.08,-.07],[-.08,-.11],[.16,-.11],[.16,.13],[-.34,.13],[-.34,-.29],[-.47,-.29]];
   cut(p.map(([a,c])=>[a*ss*s,c*ss]),cx,y+s*h*.165,z+.435,.105,M.ashlar,.012);
  }
  cut([[0,h*.07],[ss*.16,0],[0,-h*.07],[-ss*.16,0]],cx,y,z+.45,.08,M.ochre,.009);
 }
}
export function cornerGlyph(ctx,b,x,y,z,yaw,scale=1){
 const {THREE,M,geom}=ctx,l=new geom.Builder();
 const B=(m,w,h,d,X,Y,Z,r=[0,0,0],v=.025)=>l.box(m,w,h,d,[X,Y,Z],r,v);
 const cut=(pts,X,Y,Z,d,mat,v=.016)=>{
  const sh=new THREE.Shape();pts.forEach(([a,c],i)=>i?sh.lineTo(a,c):sh.moveTo(a,c));sh.closePath();
  l.add(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:v,bevelThickness:v*.7,bevelSegments:2,curveSegments:7}),mat,geom.mat4([X,Y,Z]));
 };
 // Load-bearing corner pier and framed face. Each projected piece
 // intersects a supporting stone, with a depth hierarchy of 0.6 m.
 B(M.basalt,1.66,2.10,.73,0,0,-.26);
 B(M.darkFrieze,1.52,1.92,.18,0,0,.19);
 B(M.ashlar,1.78,.16,.91,0,-.98,-.14);
 B(M.ashlar,1.83,.19,.96,0,.98,-.14);
 // An interlocking stepped stone corner key rather than an applied face.
 // A central diamond boss joins paired cut-stone hook courses.
 for(const sign of [-1,1]){
  const profile=[[.10,.18],[.65,.18],[.65,.76],[.17,.76],[.17,.58],[.46,.58],[.46,.36],[.10,.36]];
  cut(profile.map(([a,c])=>[sign*a,c]),0,0,.275,.16,M.ashlar,.018);
  cut(profile.map(([a,c])=>[-sign*a,-c]),0,0,.275,.16,M.ashlar,.018);
  for(let j=0;j<3;j++){
   const cx=sign*(.25+j*.15);
   B(j===1?M.paint:M.ochre,.10,.085,.065,cx,.845,.265,[0,0,0],.009);
   B(j===1?M.paint:M.ochre,.10,.085,.065,cx,-.845,.265,[0,0,0],.009);
  }
 }
 cut([[0,.32],[.33,0],[0,-.32],[-.33,0]],0,0,.27,.18,M.ashlar,.022);
 cut([[0,.19],[.20,0],[0,-.19],[-.20,0]],0,0,.438,.07,M.darkFrieze,.011);
 cut([[0,.105],[.115,0],[0,-.105],[-.115,0]],0,0,.50,.052,M.paint,.009);
 // Deep edge reveals are continuous with the recessed backing.
 for(const side of [-1,1]){
  B(M.ashlar,.09,1.72,.12,side*.72,0,.24,[0,0,0],.012);
  B(M.ochre,.045,1.59,.08,side*.63,0,.27,[0,0,0],.007);
 }
 b.addBuilder(l,geom.mat4([x,y,z],[0,yaw,0],scale));
}
