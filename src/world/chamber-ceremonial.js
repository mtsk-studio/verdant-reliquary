// Original astronomical chamber, using the reference's component-based
// interior architecture / altar strategy, not its Japanese motifs or geometry.
import {solarMedallion,glyphPanel} from './stonecraft.js';
export const CHAMBER_STAGE=Object.freeze({
 ceiling:{minX:-6.0,maxX:6.0,minZ:-37.8,maxZ:-17.8,y:4.88,step:2.4},
 stands:[[-3.65,-26.0],[3.65,-26.0],[-4.75,-22.2],[4.75,-22.2]]
});
export function ceremonialChamber(ctx){
 const {THREE,M,geom}=ctx,b=new geom.Builder(),o=new THREE.Group();
 const box=(m,w,h,d,x,y,z,v=.025)=>b.box(m,w,h,d,[x,y,z],[0,0,0],v);
 const C=CHAMBER_STAGE.ceiling,cell=C.step,cols=5,rows=8;
 // Recessed coffered stone ceiling: frame under the existing vault,
 // alternate carved stone and surviving mineral pigment, each cell articulated.
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const x=C.minX+(i+.5)*cell,z=C.minZ+(j+.5)*cell;
  box(M.basalt,cell-.07,.13,cell-.07,x,C.y-.025,z);
  box(M.limestone,cell-.24,.13,.18,x,4.68,z-cell*.5+.10);
  box(M.limestone,cell-.24,.13,.18,x,4.68,z+cell*.5-.10);
  box(M.limestone,.18,.13,cell-.24,x-cell*.5+.10,4.68,z);
  box(M.limestone,.18,.13,cell-.24,x+cell*.5-.10,4.68,z);
  box((i+j)%2?M.paint:M.ochre,1.64,.08,1.64,x,4.76,z);
  // Model the radial ceiling register facing the floor.
  const small=new geom.Builder();solarMedallion(ctx,small,0,0,0,.54,M.limestone);
  b.addBuilder(small,geom.mat4([x,4.69,z],[Math.PI/2,0,0]));
 }
 // Framed column bands and original small relief panels. Outside the camera corridor.
 for(const s of [-1,1])for(let j=0;j<4;j++){
  const x=s*6.5,z=-21-j*5.5;
  box(M.basalt,1.22,.24,1.22,x,1.10,z);
  box(M.ochre,1.16,.14,1.16,x,3.62,z);
  box(M.relic,1.19,.045,1.19,x,3.53,z,.01);
  glyphPanel(ctx,b,{x,y:2.05,z:z+.57,w:.76,h:1.05,seed:1800+j+(s+1)*10});
 }
 // Ceremonial offering stands with bronze/jade fittings, tiered support and
 // contained warm amber emitters. All bases are on the paved floor.
 const glow=ctx.mat.glow([1,.40,.105],3.6);
 for(let i=0;i<CHAMBER_STAGE.stands.length;i++){
  const [x,z]=CHAMBER_STAGE.stands[i],hero=i<2,y0=.255,h=hero?1.26:.84;
  box(M.basalt,.85,.22,.85,x,y0+.11,z);
  box(M.limestone,.65,.14,.65,x,y0+.29,z);
  b.add(geom.lathe([[.24,0],[.25,.06],[.17,.13],[.13,h*.54],[.24,h*.72],[.32,h*.8],[.34,h*.84],[.29,h*.89]],40),M.relic,geom.mat4([x,y0+.36,z]));
  const top=y0+.36+h*.84;
  b.add(geom.lathe([[.14,0],[.26,.05],[.34,.15],[.33,.21],[.29,.24],[.26,.20],[.23,.10],[.12,.06]],48),M.copper,geom.mat4([x,top,z]));
  b.add(new THREE.SphereGeometry(.15,20,12),glow,geom.mat4([x,top+.20,z],[0,0,0],[1,.46,1]));
  for(let k=0;k<8;k++){
   const a=k*Math.PI/4;
   b.add(new THREE.SphereGeometry(.038,10,8),M.iris,geom.mat4([x+.31*Math.cos(a),top+.18,z+.31*Math.sin(a)]));
  }
  const light=new THREE.PointLight(0xffac55,hero?15:7,6,2);light.position.set(x,top+.38,z);o.add(light);
 }
 o.add(b.build({name:'Astronomical coffers, column bands and supported ritual braziers'}));
 return o;
}
