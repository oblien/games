const z = Math.hypot,
  x = (t, f, u, c, o) => ({ id: t, d: f, from: u, to: u, cool: 1 / 0, hit: c, ...o }),
  k = (t, f, u, c, o, s, r) => (n, a) => {
    const l = n - t,
      h = a - f,
      i = l * u + h * c,
      d = Math.abs(l * c - h * u);
    return i > o && i < s && d < r;
  },
  M = (t, f, u) => (c, o) => z(c - t, o - f) < u;
function R(t) {
  const f = [],
    u = Math.atan2(t.dx, t.dz),
    c = t.arc >= 6.28;
  for (let o = 0; o < t.n; o++) {
    const s = u + (c ? (o / t.n) * Math.PI * 2 : t.n > 1 ? (o / (t.n - 1) - 0.5) * t.arc : 0);
    f.push([Math.sin(s), Math.cos(s)]);
  }
  return f;
}
const b = new Set([
  'slam',
  'charge',
  'zone',
  'blast',
  'kfan',
  'kripple',
  'kdonut',
  'kdrop',
  'kcone',
  'korbit',
  'klanes',
  'kpull',
  'khunt',
  'kcells',
  'ksweep',
]);
function w(t, f) {
  if (!t || !b.has(t.e) || !(t.d > 0)) return null;
  const u = t.id || 0,
    c = t.d,
    o = t.t || 0;
  switch (t.e) {
    case 'slam':
      return [x(u, c, o, M(t.x, t.z, t.r + 0.45))];
    case 'blast':
      return [x(0, c, 0, M(t.x, t.z, t.r + 0.45))];
    case 'charge':
      return [x(u, c, o, k(t.x, t.z, t.dx, t.dz, -0.6, t.len + 0.6, t.w / 2 + 0.45))];
    case 'zone': {
      const s = t.delay || 0,
        r = M(t.x, t.z, t.r + 0.45 * 0.5);
      return [{ id: 0, d: c, from: s, to: s + t.t, cool: 0.5, hit: r }];
    }
    case 'kfan': {
      const s = R(t).map(([r, n]) => k(t.x, t.z, r, n, -0.4, t.len + 0.5, t.w / 2 + 0.45));
      return [x(u, c, o, (r, n) => s.some((a) => a(r, n)))];
    }
    case 'kripple':
      return Array.from({ length: t.n }, (s, r) => {
        const n = o + r * t.gap;
        return {
          id: u,
          d: c,
          from: n,
          to: n + t.r / t.speed,
          cool: 1 / 0,
          hit: (a, l, h) => {
            const i = (h - n) * t.speed;
            return i > 0 && i <= t.r && Math.abs(z(a - t.x, l - t.z) - i) < t.band / 2 + 0.45;
          },
        };
      });
    case 'kdonut':
      return [
        x(u, c, o, (s, r) => {
          const n = z(s - t.x, r - t.z);
          return n > t.r0 && n < t.r1 + 0.45;
        }),
      ];
    case 'kdrop':
      return t.pts.map(([s, r, n]) => x(u, c, n + o, M(s, r, t.r + 0.45)));
    case 'kcone':
      return [
        x(u, c, o, (s, r) => {
          const n = s - t.x,
            a = r - t.z,
            l = z(n, a);
          return l > t.r + 0.45
            ? !1
            : l < 1.2 ||
                Math.acos(Math.max(-1, Math.min(1, (n * t.dx + a * t.dz) / l))) < t.a + 0.45 / Math.max(1, l);
        }),
      ];
    case 'korbit':
      return [
        {
          id: u,
          d: c,
          from: o,
          to: o + t.dur,
          cool: 0.7,
          hit: (s, r, n) => {
            const a = n - o;
            for (let l = 0; l < t.n; l++) {
              const h = t.a0 + a * t.w + (l / t.n) * Math.PI * 2;
              if (z(s - (t.x + Math.cos(h) * t.R), r - (t.z + Math.sin(h) * t.R)) < t.r + 0.45) return !0;
            }
            return !1;
          },
        },
      ];
    case 'klanes': {
      const s = -t.dz,
        r = t.dx,
        n = t.x - t.dx * t.back,
        a = t.z - t.dz * t.back,
        l = {},
        h = [];
      for (let i = 0; i < t.n; i++) {
        if (t.skip && t.skip.includes(i)) continue;
        const d = (i - (t.n - 1) / 2) * t.sp,
          p = (t.flip ? t.n - 1 - i : i) * (t.gap || 0);
        h.push({
          ...x(u, c, p + o, k(n + s * d, a + r * d, t.dx, t.dz, -0.4, t.len + 0.4, t.w / 2 + 0.45 * 0.6)),
          group: l,
          cool: 0.25,
        });
      }
      return h;
    }
    case 'kpull':
      return [
        x(u, c, o, k(t.x, t.z, t.dx, t.dz, t.drag, t.len + 0.5, t.w / 2 + 0.45), {
          pullTo: [t.x + t.dx * t.drag, t.z + t.dz * t.drag],
          hold: t.hold || 0,
        }),
      ];
    case 'khunt': {
      const s = t.lock ?? t.t ?? 0.6,
        r = new Map(),
        n = t.dur + s;
      for (const a of f || []) z(a.x - t.x, a.z - t.z) < 34 && r.set(a.id, { x: a.x, z: a.z });
      return r.size
        ? [
            {
              id: u,
              d: c,
              from: n,
              to: n,
              cool: 1 / 0,
              prep: (a, l) => {
                if (!(a > t.dur))
                  for (const [h, i] of r) {
                    const d = l(h);
                    d && !d.dead && ((i.x = d.x), (i.z = d.z));
                  }
              },
              hit: (a, l, h, i) => {
                const d = r.get(i);
                return !!d && z(a - d.x, l - d.z) < t.r + 0.45;
              },
            },
          ]
        : null;
    }
    case 'kcells':
      return [
        x(u, c, o, (s, r) => t.cells.some(([n, a]) => Math.abs(s - n) < t.half && Math.abs(r - a) < t.half)),
      ];
    case 'ksweep':
      return [
        {
          id: u,
          d: c,
          from: o,
          to: o + t.dur,
          cool: 0.8,
          hit: (s, r, n) => {
            const a = s - t.x,
              l = r - t.z;
            if (z(a, l) >= t.len + 0.45) return !1;
            const h = t.turn * Math.max(0, Math.min(1, (n - o) / t.dur));
            for (let i = 0; i < t.n; i++) {
              const d = t.a0 + h + (i / t.n) * Math.PI * 2,
                p = Math.cos(d),
                m = Math.sin(d);
              if (a * p + l * m > -0.3 && Math.abs(a * m - l * p) < t.w / 2 + 0.45 * 0.6) return !0;
            }
            return !1;
          },
        },
      ];
  }
  return null;
}
export { R as f, w as h };
