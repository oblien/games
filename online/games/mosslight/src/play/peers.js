// Other travellers between their frames. Frames come from two ways and the newer one wins:
//   direct   {t:'i'} frames of net.js, which ONVO sends to everybody. One trip, about 60 ms fresher than the host's copy
//   snapshot the host's copy of everybody: his own body, the Locals, and guests whose direct frame got lost
import { NET, unstamp } from '../core/protocol.js';
import { angleDelta, clamp, lerp, lerpAngle } from '../../../../shared/interp.js';

const KEEP = 12, AHEAD = 160; // frames kept, longest guess into the future in ms

export function createPeers() {
  /** @type {Map<number, {time:number, m:any}[]>} */
  const rows = new Map();
  const outs = new Map();

  function push(slot, m, now) {
    const time = unstamp(m.t, now);
    let list = rows.get(slot);
    if (!list) rows.set(slot, (list = []));
    const last = list.at(-1);
    if (last && time <= last.time + 1) return;
    // A warp starts a new story, the old frames would drag the body through walls.
    if (last && Math.hypot(m.x - last.m.x, m.y - last.m.y, m.z - last.m.z) > 7 + ((time - last.time) / 1000) * 50) list.length = 0;
    list.push({ time, m });
    if (list.length > KEEP) list.shift();
  }
  /** The smooth pose of a slot at `now`, shown NET.viewDelay late. The object is reused. */
  function sample(slot, now, dt) {
    const list = rows.get(slot);
    if (!list?.length) return null;
    const t = now - NET.viewDelay;
    let i = list.length - 1;
    while (i > 0 && list[i].time > t) i--;
    const a = list[i], b = list[i + 1];
    let out = outs.get(slot);
    if (!out) outs.set(slot, (out = { walk: 0, bank: 0 }));
    const yaw = out.yaw;
    Object.assign(out, a.m);
    if (b && t > a.time) {
      const k = clamp((t - a.time) / (b.time - a.time), 0, 1);
      for (const key of ['x', 'y', 'z', 'vx', 'vy', 'vz', 'pitch']) out[key] = lerp(a.m[key], b.m[key], k);
      out.yaw = lerpAngle(a.m.yaw, b.m.yaw, k);
      out.aim = lerpAngle(a.m.aim, b.m.aim, k);
      if (k > 0.5) for (const key of ['fire', 'armed', 'grounded', 'mode', 'emote', 'boost', 'cast']) out[key] = b.m[key];
    } else if (!b) {
      // The next frame is late. Coast on, then stop softly.
      const age = Math.max(0, t - a.time), s = (Math.min(age, AHEAD) - Math.max(0, Math.min(age, AHEAD) - 90) * 0.5) / 1000;
      out.x += a.m.vx * s;
      out.z += a.m.vz * s;
      if (!a.m.grounded) out.y += a.m.vy * s;
      if (age > 600) out.vx = out.vz = 0;
      out.stale = age;
    }
    const v = Math.hypot(out.vx, out.vz);
    out.walk += dt * Math.min(13, (v * 13) / 7.6);
    const turn = yaw === undefined || !dt ? 0 : angleDelta(yaw, out.yaw) / dt;
    out.bank += ((out.mode === 'fly' || out.mode === 'dragon' ? clamp(-turn * 0.22, -0.66, 0.66) : 0) - out.bank) * (1 - Math.exp(-dt * 5.2));
    return out;
  }
  return {
    push, sample,
    drop: (slot) => (rows.delete(slot), outs.delete(slot)),
    clear: () => (rows.clear(), outs.clear()),
    has: (slot) => !!rows.get(slot)?.length,
  };
}
