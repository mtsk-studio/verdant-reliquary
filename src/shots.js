import { CatmullRomCurve3, Vector3 } from 'three';
import {clamp, mix} from './core/noise.js';
import {shotKeys} from './shotkeys/index.js';

export const SHOT_SECONDS=7;
export const FPS=60;
export const SHOT_FRAMES=SHOT_SECONDS*FPS;
export const FILM_FRAMES=shotKeys.length*SHOT_FRAMES;
export const FILM_SECONDS=shotKeys.length*SHOT_SECONDS;
export const shots=shotKeys.map(shot=>({...shot,
  rail:new CatmullRomCurve3(shot.keys.map(key=>new Vector3(...key[0]))),
  aim:new CatmullRomCurve3(shot.keys.map(key=>new Vector3(...key[1])))
}));

export function frameLocation(frame) {
  if(!Number.isInteger(frame)||frame<0||frame>=FILM_FRAMES) throw new RangeError('Frame must be in [0, '+(FILM_FRAMES-1)+']');
  const index=Math.floor(frame/SHOT_FRAMES);
  return {index, seconds:(frame-index*SHOT_FRAMES)/FPS};
}

export function shotAt(index, seconds) {
  const shot=shots[index];
  if(!shot||!Number.isFinite(seconds)) throw new RangeError('Invalid shot or time');
  const t=clamp(seconds/SHOT_SECONDS,0,1);
  const u=t*t*(3-2*t);
  const endpoint=t===0?shot.keys[0]:t===1?shot.keys.at(-1):null;
  const position=endpoint?new Vector3(...endpoint[0]):shot.rail.getPoint(u);
  const look=endpoint?new Vector3(...endpoint[1]):shot.aim.getPoint(u);
  const k=u*(shot.keys.length-1);
  const i=Math.min(Math.floor(k),shot.keys.length-2), f=k-i;
  const [a,b]=shot.keys.slice(i,i+2);
  const focus=key=>key[4]??new Vector3(...key[0]).distanceTo(new Vector3(...key[1]));
  const [shadowCenter,shadowRadius]=shot.shadow;
  return {position,look,focal:mix(a[2],b[2],f),fstop:mix(a[3],b[3],f),focus:mix(focus(a),focus(b),f),
    exposure:shot.exposure,shadowCenter,shadowRadius,underground:!!shot.underground,
    underwater:!!shot.underwater&&position.y<-.56,index};
}
export function cameraClearance(sample,built) {
  const p=sample.position;
  const realm=sample.underground?'underground':'surface';
  const hits=built.colliders.filter(({min,max,realm:region})=>region===realm&&
    p.x>min[0]-.08&&p.x<max[0]+.08&&p.y>min[1]-.08&&p.y<max[1]+.08&&p.z>min[2]-.08&&p.z<max[2]+.08);
  const ground=sample.underground? -13.83 : built.ground(p.x,p.z);
  return {groundClearance:p.y-ground,hits:hits.map(hit=>hit.name)};
}
