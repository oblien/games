// The Rainbow Rope: two mowers of the crew that drive close to each other cut everything between them.
// Whoever mows alone gets Rusty, a small robot who holds the other end and changes sides when you honk. System of the Big Garden.
import { GARDEN } from '../../content-garden.js';
import { distAt, collide } from '../arenas.js';
import { WILD } from '../lawn.js';
import { wrap } from '../drive.js';
import { addMover, dropMover, emit, hold, live, packSize } from '../world.js';
import { clear } from './paths.js';
import { harvest, strength } from './harvest.js';

const R = GARDEN.rope, RUSTY = 9; // MowerView.rope of a solo player

export const rope = {
  id: 'rope',
  setup(w) {
    w.m.ropes = [];
    w.m.rusty = null;
    w.m.ropeAt = 0;
  },
  step(w, dt) {
    const crew = live(w), s = w.m;
    for (const m of crew) m.ropeRest = Math.max(0, (m.ropeRest ?? 0) - dt);
    if (crew.length === 1) return alone(w, crew[0], dt);
    if (s.rusty) dismiss(w);
    s.ropes = s.ropes.filter((r) => keep(w, r, dt));
    if (w.t >= s.ropeAt) (s.ropeAt = w.t + 0.3), pair(w, crew);
    for (const m of crew) m.rope = 0;
    for (const r of s.ropes) (r.a.rope = r.b.slot + 1), (r.b.rope = r.a.slot + 1);
  },
};
/** Rope segments right now, for Old Bramble and the weeds. @returns {{ax,az,bx,bz}[]} */
export const ropes = (w) => {
  const out = w.m.ropes.map(({ a, b }) => ({ ax: a.x, az: a.z, bx: b.x, bz: b.z, a, b }));
  const r = w.m.rusty;
  if (r?.on) out.push({ ax: r.m.x, az: r.m.z, bx: r.x, bz: r.z, a: r.m, b: r.m });
  return out;
};
/** Distance from a point to a rope */
export function ropeGap(r, x, z) {
  const dx = r.bx - r.ax, dz = r.bz - r.az, k = Math.max(0, Math.min(1, ((x - r.ax) * dx + (z - r.az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(r.ax + dx * k - x, r.az + dz * k - z);
}

const free = (m) => !m.rope && !m.ropeRest && m.stun <= 0 && m.air <= 0;
/** Everybody holds one rope, to the nearest mate who has none. */
function pair(w, crew) {
  const all = [];
  for (let i = 0; i < crew.length; i++)
    for (let j = i + 1; j < crew.length; j++) {
      const d = Math.hypot(crew[i].x - crew[j].x, crew[i].z - crew[j].z);
      if (d < R.reach && d > 1.5 && free(crew[i]) && free(crew[j])) all.push([d, crew[i], crew[j]]);
    }
  for (const [, a, b] of all.sort((p, q) => p[0] - q[0])) {
    if (a.rope || b.rope || !clear(w.arena, a.x, a.z, b.x, b.z, 0.2)) continue;
    w.m.ropes.push({ a, b, at: w.t, caught: 0 });
    a.rope = b.slot + 1;
    b.rope = a.slot + 1;
    emit(w, 'rope', { a: a.slot, b: b.slot, state: 0 });
  }
}
function keep(w, r, dt) {
  const { a, b } = r, d = Math.hypot(a.x - b.x, a.z - b.z);
  const gone = w.mowers[a.slot] !== a || w.mowers[b.slot] !== b;
  if (gone || d > R.snap || a.air > 0 || b.air > 0) return letGo(w, r, 0.4);
  if (clear(w.arena, a.x, a.z, b.x, b.z, -0.1)) {
    r.caught = 0;
    cut(w, a, b, a, b);
    return true;
  }
  // Hanging on a hedge. A corner that is only brushed is forgiven.
  r.caught += dt;
  if (r.caught < R.caught) return true;
  if (a.bot || b.bot || a.auto || b.auto || w.t - r.at < 1.2 || Math.max(a.v, b.v) < 3) return letGo(w, r, 1);
  for (const [m, o] of [[a, b], [b, a]]) {
    m.push = { x: ((o.x - m.x) / d) * 9, z: ((o.z - m.z) / d) * 9 };
    m.stun = R.twang;
    hold(m, R.twang);
  }
  return letGo(w, r, R.rest, 2);
}
function letGo(w, { a, b }, rest, state = 1) {
  a.ropeRest = b.ropeRest = rest;
  a.rope = b.rope = 0;
  emit(w, 'rope', { a: a.slot, b: b.slot, state });
  return false;
}
/** The rope cuts what it touches. Each half fills the pack of its end, a full pack leaves its half to the other. */
function cut(w, p, q, a, b) {
  const d = Math.hypot(q.x - p.x, q.z - p.z), n = Math.ceil(d / 0.2), power = (strength(w, a) + strength(w, b)) * R.damage, { lawn, arena } = w;
  const fullA = a.pack.length >= packSize(w, a), fullB = b.pack.length >= packSize(w, b);
  if (fullA && fullB) return;
  // Three thin lines instead of one: no gaps between two steps at full speed.
  const sx = ((q.z - p.z) / d) * R.thick, sz = ((p.x - q.x) / d) * R.thick;
  let last = -1;
  for (let k = 1; k < n; k++) {
    const u = k / n, m = u < 0.5 ? (fullA ? b : a) : fullB ? a : b;
    for (const side of [-1, 0, 1]) {
      const i = lawn.index(p.x + (q.x - p.x) * u + sx * side, p.z + (q.z - p.z) * u + sz * side);
      if (i < 0 || i === last || !arena.grass[i] || lawn.own[i] !== WILD) continue;
      last = i;
      if (harvest(w, m, i, power) === 1) (m.stat.rope++, (m.flow += 0.5));
    }
  }
}

// ---- Rusty

function alone(w, m, dt) {
  const s = w.m;
  if (s.ropes.length) s.ropes = [];
  if (!s.rusty) {
    const at = { x: m.x + 2, z: m.z + 1 };
    s.rusty = { mover: addMover(w, { kind: 'rusty', ...at, yaw: m.yaw, state: 1, by: m.slot }), m, ...at, side: 1, on: false, swapAt: 0, heard: w.t };
  }
  const r = s.rusty, a = w.arena;
  r.m = m;
  // The horn sends him to the other side, and there he stays for a while.
  const honk = w.honks.filter((h) => h.slot === m.slot && h.t > r.heard).at(-1);
  if (honk) (r.heard = honk.t), swap(r, w.t + GARDEN.rusty.obey);
  if (w.t - r.swapAt > GARDEN.rusty.swap && better(w, m, -r.side) > better(w, m, r.side) + 4) swap(r, w.t);
  // The furthest free place beside the player. Behind a hedge he comes closer instead of getting caught.
  let goal = null, side = r.side;
  for (const way of [r.side, -r.side]) {
    for (let d = GARDEN.rusty.beside; d >= 2.5 && !goal; d -= 0.5) {
      const x = m.x + Math.cos(m.yaw) * way * d + Math.sin(m.yaw) * 0.8, z = m.z - Math.sin(m.yaw) * way * d + Math.cos(m.yaw) * 0.8;
      if (distAt(a, x, z) > 0.5 && clear(a, m.x, m.z, x, z, 0.2)) goal = { x, z };
    }
    if (goal) {
      side = way;
      break;
    }
  }
  if (side !== r.side) (r.side = side), (r.swapAt = w.t);
  goal ??= { x: m.x - Math.sin(m.yaw) * 1.6, z: m.z - Math.cos(m.yaw) * 1.6 };
  const dx = goal.x - r.x, dz = goal.z - r.z, d = Math.hypot(dx, dz), go = Math.min(d, GARDEN.rusty.speed * dt, d * 9 * dt + 0.02);
  if (d > 14) Object.assign(r, { x: goal.x, z: goal.z });
  else if (d > 0.01) (r.x += (dx / d) * go), (r.z += (dz / d) * go);
  const p = { x: r.x, z: r.z };
  collide(a, p, 0.45);
  r.x = p.x;
  r.z = p.z;
  const ahead = d > 0.4 ? Math.atan2(dx, dz) : m.yaw;
  r.mover.yaw = wrap(r.mover.yaw + wrap(ahead - r.mover.yaw) * Math.min(1, 9 * dt));
  Object.assign(r.mover, { x: r.x, z: r.z, by: m.slot });
  r.on = m.air <= 0 && m.stun <= 0 && Math.hypot(r.x - m.x, r.z - m.z) < R.snap && clear(a, m.x, m.z, r.x, r.z, -0.1);
  m.rope = r.on ? RUSTY : 0;
  if (r.on && m.pack.length < packSize(w, m)) cut(w, m, r, m, m);
}
function swap(r, t) {
  r.side = -r.side;
  r.swapAt = t;
}
/** Standing grass where Rusty would drive on this side. */
function better(w, m, side) {
  let n = 0;
  for (let d = 1.5; d <= 5; d += 0.75)
    for (let f = 0; f <= 4; f += 1) {
      const i = w.lawn.index(m.x + Math.cos(m.yaw) * side * d + Math.sin(m.yaw) * f, m.z - Math.sin(m.yaw) * side * d + Math.cos(m.yaw) * f);
      n += i >= 0 && w.arena.grass[i] && w.lawn.own[i] === WILD;
    }
  return n;
}
function dismiss(w) {
  const { mover, m } = w.m.rusty;
  dropMover(w, mover);
  m.rope = 0;
  w.m.rusty = null;
}
