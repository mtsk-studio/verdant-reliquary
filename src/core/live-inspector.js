// Native local interactive renderer. Uses the same scene, camera and shader pipeline as film.
export function runInspector({THREE,ctx,renderer,camera,canvas,scene,SHOTS,evalShot,renderFrame,applyCamera,setTime,fitSunShadow,sun,W,H,QUALITY,Q,status}){
 const p=document.createElement('aside');p.id='dev-panel';p.style.width='275px';document.body.append(p);
 const el=(tag,t='',parent=p)=>{const n=document.createElement(tag);n.textContent=t;parent.append(n);return n;};
 const btn=(t,f)=>{const b=el('button',t);b.onclick=f;return b;};
 const range=(label,min,max,step,value,fn)=>{const l=el('label',label),v=el('input','',l);v.type='range';Object.assign(v,{min,max,step,value});v.oninput=()=>fn(+v.value);return v;};
 el('h1','VERDANT • WORLD INSPECTOR');el('small','V12 | actual procedural scene | '+QUALITY+' geometry');
 document.body.style.display='flex';document.body.style.alignItems='center';document.body.style.height='100vh';document.body.style.paddingRight='310px';document.body.style.boxSizing='border-box';canvas.style.width='min(calc(100vw - 315px), calc(100vh * '+W/H+'))';canvas.style.height='auto';canvas.style.margin='auto';canvas.style.objectFit='contain';canvas.tabIndex=0;
 let c=evalShot(Q.has('shot')?Math.max(0,Math.min(9,+Q.get('shot')||0)):9,Q.has('t')?Math.max(0,Math.min(7,+Q.get('t')||0)):7),pos=c.pos.clone(),look=c.look.clone(),focal=+Q.get('focal')||c.focal,t=Q.has('shot')?(+Q.get('shot')||0)*7+(+Q.get('t')||0):0,speed=8,dirty=true,animate=false,shot=-1,playing=false,wire=false,spp=1,exposure=1.12,cinematic=false,last=performance.now(),lastRender=0,renderMs=0,selected=null;
 const euler=new THREE.Euler(0,0,0,'YXZ'),qrot=new THREE.Quaternion(),dir=new THREE.Vector3(),right=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),keys=new Set();
 function sync(){camera.position.copy(pos);camera.lookAt(look);euler.setFromQuaternion(camera.quaternion,'YXZ');}
 function aim(){qrot.setFromEuler(euler);dir.set(0,0,-1).applyQuaternion(qrot);look.copy(pos).addScaledVector(dir,20);}
 function fly(){shot=-1;playing=false;sync();dirty=true;}
 function teleport(c){pos.copy(c.pos);look.copy(c.look);focal=c.focal||35;zoom.value=focal;sync();dirty=true;}
 const presets=[['Finale overlook',9,7],['Gate inscription',0,0],['Root wall',1,1.6],['Waterfall',2,4],['Guardian',3,1.4],['Gallery',4,2.7],['Monument',5,4.8],['Reliquary',6,2],['Archive pool',7,4.3],['Canopy macro',8,0],['Forest floor orchid',-1,0]];
 const sel=el('select','',el('label','Teleport to viewpoint'));
 for(const [i,a] of presets.entries()){const o=el('option',a[0],sel);o.value=i;}
 sel.onchange=()=>{const a=presets[+sel.value];fly();if(a[1]<0){teleport({pos:new THREE.Vector3(31.05,1.66,62.92),look:new THREE.Vector3(31.4,1.55,61.16),focal:60});t=56;}else{teleport(evalShot(a[1],a[2]));t=a[1]*7+a[2];}time.value=t;};
 btn('Fly / WASD',()=>{fly();canvas.focus();canvas.requestPointerLock?.();});
 btn('Reset overlook',()=>{fly();teleport(evalShot(9,7));});
 el('small','WASD move • Q/E down/up • Shift faster • mouse drag or click Fly • Esc release • wheel/+/- lens zoom');
 const zoom=range('Lens zoom (12–180 mm)',12,180,1,focal,v=>{focal=v;dirty=true;});
 btn('Zoom +',()=>{focal=Math.min(180,focal*1.22);zoom.value=focal;dirty=true;});btn('Zoom −',()=>{focal=Math.max(12,focal/1.22);zoom.value=focal;dirty=true;});
 range('Travel speed (m/s)',.2,50,.2,speed,v=>speed=v);
 range('Exposure',.5,2.2,.025,exposure,v=>{exposure=v;dirty=true;});
 const time=range('World time (seconds)',0,70,.1,t,v=>{t=v;dirty=true;});
 btn('Animate / freeze',()=>{animate=!animate;dirty=true;});
 btn('Cinematic still ×4',()=>{cinematic=true;spp=4;dirty=true;});
 btn('Navigation ×1',()=>{cinematic=false;spp=1;dirty=true;});
 btn('Play 70 s camera plan',()=>{shot=0;t=0;playing=true;dirty=true;});
 btn('Pause / resume plan',()=>{if(shot>=0){playing=!playing;dirty=true;}});
 const shotSel=el('select','',el('label','Cinematic shot'));
 SHOTS.forEach((s,i)=>{const o=el('option',(i+1)+' '+s.name,shotSel);o.value=i;});
 shotSel.onchange=()=>{shot=+shotSel.value;t=shot*7;playing=false;dirty=true;};
 const scrub=range('Shot scrub',0,7,.05,0,v=>{shot=+shotSel.value;t=shot*7+v;playing=false;dirty=true;});
 const modules=el('details');el('summary','Show / hide world modules',modules);
 for(const [name,m] of Object.entries(ctx.modules)){if(!m.object)continue;const l=el('label','',modules),k=el('input','',l);k.type='checkbox';k.checked=true;k.onchange=()=>{m.object.visible=k.checked;dirty=true;};l.append(document.createTextNode(' '+name));}
 btn('Wireframe',()=>{wire=!wire;scene.traverse(o=>{if(o.isMesh&&o.material)for(const m of [o.material].flat())if('wireframe'in m){if(m.userData.inspectWire===undefined)m.userData.inspectWire=m.wireframe;m.wireframe=wire||m.userData.inspectWire;}});dirty=true;});
 btn('Full detail / same view',()=>{const q=new URLSearchParams(Q);q.set('q',QUALITY==='final'?'preview':'final');q.set('w',QUALITY==='final'?'960':'1920');q.set('h',QUALITY==='final'?'540':'1080');q.set('cam',pos.toArray().join(','));q.set('look',look.toArray().join(','));q.set('focal',focal);q.set('t',t);location.search=q.toString();});
 const note=el('textarea');note.placeholder='Record defect / observation';note.style.width='95%';note.rows=2;
 const out=el('pre'),stats=el('pre');
 function cameraRecord(){return {revision:'V12',quality:QUALITY,pos:pos.toArray(),look:look.toArray(),focal,time:t,exposure,selected,modules:Object.fromEntries(Object.entries(ctx.modules).map(([k,m])=>[k,m.object?.visible])),url:location.href};}
 function save(name,url){const a=document.createElement('a');a.download=name;a.href=url;a.click();}
 btn('Save PNG',()=>canvas.toBlob(b=>{if(b){const u=URL.createObjectURL(b);save('Verdant-V12-'+Date.now()+'.png',u);setTimeout(()=>URL.revokeObjectURL(u),1000);}},'image/png'));
 btn('Copy camera',()=>navigator.clipboard?.writeText(JSON.stringify(cameraRecord(),null,2)));
 btn('Save issue JSON',()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({...cameraRecord(),note:note.value},null,2)],{type:'application/json'}));save('Verdant-Issue-'+Date.now()+'.json',u);setTimeout(()=>URL.revokeObjectURL(u),1000);});
 let drag=null;
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;canvas.focus();drag={x:e.clientX,y:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId);if(shot>=0)fly();});
 canvas.addEventListener('pointermove',e=>{if(document.pointerLockElement!==canvas&&!drag)return;const dx=e.movementX,dy=e.movementY;if(!dx&&!dy)return;if(drag)drag.moved=true;euler.y-=dx*.0022;euler.x=THREE.MathUtils.clamp(euler.x-dy*.0022,-1.54,1.54);aim();dirty=true;});
 canvas.addEventListener('pointerup',e=>{if(drag&&!drag.moved&&e.altKey){const rect=canvas.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);let best;for(const [module,m] of Object.entries(ctx.modules)){if(!m.object?.visible)continue;const h=ray.intersectObject(m.object,true).find(h=>h.object.isMesh&&h.object.visible);if(h&&(!best||h.distance<best.distance))best={distance:h.distance,module,object:h.object.name,point:h.point.toArray(),instance:h.instanceId};}selected=best||null;out.textContent=JSON.stringify(selected,null,2);}drag=null;});
 el('small','Alt-click surface to identify module. Save issue includes exact camera and selected point.');
 canvas.addEventListener('wheel',e=>{e.preventDefault();focal=THREE.MathUtils.clamp(focal*Math.exp(-e.deltaY*.001),12,180);zoom.value=focal;dirty=true;},{passive:false});
 window.addEventListener('keydown',e=>{if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;if(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Equal','Minus'].includes(e.code)){e.preventDefault();keys.add(e.code);if(shot>=0)fly();if(e.code==='Equal'||e.code==='Minus'){focal=THREE.MathUtils.clamp(focal*(e.code==='Equal'?1.12:1/1.12),12,180);zoom.value=focal;dirty=true;}}});
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());
 if(Q.has('cam')){pos.fromArray(Q.get('cam').split(',').map(Number));look.fromArray(Q.get('look').split(',').map(Number));t=+Q.get('t')||0;}sync();
 window.__inspector={state:cameraRecord,ready:()=>({error:window.__ERROR||null,renderMs,gpu:window.__info?.gpu,quality:QUALITY,width:W,height:H}),teleport:(p,l,f)=>{fly();teleport({pos:new THREE.Vector3(...p),look:new THREE.Vector3(...l),focal:f});},render:()=>{dirty=true;}};
 status('');window.__READY=true;
 function loop(now){
  const dt=Math.min(.15,Math.max(0,(now-last)/1000));last=now;
  if(keys.size&&shot<0){const m=new THREE.Vector3();qrot.setFromEuler(euler);dir.set(0,0,-1).applyQuaternion(qrot);right.set(1,0,0).applyQuaternion(qrot);
   if(keys.has('KeyW')||keys.has('ArrowUp'))m.add(dir);if(keys.has('KeyS')||keys.has('ArrowDown'))m.sub(dir);if(keys.has('KeyD')||keys.has('ArrowRight'))m.add(right);if(keys.has('KeyA')||keys.has('ArrowLeft'))m.sub(right);if(keys.has('KeyE'))m.add(up);if(keys.has('KeyQ'))m.sub(up);
   if(m.lengthSq()){pos.addScaledVector(m.normalize(),dt*speed*(keys.has('ShiftLeft')||keys.has('ShiftRight')?4:1));aim();dirty=true;}
  }
  if(playing&&shot>=0){t+=dt;if(t>=70){t=69.999;playing=false;}shot=Math.min(9,Math.floor(t/7));dirty=true;}
  else if(animate&&shot<0){t=(t+dt)%70;dirty=true;}
  if(dirty&&now-lastRender>60){
   const start=performance.now();
   try{
    if(shot>=0){const a=evalShot(shot,Math.min(7,t-shot*7));pos.copy(a.pos);look.copy(a.look);focal=a.focal;zoom.value=focal;shotSel.value=shot;scrub.value=t-shot*7;sync();renderFrame({getCam:()=>a,T:t,tLocal:t-shot*7,spp:cinematic?spp:1,shutter:0});}
    else {const a={pos:pos.clone(),look:look.clone(),focal,near:.04,focusDist:pos.distanceTo(look),fstop:8,shadow:{center:look.toArray(),radius:Math.max(30,Math.min(140,pos.y*2+35))},post:{exposure,contrast:1.10,vol:cinematic?1.35:0,volDensity:.0006,aoStrength:cinematic?.75:.35,dof:false,grain:0,gamma:[1.11,1.12,1.10]}};renderFrame({getCam:()=>a,T:t,tLocal:t,spp:cinematic?spp:1,shutter:0});}
    renderer.getContext().finish();renderMs=performance.now()-start;lastRender=performance.now();time.value=t;stats.textContent=QUALITY+' | '+W+'×'+H+' | '+Math.round(renderMs)+' ms\nLens '+Math.round(focal)+' mm | '+(cinematic?'4 samples':'1 sample')+'\nPosition '+pos.toArray().map(v=>v.toFixed(2)).join(', ')+'\n'+(window.__info?.gpu||'')+'\n'+(window.__ERROR||'');dirty=false;
   }catch(e){window.__ERROR=String(e);status(window.__ERROR);playing=false;animate=false;dirty=false;}
  }
  requestAnimationFrame(loop);
 }
 requestAnimationFrame(loop);
}
