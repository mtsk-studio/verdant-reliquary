// Original carved architectural reliefs. Each panel is a continuous
// displacement mesh made from layered, beveled polygonal motifs and
// cut channels. Three different compositions share one stone vocabulary.
export function carvedPanel(ctx,width,height,kind='bird',mirror=1){
 const {THREE,M}=ctx,polys=[],lines=[],rings=[],dots=[];
 const add=(pts,depth,bevel=.025,pigment=0)=>polys.push({pts,depth,bevel,pigment});
 const stroke=(pts,w,depth,pigment=0)=>lines.push({pts,w,depth,pigment});
 const ring=(x,y,rx,ry,r,w,depth,pigment=0)=>rings.push({x,y,rx,ry,r,w,depth,pigment});
 const dot=(x,y,rx,ry,depth,pigment=0)=>dots.push({x,y,rx,ry,depth,pigment});
 const sq=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
 const diamond=(x,y,w,h)=>[[x,y+h/2],[x+w/2,y],[x,y-h/2],[x-w/2,y]];
 const feather=(x,y,len,w,ang,depth,pigment)=>{
  const c=Math.cos(ang),s=Math.sin(ang),p=(a,b)=>[x+a*c-b*s,y+a*s+b*c];
  add([p(-w*.48,0),p(w*.48,0),p(w*.60,len*.40),p(w*.31,len*.80),p(0,len),p(-w*.31,len*.80),p(-w*.60,len*.40)],depth,.024,pigment);
  stroke([p(0,len*.12),p(w*.04,len*.48),p(0,len*.83)],w*.14,.057,0);
  for(let j=1;j<=3;j++){
   const t=.18+j*.15;
   for(const side of [-1,1])stroke([p(0,len*t),p(side*w*.34,len*(t+.12))],w*.072,-.034,0);
  }
 };
 // Border is cut into the same block surface, with a stepped interior edge.
 for(const s of [-1,1]){
  add(sq(s*.88,0,.10,1.84),.075,.013,0);
  add(sq(0,s*.88,1.70,.09),.075,.014,0);
  stroke([[s*.77,-.81],[s*.77,.81]],.024,-.023,0);
  for(let j=0;j<7;j++){
   const y=-.69+j*.23;
   add(diamond(s*.825,y,.075,.105),.04,.009,j%3===0?1:0);
  }
  for(let j=0;j<8;j++)add(diamond(-.70+j*.20,s*.82,.11,.055),.026,.009,j%3===0?2:0);
 }
 if(kind==='bird'){
  // A profile bird with hooked bill, sculpted eye, overlapping wing and
  // long carved tail. The shape is designed as one relief, not icon stickers.
  add([[-.48,.34],[-.35,.55],[-.12,.62],[.13,.53],[.19,.35],[.06,.15],[.14,.04],[.40,.04],[.60,-.15],[.51,-.39],[.16,-.48],[-.19,-.35],[-.28,-.09],[-.21,.18],[-.47,.20]],.12,.045,1);
  add([[-.44,.38],[-.68,.29],[-.68,.14],[-.52,.12],[-.44,.23],[-.21,.24],[-.21,.41]],.15,.028,0);
  add([[-.65,.16],[-.53,.08],[-.40,.15],[-.50,.24]],.07,.019,0);
  stroke([[-.65,.21],[-.50,.19],[-.31,.25]],.024,-.042,0);
  add([[-.41,.44],[-.24,.57],[.04,.52],[.10,.43],[-.12,.39],[-.32,.40]],.095,.028,2);
  ring(-.19,.38,.19,.15,1,.12,.085,0);dot(-.19,.38,.115,.083,-.042,0);dot(-.21,.38,.060,.066,.065,1);
  for(let i=0;i<5;i++)feather(-.10+i*.12,.57-i*.015,.22+.03*Math.sin(i),.115,-.38-i*.09,.10,i%2===0?2:0);
  add([[-.09,.04],[.18,.12],[.42,.03],[.57,-.14],[.45,-.30],[.16,-.35],[-.05,-.21]],.13,.036,0);
  for(let i=0;i<7;i++)feather(.02+i*.060,-.13-i*.017,.36+.017*i,.12,-1.96+i*.045,.08,i%3===0?2:0);
  for(let i=0;i<5;i++)feather(.20+i*.067,-.38+i*.025,.39,.11,2.72-i*.09,.12,i%2===0?1:0);
  stroke([[-.13,-.40],[-.18,-.56],[-.34,-.58],[-.36,-.65]],.035,.07,0);
  stroke([[.06,-.44],[.01,-.60],[.13,-.65],[.22,-.60]],.035,.07,0);
 }else if(kind==='serpent'){
  // Serpentine double scroll with segmented stone scales and deeply cut jaw.
  const body=[[-.44,-.52],[-.18,-.64],[.16,-.59],[.37,-.40],[.32,-.19],[.08,-.07],[-.27,-.07],[-.45,.10],[-.40,.34],[-.13,.45],[.22,.43],[.42,.25]];
  stroke(body,.14,.14,1);stroke(body,.077,.075,0);
  for(let i=0;i<body.length-1;i++){
   const [a,b]=body[i],[c,d]=body[i+1];
   add(diamond((a+c)/2,(b+d)/2,.18,.16),.055,.018,i%3===0?2:0);
  }
  add([[.20,.46],[.30,.62],[.52,.63],[.69,.49],[.63,.31],[.46,.25],[.28,.29]],.13,.036,0);
  add([[.38,.40],[.60,.45],[.73,.36],[.72,.26],[.50,.23],[.38,.28]],.12,.025,1);
  stroke([[.39,.28],[.54,.26],[.70,.29]],.022,-.045,0);
  ring(.49,.49,.10,.10,1,.15,.08,0);dot(.49,.49,.055,.061,-.035,0);dot(.49,.49,.028,.041,.068,2);
  dot(.67,.35,.032,.027,-.055,0);
  for(let i=0;i<4;i++)feather(.25+i*.11,.62,.18,.105,-.32+i*.13,.09,i%2===0?2:0);
  for(let i=0;i<4;i++)add([[.45+i*.059,.27],[.49+i*.059,.27],[.47+i*.059,.19]],.075,.012,0);
  add(diamond(-.42,-.50,.26,.25),.12,.025,2);
  ring(-.42,-.50,.09,.08,1,.14,.055,0);
  for(const s of [-1,1]){
   stroke([[s*.63,-.22],[s*.68,-.38],[s*.63,-.54]],.025,.045,0);
   add(diamond(s*.62,-.69,.16,.11),.04,.012,1);
  }
 }else{
  // Frontal sky mask: angular cheeks, concentric eye bezels, stepped
  // brow and pendant. Deliberately unlike the profile jamb carvings.
  add([[-.51,.26],[-.57,.55],[-.36,.69],[.36,.69],[.57,.55],[.51,.26],[.55,-.20],[.30,-.54],[-.30,-.54],[-.55,-.20]],.12,.04,1);
  add([[-.61,.48],[-.40,.65],[.40,.65],[.61,.48],[.43,.38],[-.43,.38]],.11,.025,0);
  for(const s of [-1,1]){
   ring(s*.29,.21,.23,.18,1,.14,.095,0);ring(s*.29,.21,.23,.18,.68,.11,.035,2);
   dot(s*.29,.21,.13,.11,-.04,0);dot(s*.29,.21,.061,.074,.055,0);
   add([[s*.13,.03],[s*.48,.05],[s*.59,-.18],[s*.38,-.31],[s*.14,-.24]],.12,.027,0);
   stroke([[s*.18,-.05],[s*.38,-.04],[s*.45,-.17],[s*.27,-.19]],.030,-.035,0);
   ring(s*.59,.02,.15,.18,1,.13,.08,2);
   for(let j=0;j<3;j++)feather(s*(.20+j*.16),.61,.19,.12,-s*.25,.07,j%2?0:1);
  }
  add([[-.14,.28],[.14,.28],[.22,-.12],[.13,-.19],[-.13,-.19],[-.22,-.12]],.19,.026,0);
  dot(-.11,-.12,.043,.037,-.052,0);dot(.11,-.12,.043,.037,-.052,0);
  add([[-.32,-.24],[.32,-.24],[.38,-.34],[.25,-.45],[-.25,-.45],[-.38,-.34]],.13,.025,0);
  stroke([[-.25,-.32],[0,-.35],[.25,-.32]],.025,-.042,0);
  for(let i=0;i<5;i++)add(sq((i-2)*.09,-.31,.058,.075),.04,.008,0);
  add(diamond(0,-.65,.32,.28),.13,.025,2);ring(0,-.65,.10,.085,1,.11,.04,0);
 }
 const smooth=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
 const dist=(x,y,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-ax-t*dx,y-ay-t*dy);};
 const polygon=(x,y,pts,bevel)=>{let inside=false,d=Infinity;for(let i=0,j=pts.length-1;i<pts.length;j=i++){
 const [ax,ay]=pts[j],[bx,by]=pts[i];if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;d=Math.min(d,dist(x,y,ax,ay,bx,by));}return smooth(-bevel,bevel,(inside?1:-1)*d);};
 const g=new THREE.PlaneGeometry(width,height,160,200),p=g.attributes.position,colors=new Float32Array(p.count*3);
 const stone=new THREE.Color(0xd9cbb1),red=new THREE.Color(0xb27d55),jade=new THREE.Color(0x769889),dark=new THREE.Color(0x737665),col=new THREE.Color();
 const scale=Math.min(width,height)*.61;
 for(let i=0;i<p.count;i++){
  const x=mirror*p.getX(i)/(width*.5),y=p.getY(i)/(height*.5);
  let d=.025,redP=0,jadeP=0,shade=0;
  for(const s of polys){const w=polygon(x,y,s.pts,s.bevel*.68);d+=s.depth*w;if(s.pigment===1)redP=Math.max(redP,w*.72);if(s.pigment===2)jadeP=Math.max(jadeP,w*.80);}
  for(const l of lines){let dd=Infinity;for(let j=1;j<l.pts.length;j++)dd=Math.min(dd,dist(x,y,...l.pts[j-1],...l.pts[j]));const w=1-smooth(l.w*.45,l.w*1.25,dd);d+=l.depth*w;if(l.depth<0)shade=Math.max(shade,w*.23);if(l.pigment===1)redP=Math.max(redP,w*.5);}
  for(const r of rings){const q=Math.hypot((x-r.x)/r.rx,(y-r.y)/r.ry),w=1-smooth(r.w*.30,r.w*1.18,Math.abs(q-r.r));d+=r.depth*w;if(r.pigment===2)jadeP=Math.max(jadeP,w*.55);}
  for(const o of dots){const q=Math.hypot((x-o.x)/o.rx,(y-o.y)/o.ry),w=Math.exp(-q*q*2.8);d+=o.depth*w;if(o.depth<0)shade=Math.max(shade,w*.30);}
  const edge=smooth(0,.055,1-Math.max(Math.abs(x),Math.abs(y)));
  // Deliberate fine tool marks and a few cross-panel masonry seams.
  const seam=Math.pow(Math.max(0,Math.cos((y+.031*Math.sin(x*2.1))*Math.PI*6.2)),64);
  const wear=.0035*Math.sin(x*53+y*37)*Math.sin(y*47-x*31);
  const compressed=.48*(1-Math.exp(-Math.max(0,d)/.48)); p.setZ(i,Math.max(.012,(compressed-.014*seam+wear)*scale*edge));
  col.copy(stone).lerp(red,redP).lerp(jade,jadeP).lerp(dark,Math.min(.40,shade+seam*.19));
  col.multiplyScalar(.94+.05*Math.sin(x*7.1+y*5.3)+.018*Math.sin(x*41-y*24));colors.set([col.r,col.g,col.b],i*3);
 }
 g.setAttribute('color',new THREE.BufferAttribute(colors,3));g.computeVertexNormals();
 const mesh=new THREE.Mesh(g,M.sculptureFace);mesh.name='Sculpted '+kind+' architectural relief';mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}
