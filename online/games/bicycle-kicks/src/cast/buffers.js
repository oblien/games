// CastBuffers: everything the GPU needs to draw the kids, keepers and THE BIKE. The cast package fills it, the engine reads it.
// Frozen contract. Skin matrices are column-major mat4, world x inverse bind, in WORLD space (after space.toWorld), metres.
import { RIG_FLOATS } from '../engine/gl.js';

export const MAX_BODIES = 16, BONES = 14;
/** Order of the bones in the original mesh. */
export const BONE = { hips: 0, belly: 1, chest: 2, head: 3, thighL: 4, shinL: 5, footL: 6, thighR: 7, shinR: 8, footR: 9, armL: 10, handL: 11, armR: 12, handR: 13 };

export function createCast() {
  const rigs = [new Float32Array(RIG_FLOATS), new Float32Array(RIG_FLOATS)];
  for (const r of rigs) r.set([7, 26.25, 3.72, 0.7], 1920); // lineup: 7 = normal game, not the menu
  const cast = {
    /** bodies in use, 0..16 */ count: 0,
    /** any body wears the backpack */ bags: false,
    /** THE BIKE is on the pitch */ bikes: false,
    rigs,
    /** per body: look 0..10, chest stripe 0/1, backpack 0/1, white flash 0..1 */ info: new Float32Array(MAX_BODIES * 4),
    /** rgb 0..1 linear-ish as the original palette uses them, a = 1 keeps the colour of the look */
    shirt: new Float32Array(MAX_BODIES * 4).fill(1), shorts: new Float32Array(MAX_BODIES * 4).fill(1), skin: new Float32Array(MAX_BODIES * 4).fill(1), hair: new Float32Array(MAX_BODIES * 4).fill(1),
    /** (x, y, z, heading), (cos lean, sin lean, cos wheel, sin wheel), (cos wheelie, sin wheelie, 0, 0). The mesh is 1.54 m long along +x */
    bike: new Float32Array([0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0]),
    /** mat4 of one bone, writable view */
    joint(body, bone) { const o = ((body & 7) * 15 + bone) * 16; return rigs[body >> 3].subarray(o, o + 16); },
    /** 16 shape parameters of one body: [run 0..1, -, -, shoot] [clavicle L, clavicle R, -, -] [wrist.., flutter time] [trail, lift, activity, -] */
    params(body) { return cast.joint(body, 14); },
    /** hair swing of one body, 4 floats */
    locks(body) { const o = 2012 + (body & 7) * 4; return rigs[body >> 3].subarray(o, o + 4); },
    /** shirt drift and lag of one body, 8 floats */
    cloth(body) { const o = 1948 + (body & 7) * 8; return rigs[body >> 3].subarray(o, o + 8); },
    wind(body, v) { rigs[body >> 3][1924 + (body & 7)] = v; },
    sleeves(body, left, right) { const o = 1932 + (body & 7) * 2; rigs[body >> 3][o] = left; rigs[body >> 3][o + 1] = right; },
  };
  return cast;
}
