import * as T from 'three';
import {layer} from '../core/layer.js';
import {block, consolidate, extrusion, mesh, stones} from '../core/geometry.js';

const oct = (top, base, h) => new T.CylinderGeometry(top, base, h, 8, 1, false, Math.PI/8);
const angle = Math.PI / 4;

function corbels(g,m,x,y,z) {
  for (let s=0; s<5; s++) {
    block(g,s%2 ? m.basalt:m.limestone,[x,y+s*.21,z+s*.105],[1.5+s*.13,.18,.68+s*.2]);
    for (const dx of [-.47,0,.47]) {
      block(g,m.dark,[x+dx,y+s*.21,z+.34+s*.195],[.09,.155,.09],[0,0,.24]);
    }
  }
  mesh(g,new T.OctahedronGeometry(.37),m.copper,[x,y-.21,z+.49],[1,1.1,.28]);
}

function vault(g,m,x,y,z,width,height,depth) {
  const profile = [[-width*.5,0],[-width*.5,height*.52],[-width*.31,height*.83],
    [0,height],[width*.31,height*.83],[width*.5,height*.52],[width*.5,0],
    [width*.39,0],[width*.39,height*.49],[width*.24,height*.72],[0,height*.85],
    [-width*.24,height*.72],[-width*.39,height*.49],[-width*.39,0]];
  mesh(g,extrusion(profile,depth,.055),m.limestone,[x,y,z]);
}

export async function build({materials:m, site, rng}) {
  const result=layer('sanctuary'), g=result.object;
  for (let i=0;i<5;i++) {
    const w=22-i*.65, d=24-i*.5, y=.02+i*.61;
    block(g,i%2?m.basalt:m.limestone,[0,y,-12],[w,.63,d]);
  }
  const steps=[];
  for(let i=0;i<16;i++) {
    const z=12.65-i*.745, y=(i+1)*.193;
    block(g,i%3?m.basalt:m.limestone,[0,y-.82,z],[8.15,1.64,1.04]);
    for(let j=-2;j<=2;j++) steps.push({p:[j*1.53,y+.018,z+.075],s:[1.49,.16,.86],
      color:rng.pick(['#e5debe','#bbbfa9','#d2c8a7','#848e7d'])});
    for(const side of [-1,1]) {
      block(g,m.basalt,[side*4.6,y+.16,z],[.95,.62,.87]);
      if(i%3===0) block(g,m.limestone,[side*4.6,y+.54,z],[1.06,.16,.57]);
    }
  }
  stones(g,m.wet,steps);
  for (const s of [-1,1]) {
    block(g,m.dark,[s*6.65,5.2,-11],[6.5,4.5,16]);
    for(let row=0; row<9; row++) {
      const b=[];
      for(let i=0; i<7; i++) {
        const x=s*(3.9+(i+.5*(row%2))*.91);
        b.push({p:[x,3.34+row*.51,-2.13],s:[.86,.48,.75],
          color:rng.pick(['#b2b4a0','#e1dac3','#a8af97','#c7c4af'])});
      }
      stones(g,row%4===0?m.limestone:m.basalt,b);
    }
    for(const x of [4.25,7.8,9.5].map(i=>s*i)) {
      block(g,m.basalt,[x,6.92,-1.75],[1.2,7.9,1.33]);
      for(let i=-2;i<=2;i++) block(g,m.carved,[x+i*.17,7.17,-1.039],[.09,6.46,.155]);
      for(const [y,w] of [[3.36,1.53],[3.65,1.33],[10.48,1.68],[10.72,1.4]]) {
        block(g,m.limestone,[x,y,-1.75],[w,.22,1.52]);
      }
      corbels(g,m,x,11.05,-1.58);
    }
    block(g,m.dark,[s*8.77,12.4,-11.8],[4.15,.67,19]);
    for(let i=0;i<5;i++) {
      block(g,i%2?m.limestone:m.basalt,[s*(8.85-i*.18),12.9+i*.4,-11.9],
        [4.6-i*.56,.46,19.9-i*.55]);
    }
  }

  for (const z of [-.94,-3.05,-5.6,-8.3,-11.1,-14.2]) vault(g,m,0,3.07,z,8.0,8.8,.83);
  block(g,m.dark,[0,5,-17],[7.2,5.8,1.1]);
  const innerTiles=[];
  for(let ix=-5;ix<=5;ix++) for(let iz=0;iz<21;iz++){
    innerTiles.push({p:[ix*.61,3.1,-.9-iz*.76],s:[.58,.13,.73],
      color:(ix+iz)%5===0?'#799286':'#a7ab9a'});
  }
  stones(g,m.wet,innerTiles);
  for(let k=0;k<4;k++) {
    const width=22-k*2.7;
    block(g,k%2?m.basalt:m.limestone,[0,12.37+k*.55,-9.4],[width,.45,20-k*1.1]);
    block(g,m.dark,[0,12.65+k*.55,-9.4],[width-.38,.22,19.6-k*1.1]);
  }

  // Eight-sided observatory. Layered rings frame deep, recessed facets.
  const tz=-16.8;
  for(const [y,h,top,bottom,mat] of [
    [15.15,1.1,8.9,9.8,m.basalt],[15.84,.25,9.15,9.23,m.limestone],
    [17.14,2.45,7.75,8.43,m.dark],[18.55,.44,8.92,8.45,m.limestone],
    [19.25,.9,7.65,8.45,m.basalt],[20.13,.31,7.63,8.17,m.limestone],
    [21.62,2.66,6.05,7.02,m.dark],[23.03,.32,7.15,6.9,m.limestone],
    [23.79,1.14,5.5,6.83,m.basalt],[24.48,.28,5.44,5.97,m.limestone],
    [25.3,1.42,4.05,5.16,m.copper],[26.2,.3,3.88,4.66,m.limestone],
    [26.85,1,2.55,3.85,m.basalt],[27.46,.26,2.43,2.96,m.copper]
  ]) mesh(g,oct(top,bottom,h),mat,[0,y,tz]);
  for(let i=0;i<8;i++) {
    const a=i*angle, sn=Math.sin(a), cs=Math.cos(a);
    for(const [radius,y,h] of [[7.69,17.17,2.26],[6.11,21.5,2.51]]) {
      const facet = new T.Group();
      facet.position.set(sn*radius,y,tz+cs*radius);
      facet.rotation.y=a;
      g.add(facet);
      for(const j of [-2,-1,0,1,2]) {
        block(facet,j===0?m.copper:m.carved,[j*.93,0,.08],[j===0?.31:.46,h,.68]);
        block(facet,m.limestone,[j*.93,h*.48,.17],[.68,.21,.72]);
        if(j!==0) block(facet,m.dark,[j*.93,0,.46],[.12,h*.74,.05]);
      }
      mesh(facet,new T.OctahedronGeometry(.57),m.bronze,[0,.13,.48],[1,1.16,.4]);
    }
  }
  mesh(g,new T.TorusGeometry(1.57,.115,8,24),m.bronze,[0,28.62,tz],[1,1,1]);
  mesh(g,new T.OctahedronGeometry(.83),m.copper,[0,28.65,tz],[.7,1.4,.7]);
  for(let i=-9;i<=9;i++) {
    if ((i+11)%5===0) continue;
    block(g,m.carved,[i*.96,12.29,.87],[.84,.65,.3]);
    block(g,m.dark,[i*.96,12.28,1.045],[.084,.48,.06],[0,0,.35]);
  }

  for(let n=0;n<28;n++) {
    const x=rng.between(-13,-9), z=rng.between(-5,4);
    block(g,n%3?m.basalt:m.limestone,[x,rng.between(.15,1.3),z],
      [rng.between(.3,1.8),rng.between(.27,.8),rng.between(.4,2)],[.12,rng.between(-3,3),-.2]);
  }
  consolidate(g);
  Object.assign(result.anchors,{entrance:site.entrance,capital:site.capital,tower:site.tower,
    rootMasonry:[[-10,.48,3],[-8,.45,12],[-8.3,.25,17]]});
  result.colliders.push(
    {min:[-10,3,-17],max:[-4.12,12,-1.2],name:'west sanctuary',realm:'surface'},
    {min:[4.12,3,-17],max:[10,12,-1.2],name:'east sanctuary',realm:'surface'},
    {min:[-10.4,0,-23],max:[10.4,2.78,-.45],name:'sanctuary base',realm:'surface'},
    {min:[-9,14,-25.5],max:[9,27.6,-8],name:'observatory',realm:'surface'}
  );
  return result;
}
