// Side-facing ceremonial registers. Reliefs are physically modeled in a local
// facade coordinate system and then transformed onto each terrace side.
import {glyphPanel,solarMedallion} from './stonecraft.js';
import {taperTube,blade} from './botany.js';
export function sideRegisters(ctx){
 const {THREE,M,geom,L}=ctx,all=new geom.Builder(),r=ctx.rng('side facade r22'),z=L.sanctuary.z;
 for(let level=0;level<5;level++){
  const w=60-level*9,d=49-level*7,y=5.8+level*3.4;
  for(const side of [-1,1]){
   const b=new geom.Builder(),len=d-2.5;
   const box=(m,w,h,d,x,y,z,rot=[0,0,0],v=.03)=>b.box(m,w,h,d,[x,y,z],rot,v);
   // Three continuous bands with irregular stone inserts, not identical badges.
   box(M.basalt,len,.29,.44,0,.27,.02);
   box(M.limestone,len,.17,.56,0,.52,.05);
   box(M.basalt,len,.24,.42,0,2.73,.04);
   box(M.limestone,len,.17,.57,0,2.96,.09);
   const n=Math.max(3,Math.round(len/3.15)),cw=len/n;
   for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*cw;
    if(r.chance(.13))continue;
    box(M.basalt,cw-.16,1.56,.17,x,1.53,.08);
    box(M.limestone,cw-.29,1.33,.095,x,1.53,.19);
    if(i%3===0)solarMedallion(ctx,b,x,1.53,.25,.54,M.wet);
    else if(i%3===1){
     // stepped interlocking spiral in a deeply inset stone field.
     const s=.46;
     for(const sign of [-1,1]){
      const xx=x+sign*.48;
      for(let j=0;j<3;j++){
       box(M.basalt,s*(1-j*.28),.085,.10,xx+sign*j*.075,1.24+j*.18,.28);
       box(M.basalt,.085,.23-j*.035,.10,xx+sign*(.22-j*.057),1.34+j*.18,.28);
      }
     }
     box(M.paint,.15,.68,.11,x,1.53,.30);
    }else{
      for(let j=0;j<4;j++){
       box(j%2?M.paint:M.ochre,.25,.63,.11,x+(j-1.5)*.31,1.53,.27,[0,0,.48],.015);
      }
    }
    if(r.chance(.55))box(M.paint,cw*.65,.085,.10,x,2.43,.13);
    // Faded ochre survives in sheltered upper recesses.
    if(r.chance(.25))box(M.ochre,cw*.42,.12,.12,x,2.23,.13);
   }
   const t=geom.mat4([side*(w/2+.87),y,z],[0,side*Math.PI/2,0]);
   all.addBuilder(b,t);
  }
 }
 // Summit side ornament: long stepped recessed frames and stone lintel supports.
 for(const side of [-1,1]){
  const b=new geom.Builder();
  for(let i=0;i<3;i++){
   const x=-3.4+i*3.4;
   b.box(M.basalt,2.64,5.55,.28,[x,4.35,.04],[0,0,0],.075);
   b.box(M.limestone,2.22,4.96,.16,[x,4.35,.20],[0,0,0],.045);
   for(let j=0;j<3;j++)glyphPanel(ctx,b,{x,y:2.9+j*1.35,z:.29,w:1.93,h:1.10,seed:200+i*10+j});
   b.box(M.basalt,2.73,.33,.55,[x,7.38,.19],[0,0,0],.06);
  }
  all.addBuilder(b,geom.mat4([side*13.04,23.1,z],[0,side*Math.PI/2,0]));
 }
 return all.build({name:'Side facade sculpted registers'});
}
