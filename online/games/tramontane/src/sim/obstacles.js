// Trees, rocks, posts, spectators, tape and TRAPS as circles in 4 m cells. Lifted from the original (class _x), extended for traps.
// An obstacle: { x, z, y, h, r, matiere, mou } + optional { sol, contour, rmax, bas, haut, trap, solid }.
//   y ground height, h height above it, r radius, matiere 'bois' 'roche' 'mousse' 'gens' 'branches', mou soft: slows, never throws.
//   You are above it as soon as the bike's y > ground + h - 0.12, so jumping over things needs no special code.
// Tape between posts lives in "rubans" and only tears.
const CONTOUR = 24,
  TURN = Math.PI * 2,
  BODY = [{
      a: 0.8,
      c: 0,
      r: 0.17,
      genre: 'roue'
    },
    {
      a: 0.36,
      c: 0.345,
      r: 0.07,
      genre: 'guidon'
    },
    {
      a: 0.36,
      c: -0.345,
      r: 0.07,
      genre: 'guidon'
    },
    {
      a: -0.05,
      c: 0,
      r: 0.23,
      genre: 'pilote'
    },
    {
      a: -0.62,
      c: 0,
      r: 0.1,
      genre: 'arriere'
    },
  ],
  contourAt = (r, e) => {
    const t = ((e / TURN + 1) % 1) * CONTOUR,
      n = Math.floor(t) % CONTOUR,
      i = t - Math.floor(t);
    return r.contour[n] * (1 - i) + r.contour[(n + 1) % CONTOUR] * i;
  };

function overlap(r, e, t, n, i) {
  if (r.contour) {
    if (n.genre === 'guidon' ? r.h < 0.95 : n.genre === 'pilote' && r.h < 0.5) return 0;
    const u = e - r.x,
      h = t - r.z,
      f = Math.hypot(u, h);
    if (f > r.rmax + n.r) return 0;
    const d = Math.atan2(h, u),
      g = contourAt(r, d),
      b = g + n.r - f;
    if (b <= 0) return 0;
    const m = (contourAt(r, d + 0.16) - contourAt(r, d - 0.16)) / 0.32 / Math.max(g, 0.1);
    let p = Math.cos(d) + Math.sin(d) * m,
      _ = Math.sin(d) - Math.cos(d) * m;
    const x = Math.hypot(p, _);
    return ((i.x = p / x), (i.z = _ / x), b / Math.max(1, x));
  }
  const s = r.bas ? (n.genre === 'roue' || n.genre === 'arriere' ? r.bas : r.haut) : r,
    a = e - s.x,
    o = t - s.z,
    c = Math.hypot(a, o) || 1e-4,
    l = s.r + n.r - c;
  return l <= 0 ? 0 : ((i.x = a / c), (i.z = o / c), l);
}
/** Nothing to hit. For tests and for the first frames before the world is there. */
export const EMPTY = { arbres: [], rochers: [], petits: [], piquets: [], poteaux: [], public: [], segments: [] };
class Obstacles {
  /** e: what scatter(track) of decor.js returns */
  constructor(e = EMPTY) {
    ((this.cases = new Map()), (this.rubans = new Map()), (this.nombre = 0));
    /** Obstacles that change place every frame: cows, boulders, swinging logs. Checked next to the cells. */
    this.moving = [];
    const t = (n, i, s, a) => {
      const o = this.#e(s, a);
      (n.get(o) ?? n.set(o, []).get(o)).push(i);
    };
    for (const n of [
        ...e.arbres.filter((i) => i.pres && i.bord < 14),
        ...e.rochers.filter((i) => i.h > 0.28),
        ...e.petits.filter((i) => i.dur || i.mou),
        ...e.piquets,
        ...e.poteaux,
        ...e.public,
      ])
      (t(this.cases, n, n.x, n.z), this.nombre++);
    for (const n of e.segments) t(this.rubans, n, (n.ax + n.bx) / 2, (n.az + n.bz) / 2);
  }
  #e(e, t) {
    return Math.floor(e / 4) * 100003 + Math.floor(t / 4);
  }
  #t(e, t, n, i, s) {
    for (let a = -1; a <= 1; a++)
      for (let o = -1; o <= 1; o++) {
        const c = e.get(this.#e(t + o * 4, n + a * 4));
        if (c)
          for (const l of c)(l.ax !== void 0 || (l.x - t) ** 2 + (l.z - n) ** 2 < i * i) && s.push(l);
      }
    return s;
  }
  pres(e, t, n, i = []) {
    this.#t(this.cases, e, t, n, i);
    for (const o of this.moving) (o.x - e) ** 2 + (o.z - t) ** 2 < (n + o.r) ** 2 && i.push(o);
    return i;
  }
  /** Traps come and go while the game runs. A moving obstacle goes into `moving`, everything else into the cells. */
  add(o) {
    if (o.moves) return void this.moving.push(o);
    const key = this.#e(o.x, o.z);
    (this.cases.get(key) ?? this.cases.set(key, []).get(key)).push(o);
  }
  remove(o) {
    const list = o.moves ? this.moving : this.cases.get(this.#e(o.x, o.z)), i = list?.indexOf(o) ?? -1;
    if (i >= 0) list.splice(i, 1);
  }
  coupe(e, t, n, i, s) {
    s.length = 0;
    for (const a of this.#t(this.rubans, n, i, 0, s)) {
      if (a.casse) continue;
      const o = (c, l, u, h, f, d) => (u - c) * (d - l) - (h - l) * (f - c);
      if (
        o(a.ax, a.az, a.bx, a.bz, e, t) * o(a.ax, a.az, a.bx, a.bz, n, i) < 0 &&
        o(e, t, n, i, a.ax, a.az) * o(e, t, n, i, a.bx, a.bz) < 0
      )
        return a;
    }
    return null;
  }
  raz() {
    for (const e of this.rubans.values())
      for (const t of e) t.casse = !1;
  }
}

export { Obstacles, BODY, contourAt, overlap };
