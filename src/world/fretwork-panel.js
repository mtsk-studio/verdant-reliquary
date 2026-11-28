// Original cut-stone stepped-fret and celestial mosaic composition.
// Pattern geometry is layered and recessed, not painted onto a flat card.
export function fretworkPanel(ctx,width,height,variant=0,mirror=1){
 const {THREE,M,geom}=ctx,b=new geom.Builder(),X=width*.5,Y=height*.5;
 const P=(pts,z,d,mat=M.ashlar,bevel=.013)=>{
  const sh=new THREE.Shape();pts.forEach(([x,y],i)=>i?sh.lineTo(x*X*mirror,y*Y):sh.moveTo(x*X*mirror,y*Y));sh.closePath();
  b.add(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel*.65,bevelSegments:2,curveSegments:6}),mat,geom.mat4([0,0,z]));
 };
 const rect=(x,y,w,h,z,d,mat=M.ashlar)=>P([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],z,d,mat,.009);
 const diamond=(x,y,w,h,z,d,mat=M.ashlar)=>P([[x,y+h/2],[x+w/2,y],[x,y-h/2],[x-w/2,y]],z,d,mat,.008);
 const fret=(x,y,s,z,d,mat,angle=0)=>{
  const p=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5],[-.5,.29],[.29,.29],[.29,-.29],[-.28,-.29],[-.28,.075],[.075,.075],[.075,-.105],[-.09,-.105],[-.09,-.15],[.18,-.15],[.18,.19],[-.40,.19],[-.40,-.40],[-.5,-.40]];
  const c=Math.cos(angle),sn=Math.sin(angle);
  P(p.map(([a,v])=>[x+s*(a*c-v*sn),y+s*(a*sn+v*c)*X/Y]),z,d,mat,.009);
 };
 const band=(x,y,rx,ry,z,depth,mat,n=16)=>{
  for(let i=0;i<n;i++){
   const a=(i+.014)*Math.PI*2/n,c=(i+.986)*Math.PI*2/n,pts=[];
   for(let j=0;j<=4;j++){let t=a+(c-a)*j/4;pts.push([x+Math.cos(t)*rx,y+Math.sin(t)*ry]);}
   for(let j=4;j>=0;j--){let t=a+(c-a)*j/4;pts.push([x+Math.cos(t)*rx*.78,y+Math.sin(t)*ry*.78]);}
   P(pts,z,depth,i%4===0?M.ochre:mat,.008);
  }
 };
 const rosette=(x,y,r,z)=>{
  const ry=r*X/Y;
  diamond(x,y,r*2.6,ry*2.6,z,.055,M.darkFrieze);
  band(x,y,r,ry,z+.055,.075,M.ashlar,16);
  band(x,y,r*.72,ry*.72,z+.075,.075,M.paint,12);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;
   diamond(x+Math.sin(a)*r*.48,y+Math.cos(a)*ry*.48,r*.16,ry*.16,z+.135,.047,M.ochre);
  }
  diamond(x,y,r*.40,ry*.40,z+.11,.075,M.ashlar);
  diamond(x,y,r*.19,ry*.19,z+.186,.028,M.darkFrieze);
 };
 // Recessed background, pale cut-stone frame, secondary inlaid borders.
 rect(0,0,1.99,1.99,0,.05,M.basalt);
 rect(0,0,1.74,1.74,.052,.024,M.darkFrieze);
 for(const s of [-1,1]){
  rect(s*.935,0,.12,1.95,.045,.10);
  rect(0,s*.935,1.80,.12,.045,.10);
  rect(s*.826,0,.044,1.72,.075,.07,M.ochre);
  rect(0,s*.826,1.68,.044,.075,.07,M.ochre);
  for(let i=0;i<12;i++){
   const t=(i-5.5)*.132;
   diamond(s*.765,t,.081,.073,.079,.042,i%4===0?M.paint:M.ashlar);
   diamond(t,s*.765,.076,.067,.079,.042,i%4===0?M.paint:M.ashlar);
  }
 }
 // Compositions are intentionally distinct but balanced around a single
 // central glyph, with the stone planes raised in three different registers.
 if(variant===1){
  // Central stellar medallion, four nested stepped spirals, four radial
  // stone vanes and tapered incised stepped borders.
  for(const s of [-1,1])for(const t of [-1,1]){
   fret(s*.405,t*.41,.48,.081,.095,M.ashlar,(s===t?0:Math.PI/2)+(s<0?Math.PI:0));
   diamond(s*.56,t*.57,.135,.105,.18,.036,M.paint);
  }
  rosette(0,0,.37,.095);
  for(const s of [-1,1]){
   P([[s*.31,-.08],[s*.62,-.08],[s*.62,.08],[s*.31,.08]],.075,.07,M.ochre);
   rect(0,s*.54,.13,.29,.075,.06,M.ashlar);
  }
 }else if(variant===0){
  // Feathered winding fret: three stepped relief bands and staggered
  // smaller inlays. The continuous stone path creates deep shadow channels.
  for(let j=0;j<3;j++){
   const y=(j-1)*.46;
   for(const s of [-1,1]){
    fret(s*.355,y,.54,.080,.11,M.ashlar,(j%2?Math.PI:0)+(s<0?Math.PI:0));
    diamond(s*.355,y,.125,.105,.187,.027,j===1?M.paint:M.ochre);
   }
   diamond(0,y,.22,.16,.079,.09,M.ochre);
   diamond(0,y,.095,.077,.17,.038,M.ashlar);
  }
  for(const s of [-1,1])rect(0,s*.64,.77,.065,.075,.07,M.ashlar);
 }else{
  // Diagonal woven stone lattice with nested rhombic bosses.
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
   const x=(i-1)*.43,y=(j-1)*.43;
   diamond(x,y,.40,.38,.080,.082,M.ashlar);
   diamond(x,y,.29,.28,.166,.05,M.darkFrieze);
   diamond(x,y,.19,.18,.215,.041,(i+j)%3===0?M.paint:M.ochre);
   diamond(x,y,.085,.075,.257,.025,M.ashlar);
  }
  for(const s of [-1,1])for(let j=0;j<2;j++){
   fret(s*.63,(j-.5)*.43,.15,.080,.07,M.ashlar,s<0?Math.PI:0);
   fret((j-.5)*.43,s*.65,.15,.080,.07,M.ashlar,s<0?Math.PI/2:Math.PI*1.5);
  }
 }
 return b.build({name:'Carved geometric stone mosaic '+variant});
}
