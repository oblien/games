// Drives the puppet build of the original module in Node and returns the skinning rig it uploads (joint mat4[120] + extras) for any state we write.
import { game } from './probe_play_p.mjs';
export async function posekit() {
  const g = await game('demo'); const { h, ex, i32, M } = g; const dv = () => new DataView(ex.memory.buffer); const last = {}; let rigId = null;
  const o = h.spec['rive_gpu_v1.buffer_update'];
  h.spec['rive_gpu_v1.buffer_update'] = (id, off, p, n) => { if (n === 8208) rigId ??= id; if ((n === 8208 && id === rigId) || n === 496) last[n] = new Float32Array(ex.memory.buffer.slice(p, p + n)); return o?.(id, off, p, n); };
  const R = h.newHandle('renderer'); const wi = (p, v) => dv().setInt32(p, v, true), wf = (p, v) => dv().setFloat64(p, v, true); let tick = 100;
  const put = (s) => {
    const m = M(); wi(m + 12, tick); wi(m + 24, s.cele ?? 0); wi(m + 28, s.scorer ?? -1); wi(m + 96, s.owner ?? -1); wi(m + 100, s.last ?? -1); wi(m + 104, -1); wi(m + 108, s.since ?? 999); wi(m + 116, s.kick ?? 0); wi(m + 120, s.kick ?? 0);
    const b = s.ball ?? [40, 0, 0.112]; wf(m + 48, b[0]); wf(m + 56, b[1]); wf(m + 64, b[2]); const bv = s.ballV ?? [0, 0, 0]; wf(m + 72, bv[0]); wf(m + 80, bv[1]); wf(m + 88, bv[2]);
    g.ath().forEach((a, i) => { const t = s.a?.[i] ?? { x: 80 + i, z: 0 }; wf(a, t.x); wf(a + 8, t.z); wf(a + 16, t.vx ?? 0); wf(a + 24, t.vz ?? 0); wf(a + 32, t.face ?? 1); wf(a + 40, ((t.phase ?? 0) % 1 + 1) % 1); wf(a + 48, t.x); wf(a + 56, t.z); wi(a + 64, t.shot ?? 0); wi(a + 68, t.dash ?? 0); wi(a + 76, t.t76 ?? 0); wi(a + 80, t.t80 ?? 0); wi(a + 84, t.slide ?? 0); wf(a + 88, t.sx ?? (t.face ?? 1)); wf(a + 96, t.sz ?? 0); wi(a + 108, t.bike ?? 0); });
    g.teams().forEach((t, i) => { wi(t, s.ctrl?.[i] ?? (i ? 3 : 0)); wi(t + 20, s.charge?.[i] ?? 0); });
  };
  // One 60 Hz frame. The state is written before advance and again before draw, because advance resets a few fields.
  const frame = (s) => { tick++; put(s); g.adv(1); put(s); ex.host_obj_draw(h.st, h.obj, R); return last[8208]; };
  const reset = () => { tick += 40; for (let i = 0; i < 40; i++) frame({}); };
  return { g, frame, reset, last, M, i32 };
}
export const joint = (rig, ath, j) => rig.subarray((ath * 15 + j) * 16, (ath * 15 + j) * 16 + 16);
