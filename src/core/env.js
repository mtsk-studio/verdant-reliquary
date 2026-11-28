import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Global environment: the single source of truth for the golden-hour setup.
// Coordinates: metres, +Y up, +X east, +Z south (so north is -Z).
// ---------------------------------------------------------------------------

const deg = Math.PI / 180;

// Low early-morning sun from the east-southeast.
export function resolveLightingProfile(q=new URLSearchParams()){
 const read=(key,def,min,max)=>{
  const raw=q.get(key);if(raw===null||raw.trim()==='')return def;
  const n=Number(raw);return Number.isFinite(n)&&n>=min&&n<=max?n:def;
 };
 const v8=q.get('v8')==='1';
 const elevation=read('sunElev',v8?10.5:19,2,65),azimuth=read('sunAz',v8?34:73,-180,180);
 const sunIntensity=read('sunPower',v8?6.8:8.2,.1,16),envIntensity=read('skyFill',v8?.44:.78,.05,2.5);
 const e=elevation*deg,a=azimuth*deg;
 return {elevation,azimuth,sunIntensity,envIntensity,direction:[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)]};
}
const profile=resolveLightingProfile(typeof location==='undefined'?new URLSearchParams():new URLSearchParams(location.search));
export const SUN_ELEVATION=profile.elevation*deg;
export const SUN_AZ_DIR=new THREE.Vector2(Math.cos(profile.azimuth*deg),Math.sin(profile.azimuth*deg));
export const sunDir=new THREE.Vector3(...profile.direction);

export const ENV = {
  sunDir,
  // colour of direct sunlight at the ground (linear). ~3300K, slightly rosy
  sunColor: new THREE.Color().setRGB(1.0, 0.72, 0.48),
  sunIntensity: profile.sunIntensity,
  // overall sky radiance scale used by the sky shader
  skySunIntensity: 20.0,
  envIntensity: profile.envIntensity,
  exposure: 1.0,
  // fog / aerial perspective
  fogDensity: 1.0, // runtime multiplier (scene.fog.density)
};

// Global uniforms shared BY REFERENCE across every custom shader / patched material.
export const G = {
  uTime: { value: 0 },
  uWindDir: { value: new THREE.Vector2(0.8, 0.6).normalize() },
  uWindStrength: { value: 1.0 },
  uSunDir: { value: sunDir.clone() },
  uSunColor: { value: new THREE.Vector3(ENV.sunColor.r, ENV.sunColor.g, ENV.sunColor.b).multiplyScalar(ENV.sunIntensity) },
  uFrame: { value: 0 },
  uShot: { value: -1 }, // current film shot index (-1 = free camera)
};

// Shared wind GLSL. Requires uniforms uTime, uWindDir, uWindStrength (added by patch()).
// windOffset(worldPos, flex) returns a world-space displacement. flex ~0 at trunk, 1 at leaf tips.
export const WIND_GLSL = /* glsl */ `
vec3 windOffset(vec3 wp, float flex){
  float t = uTime;
  vec2 wd = uWindDir;
  float gust = 0.55 + 0.45 * sin(t * 0.37 + dot(wp.xz, wd) * 0.05) * sin(t * 0.23 + wp.x * 0.02);
  float sway = sin(t * 1.3 + dot(wp.xz, vec2(0.13, 0.11))) * 0.6 + sin(t * 2.1 + wp.y * 0.4 + wp.x * 0.3) * 0.3;
  float flutter = sin(t * 7.0 + dot(wp, vec3(2.1, 1.7, 2.9))) * 0.25 + sin(t * 11.0 + dot(wp, vec3(3.7, 2.3, 1.9))) * 0.12;
  vec3 o;
  o.xz = wd * (sway * 0.06 + gust * 0.05) * flex;
  o.y = flutter * 0.02 * flex;
  o.xz += vec2(flutter * 0.015, -flutter * 0.012) * flex;
  return o * uWindStrength;
}
`;
