import { delta, lerp, preferencesKey } from './routes.js';
import { skinOK } from './garage.js';

// Only one ride per circuit, difficulty and lap count. Positions are stored
// in centimetres at 10 Hz. A race taking over three minutes keeps its time
// without writing an unbounded trail to the device.
const cap = 180,
  hz = 10;
function write(a, p) {
  a.push(Math.round(p.x * 100), Math.round(p.z * 100), Math.round(delta(0, p.yaw) * 1000));
}
export class LapTape {
  frames = [];
  gates = [];
  ticks = 0;
  constructor(p, skin) {
    this.skin = skin;
    write(this.frames, p);
  }
  add(p) {
    this.ticks++;
    if (this.ticks <= cap * 60 && this.ticks % 6 === 0) write(this.frames, p);
  }
  finish(p, time) {
    if (time > cap) return;
    const count = Math.ceil(time * hz);
    if (this.frames.length < count * 3) return;
    this.frames.length = count * 3;
    write(this.frames, p);
    return { skin: this.skin, frames: this.frames, gates: this.gates, time };
  }
}
export function tapeOK(t, time, laps) {
  return (
    !!t &&
    t.time === time &&
    Number.isFinite(time) &&
    time >= 1 &&
    time <= cap &&
    skinOK(t.skin) &&
    Array.isArray(t.frames) &&
    t.frames.length === (Math.ceil(time * hz) + 1) * 3 &&
    t.frames.every((n, i) => Number.isInteger(n) && Math.abs(n) <= (i % 3 === 2 ? 3142 : 12600)) &&
    Array.isArray(t.gates) &&
    t.gates.length === laps * 10 &&
    t.gates.every((v, i) => Number.isFinite(v) && v > 0 && (!i || v > t.gates[i - 1]) && v <= time) &&
    t.gates.at(-1) === time
  );
}
export function ghostAt(t, seconds) {
  const a = t.frames;
  const u = Math.max(0, Math.min(seconds, t.time));
  const i = Math.min(Math.floor(u * hz), a.length / 3 - 2),
    start = i / hz;
  const duration = Math.min(0.1, t.time - start);
  const k = Math.min(1, (u - start) / duration),
    j = i * 3;
  const dx = a[j + 3] - a[j],
    dz = a[j + 4] - a[j + 1];
  // A reset is a teleport, never a dash across the landscape.
  if (dx * dx + dz * dz > 420 ** 2) {
    const n = j + (k === 1 ? 3 : 0);
    return { x: a[n] / 100, z: a[n + 1] / 100, yaw: a[n + 2] / 1000, speed: 0 };
  }
  const angle = delta(a[j + 2] / 1000, a[j + 5] / 1000);
  return {
    x: lerp(a[j], a[j + 3], k) / 100,
    z: lerp(a[j + 1], a[j + 4], k) / 100,
    yaw: a[j + 2] / 1000 + angle * k,
    steer: Math.max(-1, Math.min(1, angle * 5)),
    speed: u >= t.time ? 0 : Math.min(27, (Math.hypot(dx, dz) * 0.01) / duration),
  };
}
export function recordBook(local = true) {
  const cache = new Map();
  const key = (id) => preferencesKey + '.ghost.' + id;
  return {
    store(id, tape) {
      cache.delete(id);
      cache.set(id, tape);
      if (!local) return;
      try {
        if (tape) localStorage.setItem(key(id), JSON.stringify(tape));
        else localStorage.removeItem(key(id));
      } catch {}
    },
    read(id, time, laps) {
      if (!time) return;
      if (local && !cache.has(id)) {
        let tape;
        try {
          const text = localStorage.getItem(key(id));
          if (text?.length <= 48000) tape = JSON.parse(text);
        } catch {}
        cache.set(id, tapeOK(tape, time, laps) ? tape : null);
      }
      const result = cache.get(id);
      if (result?.time === time) return result;
    },
    restore(runs, best) {
      if (!runs) return;
      for (const [id, tape] of Object.entries(runs)) {
        if (tapeOK(tape, best[id], Number(id[2]))) {
          cache.set(id, tape);
        }
      }
    },
    snapshot(best) {
      // One device document, including all normal-length races. Only very
      // long recordings need eviction. Keep their times in the score table.
      const recent = [];
      let left = 118000;
      for (const [id, tape] of [...cache].reverse()) {
        if (!tape || best[id] !== tape.time) continue;
        const weight = JSON.stringify(tape).length + 12;
        if (weight > left) continue;
        left -= weight;
        recent.push([id, tape]);
      }
      return Object.fromEntries(recent.reverse());
    },
  };
}
