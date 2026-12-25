// Roads: a polyline with rounded corners, measured by distance d from its start. From the original, exact arithmetic.
import { clamp, dist, lerp, mix, vec } from './math.js';

export class Path {
  /** @param {number[][]} corners [[x, y], ...] */
  constructor(corners) {
    /** @type {{x:number,y:number,d:number}[]} */
    this.dots = [];
    this.length = 0;
    const p = corners.map(([x, y]) => vec(x, y));
    const add = (q) => {
      const last = this.dots.at(-1);
      if (last) {
        const step = dist(q, last);
        if (step < 0.001) return;
        this.length += step;
      }
      this.dots.push({ x: q.x, y: q.y, d: this.length });
    };
    add(p[0]);
    for (let i = 1; i < p.length - 1; i++) {
      const c = p[i], a = p[i - 1], b = p[i + 1];
      const cut = Math.min(94, 0.48 * dist(c, a), 0.48 * dist(c, b));
      const from = mix(c, a, cut / dist(c, a)), to = mix(c, b, cut / dist(c, b));
      for (let k = 0; k <= 12; k++) {
        const t = k / 12;
        add(mix(mix(from, c, t), mix(c, to, t), t));
      }
    }
    add(p.at(-1));
  }
  /** Point at distance d, moved sideways by lane (positive = right hand side in walking direction) */
  at(d, lane = 0) {
    let lo = 0, hi = this.dots.length - 1;
    while (hi - lo > 1) {
      const mid = (hi + lo) >> 1;
      if (this.dots[mid].d <= d) lo = mid;
      else hi = mid;
    }
    const a = this.dots[lo], b = this.dots[hi], step = b.d - a.d, t = clamp((d - a.d) / step), k = lane / step;
    return vec(lerp(a.x, b.x, t) - (b.y - a.y) * k, lerp(a.y, b.y, t) + (b.x - a.x) * k);
  }
  /** at() for things that walk every step: writes x and y into u. u.seg remembers the piece of road, so there is no search and no new object */
  put(u, d, lane = 0) {
    const dots = this.dots, last = dots.length - 2;
    let i = Math.min(u.seg | 0, last);
    while (i < last && dots[i + 1].d <= d) i++;
    while (i > 0 && dots[i].d > d) i--;
    u.seg = i;
    const a = dots[i], b = dots[i + 1], step = b.d - a.d, t = clamp((d - a.d) / step), k = lane / step;
    u.x = lerp(a.x, b.x, t) - (b.y - a.y) * k;
    u.y = lerp(a.y, b.y, t) + (b.x - a.x) * k;
  }
  /** Nearest point of the road: { x, y, d } */
  closest(p) {
    let best = Infinity, d = 0;
    for (let i = 1; i < this.dots.length; i++) {
      const a = this.dots[i - 1], b = this.dots[i], dx = b.x - a.x, dy = b.y - a.y;
      const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy));
      const ex = p.x - a.x - t * dx, ey = p.y - a.y - t * dy, e = ex * ex + ey * ey;
      if (e < best) {
        best = e;
        d = lerp(a.d, b.d, t);
      }
    }
    return { ...this.at(d), d };
  }
}

/** Nearest road point over several roads: { x, y, d, road }. only: list of road numbers. margin keeps away from both ends. */
export function nearestRoad(roads, p, margin = 0, only = null) {
  let best = Infinity, out = null;
  for (let i = 0; i < roads.length; i++) {
    if (only && !only.includes(i)) continue;
    const road = roads[i], d = clamp(road.closest(p).d, margin, road.length - margin), q = road.at(d), away = dist(p, q);
    if (away < best) {
      best = away;
      out = { x: q.x, y: q.y, d, road: i };
    }
  }
  return out;
}
