// The recorded original animations (tools/clips.mjs) as poses.
import { BONES } from './buffers.js';

/** @param {Uint8Array} bytes unpacked clips.bin */
export function createClips(bytes) {
  const n = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true), { clips, stride } = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + n)));
  const body = bytes.slice(4 + n), rot = new Int16Array(body.buffer), num = new Float32Array(body.buffer), total = body.length / stride;
  const step = stride / 2, at = stride / 4;
  return {
    /** name -> { first, frames, loop, hit }: hit is the frame in which the boot meets the ball. 60 frames a second */
    clips, total,
    /**
     * Pose of a clip at a frame number (fractions blend). Loops wrap, others hold their last frame.
     * @param {string} name @param {number} frame @param {import('./rig.js').Pose} out
     */
    sample(name, frame, out) {
      const c = clips[name] ?? clips.idle;
      let f = c.loop ? ((frame % c.frames) + c.frames) % c.frames : Math.max(0, Math.min(c.frames - 1, frame));
      const i = Math.floor(f), t = f - i, a = c.first + i, b = c.first + (c.loop ? (i + 1) % c.frames : Math.min(c.frames - 1, i + 1)), A = a * step, B = b * step;
      for (let k = 0; k < BONES * 4; k += 4) {
        const d = rot[A + k] * rot[B + k] + rot[A + k + 1] * rot[B + k + 1] + rot[A + k + 2] * rot[B + k + 2] + rot[A + k + 3] * rot[B + k + 3], s = d < 0 ? -t : t;
        let l = 0;
        for (let j = 0; j < 4; j++) { const v = rot[A + k + j] * (1 - t) + rot[B + k + j] * s; out.q[k + j] = v; l += v * v; }
        l = 1 / Math.sqrt(l || 1);
        for (let j = 0; j < 4; j++) out.q[k + j] *= l;
      }
      const x = a * at + 28, y = b * at + 28, mix = (j) => num[x + j] * (1 - t) + num[y + j] * t;
      out.x = mix(0); out.y = mix(1); out.z = mix(2);
      for (let j = 0; j < 16; j++) out.p[j] = mix(3 + j);
      return out;
    },
  };
}
