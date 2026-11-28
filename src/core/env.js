import { Vector3 } from 'three';
export const sunDirection = new Vector3(-.59, .73, .33).normalize();
export const presets = Object.freeze({
  draft: { shadow: 1024, foliage: .48, terrain: 112, ao: .15, dof: .22, reflection: 256, pixelRatio: .65 },
  preview: { shadow: 1536, foliage: .78, terrain: 152, ao: .22, dof: .42, reflection: 448, pixelRatio: .8 },
  final: { shadow: 2048, foliage: 1, terrain: 200, ao: .29, dof: .75, reflection: 768, pixelRatio: 1 }
});
