// Loincloths, robes, capes, hair and braids: short chains of bones that swing, brush over the legs and trail behind the run.
// Shoulder plates follow the arms half way. Readable port of the captured original (characters-BtbWIVTV.js, class oo). Pure.
//
//   const cloth = new Cloth(animator, shape);      shape = clips.classes[cls] (lens, radii, hip)
//   cloth.update(dt, animator.jumped);             after animator.update(), changes animator.pose.wp / .wq
import { addRotated, mul } from './rig.js';

const { cos, exp, hypot, max, min, sin, sqrt } = Math;
/** Which way a panel of a skirt or robe faces, sideways and forwards. */
const FACING = { cloth_f: [0, 1], robef_l: [0.3, 0.954], robef_r: [-0.3, 0.954], skirt_l: [1, 0], skirt_r: [-1, 0], robeb_l: [0.3, -0.954], robeb_r: [-0.3, -0.954], cloth_b: [0, -1] };
/**
 * beat stiffness, damp damping, air drag, wind, lag how far it stays behind when the body turns, weight pull downwards, fast metres per second it may
 * deviate, caps what it collides with, r thickness, fold and hinge smallest cosine between two pieces and at the root
 */
const ROBE = { beat: 14, damp: 1.8, air: 2, wind: 0.35, lag: 0.15, weight: 10, fast: 0, caps: ['thigh', 'calf'], r: 0.016, fold: 0.82, hinge: 0.1 };
const KINDS = {
  robef: ROBE, robeb: ROBE,
  cloth: { beat: 10, damp: 0.9, air: 1, wind: 0.5, lag: 0.15, weight: 7, fast: 0, caps: ['thigh', 'calf'], r: 0.012, fold: 0.87, hinge: 0.1 },
  skirt: { beat: 11, damp: 0.9, air: 1, wind: 0.4, lag: 0.15, weight: 7, fast: 0, caps: ['thigh'], r: 0.012, fold: 0.87, hinge: 0.1 },
  cape: { beat: 6, damp: 0.9, air: 1.5, wind: 0.6, lag: 0.2, weight: 2, fast: 8, caps: ['torso', 'thigh', 'calf'], r: 0.02, fold: 0.87, hinge: 0.3 },
  hair: { beat: 15, damp: 1, air: 1.5, wind: 0.5, lag: 0.08, weight: 3, fast: 7, caps: ['torso', 'neck', 'back'], r: 0.03, fold: 0.76, hinge: 0.8 },
  braid: { beat: 10, damp: 0.85, air: 1.5, wind: 0.5, lag: 0.12, weight: 3, fast: 8, caps: ['torso'], r: 0.03, fold: 0.76, hinge: 0.4 },
};
const LIFT = [0.95, 0.78, 0.36], THIGH = [0.45, 0.72, 1], CALF = [0.4, 0.75];
const Y = new Float64Array(64), P = new Float64Array(4), D = new Float64Array(6);

export class Cloth {
  constructor(animator, shape) {
    this.body = animator;
    const { rig } = animator, at = rig.index, radii = shape.radii ?? {}, hip = shape.hip;
    const robe = at.robef_l_01 !== undefined;
    this.chains = [];
    for (const name of rig.names) {
      const hit = /^(cloth|skirt|robef|robeb|cape|hair|braid)(_[a-z])?_01$/.exec(name);
      if (!hit) continue;
      const base = name.slice(0, -3), bones = [];
      for (let i = 1; at[base + '_0' + i] !== undefined; i++) bones.push(at[base + '_0' + i]);
      const n = bones.length;
      this.chains.push({
        name: base, kind: robe && /cloth|skirt/.test(hit[1]) ? ROBE : KINDS[hit[1]], facing: FACING[base], n: new Float64Array(3), bones, length: bones.map((b) => shape.lens[rig.names[b]]),
        p: new Float64Array(n * 3), old: new Float64Array(n * 3), c: new Float64Array(n * 3), d: new Float64Array(n * 3), root: new Float64Array(3), ok: false,
      });
    }
    const cap = (tag, a, b, r) => ({ tag, a: at[a] * 3, b: at[b] * 3, r, z: tag === 'torso' || tag === 'back' ? 0.8 : 1 });
    this.caps = [];
    for (const s of ['l', 'r']) this.caps.push(cap('thigh', 'thigh_' + s, 'calf_' + s, radii.thigh ?? 0.108 * hip), cap('calf', 'calf_' + s, 'foot_' + s, radii.calf ?? 0.09 * hip));
    if (radii.rygg) this.caps.push(cap('back', 'spine_01', 'neck_01', radii.rygg));
    this.caps.push(cap('torso', 'spine_01', 'neck_01', radii.torso ?? 0.15 * hip), cap('neck', 'neck_01', 'head', radii.neck ?? 0.08 * hip));
    for (const chain of this.chains) chain.caps = this.caps.filter((c) => chain.kind.caps.includes(c.tag));
    this.plates = ['l', 'r'].map((s) => ({ bone: at['pauldron_' + s], arm: at['upperarm_' + s], clavicle: at['clavicle_' + s], v: new Float64Array(6), on: false })).filter((p) => p.bone !== undefined);
    this.robe = this.chains.some((c) => c.kind === ROBE);
    this.step = 1 / 120;
    this.time = 0;
    this.up = new Float64Array(3);
    this.last = new Float64Array(5); // x y z sin cos of the body in the frame before
    this.v = new Float64Array(3);
    this.has = false;
    this.air = 0.055 * hip;
    this.spheres = new Float64Array(40);
    this.sphereCount = 0;
  }
  reset() {
    for (const chain of this.chains) chain.ok = false;
    this.has = false;
  }
  /** Robes: knees push the panels out. Spheres along the legs, and the direction each panel may give way. */
  legs(wp, wq) {
    const s = this.spheres, i = this.body.at.pelvis * 4, x = wq[i], y = wq[i + 1], z = wq[i + 2], w = wq[i + 3];
    const l = 1 - 2 * (x * x + z * z), u = l > 0.75 ? 1 : l < 0.35 ? 0 : (l - 0.35) / 0.4;
    let ux = 2 * (x * y - w * z) * (1 - u), uy = l + (1 - l) * u, uz = 2 * (y * z + w * x) * (1 - u), n = 1 / (hypot(ux, uy, uz) || 1);
    (ux *= n), (uy *= n), (uz *= n);
    this.up[0] = ux;
    this.up[1] = uy;
    this.up[2] = uz;
    let fx = 2 * (x * z + w * y), fy = 2 * (y * z - w * x), fz = 1 - 2 * (x * x + y * y);
    const d = fx * ux + fy * uy + fz * uz;
    (fx -= ux * d), (fy -= uy * d), (fz -= uz * d);
    n = 1 / (hypot(fx, fy, fz) || 1);
    (fx *= n), (fy *= n), (fz *= n);
    const sx = uy * fz - uz * fy, sy = uz * fx - ux * fz, sz = ux * fy - uy * fx;
    for (const chain of this.chains) {
      if (!chain.facing) continue;
      const [a, b] = chain.facing;
      chain.n[0] = a * sx + b * fx;
      chain.n[1] = a * sy + b * fy;
      chain.n[2] = a * sz + b * fz;
    }
    let k = 0;
    for (const c of this.caps) {
      if (c.tag !== 'thigh' && c.tag !== 'calf') continue;
      const thigh = c.tag === 'thigh';
      for (const t of thigh ? THIGH : CALF) {
        for (let e = 0; e < 3; e++) s[k + e] = wp[c.a + e] + (wp[c.b + e] - wp[c.a + e]) * t;
        s[k + 3] = c.r * (t > 0.9 && !thigh ? 0.7 : 1);
        k += 4;
      }
    }
    this.sphereCount = k;
  }
  /** How far the point P has to move along n to clear the legs. */
  knee(n) {
    const s = this.spheres, { up } = this;
    let out = 0;
    for (let k = 0; k < this.sphereCount; k += 4) {
      const r = s[k + 3] + this.air, x = P[0] - s[k], y = P[1] - s[k + 1], z = P[2] - s[k + 2], h = x * up[0] + y * up[1] + z * up[2];
      if (h >= r || h <= -r) continue;
      const a = x * n[0] + y * n[1] + z * n[2], side = x * x + y * y + z * z - h * h - a * a;
      const push = sqrt(r * r - h * h) - 0.75 * max(0, (side > 0 ? sqrt(side) : 0) - 0.45 * r) - a;
      if (push > out) out = push;
    }
    P[3] = min(out, 0.25);
  }
  /** @param {number} dt seconds, 0 keeps the shape @param {number[]|null} jumped the body was moved by this much without walking */
  update(dt, jumped) {
    const { body } = this, { rig, pose } = body, { wp, wq } = pose, { x, y, z, sn, cs } = body, G = this.last;
    if (jumped) {
      for (const c of this.chains) for (let i = 0; i < c.p.length; i += 3) for (let e = 0; e < 3; e++) (c.p[i + e] += jumped[e]), (c.old[i + e] += jumped[e]);
      for (let e = 0; e < 3; e++) G[e] += jumped[e];
    }
    // Most of the movement of the body is given to the cloth, only `lag` of it stays behind.
    const turn = this.has ? Math.atan2(-(G[3] * cs - G[4] * sn), G[4] * cs + G[3] * sn) : 0;
    if (this.has)
      for (const c of this.chains) {
        if (!c.ok) continue;
        const k = 1 - c.kind.lag, a = turn * k, ca = cos(a), sa = sin(a), mx = (x - G[0]) * k, my = (y - G[1]) * k, mz = (z - G[2]) * k;
        for (let list = 0; list < 3; list++) {
          const p = list === 0 ? c.p : list === 1 ? c.old : c.root;
          for (let i = 0; i < p.length; i += 3) {
            const px = p[i] - G[0], pz = p[i + 2] - G[2];
            p[i] = G[0] + mx + px * ca + pz * sa;
            p[i + 1] += my;
            p[i + 2] = G[2] + mz + pz * ca - px * sa;
          }
        }
      }
    const V = this.v;
    if (dt > 0) {
      const k = this.has ? 1 - exp(-6 * dt) : 0;
      V[0] += (max(-12, min(12, (x - G[0]) / dt)) - V[0]) * k;
      V[1] += (max(-12, min(12, (y - G[1]) / dt)) - V[1]) * k;
      V[2] += (max(-12, min(12, (z - G[2]) / dt)) - V[2]) * k;
    }
    const vx = V[0] * cs - V[2] * sn, vy = V[1], vz = V[0] * sn + V[2] * cs;
    G[0] = x;
    G[1] = y;
    G[2] = z;
    G[3] = sn;
    G[4] = cs;
    this.has = true;
    if (this.robe) this.legs(wp, wq);
    this.time += dt;
    const steps = dt <= 0 ? 0 : min(4, Math.ceil(dt * 110)), h = steps ? min(dt, 0.05) / steps : 0, ratio = h / (this.step || h || 1);
    const breeze = 0.5 * sin(this.time * 1.7 + x * 0.3) + 0.35 * sin(this.time * 2.9 + z * 0.4 + 1);
    for (const chain of this.chains) {
      const { bones, length, p, old, c, d, root, kind, caps } = chain, n = bones.length, up = rig.parent[bones[0]];
      Y[0] = wp[up * 3];
      Y[1] = wp[up * 3 + 1];
      Y[2] = wp[up * 3 + 2];
      addRotated(Y, 0, wq, up * 4, rig.offset, bones[0] * 3);
      const rx = Y[0], ry = Y[1], rz = Y[2];
      if (!chain.ok) this.hang(chain, up, rx, ry, rz);
      // Work in model space.
      for (let i = 0; i < n * 3; i += 3) {
        let px = p[i] - x, pz = p[i + 2] - z;
        c[i] = px * cs - pz * sn;
        c[i + 1] = p[i + 1] - y;
        c[i + 2] = px * sn + pz * cs;
        px = old[i] - x;
        pz = old[i + 2] - z;
        d[i] = px * cs - pz * sn;
        d[i + 1] = old[i + 1] - y;
        d[i + 2] = px * sn + pz * cs;
      }
      const ox = (root[0] - x) * cs - (root[2] - z) * sn, oy = root[1] - y, oz = (root[0] - x) * sn + (root[2] - z) * cs;
      const damp = exp(-2 * kind.damp * kind.beat * h), drag = exp(-kind.air * h), pull = kind.beat * kind.beat * h * h;
      const dx = steps ? (rx - ox) / steps : 0, dy = steps ? (ry - oy) / steps : 0, dz = steps ? (rz - oz) / steps : 0;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps, k = s === 1 ? ratio : 1, fast = kind.fast * h;
        let ax = ox + (rx - ox) * t, ay = oy + (ry - oy) * t, az = oz + (rz - oz) * t, from = wq, fo = up * 4, bx = ax - dx, by = ay - dy, bz = az - dz;
        for (let i = 0; i < n; i++) {
          const o = i * 3, l = length[i];
          mul(Y, 8, from, fo, rig.rest, bones[i] * 4);
          const ux = 2 * (Y[8] * Y[9] - Y[11] * Y[10]), uy = 1 - 2 * (Y[8] ** 2 + Y[10] ** 2), uz = 2 * (Y[9] * Y[10] + Y[11] * Y[8]); // where the bone points at rest
          let px = c[o] + (dx + ((c[o] - d[o]) * k - dx) * damp) * drag, py = c[o + 1] + (dy + ((c[o + 1] - d[o + 1]) * k - dy) * damp) * drag - kind.weight * h * h, pz = c[o + 2] + (dz + ((c[o + 2] - d[o + 2]) * k - dz) * damp) * drag;
          px += (breeze * cs - vx * kind.wind) * h * h;
          py -= vy * kind.wind * h * h;
          pz += (breeze * sn - vz * kind.wind) * h * h;
          d[o] = c[o];
          d[o + 1] = c[o + 1];
          d[o + 2] = c[o + 2];
          px += (ax + ux * l - px) * pull;
          py += (ay + uy * l - py) * pull;
          pz += (az + uz * l - pz) * pull;
          let mx = 0, my = 0, mz = 0;
          for (let turnNo = 0; turnNo < 2; turnNo++) {
            P[0] = px;
            P[1] = py;
            P[2] = pz;
            if (kind === ROBE) {
              const f = chain.n;
              this.knee(f);
              const push = min(P[3], max(0, (ax - px) * f[0] + (ay - py) * f[1] + (az - pz) * f[2] + LIFT[min(2, i)] * l));
              px += f[0] * push;
              py += f[1] * push;
              pz += f[2] * push;
              mx += f[0] * push;
              my += f[1] * push;
              mz += f[2] * push;
            } else {
              for (let e = 0; e < caps.length; e++) outside(caps[e], wp, kind.r);
              mx += P[0] - px;
              my += P[1] - py;
              mz += P[2] - pz;
              px = P[0];
              py = P[1];
              pz = P[2];
            }
            // Keep the length and do not fold over.
            let qx = px - ax, qy = py - ay, qz = pz - az;
            const m = 1 / (hypot(qx, qy, qz) || 1);
            (qx *= m), (qy *= m), (qz *= m);
            const co = qx * ux + qy * uy + qz * uz, least = i ? kind.fold : kind.hinge;
            if (co < least) {
              const ex = qx - ux * co, ey = qy - uy * co, ez = qz - uz * co, r = sqrt(1 - least * least) / (hypot(ex, ey, ez) || 1);
              qx = ux * least + ex * r;
              qy = uy * least + ey * r;
              qz = uz * least + ez * r;
            }
            px = ax + qx * l;
            py = ay + qy * l;
            pz = az + qz * l;
          }
          if (fast > 0) {
            const ex = c[o] - bx, ey = c[o + 1] - by, ez = c[o + 2] - bz, gx = px - ax - ex, gy = py - ay - ey, gz = pz - az - ez, far = hypot(gx, gy, gz), most = fast * l;
            (bx = c[o]), (by = c[o + 1]), (bz = c[o + 2]);
            if (far > most) {
              const r = most / far;
              px = ax + ex + gx * r;
              py = ay + ey + gy * r;
              pz = az + ez + gz * r;
              const m = l / (hypot(px - ax, py - ay, pz - az) || 1);
              px = ax + (px - ax) * m;
              py = ay + (py - ay) * m;
              pz = az + (pz - az) * m;
            }
          }
          if (py + y < 0.02) py = 0.02 - y;
          c[o] = px;
          c[o + 1] = py;
          c[o + 2] = pz;
          d[o] += mx * 0.9;
          d[o + 1] += my * 0.9;
          d[o + 2] += mz * 0.9;
          align(16 + i * 4, ux, uy, uz, px - ax, py - ay, pz - az);
          from = Y;
          fo = 16 + i * 4;
          (ax = px), (ay = py), (az = pz);
        }
      }
      if (!steps) {
        let ax = rx, ay = ry, az = rz, from = wq, fo = up * 4;
        for (let i = 0; i < n; i++) {
          const o = i * 3;
          mul(Y, 8, from, fo, rig.rest, bones[i] * 4);
          align(16 + i * 4, 2 * (Y[8] * Y[9] - Y[11] * Y[10]), 1 - 2 * (Y[8] ** 2 + Y[10] ** 2), 2 * (Y[9] * Y[10] + Y[11] * Y[8]), c[o] - ax, c[o + 1] - ay, c[o + 2] - az);
          from = Y;
          fo = 16 + i * 4;
          (ax = c[o]), (ay = c[o + 1]), (az = c[o + 2]);
        }
      }
      let ax = rx, ay = ry, az = rz;
      for (let i = 0; i < n; i++) {
        const o = i * 3, b = bones[i];
        wp[b * 3] = ax;
        wp[b * 3 + 1] = ay;
        wp[b * 3 + 2] = az;
        for (let e = 0; e < 4; e++) wq[b * 4 + e] = Y[16 + i * 4 + e];
        (ax = c[o]), (ay = c[o + 1]), (az = c[o + 2]);
        p[o] = x + ax * cs + az * sn;
        p[o + 1] = ay + y;
        p[o + 2] = z + az * cs - ax * sn;
        old[o] = x + d[o] * cs + d[o + 2] * sn;
        old[o + 1] = d[o + 1] + y;
        old[o + 2] = z + d[o + 2] * cs - d[o] * sn;
      }
      root[0] = x + rx * cs + rz * sn;
      root[1] = y + ry;
      root[2] = z + rz * cs - rx * sn;
    }
    if (h) this.step = h;
    for (const plate of this.plates) this.shoulder(plate, wq, steps, h);
  }
  /** First frame: hang straight. */
  hang(chain, up, ax, ay, az) {
    const { rig, pose, x, y, z, sn, cs } = this.body, { bones, length, p, old, root } = chain;
    root[0] = x + ax * cs + az * sn;
    root[1] = y + ay;
    root[2] = z + az * cs - ax * sn;
    let from = pose.wq, fo = up * 4;
    for (let i = 0; i < bones.length; i++) {
      mul(Y, 8, from, fo, rig.rest, bones[i] * 4);
      for (let e = 0; e < 4; e++) Y[16 + i * 4 + e] = Y[8 + e];
      from = Y;
      fo = 16 + i * 4;
      ax += 2 * (Y[8] * Y[9] - Y[11] * Y[10]) * length[i];
      ay += (1 - 2 * (Y[8] ** 2 + Y[10] ** 2)) * length[i];
      az += 2 * (Y[9] * Y[10] + Y[11] * Y[8]) * length[i];
      const o = i * 3;
      p[o] = old[o] = x + ax * cs + az * sn;
      p[o + 1] = old[o + 1] = y + ay;
      p[o + 2] = old[o + 2] = z + az * cs - ax * sn;
    }
    chain.ok = true;
  }
  shoulder(plate, wq, steps, h) {
    const { rig } = this.body, n = plate.arm * 4, c = plate.v;
    mul(Y, 0, wq, plate.clavicle * 4, rig.rest, n);
    const ix = 2 * (Y[0] * Y[1] - Y[3] * Y[2]), iy = 1 - 2 * (Y[0] ** 2 + Y[2] ** 2), iz = 2 * (Y[1] * Y[2] + Y[3] * Y[0]);
    const lx = 2 * (wq[n] * wq[n + 1] - wq[n + 3] * wq[n + 2]), ly = 1 - 2 * (wq[n] ** 2 + wq[n + 2] ** 2), lz = 2 * (wq[n + 1] * wq[n + 2] + wq[n + 3] * wq[n]);
    const x = ix + (lx - ix) * 0.45, y = iy + max(-0.1, ly - iy) * 0.45, z = iz + (lz - iz) * 0.25;
    if (!plate.on) (plate.on = true), (c[0] = x), (c[1] = y), (c[2] = z);
    for (let i = 0; i < steps; i++) {
      c[3] += ((x - c[0]) * 480 - c[3] * 42) * h;
      c[0] += c[3] * h;
      c[4] += ((y - c[1]) * 480 - c[4] * 42) * h;
      c[1] += c[4] * h;
      c[5] += ((z - c[2]) * 480 - c[5] * 42) * h;
      c[2] += c[5] * h;
    }
    const o = plate.bone * 4;
    for (let e = 0; e < 4; e++) Y[8 + e] = wq[o + e];
    align(12, ix, iy, iz, c[0], c[1], c[2]);
    for (let e = 0; e < 4; e++) wq[o + e] = Y[12 + e];
  }
}

/** Push the point P out of a capsule. */
function outside(cap, wp, r) {
  const ax = wp[cap.a], ay = wp[cap.a + 1], az = wp[cap.a + 2], bx = wp[cap.b] - ax, by = wp[cap.b + 1] - ay, bz = wp[cap.b + 2] - az;
  let t = ((P[0] - ax) * bx + (P[1] - ay) * by + (P[2] - az) * bz) / (bx * bx + by * by + bz * bz);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const x = P[0] - ax - bx * t, y = P[1] - ay - by * t, z = (P[2] - az - bz * t) / cap.z, d = sqrt(x * x + y * y + z * z) || 1e-6, most = cap.r + r;
  if (d < most) {
    const k = (most - d) / d;
    P[0] += x * k;
    P[1] += y * k;
    P[2] += z * k * cap.z;
  }
}
/** Y[to..] = the rotation that takes direction a to direction b, times Y[8..11]. */
function align(to, ax, ay, az, bx, by, bz) {
  const n = 1 / (hypot(ax, ay, az) || 1), m = 1 / (hypot(bx, by, bz) || 1);
  (ax *= n), (ay *= n), (az *= n), (bx *= m), (by *= m), (bz *= m);
  D[0] = ay * bz - az * by;
  D[1] = az * bx - ax * bz;
  D[2] = ax * by - ay * bx;
  D[3] = 1 + ax * bx + ay * by + az * bz;
  const l = hypot(D[0], D[1], D[2], D[3]);
  if (l < 1e-6) {
    for (let e = 0; e < 4; e++) Y[to + e] = Y[8 + e];
    return;
  }
  for (let e = 0; e < 4; e++) D[e] /= l;
  mul(Y, to, D, 0, Y, 8);
}
