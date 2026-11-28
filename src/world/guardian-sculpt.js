// Original rain-worn ceremonial guardian. Every facial feature is part of
// one continuous sculpted surface; no floating eye or lip meshes.
import {implicitGuardian} from './guardian-field.js';
export function guardianHead(THREE,geom){
 const g=new THREE.SphereGeometry(1,160,112),p=g.attributes.position;
 const col=new Float32Array(p.count*3);
 const G=(x,y,cx,cy,wx,wy)=>Math.exp(-(((x-cx)/wx)**2+((y-cy)/wy)**2));
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),v=p.getY(i),w=p.getZ(i);
  const x=Math.sign(u)*Math.pow(Math.abs(u),.84)*(1.04+.08*v),y=v*1.19;
  let z=Math.sign(w)*Math.pow(Math.abs(w),.83)*.91,shade=1;
  if(w>0){
   const mask=Math.min(1,w*4);
   let f=0,creases=0;
   for(const s of [-1,1]){
    const ax=(x-s*.44)/.28,ey=.15-.05*ax*ax+.021*s*ax;
    const taper=Math.exp(-Math.pow(ax,4)*1.1);
    // Hollow socket, convex closed lid and an incised seam on the same manifold.
    f-=.135*G(x,y,s*.44,.13,.35,.19);
    f+=.205*G(x,y,s*.43,.30,.39,.13);
    f+=.155*taper*Math.exp(-Math.pow((y-ey-.052)/.073,2));
    f+=.067*taper*Math.exp(-Math.pow((y-ey+.056)/.069,2));
    const seam=taper*Math.exp(-Math.pow((y-ey)/.017,2));
    f-=.063*seam;creases+=seam*.39;
    f+=.13*G(x,y,s*.59,-.20,.29,.26);
    f+=.075*G(x,y,s*.21,-.25,.15,.12);
    const nostril=G(x,y,s*.142,-.268,.063,.043);
    f-=.10*nostril;creases+=nostril*.34;
    f-=.035*G(x,y,s*.37,-.47,.065,.077);
    f-=.04*G(x,y,s*.78,-.52,.13,.27);
   }
   // Nose bridge, broad rounded tip, philtrum, shaped lips and chin.
   f+=.29*G(x,y,0,.15,.16,.36)+.35*G(x,y,0,-.16,.205,.155);
   f-=.045*G(x,y,0,-.363,.065,.09);
   const mouth=-.512+.040*Math.pow(Math.min(1,Math.abs(x)/.38),2);
   const lipT=Math.exp(-Math.pow(x/.34,6));
   const upper=Math.exp(-Math.pow((y-mouth-.052-.018*Math.cos(x*14))/.058,2));
   const lower=Math.exp(-Math.pow((y-mouth+.077)/.078,2));
   const line=lipT*Math.exp(-Math.pow((y-mouth)/.019,2));
   f+=lipT*(.105*upper+.104*lower)-.074*line;
   creases+=line*.35;
   f+=.155*G(x,y,0,-.79,.37,.17);
   f-=.055*G(x,y,0,-.665,.29,.051);
   z+=f*mask;shade-=Math.min(.43,creases*mask);
  }
  const wear=.0024*Math.sin(x*26+y*19)*Math.sin(z*22-y*18)+.0012*Math.sin(x*53+z*48);
  p.setXYZ(i,x+wear*u,y+wear*v,z+wear*w);
  col.set([shade,shade,shade*.985],i*3);
 }
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();return g;
}
export function carveGuardian(ctx,b,x,z){
 const {THREE,geom,M}=ctx,headY=5.92;
 b.add(ctx.implicitGuardian?implicitGuardian(THREE):guardianHead(THREE,geom),M.sculptureFace,geom.mat4([x,headY,z]));
 // Sculpted ears with inlaid jade earspools, seated into the stone.
 for(const side of [-1,1]){
  if(!ctx.implicitGuardian)b.add(new THREE.SphereGeometry(.36,32,20),M.sculpture,geom.mat4([x+side*1.04,5.88,z-.06],[0,0,side*.08],[.62,1.15,.82]));
  // Solid earspool backing penetrates the carved ear rather than hovering before it.
  b.add(new THREE.SphereGeometry(.235,28,20),M.sculpture,geom.mat4([x+side*1.07,5.64,z+.095],[0,0,0],[.92,1.03,.65]));
  b.add(new THREE.TorusGeometry(.22,.057,16,48),M.iris,geom.mat4([x+side*1.07,5.64,z+.23]));
  b.add(new THREE.SphereGeometry(.105,24,16),M.copper,geom.mat4([x+side*1.07,5.64,z+.24],[0,0,0],[1,1,.46]));
 }
 // Rounded headdress cap and individually sculpted overlapping plumes.
 const cap=new THREE.SphereGeometry(1,96,48,0,Math.PI*2,0,Math.PI*.42);
 b.add(cap,M.sculpture,geom.mat4([x,5.99,z-.065],[0,0,0],[1.12,1.25,.92]));
 // Broad, closed carved crown foundation: continuous fan between head and plumes.
 const fan=new THREE.Shape();for(let i=0;i<=48;i++){const a=-1.12+i*2.24/48;const X=1.28*Math.sin(a),Y=1.28*Math.cos(a);i?fan.lineTo(X,Y):fan.moveTo(X,Y);}
 for(let i=48;i>=0;i--){const a=-1.12+i*2.24/48;fan.lineTo(.81*Math.sin(a),.81*Math.cos(a));}fan.closePath();
 b.add(new THREE.ExtrudeGeometry(fan,{depth:.56,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:3,curveSegments:16}),M.sculpture,geom.mat4([x,6.06,z+.055]));
 const band=new THREE.TorusGeometry(1.02,.085,12,96,Math.PI*.90);band.rotateZ(Math.PI*.05);
 b.add(band,M.sculpture,geom.mat4([x,6.06,z+.63],[0,0,0],[1.14,1,1]));
 for(let i=0;i<15;i++){
  const a=(i-7)*.135,rad=1.10,xx=x+Math.sin(a)*rad,yy=6.06+Math.cos(a)*rad;
  const len=.75+.18*Math.cos(a*2)+.035*Math.sin(i*2.399963+x*.17),w=.26+.012*Math.sin(i*2.1+z*.13);
  const sh=new THREE.Shape();sh.moveTo(-w*.5,0);sh.quadraticCurveTo(-w*.70,len*.52,-w*.28,len*.83);sh.lineTo(-w*.07,len-.025*(i%4===2?1:0));sh.lineTo(w*.055,len-(i%4===2?.075:.016));sh.lineTo(w*.28,len*.83);sh.quadraticCurveTo(w*.70,len*.52,w*.5,0);sh.closePath();
  const pl=new THREE.ExtrudeGeometry(sh,{depth:.19,bevelEnabled:true,bevelThickness:.038,bevelSize:.038,bevelSegments:3,curveSegments:12});
  b.add(pl,i%4===0?M.paint:M.sculpture,geom.mat4([xx,yy,z+.41],[0,0,-a]));
  b.box(M.basalt,.024,len*.70,.022,[xx+Math.sin(a)*len*.34,yy+Math.cos(a)*len*.34,z+.62],[0,0,-a],.012);
  for(let k=0;k<4;k++){
    const t=.21+k*.13,px=xx+Math.sin(a)*len*t,py=yy+Math.cos(a)*len*t;
    for(const s of [-1,1])b.box(M.basalt,.086,.014,.017,[px+s*.045*Math.cos(a),py-s*.045*Math.sin(a),z+.623],[0,0,-a+s*.38],.006);
  }
 }
 b.add(new THREE.TorusGeometry(.21,.045,12,40),M.copper,geom.mat4([x,6.93,z+.68]));
 b.add(new THREE.SphereGeometry(.158,32,20),M.iris,geom.mat4([x,6.93,z+.70],[0,0,0],[1,1,.37]));
 // Rounded neck and shoulder silhouette soften the underlying structural block.
 b.add(new THREE.SphereGeometry(1,48,24),M.sculpture,geom.mat4([x,4.75,z],[0,0,0],[1.56,.48,.88]));
 b.add(new THREE.CylinderGeometry(.52,.66,.55,32),M.sculpture,geom.mat4([x,4.96,z]));
}
