// Where bodies can go: a grid over the place, short ways around houses, points along the roads.
// Everything here is derived from fixed map data, so it is cached and never saved.
import { MAPS } from '../data/maps.js';
import { openPlace, dist, turn, angleTo } from '../protocol.js';
import { crew, isFree, random, rocksOf } from '../sim/index.js';

const CELL = 34, MARGIN = 17, FAR = 65535;
const cache = new Map(); // place -> grid, only the last few places are kept

function gridOf(world) {
  let g = cache.get(world.place);
  if (g) return g;
  const { x: hx, y: hy } = world.half, cols = Math.ceil((2 * hx) / CELL), rows = Math.ceil((2 * hy) / CELL), rocks = rocksOf(world), open = new Uint8Array(cols * rows);
  for (let i = 0; i < open.length; i++) {
    const x = -hx + ((i % cols) + 0.5) * CELL, y = -hy + (Math.floor(i / cols) + 0.5) * CELL;
    open[i] = Math.abs(x) < hx - 6 && Math.abs(y) < hy - 6 && !rocks.some((r) => (r.x - x) ** 2 + (r.y - y) ** 2 < (r.r + MARGIN) ** 2) ? 1 : 0;
  }
  // Pockets that nothing can reach are closed, so nobody is ever placed there.
  const seen = new Uint8Array(open.length);
  let best = [];
  for (let i = 0; i < open.length; i++) {
    if (!open[i] || seen[i]) continue;
    const part = [i];
    seen[i] = 1;
    for (let k = 0; k < part.length; k++) for (const n of [part[k] - 1, part[k] + 1, part[k] - cols, part[k] + cols]) if (n >= 0 && n < open.length && open[n] && !seen[n] && Math.abs((n % cols) - (part[k] % cols)) < 2) { seen[n] = 1; part.push(n); }
    if (part.length > best.length) best = part;
  }
  open.fill(0);
  for (const i of best) open[i] = 1;
  g = { cols, rows, hx, hy, open, fields: new Map(), road: null };
  if (cache.size > 3) cache.delete(cache.keys().next().value);
  cache.set(world.place, g);
  return g;
}
const center = (g, i) => ({ x: -g.hx + ((i % g.cols) + 0.5) * CELL, y: -g.hy + (Math.floor(i / g.cols) + 0.5) * CELL });
/** Nearest open cell to a point */
function cellAt(g, x, y) {
  const cx = Math.max(0, Math.min(g.cols - 1, Math.floor((x + g.hx) / CELL))), cy = Math.max(0, Math.min(g.rows - 1, Math.floor((y + g.hy) / CELL)));
  if (g.open[cy * g.cols + cx]) return cy * g.cols + cx;
  for (let r = 1; r < 9; r++) {
    let best = -1, d = 1e9;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= g.cols || ny >= g.rows || !g.open[ny * g.cols + nx]) continue;
      const c = center(g, ny * g.cols + nx), e = (c.x - x) ** 2 + (c.y - y) ** 2;
      if (e < d) { d = e; best = ny * g.cols + nx; }
    }
    if (best >= 0) return best;
  }
  return g.open.indexOf(1);
}
/** Steps to a target cell from everywhere, 5 per straight and 7 per diagonal step */
function fieldTo(g, target) {
  let f = g.fields.get(target);
  if (f) return f;
  f = new Uint16Array(g.open.length).fill(FAR);
  const buckets = Array.from({ length: 8 }, () => []);
  f[target] = 0;
  buckets[0].push(target);
  for (let d = 0, left = 1; left > 0; d++) {
    const row = buckets[d % 8];
    while (row.length) {
      const c = row.pop();
      left--;
      if (f[c] !== d) continue;
      const cx = c % g.cols, cy = (c - cx) / g.cols;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = cx + dx, ny = cy + dy, n = ny * g.cols + nx;
        if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= g.cols || ny >= g.rows || !g.open[n]) continue;
        if (dx && dy && !(g.open[cy * g.cols + nx] && g.open[ny * g.cols + cx])) continue;
        const e = d + (dx && dy ? 7 : 5);
        if (e < f[n]) { f[n] = e; buckets[e % 8].push(n); left++; }
      }
    }
  }
  if (g.fields.size > 500) g.fields.clear();
  g.fields.set(target, f);
  return f;
}
/** Nothing solid between two points for a body of this radius? A body that already touches a rock may walk away from it. */
export function clear(world, a, b, radius = 12) {
  const dx = b.x - a.x, dy = b.y - a.y, len = dx * dx + dy * dy || 1;
  for (const r of rocksOf(world)) {
    const ax = r.x - a.x, ay = r.y - a.y, need = r.r + radius, k = (ax * dx + ay * dy) / len;
    if (k <= 0) continue; // behind us
    const t = k > 1 ? 1 : k, ex = ax - dx * t, ey = ay - dy * t;
    if (ex * ex + ey * ey < need * need) return false;
  }
  return true;
}
/** Next point to walk to on the short way from one body to a place. Straight ahead when nothing is in between. */
export function way(world, from, to, radius = 14) {
  if (world.ring || clear(world, from, to, radius)) return { x: to.x, y: to.y };
  const g = gridOf(world), f = fieldTo(g, cellAt(g, to.x, to.y));
  let c = cellAt(g, from.x, from.y), best = center(g, c);
  for (let i = 0; i < 8; i++) {
    const cx = c % g.cols, cy = (c - cx) / g.cols;
    let next = -1, low = f[c];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = cx + dx, ny = cy + dy, n = ny * g.cols + nx;
      if (nx < 0 || ny < 0 || nx >= g.cols || ny >= g.rows || !g.open[n]) continue;
      if (dx && dy && !(g.open[cy * g.cols + nx] && g.open[ny * g.cols + cx])) continue;
      if (f[n] < low) { low = f[n]; next = n; }
    }
    if (next < 0) break;
    c = next;
    const p = center(g, c);
    if (i < 1 || clear(world, from, p, radius - 3)) best = p; else break;
  }
  return best;
}
/** Walking distance in u, straight line when it is free */
export function walkLength(world, from, to) {
  if (world.ring || clear(world, from, to)) return dist(from, to);
  const g = gridOf(world), n = fieldTo(g, cellAt(g, to.x, to.y))[cellAt(g, from.x, from.y)];
  return n === FAR ? 1e6 : (n / 5) * CELL;
}
/** Free point near a wish, at least `min` from every hero */
export function freeNear(world, x, y, min = 0, radius = 15) {
  const heroes = min ? crew(world).filter((h) => h.act !== 'away') : [], far = (p) => heroes.every((h) => dist(h, p) >= min);
  const wish = { x, y };
  if (isFree(world, x, y, radius) && far(wish)) return wish;
  const g = gridOf(world);
  let best = null, d = 1e12;
  for (let i = 0; i < g.open.length; i++) {
    if (!g.open[i]) continue;
    const p = center(g, i), e = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (e < d && far(p)) { d = e; best = p; }
  }
  return best ?? center(g, cellAt(g, x, y));
}
/** Points on the roads of this map, every 40 u, with the direction of the road */
function roadPoints(world) {
  const g = gridOf(world);
  if (g.road) return g.road;
  g.road = [];
  const { kind, id } = openPlace(world.place);
  if (kind === 'map') for (const line of MAPS[id].roads) for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], n = Math.max(1, Math.round(dist(a, b) / 40));
    for (let k = 0; k < n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n, y = a.y + ((b.y - a.y) * k) / n;
      if (isFree(world, x, y, 20) && Math.abs(x) < g.hx - 14 && Math.abs(y) < g.hy - 14 && g.open[cellAt(g, x, y)]) g.road.push({ x, y, a: angleTo(a, b) });
    }
  }
  return g.road;
}
/**
 * Where a troop may come from: points on the roads, at least `min` from every hero, about `want` away from the place they go to, from different sides.
 * @returns {{x:number, y:number, a:number}[]} a = direction towards `at`
 */
export function gates(world, at, count = 2, { min = 330, want = 470 } = {}) {
  const d = random(world), heroes = crew(world).filter((h) => h.act !== 'away'), out = [];
  const list = roadPoints(world).filter((p) => heroes.every((h) => dist(h, p) >= min)).map((p) => ({ p, s: Math.abs(dist(p, at) - want) + d() * 170 })).sort((a, b) => a.s - b.s);
  for (const apart of [1.15, 0.5, 0]) for (const { p } of list) {
    if (out.length >= count) break;
    const a = angleTo(p, at);
    if (out.every((o) => Math.abs(turn(o.a, a)) > apart || (apart === 0 && dist(o, p) > 60))) out.push({ x: p.x, y: p.y, a });
  }
  if (!out.length) { const p = freeNear(world, at.x, at.y, min); out.push({ ...p, a: angleTo(p, at) }); }
  return out;
}
/** i-th place in a column that stands at a gate and looks along gate.a */
export function column(world, gate, i, min = 300) {
  const row = Math.floor(i / 3), side = (i % 3) - 1, x = gate.x - Math.cos(gate.a) * row * 27 - Math.sin(gate.a) * side * 27, y = gate.y - Math.sin(gate.a) * row * 27 + Math.cos(gate.a) * side * 27;
  return freeNear(world, Math.max(-world.half.x + 16, Math.min(world.half.x - 16, x)), Math.max(-world.half.y + 16, Math.min(world.half.y - 16, y)), min);
}
/** Point and direction after `far` u on a polyline */
export function along(line, far) {
  let left = Math.max(0, far);
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], len = dist(a, b);
    if (left <= len || i === line.length - 1) { const k = len ? Math.min(1, left / len) : 1; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, a: angleTo(a, b), i }; }
    left -= len;
  }
  return { ...line[0], a: 0, i: 0 };
}
export const lineLength = (line) => line.slice(1).reduce((n, p, i) => n + dist(p, line[i]), 0);
/** Position on a polyline that is nearest to a point, in u from its start */
export function nearestOn(line, at) {
  let best = 0, d = 1e12, sum = 0;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, k = Math.max(0, Math.min(1, ((at.x - a.x) * dx + (at.y - a.y) * dy) / (len * len))), e = (a.x + dx * k - at.x) ** 2 + (a.y + dy * k - at.y) ** 2;
    if (e < d) { d = e; best = sum + k * len; }
    sum += len;
  }
  return best;
}
