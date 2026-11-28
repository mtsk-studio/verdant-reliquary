import * as T from 'three';
import {layer} from '../core/layer.js';
import {batch, mesh, stones, surface} from '../core/geometry.js';
import {fbm} from '../core/noise.js';
import {hash} from '../core/rng.js';
import {isCeremonial, isWet} from '../layout.js';

export async function build({ground, materials: m, rng, site, preset, seed}) {
  const result = layer('terrain');
  const {object} = result;
  const cells = preset.terrain;
  const g = new T.PlaneGeometry(220, 220, cells, cells).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  mesh(object, g, m.earth);
  const road = [];
  for (let z = 14; z < 54; z += .96) {
    for (let i = -2; i <= 2; i++) {
      if (rng.next() < .11) continue;
      const x = i * 1.16 + rng.between(-.11, .11);
      road.push({p: [x, ground(x,z) + .13, z], s: [rng.between(.94,1.13), .24, rng.between(.78,.94)],
        r: [rng.between(-.04,.04), rng.between(-.09,.09), 0],
        color: rng.pick(['#c9c5a9','#a7b1a1','#d1c9b6','#8b997e'])});
    }
  }
  stones(object, m.basalt, road);
  const rocks = [];
  const talus = new T.IcosahedronGeometry(1, 1);
  const rp = talus.attributes.position;
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i);
    const d = .84 + fbm((x+y)*3.7, (z-y)*3.7, hash(seed)) * .38;
    rp.setXYZ(i,x*d,y*d,z*d);
  }
  talus.computeVertexNormals();
  for (let i = 0; i < 310; i++) {
    const x = rng.between(-95, 95), z = rng.between(-92, 89);
    if (isCeremonial(x,z)) continue;
    const r = rng.between(.24, 2.8) * (isWet(x,z,.85) ? .54 : 1);
    rocks.push({p:[x, ground(x,z),z], s:[r*1.4,r,r*.84],
      r:[rng.between(-.3,.3),rng.between(0,6.28),rng.between(-.4,.4)],
      color:rng.pick(['#9d9e82','#686b53','#a8ac9f','#b0b18e'])});
  }
  batch(object, talus, m.basalt, rocks, true);

  // Irregular exposed strata form the back of the cascade.
  const [cx,,cz] = site.waterfall;
  const positions=[], uv=[], indices=[];
  const columns=29, rows=17;
  for (let row=0; row<=rows; row++) {
    const v=row/rows, y=-2+v*14.5;
    for (let col=0; col<=columns; col++) {
      const u=col/columns, x=cx+(u-.5)*32;
      const rock=fbm(x*.49,y*.52,hash(seed+':cascade'));
      const z=cz-1.15+(rock-.35)*2.1+Math.abs(x-cx)*.17+Math.cos(v*14)*.31;
      positions.push(x,y+Math.sin(x*.38)*v*.43,z);
      uv.push(u,v);
      if (row<rows && col<columns) {
        const i=row*(columns+1)+col;
        indices.push(i,i+1,i+columns+1,i+1,i+columns+2,i+columns+1);
      }
    }
  }
  mesh(object,surface(positions,uv,indices),m.limestone);
  const strata = [];
  for (let i=0; i<58; i++) {
    const x=cx+rng.between(-14,14), y=rng.between(.3,12.1);
    if (Math.abs(x-cx)<4 && y<11) continue;
    strata.push({p:[x,y,cz-1+Math.abs(x-cx)*.165],
      s:[rng.between(.7,5.4),rng.between(.22,1),rng.between(.6,2.3)],
      r:[.04,rng.between(-.22,.22),rng.between(-.14,.14)],
      color:rng.pick(['#b5b0a2','#8b947b','#686c5c'])});
  }
  stones(object,m.basalt,strata);
  batch(object,talus,m.basalt,Array.from({length:37},(_,i)=>{
    const x=cx+(i-18)*.88;
    return {p:[x,11.3+Math.sin(i*.7)*.36,cz-1.8],s:[2.5,1.7,3]};
  }),true);
  result.anchors.road = site.road;
  result.anchors.cascadeLip = site.cascadeLip;
  result.colliders.push({min:[-33,-2,-12],max:[-9,11,-9.7],name:'cascade wall',realm:'surface'});
  return result;
}
