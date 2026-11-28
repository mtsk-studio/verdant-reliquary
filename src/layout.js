import { fbm, mix, smooth } from './core/noise.js';
import { hash } from './core/rng.js';

export const DEFAULT_SEED = 'river-of-glass';
export const site = Object.freeze({
  sanctuary: [0, 3.1, -13], tower: [0, 14.4, -17], entrance: [0, 7, -1.1],
  stairs: { halfWidth: 4, near: 13, far: 1, height: 3.1 },
  court: [0, 0, 15], waterfall: [-20, 11.5, -9], cascadeLip: [-20, 11.35, -8.6],
  westPool: { x: -20, z: 3, rx: 13, rz: 19, y: -.7 },
  archivePool: { x: 22, z: 12, rx: 15, rz: 17, y: -.56 },
  tree: [-12, .1, 17], secondTree: [12.5, .15, 27],
  inscription: [2.65, 1.85, 22.64],
  guardians: [[-6.3, 0, 14], [6.3, 0, 14], [-7, 0, 6.3], [7, 0, 6.3], [-8, 0, -2], [8, 0, -2]],
  passage: [10, 3.35, -7], vine: [10.7, 5, 3.4], capital: [7.8, 11.9, -.84],
  chamber: [0, -14, -15], artifact: [0, -10.9, -15], tablet: [21, -1.27, 11],
  orchid: [-4.7, 2.52, 22.8], canopyLeaf: [18, 23.3, 28],
  waterRoutes: [[-20, -9], [-20, 3], [-29, 27], [-37, 48]],
  road: [[0, 45], [0, 13], [0, 1], [0, -21]]
});

export function poolDistance(x, z, pool) {
  return Math.hypot((x - pool.x) / pool.rx, (z - pool.z) / pool.rz);
}

export function heightField(seed) {
  const key = hash(seed);
  return (x, z) => {
    const ripple = (fbm(x * .105, z * .105, key) - .45) * 3;
    const banks = 11 * smooth(27, 59, Math.abs(x)) + 9 * smooth(24, 54, -z);
    const ravine = smooth(25, 68, Math.hypot(x, z * .6));
    let y = ripple + banks + ravine * (fbm(x * .034, z * .034, key, 5) - .3) * 30;
    const axis = (1 - smooth(4.2, 7, Math.abs(x))) * smooth(-2, 12, z);
    y = mix(y, -.2, axis);
    const base = (1 - smooth(9.9, 15, Math.abs(x))) * (1 - smooth(11, 19, Math.abs(z + 13)));
    y = mix(y, -.45, base);
    for (const pool of [site.westPool, site.archivePool]) {
      const d = poolDistance(x, z, pool);
      y = mix(pool.y - 2.9 + .45 * ripple + d * d * 2, y, smooth(.81, 1.09, d));
    }
    return y;
  };
}

export const isWet = (x, z, border = 1) => [site.westPool, site.archivePool].some(p => poolDistance(x, z, p) < border);
export const isCeremonial = (x, z) => (Math.abs(x) < 9 && z > -30 && z < 31) ||
  (x > 8 && x < 14 && z > -20 && z < 9);
