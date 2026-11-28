import * as T from 'three';
import { random } from './rng.js';
import { makeMaterials } from './materials.js';
import { presets } from './env.js';
import { DEFAULT_SEED, heightField, site } from '../layout.js';
import * as terrain from '../world/terrain.js';
import * as hydrology from '../world/hydrology.js';
import * as sanctuary from '../world/sanctuary.js';
import * as ruins from '../world/ruins.js';
import * as reliquary from '../world/reliquary.js';
import * as vegetation from '../world/vegetation.js';
import * as roots from '../world/roots.js';
import * as artifacts from '../world/artifacts.js';
import * as wildlife from '../world/wildlife.js';
import * as effects from '../world/effects.js';

const builders = {terrain, hydrology, sanctuary, ruins, reliquary, vegetation, roots, artifacts, wildlife, effects};
export const moduleNames = Object.keys(builders);

export async function buildWorld({seed = DEFAULT_SEED, quality = 'preview', names = moduleNames, status = () => {}} = {}) {
  if (!Object.hasOwn(presets, quality)) throw new Error('Unknown quality ' + quality);
  for (const name of names) if (!Object.hasOwn(builders, name)) throw new Error('Unknown world module ' + name);
  const time = {value: 0};
  const materials = makeMaterials(time);
  const ground = heightField(seed);
  const world = new T.Group();
  world.name = 'Verdant Reliquary';
  const modules = {};
  const context = {seed, time, materials, ground, site, quality, preset: presets[quality], modules};
  for (const name of moduleNames.filter(name => names.includes(name))) {
    status('Building ' + name);
    const result = await builders[name].build({...context, rng: random(seed + ':' + name)});
    if (!result.object?.isObject3D || typeof result.update !== 'function' || typeof result.finalize !== 'function') {
      throw new Error('Invalid module contract: ' + name);
    }
    modules[name] = result;
    world.add(result.object);
  }
  const anchors = Object.assign({}, ...Object.values(modules).map(module => module.anchors));
  for (const module of Object.values(modules)) await module.finalize({...context, anchors});
  const update = (seconds, underground = false) => {
    time.value = seconds;
    for (const module of Object.values(modules)) module.update(seconds, underground);
  };
  return {world, modules, anchors, update, ground, quality, seed,
    colliders: Object.values(modules).flatMap(module => module.colliders),
    ambientVolumes: Object.values(modules).flatMap(module => module.ambientVolumes)};
}

export function worldStats(built) {
  const modules = {};
  for (const [name, module] of Object.entries(built.modules)) {
    const stats = {drawables: 0, instances: 0, triangles: 0};
    module.object.traverse(object => {
      if (!object.isMesh && !object.isPoints) return;
      stats.drawables++;
      const count = object.isInstancedMesh ? object.count : 1;
      if (object.isInstancedMesh) stats.instances += count;
      if (object.isMesh) stats.triangles += count * ((object.geometry.index?.count ||
        object.geometry.attributes.position.count) / 3);
    });
    modules[name] = stats;
  }
  return modules;
}
