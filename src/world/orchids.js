// Original epiphytic orchid: curved, ruffled parametric petals, raised column,
// veined labellum, branching inflorescence and thin water beads.
import {taperTube,blade} from './botany.js';
import {leafBlade} from './mature-tree.js';
export function petalPoint(t,u,{length=.35,width=.17,curve=.055,lip=false,side=false}={}){
 const env=Math.pow(Math.max(0,Math.sin(Math.PI*t)),lip?.48:.64),edge=Math.pow(Math.abs(u),6);
 const fold=(.5+.5*Math.sin(t*38+u*4))*.017*edge*env;
 const w=width*env*(1+.09*Math.sin(t*8)+(lip?.13*Math.sin(t*25):.043*Math.sin(t*24+u*.6)));
 return [u*w+(side?.045*Math.sin(t*Math.PI)*length:0),t*length-edge*length*.045*Math.sin(t*Math.PI),
 curve*Math.sin(t*Math.PI)-u*u*w*.33+fold+(lip?.11*Math.sin(t*2.7)+.035*Math.sin(t*8)*edge:.012*Math.sin(t*13)*Math.sin(u*3)*env)];
}
export function petal(THREE,opts={}){
 const {lip=false}=opts,p=[],c=[],uv=[],ix=[],rings=64,across=48;
 const pale=new THREE.Color(lip?0xcc5a89:0xf3dcd5),deep=new THREE.Color(lip?0x7c285c:0xc66d93),gold=new THREE.Color(0xf6c665),v=new THREE.Color();
 for(let j=0;j<=rings;j++){
  const t=j/rings;
  for(let k=0;k<=across;k++){
   const u=k/across*2-1,edge=Math.pow(Math.abs(u),6),root=Math.exp(-t*6);
   p.push(...petalPoint(t,u,opts));uv.push((u+1)/2,t);
   const vein=Math.pow(Math.max(0,Math.cos(u*21+t*5+Math.sin(t*3)*2)),20)*(.09+.14*root);
   const streak=.07*Math.pow(Math.max(0,Math.cos(u*34+t*3)),12)*Math.sin(t*Math.PI);
   const blush=Math.min(.9,root*.27+edge*.28+vein+streak+.22*Math.pow(t,3));
   v.copy(pale).lerp(deep,blush);if(lip)v.lerp(gold,Math.exp(-t*8)*(.4+.6*Math.exp(-u*u*12)));c.push(v.r,v.g,v.b);
  }
 }
 for(let j=0;j<rings;j++)for(let k=0;k<across;k++){const a=j*(across+1)+k;ix.push(a,a+1,a+across+1,a+1,a+across+2,a+across+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
}
export function surfaceDew(THREE,opts,t,u,radius,mat){
 // Exact parametric location and normal; droplets contact the petal.
 const p=new THREE.Vector3(...petalPoint(t,u,opts)),dt=new THREE.Vector3(...petalPoint(t+.001,u,opts)).sub(p),du=new THREE.Vector3(...petalPoint(t,u+.001,opts)).sub(p);
 const n=du.cross(dt).normalize();if(n.z<0)n.negate();
 const m=new THREE.Mesh(new THREE.SphereGeometry(radius,20,12),mat);
 m.scale.set(1,.88,.70);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n);
 m.position.copy(p).addScaledVector(n,radius*.32);return m;
}
export function orchidCluster(ctx){
 const {THREE,M,geom}=ctx,object=new THREE.Group(),b=new geom.Builder(),r=ctx.rng('orchid natural form v3');
 const wax=ctx.mat.phys({color:0xffffff,vertexColors:true,side:THREE.DoubleSide,roughness:.63,clearcoat:.035,clearcoatRoughness:.64},{
  vertexHead:'varying vec2 vPetal;',vertexWorld:'vPetal=uv;',
  fragHead:'varying vec2 vPetal; float petalH;float pVein;float pWet;',
  fragColor:'float u=2.*vPetal.x-1.;float t=vPetal.y;float bend=u*(1.+.22*sin(t*3.))+sin(t*4.)*.075;float n=n_fbm3(vec3(vPetal*65.,1.),3);float cells=n_fbm3(vec3(vPetal*210.,1.),2);float primary=pow(max(0.,cos(bend*35.+t*4.)),19.);float secondary=pow(max(0.,cos(bend*87.+t*12.+sin(t*14.)*.22)),28.);float micro=1.-smoothstep(.012,.05,abs(fract((t+abs(u)*.23)*69.)-.5));float fade=1.-smoothstep(.006,.022,length(fwidth(vPetal)));float tertiary=pow(max(0.,cos(bend*137.+t*16.+sin(t*24.+u*7.)*.39)),20.);pVein=primary*.64+(secondary*.24+tertiary*.11)*fade;float epi=n_fbm3(vec3(vPetal*vec2(330.,240.),5.),2);float pore=1.-smoothstep(.05,.25,n_worley(vec2(vPetal*vec2(160.,115.))).x);petalH=.075*primary+.027*secondary*fade+.024*cells*fade+.030*n+.009*tertiary*fade+(.018*epi-.013*pore)*fade;float pigment=n_fbm3(vec3(vPetal*vec2(13.,7.),4.),3);float freckles=smoothstep(.20,.40,n_fbm3(vec3(vPetal*vec2(78.,59.),8.),3))*fade;float margin=smoothstep(.72,1.,abs(u));pWet=smoothstep(.04,.31,n)*.35;diffuseColor.rgb*=.91+.23*pigment+.115*n-pVein*.13+(.07*epi-.025*pore)*fade;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.91,.70,.79),freckles*.17);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.04,.84,.93),margin*.18);',
  fragNormal:'normal=n_bumpView(-vViewPosition,normal,petalH,.00078);',
  fragRough:'roughnessFactor=clamp(.63-.16*pWet+.08*pVein,.42,.79);',
  fragLight:'float back=max(0.,dot(normalize(vWNrm),-uSunDir));float thin=.38+.62*smoothstep(.12,.85,vPetal.y);vec3 scatter=diffuseColor.rgb*vec3(1.0,.59,.47);reflectedLight.indirectDiffuse+=scatter*(vec3(.16,.14,.12)+uSunColor*.135*back*thin)*(1.-.34*pVein);'
 });
 const dew=new THREE.MeshPhysicalMaterial({color:0xf5fff8,roughness:.045,metalness:0,transmission:.94,thickness:.008,ior:1.333,clearcoat:.25,clearcoatRoughness:.035});
 const pollen=new THREE.MeshStandardMaterial({color:0xf2c776,roughness:.66}),white=new THREE.MeshStandardMaterial({color:0xf4d5bd,roughness:.52}),purple=new THREE.MeshStandardMaterial({color:0x72224e,roughness:.48});
 const hero=[31.4,1.5,61.1];
 for(let i=0;i<4;i++){
  const scale=i===0?1:r.float(.47,.72),x=hero[0]+(i===0?0:r.float(-.49,.49)),y=hero[1]+(i===0?0:r.float(-.49,.32)),z=hero[2]-(i===0?0:r.float(.11,.29));
  const group=new THREE.Group();group.position.set(x,y,z);group.scale.setScalar(scale);group.rotation.set(r.float(-.07,.09),r.float(-.2,.18),r.float(-.12,.12));
  for(const a of [0,Math.PI*.72,Math.PI*1.28]){
   const opts={length:.36,width:.112,curve:.065},m=new THREE.Mesh(petal(THREE,opts),wax);m.rotation.z=a;m.position.z=-.017;group.add(m);if(i===0&&a===0){for(const [t,u,sz] of [[.44,-.29,.0049],[.64,.18,.0035],[.78,-.12,.0027]])m.add(surfaceDew(THREE,opts,t,u,sz,dew));}
  }
  for(const a of [-Math.PI*.37,Math.PI*.37]){
   const opts={length:.34,width:.158,curve:.086,side:true},m=new THREE.Mesh(petal(THREE,opts),wax);m.rotation.z=a;m.position.z=.016;group.add(m);if(i===0)for(const [t,u,sz] of [[.38,.22,.0038],[.68,-.35,.0054]])m.add(surfaceDew(THREE,opts,t,u,sz,dew));
  }
  // Labellum: a curled broad lower lobe and two smaller cupped lateral lobes.
  const lip=new THREE.Mesh(petal(THREE,{length:.235,width:.103,curve:.075,lip:true}),wax);lip.rotation.z=Math.PI;lip.position.set(0,-.018,.064);group.add(lip);
  for(const side of [-1,1]){
   const m=new THREE.Mesh(petal(THREE,{length:.118,width:.046,curve:.063,lip:true}),wax);m.rotation.set(.43,side*.4,Math.PI+side*.68);m.position.set(side*.018,-.015,.075);group.add(m);
  }
    const columnPath=[[0,.029,.088],[0,.027,.112],[0,.014,.140],[0,-.014,.148]];
  const col=new THREE.Mesh(taperTube(THREE,columnPath,[.017,.024,.021,.011],22,14),white);group.add(col);const columnCap=new THREE.Mesh(new THREE.SphereGeometry(.011,20,14),white);columnCap.position.set(0,-.014,.148);group.add(columnCap);
  for(const side of [-1,1]){
   const ridge=new THREE.Mesh(taperTube(THREE,[[side*.009,-.025,.104],[side*.012,-.043,.125],[side*.020,-.059,.139],[side*.016,-.071,.146]],[.0046,.0058,.0042,.0015],16,8),pollen);group.add(ridge);
  }
  const cap=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),pollen);cap.scale.set(.020,.013,.016);cap.position.set(0,-.014,.151);group.add(cap);
  for(let j=0;j<25;j++){
   const a=j*2.399963,d=.013*Math.sqrt(j/25),m=new THREE.Mesh(new THREE.SphereGeometry(.0015,10,6),purple);m.position.set(Math.cos(a)*d,-.039+Math.sin(a)*d,.135+r.float(-.003,.006));group.add(m);
  }
  b.add(taperTube(THREE,[[31.36,.3,61.04],[31.3,.8,61.06],[x,y-.12,z-.03]],[.024,.017,.006],16,7),M.root);
  object.add(group);
 }
 for(let i=0;i<7;i++)b.add(blade(THREE,14,1.8),M.leaf,geom.mat4([31.36,.44+i*.075,61.02],[-.68,i*2.3,.2],[.9,.85,1]));
 for(let j=0;j<6;j++){const a=j*2.399963;b.add(taperTube(THREE,[[31.36,.48,61.02],[31.36+Math.sin(a)*.12,.34,61.02+Math.cos(a)*.13],[31.36+Math.sin(a)*.23,.08,61.02+Math.cos(a)*.24]],[.011,.009,.003],10,6),M.root);} object.add(b.build({name:'Orchid stems, aerial roots and leaves'}));return object;
}
export function canopyCloseup(ctx){
 const {THREE,M,geom}=ctx,b=new geom.Builder(),r=ctx.rng('canopy hero branch'),o=new THREE.Group();
 b.add(taperTube(THREE,[[33,20,56],[34.5,22.6,57.4],[35.9,24.1,58.7],[37.1,24.2,59.7]],[.34,.19,.064,.012],24,10),M.bark);
 const leaves=[],leafGeo=leafBlade(THREE,{segments:32,across:14,aspect:1.05,curve:.14,serrate:.027,twist:.10});
 // Alternating attached leaves, with open space along the macro lens axis.
 for(let i=0;i<8;i++){
  const t=i/7,x=35.4+t*1.7,y=23.6+t*.6,z=58.3+t*1.4;
  const yaw=i%2?2.20:.35;
  leaves.push(geom.mat4([x,y,z],[r.float(-.24,.16),yaw,r.float(-.10,.10)],[.66,.66,.80]));
 }
 const leaf=geom.instanced(leafGeo,M.leaf,leaves);leaf.customDepthMaterial=M.leafDepth;
 // A few morning droplets rest on the actual interpolated leaf geometry.
 const dewMat=new THREE.MeshPhysicalMaterial({color:0xf7fff9,roughness:.045,transmission:.92,thickness:.009,ior:1.333,clearcoat:.18});
 for(const [k,row,col,rad] of [[6,17,5,.008],[7,20,9,.006],[7,13,6,.0045]]){
  const a=leafGeo.attributes.position,n=leafGeo.attributes.normal,idx=row*15+col;
  const p=new THREE.Vector3().fromBufferAttribute(a,idx),norm=new THREE.Vector3().fromBufferAttribute(n,idx);
  if(norm.y<0)norm.negate();norm.normalize();
  const material=dewMat.clone(),anchor=p.clone().applyMatrix4(leaves[k]);
  ctx.mat.patch(material,{vertexHead:"uniform vec3 uDewAnchor;uniform float uDewFlex;",vertexWorld:"wPos4.xyz+=windOffset(uDewAnchor,uDewFlex);",uniforms:{uDewAnchor:{value:anchor},uDewFlex:{value:.36+.77*row/32}}});
  const m=new THREE.Mesh(new THREE.SphereGeometry(rad,18,12),material);m.scale.set(1,.62,1);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),norm.clone().transformDirection(leaves[k]));
  m.position.copy(p.applyMatrix4(leaves[k])).addScaledVector(norm.transformDirection(leaves[k]),rad*.24);
  o.add(m);
 }
 o.add(b.build({name:'Canopy hero twig'}),leaf);return o;
}
