// Original fictional epigraphy, derived from stepped fret and solar geometry.
// Fine incised-looking channels, raised beads and layered carved surfaces hold up in macro.
export function solarMedallion(ctx,b,x,y,z,s,mat){
 const {THREE,M,geom}=ctx;
 const sh=new THREE.Shape();const pts=[];
 for(let i=0;i<32;i++){
   const a=i*Math.PI/16,rad=[1,.89,.80,.89][i%4];pts.push([Math.sin(a)*rad*s,Math.cos(a)*rad*s]);
 }
 pts.forEach(([a,c],i)=>i?sh.lineTo(a,c):sh.moveTo(a,c));sh.closePath();
 const ext=new THREE.ExtrudeGeometry(sh,{depth:s*.095,bevelEnabled:true,bevelThickness:s*.018,bevelSize:s*.019,bevelSegments:2,curveSegments:4});
 b.add(ext,mat,geom.mat4([x,y,z]));
 const ring=(rad,tube,m,zz)=>{
  const g=new THREE.TorusGeometry(s*rad,s*tube,12,96),p=g.attributes.position;
  const seed=rad*41+x*.17+z*.013;
  for(let i=0;i<p.count;i++){
   const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=Math.atan2(Y,X);
   const chip=Math.pow(Math.max(0,Math.sin(a*5+seed)*Math.cos(a*9-seed)),8);
   p.setXYZ(i,X*(1-.014*chip),Y*(1-.014*chip),Z+.0018*s*(Math.sin(a*77+seed)+.45*Math.cos(a*129))-s*.018*chip);
  }g.computeVertexNormals();b.add(g,m,geom.mat4([x,y,z+zz*s]));
 };
 const insetRing=(rad,tube,zz)=>{
  ring(rad,tube*1.12,M.basalt,zz-.008);
  const arcs=[[.015,1.17],[1.22,2.61],[2.72,3.82],[3.89,4.75],[4.84,6.22]];
  for(const [a,e] of arcs){
   const g=new THREE.TorusGeometry(s*rad,s*tube,12,Math.max(12,Math.ceil((e-a)*35)),e-a);
   const p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),u=Math.atan2(Y,X),nick=Math.pow(Math.max(0,Math.sin(u*22+a*19)),9);
    p.setXYZ(i,X*(1-.013*nick),Y*(1-.013*nick),Z+s*(.002*Math.sin(u*83)-.010*nick));
   }g.computeVertexNormals();b.add(g,M.paint,geom.mat4([x,y,z+zz*s],[0,0,a]));
  }
 };
 ring(.72,.025,M.basalt,.105);ring(.66,.031,mat,.122);insetRing(.43,.024,.144);ring(.34,.022,M.basalt,.152);
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,px=x+Math.sin(a)*s*.55,py=y+Math.cos(a)*s*.55;
  b.box(i%3===0?M.paint:mat,s*.045,s*(i%3===0?.16:.092),s*.055,[px,py,z+s*.135],[0,0,-a],s*.009);
  if(i%2===0)b.add(new THREE.SphereGeometry(s*.028,9,6),M.basalt,geom.mat4([x+Math.sin(a)*s*.79,y+Math.cos(a)*s*.79,z+s*.106],[0,0,0],[1,1,.5]));
 }
 const dome=new THREE.CylinderGeometry(s*.254,s*.275,s*.061,72,3);dome.rotateX(Math.PI/2);
 const dp=dome.attributes.position;for(let j=0;j<dp.count;j++){const X=dp.getX(j)/s,Y=dp.getY(j)/s,Z=dp.getZ(j);const grain=.0025*s*Math.sin(X*117+Y*46)*Math.cos(Y*91-X*27);const chip=.005*s*Math.max(0,Math.sin(Math.atan2(Y,X)*13.7))*Math.pow(Math.min(1,Math.hypot(X,Y)/.27),4);dp.setXYZ(j,dp.getX(j)*(1-chip/s),dp.getY(j)*(1-chip/s),Z+grain);}
 dome.computeVertexNormals();b.add(dome,mat,geom.mat4([x,y,z+s*.143]));
 // An abstract four-armed astronomical axis on the central boss.
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2;
  const sh=new THREE.Shape(),w=s*.026,l=s*.09;
  sh.moveTo(-w,-l);sh.lineTo(w,-l);sh.lineTo(w*.84,l*.30);sh.lineTo(w*.43,l*.56);sh.lineTo(w*.76,l*.73);sh.lineTo(w*.45,l);sh.lineTo(-w*.72,l*.93);sh.lineTo(-w,l*.42);sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:s*.009,bevelEnabled:true,bevelThickness:s*.002,bevelSize:s*.002,bevelSegments:2});
  b.add(g,M.paint,geom.mat4([x+Math.sin(a)*s*.11,y+Math.cos(a)*s*.11,z+s*.173],[0,0,-a]));
 }
}
export function glyphPanel(ctx,b,{x,y,z,w,h,seed=0}){
 const {M,geom}=ctx,r=ctx.rng('glyph panel '+seed),m=M.limestone;
 b.box(M.basalt,w,h,.17,[x,y,z],[0,0,0],.045);
 b.box(m,w*.94,h*.92,.075,[x,y,z+.11],[0,0,0],.024);
 for(const side of [-1,1]){
  b.box(M.paint,w*.87,.075,.06,[x,y+side*h*.40,z+.17],[0,0,0],.016);
  b.box(M.basalt,.075,h*.86,.06,[x+side*w*.43,y,z+.17],[0,0,0],.012);
 }
 const count=Math.max(3,Math.floor(w/.45)),unit=w*.78/count;
 for(let i=0;i<count;i++){
  const xx=x+(i+.5-count/2)*unit;
  if(i%3===1){solarMedallion(ctx,b,xx,y,z+.16,Math.min(unit*.39,h*.28),m);continue;}
  for(let s=0;s<3;s++){
   const yy=y+(s-1)*h*.19,dir=(s+i)%2?1:-1;
   b.box(M.basalt,unit*.61,.038,.048,[xx,yy,z+.166],[0,0,0],.009);
   b.box(M.basalt,.038,h*.13,.048,[xx+dir*unit*.28,yy-h*.046,z+.166],[0,0,0],.009);
   b.box(M.paint,unit*.23,.046,.052,[xx-dir*unit*.14,yy+h*.072,z+.17],[0,0,0],.009);
  }
 }
}
