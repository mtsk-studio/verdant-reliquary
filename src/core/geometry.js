import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const cube = new T.BoxGeometry();
const bevel = new RoundedBoxGeometry(1, 1, 1, 1, .055);
const dummy = new T.Object3D();
export const v3 = xyz => new T.Vector3(...xyz);

export function mesh(group, geometry, material, position = [0,0,0], scale = [1,1,1], rotation = [0,0,0], shadow = true) {
  const object = new T.Mesh(geometry, material);
  object.position.fromArray(position);
  object.scale.fromArray(scale);
  object.rotation.set(...rotation);
  object.castShadow = shadow;
  object.receiveShadow = true;
  group.add(object);
  return object;
}

export function block(group, material, position, size, rotation, rounded = true) {
  return mesh(group, rounded ? bevel : cube, material, position, size, rotation);
}

export function batch(group, geometry, material, items, shadow = false) {
  if (!items.length) return null;
  const instanced = new T.InstancedMesh(geometry, material, items.length);
  items.forEach(({ p, s = [1,1,1], r = [0,0,0], color }, i) => {
    dummy.position.fromArray(p);
    dummy.scale.fromArray(s);
    dummy.rotation.set(...r);
    dummy.updateMatrix();
    instanced.setMatrixAt(i, dummy.matrix);
    if (color !== undefined) instanced.setColorAt(i, new T.Color(color));
  });
  instanced.castShadow = shadow;
  instanced.receiveShadow = true;
  instanced.computeBoundingSphere();
  group.add(instanced);
  return instanced;
}

export const stones = (group, material, items, rounded = true) => batch(group, rounded ? bevel : cube, material, items, true);

export function consolidate(group) {
  const buckets = new Map();
  group.updateMatrixWorld(true);
  const inverse = group.matrixWorld.clone().invert();
  group.traverse(object => {
    if (!object.isMesh || object.isInstancedMesh || Array.isArray(object.material) ||
      object.material.transparent || object.userData.keep) return;
    const key = [object.material.id, object.castShadow, object.receiveShadow].join('/');
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(object);
  });
  for (const objects of buckets.values()) {
    if (objects.length < 2) continue;
    const copies = objects.map(object => {
      const g = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone();
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, object.matrixWorld));
      for (const name of Object.keys(g.attributes)) {
        if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
      }
      if (!g.hasAttribute('uv')) g.setAttribute('uv',
        new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      return g;
    });
    const geometry = mergeGeometries(copies);
    copies.forEach(copy => copy.dispose());
    if (!geometry) throw new Error('Cannot consolidate static geometry');
    const first = objects[0];
    mesh(group, geometry, first.material, undefined, undefined, undefined, first.castShadow).receiveShadow = first.receiveShadow;
    objects.forEach(object => object.removeFromParent());
  }
}

export function surface(positions, uv, indices) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function branch(points, radii, sides = 9, segments = 16) {
  const curve = new T.CatmullRomCurve3(points.map(v3));
  const frames = curve.computeFrenetFrames(segments, false);
  const positions = [], uv = [], indices = [];
  const sample = new T.Vector3();
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const station = u * (radii.length - 1);
    const a = Math.min(Math.floor(station), radii.length - 2);
    const radius = T.MathUtils.lerp(radii[a], radii[a + 1], station - a);
    const point = curve.getPointAt(u);
    for (let j = 0; j <= sides; j++) {
      const theta = j / sides * Math.PI * 2;
      const flute = 1 + .13 * Math.sin(5 * theta + u * 8) + .07 * Math.cos(3 * theta - u * 12);
      sample.copy(point).addScaledVector(frames.normals[i], Math.cos(theta) * radius * flute)
        .addScaledVector(frames.binormals[i], Math.sin(theta) * radius * flute);
      positions.push(...sample);
      uv.push(j / sides, u);
      if (i < segments && j < sides) {
        const p = i * (sides + 1) + j;
        indices.push(p, p + 1, p + sides + 1, p + sides + 1, p + 1, p + sides + 2);
      }
    }
  }
  return surface(positions, uv, indices);
}

export function petal(length = 1, width = .24, bow = .3, steps = 8) {
  const points = [], uvs = [], triangles = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const w = Math.max(.002, Math.pow(Math.sin(Math.PI * u), .75) * width);
    for (let j = -1; j <= 1; j++) {
      points.push(j * w, Math.sin(Math.PI * u) * bow - Math.abs(j) * w * .31 - u ** 3 * bow * .7, u * length);
      uvs.push((j + 1) / 2, u);
      if (i < steps && j < 1) {
        const k = i * 3 + j + 1;
        triangles.push(k, k + 3, k + 1, k + 1, k + 3, k + 4);
      }
    }
  }
  return surface(points, uvs, triangles);
}

export function extrusion(profile, depth, bevelSize = 0) {
  const shape = new T.Shape();
  profile.forEach(([x, y], i) => i ? shape.lineTo(x, y) : shape.moveTo(x, y));
  shape.closePath();
  const geometry = new T.ExtrudeGeometry(shape, {
    depth, steps: 1, bevelEnabled: bevelSize > 0, bevelSize, bevelThickness: bevelSize, bevelSegments: 1
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}
