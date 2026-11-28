// Cut-stone veneer for a perforated stepped roof comb. Course edges are
// clipped conservatively around actual holes, never spanning an aperture.
export function combCourseSegments(y0,y1,steps,holes){
 const mid=(y0+y1)/2,half=steps.find(s=>mid>=s[0]&&mid<s[1])?.[2]??0;
 if(!half)return [];
 let spans=[[-half,half]];
 for(const h of holes){
  if(y1<=h.y||y0>=h.y+h.h)continue;
  let radius=0;
  if(h.type==='circle'){
   const c=h.y+h.h/2,R=h.h/2,d=Math.max(0,y0-c,c-y1);
   radius=Math.sqrt(Math.max(0,R*R-d*d));
  }else{
   const t=Math.max(0,(y0-h.y)/h.h);
   radius=h.w/2*(t<=.68?1:Math.max(0,(1-t)/.32));
  }
  radius+=.06;
  const a=h.x-radius,b=h.x+radius,next=[];
  for(const [l,r] of spans){
   if(b<=l||a>=r)next.push([l,r]);
   else{if(a-l>.08)next.push([l,a]);if(r-b>.08)next.push([b,r]);}
  }
  spans=next;
 }
 return spans.filter(([a,b])=>b-a>.08);
}
export function combAshlar(ctx,b,y0,z,steps,holes){
 const {THREE,M,geom}=ctx,r=ctx.rng('cut stone roof screen');
 const levels=new Set([0,15,...steps.flatMap(s=>s.slice(0,2)),...holes.flatMap(h=>[h.y,h.y+h.h])]);
 for(let i=.46;i<15;i+=.46)levels.add(i);
 const Y=[...levels].sort((a,b)=>a-b);
 for(let k=0;k<Y.length-1;k++){
  const lo=Y[k],hi=Y[k+1],h=hi-lo;if(h<.045)continue;
  for(const [a,c] of combCourseSegments(lo,hi,steps,holes)){
   // Staggered cut faces. Conservatively inset the edges behind trim.
   const L=c-a,cell=1.36,shift=k%2?.59:0;
   for(let j=-1;j<Math.ceil(L/cell)+1;j++){
    const l=Math.max(a,a+j*cell+shift),q=Math.min(c,a+(j+1)*cell+shift),w=q-l;if(w<.065)continue;
    const g=new THREE.BoxGeometry(w-.026,h-.024,.15,2,2,1),p=g.attributes.position;
    const colors=new Float32Array(p.count*3),tone=r.float(.76,1.09);
    for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),zz=p.getZ(i);
     const chip=.008*Math.sin(x*29+y*19+(l+lo)*12);
     p.setXYZ(i,x,y,zz+chip);
     colors.set([tone,tone*.99,tone*.96],i*3);
    }
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));g.computeVertexNormals();
    b.add(g,M.ashlarBlock,geom.mat4([(l+q)/2,y0+(lo+hi)/2,z+.025]));
   }
  }
 }
}
export function sunCorona(ctx,b,x,y,z,R){
 const {THREE,M,geom}=ctx;
 // Wedge-cut, deeply beveled sun rays with an inner raised ridge. Unlike
 // a wheel the central aperture remains clear all the way through.
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,ray=i%2===0?1.00:.59,rad=R+.35;
  const outline=[[-.26,0],[.26,0],[.33,ray*.36],[.15,ray*.72],[0,ray],[-.15,ray*.72],[-.33,ray*.36]];
  const sh=new THREE.Shape();outline.forEach(([x,y],j)=>j?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();
  const pos=[x+Math.sin(a)*rad,y+Math.cos(a)*rad,z];
  b.add(new THREE.ExtrudeGeometry(sh,{depth:.18,bevelEnabled:true,bevelSegments:2,bevelSize:.04,bevelThickness:.035}),i%4===0?M.ochre:M.ashlar,geom.mat4(pos,[0,0,-a]));
  const ridge=new THREE.Shape();ridge.moveTo(-.065,.06);ridge.lineTo(.065,.06);ridge.lineTo(.05,ray*.55);ridge.lineTo(0,ray*.80);ridge.lineTo(-.05,ray*.55);ridge.closePath();
  b.add(new THREE.ExtrudeGeometry(ridge,{depth:.04,bevelEnabled:true,bevelSegments:1,bevelSize:.018,bevelThickness:.012}),i%4===0?M.paint:M.darkFrieze,geom.mat4([pos[0],pos[1],z+.20],[0,0,-a]));
 }
}
