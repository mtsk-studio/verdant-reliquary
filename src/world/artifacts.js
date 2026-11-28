import * as T from 'three';
import {layer} from '../core/layer.js';
import {block, consolidate, extrusion, mesh, stones} from '../core/geometry.js';

const riverSigns = [
  [[-.43,.45],[-.13,.17],[-.13,-.5],[.31,-.5],[.31,-.17],[.05,.12],[.35,.47]],
  [[-.4,-.41],[-.4,.18],[0,.55],[.4,.18],[.4,-.41]],
  [[-.46,.43],[.46,.43],[.11,.05],[.11,-.5],[-.3,-.15]],
  [[-.42,-.37],[.43,.49],[.43,-.32],[-.28,.33],[-.28,-.52]],
  [[-.41,-.48],[.02,-.07],[.44,-.48],[.44,.34],[.02,.5],[-.42,.34],[-.41,-.48]],
];

function glyph(group,m,x,y,z,id,scale=1) {
  const points=riverSigns[id%riverSigns.length];
  for(let i=1;i<points.length;i++){
    const [ax,ay]=points[i-1], [bx,by]=points[i];
    const sx=x+(ax+bx)*scale/2, sy=y+(ay+by)*scale/2;
    const length=Math.hypot(bx-ax,by-ay)*scale;
    const rotation=[0,0,Math.atan2(by-ay,bx-ax)];
    block(group,m.dark,[sx,sy,z],[length+.022*scale,.073*scale,.028*scale],rotation,false);
    block(group,m.copper,[sx,sy-.038*scale,z+.008*scale],[length,.014*scale,.014*scale],rotation,false);
  }
  block(group,m.bronze,[x-.3*scale,y+.64*scale,z+.009],[.1*scale,.1*scale,.052],[0,0,Math.PI/4]);
}

function guardian(g,m,[x,y,z],i) {
  const body=new T.Group();
  body.position.set(x,y,z);
  body.rotation.y=x<0?.12:-.17;
  g.add(body);
  const s=1+(i%3)*.042;
  body.scale.setScalar(s);
  for (const [tier,w,h,d] of [[.22,3.24,.44,2.75],[.56,2.97,.3,2.57],[.79,2.68,.15,2.24]]) {
    block(body,tier>.25?m.limestone:m.basalt,[0,tier,0],[w,h,d]);
  }
  const silhouette=[[-1.04,0],[-.86,.46],[-.75,1.27],[-1.16,2.23],[-1.21,2.98],[-.86,3.15],
    [-.61,2.92],[.61,2.92],[.86,3.15],[1.21,2.98],[1.16,2.23],[.75,1.27],[.86,.46],[1.04,0]];
  mesh(body,extrusion(silhouette,1.14,.09),m.basalt,[0,.88,0]);
  for(const side of [-1,1]){
    block(body,m.carved,[side*.89,3.26,.58],[.44,.91,.24],[0,0,side*-.23]);
    mesh(body,extrusion([[-.23,-.53],[.22,-.46],[.29,.51],[-.28,.34]],.33,.05),
      m.limestone,[side*.8,2.34,.65],[1,1,1],[0,0,side*.17]);
    block(body,m.basalt,[side*.46,1.19,.64],[.61,.63,.7]);
  }
  const head=[[-.62,-.26],[-.51,-.7],[-.19,-.88],[.19,-.88],[.51,-.7],[.62,-.26],
    [.59,.65],[.26,.93],[-.26,.93],[-.59,.65]];
  mesh(body,extrusion(head,1.07,.075),m.limestone,[0,4.51,0]);
  for(const x of [-.39,.39]){
    block(body,m.dark,[x,4.63,.604],[.38,.19,.03],[0,0,x*.35],false);
    block(body,m.copper,[x,4.638,.629],[.154,.043,.03]);
    block(body,m.basalt,[x,4.82,.633],[.41,.14,.18],[0,0,x*.4]);
    block(body,m.carved,[x*1.46,4.38,.611],[.17,.39,.09],[0,0,x]);
  }
  mesh(body,extrusion([[-.14,0],[0,.62],[.14,0]],.33,.015),m.carved,[0,4.18,.68]);
  block(body,m.dark,[0,4.05,.625],[.35,.066,.04],[0,0,-.065]);
  mesh(body,new T.OctahedronGeometry(.48),m.copper,[0,5.59,.013],[.54,1.7,1.1]);
  mesh(body,new T.OctahedronGeometry(.59),m.copper,[0,2.88,.745],[.81,1.16,.37]);
  glyph(body,m,0,1.96,.644,i,.61);
  const face=[x,4.6*s,z+.62];
  return face;
}

export async function build({materials:m,site,rng}) {
  const result=layer('artifacts'),g=result.object;
  const [ix,iy,iz]=site.inscription;
  block(g,m.carved,[ix,iy+.29,iz-.12],[1.12,1.7,.21]);
  block(g,m.dark,[ix,iy+.61,iz+.001],[.067,1.22,.023],[0,0,-.09],false);
  for(let i=0;i<3;i++) glyph(g,m,ix,iy+i*.47,iz+.017,i,.42);
  result.anchors.inscription=site.inscription;
  result.anchors.guardianFaces=site.guardians.map((p,i)=>guardian(g,m,p,i));
  const tablet=new T.Group();
  tablet.position.fromArray(site.tablet);
  tablet.rotation.set(-.36,.24,.14);
  g.add(tablet);
  mesh(tablet,extrusion([[-.92,-.67],[.81,-.57],[.89,.56],[.53,.84],[-.78,.75]],.29,.052),m.wet);
  block(tablet,m.dark,[0,.06,.144],[1.49,1.06,.03],undefined,false);
  block(tablet,m.carved,[0,.06,.17],[1.39,.98,.032],undefined,false);
  for(let row=0;row<2;row++) for(let i=0;i<4;i++) glyph(tablet,m,-.51+i*.34,-.17+row*.43,.213,row*2+i,.32);
  const tiles=[];
  for(let j=-12;j<=12;j++) for(let i=-25;i<=25;i++) {
    const x=j*.132, z=17+i*.142, ring=Math.hypot(x,(z-17)*.53);
    if(rng.next()<.105) continue;
    const pattern=Math.floor(ring*6.7)%3;
    tiles.push({p:[x,-.043,z],s:[.116,.09,.124],r:[0,rng.between(-.09,.09),0],
      color:rng.pick(pattern===1?['#71bdae','#43998f','#65988a']:['#deb781','#bbb997','#818974'])});
  }
  stones(g,m.carved,tiles,false);
  for(let i=0;i<9;i++){
    const z=-3.5-i*1.37;
    for(const x of [-3.2,3.2]){
      block(g,m.bronze,[x,3.67,z],[.52,.2,.53]);
      block(g,m.amber,[x,3.782,z],[.31,.049,.29]);
    }
  }
  for(const z of [-3.85,-8.5,-13.2]) {
    const light=new T.PointLight('#ffd29b',41,8.8,2);
    light.position.set(0,5.5,z);
    g.add(light);
  }
  consolidate(g);
  result.anchors.tablet=site.tablet;
  return result;
}
