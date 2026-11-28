// Adapted engineering principle: Golden Temple terrain-forest.js computes
// neighbour/terrain sun exposure before instancing distant forest cards.
// Our tropical canopy uses actual placed crown volumes and sun direction.
export function computeCrownExposure(crowns,sun,ground,{cell=18,reach=72}={}){
 const norm=Math.hypot(sun[0],sun[2]);if(norm<1e-8)return crowns.map(()=>1);
 const dx=sun[0]/norm,dz=sun[2]/norm,slope=sun[1]/norm,hash=new Map();
 const key=(x,z)=>x+','+z;
 for(let i=0;i<crowns.length;i++){
  const c=crowns[i],k=key(Math.floor(c.x/cell),Math.floor(c.z/cell));
  if(!hash.has(k))hash.set(k,[]);hash.get(k).push(i);
 }
 const span=Math.ceil(reach/cell),smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 return crowns.map((t,i)=>{
  const ix=Math.floor(t.x/cell),iz=Math.floor(t.z/cell);let block=0;
  for(let z=-span;z<=span;z++)for(let x=-span;x<=span;x++){
   const alongCell=x*dx+z*dz;if(alongCell<-2||alongCell>span+1)continue;
   for(const j of hash.get(key(ix+x,iz+z))||[]){
    if(i===j)continue;
    const o=crowns[j];if(t.tree!==undefined&&t.tree===o.tree)continue;
    const px=o.x-t.x,pz=o.z-t.z,along=px*dx+pz*dz,perp=Math.abs(px*dz-pz*dx);
    if(along<1||along>reach||perp>o.radius+t.radius*.6)continue;
    const overlap=1-smooth(perp/(o.radius+t.radius*.6));
    const height=o.y+o.halfHeight*Math.sqrt(Math.max(0,1-(perp/(o.radius+t.radius*.6))**2));
    const obscured=smooth((height-(t.y+along*slope)+t.halfHeight*.35)/Math.max(.5,t.halfHeight*1.5));
    block=Math.max(block,overlap*obscured);
   }
  }
  if(ground)for(const d of [24,48,72])block=Math.max(block,smooth((ground(t.x+d*dx,t.z+d*dz)-(t.y+d*slope)+t.halfHeight*.3)/Math.max(.5,t.halfHeight*1.5)));
  return Math.max(.12,1-block);
 });
}
export function crownVolumes(items){
 return items.map(v=>{const e=v.m.elements;return {x:e[12],y:e[13],z:e[14],radius:Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[8],e[9],e[10])),halfHeight:Math.hypot(e[4],e[5],e[6]),tree:v.tree};});
}
