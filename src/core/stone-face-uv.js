// Face coordinates packed into existing UV channels for stone materials.
// No new per-vertex arrays survive merging. A per-primitive 5-bit tone
// remains constant, while projected face coordinates interpolate smoothly.
export function encodeStoneFaceUV(g,seed=0){
 if(g.userData.stoneUV)return g;
 g.computeBoundingBox();
 const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,b=g.boundingBox;
 const lo=[b.min.x,b.min.y,b.min.z],sz=[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z];
 const code=2+2*(Math.abs(seed|0)%32);
 if(!uv||!n||g.index)throw new Error('stone face UV requires clean nonindexed geometry');
 for(let i=0;i<p.count;i+=3){
  const a=[0,0,0];
  for(let k=0;k<3;k++){a[0]+=n.getX(i+k);a[1]+=n.getY(i+k);a[2]+=n.getZ(i+k);}
  const axis=Math.abs(a[0])>=Math.abs(a[1])&&Math.abs(a[0])>=Math.abs(a[2])?0:Math.abs(a[1])>=Math.abs(a[2])?1:2;
  const j=axis===0?2:0,k=axis===1?2:1;
  for(let q=0;q<3;q++){const idx=i+q,v=[p.getX(idx),p.getY(idx),p.getZ(idx)];uv.setXY(idx,code+Math.max(0,Math.min(.9999,(v[j]-lo[j])/Math.max(1e-7,sz[j]))),Math.max(0,Math.min(.9999,(v[k]-lo[k])/Math.max(1e-7,sz[k]))));}
 }
 uv.needsUpdate=true;g.userData.stoneUV=true;return g;
}
