export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
function lattice(x, z, seed) {
  let u = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ seed;
  u = Math.imul(u ^ (u >>> 13), 1274126177);
  return ((u ^ (u >>> 16)) >>> 0) / 4294967295;
}
export function fbm(x, z, seed, octaves = 4) {
  let sum = 0;
  let weight = .5;
  for (let i = 0; i < octaves; i++) {
    const ix = Math.floor(x), iz = Math.floor(z);
    const u = smooth(0, 1, x - ix), v = smooth(0, 1, z - iz);
    sum += weight * mix(mix(lattice(ix, iz, seed + i), lattice(ix + 1, iz, seed + i), u),
      mix(lattice(ix, iz + 1, seed + i), lattice(ix + 1, iz + 1, seed + i), u), v);
    x *= 2.03;
    z *= 2.03;
    weight *= .5;
  }
  return sum;
}
