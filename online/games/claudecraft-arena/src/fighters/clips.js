// Decoder and sampler for art/export/fighters/clips.bin (written by art/tools/pack-clips.mjs).
//
// A clip is a list of frames. A frame is the position of the pelvis (metres, model space) and one local rotation for each of
// the 42 animated bones. The rotations REPLACE the bone's rest rotation, they are not offsets. Bones outside the list
// (cloth, hair, shoulder plates) keep their rest pose or are moved by code.
//
// Stream per clip: 3 * n Int16 pelvis (1e-4 m), then per bone 3 or 3 * n Int16 (x, y, z of a unit quaternion with w >= 0).

export const POSE_SIZE = 3 + 42 * 4;

/**
 * @typedef {object} Clip
 * @property {string} name e.g. 'attack_1'
 * @property {number} n frames
 * @property {number} dur seconds
 * @property {boolean} loop
 * @property {number} hitAt seconds until the blow lands, 0 when the clip has none
 * @property {number} speed m/s of the ground under a movement clip, 0 for others
 * @property {number} dir degrees of travel relative to facing, movement clips only
 * @property {number} phase 0..1 shift that puts the left foot down at phase 0, movement clips only
 * @property {number} duty share of the cycle a foot stays on the ground
 * @property {Uint8Array} feet which foot stands per original frame: bit 1 left, bit 2 right
 * @property {number|number[]|null} gl where the left hand holds a long weapon (share of the arm), null = one-handed  @property {number|number[]} glw how firmly
 * @property {number} turn degrees per second the body spins @property {boolean} noLock feet may slide @property {boolean} float hovers
 * @property {[number, number]|null} away seconds in which an idle looks around by itself
 * @property {Float32Array} data n * POSE_SIZE
 */

/**
 * @param {ArrayBuffer} bytes clips.bin
 * @param {object} json clips.json
 * @returns {{ bones: string[], classes: Record<string, { height: number, bones: [string, string, ...number[]][], lens: object, radii: object, hip: number }>,
 *   get(cls: string, name: string): Clip|null, names(cls: string): string[] }}
 */
export function decodeClips(bytes, json) {
  const raw = new Int16Array(bytes);
  const ready = new Map();
  const get = (cls, name) => {
    const key = cls + '/' + name;
    if (ready.has(key)) return ready.get(key);
    const row = json.clips[key];
    if (!row) return null;
    const data = new Float32Array(row.n * POSE_SIZE);
    let at = row.off;
    for (let f = 0; f < row.n; f++) for (let i = 0; i < 3; i++) data[f * POSE_SIZE + i] = raw[at++] / 1e4;
    for (let bone = 0; bone < 42; bone++) {
      const moving = row.mask.charCodeAt(bone) === 49;
      const start = at;
      for (let f = 0; f < row.n; f++) {
        const o = moving ? start + f * 3 : start;
        const x = raw[o] / 32767, y = raw[o + 1] / 32767, z = raw[o + 2] / 32767;
        const p = f * POSE_SIZE + 3 + bone * 4;
        data[p] = x;
        data[p + 1] = y;
        data[p + 2] = z;
        data[p + 3] = Math.sqrt(Math.max(0, 1 - x * x - y * y - z * z));
      }
      at = start + (moving ? row.n * 3 : 3);
    }
    const clip = { name, n: row.n, dur: row.dur, loop: !!row.loop, hitAt: row.hitAt ?? 0, speed: row.speed ?? 0, dir: row.dir ?? 0, phase: row.phase ?? 0, duty: row.duty ?? 0.5, turn: row.turn ?? 0,
      feet: contacts(row.feet), gl: row.gl ?? null, glw: row.glw ?? 1, noLock: !!row.noLock, float: !!row.float, away: row.away ?? null, data };
    ready.set(key, clip);
    return clip;
  };
  return { bones: json.bones, classes: json.classes, get, names: (cls) => Object.keys(json.clips).filter((k) => k.startsWith(cls + '/')).map((k) => k.slice(cls.length + 1)) };
}

/** '3x2,1x5' -> 3 3 1 1 1 1 1 */
function contacts(text) {
  const out = [];
  for (const run of (text ?? '').split(',')) if (run) out.push(...Array(+run.slice(2)).fill(+run[0]));
  return Uint8Array.from(out);
}
/** Which feet stand at time t: bit 1 left, bit 2 right. */
export function feetAt(clip, t) {
  let k = t / clip.dur;
  k = clip.loop ? k - Math.floor(k) : k < 0 ? 0 : k > 1 ? 1 : k;
  return clip.feet[Math.round(k * (clip.feet.length - 1))] ?? 0;
}
/** Value of a number or of a list with one entry per frame. */
export function trackAt(clip, track, t) {
  if (typeof track === 'number') return track;
  let k = t / clip.dur;
  k = clip.loop ? k - Math.floor(k) : k < 0 ? 0 : k > 1 ? 1 : k;
  const at = k * (track.length - 1), i = Math.floor(at), j = Math.min(track.length - 1, i + 1);
  return track[i] + (track[j] - track[i]) * (at - i);
}

/** Pose at time t (seconds) into out[POSE_SIZE]. Loops wrap, others hold their last frame. */
export function samplePose(clip, t, out) {
  const last = clip.n - 1;
  let k = clip.dur > 0 ? t / clip.dur : 0;
  k = clip.loop ? k - Math.floor(k) : k < 0 ? 0 : k > 1 ? 1 : k;
  const at = k * last, i = Math.min(last, at | 0), j = Math.min(last, i + 1), b = at - i, a = 1 - b;
  const d = clip.data, p = i * POSE_SIZE, q = j * POSE_SIZE;
  out[0] = d[p] * a + d[q] * b;
  out[1] = d[p + 1] * a + d[q + 1] * b;
  out[2] = d[p + 2] * a + d[q + 2] * b;
  for (let e = 3; e < POSE_SIZE; e += 4) mix(out, e, d, p + e, d, q + e, b);
  return out;
}

/** out[o..] = nlerp of two quaternions by t, along the short way. */
export function mix(out, o, a, i, b, j, t) {
  const s = a[i] * b[j] + a[i + 1] * b[j + 1] + a[i + 2] * b[j + 2] + a[i + 3] * b[j + 3] < 0 ? -t : t, r = 1 - t;
  const x = a[i] * r + b[j] * s, y = a[i + 1] * r + b[j + 1] * s, z = a[i + 2] * r + b[j + 2] * s, w = a[i + 3] * r + b[j + 3] * s;
  const n = 1 / Math.sqrt(x * x + y * y + z * z + w * w || 1);
  out[o] = x * n;
  out[o + 1] = y * n;
  out[o + 2] = z * n;
  out[o + 3] = w * n;
}

/** Blend a whole pose towards another: out = a * (1 - t) + b * t. mask(boneIndex) => 0..1 limits it to some bones. */
export function blendPose(out, a, b, t, mask = null) {
  const p = mask ? mask(-1) * t : t;
  for (let i = 0; i < 3; i++) out[i] = a[i] + (b[i] - a[i]) * p;
  for (let bone = 0; bone < 42; bone++) {
    const o = 3 + bone * 4;
    mix(out, o, a, o, b, o, mask ? mask(bone) * t : t);
  }
  return out;
}

/** Write a pose to three.js bones. bones: array in the order of clips.bones. */
export function applyPose(bones, pose) {
  bones[0].position.set(pose[0], pose[1], pose[2]);
  for (let i = 0; i < 42; i++) {
    const o = 3 + i * 4;
    bones[i].quaternion.set(pose[o], pose[o + 1], pose[o + 2], pose[o + 3]);
  }
}
