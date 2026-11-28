import {Group} from 'three';
export function layer(name) {
  const object = new Group();
  object.name = name;
  return {object, anchors: {}, update() {}, finalize() {}, ambientVolumes: [], colliders: []};
}
