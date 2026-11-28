import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {buildWorld,moduleNames,worldStats} from './core/world.js';
import {makeRenderer} from './core/renderer.js';
import {presets} from './core/env.js';
import {cameraClearance,shotAt,shots,SHOT_SECONDS} from './shots.js';

const byId=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const capture=query.get('mode')==='capture';
const canvas=byId('scene');
const canvasError=event=>{
  event.preventDefault();
  fail(new Error('WebGL context lost during rendering'));
};
function fail(error) {
  const detail=error?.stack||String(error);
  window.verdantError=detail;
  byId('loading').hidden=true;
  byId('error').textContent=detail;
  byId('error').hidden=false;
  console.error(detail);
}
canvas.addEventListener('webglcontextlost',canvasError);
window.addEventListener('unhandledrejection',event=>fail(event.reason));
window.addEventListener('error',event=>fail(event.error||event.message));

function integer(value,fallback,min,max) {
  if(value===null) return fallback;
  const n=Number(value);
  if(!Number.isInteger(n)||n<min||n>max) throw new RangeError('Invalid integer '+value);
  return n;
}

async function launch() {
  const quality=query.get('q')||(capture?'final':'preview');
  const names=query.has('modules')?query.get('modules').split(',').filter(Boolean):moduleNames;
  const scene=await buildWorld({seed:query.get('seed')??undefined,quality,names,status:value=>{byId('loading').textContent=value;}});
  byId('loading').textContent='Compiling lighting and surfaces…';
  const engine=makeRenderer(canvas,scene);
  const setSize=(w,h)=>{
    engine.resize(integer(String(w),0,160,4096),integer(String(h),0,90,2304));
  };
  const output=()=>{
    const prefix='data:image/png;base64,';
    const png=canvas.toDataURL('image/png');
    if(!png.startsWith(prefix)) throw new Error('The canvas did not return a PNG');
    return png.slice(prefix.length);
  };
  window.verdant={
    device:engine.device,stats:()=>worldStats(scene),resize:setSize,
    renderShot:(index,seconds,spp,shutter)=>{
      const stats=engine.renderShot(index,seconds,spp,shutter);
      return {stats,png:output()};
    },
    renderFrame:(frame,spp,shutter)=>{
      const stats=engine.renderFrame(frame,spp,shutter);
      return {stats,png:output()};
    },
    shotAt:(index,seconds)=>{
      const sample=shotAt(index,seconds);
      return {...sample,position:sample.position.toArray(),look:sample.look.toArray(),clearance:cameraClearance(sample,scene)};
    }
  };
  if(capture) {
    document.documentElement.dataset.mode='capture';
    setSize(integer(query.get('w'),1280,160,4096),integer(query.get('h'),720,90,2304));
    byId('loading').hidden=true;
    window.verdantReady=true;
    return;
  }

  let index=integer(query.get('shot'),5,0,shots.length-1);
  let time=Math.min(SHOT_SECONDS,Math.max(0,Number(query.get('t')??6.35)));
  if(!Number.isFinite(time)) throw new RangeError('Invalid shot time');
  let playing=false, orbiting=false, dirty=true, previous=performance.now(), updatedAt=0, fps=0;
  let resolution=query.get('res')||'';
  const shot=byId('shot'), slider=byId('time'), play=byId('play'), orbit=byId('orbit');
  const diagnostics=byId('diagnostics');
  const controls=new OrbitControls(engine.camera,canvas);
  controls.enabled=false;
  controls.minDistance=.14;
  controls.maxDistance=130;
  controls.maxPolarAngle=Math.PI*.495;
  controls.addEventListener('change',()=>{dirty=true;});
  for(const [i,item] of shots.entries()) shot.add(new Option((i+1)+'. '+item.title,i));
  shot.value=index;
  const modules=byId('modules');
  modules.add(new Option('All modules',''));
  for(const name of moduleNames) modules.add(new Option(name[0].toUpperCase()+name.slice(1),name));
  if(names.length>1&&names.length!==moduleNames.length) modules.add(new Option('Selected modules',names.join(',')));
  modules.value=names.length===moduleNames.length?'':names.join(',');
  byId('quality').value=quality;
  byId('resolution').value=resolution;

  function reload(changes) {
    for(const [key,value] of Object.entries({shot:index,t:time.toFixed(3),res:resolution,...changes})){
      if(value==='') query.delete(key);
      else query.set(key,value);
    }
    location.search=query.toString();
  }
  function resize() {
    const ratio=presets[quality].pixelRatio;
    const [w,h]=resolution?resolution.split('x').map(Number):[
      Math.max(160,Math.min(1920,Math.round(innerWidth*ratio))),
      Math.max(90,Math.min(1200,Math.round(innerHeight*ratio)))
    ];
    setSize(w,h);
    dirty=true;
  }
  function togglePlay(value) {
    playing=value;
    play.textContent=playing?'Pause shot':'Play shot';
    dirty=true;
  }
  function toggleOrbit(value) {
    orbiting=value;
    controls.enabled=value;
    orbit.setAttribute('aria-pressed',String(value));
    byId('orbit-hint').hidden=!value;
    if(value){
      togglePlay(false);
      let sample=shotAt(index,time);
      if(sample.underground||sample.underwater) sample=shotAt(5,6.35);
      engine.camera.position.copy(sample.position);
      controls.target.copy(sample.look);
      controls.update();
    }
    dirty=true;
  }
  shot.addEventListener('change',()=>{
    index=Number(shot.value);time=0;toggleOrbit(false);dirty=true;
  });
  slider.addEventListener('input',()=>{
    time=Number(slider.value);toggleOrbit(false);dirty=true;
  });
  play.addEventListener('click',()=>{
    if(orbiting) toggleOrbit(false);
    if(time>=SHOT_SECONDS) time=0;
    togglePlay(!playing);
  });
  orbit.addEventListener('click',()=>toggleOrbit(!orbiting));
  byId('quality').addEventListener('change',event=>reload({q:event.target.value}));
  modules.addEventListener('change',event=>reload({modules:event.target.value}));
  byId('resolution').addEventListener('change',event=>{resolution=event.target.value;resize();});
  byId('debug').addEventListener('change',event=>{diagnostics.hidden=!event.target.checked;dirty=true;});
  window.addEventListener('resize',resize);
  resize();
  function draw(now) {
    if(window.verdantError) return;
    const elapsed=Math.min(.2,(now-previous)/1000);
    previous=now;
    if(playing){
      time=Math.min(SHOT_SECONDS,time+elapsed);
      if(time>=SHOT_SECONDS) togglePlay(false);
      dirty=true;
    }
    if(orbiting) controls.update();
    if(dirty){
      const t0=performance.now();
      const sample=shotAt(index,time);
      const args=orbiting?{
        ...sample,position:engine.camera.position.clone(),look:controls.target.clone(),
        focal:33,focus:controls.target.distanceTo(engine.camera.position),fstop:8,shadowCenter:[0,8,0],
        shadowRadius:55,underground:false,underwater:false
      }:sample;
      const report=engine.draw(()=>args,index*SHOT_SECONDS+time,1);
      slider.value=time;
      byId('clock').textContent=time.toFixed(1)+' / 7.0 s';
      if(!diagnostics.hidden){
        const took=performance.now()-t0;
        fps=updatedAt===0?0:(fps*.8+Math.min(240,1000/(now-updatedAt))*.2);
        const vec=items=>items.map(n=>n.toFixed(2)).join(', ');
        diagnostics.textContent=[
          report.width+' × '+report.height+' · '+report.calls+' draws · '+report.triangles.toLocaleString()+' submitted triangles',
          'CPU submit '+took.toFixed(1)+' ms'+(playing?' · '+fps.toFixed(1)+' preview fps':''),
          report.device.renderer,'Position '+vec(report.camera.position),'Look '+vec(report.camera.look),
          args.focal.toFixed(1)+' mm · f/'+args.fstop.toFixed(1)+' · Focus '+args.focus.toFixed(2)+' m',
          'Seed '+scene.seed
        ].join('\n');
      }
      updatedAt=now;
      dirty=false;
    }
    requestAnimationFrame(draw);
  }
  draw(performance.now());
  byId('loading').hidden=true;
  byId('interface').hidden=false;
  window.verdantReady=true;
}

launch().catch(fail);
