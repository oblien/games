import { roads, shore } from './map.js';
import { dist } from './routes.js';

// Reuse road centre lines, including intersections and loops. Add short
// driveway approaches to the pier and the lighthouse. No per-frame search.
let junctions;
function network() {
  const links = [
    ...roads,
    [
      { x: 77, z: 12 },
      { x: 85, z: 15 },
      { x: 94, z: 15 },
      { x: 96.35, z: 9.55 },
    ],
    [
      { x: 56, z: 55 },
      { x: 58, z: 63 },
      { x: 60, z: 70 },
    ],
  ];
  const nodes = [];
  const join = (a, b, d) => {
    a.edges.push({ to: b, d });
    b.edges.push({ to: a, d });
  };
  for (const path of links) {
    let prev = null;
    for (const p of path) {
      const node = { x: p.x, z: p.z, edges: [] };
      for (const q of nodes) {
        if (q === prev || Math.abs(q.x - p.x) > 2.6 || Math.abs(q.z - p.z) > 2.6) continue;
        const d = dist(q, p);
        if (d <= 2.6) join(q, node, d);
      }
      if (prev) join(prev, node, dist(prev, p));
      nodes.push(node);
      prev = node;
    }
  }
  return nodes;
}
function closest(p, nodes) {
  let score = Infinity,
    best;
  for (const n of nodes) {
    const d = (n.x - p.x) ** 2 + (n.z - p.z) ** 2;
    if (d < score) {
      score = d;
      best = n;
    }
  }
  return best;
}
function routeTo(target) {
  const nodes = (junctions ??= network());
  const end = closest(target, nodes),
    paths = new Map([[end, { distance: dist(end, target), next: null }]]);
  const open = new Set([end]);
  while (open.size) {
    let min = Infinity,
      from;
    for (const p of open) {
      const d = paths.get(p).distance;
      if (d < min) {
        min = d;
        from = p;
      }
    }
    open.delete(from);
    for (const { to, d } of from.edges) {
      const distance = min + d;
      if ((paths.get(to)?.distance ?? Infinity) > distance) {
        paths.set(to, { distance, next: from });
        open.add(to);
      }
    }
  }
  return (p) => {
    const start = closest(p, nodes),
      entry = paths.get(start);
    if (!entry || dist(p, target) < Math.max(7, dist(p, start))) return [target];
    const points = [];
    for (let n = start; n; n = paths.get(n).next) points.push(n);
    points.push(target);
    return points;
  };
}
export function navigatorFor(sim) {
  let x = 0,
    z = 0,
    goal,
    router,
    path,
    byRoad;
  return () => {
    const p = sim.p,
      t = sim.target,
      driving = p.vehicle >= 0;
    if (!t || sim.race) return null;
    if (goal !== t || byRoad !== driving || Math.abs(x - p.x) + Math.abs(z - p.z) > 1.3) {
      if (goal !== t) router = null;
      goal = t;
      x = p.x;
      z = p.z;
      byRoad = driving;
      const road = driving ? (router ??= routeTo(t))(p) : [t];
      let total = 0,
        prev = p,
        aim;
      for (const q of road) {
        total += dist(prev, q);
        if (!aim && total >= 9) aim = q;
        prev = q;
      }
      path = { goal: t, next: aim ?? t, points: [p, ...road], distance: total };
    }
    return path;
  };
}
export function pin(x, z) {
  if (!Number.isFinite(x) || !Number.isFinite(z) || shore(x, z) < 0.4) return;
  return { x, z, name: 'Map pin' };
}
