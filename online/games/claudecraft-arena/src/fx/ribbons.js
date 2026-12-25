// Ribbons: sword arcs, trails, lightning, beams, rings of wind. One strip of triangles, built new every frame from pooled shapes.
import * as THREE from 'three';
import { R } from './colors.js';
import { FRAG, material, mesh, TAIL, VERT } from './batches.js';

const STRIDE = 16, TAU = Math.PI * 2, rnd = Math.random, between = (a, b) => a + (b - a) * rnd(), spread = (e) => (rnd() * 2 - 1) * e;
const STYLES = { blade: 0, beam: 1, bolt: 2, band: 3 };
const ROW = { style: 'blade', ramp: 'steel', bright: 1, alpha: 1, add: 0.3, nu: 1.2, nv: 1, scroll: 0, soft: 0 };
/** Look of a ribbon */
export function ribbon(row) {
  const out = { ...ROW, ...row };
  out.rampId = R[out.ramp];
  out.styleId = STYLES[out.style];
  if (out.rampId === undefined || out.styleId === undefined) throw Error('Unknown ramp or style of a ribbon');
  return out;
}
const PTS = 64, points = new Float32Array((PTS * 3 + 8) * 5);

export function createRibbons(scene, shared, { sections = 3600, trails: trailCount = 40, strokes: strokeCount = 110 } = {}) {
  const f = new Float32Array(sections * 2 * STRIDE), buffer = new THREE.InterleavedBuffer(f, STRIDE).setUsage(THREE.DynamicDrawUsage), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.InterleavedBufferAttribute(buffer, 3, 0));
  g.setAttribute('bv', new THREE.InterleavedBufferAttribute(buffer, 1, 3));
  for (let i = 1; i < 4; i++) g.setAttribute('b' + i, new THREE.InterleavedBufferAttribute(buffer, 4, i * 4));
  const index = new Uint32Array((sections - 1) * 6);
  for (let i = 0; i < sections - 1; i++) index.set([i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2], i * 6);
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.setDrawRange(0, 6);
  const mat = material(
    shared, 'ribbons',
    /* glsl */ `${VERT}
    attribute float bv; attribute vec4 b1, b2, b3;
    varying vec4 v1, v3; varying vec4 vA, vB, vC; varying float vV;
    void main(){
      v1 = b1; v3 = b3; vV = bv;
      float near = smoothstep(0.4, 1.6, distance(cameraPosition, position));
      vA = vec4(stop(b2.x, 0) * b2.y, 0.0);
      vB = vec4(stop(b2.x, 1) * b2.y, b2.z * near);
      vC = vec4(stop(b2.x, 2) * b2.y, b2.w);
      gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
    }`,
    /* glsl */ `${FRAG}
    varying vec4 v1, v3; varying vec4 vA, vB, vC; varying float vV;
    void main(){
      float u = v1.x, l = v1.y, style = v1.z, seed = v1.w, w = abs(vV), m = vV * 0.5 + 0.5, a;
      vec3 color;
      if (style > 1.5 && style < 2.5) {
        float core = smoothstep(0.26, 0.12, w), halo = pow(clamp(1.0 - w, 0.0, 1.0), 2.4) * 0.45;
        a = max(core, halo) * clamp(1.0 - l, 0.0, 1.0);
        color = mix(vB.rgb * 0.9, vC.rgb, core);
      } else {
        vec3 n = texture2D(uNoise, vec2(u * v3.x + seed * 5.7 - uNow * v3.z, vV * v3.y * 0.5 + seed * 3.3)).rgb;
        float k;
        if (style < 0.5) k = pow(m, 1.5) * smoothstep(1.0, 0.965, m) * 1.15 - l * 0.95 - n.r * mix(0.55, 0.12, m) + 0.12;
        else if (style < 1.5) k = pow(max(1.0 - w, 0.0), 0.8) * 1.05 - l - n.r * 0.5;
        else k = smoothstep(0.0, 0.75, m) * smoothstep(1.0, 0.94, m) - l - n.b * 0.55 + 0.1;
        a = smoothstep(0.0, mix(0.07, 0.7, v3.w), k);
        color = rampMix(vA.rgb, vB.rgb, vC.rgb, clamp(k * 1.35, 0.0, 1.0));
      }
      a *= vB.w;
      if (a < 0.003) discard;
      gl_FragColor = vec4(color * a, a * (1.0 - vC.w));${TAIL}
    }`,
  );
  const m = mesh(scene, g, mat, 'ribbons', 15), cam = new THREE.Vector3();
  let n = 0, fresh = false, now = 0;

  const row = (ax, ay, az, bx, by, bz, u, erode, L, alpha) => {
    let o = n++ * 2 * STRIDE;
    for (let side = 0; side < 2; side++) {
      f[o] = side ? bx : ax; f[o + 1] = side ? by : ay; f[o + 2] = side ? bz : az; f[o + 3] = side ? 1 : -1;
      f[o + 4] = u; f[o + 5] = erode; f[o + 6] = L.style; f[o + 7] = L.seed; f[o + 8] = L.ramp; f[o + 9] = L.bright; f[o + 10] = alpha; f[o + 11] = L.add;
      f[o + 12] = L.nu; f[o + 13] = L.nv; f[o + 14] = L.scroll; f[o + 15] = L.soft;
      o += STRIDE;
    }
  };
  /** One cut through a ribbon: from the soft edge a to the bright edge b */
  function section(ax, ay, az, bx, by, bz, u, erode, L, alpha) {
    if (n + 3 >= sections) return;
    if (fresh && n) {
      const last = (n - 1) * 2 * STRIDE + STRIDE, to = n * 2 * STRIDE;
      f.copyWithin(to, last, last + STRIDE);
      f.copyWithin(to + STRIDE, last, last + STRIDE);
      n++;
      row(ax, ay, az, ax, ay, az, u, erode, L, alpha);
    }
    fresh = false;
    row(ax, ay, az, bx, by, bz, u, erode, L, alpha);
  }
  /** Ribbon that faces the camera. pts: x y z width erode */
  function facing(pts, count, L, alpha, long = 1) {
    fresh = true;
    for (let i = 0; i < count; i++) {
      const c = i * 5, p = Math.max(0, i - 1) * 5, q = Math.min(count - 1, i + 1) * 5, x = pts[c], y = pts[c + 1], z = pts[c + 2];
      const tx = pts[q] - pts[p], ty = pts[q + 1] - pts[p + 1], tz = pts[q + 2] - pts[p + 2], vx = cam.x - x, vy = cam.y - y, vz = cam.z - z;
      let sx = ty * vz - tz * vy, sy = tz * vx - tx * vz, sz = tx * vy - ty * vx;
      const k = pts[c + 3] / (Math.hypot(sx, sy, sz) || 1);
      sx *= k; sy *= k; sz *= k;
      section(x - sx, y - sy, z - sz, x + sx, y + sy, z + sz, (long * i) / (count - 1), pts[c + 4], L, alpha);
    }
  }
  const dress = (L, look, ramp = -1, alpha = 1, bright = 1) => {
    L.style = look.styleId; L.ramp = ramp >= 0 ? ramp : look.rampId; L.bright = look.bright * bright; L.alpha = look.alpha * alpha; L.add = look.add; L.nu = look.nu; L.nv = look.nv; L.scroll = look.scroll; L.soft = look.soft; L.seed = rnd();
  };

  // ---- trails: follow something that moves. One edge (width) or two edges (hand and tip of a weapon)
  const KEEP = 40;
  class Trail {
    on = false; open = false; n = 0; end = 0; w = 0; dur = 0.2; k = 1; L = {}; p = new Float32Array(KEEP * 7);
    start(look, dur, { w = 0, ramp = -1, alpha = 1, bright = 1 } = {}) {
      dress(this.L, look, ramp, alpha, bright);
      Object.assign(this, { on: true, open: true, n: 0, end: now + dur, w, dur, k: 1, idle: now });
      return this;
    }
    add(ax, ay, az, bx = ax, by = ay, bz = az) {
      if (!this.on || !this.open) return;
      const p = this.p, l = (this.n - 1) * 7;
      if (this.n && Math.abs(p[l + 3] - bx) + Math.abs(p[l + 4] - by) + Math.abs(p[l + 5] - bz) < 0.015) return;
      if (this.n === KEEP) p.copyWithin(0, 7), this.n--;
      const o = this.n++ * 7;
      p[o] = ax; p[o + 1] = ay; p[o + 2] = az; p[o + 3] = bx; p[o + 4] = by; p[o + 5] = bz; p[o + 6] = now;
      this.end = now + this.dur;
    }
    stop() {
      this.open = false;
      if (this.n < 2) this.on = false;
    }
    draw() {
      const p = this.p, dur = this.dur;
      let old = 0;
      while (old < this.n && now - p[old * 7 + 6] > dur) old++;
      if (old > 1) p.copyWithin(0, (old - 1) * 7, this.n * 7), (this.n -= old - 1);
      if (!this.open && now > this.end) return void (this.on = false);
      if (this.n < 2) return;
      const sub = this.n > 20 ? 2 : 4, count = (this.n - 1) * sub + 1, wide = this.w > 0;
      if (!wide) fresh = true;
      for (let i = 0; i < count; i++) {
        const at = (count - 1 - i) / sub, k = Math.min(this.n - 2, at | 0), t = at - k, a = Math.max(0, k - 1) * 7, b = k * 7, c = (k + 1) * 7, d = Math.min(this.n - 1, k + 2) * 7, t2 = t * t, t3 = t2 * t;
        const wa = -0.5 * t3 + t2 - 0.5 * t, wb = 1.5 * t3 - 2.5 * t2 + 1, wc = -1.5 * t3 + 2 * t2 + 0.5 * t, wd = 0.5 * t3 - 0.5 * t2;
        const age = Math.min(1, Math.max(0, (now - (p[b + 6] * (1 - t) + p[c + 6] * t)) / dur));
        if (wide) {
          const o = i * 5;
          points[o] = p[a + 3] * wa + p[b + 3] * wb + p[c + 3] * wc + p[d + 3] * wd;
          points[o + 1] = p[a + 4] * wa + p[b + 4] * wb + p[c + 4] * wc + p[d + 4] * wd;
          points[o + 2] = p[a + 5] * wa + p[b + 5] * wb + p[c + 5] * wc + p[d + 5] * wd;
          points[o + 3] = this.w * this.k * Math.max(0.03, 1 - age) * Math.min(1, 0.3 + i * 0.35);
          points[o + 4] = age;
        } else
          section(
            p[a] * wa + p[b] * wb + p[c] * wc + p[d] * wd, p[a + 1] * wa + p[b + 1] * wb + p[c + 1] * wc + p[d + 1] * wd, p[a + 2] * wa + p[b + 2] * wb + p[c + 2] * wc + p[d + 2] * wd,
            p[a + 3] * wa + p[b + 3] * wb + p[c + 3] * wc + p[d + 3] * wd, p[a + 4] * wa + p[b + 4] * wb + p[c + 4] * wc + p[d + 4] * wd, p[a + 5] * wa + p[b + 5] * wb + p[c + 5] * wc + p[d + 5] * wd,
            i / 14, age, this.L, this.L.alpha,
          );
      }
      if (wide) facing(points, count, this.L, this.L.alpha, Math.max(0.5, count * 0.04));
    }
  }

  // ---- strokes: shapes with a life of their own
  class Stroke {
    on = false; kind = ''; t = 0; life = 1; L = {}; k = 1; anchor = 0;
    c = new THREE.Vector3(); x = new THREE.Vector3(); y = new THREE.Vector3(); z = new THREE.Vector3(); a = new THREE.Vector3(); b = new THREE.Vector3();
    pts = new Float32Array(PTS * 3 + 9); forks = new Float32Array(4 * 10 * 3);
    base(kind, look, life, { delay = 0, ramp = -1, alpha = 1, bright = 1, anchor = 0 } = {}) {
      dress(this.L, look, ramp, alpha, bright);
      Object.assign(this, { kind, life, t: -delay, on: true, k: 1, anchor });
      return this;
    }
    draw(dt) {
      this.t += dt;
      if (this.t < 0) return;
      const e = this.t / this.life;
      if (e >= 1) return void (this.on = false);
      const at = shared.anchors[this.anchor];
      if (at.w > 0.99) return;
      DRAW[this.kind](this, e, at.x, at.y, at.z);
    }
  }
  const DRAW = {
    /** A blade cuts an arc in the plane x, y */
    slash(s, e, ox, oy, oz) {
      const L = s.L, d = 1 - (1 - Math.min(1, e / s.sweep)) ** 2, h = Math.max(0, (e - s.sweep * 0.6) / (1 - s.sweep * 0.6)), tail = h ** 1.6 * 0.75, big = 1 + s.grow * e, cx = s.c.x + ox, cy = s.c.y + oy, cz = s.c.z + oz;
      fresh = true;
      for (let i = 0; i <= 26; i++) {
        const r = i / 26, at = tail + (d - tail) * r, ang = s.a0 + (s.a1 - s.a0) * at, c = Math.cos(ang), n_ = Math.sin(ang) * s.squash, fat = Math.sin(Math.PI * Math.min(1, r * 0.94 + 0.05)) ** 0.55;
        const out = s.r1 * big, inn = s.wide ? out - s.wide * fat : out - (out - s.r0) * fat, up = s.lift * (at - 0.5), dx = s.x.x * c + s.y.x * n_, dy = s.x.y * c + s.y.y * n_, dz = s.x.z * c + s.y.z * n_, zx = s.z.x * up, zy = s.z.y * up, zz = s.z.z * up;
        section(cx + dx * inn + zx, cy + dy * inn + zy, cz + dz * inn + zz, cx + dx * out + zx, cy + dy * out + zy, cz + dz * out + zz, r * 1.4, Math.min(1, h * 0.95 + (1 - r) * 0.45), L, L.alpha);
      }
    },
    /** A ring that grows from r0 to r1, flat or as a wall of height h */
    ring(s, e, ox, oy, oz) {
      const L = s.L, rad = s.r0 + (s.r1 - s.r0) * (1 - (1 - e) ** s.pow), erode = e ** 1.5, w = s.w * (1 - 0.35 * e), cx = s.c.x + ox, cy = s.c.y + oy, cz = s.c.z + oz;
      fresh = true;
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * TAU, c = Math.cos(a), n_ = Math.sin(a), dx = s.x.x * c + s.y.x * n_, dy = s.x.y * c + s.y.y * n_, dz = s.x.z * c + s.y.z * n_;
        const uneven = s.wave ? 1 + s.wave * (Math.sin(a * 7 + L.seed * 20) * 0.6 + Math.sin(a * 13 - L.seed * 9) * 0.4) : 1;
        if (s.h) {
          const up = s.h * uneven * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, e * 1.1 + 0.12))), r2 = rad + s.lean;
          section(cx + dx * r2 + s.z.x * up, cy + dy * r2 + s.z.y * up, cz + dz * r2 + s.z.z * up, cx + dx * rad, cy + dy * rad, cz + dz * rad, (i / 48) * 5, erode, L, L.alpha);
        } else {
          const r2 = Math.max(0, rad - w * uneven);
          section(cx + dx * r2, cy + dy * r2, cz + dz * r2, cx + dx * rad, cy + dy * rad, cz + dz * rad, (i / 48) * 5, erode, L, L.alpha);
        }
      }
    },
    beam(s, e, ox, oy, oz) {
      const open = (1 - (1 - Math.min(1, e / s.open)) ** 3) * (1 - Math.max(0, (e - 0.45) / 0.55) ** 2 * 0.85), erode = Math.max(0, (e - 0.35) / 0.65) ** 1.4;
      for (let i = 0; i <= 12; i++) {
        const t = i / 12, o = i * 5;
        points[o] = s.a.x + (s.b.x - s.a.x) * t + ox; points[o + 1] = s.a.y + (s.b.y - s.a.y) * t + oy; points[o + 2] = s.a.z + (s.b.z - s.a.z) * t + oz;
        points[o + 3] = (s.w + (s.w1 - s.w) * t) * open; points[o + 4] = Math.min(1, erode + (1 - Math.min(1, t * 2.2)) * s.fadeTop);
      }
      facing(points, 13, s.L, s.L.alpha, 1.2);
    },
    /** A ribbon that winds up around an axis */
    helix(s, e, ox, oy, oz) {
      const head = Math.min(1 + s.len, e * (1 + s.len) * 1.02);
      for (let i = 0; i <= 40; i++) {
        const r = i / 40, at = head - r * s.len, l = Math.min(1, Math.max(0, at)), a = s.phase + l * s.turns * TAU, rad = s.r0 + (s.r1 - s.r0) * l, o = i * 5;
        points[o] = s.c.x + Math.cos(a) * rad + ox; points[o + 1] = s.c.y + (s.down ? 1 - l : l) * s.h + oy; points[o + 2] = s.c.z + Math.sin(a) * rad + oz;
        points[o + 3] = s.w * Math.sin(Math.PI * Math.min(1, 0.06 + r * 0.94)) ** 0.7; points[o + 4] = Math.min(1, r * 0.75 + +(at > 1 || at < 0) + Math.max(0, e - 0.75) * 2.4);
      }
      facing(points, 41, s.L, s.L.alpha, 1.4);
    },
    bolt(s, e, ox, oy, oz) {
      if (s.t >= s.next) forge(s), (s.next = s.t + 1 / s.hz), (s.flick = between(0.75, 1));
      const grow = Math.min(1, s.t / s.grow), erode = e ** 1.3, w = s.w * (1 - 0.55 * e) * s.flick, count = Math.max(2, Math.round(s.n * grow));
      for (let i = 0; i < count; i++) {
        const p = i * 3, o = i * 5;
        points[o] = s.pts[p] + ox; points[o + 1] = s.pts[p + 1] + oy; points[o + 2] = s.pts[p + 2] + oz; points[o + 3] = w; points[o + 4] = erode;
      }
      facing(points, count, s.L, s.L.alpha);
      if (grow > 0.9)
        for (let j = 0; j < s.arms; j++) {
          for (let i = 0; i < 10; i++) {
            const p = (j * 10 + i) * 3, o = i * 5;
            points[o] = s.forks[p] + ox; points[o + 1] = s.forks[p + 1] + oy; points[o + 2] = s.forks[p + 2] + oz; points[o + 3] = w * 0.5 * (1 - i / 10.5); points[o + 4] = Math.min(1, erode + i * 0.03);
          }
          facing(points, 10, s.L, s.L.alpha);
        }
    },
  };
  /** New zigzag between a and b */
  function forge(s) {
    const { a, b, pts } = s, long = Math.max(0.05, a.distanceTo(b)), steps = Math.max(8, Math.min(PTS - 1, Math.round(long / 0.3)));
    s.n = steps + 1;
    const dx = (b.x - a.x) / long, dy = (b.y - a.y) / long, dz = (b.z - a.z) / long;
    let px = -dz, pz = dx;
    const flat = Math.hypot(px, pz);
    if (flat < 0.01) (px = 1), (pz = 0);
    else (px /= flat), (pz /= flat);
    const qx = dy * pz, qy = dz * px - dx * pz, qz = -dy * px, reach = Math.min(long * s.jag, 1.2), every = Math.max(2, Math.round(steps / 7));
    let u1 = spread(1), v1 = spread(1), u0 = 0, v0 = 0;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, ends = Math.min(1, Math.min(t, 1 - t) * 5), k = (i % every) / every;
      if (i % every === 0) (u0 = u1), (v0 = v1), (u1 = spread(1)), (v1 = spread(1));
      const u = (u0 + (u1 - u0) * k + spread(0.3)) * reach * ends * 0.55, v = (v0 + (v1 - v0) * k + spread(0.3)) * reach * ends * 0.55 + Math.sin(t * Math.PI) * s.arc, o = i * 3;
      pts[o] = a.x + dx * long * t + px * u + qx * v; pts[o + 1] = a.y + dy * long * t + qy * v; pts[o + 2] = a.z + dz * long * t + pz * u + qz * v;
    }
    for (let j = 0; j < s.arms; j++) {
      const from = (1 + ((rnd() * (steps - 2)) | 0)) * 3, reach2 = Math.min(1.9, long * between(0.12, 0.3)), ux = dx + spread(1.1), uy = dy + spread(1.1), uz = dz + spread(1.1), l = Math.hypot(ux, uy, uz) || 1, step = reach2 / 9;
      let x = pts[from], y = pts[from + 1], z = pts[from + 2];
      for (let i = 0; i < 10; i++) {
        const o = (j * 10 + i) * 3;
        s.forks[o] = x; s.forks[o + 1] = y; s.forks[o + 2] = z;
        x += (ux / l) * step + spread(step * 0.85); y += (uy / l) * step + spread(step * 0.85); z += (uz / l) * step + spread(step * 0.85);
      }
    }
  }
  const trails = Array.from({ length: trailCount }, () => new Trail()), strokes = Array.from({ length: strokeCount }, () => new Stroke());
  function free() {
    let best = strokes[0], most = -1;
    for (const s of strokes) {
      if (!s.on) return s;
      const e = s.t / s.life;
      if (e > most) (most = e), (best = s);
    }
    return best;
  }
  const level = (s, nx, ny, nz) => {
    s.z.set(nx, ny, nz);
    if (Math.abs(ny) > 0.95) s.x.set(1, 0, 0);
    else s.x.set(-nz, 0, nx);
    s.x.addScaledVector(s.z, -s.x.dot(s.z)).normalize();
    s.y.crossVectors(s.z, s.x);
  };
  return {
    mesh: m, f, trails, strokes,
    get count() {
      return n;
    },
    trail(look, dur, opt) {
      let best = trails[0];
      for (const t of trails) {
        if (!t.on) return t.start(look, dur, opt);
        if (t.end < best.end) best = t;
      }
      return best.start(look, dur, opt);
    },
    /**
     * Arc of a blade around a point. right, up: unit vectors {x,y,z} of the plane, angles from right (0) to up (90 degrees)
     */
    slash(look, life, x, y, z, right, up, r0, r1, a0, a1, opt = NONE) {
      const s = free().base('slash', look, life, opt), { sweep = 0.35, lift = 0, grow = 0.12, squash = 1, wide = 0 } = opt;
      s.c.set(x, y, z);
      s.x.copy(right).normalize();
      s.y.copy(up).normalize();
      s.z.crossVectors(s.x, s.y);
      Object.assign(s, { r0, r1, a0, a1, sweep, lift, grow, squash, wide });
      return s;
    },
    /** nx, ny, nz: axis of the ring */
    ring(look, life, x, y, z, r0, r1, w, opt = NONE) {
      const s = free().base('ring', look, life, opt), { h = 0, pow = 2.4, wave = 0, lean = 0, nx = 0, ny = 1, nz = 0 } = opt;
      s.c.set(x, y, z);
      level(s, nx, ny, nz);
      Object.assign(s, { r0, r1, w, h, pow, wave, lean });
      return s;
    },
    beam(look, life, ax, ay, az, bx, by, bz, w, opt = NONE) {
      const s = free().base('beam', look, life, opt), { w1 = w, open = 0.12, fadeTop = 0.9 } = opt;
      s.a.set(ax, ay, az);
      s.b.set(bx, by, bz);
      Object.assign(s, { w, w1, open, fadeTop });
      return s;
    },
    helix(look, life, x, y, z, r0, r1, h, turns, w, opt = NONE) {
      const s = free().base('helix', look, life, opt), { phase = rnd() * TAU, down = false, len = 0.45 } = opt;
      s.c.set(x, y, z);
      Object.assign(s, { r0, r1, h, turns, w, phase, down, len });
      return s;
    },
    bolt(look, life, ax, ay, az, bx, by, bz, w, opt = NONE) {
      const s = free().base('bolt', look, life, opt), { jag = 0.16, arms = 3, hz = 22, arc = 0, grow = 0.04 } = opt;
      s.a.set(ax, ay, az);
      s.b.set(bx, by, bz);
      Object.assign(s, { w, jag, arms: Math.min(4, arms), hz, arc, grow, next: -1, flick: 1 });
      return s;
    },
    begin(time, camera) {
      now = time;
      n = 0;
      fresh = false;
      cam.copy(camera.position);
    },
    flush(dt) {
      for (const t of trails) if (t.on) t.draw();
      for (const s of strokes) if (s.on) s.draw(dt);
      m.visible = n > 1;
      if (!m.visible) return;
      g.setDrawRange(0, (n - 1) * 6);
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0, n * 2 * STRIDE);
      buffer.needsUpdate = true;
    },
    clear() {
      for (const t of trails) t.on = false;
      for (const s of strokes) s.on = false;
    },
  };
}
const NONE = Object.freeze({});
