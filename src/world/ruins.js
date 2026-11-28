import * as T from 'three';
import {layer} from '../core/layer.js';
import {block, consolidate, mesh, stones, extrusion} from '../core/geometry.js';

function pier(g,m,x,y,z,h,rotation=0) {
  const cap = h>3.5;
  block(g,m.basalt,[x,y+.29,z],[1.65,.57,1.43],[0,rotation,0]);
  block(g,m.limestone,[x,y+.63,z],[1.28,.19,1.19],[0,rotation,0]);
  mesh(g,new T.CylinderGeometry(.48,.61,h-.83,6),m.carved,[x,y+(h+.74)/2,z],[1,1,1],[0,rotation,0]);
  if (cap) {
    block(g,m.basalt,[x,y+h-.12,z],[1.12,.36,1.01],[0,rotation,0]);
    block(g,m.limestone,[x,y+h+.12,z],[1.57,.22,1.46],[0,rotation,0]);
  }
}

export async function build({materials:m, site, ground, rng}) {
  const result=layer('ruins'),g=result.object;
  for(const x of [-2.7,2.7]) {
    pier(g,m,x,-.18,22.05,x<0?4.45:4.78);
    block(g,m.carved,[x,2.14,22.45],[1.25,2.7,.32]);
  }
  mesh(g,extrusion([[-3.6,0],[-3.6,.8],[-1.43,1.13],[.05,1.54],[3.55,1.07],[3.55,.12],[.08,.68]],.84,.07),
    m.basalt,[0,4.3,22.04]);
  for(let i=-5;i<=5;i++)
    block(g,i%3?m.limestone:m.copper,[i*.52,4.88+(.44-Math.abs(i)*.062),22.53],[.38,.19,.13],[0,0,i*.025]);

  const pillars=[], pavers=[];
  for(let j=0;j<11;j++) {
    const z=3.05-j*1.98;
    for(const x of [9.15,12.64]) {
      const y=3.11;
      if(j!==6 || x<10) {
        const h=(j===8&&x>10)?2.2:4.16;
        pier(g,m,x,y,z,h,x>10?.11:0);
        if(j<6 || j>8) block(g,m.basalt,[x,y+4.42,z-.97],[1.24,.44,2.0]);
        result.colliders.push({min:[x-.53,y,z-.53],max:[x+.53,y+h,z+.53],name:'passage pier',realm:'surface'});
      }
      if(j<5 || j===9) block(g,m.limestone,[10.9,y+4.77,z],[4.38,.35,1.87]);
      pillars.push([x,y+4.4,z]);
    }
    for(let i=0;i<4;i++) pavers.push({p:[9.72+i*.79,3.04,z],s:[.76,.29,1.92],
      color:rng.pick(['#aeb7a2','#868f80','#c9c2ad'])});
  }
  block(g,m.basalt,[10.81,1.48,-7.45],[4.27,2.67,22]);
  stones(g,m.wet,pavers);

  // Engaged piers, a recessed drainage band and lamps articulate the inner side.
  for(let i=0;i<10;i++){
    const z=1.9-i*1.98;
    block(g,m.carved,[9.93,4.78,z],[.55,3.13,.52]);
    block(g,m.dark,[10.18,5.62,z],[.15,.82,1.5],undefined,false);
    for(let j=-2;j<=2;j++) {
      block(g,j%2?m.copper:m.limestone,[10.269,5.62,z+j*.211],[.076,.28,.14],[.43,0,0]);
    }
    if(i%2===1){
      block(g,m.bronze,[10.15,4.02,z+.61],[.52,.29,.46]);
      block(g,m.amber,[10.26,4.207,z+.61],[.18,.062,.21]);
    }
  }
  for(const z of [.9,-5.65,-12.9,-16.5]){
    const lamp=new T.PointLight('#ffc275',28,5.8,2);
    lamp.position.set(10.53,4.35,z);
    g.add(lamp);
  }
  mesh(g,extrusion([[-1.45,0],[-1.45,2.63],[0,4.1],[1.45,2.63],[1.45,0],
    [1.22,0],[1.22,2.48],[0,3.69],[-1.22,2.48],[-1.22,0]],.47,.06),
    m.carved,[10.89,3.16,-17.58]);
  // A causeway across the eastern flood basin and two shattered archive courts.
  for(let i=0;i<18;i++) {
    const x=9+i*1.16, y=-.21+Math.sin(i/17*Math.PI)*.8;
    block(g,m.wet,[x,y-.28,16.8],[1.17,.54,3.15]);
    for(const z of [15.26,18.36]) if(i%3!==1) block(g,m.limestone,[x,y+.04,z],[1.04,.17,.35]);
    if(i%4===0) for(const z of [15.36,18.23]) block(g,m.carved,[x,y+.42,z],[.34,.83,.4]);
  }
  for(let j=0;j<9;j++) {
    const z=2.05+j*1.51;
    for(const x of [26.8,31.2]) {
      const y=Math.min(-.83,ground(x,z)+.1);
      const h=rng.between(.7,3.7);
      pier(g,m,x,y,z,h,rng.between(-.17,.17));
      if (j>4&&x>28) block(g,m.wet,[x+.83,-.94,z],[1.78,.42,1.43],[.13,.24,.19]);
    }
    if(j<6) block(g,m.wet,[29,-1.65,z],[6,.33,1.44]);
  }
  for(let i=0;i<32;i++) {
    const x=rng.between(25,34),z=rng.between(3,25), y=ground(x,z);
    block(g,i%4?m.wet:m.algae,[x,y+.19,z],[rng.between(.4,1.6),.48,rng.between(.37,1.73)],[.2,rng.between(-3,3),.16]);
  }
  for(let i=0;i<7;i++) {
    const x=-28+i*2.6,z=-13-Math.sin(i)*.64;
    const h=rng.between(1.3,3.2);
    pier(g,m,x,11.72,z,h);
    if(i<5) block(g,m.wet,[x,11.62,z+1.03],[2.56,.28,2.24]);
  }
  consolidate(g);
  result.anchors.passage=site.passage;
  result.anchors.passageVines=pillars;
  result.anchors.archiveBridge=[18,0.5,16.8];
  return result;
}
