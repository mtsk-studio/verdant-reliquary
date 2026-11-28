// Shared unit stone shapes. The four variants range from intact weathered
// ashlar to rare corner loss, but never expand the structural envelope.
// Damage is inward-only and fixed in stone space, not camera or time.
export function stoneShapes(THREE,geom){
 const variants=[];
 const defects=[
  {rough:.009,edge:.015,corner:.013,at:[-.44,.44,.48]},
  {rough:.014,edge:.032,corner:.034,at:[.46,.42,.48]},
  {rough:.011,edge:.027,corner:.070,at:[-.47,-.44,.46]},
  {rough:.011,edge:.038,corner:.110,at:[.46,.46,-.45]}
 ];
 for(let k=0;k<4;k++){
  const {rough,edge,corner,at}=defects[k],g=new geom.RoundedBoxGeometry(1,1,1,2,.045),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z);
   const nearEdge=Math.pow(Math.min(1,4*Math.max(Math.min(ax,ay),Math.min(ay,az),Math.min(az,ax))*.5),6);
   const field=.5+.5*Math.sin(x*19.2+y*13.7+z*17.3+k*4)*Math.cos(x*11.2-z*14.9+k*1.7);
   const chip=Math.pow(Math.max(0,Math.sin(x*10.4+y*14.1+z*8.7+k*5.9)),6)*edge*nearEdge;
   const d=Math.hypot((x-at[0])*1.3,(y-at[1])*1.2,z-at[2]);
   const cornerLoss=corner*Math.pow(Math.max(0,1-d/.32),1.45);
   const factor=1-rough*field-chip-cornerLoss;
   p.setXYZ(i,x*factor,y*factor,z*factor);
  }
  g.computeVertexNormals();variants.push(g);
 }
 return variants;
}