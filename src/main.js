import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ENV, G, sunDir } from './core/env.js';
import { installFog, setAmbientVolumes } from './core/fog.js';
import { createSky, SKY_UNIFORMS } from './core/sky.js';
import { createSun, fitSunShadow, captureEnvironment } from './core/lighting.js';
import { Pipeline, DEFAULT_POST } from './core/post.js';
import { patch, std, phys, glow, PROC, depthMaterialFor } from './core/materials.js';
import * as geom from './core/geom.js';
import { rng } from './core/rng.js';
import { L } from './layout.js';
import {createPreviewUI} from './core/preview-ui.js';
import {runInspector} from './core/live-inspector.js';
import { jungleMaterials } from './core/jungle-materials.js';
import { SHOTS, evalShot, SHOT_DUR, FILM_DURATION } from './shots.js';
import { shutterSamples, shotSampleTime, filmFade } from './core/temporal-sampling.js';

// ---------------------------------------------------------------------------
// URL parameters
//   shot=N&t=sec          still frame from the film (N = 0..9)
//   cam=x,y,z&look=x,y,z  explicit camera (with focal=mm or fov=deg)
//   modules=a,b,c         which world modules to load (default: all)
//   w,h                   resolution     spp=N   sub-frames (AA / motion blur)
//   q=preview|final       quality preset
//   mode=dev              interactive orbit + shot player
//   mode=render           offline video render (driven by tools/render.mjs)
//   post overrides: exp, godrays, dof=1, fstop, focus, ao, bloom
// ---------------------------------------------------------------------------
const Q = new URLSearchParams(location.search);
const MOBILE = Q.get('mobile') === '1';
let W = +Q.get('w') || (MOBILE ? 640 : 960);
let H = +Q.get('h') || (MOBILE ? 360 : 540);
const MODE = Q.get('mode') || (Q.has('shot') || Q.has('cam') ? 'still' : 'dev');
const QUALITY = MOBILE ? 'preview' : Q.get('q') || (MODE === 'dev' ? 'preview' : 'final');
const SPP = +Q.get('spp') || (MODE === 'render' ? 8 : MODE === 'still' ? 4 : 1);

export const ALL_MODULES = ['terrain', 'hydrology', 'sanctuary', 'ruins', 'reliquary', 'vegetation', 'roots', 'artifacts', 'wildlife', 'effects'];

const status = (s) => { const el = document.getElementById('status'); if (el) el.textContent = s; };

installFog();

const canvas = document.createElement('canvas');
canvas.width = W; canvas.height = H;
canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; if(MOBILE){canvas.style.maxWidth='100vw';canvas.style.maxHeight='100vh';canvas.style.objectFit='contain';}
document.body.appendChild(canvas);

const renderer = new THREE.WebGLRenderer({
  canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true, alpha: false, stencil: false,
});
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = true;
renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
  const msg = 'Shader compile failure: '+gl.getProgramInfoLog(program)+' '+gl.getShaderInfoLog(vertex)+' '+gl.getShaderInfoLog(fragment);
  window.__ERROR=msg; throw new Error(msg);
};

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(new THREE.Color().setRGB(0.20, 0.28, 0.32), 1.0);

const camera = new THREE.PerspectiveCamera(40, W / H, 0.12, 6000);
scene.add(camera);

const sky = createSky();
scene.add(sky);
const sun = createSun(scene, { mapSize: Q.has('smap') ? +Q.get('smap') : (MOBILE ? 512 : QUALITY === 'preview' ? 1024 : 4096) });

const pipeline = new Pipeline(renderer, { width: W, height: H, msaa: MOBILE ? 1 : QUALITY === 'preview' ? 2 : 4, aoSamples: MOBILE ? 4 : QUALITY === 'preview' ? 6 : 16, dofQuality: QUALITY === 'preview' ? 0 : 1 });
pipeline.setSun(sun, sunDir, G.uSunColor.value);

// ---------------------------------------------------------------------------
// Build the world
// ---------------------------------------------------------------------------
const updates = [];
const ctx = {
  THREE, renderer, scene, camera, L, G, ENV, sunDir, geom, rng, quality: QUALITY, mobile: MOBILE,
  sun,waterOptics:!MOBILE&&(Q.has('waterOptics')?Q.get('waterOptics')==='1':QUALITY==='final'),localRoomProbe:!Q.has('noenvcap')&&!Q.has('nochamberprobe'),chamberStage:!Q.has('nochamberstage'),implicitGuardian:Q.has('implicitGuardian')?Q.get('implicitGuardian')==='1':!MOBILE,forestExposure:!MOBILE&&(Q.has('forestExposure')?Q.get('forestExposure')==='1':QUALITY==='final'),
  M: jungleMaterials(),
  mat: { patch, std, phys, glow, PROC, depthMaterialFor },
  onUpdate: (fn) => updates.push(fn),
  captureEnv: (pos, opts) => captureEnvironment(renderer, scene, new THREE.Vector3(...pos), opts),
  modules: {},
};
window.__ctx = ctx;

function normalizeResult(res) {
  if (!res) return {};
  if (res.isObject3D) return { object: res };
  return res;
}

async function buildWorld(names) {
  const results = {};
  for (const name of names) {
    const t0 = performance.now();
    status(`building ${name}...`);
    try {
      const mod = await import(`./world/${name}.js`);
      const res = normalizeResult(await mod.build(ctx));
      res.module = mod;
      if (res.object) { res.object.name = res.object.name || name; scene.add(res.object); }
      if (res.update) updates.push(res.update);
      results[name] = res;
      ctx.modules[name] = res;
      console.log(`[world] ${name} built in ${(performance.now() - t0).toFixed(0)} ms`);
    } catch (e) {
      throw new Error("World module "+name+" failed: "+(e.stack || e));
    }
  }
  // fallback ground when terrain is not loaded (module showcases)
  if (!results.terrain) {
    const g = new THREE.Mesh(new THREE.CircleGeometry(400, 64).rotateX(-Math.PI / 2), ctx.M.basalt);
    g.receiveShadow = true; g.name = 'fallbackGround';
    scene.add(g);
  }
  return results;
}

// ---------------------------------------------------------------------------
// Camera helpers
// ---------------------------------------------------------------------------
function focalToFov(focal, aspect) {
  const sensorH = 36 / aspect;
  return (2 * Math.atan(sensorH / (2 * focal)) * 180) / Math.PI;
}

const AA_RADIUS = Q.has('aar') ? +Q.get('aar') : 1.0, AA_SIGMA = Q.has('aas') ? +Q.get('aas') : 0.5;

function applyCamera(cam, c, jitter = null) {
  camera.position.copy(c.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(c.look);
  if (c.roll) camera.rotateZ(c.roll);
  camera.near = c.near || 0.12;
  camera.far = c.far || 6000;
  camera.fov = c.fov || focalToFov(c.focal || 35, W / H);
  camera.aspect = W / H;
  camera.updateProjectionMatrix();
  if (jitter) {
    const [jx, jy] = jitter;
    camera.projectionMatrix.elements[8] += (2 * jx) / W;
    camera.projectionMatrix.elements[9] += (2 * jy) / H;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  camera.updateMatrixWorld();
}

function setTime(T) {
  G.uTime.value = T + 37.0;
  pipeline.time = T;
  SKY_UNIFORMS.uCloudOffset.value.set(T * 0.004, T * 0.0016);
  for (const fn of updates) fn(T, ctx);
}

function postFor(c, q = Q) {
  const P = { ...DEFAULT_POST, ...(c.post || {}) };
  P.focusDist = c.focusDist ?? P.focusDist;
  P.fstop = c.fstop ?? P.fstop;
  P.focalLength = c.focal || 35;
  if (q.has('exp')) P.exposure = +q.get('exp');
  if (q.has('grain')) P.grain = +q.get('grain');
  if (q.has('godrays')) P.godrays = +q.get('godrays');
  if (q.has('dof')) P.dof = q.get('dof') === '1';
  if (q.has('fstop')) P.fstop = +q.get('fstop');
  if (q.has('focus')) P.focusDist = +q.get('focus');
  if (q.has('ao')) P.aoStrength = +q.get('ao');
  if (q.has('bloom')) P.bloom = +q.get('bloom');
  if (q.has('tm')) P.tonemap = +q.get('tm');
  if (q.has('vol')) P.vol = +q.get('vol');
  if (q.has('clarity')) P.clarity = +q.get('clarity');
  if (q.has('sat')) P.saturation = +q.get('sat');
  if (q.has('punch')) P.punch = +q.get('punch');
  if (q.has('flare')) P.flare = +q.get('flare');
  if (q.has('con')) P.contrast = +q.get('con');
  if (q.has('sharpen')) P.sharpen = +q.get('sharpen');
  if (q.has('vold')) P.volDensity = +q.get('vold');
  if (q.has('volbox')) { const b = q.get('volbox').split(',').map(Number); P.volBox = { min: b.slice(0, 3), max: b.slice(3, 6), density: b[6] }; }
  if (QUALITY === 'preview') P.dof = P.dof && q.get('dof') === '1'; if(MOBILE){P.vol=0;P.dof=false;P.godrays=0;P.aoStrength=.35;}
  return P;
}

function explicitCamera(q = Q) {
  const p = q.get('cam').split(',').map(Number);
  const l = (q.get('look') || '0,0,0').split(',').map(Number);
  return {
    pos: new THREE.Vector3(...p), look: new THREE.Vector3(...l),
    focal: +q.get('focal') || 35, fov: q.has('fov') ? +q.get('fov') : null,
    near: +q.get('near') || 0.12, far: 6000,
    focusDist: +q.get('focus') || new THREE.Vector3(...p).distanceTo(new THREE.Vector3(...l)),
    fstop: +q.get('fstop') || 8,
    shadow: q.has('shadow') ? (() => { const s = q.get('shadow').split(',').map(Number); return { center: s.slice(0, 3), radius: s[3] }; })() : null,
    post: {},
  };
}

// Render one final frame. getCam(tLocal) returns camera description.
// shutter: fraction of a frame interval the shutter is open (motion blur).
let frameCounter = 0;
// per-shot exclusion of whole modules from the sun shadow map (e.g. trees outside the hall for the interior shot)
const _shadowCasters = new Map();
let _shadowKey = '';
function setShadowExclusions(list) {
  const key = (list || []).join(',');
  if (key === _shadowKey) return;
  _shadowKey = key;
  for (const [name, r] of Object.entries(ctx.modules)) {
    if (!r.object) continue;
    if (!_shadowCasters.has(name)) { const a = []; r.object.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && o.castShadow) a.push(o); }); _shadowCasters.set(name, a); }
    const off = (list || []).includes(name);
    for (const m of _shadowCasters.get(name)) m.castShadow = !off;
  }
}

function renderFrame({ getCam, T, tLocal, dt = 1 / 60, spp = 1, shutter = 0.5, fade = 1, target = null, frameIndex = frameCounter++, q = Q }) {
  const c0 = getCam(q.has('freezeCamera')?+q.get('freezeCamera'):tLocal);
  const P = postFor(c0, q);
  G.uShot.value = c0.index ?? -1;
  scene.fog.density = (P.fog ?? 1) * (q.has('fog') ? +q.get('fog') : 1);
  setShadowExclusions(q.has('noshadow') ? q.get('noshadow').split(',') : c0.noShadow);
  P.fade = fade; P.hdr=MODE==='render'&&Q.get('hdr')==='1';
  renderer.info.autoReset=false; renderer.info.reset();
  pipeline.beginFrame();
  const shadow = c0.shadow || { center: [c0.look.x, c0.look.y * 0.3, c0.look.z], radius: 60 };
  // all sub-frame sampling patterns depend ONLY on the sub-frame index k, never on the frame
  // index, so static surfaces are bit-identical frame to frame (no shadow / AA / AO flicker)
  const samples=shutterSamples(spp,AA_RADIUS,AA_SIGMA);
  for (const sample of samples) {
    const off=sample.time*shutter*dt;
    const tk=c0.index>=0?shotSampleTime(tLocal,off,SHOT_DUR):tLocal+off;
    // Review-only isolation controls: independently freeze scene animation or camera.
    setTime(q.has('freezeTime')?+q.get('freezeTime'):T+tk-tLocal);
    const c=getCam(q.has('freezeCamera')?+q.get('freezeCamera'):tk),p=postFor(c,q);
    applyCamera(camera,c,sample.aa);
    const j=sample.sun;
    fitSunShadow(sun,new THREE.Vector3(...shadow.center),shadow.radius,j?new THREE.Vector2(j[0]*.0065,j[1]*.0065):null);
    pipeline.subframe(scene,camera,sample.weight,p,frameIndex);
  }
  // Frame-space grading/flare uses the unjittered center camera; depth-dependent
  // effects were already evaluated against their own sample's projection/depth.
  applyCamera(camera,c0);
  pipeline.endFrame(camera,P,sunDir,target,frameIndex);
  window.__frameStats={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures};
}

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------
async function main() {
  const gl = renderer.getContext();
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'unknown';
  console.log('[gpu]', gpu);

  const names = Q.has('modules') ? Q.get('modules').split(',').filter(Boolean) : ALL_MODULES;
  const t0 = performance.now();
  const built = await buildWorld(names);
  status('capturing environment...');

  // Set interior sky attenuation volumes before the first render.
  const vols = [];

  for (const r of Object.values(built)) if (r.ambientVolumes) vols.push(...r.ambientVolumes);
  if (!Q.has('noav')) setAmbientVolumes(vols);

  // All dynamic objects must be initialized before any environment capture.
  setTime(0);
  // image based light: sky only first, then (final quality) the built scene
  const skyScene = new THREE.Scene();
  const skyClone = createSky();
  skyScene.add(skyClone);
  if (!Q.has('nopc')) {
    // compile every program in parallel (KHR_parallel_shader_compile) before the first render
    const tp = performance.now();
    applyCamera(camera, { pos: new THREE.Vector3(0, 18, 105), look: new THREE.Vector3(0, 12, 0), focal: 24 });
    await renderer.compileAsync(scene, camera);
    console.log('[info] parallel compile ms', Math.round(performance.now() - tp));
  }
  const tc0 = performance.now();
  const probeSize=Q.has('probeSize')?+Q.get('probeSize'):128;
  if(![128,256].includes(probeSize))throw Error('Unsupported probe size');
  scene.environment = captureEnvironment(renderer, skyScene, new THREE.Vector3(0, 2, 0), { size: probeSize });
  console.log('[info] sky env capture ms', Math.round(performance.now() - tc0));
  scene.environmentIntensity = ENV.envIntensity;
  if (QUALITY !== 'preview' && !Q.has('noenvcap') && names.length > 3) {
    const prevEnv = scene.environment;
    fitSunShadow(sun, new THREE.Vector3(6, 0, 0), 90);
    const tc1 = performance.now();
    // Exclude recursive planar mirrors from the static probe (they have their own live optics).
    const reflectors=ctx.poolReflectors||[],visibility=reflectors.map(o=>o.visible);
    let localEnv;try{for(const o of reflectors)o.visible=false;localEnv=captureEnvironment(renderer,scene,new THREE.Vector3(0,8,28),{size:probeSize});}
    finally{reflectors.forEach((o,i)=>o.visible=visibility[i]);}
    for(const m of [ctx.M.copper,ctx.M.relic,ctx.M.water,ctx.M.iris]){m.envMap=localEnv;m.needsUpdate=true;}
    renderer.getContext().finish();
    console.log('[info] scene env capture ms', Math.round(performance.now() - tc1));
    // Reference-style global scene IBL is an explicit controlled study until accepted.
    if(Q.get('sceneIBL')==='1'){scene.environment=localEnv;prevEnv.dispose();}
  }
  for (const [name, r] of Object.entries(ctx.modules)) {
    if (r.finalize) { const tf = performance.now(); try { await r.finalize(ctx); renderer.getContext().finish(); console.log('[info] finalize', name, Math.round(performance.now() - tf), 'ms'); } catch (e) { throw new Error(`[world] finalize ${name} FAILED: ${e.stack || e}`); } }
  }
  const buildMs = performance.now() - t0;
  const buffers=new Set(); let geometryBytes=0; let tris = 0, meshes = 0;
  scene.traverse((o) => { if (o.isMesh) { meshes++; const g = o.geometry; for (const a of [...Object.values(g.attributes),g.index,o.instanceMatrix,o.instanceColor]) if(a?.array && !buffers.has(a.array.buffer)){buffers.add(a.array.buffer);geometryBytes+=a.array.buffer.byteLength;} const n = g.index ? g.index.count / 3 : g.attributes.position.count / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } });
  window.__info = { gpu, buildMs: Math.round(buildMs), meshes, tris: Math.round(tris), geometryBytes, quality:MOBILE?"mobile":QUALITY, modules:names, jsHeapBytes:performance.memory?.usedJSHeapSize??null };
  console.log('[info]', JSON.stringify(window.__info));

  if (MODE === 'inspector') return runInspector({THREE,ctx,renderer,camera,canvas,scene,SHOTS,evalShot,renderFrame,applyCamera,setTime,fitSunShadow,sun,W,H,QUALITY,Q,status});
  if (MODE === 'still') return runStill();
  if (MODE === 'render') return runRender();
  return runDev();
}

function viewFromQuery(q) {
  let getCam, T, tLocal;
  if (q.has('cam')) {
    const c = explicitCamera(q);
    getCam = () => c; T = +q.get('t') || 0; tLocal = T;
  } else {
    const i = Math.min(+q.get('shot') || 0, SHOTS.length - 1);
    tLocal = q.has('t') ? +q.get('t') : SHOT_DUR * 0.5;
    T = i * SHOT_DUR + tLocal;
    getCam = (t) => evalShot(i, t);
  }
  return { getCam, T, tLocal };
}

async function runStill() {
  // re-render other views without reloading (used by tools/snap.mjs --view)
  window.__renderView = async (qs) => {
    const q = new URLSearchParams(qs);
    if (Q.has('remoteInspector') && q.has('remoteW')) {const w=+q.get('remoteW'),h=+q.get('remoteH');if(![640,960,1920].includes(w)||h!==w*9/16)throw Error('Invalid inspection resolution');if(w!==W||h!==H){W=w;H=h;renderer.setSize(W,H,false);pipeline.setSize(W,H);}}
    const v = viewFromQuery(q);
    const spp = +q.get('spp') || SPP;
    const t0 = performance.now();
    const fi=q.has('fi')?+q.get('fi'):1;
    renderFrame({ ...v, spp, shutter:q.has('shutter')?+q.get('shutter'):.5, fade:q.has('filmfade')?filmFade(fi,+q.get('fps')||24,FILM_DURATION):1, frameIndex:fi, q });
    renderer.getContext().finish();
    await new Promise((r) => requestAnimationFrame(r));
    console.log(`[info] view rendered in ${Math.round(performance.now() - t0)} ms, calls=${renderer.info.render.calls}`);
    return Q.has('remoteInspector') && q.get('jpeg')==='1' ? canvas.toDataURL('image/jpeg',Math.max(.5,Math.min(.96,+q.get('jpegQuality')||.8))) : canvas.toDataURL('image/png');
  };
  if (Q.has('skipfirst')) { status(''); window.__READY = true; return; }
  const { getCam, T, tLocal } = viewFromQuery(Q);
  status('rendering...');
  const t0 = performance.now();
  renderFrame({ getCam, T, tLocal, spp: SPP, frameIndex: 1 });
  await new Promise((r) => requestAnimationFrame(r));
  renderer.getContext().finish();
  window.__info.renderMs = Math.round(performance.now() - t0);
  Object.assign(window.__info,window.__frameStats);
  console.log('[info]', JSON.stringify(window.__info));
  status('');
  window.__READY = true;
}

async function runRender() {
  const fps = +Q.get('fps') || 60;
  const total = Math.round(FILM_DURATION * fps);
  const from = +Q.get('from') || 0;
  const to = Math.min(+Q.get('to') || total, total);
  const port = Q.get('port') || 5190;
  const buf = new Uint8Array(W * H * 4);
  window.__progress = { from, to, done: from };
  for (let f = from; f < to; f++) {
    const T = f / fps;
    const shot = Math.min(Math.floor(T / SHOT_DUR), SHOTS.length - 1);
    const tLocal = T - shot * SHOT_DUR;
    const fade=filmFade(f,fps,FILM_DURATION);
    // clamp sub-frame times inside the shot so cuts stay clean
    const getCam = (t) => evalShot(shot, Math.min(Math.max(t, 0), SHOT_DUR - 1e-4));
    renderFrame({ getCam, T, tLocal, dt: 1 / fps, spp: SPP, fade, target: pipeline.outRT, frameIndex: f });
    await renderer.readRenderTargetPixelsAsync(pipeline.outRT, 0, 0, W, H, buf);
    if (!(await fetch(`http://127.0.0.1:${port}/frame?i=${f}&token=${Q.get("token")}`, { method: 'POST', body: buf })).ok) throw new Error('Frame receiver rejected '+f);
    // show the frame on canvas too
    if(Q.get('hdr')!=='1'){pipeline.copyMat.uniforms.tIn.value = pipeline.outRT.texture;
    pipeline._pass(pipeline.copyMat, null);}
    window.__progress.done = f + 1;
    // GPU cool-down: brief idle after every frame, longer rest periodically (iGPU thermals)
    const coolMs = Q.has('cool') ? +Q.get('cool') : 60;
    const restEvery = Q.has('restEvery') ? +Q.get('restEvery') : 250, restMs = Q.has('rest') ? +Q.get('rest') * 1000 : 15000;
    if (coolMs > 0) await new Promise((r) => setTimeout(r, coolMs));
    if (restEvery > 0 && (f + 1 - from) % restEvery === 0) { console.log('[info] cool-down rest after frame', f + 1); await new Promise((r) => setTimeout(r, restMs)); }
  }
  if (!(await fetch(`http://127.0.0.1:${port}/done?token=${Q.get("token")}`, { method: 'POST', body: 'ok' })).ok) throw new Error('Frame receiver rejected completion');
  window.__READY = true;
}

function runDev() {
  status('');
  document.body.classList.add('preview');
  canvas.style.width = canvas.style.height = '100%';
  const hud = document.getElementById('hud');
  const controls = new OrbitControls(camera, canvas);
  const c0 = Q.has('cam') ? explicitCamera() : evalShot(9, 6.5);
  applyCamera(camera, c0);
  controls.target.copy(c0.look);
  controls.update();
  const requested = Number(Q.get('shot'));
  let shot = Number.isInteger(requested) && requested >= 0 && requested < SHOTS.length &&
    (Q.has('shot') || Q.has('play')) ? requested : -1;
  let playing = shot >= 0 && Q.has('play');
  let tLocal = shot < 0 ? 0 : THREE.MathUtils.clamp(Number(Q.get('t')) || 0, 0, SHOT_DUR);
  let last = performance.now(), lastFrameMs = 0, uiTick = -Infinity, frame = 0;
  const free = { focal: c0.focal || 35 };
  function schedule() {
    if (!frame) frame = requestAnimationFrame(loop);
  }
  function seek(index, time, play) {
    shot = index;
    tLocal = time;
    playing = play && shot >= 0;
    controls.enabled = shot < 0;
    last = performance.now();
    uiTick = -Infinity;
    schedule();
  }
  const selectShot = i => seek(i, 0, i >= 0);
  const toggle = () => shot < 0 ? selectShot(0) : seek(shot, tLocal, !playing);
  const ui=createPreviewUI({
    shots:SHOTS,names:ALL_MODULES,quality:QUALITY,width:W,height:H,
    onShot:selectShot,
    onTime:t=>seek(shot,t,false),
    onPlay:toggle,
    onOrbit:()=>selectShot(-1),
    stats:()=>({gpu:window.__info?.gpu,sceneTriangles:window.__info?.tris,drawCalls:window.__frameStats?.calls,submittedTriangles:window.__frameStats?.triangles,geometryMB:Math.round((window.__info?.geometryBytes||0)/1048576),textures:window.__frameStats?.textures,frameMs:Math.round(lastFrameMs)}),
    cam:()=> 'cam='+camera.position.toArray().map(x=>x.toFixed(2)).join(',')+'&look='+controls.target.toArray().map(x=>x.toFixed(2)).join(',')
  });
  window.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey ||
        e.target.closest?.('input, select, button, summary, [contenteditable]')) return;
    if (/^[0-9]$/.test(e.key)) selectShot((+e.key + 9) % 10);
    if (e.key === ' ') { e.preventDefault(); toggle(); }
    if (e.key === 'f') selectShot(-1);
    if (e.key === 'c') ui.copyCamera();
  });
  canvas.addEventListener('webglcontextrestored', schedule);
  function loop() {
    frame = 0;
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.1); last = now;
    if (playing && shot >= 0) { tLocal += dt; if (tLocal >= SHOT_DUR) { shot = (shot + 1) % SHOTS.length; tLocal -= SHOT_DUR; } }
    controls.enabled=shot<0; const frameStart=performance.now();
    if (shot >= 0) {
      const T = shot * SHOT_DUR + tLocal;
      renderFrame({ getCam: (t) => evalShot(shot, t), T, tLocal, spp: 1 });
      const c = evalShot(shot, tLocal); controls.target.copy(c.look);
    } else {
      const T = (now / 1000) % 1000;
      const c = { pos: camera.position.clone(), look: controls.target.clone(), focal: free.focal, focusDist: 20, fstop: 8, post: {} };
      renderFrame({ getCam: () => c, T, tLocal: T, spp: 1 });
    }
    if (hud) hud.textContent = shot >= 0 ? `shot ${shot + 1}/10  ${SHOTS[shot].name}  t=${tLocal.toFixed(2)}` : 'free cam (keys 1-0 play shots, space pause, c copy cam)';
    lastFrameMs=performance.now()-frameStart; if(now-uiTick>250){ui.refresh({shotIndex:shot,t:tLocal,playing});uiTick=now;}
    // A paused shot is static. Redraw on input instead of every display frame.
    if (playing || shot < 0) schedule();
  }
  loop();
  window.__READY = true;
}

main().catch(e => { console.error('[fatal]', e.stack || e); window.previewFailure(e.message || e); });
