// Baked clips (tools/bake-clips.mjs) and a tiny player for them: pure function of time, so replays and slow motion just work. Owner: heroes.

/** @returns {{fps:number,joints:string[],heroes:Record<string,{clips:Record<string,{at:number,n:number,seconds:number,loop:boolean,speed:number}>}>,data:Int16Array}} */
export const parseClips = (head, buffer) => ({ ...head, data: new Int16Array(buffer) });

const UPPER = new Set(['Spine01', 'Spine', 'neck', 'Head', 'head_end', 'headfront', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand']);
/**
 * poser.start(); poser.add('run', seconds); poser.add('kick_power', at, weight); poser.apply();
 * Every add blends the clip over what is there. mask 'upper' leaves the legs alone.
 */
export function createPoser(bones, bank, hero) {
  const set = bank.heroes[hero].clips, J = bank.joints.length, W = 3 + J * 4, pose = new Float32Array(W), upper = bank.joints.map((n) => UPPER.has(n)), list = bank.joints.map((n) => bones.find((b) => b.name === n));
  let empty = true;
  return {
    clips: set,
    start() { empty = true; },
    add(name, seconds, weight = 1, mask = '') {
      const c = set[name];
      if (!c || weight <= 0) return;
      let f = c.loop ? (seconds / c.seconds) * c.n : Math.min(1, Math.max(0, seconds / c.seconds)) * (c.n - 1);
      if (c.loop) f = ((f % c.n) + c.n) % c.n;
      const i = Math.floor(f), j = c.loop ? (i + 1) % c.n : Math.min(c.n - 1, i + 1), u = f - i, A = c.at + i * W, B = c.at + j * W, d = bank.data, w = empty ? 1 : Math.min(1, weight);
      if (!mask || empty) for (let k = 0; k < 3; k++) { const v = (d[A + k] * (1 - u) + d[B + k] * u) / 100; pose[k] += (v - pose[k]) * w; }
      for (let b = 0; b < J; b++) {
        if (mask && !empty && !upper[b]) continue;
        const o = 3 + b * 4, sAB = d[A + o] * d[B + o] + d[A + o + 1] * d[B + o + 1] + d[A + o + 2] * d[B + o + 2] + d[A + o + 3] * d[B + o + 3] < 0 ? -u : u;
        let x = (d[A + o] * (1 - u) + d[B + o] * sAB) / 32767, y = (d[A + o + 1] * (1 - u) + d[B + o + 1] * sAB) / 32767, z = (d[A + o + 2] * (1 - u) + d[B + o + 2] * sAB) / 32767, q = (d[A + o + 3] * (1 - u) + d[B + o + 3] * sAB) / 32767;
        if (w < 1) { const s = pose[o] * x + pose[o + 1] * y + pose[o + 2] * z + pose[o + 3] * q < 0 ? -w : w; x = pose[o] * (1 - w) + x * s; y = pose[o + 1] * (1 - w) + y * s; z = pose[o + 2] * (1 - w) + z * s; q = pose[o + 3] * (1 - w) + q * s; }
        const n = 1 / Math.hypot(x, y, z, q);
        pose[o] = x * n; pose[o + 1] = y * n; pose[o + 2] = z * n; pose[o + 3] = q * n;
      }
      empty = false;
    },
    apply() {
      list[0].position.set(pose[0], pose[1], pose[2]);
      for (let b = 0; b < J; b++) { const o = 3 + b * 4; list[b].quaternion.set(pose[o], pose[o + 1], pose[o + 2], pose[o + 3]); }
    },
  };
}
/** Legs that match the ground: phase runs with the distance covered. Returns the new phase (0..1). */
export function addGait(poser, speed, phase, dt) {
  const steps = [['idle', 0], ['walk', 1.5], ['run', 4.7], ['sprint', 8.6]];
  const stride = speed < 1.5 ? 1.4 : speed < 4.7 ? 1.4 + ((speed - 1.5) / 3.2) * 1.9 : 3.3 + Math.min(1.5, (speed - 4.7) * 0.36);
  const next = (phase + (speed * dt) / stride) % 1;
  let i = steps.length - 1;
  while (i > 0 && steps[i][1] > speed) i--;
  const a = steps[i], b = steps[i + 1], u = b ? (speed - a[1]) / (b[1] - a[1]) : 0;
  const time = (name) => (name === 'idle' ? performance.now() / 1000 * 0.35 : next * poser.clips[name].seconds);
  poser.add(a[0], time(a[0]));
  if (b && u > 0.01) poser.add(b[0], time(b[0]), u);
  return next;
}
