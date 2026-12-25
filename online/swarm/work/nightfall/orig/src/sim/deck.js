// Geometry of a lab: areas, walls, doors, walking, sight, paths, light polygon. Pure: no DOM, no three.js, no random. Owner: core.
//
// const deck = getDeck('reef');                      static facts, cached
// const plan = deck.plan(lab.wet, shutDoorIndexes);   what is walkable and visible right now, cached per state
// plan.slide(x, y, nx, ny, r, out)  walk with sliding along walls     plan.sight(ax, ay, bx, by)  can A see B
// plan.vision(x, y, radius, cone, out)  polygon of everything visible  plan.route(ax, ay, bx, by)  way points for wind-ups and tap to walk
import { MAPS } from '../data/maps.js';
import { BODY } from '../data/config.js';

const EPS = 1e-6;
const decks = new Map();
/** @param {string} id 'reef' | 'trench' */
export function getDeck(id) {
  let deck = decks.get(id);
  if (!deck) decks.set(id, (deck = createDeck(MAPS[id] ?? MAPS.reef)));
  return deck;
}

/** Shared border of two rects that touch, or null. */
function border(a, b) {
  const y1 = Math.max(a.y, b.y), y2 = Math.min(a.y + a.h, b.y + b.h), x1 = Math.max(a.x, b.x), x2 = Math.min(a.x + a.w, b.x + b.w);
  if (y2 - y1 > 0.5) {
    if (Math.abs(a.x + a.w - b.x) < EPS) return { x1: b.x, y1, x2: b.x, y2 };
    if (Math.abs(b.x + b.w - a.x) < EPS) return { x1: a.x, y1, x2: a.x, y2 };
  }
  if (x2 - x1 > 0.5) {
    if (Math.abs(a.y + a.h - b.y) < EPS) return { x1, y1: b.y, x2, y2: b.y };
    if (Math.abs(b.y + b.h - a.y) < EPS) return { x1, y1: a.y, x2, y2: a.y };
  }
  return null;
}
/** Squared distance from a point to an axis-aligned segment, closest point in Q. */
const Q = { x: 0, y: 0 };
function near(px, py, s) {
  Q.x = px < s.x1 ? s.x1 : px > s.x2 ? s.x2 : px;
  Q.y = py < s.y1 ? s.y1 : py > s.y2 ? s.y2 : py;
  return (px - Q.x) ** 2 + (py - Q.y) ** 2;
}
function pointLine(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  return (px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2;
}
/** Does the line A-B cross the axis-aligned segment s? */
function crosses(ax, ay, bx, by, s) {
  if (s.x1 === s.x2) {
    if ((ax - s.x1) * (bx - s.x1) >= 0) return false;
    const y = ay + ((s.x1 - ax) / (bx - ax)) * (by - ay);
    return y >= s.y1 - EPS && y <= s.y2 + EPS;
  }
  if ((ay - s.y1) * (by - s.y1) >= 0) return false;
  const x = ax + ((s.y1 - ay) / (by - ay)) * (bx - ax);
  return x >= s.x1 - EPS && x <= s.x2 + EPS;
}

/** @param {import('../data/maps.js').LabMap} map */
function createDeck(map) {
  /** @type {{index:number,kind:'room'|'hall',id:string,name:string,wing:string|null,x:number,y:number,w:number,h:number,cx:number,cy:number,ends?:string[]}[]} */
  const areas = [];
  const add = (kind, id, name, wing, [x, y, w, h], ends) => areas.push({ index: areas.length, kind, id, name, wing, x, y, w, h, cx: x + w / 2, cy: y + h / 2, ends });
  for (const [id, r] of Object.entries(map.rooms)) add('room', id, r.name, r.wing, r.rect);
  const roomCount = areas.length;
  map.halls.forEach((h, i) => add('hall', 'hall' + i, map.rooms[h.a] && map.rooms[h.b] ? map.rooms[h.a].name + ' hall' : 'Glass hall', null, h.rect, [h.a, h.b]));
  const rooms = areas.slice(0, roomCount), halls = areas.slice(roomCount);
  const roomIndex = Object.fromEntries(rooms.map((r) => [r.id, r.index]));

  // Openings: every hall end. Room ends have a bulkhead door, the T junction of the glass hall is open.
  /** @type {{index:number,door:number,a:number,b:number,x1:number,y1:number,x2:number,y2:number,cx:number,cy:number}[]} */
  const openings = [], doors = [];
  const open = (a, b, isDoor) => {
    const s = border(a, b);
    if (!s) throw Error('No shared border: ' + a.id + ' ' + b.id);
    const o = { index: openings.length, door: isDoor ? doors.length : -1, a: a.index, b: b.index, ...s, cx: (s.x1 + s.x2) / 2, cy: (s.y1 + s.y2) / 2 };
    openings.push(o);
    if (isDoor) doors.push(o);
  };
  for (const h of halls) for (const end of h.ends) if (roomIndex[end] !== undefined) open(h, rooms[roomIndex[end]], true);
  const junction = halls.filter((h) => h.ends.includes('window'));
  for (let i = 0; i < junction.length; i++) for (let j = i + 1; j < junction.length; j++) if (border(junction[i], junction[j])) open(junction[i], junction[j], false);

  // Walls: the four sides of every area minus the openings on them.
  /** @type {{x1:number,y1:number,x2:number,y2:number,area:number,side:'n'|'s'|'w'|'e'}[]} */
  const walls = [];
  for (const a of areas) {
    for (const [side, x1, y1, x2, y2] of [['n', a.x, a.y, a.x + a.w, a.y], ['s', a.x, a.y + a.h, a.x + a.w, a.y + a.h], ['w', a.x, a.y, a.x, a.y + a.h], ['e', a.x + a.w, a.y, a.x + a.w, a.y + a.h]]) {
      const flat = y1 === y2;
      let parts = [[flat ? x1 : y1, flat ? x2 : y2]];
      for (const o of openings) {
        if (o.a !== a.index && o.b !== a.index) continue;
        if (flat ? o.y1 !== o.y2 || Math.abs(o.y1 - y1) > EPS : o.x1 !== o.x2 || Math.abs(o.x1 - x1) > EPS) continue;
        const from = flat ? o.x1 : o.y1, to = flat ? o.x2 : o.y2;
        parts = parts.flatMap(([p, q]) => (to <= p || from >= q ? [[p, q]] : [[p, from], [to, q]].filter(([u, v]) => v - u > EPS)));
      }
      for (const [p, q] of parts) walls.push(flat ? { x1: p, y1, x2: q, y2, area: a.index, side } : { x1, y1: p, x2, y2: q, area: a.index, side });
    }
  }
  const solids = map.solids.map(([x, y, w, h]) => ({ x1: x, y1: y, x2: x + w, y2: y + h }));
  const [tableX, tableY, tableR] = map.table;

  const spot = (key, table) => Object.entries(table).map(([room, [x, y]], index) => ({ index, key, room: roomIndex[room], x, y }));
  const stations = rooms.flatMap((r) => map.rooms[r.id].stations.map(([x, y], st) => ({ index: r.index * 2 + st, room: r.index, st, x, y, kind: map.rooms[r.id].jobs[st] })));
  /** One hatch per room: hatches[room index]. Hatches of the same net are linked. */
  const hatches = [];
  for (const [net, table] of Object.entries(map.hatches)) for (const [room, [x, y]] of Object.entries(table)) hatches[roomIndex[room]] = { index: roomIndex[room], room: roomIndex[room], net, x, y };
  const duos = [];
  for (const [kind, list] of Object.entries(map.duo))
    for (const d of list) {
      const at = (p, room) => ({ x: p[0], y: p[1], room: roomIndex[room] });
      const a = at(d.a, d.rooms?.[0] ?? d.room), b = kind === 'crate' ? at([d.a[0] + 1.2, d.a[1]], d.room) : at(d.b, d.rooms?.[1] ?? d.room);
      duos.push({ index: duos.length, kind, a, b, to: d.to ? { x: d.to[0], y: d.to[1] } : null });
    }
  /** Rooms one hall away. */
  const next = rooms.map((r) => {
    const out = new Set();
    for (const h of halls) if (h.ends.includes(r.id)) for (const e of h.ends[0] === r.id && h.ends[1] === 'window' ? junction.flatMap((j) => j.ends) : h.ends.includes('window') ? junction.flatMap((j) => j.ends) : h.ends) if (roomIndex[e] !== undefined && e !== r.id) out.add(roomIndex[e]);
    return [...out];
  });

  const plans = new Map();
  const deck = {
    id: map.id, map, width: map.size[0], height: map.size[1],
    areas, rooms, halls, openings, doors, walls, solids, table: { x: tableX, y: tableY, r: tableR },
    stations, hatches, duos, next,
    valves: spot('valve', map.breach), breakers: spot('breaker', map.breakers), pods: spot('pod', map.pods),
    button: { x: map.button[0], y: map.button[1] }, sub: { x: map.sub[0], y: map.sub[1] },
    spawns: map.spawns.map(([x, y]) => ({ x, y })), roomIndex,
    /** Room of a point. In a hall: the nearest room, so every place has a name people can use. */
    roomAt(x, y) {
      let best = 0, far = Infinity;
      for (const r of rooms) {
        const dx = Math.max(r.x - x, 0, x - r.x - r.w), dy = Math.max(r.y - y, 0, y - r.y - r.h), d = dx * dx + dy * dy;
        if (d < far) (far = d), (best = r.index);
        if (!d) break;
      }
      return best;
    },
    /** True inside a room, false in a hall or outside. */
    inRoom: (x, y) => rooms.some((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h),
    areaAt: (x, y) => areas.find((a) => x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h) ?? null,
    /** @param {string[]} wet flooded wings @param {number[]} shut indexes of closed doors */
    plan(wet = [], shut = []) {
      const key = [...wet].sort().join() + '|' + [...shut].sort((a, b) => a - b).join();
      let plan = plans.get(key);
      if (!plan) {
        if (plans.size > 48) plans.delete(plans.keys().next().value);
        plans.set(key, (plan = createPlan(deck, wet, shut)));
      }
      return plan;
    },
  };
  return deck;
}

function createPlan(deck, wet, shut) {
  const { areas, openings, solids, table, map } = deck;
  const roomDry = (id) => !wet.includes(map.rooms[id].wing);
  // The glass T junction stays open while one of its outer rooms is dry.
  const windowDry = deck.halls.some((h) => h.ends.includes('window') && h.ends.some((e) => e !== 'window' && map.rooms[e].wing !== 'hub' && roomDry(e)));
  const dry = areas.map((a) => (a.kind === 'room' ? !wet.includes(a.wing) : a.ends.every((e) => (e === 'window' ? windowDry : roomDry(e)))));
  const closed = openings.filter((o) => (o.door >= 0 && shut.includes(o.door)) || dry[o.a] !== dry[o.b]);
  const walls = [...deck.walls.filter((w) => dry[w.area]), ...closed.filter((o) => dry[o.a] || dry[o.b])];
  const inside = (x, y) => {
    for (let i = 0; i < areas.length; i++) {
      const a = areas[i];
      if (dry[i] && x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h) return true;
    }
    return false;
  };
  function clear(x, y, r = BODY.radius) {
    if (!inside(x, y)) return false;
    const rr = (r - 1e-4) ** 2;
    for (const w of walls) if (near(x, y, w) < rr) return false;
    for (const s of solids) if (near(x, y, s) < rr) return false;
    return (x - table.x) ** 2 + (y - table.y) ** 2 >= (table.r + r - 1e-4) ** 2;
  }
  /** Straight walk of a body with radius r. */
  function walkable(ax, ay, bx, by, r = BODY.radius) {
    if (!inside(ax, ay) || !inside(bx, by)) return false;
    const rr = (r - 1e-3) ** 2;
    const tooClose = (s) => crosses(ax, ay, bx, by, s) || near(ax, ay, s) < rr || near(bx, by, s) < rr || pointLine(s.x1, s.y1, ax, ay, bx, by) < rr || pointLine(s.x2, s.y2, ax, ay, bx, by) < rr;
    for (const w of walls) if (tooClose(w)) return false;
    for (const s of solids)
      if (tooClose({ x1: s.x1, y1: s.y1, x2: s.x2, y2: s.y1 }) || tooClose({ x1: s.x1, y1: s.y2, x2: s.x2, y2: s.y2 }) || tooClose({ x1: s.x1, y1: s.y1, x2: s.x1, y2: s.y2 }) || tooClose({ x1: s.x2, y1: s.y1, x2: s.x2, y2: s.y2 })) return false;
    return pointLine(table.x, table.y, ax, ay, bx, by) >= (table.r + r - 1e-3) ** 2;
  }
  function slide(x, y, nx, ny, r = BODY.radius, out = { x: 0, y: 0 }) {
    const length = Math.hypot(nx - x, ny - y), steps = Math.max(1, Math.ceil(length / 0.15));
    const dx = (nx - x) / steps, dy = (ny - y) / steps;
    let px = x, py = y;
    for (let i = 0; i < steps; i++) {
      let qx = px + dx, qy = py + dy;
      for (let turn = 0; turn < 3; turn++) {
        let touched = false;
        for (const list of [walls, solids])
          for (const s of list) {
            const d2 = near(qx, qy, s);
            if (d2 >= r * r || d2 < EPS) continue;
            const d = Math.sqrt(d2), k = (r - d) / d;
            qx += (qx - Q.x) * k;
            qy += (qy - Q.y) * k;
            touched = true;
          }
        const tx = qx - table.x, ty = qy - table.y, td = Math.hypot(tx, ty) || EPS;
        if (td < table.r + r) {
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
    for (const w of walls) if (crosses(ax, ay, bx, by, w)) return false;
    return true;
  }
  /**
   * Polygon of everything visible from a point. cone { dir, angle (radians, full), circle } limits it to a lamp plus a small circle.
   * @param {{n:number, xy:Float32Array}} [out] reused buffer, n points
   */
  function vision(x, y, radius, cone = null, out = { n: 0, xy: new Float32Array(1200) }) {
    const list = [];
    for (const w of walls) if (near(x, y, w) < radius * radius) list.push(w);
    const angles = [];
    for (let i = 0; i < 64; i++) angles.push((i / 64) * Math.PI * 2 - Math.PI);
    for (const w of list)
      for (const [px, py] of [[w.x1, w.y1], [w.x2, w.y2]]) {
        const a = Math.atan2(py - y, px - x);
        angles.push(a - 2e-4, a, a + 2e-4);
      }
    const half = cone ? cone.angle / 2 : Math.PI;
    if (cone) for (const s of [-half, half]) angles.push(wrap(cone.dir + s - 1e-3), wrap(cone.dir + s + 1e-3));
    angles.sort((a, b) => a - b);
    out.n = 0;
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      let t = cone && Math.abs(wrap(a - cone.dir)) > half ? cone.circle : radius;
      for (const w of list) {
        if (w.x1 === w.x2) {
          if (Math.abs(c) < 1e-9) continue;
          const k = (w.x1 - x) / c;
          if (k > 0 && k < t && y + s * k >= w.y1 - 1e-4 && y + s * k <= w.y2 + 1e-4) t = k;
        } else {
          if (Math.abs(s) < 1e-9) continue;
          const k = (w.y1 - y) / s;
          if (k > 0 && k < t && x + c * k >= w.x1 - 1e-4 && x + c * k <= w.x2 + 1e-4) t = k;
        }
      }
      if (out.n * 2 + 2 > out.xy.length) break;
      out.xy[out.n * 2] = x + c * t;
      out.xy[out.n * 2 + 1] = y + s * t;
      out.n++;
    }
    return out;
  }

  // Way points: three across every open passage, corners of solids, a ring around the table.
  let graph = null;
  const R = BODY.radius + 0.06;
  function network() {
    const nodes = [];
    const put = (x, y) => clear(x, y, R) && nodes.push({ x, y, to: [] });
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
    return nodes;
  }
  /** Shortest way as points without the start, [] when already there, null when impossible. */
  function route(ax, ay, bx, by) {
    if (walkable(ax, ay, bx, by, R) || walkable(ax, ay, bx, by, BODY.radius)) return [{ x: bx, y: by }];
    graph ??= network();
    const n = graph.length, cost = new Float64Array(n).fill(Infinity), from = new Int16Array(n).fill(-1), done = new Uint8Array(n);
    const end = new Float64Array(n).fill(Infinity);
    for (let i = 0; i < n; i++) {
      const p = graph[i];
      if (walkable(ax, ay, p.x, p.y)) cost[i] = Math.hypot(p.x - ax, p.y - ay);
      if (walkable(p.x, p.y, bx, by)) end[i] = Math.hypot(p.x - bx, p.y - by);
    }
    let best = -1, total = Infinity;
    for (;;) {
      let at = -1;
      for (let i = 0; i < n; i++) if (!done[i] && cost[i] < (at < 0 ? total : cost[at])) at = i;
      if (at < 0) break;
      done[at] = 1;
      if (cost[at] + end[at] < total) (total = cost[at] + end[at]), (best = at);
      for (const [to, d] of graph[at].to) if (cost[at] + d < cost[to]) (cost[to] = cost[at] + d), (from[to] = at);
    }
    if (best < 0) return null;
    const way = [{ x: bx, y: by }];
    for (let i = best; i >= 0; i = from[i]) way.unshift({ x: graph[i].x, y: graph[i].y });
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
  const plan = {
    deck, wet, shut, dry, walls, closed, inside, clear, walkable, slide, sight, vision, route,
    roomDry: (index) => dry[index],
    dryRooms: deck.rooms.filter((r) => dry[r.index]).map((r) => r.index),
    /** Length of the way in metres, Infinity when impossible. */
    distance(ax, ay, bx, by) {
      const way = route(ax, ay, bx, by);
      if (!way) return Infinity;
      let d = 0, x = ax, y = ay;
      for (const p of way) (d += Math.hypot(p.x - x, p.y - y)), (x = p.x), (y = p.y);
      return d;
    },
  };
  return plan;
}
const wrap = (a) => (a > Math.PI ? a - Math.PI * 2 : a <= -Math.PI ? a + Math.PI * 2 : a);
