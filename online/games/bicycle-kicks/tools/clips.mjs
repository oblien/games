// Records the original animations: starts the captured module in Node (rules off, pose solver on), plays each action and turns its
// skin matrices into local rotations of our skeleton. Output: .cache/assets/clips.bin.gz, read by src/cast/clips.js.
//   u32 header length, JSON { clips: { name: { first, frames, loop, hit } }, stride }, then per frame i16 x 56 (14 quaternions) + f32 x 19 (hips x y z, 16 parameters)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { library } from '../../../shared/build.mjs';
import { embedded } from './riv.mjs';
import { puppet } from './wasm.mjs';
import { createPuppet } from '../src/engine/host.js';
import { RIG_FLOATS } from '../src/engine/gl.js';
import { PARENT, PIVOT, SCALE } from '../src/cast/rig.js';

export async function recorder(dir) {
  const files = { 'puppet.wasm': puppet(embedded(library('bicycle-kicks/file.riv')).get('scripts_as').subarray(1), [350]) };
  for (const n of ['Town', 'TownFaces', 'TownNear', 'Forward', 'Triangles', 'Voices']) files[n] = gunzipSync(readFileSync(join(dir, n + '.gz')));
  const bundles = {};
  for (const n of ['Forward', 'Pitch', 'Optics', 'Viewfinder']) bundles[n] = gunzipSync(readFileSync(join(dir, n + '.shader.gz')));
  let id = 0, rig = null;
  const backend = {
    own: {}, add: () => ++id, picture: () => ({}),
    imports: (mem, str) => new Proxy({
      features: () => 0, shader_target: () => 1, target_view: () => 0, pass_finish: () => {},
      shader_asset_bytes: (c, p, n, out, cap) => { const b = bundles[str(p, n).replace(/^\//, '')]; if (cap) new Uint8Array(mem(), out, cap).set(b.subarray(0, cap)); return b.length; },
      buffer_update: (b, off, p, n) => { if (n === RIG_FLOATS * 4) rig ??= new Float32Array(mem().slice(p, p + n)); },
    }, { get: (t, k) => t[k] ?? (/release$|^pass_/.test(k) && k !== 'pass_begin' ? () => {} : () => ++id) }),
  };
  const game = await createPuppet({ backend, files }), cam = { x: 0, z: 0, ppm: 60, dist: 14, anchor: 0.7, dusk: 0, sinPitch: 0.28, cosPitch: 0.96, sinYaw: 0, cosYaw: 1 };
  game.resize(720, 450);
  /** One 60 Hz frame with player 0 in state a. @returns the rig, 2052 floats */
  return (a, extra) => {
    rig = null;
    game.frame(cam, 1 / 60, ({ match, players, teams, cast, wi, wf }) => {
      wf(match + 48, 40); wf(match + 56, 0); wf(match + 64, 0.1);
      players.forEach((p, i) => { const s = i ? { x: 80 + i } : a; wf(p, s.x ?? 0); wf(p + 8, s.z ?? 0); wf(p + 48, s.x ?? 0); wf(p + 56, s.z ?? 0); wf(p + 16, s.vx ?? 0); wf(p + 24, s.vz ?? 0); wf(p + 32, 1); wf(p + 40, (((s.phase ?? 0) % 1) + 1) % 1); wi(p + 64, s.shot ?? 0); wi(p + 68, s.dash ?? 0); wi(p + 76, s.t76 ?? 0); wi(p + 80, s.t80 ?? 0); wi(p + 84, s.slide ?? 0); wf(p + 88, 1); wf(p + 96, 0); wi(p + 108, s.bike ?? 0); });
      wi(teams[0] + 20, a.charge ?? 0);
      extra?.({ match, cast, wi, wf });
    });
    return rig;
  };
}
const clampN = (a, n) => Math.max(0, Math.min(n, a));
/** name: [frames, warm-up frames, state(i), loop, frame of the ball contact, extra(i)] */
export const RECIPES = {
  idle: [90, 60, () => ({}), true],
  jog: [32, 64, (i) => ({ x: (i * 2.9) / 60, vx: 2.9, phase: i / 32 }), true],
  run: [24, 48, (i) => ({ x: (i * 6.2) / 60, vx: 6.2, phase: i / 24 }), true],
  sprint: [20, 60, (i) => ({ x: (i * 8.6) / 60, vx: 8.6, phase: i / 20 }), true],
  drive: [40, 40, (i) => (i < 23 ? { charge: clampN(i, 22) } : { shot: clampN(39 - i, 16) }), false, 23],
  dash: [18, 40, (i) => ({ x: i < 0 ? 0 : i * 0.22, vx: i < 0 ? 0 : 13, phase: i / 18, dash: i < 0 ? 0 : clampN(9 - i, 9) }), false],
  bicycle: [58, 20, (i) => ({ bike: i < 0 ? 0 : clampN(52 - i, 52) }), false, 12],
  slide: [44, 20, (i) => ({ x: Math.max(0, i) * 0.05, slide: i < 0 ? 0 : clampN(36 - i, 36) }), false, 6],
  stumble: [40, 30, (i) => ({ t76: i < 0 ? 0 : clampN(36 - i, 36) }), false],
  stun: [40, 30, (i) => ({ t80: i < 0 ? 0 : clampN(36 - i, 36) }), false],
  cheer: [60, 40, () => ({}), true, 0, (i, { cast, wi, wf }) => { if (cast[0]) { wi(cast[0] + 16, 0); wf(cast[0] + 24, i < 0 ? 0 : Math.min(1, i / 25)); } }],
};
function quat(m) {
  const [a, b, c, d, e, f, g, h, i] = m, t = a + e + i;
  let q;
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(h - f) / s, (c - g) / s, (d - b) / s, s / 4]; }
  else if (a > e && a > i) { const s = Math.sqrt(1 + a - e - i) * 2; q = [s / 4, (b + d) / s, (c + g) / s, (h - f) / s]; }
  else if (e > i) { const s = Math.sqrt(1 + e - a - i) * 2; q = [(b + d) / s, s / 4, (f + h) / s, (c - g) / s]; }
  else { const s = Math.sqrt(1 + i - a - e) * 2; q = [(c + g) / s, (f + h) / s, s / 4, (d - b) / s]; }
  return q;
}
/** Rotation (row-major 3x3) of one skin matrix, scale removed. */
const rotation = (rig, b) => {
  const o = b * 16, m = [0, 1, 2].map((c) => { const v = [rig[o + c * 4], rig[o + c * 4 + 1], rig[o + c * 4 + 2]], l = Math.hypot(...v); return v.map((x) => x / l); });
  return [m[0][0], m[1][0], m[2][0], m[0][1], m[1][1], m[2][1], m[0][2], m[1][2], m[2][2]];
};
const mulT = (a, b) => [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => a[i] * b[j] + a[3 + i] * b[3 + j] + a[6 + i] * b[6 + j])); // transpose(a) * b
export function toPose(rig, x, z) {
  const rot = PARENT.map((_, b) => rotation(rig, b)), q = [];
  PARENT.forEach((p, b) => q.push(...quat(p < 0 ? rot[b] : mulT(rot[p], rot[b]))));
  const v = PIVOT[0], hip = [0, 1, 2].map((k) => rig[k] * v[0] + rig[4 + k] * v[1] + rig[8 + k] * v[2] + rig[12 + k]);
  return { q, hip: [hip[0] - x, hip[1], hip[2] - z], p: [...rig.subarray(14 * 16, 15 * 16)] };
}
export async function recordClips(dir, { log = false } = {}) {
  const play = await recorder(dir), header = { clips: {}, stride: 56 * 2 + 19 * 4 }, frames = [];
  for (const [name, [n, warm, state, loop, hit = 0, extra]] of Object.entries(RECIPES)) {
    for (let i = 0; i < 40; i++) play({ x: 60 });
    header.clips[name] = { first: frames.length, frames: n, loop: !!loop, hit };
    for (let i = -warm; i < n; i++) { const s = state(i), rig = play(s, extra && ((k) => extra(i, k))); if (i >= 0) frames.push(toPose(rig, s.x ?? 0, s.z ?? 0)); }
    if (log) { const f = frames.slice(-n), y = f.map((v) => v.hip[1]); console.log(name.padEnd(8), 'hips', Math.min(...y).toFixed(2), '..', Math.max(...y).toFixed(2), 'params', f[n >> 1].p.map((v) => +v.toFixed(2)).join(' ')); }
  }
  const body = Buffer.alloc(frames.length * header.stride);
  frames.forEach((f, i) => {
    const o = i * header.stride;
    f.q.forEach((v, k) => body.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), o + k * 2));
    [...f.hip, ...f.p].forEach((v, k) => body.writeFloatLE(v, o + 112 + k * 4));
  });
  const json = Buffer.from(JSON.stringify(header)), pad = Buffer.alloc((4 - ((4 + json.length) % 4)) % 4, 32), head = Buffer.alloc(4);
  head.writeUInt32LE(json.length + pad.length);
  writeFileSync(join(dir, 'clips.bin.gz'), gzipSync(Buffer.concat([head, json, pad, body]), { level: 9 }));
  return frames.length;
}
if (process.argv[1]?.endsWith('clips.mjs')) console.log('frames', await recordClips(join(import.meta.dirname, '../.cache/assets'), { log: true }), 'scale', SCALE);
