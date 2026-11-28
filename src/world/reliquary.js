import * as T from 'three';
import {layer} from '../core/layer.js';
import {block, consolidate, extrusion, mesh, stones} from '../core/geometry.js';

const sides=8;
function oct(top,bottom,h) {
  return new T.CylinderGeometry(top,bottom,h,sides,1,false,Math.PI/8);
}

export async function build({materials:m,site,rng}) {
  const result=layer('reliquary'), g=result.object;
  const [cx,base,cz]=site.chamber;
  const drums=[
    [12.4,12.4,.56,-.28,m.basalt],[11.5,11.9,.21,.03,m.limestone],
    [4.5,5.15,.32,.24,m.dark],[3.75,4.27,.26,.52,m.wet],
    [2.8,3.34,.23,.76,m.carved],[1.65,2.45,.29,1.0,m.basalt],
    [1.07,1.51,.26,1.25,m.limestone],[.81,1.02,.54,1.64,m.dark]
  ];
  for(const [top,bottom,h,y,mat] of drums) mesh(g,oct(top,bottom,h),mat,[cx,base+y,cz]);
  const inlay=[];
  for(let j=0;j<8;j++){
    const a=(j+.5)*Math.PI/4;
    const wall=new T.Group();
    wall.position.set(cx+Math.sin(a)*10.3,base,cz+Math.cos(a)*10.3);
    wall.rotation.y=a;
    g.add(wall);
    block(wall,m.dark,[0,3.45,.15],[8.82,6.94,.88]);
    for(const x of [-3.42,-1.92,1.92,3.42]) {
      block(wall,m.basalt,[x,2.7,-.58],[.53,5.6,.71]);
      block(wall,m.carved,[x,4.97,-.92],[.72,.62,.57]);
      for(let k=0;k<4;k++) block(wall,m.limestone,[x,5.34+k*.19,-1-k*.135],[.83+k*.06,.19,.61]);
    }
    mesh(wall,extrusion([[-1.25,0],[-1.25,3.06],[0,4.12],[1.25,3.06],[1.25,0],
      [1.02,0],[1.02,2.93],[0,3.76],[-1.02,2.93],[-1.02,0]],.35,.04),m.carved,[0,0,-.39]);
    block(wall,m.copper,[0,2.57,-.34],[.17,2.52,.17]);
    for(const x of [-2.9,2.9]) {
      block(wall,m.bronze,[x,1.65,-.94],[.54,.38,.53]);
      block(wall,m.amber,[x,1.88,-.95],[.32,.045,.29]);
    }
  }
  for(let j=0;j<7;j++) {
    const radius=11.2-j*1.28;
    const roof=new T.CylinderGeometry(radius-1.29,radius,.525,8,1,true,Math.PI/8);
    // The roof frusta face the chamber. Flip the winding so the visible face receives light.
    const index=roof.index.array;
    for(let i=0;i<index.length;i+=3) [index[i+1],index[i+2]]=[index[i+2],index[i+1]];
    roof.computeVertexNormals();
    const y=base+6.54+j*.51;
    mesh(g,roof,j%2?m.carved:m.basalt,[cx,y,cz]);
    for(let k=0;k<8;k++){
      const a=(k+.5)*Math.PI/4;
      block(g,j%2?m.basalt:m.copper,[cx+Math.sin(a)*(radius-.88),y-.19,cz+Math.cos(a)*(radius-.88)],
        [(radius-.54)*.78,.105,.18],[0,a,0]);
    }
  }
  mesh(g,oct(2.42,2.42,.24),m.carved,[cx,base+9.92,cz]);
  for(const radius of [5.15,5.6,7.12,8.31]) for(let j=0;j<64;j++) {
    const a=j/64*Math.PI*2;
    inlay.push({p:[cx+Math.sin(a)*radius,base+.17,cz+Math.cos(a)*radius],s:[.16,.035,.19],
      r:[0,a,0],color:rng.pick(['#89c6af','#3f7566','#d7a76d'])});
  }
  stones(g,m.copper,inlay,false);
  for (const a of [1,2.62,4.19,5.77]) {
    const warm=new T.PointLight('#ffac74',85,14,2);
    warm.position.set(cx+Math.sin(a)*7.6,base+2.4,cz+Math.cos(a)*7.6);
    g.add(warm);
  }
  const fill=new T.PointLight('#b7d7b7',120,17,2);
  fill.position.set(cx-2,base+6,cz+2);
  g.add(fill);
  const artifact = new T.Group();
  artifact.position.fromArray(site.artifact);
  artifact.rotation.y=.3;
  g.add(artifact);
  const shell = new T.Group();
  artifact.add(shell);
  const core = mesh(shell,new T.IcosahedronGeometry(.43,1),m.copper,[0,0,0],[.8,1.45,.8]);
  core.userData.keep=true;
  const seam=mesh(shell,new T.TorusGeometry(.345,.013,6,36),m.cyan,[0,0,0],[1,1,1],[Math.PI/2,0,0],false);
  seam.userData.keep=true;
  for(let i=0;i<5;i++) {
    const ring=mesh(shell,new T.TorusGeometry(.75+i*.084,.034+(i%2)*.015,7,48),
      i%2?m.bronze:m.copper,[0,0,0],[1,1,1],[.31*i,.62*i,.77*i]);
    ring.userData.keep=true;
  }
  const cold=new T.PointLight('#75e7cf',11,6,2);
  artifact.add(cold);
  consolidate(g);
  result.update=(t,interior)=>{
    g.visible=interior;
    shell.rotation.y=t*.15;
    shell.position.y=Math.sin(t*.69)*.038;
    cold.intensity=11+Math.sin(t*1.37)*.9;
  };
  g.visible=false;
  result.anchors.artifact=site.artifact;
  result.colliders.push({min:[-1.18,-12.64,-16.18],max:[1.18,-9.77,-13.82],name:'artifact assembly',realm:'underground'});
  result.ambientVolumes.push({center:[cx,base+4,cz],size:[20,8,20],density:.017,color:'#697d61'});
  return result;
}
