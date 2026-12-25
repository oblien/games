// Gardener + mower + hat of one look, baked into one skinned mesh and its outline.
import * as THREE from 'three';
import { GARDENERS, MOWERS, HATS } from '../../content.js';
import { bakeRig } from '../bake.js';
import { bone, light, dark } from './kit.js';
import { buildGardener, rack } from './gardeners.js';
import { RIDES } from './mowers.js';

const palettes = new Map();
/** Colours of a player from a LAWN row. */
export function palette(lawn) {
  let c = palettes.get(lawn.tip);
  if (!c) palettes.set(lawn.tip, (c = { tip: lawn.tip, root: lawn.root, light: light(lawn.tip, 0.4), dark: dark(lawn.tip, 0.35) }));
  return c;
}
/** The unbaked groups. Also used by tests. */
export function buildFigure(look, lawn, { ride = true } = {}) {
  const c = palette(lawn), who = GARDENERS[look[0]] ?? GARDENERS[0], spec = RIDES[(MOWERS[look[1]] ?? MOWERS[0]).id] ?? RIDES.faithful, hat = HATS[look[2]] ?? HATS[0];
  const root = new THREE.Group(), tilt = bone(root, 'tilt');
  if (ride) spec.build(bone(tilt, 'ride'), c);
  const seat = bone(tilt, 'seat', ride ? spec.seat : [0, 0, 0]), parts = buildGardener(seat, who.id, c, hat.id);
  if (ride && spec.pack) bone(tilt, 'pack', spec.pack);
  else {
    if (ride) rack(parts.body, c);
    bone(parts.body, 'pack', [0, 0.98, -0.57]);
  }
  return { root, spec, who };
}
/**
 * @param {number[]} look see LOOK in protocol.js @param {{tip:string, root:string}} lawn row of LAWN @param {THREE.Material} material
 * @returns {ReturnType<typeof bakeRig> & { spec:object, who:object, spin:THREE.Bone|undefined }}
 */
export function createRig(look, lawn, material, options) {
  const { root, spec, who } = buildFigure(look, lawn, options), baked = bakeRig(root, { material, outline: 0.036, shade: 0.55 });
  baked.bones.dizzy.scale.setScalar(0.0001);
  baked.bones.tongue.scale.setScalar(0.0001);
  return Object.assign(baked, { spec, who, spin: baked.bones.spin, frontY: baked.bones.front?.position.y ?? 0 });
}
