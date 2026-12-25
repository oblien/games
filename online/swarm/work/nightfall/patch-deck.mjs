import { readFileSync, writeFileSync } from 'node:fs';
const f = '/home/games/online/games/nightfall/src/sim/deck.js';
let t = readFileSync(f, 'utf8');
const from = t.indexOf('  const inside = (x, y) => {'), to = t.indexOf('  /**\n   * Polygon of everything visible from a point.');
if (from < 0 || to < 0) throw Error('marks');
t = t.slice(0, from) + `  // Hot paths: every wall and every side of a solid as numbers in one flat list, rejected by bounding box first.
  const wallData = flat(walls), sideData = flat(solids.flatMap((s) => [{ x1: s.x1, y1: s.y1, x2: s.x2, y2: s.y1 }, { x1: s.x1, y1: s.y2, x2: s.x2, y2: s.y2 }, { x1: s.x1, y1: s.y1, x2: s.x1, y2: s.y2 }, { x1: s.x2, y1: s.y1, x2: s.x2, y2: s.y2 }]));
  const solidData = flat(solids), blockData = flat([...walls, ...solids]), dryData = flat(areas.filter((a) => dry[a.index]).map((a) => ({ x1: a.x, y1: a.y, x2: a.x + a.w, y2: a.y + a.h })));
  const inside = (x, y) => {
    for (let i = 0; i < dryData.length; i += 4) if (x >= dryData[i] && x <= dryData[i + 2] && y >= dryData[i + 1] && y <= dryData[i + 3]) return true;
    return false;
  };
  function clear(x, y, r = BODY.radius) {
    if (!inside(x, y)) return false;
    const e = r - 1e-4, rr = e * e;
    for (let i = 0; i < blockData.length; i += 4) {
      const x1 = blockData[i], y1 = blockData[i + 1], x2 = blockData[i + 2], y2 = blockData[i + 3];
      if (x < x1 - e || x > x2 + e || y < y1 - e || y > y2 + e) continue;
      const dx = x < x1 ? x1 - x : x > x2 ? x - x2 : 0, dy = y < y1 ? y1 - y : y > y2 ? y - y2 : 0;
      if (dx * dx + dy * dy < rr) return false;
    }
    const tx = x - table.x, ty = y - table.y, tr = table.r + r - 1e-4;
    return tx * tx + ty * ty >= tr * tr;
  }
  /** Does a body of radius e that walks straight from A to B touch one of these segments? */
  function touches(data, ax, ay, bx, by, e) {
    const rr = e * e, xa = Math.min(ax, bx) - e, xb = Math.max(ax, bx) + e, ya = Math.min(ay, by) - e, yb = Math.max(ay, by) + e;
    for (let i = 0; i < data.length; i += 4) {
      const x1 = data[i], y1 = data[i + 1], x2 = data[i + 2], y2 = data[i + 3];
      if (x2 < xa || x1 > xb || y2 < ya || y1 > yb) continue;
      if (cuts(ax, ay, bx, by, x1, y1, x2, y2) || gap(ax, ay, x1, y1, x2, y2) < rr || gap(bx, by, x1, y1, x2, y2) < rr || pointLine(x1, y1, ax, ay, bx, by) < rr || pointLine(x2, y2, ax, ay, bx, by) < rr) return true;
    }
    return false;
  }
  /** Straight walk of a body with radius r. */
  function walkable(ax, ay, bx, by, r = BODY.radius) {
    if (!inside(ax, ay) || !inside(bx, by)) return false;
    const e = r - 1e-3;
    return !touches(wallData, ax, ay, bx, by, e) && !touches(sideData, ax, ay, bx, by, e) && pointLine(table.x, table.y, ax, ay, bx, by) >= (table.r + e) ** 2;
  }
  function slide(x, y, nx, ny, r = BODY.radius, out = { x: 0, y: 0 }) {
    const length = Math.hypot(nx - x, ny - y), steps = Math.max(1, Math.ceil(length / 0.15));
    const dx = (nx - x) / steps, dy = (ny - y) / steps, rr = r * r;
    let px = x, py = y;
    for (let i = 0; i < steps; i++) {
      let qx = px + dx, qy = py + dy;
      for (let turn = 0; turn < 3; turn++) {
        let touched = false;
        for (let k = 0; k < blockData.length; k += 4) {
          const x1 = blockData[k], y1 = blockData[k + 1], x2 = blockData[k + 2], y2 = blockData[k + 3];
          if (qx < x1 - r || qx > x2 + r || qy < y1 - r || qy > y2 + r) continue;
          const cx = qx < x1 ? x1 : qx > x2 ? x2 : qx, cy = qy < y1 ? y1 : qy > y2 ? y2 : qy, d2 = (qx - cx) ** 2 + (qy - cy) ** 2;
          if (d2 >= rr || d2 < EPS) continue;
          const d = Math.sqrt(d2), push = (r - d) / d;
          qx += (qx - cx) * push;
          qy += (qy - cy) * push;
          touched = true;
        }
        const tx = qx - table.x, ty = qy - table.y;
        if (tx * tx + ty * ty < (table.r + r) ** 2) {
          const td = Math.hypot(tx, ty) || EPS;
          qx = table.x + (tx / td) * (table.r + r);
          qy = table.y + (ty / td) * (table.r + r);
          touched = true;
        }
        if (!touched) break;
      }
      if (!clear(qx, qy, r - 0.02)) break;
      px = qx;
      py = qy;
    }
    out.x = px;
    out.y = py;
    return out;
  }
  function sight(ax, ay, bx, by) {
    const xa = Math.min(ax, bx), xb = Math.max(ax, bx), ya = Math.min(ay, by), yb = Math.max(ay, by);
    for (let i = 0; i < wallData.length; i += 4) {
      const x1 = wallData[i], y1 = wallData[i + 1], x2 = wallData[i + 2], y2 = wallData[i + 3];
      if (x2 < xa || x1 > xb || y2 < ya || y1 > yb) continue;
      if (cuts(ax, ay, bx, by, x1, y1, x2, y2)) return false;
    }
    return true;
  }
` + t.slice(to);
const g1 = t.indexOf('  // Way points: three across every open passage'), g2 = t.indexOf('  const plan = {\n    deck, wet, shut');
if (g1 < 0 || g2 < 0) throw Error('marks 2');
t = t.slice(0, g1) + `  // Way points: three across every open passage, corners of solids, a ring around the table. Each knows its areas, so a search
  // only looks at the way points of the room it starts and ends in. Ways between way points are solved once per source and kept.
  let graph = null, trees = null;
  const R = BODY.radius + 0.06;
  function network() {
    const nodes = [], areasAt = (x, y) => areas.filter((a) => dry[a.index] && x >= a.x - EPS && x <= a.x + a.w + EPS && y >= a.y - EPS && y <= a.y + a.h + EPS).map((a) => a.index);
    const put = (x, y) => clear(x, y, R) && nodes.push({ x, y, to: [], areas: areasAt(x, y) });
    for (const o of openings) {
      if (closed.includes(o) || !dry[o.a]) continue;
      for (const k of [-0.9, 0, 0.9]) o.x1 === o.x2 ? put(o.cx, o.cy + k) : put(o.cx + k, o.cy);
    }
    for (const s of solids) for (const [x, y] of [[s.x1 - 0.6, s.y1 - 0.6], [s.x2 + 0.6, s.y1 - 0.6], [s.x1 - 0.6, s.y2 + 0.6], [s.x2 + 0.6, s.y2 + 0.6]]) put(x, y);
    for (let i = 0; i < 8; i++) put(table.x + Math.cos((i * Math.PI) / 4) * (table.r + 0.8), table.y + Math.sin((i * Math.PI) / 4) * (table.r + 0.8));
    for (let i = 0; i < nodes.length; i++)
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        if (!walkable(a.x, a.y, b.x, b.y, R)) continue;
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        a.to.push([j, d]);
        b.to.push([i, d]);
      }
    trees = new Array(nodes.length);
    return nodes;
  }
  /** Shortest ways from one way point to all others. */
  function tree(source) {
    if (trees[source]) return trees[source];
    const n = graph.length, cost = new Float64Array(n).fill(Infinity), from = new Int16Array(n).fill(-1), done = new Uint8Array(n);
    cost[source] = 0;
    for (;;) {
      let at = -1;
      for (let i = 0; i < n; i++) if (!done[i] && cost[i] < (at < 0 ? Infinity : cost[at])) at = i;
      if (at < 0) break;
      done[at] = 1;
      for (const [to, d] of graph[at].to) if (cost[at] + d < cost[to]) (cost[to] = cost[at] + d), (from[to] = at);
    }
    return (trees[source] = { cost, from });
  }
  /** Way points somebody at x, y can walk to in a straight line, inside the own area. */
  function doorsteps(x, y) {
    const out = [];
    for (const a of areas) {
      if (!dry[a.index] || x < a.x - EPS || x > a.x + a.w + EPS || y < a.y - EPS || y > a.y + a.h + EPS) continue;
      for (let i = 0; i < graph.length; i++) if (graph[i].areas.includes(a.index) && !out.some((o) => o.i === i) && walkable(x, y, graph[i].x, graph[i].y)) out.push({ i, d: Math.hypot(graph[i].x - x, graph[i].y - y) });
    }
    return out;
  }
  /** Shortest way as points without the start, [] when already there, null when impossible. */
  function route(ax, ay, bx, by) {
    if (walkable(ax, ay, bx, by, R) || walkable(ax, ay, bx, by, BODY.radius)) return [{ x: bx, y: by }];
    graph ??= network();
    const starts = doorsteps(ax, ay), ends = doorsteps(bx, by);
    let total = Infinity, first = -1, last = -1;
    for (const e of ends) {
      const { cost } = tree(e.i);
      for (const s of starts) if (s.d + cost[s.i] + e.d < total) (total = s.d + cost[s.i] + e.d), (first = s.i), (last = e.i);
    }
    if (first < 0) return null;
    // The tree of the last way point leads there from everywhere.
    const { from } = tree(last), way = [];
    for (let i = first; i >= 0; i = from[i]) way.push({ x: graph[i].x, y: graph[i].y });
    way.push({ x: bx, y: by });
    // Drop way points that a straight walk can skip.
    let px = ax, py = ay;
    const out = [];
    for (let i = 0; i < way.length; ) {
      let k = way.length - 1;
      while (k > i && !walkable(px, py, way[k].x, way[k].y, R)) k--;
      out.push(way[k]);
      px = way[k].x;
      py = way[k].y;
      i = k + 1;
    }
    return out;
  }
` + t.slice(g2);
t = t.replace(`const wrap = (a) => (a > Math.PI`, `const flat = (list) => Float64Array.from(list.flatMap((s) => [s.x1, s.y1, s.x2, s.y2]));
/** crosses() and near() on plain numbers. */
function cuts(ax, ay, bx, by, x1, y1, x2, y2) {
  if (x1 === x2) {
    if ((ax - x1) * (bx - x1) >= 0) return false;
    const y = ay + ((x1 - ax) / (bx - ax)) * (by - ay);
    return y >= y1 - EPS && y <= y2 + EPS;
  }
  if ((ay - y1) * (by - y1) >= 0) return false;
  const x = ax + ((y1 - ay) / (by - ay)) * (bx - ax);
  return x >= x1 - EPS && x <= x2 + EPS;
}
function gap(px, py, x1, y1, x2, y2) {
  const dx = px < x1 ? x1 - px : px > x2 ? px - x2 : 0, dy = py < y1 ? y1 - py : py > y2 ? py - y2 : 0;
  return dx * dx + dy * dy;
}
const wrap = (a) => (a > Math.PI`);
// crosses() is not used any more
const c1 = t.indexOf('/** Does the line A-B cross the axis-aligned segment s? */'), c2 = t.indexOf('/** @param {import(\'../data/maps.js\').LabMap} map */');
t = t.slice(0, c1) + t.slice(c2);
writeFileSync(f, t);
