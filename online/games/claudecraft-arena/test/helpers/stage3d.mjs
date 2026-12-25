// The real fighters module without a screen: real models, clips and materials, no textures, no WebGL. For tests that look at bodies.
//
//   const stage = await stage3d(session);        { fighters, engine, ctx, update(dt) }
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { createFighters } from '../../src/fighters/index.js';

const file = (name) => readFileSync(new URL('../../art/export/' + name, import.meta.url)), models = new Map();
globalThis.self ??= globalThis; // three asks for it while it reads a file
async function load(name) {
  await MeshoptDecoder.ready;
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), raw = file(name);
  loader.register(() => ({ name: 'no-pictures', loadTexture: () => Promise.resolve(new THREE.Texture()) }));
  return loader.parseAsync(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length), '');
}
export const assets = {
  bytes: async (name) => new Uint8Array(file(name)).slice().buffer,
  json: async (name) => JSON.parse(file(name)),
  glb(name) {
    if (!models.has(name)) models.set(name, load(name));
    return models.get(name);
  },
};
/** @param {{ frame: import('../../src/protocol.js').Frame, onEvent?: Function }} session */
export async function stage3d(session, { phone = false } = {}) {
  const engine = { scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(55, 16 / 9, 0.15, 900), gfx: { phone } }, ctx = { engine, assets, session, parts: {}, settings: {} }, fighters = (ctx.parts.fighters = createFighters(ctx));
  await fighters.preload();
  session.onEvent?.((e, frame) => fighters.onEvent(e, frame));
  return {
    fighters, engine, ctx,
    /** Looks at the fight from behind whoever is watched, like the real camera. */
    update(dt, frame = session.frame) {
      const w = frame.watch, a = w?.yaw ?? 0;
      if (frame.screen === 'play' && w) engine.camera.position.set(w.x - Math.sin(a) * 9, 4.6, w.z - Math.cos(a) * 9), engine.camera.lookAt(w.x + Math.sin(a) * 4, 1.2, w.z + Math.cos(a) * 4);
      else engine.camera.position.set(0, 1.7, 7), engine.camera.lookAt(0, 1.1, 0);
      fighters.update(frame, dt);
    },
  };
}
