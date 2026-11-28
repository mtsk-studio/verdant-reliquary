import {layer} from '../core/layer.js';
import {branch, consolidate, mesh} from '../core/geometry.js';

export async function build({materials:m,site,ground,rng}) {
  const result=layer('roots'),g=result.object;
  const layouts=[
    {tree:site.tree,ends:[[-8.25,.25,16.7],[-5.5,.21,19.4],[-7.1,.24,12.8],[-15.6,-.19,23.3],[-17.4,-.94,11.7],[-11,.11,8.7]]},
    {tree:site.secondTree,ends:[[6.67,.17,26],[8.2,.42,21.7],[17.7,-.2,25.4],[16.5,.48,33],[8.85,.23,33]]}
  ];
  for(const {tree:[x,,z],ends} of layouts) {
    const y=ground(x,z);
    for(const [ex,ey,ez] of ends) {
      const dx=ex-x,dz=ez-z;
      const points=[[x,y+1.8,z],[x+dx*.28,y+1.01,z+dz*.23],
        [x+dx*.58,Math.max(ground(x+dx*.58,z+dz*.62)+.18,ey+.31),z+dz*.62],
        [ex+(rng.next()-.5)*.64,ey,ez]];
      mesh(g,branch(points,[.75,.68,.32,.05],11,24),m.root);
      for(let j=0;j<2;j++) {
        const a=points[2];
        const e=[ex+rng.between(-1.7,1.7),0,ez+rng.between(-2,2)];
        e[1]=ground(e[0],e[2])-.11;
        const mid=[(a[0]+e[0])*.5,0,(a[2]+e[2])*.5];
        mid[1]=ground(mid[0],mid[2])+.09;
        mesh(g,branch([a,mid,e],[.15,.09,.018],7,11),m.root);
      }
    }
  }
  result.finalize=({anchors})=>{
    for(const [x,y,z] of anchors.rootMasonry || []) {
      mesh(g,branch([[-11.8,ground(-11.8,16.9)+1,16.9],[-10.8,ground(-10.8,13)+.21,13],
        [(x-10.5)/2,ground((x-10.5)/2,(z+13)/2)+.16,(z+13)/2],[x,y+.14,z]],
        [.23,.30,.15,.027],8,30),m.root);
    }
    consolidate(g);
  };
  result.anchors.ancientRoot=[-8.74,.49,16.84];
  return result;
}
