// Runtime-generated leaf spray texture, straight RGBA with deterministic alpha silhouettes.
// No canvas, external textures, or browser-only APIs: also usable by node tests.
export function foliageAtlas(THREE,r,species=0){
 const N=256, palette=[[103,145,62],[77,130,61],[128,155,72]][species%3], data=new Uint8Array(N*N*4);
 function leaf(cx,cy,len,width,angle,tone){
  const ax=Math.cos(angle),ay=Math.sin(angle),bx=-ay,by=ax;
  const rad=Math.ceil(len+width);
  for(let y=Math.max(0,Math.floor(cy-rad));y<Math.min(N,Math.ceil(cy+rad));y++)
   for(let x=Math.max(0,Math.floor(cx-rad));x<Math.min(N,Math.ceil(cx+rad));x++){
    const dx=x+.5-cx,dy=y+.5-cy,t=(dx*ax+dy*ay)/len+.5,u=(dx*bx+dy*by)/width;
    if(t<=0||t>=1)continue;
    const shape=Math.pow(Math.sin(Math.PI*t),species===1?.57:species===2?1.05:.78)*(1+.045*Math.sin(t*26));
    const a=Math.min(1,Math.max(0,(shape-Math.abs(u))*width+.5));if(a<=0)continue;
    const vein=Math.exp(-Math.abs(u)*18)*.14+Math.pow(Math.max(0,Math.cos(t*47-Math.abs(u)*3)),15)*.06;
    const secondary=.042*Math.cos(t*84-Math.abs(u)*8)+.026*Math.sin(x*1.71+y*2.19)+.035*Math.sin(t*121+u*13)*Math.sin(u*19);const edgeShade=.12*Math.pow(Math.abs(u),2);const shade=tone*(.70+.25*Math.sin(t*Math.PI)+.13*u+vein*1.25+secondary-edgeShade);
    const i=(y*N+x)*4;
    if(a*255<data[i+3]*.65)continue;
    data[i]=Math.round(Math.min(255,palette[0]*shade));data[i+1]=Math.round(Math.min(255,palette[1]*shade));data[i+2]=Math.round(Math.min(255,palette[2]*shade));data[i+3]=Math.round(a*255);
   }
 }
 // A spray consists of several opposing leaflet pairs on forked branchlets.
 for(let b=0;b<(species===1?6:species===2?9:7);b++){
  const a=b*2.399963+r.float(-.3,.3),dx=Math.cos(a),dy=Math.sin(a);
  for(let j=1;j<=6;j++){
   const t=j/7,dist=17+80*t;
   for(const side of [-1,1]){
    const angle=a+side*r.float(.55,1.12),l=r.float(24,45)*(1-.35*t),w=l*r.float(species===1?.34:.17,species===1?.44:.29);
    const x=128+dx*dist+Math.cos(angle)*l*.32,y=128+dy*dist+Math.sin(angle)*l*.32;
    leaf(x,y,l,w,angle,r.float(.72,1.28));
   }
  }
 }
 // Flowering tropical sprays: small five-lobed corollas remain visibly
 // smaller than foliage. Pink and gold flowering types share the atlas
 // implementation without recoloring all green leaves.
 if(species>=3){
  for(let b=0;b<55;b++){
   const a=b*2.399963,rad=r.float(22,105),cx=128+Math.sin(a)*rad,cy=128+Math.cos(a)*rad,sz=r.float(3.2,8.3),tone=r.float(.76,1.14),rgb=species===3?[225,149,158]:[240,196,98];
   for(let y=Math.max(0,Math.floor(cy-sz*1.4));y<Math.min(N,Math.ceil(cy+sz*1.4));y++)
    for(let x=Math.max(0,Math.floor(cx-sz*1.4));x<Math.min(N,Math.ceil(cx+sz*1.4));x++){
     const dx=x+.5-cx,dy=y+.5-cy,rr=Math.hypot(dx,dy),shape=sz*(.84+.16*Math.cos(5*Math.atan2(dy,dx)+a)),alpha=Math.max(0,Math.min(1,shape-rr+.5));if(alpha<=0)continue;
     const i=(y*N+x)*4,v=tone*(.82+.18*Math.min(1,rr/sz));for(let k=0;k<3;k++)data[i+k]=Math.round(Math.min(255,rgb[k]*v));data[i+3]=Math.max(data[i+3],Math.round(alpha*255));
    }
  }
 }
 // Bleed nearby foliage RGB into fully transparent texels to prevent black mip fringes.
 for(let i=0;i<data.length;i+=4)if(!data[i+3]){data[i]=89;data[i+1]=126;data[i+2]=52;}
 const tex=new THREE.DataTexture(data,N,N,THREE.RGBAFormat);
 tex.colorSpace=THREE.SRGBColorSpace;tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;tex.anisotropy=4;tex.needsUpdate=true;return tex;
}
// Each crown is a cloud of overlapping leafy sprays with holes, not a solid polygonal ball.
export function foliageCloud(THREE,r,detail=0,species=0){
 const p=[],n=[],uv=[],c=[],idx=[];
 const v=new THREE.Vector3(),right=new THREE.Vector3(),up=new THREE.Vector3(),center=new THREE.Vector3(),normal=new THREE.Vector3();
 const cards=detail?92:43;
 for(let i=0;i<cards;i++){
  const a=i*2.399963+r.float(-.32,.32),y=r.float(-.85,1),rad=Math.sqrt(1-y*y)*r.float(.45,1.0);
  const lobe=1+.18*Math.cos(a*(species===1?5:3)+.7)*Math.sin(y*3.);center.set(Math.cos(a)*rad*lobe,y*(species===2?.94:.72),Math.sin(a)*rad*lobe);
  normal.copy(center).normalize().add(new THREE.Vector3(r.float(-.5,.5),.6,r.float(-.5,.5))).normalize();
  right.crossVectors(new THREE.Vector3(0,1,0),normal);if(right.lengthSq()<.01)right.set(1,0,0);right.normalize();up.crossVectors(normal,right).normalize();
  const roll=r.float(-Math.PI,Math.PI),rr=right.clone().multiplyScalar(Math.cos(roll)).addScaledVector(up,Math.sin(roll)),uu=up.clone().multiplyScalar(Math.cos(roll)).addScaledVector(right,-Math.sin(roll));
  const size=r.float(.36,.69)*(detail?.87:1),tone=r.float(.74,1.08)*(.88+.14*(y+1)/2),j=p.length/3;
  for(const [x,z,u,w] of [[-1,-1,0,0],[1,-1,1,0],[-1,1,0,1],[1,1,1,1]]){
    v.copy(center).addScaledVector(rr,x*size).addScaledVector(uu,z*size*.88);
    p.push(v.x,v.y,v.z);n.push(normal.x,normal.y,normal.z);uv.push(u,w);c.push(tone*.97,tone,tone*.94);
  }
  idx.push(j,j+1,j+2,j+1,j+3,j+2);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeBoundingSphere();return g;
}
