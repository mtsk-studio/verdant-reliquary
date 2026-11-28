import {glyphPanel,solarMedallion} from './stonecraft.js';
export function templeFriezes(ctx){
 const {THREE,M,geom,L}=ctx,b=new geom.Builder(),r=ctx.rng('ceremonial frieze v3'),z=L.sanctuary.z;
 // Deep sculptural panels in the summit shrine, framing the three dark openings.
 for(const x of [-11.3,-4.95,4.95,11.3]){
  const zz=z+7.04;
  for(let j=0;j<6;j++){
   const y=24.45+j*1.05;
   glyphPanel(ctx,b,{x,y,z:zz,w:1.48,h:.9,seed:j+Math.floor(x*20)});
  }
  b.box(M.basalt,2.15,.4,.47,[x,23.65,zz],[0,0,0],.08);
  b.box(M.limestone,2.22,.26,.53,[x,30.85,zz],[0,0,0],.055);
 }
 // A monumental continuous celestial frieze below the cornice, distinct from lower terrace masonry.
 for(let i=0;i<7;i++){
  const x=-9.6+i*3.2;
  glyphPanel(ctx,b,{x,y:31.45,z:z+7.92,w:2.98,h:.95,seed:i+200});
 }
 for(const x of [-10.4,10.4]){
  solarMedallion(ctx,b,x,33.55,z+6.7,.66,M.limestone);
 }
 // Tall sunken panels on terrace corners and processional stair parapets.
 for(let k=0;k<5;k++){
  const w=60-k*9,d=49-k*7,y=5.8+k*3.4;
  for(const side of [-1,1]){
   for(let i=0;i<3;i++){
    const x=side*(w*.47-i*1.7),zz=z+d/2+.91;
    if(Math.abs(x)<8)continue;
    glyphPanel(ctx,b,{x,y:y+.88,z:zz,w:1.46,h:1.16,seed:k*30+i+side*7});
   }
  }
 }
 return b.build({name:'Layered epigraphic reliefs and sculptural cornices'});
}
