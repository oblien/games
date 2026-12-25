// The wobbling tower on one head. One spring per archer reacts to how he moves, the hats follow it one after the other:
// the higher, the further and the later. Pure numbers, no three.js.
import { CFG } from '../../../config.js';

const SIZE = CFG.HAT.SIZE, OMEGA = 9, DAMPING = 0.3, MAX_LEAN = (30 * Math.PI) / 180, KEEP = 40, LAG = 0.2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/** A place for one hat: middle of its lower edge, direction it stands in, turn, squash and size. */
export const newPose = () => ({ x: 0, y: 0, z: 0, ux: 0, uy: 1, uz: 0, yaw: 0, sy: 1, s: 1 });

/** The same hat always sits a little crooked in the same way. */
export const crooked = (k, o, i) => (((k * 7 + o * 13 + i * 5) % 11) / 10 - 0.5) * 0.7;

export class Tower {
  constructor() {
    this.lx = this.lz = this.vx = this.vz = 0; // lean of the top in radians, along world x and z, and its speed
    this.sq = this.sqv = 0; // squash
    this.sx = this.sz = 0; // smoothed speed of the archer
    this.px = NaN;
    this.pz = 0;
    this.time = 0;
    this.gait = 0;
    this.spiral = 0;
    this.log = Array.from({ length: KEEP }, () => ({ t: -1, x: 0, z: 0 }));
    this.at = 0;
  }
  /** Push the hats together: landing, a new hat, a hit. */
  bump(k) { this.sqv += k * 9; }
  /** A nudge to the side, in radians per second. */
  shove(x, z) { (this.vx += x), (this.vz += z); }
  reset() {
    this.lx = this.lz = this.vx = this.vz = this.sq = this.sqv = this.sx = this.sz = this.spiral = 0;
    this.px = NaN;
    for (const l of this.log) l.x = l.z = 0;
  }
  /**
   * @param {number} dt seconds  @param {number} x @param {number} z where the archer stands
   * @param {number} n hats  @param {{rolling?:number,air?:number,calm?:number,vx?:number,vz?:number}} [o] rolling 0..1 progress of a roll, calm: reduced motion
   */
  step(dt, x, z, n, o = {}) {
    if (dt <= 0) return;
    const jump = Number.isNaN(this.px) || Math.abs(x - this.px) + Math.abs(z - this.pz) > 1.6;
    const wx = jump ? 0 : (o.vx ?? (x - this.px) / dt), wz = jump ? 0 : (o.vz ?? (z - this.pz) / dt), k = 1 - Math.exp(-dt / 0.055);
    this.px = x;
    this.pz = z;
    const ax = ((wx - this.sx) * k) / dt, az = ((wz - this.sz) * k) / dt;
    this.sx += (wx - this.sx) * k;
    this.sz += (wz - this.sz) * k;
    const speed = Math.hypot(this.sx, this.sz), tall = clamp(0.45 + n * 0.08, 0.45, 1.15), calm = o.calm ?? 1;
    this.gait += dt * (4 + speed * 1.15);
    // The tower stays behind when he starts, overtakes him when he stops, and sways with every step.
    const drive = (a, v, side) => clamp(-a * 0.026 - v * 0.02, -0.6, 0.6) * tall * calm + side * Math.sin(this.gait) * 0.011 * Math.min(6.6, speed) * tall * calm;
    const sx = speed > 0.3 ? -this.sz / speed : 0, sz = speed > 0.3 ? this.sx / speed : 0, tx = drive(ax, this.sx, sx), tz = drive(az, this.sz, sz);
    // Breathing while he stands: a tower is never quite still.
    const idle = 0.012 * tall * calm, ix = idle * Math.sin(this.time * 1.7 + 1), iz = idle * Math.sin(this.time * 1.3);
    const steps = Math.min(6, Math.ceil(dt / 0.012)), h = dt / steps;
    for (let i = 0; i < steps; i++) {
      this.vx += (OMEGA * OMEGA * (tx + ix - this.lx) - 2 * DAMPING * OMEGA * this.vx) * h;
      this.vz += (OMEGA * OMEGA * (tz + iz - this.lz) - 2 * DAMPING * OMEGA * this.vz) * h;
      this.lx += this.vx * h;
      this.lz += this.vz * h;
      this.sqv += (-330 * this.sq - 15 * this.sqv) * h;
      this.sq += this.sqv * h;
    }
    const lean = Math.hypot(this.lx, this.lz), limit = MAX_LEAN * (1 - 0.3 * this.spiral); // a roll adds its own swing
    if (lean > limit) {
      const q = limit / lean;
      (this.lx *= q), (this.lz *= q), (this.vx *= 0.6), (this.vz *= 0.6);
    }
    this.sq = clamp(this.sq, -0.3, 0.5);
    this.spiral += ((o.rolling ? 1 : 0) - this.spiral) * (1 - Math.exp(-dt * (o.rolling ? 22 : 7)));
    this.time += dt;
    this.at = (this.at + 1) % KEEP;
    const l = this.log[this.at];
    (l.t = this.time), (l.x = this.lx), (l.z = this.lz);
  }
  /** Lean as it was `ago` seconds before now. */
  past(ago, out) {
    const t = this.time - ago;
    let i = this.at, b = this.log[i], a = b;
    for (let k = 1; k < KEEP && b.t > t; k++) {
      i = (i + KEEP - 1) % KEEP;
      const c = this.log[i];
      if (c.t < 0 || c.t > b.t) break;
      (a = b), (b = c);
    }
    const f = a.t > b.t ? clamp((t - b.t) / (a.t - b.t), 0, 1) : 1;
    out.x = b.x + (a.x - b.x) * f;
    out.z = b.z + (a.z - b.z) * f;
    return out;
  }
  /**
   * Where all hats are. Fills poses[0..n-1].
   * @param {{x:number,y:number,z:number,ux:number,uy:number,uz:number,yaw:number}} head top of the head and its upright direction
   * @param {{k:number,o:number}[]} hats bottom to top
   */
  layout(head, hats, poses, scale = 1) {
    const n = hats.length, size = SIZE * scale * (1 - 0.42 * this.sq), H = n * size, wide = 1 + 0.3 * this.sq;
    let { x, y, z } = head, ox = 0, oz = 0;
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) : 0, reach = H * u ** 1.6, q = this.past(LAG * u, spot);
      let nx = Math.sin(q.x) * reach, nz = Math.sin(q.z) * reach;
      if (this.spiral > 0.01) {
        const a = this.time * 19 - i * 0.75, r = 0.2 * this.spiral * (0.25 + 0.75 * u);
        (nx += Math.cos(a) * r), (nz += Math.sin(a) * r);
      }
      // From hat to hat the distance stays the same, so a leaning tower has no gaps.
      let dx = nx - ox, dz = nz - oz;
      const far = Math.hypot(dx, dz), most = size * 0.86;
      if (far > most) (dx *= most / far), (dz *= most / far);
      const up = Math.sqrt(size * size - Math.min(far, most) ** 2);
      if (i) (x += dx), (y += up), (z += dz), (ox += dx), (oz += dz);
      const p = (poses[i] ??= newPose()), own = Math.max(0, 1 - i * 0.5), jig = n > 1 ? 0 : 0.35;
      // The lowest hat follows the head, the others stand on the hat below.
      const ux = head.ux * own + (i ? dx / size : 0) + Math.sin(this.lx) * jig, uy = head.uy * own + (i ? up / size : 0), uz = head.uz * own + (i ? dz / size : 0) + Math.sin(this.lz) * jig, l = Math.hypot(ux, uy, uz) || 1;
      (p.x = x), (p.y = y), (p.z = z), (p.ux = ux / l), (p.uy = uy / l), (p.uz = uz / l);
      p.yaw = head.yaw + (i ? crooked(hats[i].k, hats[i].o, i) : 0);
      p.sy = 1 - 0.55 * this.sq;
      p.s = scale * wide;
    }
    return poses;
  }
}
const spot = { x: 0, z: 0 };
