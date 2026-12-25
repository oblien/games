// Small mesh kit: closed surfaces from formulas, collected in one vertex buffer. No three.js, no DOM, runs in Node. Owner: actors.

/**
 * @typedef {{position:Float32Array, normal:Float32Array, hull:Float32Array, tint:Float32Array, bone:Float32Array, weight:Float32Array, zone:Float32Array, index:Uint16Array, triangles:number}} Geometry
 *   hull: normals without hard edges, the ink outline grows along them. tint: colour (0..1) of gear, or tone factors of a body zone. zone: what the shader paints there, see ZONE in body.js. bone, weight: three influences.
 */
export function createBuilder() {
  const P = [], T = [], B = [], W = [], Z = [], I = [], N = [];
  let state = { zone: 0, tint: [1, 1, 1], skin: [0, 1, 0, 0, 0, 0] };
  const pick = (v, ...a) => (typeof v === 'function' ? v(...a) : v);

  function vertex(p, u, v, o) {
    P.push(p[0], p[1], p[2]);
    const t = pick(o.tint ?? state.tint, u, v, p), s = pick(o.skin ?? state.skin, u, v, p);
    T.push(t[0], t[1], t[2]);
    B.push(s[0], s[2] ?? 0, s[4] ?? 0);
    const sum = (s[1] ?? 1) + (s[3] ?? 0) + (s[5] ?? 0);
    W.push((s[1] ?? 1) / sum, (s[3] ?? 0) / sum, (s[5] ?? 0) / sum);
    Z.push(o.zone ?? state.zone);
    return P.length / 3 - 1;
  }
  /** Turn the triangles added since `from` outwards and give them smooth normals. */
  function close(firstIndex, firstVertex, flat) {
    let volume = 0;
    for (let i = firstIndex; i < I.length; i += 3) {
      const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3];
      volume += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]);
    }
    if (volume < 0 !== !!flat) for (let i = firstIndex; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
    const n = P.length / 3;
    for (let i = firstVertex * 3; i < n * 3; i++) N[i] = 0;
    for (let i = firstIndex; i < I.length; i += 3) {
      const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3];
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const k of [a, b, c]) (N[k] += x), (N[k + 1] += y), (N[k + 2] += z);
    }
    for (let i = firstVertex * 3; i < n * 3; i += 3) {
      const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1;
      (N[i] /= l), (N[i + 1] /= l), (N[i + 2] /= l);
    }
  }

  const b = {
    /** Defaults for the next surfaces: zone, tint, skin ([bone, weight, bone, weight, bone, weight]). Values or functions (u, v, point). */
    set(next) {
      state = { ...state, ...next };
      return b;
    },
    /**
     * Rings around an axis. point(v, u) gives a position, v 0..1 along the axis, u 0..1 around it. The ends close with a pole.
     * @param {number} rings @param {number} around @param {(v:number, u:number) => number[]} point
     * @param {{from?:number[], to?:number[], open?:boolean, zone?:number, tint?:any, skin?:any, at?:number[]}} [o] from, to: poles, default the middle of the end ring. at: own v of every ring
     */
    tube(rings, around, point, o = {}) {
      const v0 = P.length / 3, i0 = I.length, at = (r) => (o.at ? o.at[r] : rings === 1 ? 0 : r / (rings - 1));
      for (let r = 0; r < rings; r++) for (let c = 0; c < around; c++) vertex(point(at(r), c / around), c / around, at(r), o);
      const id = (r, c) => v0 + r * around + (c % around);
      for (let r = 0; r + 1 < rings; r++) for (let c = 0; c < around; c++) I.push(id(r, c), id(r, c + 1), id(r + 1, c), id(r, c + 1), id(r + 1, c + 1), id(r + 1, c));
      if (!o.open)
        for (const [r, pole, turn] of [[0, o.from, 1], [rings - 1, o.to, 0]]) {
          let p = pole;
          if (!p) {
            p = [0, 0, 0];
            for (let c = 0; c < around; c++) for (let k = 0; k < 3; k++) p[k] += P[id(r, c) * 3 + k] / around;
          }
          const tip = vertex(p, 0, at(r), o);
          for (let c = 0; c < around; c++) turn ? I.push(tip, id(r, c + 1), id(r, c)) : I.push(tip, id(r, c), id(r, c + 1));
        }
      close(i0, v0);
      return b;
    },
    /** Ball with radii, formed by `shape(point)` when given. Poles up and down. */
    ball(center, radii, rings, around, o = {}) {
      const [x, y, z] = center, [rx, ry, rz] = typeof radii === 'number' ? [radii, radii, radii] : radii, form = o.shape ?? ((p) => p);
      const at = (lat, lon) => form([x + Math.cos(lat) * Math.sin(lon) * rx, y + Math.sin(lat) * ry, z + Math.cos(lat) * Math.cos(lon) * rz], lat, lon);
      const step = Math.PI / (rings + 1);
      return b.tube(rings, around, (v, u) => at(-Math.PI / 2 + step + v * (Math.PI - 2 * step), u * Math.PI * 2), { ...o, from: at(-Math.PI / 2, 0), to: at(Math.PI / 2, 0) });
    },
    /** Turned part: profile = [[radius, height], ...] from bottom to top. A radius given twice at the same height makes a hard edge. frame moves the points. */
    lathe(profile, around, o = {}) {
      const frame = o.frame ?? ((p) => p), parts = [[]];
      for (const [k, q] of profile.entries()) {
        const last = profile[k - 1];
        if (last && last[0] === q[0] && last[1] === q[1]) parts.push([]);
        parts.at(-1).push(q);
      }
      for (const [n, part] of parts.entries()) {
        const first = part[0], last = part.at(-1), low = first[0] < 1e-6, high = last[0] < 1e-6;
        const rings = part.slice(low ? 1 : 0, high ? -1 : undefined);
        const v0 = P.length / 3, i0 = I.length;
        for (const [r, y] of rings) for (let c = 0; c < around; c++) {
          const a = (c / around) * Math.PI * 2;
          vertex(frame([Math.sin(a) * r, y, Math.cos(a) * r]), c / around, y, o);
        }
        const id = (r, c) => v0 + r * around + (c % around);
        for (let r = 0; r + 1 < rings.length; r++) for (let c = 0; c < around; c++) I.push(id(r, c), id(r, c + 1), id(r + 1, c), id(r, c + 1), id(r + 1, c + 1), id(r + 1, c));
        const end = (r, y, up) => {
          const tip = vertex(frame([0, y, 0]), 0, y, o);
          for (let c = 0; c < around; c++) up ? I.push(tip, id(r, c), id(r, c + 1)) : I.push(tip, id(r, c + 1), id(r, c));
        };
        if (low) end(0, first[1], false);
        if (high) end(rings.length - 1, last[1], true);
        smooth(i0, v0);
        void n;
      }
      return b;
    },
    /** Box with rounded look: eight corners, own normals per side. */
    box(center, size, o = {}) {
      const [x, y, z] = center, [w, h, d] = size.map((s) => s / 2), frame = o.frame ?? ((p) => p);
      const sides = [[[1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0]], [[0, 0, 1], [1, 0, 0]], [[0, 0, -1], [0, 1, 0]]];
      for (const [n, a] of sides) {
        const c = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], v0 = P.length / 3, i0 = I.length;
        for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) vertex(frame([x + (n[0] + a[0] * s + c[0] * t) * w, y + (n[1] + a[1] * s + c[1] * t) * h, z + (n[2] + a[2] * s + c[2] * t) * d]), 0, 0, o);
        I.push(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3);
        smooth(i0, v0);
      }
      return b;
    },
    get triangles() {
      return I.length / 3;
    },
    get vertices() {
      return P.length / 3;
    },
    /** @returns {Geometry} */
    done() {
      const sums = new Map(), key = (i) => Math.round(P[i] * 2000) + ',' + Math.round(P[i + 1] * 2000) + ',' + Math.round(P[i + 2] * 2000), hull = new Float32Array(N);
      for (let i = 0; i < P.length; i += 3) {
        const k = key(i), s = sums.get(k);
        if (s) (s[0] += N[i]), (s[1] += N[i + 1]), (s[2] += N[i + 2]), s[3]++;
        else sums.set(k, [N[i], N[i + 1], N[i + 2], 1]);
      }
      for (let i = 0; i < P.length; i += 3) {
        const s = sums.get(key(i)), l = Math.hypot(s[0], s[1], s[2]);
        if (s[3] > 1 && l > 1e-3) (hull[i] = s[0] / l), (hull[i + 1] = s[1] / l), (hull[i + 2] = s[2] / l);
      }
      return {
        position: new Float32Array(P), normal: new Float32Array(N), hull, tint: new Float32Array(T), bone: new Float32Array(B), weight: new Float32Array(W), zone: new Float32Array(Z),
        index: new Uint16Array(I), triangles: I.length / 3,
      };
    },
  };
  /** Normals only. The order of the corners is right by construction. */
  function smooth(firstIndex, firstVertex) {
    const n = P.length / 3;
    for (let i = firstVertex * 3; i < n * 3; i++) N[i] = 0;
    for (let i = firstIndex; i < I.length; i += 3) {
      const [a, b2, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3];
      const ux = P[b2] - P[a], uy = P[b2 + 1] - P[a + 1], uz = P[b2 + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const k of [a, b2, c]) (N[k] += x), (N[k + 1] += y), (N[k + 2] += z);
    }
    for (let i = firstVertex * 3; i < n * 3; i += 3) {
      const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1;
      (N[i] /= l), (N[i + 1] /= l), (N[i + 2] /= l);
    }
  }
  return b;
}

/** '#rrggbb' to linear light 0..1, what the shaders calculate with. */
export function linear(hex) {
  const n = parseInt(hex.slice(1), 16), f = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return [f(((n >> 16) & 255) / 255), f(((n >> 8) & 255) / 255), f((n & 255) / 255)];
}
export const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
