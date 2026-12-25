import { objective } from './rules.js';
import { floor, clear, dist, spots, objects, sight, approach } from './district.js';

// Each cell is a half-metre walking sample. Cat-sized clearance and no diagonal
// corner cutting keep routes valid at the foot of a ramp and around crates.
const key = (x, z) => (x + 44) * 84 + z + 47;
const nodes = new Map();
function makeGraph() {
  if (nodes.size) return;
  for (let i = -40; i <= 40; i++)
    for (let j = -41; j <= 25; j++) {
      const x = i / 2,
        z = j / 2,
        y = floor(x, z);
      if (
        y < 0 ||
        objects.some((o) => x >= o.x0 && x <= o.x1 && z >= o.z0 && z <= o.z1) ||
        !clear(x, y, z, 0.32) ||
        Math.abs(y - floor(x, z, 20, -0.076)) > 0.24
      )
        continue;
      nodes.set(key(i, j), { x, z, y, i, j, next: [] });
    }
  for (const a of nodes.values()) {
    const neighbors = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
      [1, 1],
      [-1, -1],
      [1, -1],
      [-1, 1],
    ];
    for (const [i, j] of neighbors) {
      const o = nodes.get(key(a.i + i, a.j + j));
      if (!o || Math.abs(a.y - o.y) > 0.45) continue;
      if (i * j && (!nodes.has(key(a.i + i, a.j)) || !nodes.has(key(a.i, a.j + j)))) continue;
      if (!clear((a.x + o.x) / 2, (a.y + o.y) / 2, (a.z + o.z) / 2, 0.23)) continue;
      a.next.push(o);
    }
  }
}
function nearest(p) {
  const x = Math.round(2 * p.x),
    z = Math.round(2 * p.z);
  let best,
    r = Infinity;
  for (let k = 0; k < 8; k++) {
    for (let i = -k; i <= k; i++)
      for (let j = -k; j <= k; j++) {
        if (Math.max(Math.abs(j), Math.abs(i)) !== k) continue;
        const a = nodes.get(key(x + i, z + j));
        if (a && dist(p, a) < r) {
          best = a;
          r = dist(p, a);
        }
      }
    if (best) return best;
  }
}
let run = 0;
export function route(a, b) {
  makeGraph();
  const src = nearest(a),
    dest = nearest(b);
  if (!src || !dest) return [];
  const queue = [src];
  src.mark = ++run;
  src.parent = null;
  for (let i = 0; i < queue.length; i++) {
    const o = queue[i];
    if (o === dest) {
      const path = [];
      for (let v = o; v; v = v.parent) path.push(v);
      return path.reverse();
    }
    for (const q of o.next)
      if (q.mark !== run) {
        q.parent = o;
        q.mark = run;
        queue.push(q);
      }
  }
  return [];
}
function closest(from, list) {
  let best,
    range = Infinity;
  for (const x of list) {
    const d = dist(x, from);
    if (d < range) {
      best = x;
      range = d;
    }
  }
  return best;
}
// Searching bots only react to exposed cats within sight. When a cat
// disappears, they finish checking the last place they actually saw it.
function visible(c, v) {
  if (v.out || v.seek === c.seek || v.hidden !== -1 || dist(c, v) > 11 || !sight(c, v)) return false;
  const d = dist(c, v);
  return d < 2.5 || (v.x - c.x) * Math.sin(c.yaw) - (v.z - c.z) * Math.cos(c.yaw) > d * 0.15;
}
function choose(c, g, m) {
  const i = g.cats.indexOf(c);
  // Walk a full permutation of the market, independent of which spots
  // contain an opponent. Runners avoid the same destination as a teammate.
  for (let k = 0; k < spots.length; k++) {
    const p = spots[(i * 11 + g.round * 7 + m.choice++ * 13) % spots.length];
    if (c.seek || (dist(p, c) > 5 && !g.cats.some((q) => q !== c && !q.seek && q.mind?.target === p)))
      return p;
  }
  return spots[0];
}
export function brain(c, g, dt) {
  const m = (c.mind ??= { route: [], ttl: 0, choice: 0, stuck: 0, stay: 0 });
  if (c.search > 0) return {};
  if (c.hidden !== -1) {
    if (m.stay === 0) m.stay = 16 + ((g.cats.indexOf(c) * 11 + g.round * 3) % 17);
    m.stay -= dt;
    if (m.stay <= 0 && g.phase === 'hunt' && g.time > 12) {
      m.stay = 0;
      m.target = null;
      m.ttl = 0;
      return { power: true };
    }
    return {};
  }
  m.ttl -= dt;
  if (m.ttl <= 0 || !m.target) {
    m.ttl = 0.33;
    const other = closest(
      c,
      g.cats.filter((v) => visible(c, v)),
    );
    const here = approach(c);
    if (c.seek) {
      if (other) {
        m.target = { x: other.x, z: other.z };
        m.lastSeen = true;
      } else if (!m.target || dist(m.target, c) < 1.56 || m.stuck > 0.8) {
        if (here !== -1 && (m.lastSeen || here === m.target?.index)) {
          if (c.cool > 0) {
            m.ttl = 0;
            return {};
          }
          m.lastSeen = false;
          m.target = null;
          m.route = [];
          m.stuck = 0;
          return { power: true };
        }
        m.target = choose(c, g, m);
        m.lastSeen = false;
        m.stuck = 0;
      }
    } else if (objective(g) && (!other || dist(c, other) > 3.2)) {
      m.target = objective(g);
    } else {
      if (
        !m.target ||
        m.stuck > 1.3 ||
        m.target.index === undefined ||
        (other && dist(m.target, other) < 4)
      ) {
        m.target = choose(c, g, m);
        m.stuck = 0;
      }
      if (here === m.target.index && c.cool <= 0) {
        m.target = null;
        m.ttl = 0;
        return { power: true };
      }
    }
    m.near = !!other && dist(other, c) < 5.4;
    m.route = route(c, m.target);
    while (m.route.length > 1 && dist(c, m.route[0]) < 0.46) m.route.shift();
  }
  while (m.route.length && dist(c, m.route[0]) < 0.27) m.route.shift();
  let target = m.route[0];
  if (c.seek && m.lastSeen && dist(c, m.target) < 3.8 && sight(c, { ...m.target, y: c.y })) target = m.target;
  if (!target) {
    m.ttl = 0;
    return {};
  }
  const d = Math.max(0.08, dist(c, target));
  m.stuck = Math.hypot(c.vx, c.vz) < 0.44 ? m.stuck + dt : 0;
  return {
    dx: (target.x - c.x) / d,
    dz: (target.z - c.z) / d,
    sprint: m.near && c.stamina > 0.22,
    jump: m.stuck > 0.52 && c.grounded,
  };
}
