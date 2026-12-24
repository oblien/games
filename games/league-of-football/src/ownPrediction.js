// Our own player in a live room moves at once on our input, with the same movement model as the room's
// rules, and is pulled gently toward where the room says it is. The room's answer is one round trip old,
// so it is compared with where we predicted ourselves that long ago, not with where we are now.
const HISTORY_MS = 800;
const SNAP_M = 3.0;
const CORRECT_RATE = 5.0;
const HERO_STATS = {
  kira: { runMul: 1.0, sprintMul: 1.0 },
  nova: { runMul: 1.0, sprintMul: 1.02 },
  zane: { runMul: 1.05, sprintMul: 1.12 },
};

export function predictedSpeed({ hero, sprint, overdrive, frozen, shielding }) {
  const h = HERO_STATS[hero] || HERO_STATS.kira;
  const base = sprint || overdrive ? 9.6 * h.sprintMul : 6.4 * h.runMul;
  return base * (overdrive ? 1.45 : 1) * (frozen ? 0.35 : 1) * (shielding ? 0.72 : 1);
}

export class OwnPredictor {
  constructor(bounds = { halfW: 19, halfL: 26, margin: 0.55 }) {
    this.bounds = bounds;
    this.reset();
  }

  reset() {
    this.active = false;
    this.vx = 0;
    this.vz = 0;
    // u: our own integration of our input, never corrected; o: the offset to the room, eased toward t.
    this.ux = 0;
    this.uz = 0;
    this.ox = 0;
    this.oz = 0;
    this.tx = 0;
    this.tz = 0;
    this.x = 0;
    this.z = 0;
    this.lagMs = 120;
    this.history = [];
  }

  // Follow the room exactly (start, a reset, a tackle or a knockdown the room drives).
  follow(nowMs, x, z, vx = 0, vz = 0) {
    this.active = true;
    this.ux = x;
    this.uz = z;
    this.ox = this.oz = this.tx = this.tz = 0;
    this.x = x;
    this.z = z;
    this.vx = vx;
    this.vz = vz;
    this.history = [{ t: nowMs, x, z }];
  }

  step(nowMs, dtSec, mx, mz, speed) {
    const dt = Math.min(0.05, Math.max(0, dtSec));
    let ix = Number(mx) || 0;
    let iz = Number(mz) || 0;
    const mag = Math.hypot(ix, iz);
    if (mag > 0.08) {
      if (mag > 1) {
        ix /= mag;
        iz /= mag;
      }
      const a = 1 - Math.exp(-dt * 16.0);
      this.vx += (ix * speed - this.vx) * a;
      this.vz += (iz * speed - this.vz) * a;
    } else {
      const d = Math.exp(-dt * 12.0);
      this.vx *= d;
      this.vz *= d;
    }
    this.ux += this.vx * dt;
    this.uz += this.vz * dt;
    const k = 1 - Math.exp(-dt * CORRECT_RATE);
    this.ox += (this.tx - this.ox) * k;
    this.oz += (this.tz - this.oz) * k;
    this.x = this.ux + this.ox;
    this.z = this.uz + this.oz;
    this.#clamp();
    this.history.push({ t: nowMs, x: this.ux, z: this.uz });
    while (this.history.length > 2 && nowMs - this.history[0].t > HISTORY_MS) this.history.shift();
  }

  // A snapshot from the room: find which past prediction it matches, and aim the offset at the difference.
  onServer(nowMs, sx, sz, moving) {
    if (!this.active) return this.follow(nowMs, sx, sz);
    const past = this.#pastAt(nowMs, moving ? sx - this.tx : null, sz - this.tz);
    const tx = sx - past.x;
    const tz = sz - past.z;
    if (Math.hypot(tx - this.ox, tz - this.oz) > SNAP_M) {
      this.follow(nowMs, sx, sz, this.vx, this.vz);
      return;
    }
    this.tx = tx;
    this.tz = tz;
  }

  #pastAt(nowMs, sx, sz) {
    const h = this.history;
    if (sx !== null && h.length > 3) {
      let best = null;
      let bestD = Infinity;
      for (const p of h) {
        const d = Math.hypot(p.x - sx, p.z - sz);
        if (d < bestD) {
          bestD = d;
          best = p;
        }
      }
      const lag = Math.max(30, Math.min(HISTORY_MS - 50, nowMs - best.t));
      this.lagMs += (lag - this.lagMs) * 0.1;
    }
    const want = nowMs - this.lagMs;
    for (let i = h.length - 1; i > 0; i--) {
      if (h[i - 1].t <= want) {
        const u = Math.min(1, (want - h[i - 1].t) / Math.max(1, h[i].t - h[i - 1].t));
        return { x: h[i - 1].x + (h[i].x - h[i - 1].x) * u, z: h[i - 1].z + (h[i].z - h[i - 1].z) * u };
      }
    }
    return h[0] || { x: this.ux, z: this.uz };
  }

  #clamp() {
    const { halfW, halfL, margin } = this.bounds;
    this.x = Math.max(-halfW + margin, Math.min(halfW - margin, this.x));
    this.z = Math.max(-halfL + margin, Math.min(halfL - margin, this.z));
  }
}
