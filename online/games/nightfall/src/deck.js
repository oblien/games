import { cell, WIDTH, HEIGHT, clamp, furniture, stations, hub } from './layout.js';
export { stations, spawns } from './layout.js';
export const SPEED = 43;
const LOW = 3.6,
  HIGH = HEIGHT - LOW;
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const boxes = [];
function solid(x, y, rx, ry, wall = false) {
  const box = { x, y, rx, ry, l: x - rx, r: x + rx, t: y - ry, b: y + ry, wall };
  boxes.push(box);
  return box;
}

// Coalesce solid tiles, then pad them for a diver's radius.
const voids = [];
for (let y = 0; y < HEIGHT; y += 10) {
  let x = 0;
  while (x < WIDTH) {
    if (cell(x, y)) {
      x += 10;
      continue;
    }
    const l = x;
    while (x < WIDTH && !cell(x, y)) x += 10;
    const prev = voids.find((b) => b.l === l && b.r === x && b.b === y);
    if (prev) prev.b += 10;
    else voids.push({ l, t: y, r: x, b: y + 10 });
  }
}
for (const { l, t, r, b } of voids)
  solid((l + r) / 2, (t + b) / 2, (r - l) / 2 + LOW, (b - t) / 2 + LOW, true);
const blocks = furniture.map(([, x, y, w]) => solid(x, y - 4, w * 0.41 + 1.6, 6));
// Close the cracks between furniture and a wall. The route search went through them, but no thumb fits.
for (const p of blocks)
  for (const q of boxes) {
    if (p === q) continue;
    if (p.t < q.b && p.b > q.t) {
      if (p.l >= q.r && p.l - q.r < 2.5) p.l = q.r - 1;
      if (q.l >= p.r && q.l - p.r < 2.5) p.r = q.l + 1;
    }
    if (p.l < q.r && p.r > q.l) {
      if (p.t >= q.b && p.t - q.b < 2.5) p.t = q.b - 1;
      if (q.t >= p.b && q.t - p.b < 2.5) p.b = q.t + 1;
    }
  }
export const props = furniture.map(([type, , , w], i) => ({ ...blocks[i], type, w }));
export const within = (a, b, r) => distance(a, b) <= r && openLine(a, b, true);
// Eyes go over the furniture. Only a wall takes a diver out of view.
export const sees = (a, b, r) => distance(a, b) <= r && openLine(a, b, true, true);
// The floor an eye cannot see: one shadow for each wall edge that faces it.
export function shadows(eye) {
  const out = [],
    far = 1.2 * (WIDTH + HEIGHT);
  const cast = (ax, ay, bx, by) => {
    const m = Math.hypot(ax - eye.x, ay - eye.y),
      n = Math.hypot(bx - eye.x, by - eye.y),
      turn = (bx - ax) * (eye.y - ay) - (by - ay) * (eye.x - ax);
    if (Math.abs(turn) < 0.01) return;
    const u = [(ax - eye.x) / m, (ay - eye.y) / m],
      v = [(bx - eye.x) / n, (by - eye.y) / n],
      half = Math.hypot(u[0] + v[0], u[1] + v[1]);
    const reach = (x, y) => [eye.x + x * far, eye.y + y * far];
    // The point halfway keeps the far side beyond the deck, even for a long wall close by.
    const shape = [
      [ax, ay],
      [bx, by],
      reach(...v),
      reach((u[0] + v[0]) / half, (u[1] + v[1]) / half),
      reach(...u),
    ];
    // All shadows wind the same way, so overlapping ones fill as a single shape.
    out.push(turn > 0 ? shape : shape.reverse());
  };
  for (const { l, t, r, b } of voids) {
    if (eye.x < l) cast(l, t, l, b);
    if (eye.x > r) cast(r, t, r, b);
    if (eye.y < t) cast(l, t, r, t);
    if (eye.y > b) cast(l, b, r, b);
  }
  return out;
}
export function nearStation(p) {
  return stations.findIndex((q) => {
    const dx = Math.abs(p.x - q.x),
      dy = p.y - q.y;
    return dx <= 26 && dy >= -10 && dy <= 16 && (dx <= 20 || dy < 5) && openLine(p, q, true);
  });
}
function inside(x, y, q) {
  return x > q.l && x < q.r && y > q.t && y < q.b;
}
export function clear(x, y) {
  if (x < LOW || x > WIDTH - LOW || y < LOW || y > HIGH) return false;
  for (const q of boxes) if (inside(x, y, q)) return false;
  return true;
}
function closest(x, y) {
  x = clamp(x, LOW, WIDTH - LOW);
  y = clamp(y, LOW, HIGH);
  if (clear(x, y)) return { x, y };
  // Tap on a prop or a wall. Use its closest reachable side.
  let best = Infinity,
    point;
  for (const q of boxes) {
    if (!inside(x, y, q)) continue;
    for (const [a, b] of [
      [q.l, y],
      [q.r, y],
      [x, q.t],
      [x, q.b],
    ]) {
      const d = (x - a) ** 2 + (y - b) ** 2;
      if (d < best && clear(a, b)) {
        point = { x: a, y: b };
        best = d;
      }
    }
  }
  if (point) return point;
  // A tap outside the platform snaps to the nearest floor.
  for (const v of vertices) {
    const d = (v.x - x) ** 2 + (v.y - y) ** 2;
    if (d < best) {
      point = v;
      best = d;
    }
  }
  return point ?? hub;
}
// Segment against open rectangles. The edges are walkable so players can
// slide along a wall and reach the mouth of a connecting passage.
export function openLine(a, b, sight = false, over = false) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  for (const q of boxes) {
    if (over && !q.wall) continue;
    const inset = sight ? (q.wall ? LOW : 1.5) : 0.00001;
    const lo = q.l + inset,
      hi = q.r - inset,
      top = q.t + inset,
      base = q.b - inset;
    if (
      (a.x <= lo && b.x <= lo) ||
      (a.x >= hi && b.x >= hi) ||
      (a.y <= top && b.y <= top) ||
      (a.y >= base && b.y >= base)
    )
      continue;
    let enter = 0,
      exit = 1;
    if (dx) {
      const u = (lo - a.x) / dx,
        v = (hi - a.x) / dx;
      enter = Math.max(enter, Math.min(u, v));
      exit = Math.min(exit, Math.max(u, v));
    }
    if (dy) {
      const u = (top - a.y) / dy,
        v = (base - a.y) / dy;
      enter = Math.max(enter, Math.min(u, v));
      exit = Math.min(exit, Math.max(u, v));
    }
    if (enter < exit) return false;
  }
  return true;
}
// The static corner graph is built once. Shortest path search runs only
// when a player chooses a destination, never per actor per frame.
const vertices = [];
for (const q of boxes) {
  for (const x of [q.l - 0.4, q.r + 0.4])
    for (const y of [q.t - 0.4, q.b + 0.4]) if (clear(x, y)) vertices.push({ x, y });
}
const graph = vertices.map(() => []);
for (let i = 0; i < vertices.length; i++)
  for (let j = 0; j < i; j++) {
    const u = vertices[i],
      v = vertices[j];
    if (!openLine(u, v)) continue;
    const len = distance(u, v);
    graph[i].push([j, len]);
    graph[j].push([i, len]);
  }
export function route(p, x, y) {
  const dest = closest(x, y);
  if (openLine(p, dest)) return [dest];
  const n = vertices.length,
    dist = vertices.map((v) => (openLine(p, v) ? distance(p, v) : Infinity));
  const done = new Uint8Array(n),
    parent = new Int16Array(n).fill(-1);
  let end = -1,
    best = Infinity;
  for (let k = 0; k < n; k++) {
    let i = -1,
      cost = best;
    for (let j = 0; j < n; j++)
      if (!done[j] && dist[j] < cost) {
        i = j;
        cost = dist[j];
      }
    if (i < 0) break;
    done[i] = 1;
    const d = cost + distance(vertices[i], dest);
    if (d < best && openLine(vertices[i], dest)) {
      best = d;
      end = i;
    }
    for (const [j, w] of graph[i])
      if (!done[j] && cost + w < dist[j]) {
        dist[j] = cost + w;
        parent[j] = i;
      }
  }
  if (end === -1) return [];
  const path = [dest];
  for (let i = end; i !== -1; i = parent[i]) path.push(vertices[i]);
  return path.reverse();
}
export function halt(p) {
  p.to = p.x;
  p.goalY = p.y;
  p.path = [];
  p.dir = 0;
  p.vertical = 0;
  p.walkUntil = 0;
  p.vx = 0;
  p.vy = 0;
}
export function pathTo(p, x, y) {
  halt(p);
  p.path = route(p, x, y);
  const last = p.path.at(-1);
  if (last) {
    p.to = last.x;
    p.goalY = last.y;
  }
}
export function steer(p, x, y, t) {
  halt(p);
  const length = Math.max(1, Math.hypot(x, y));
  p.dir = x / length;
  p.vertical = y / length;
  p.walkUntil = t + 0.52;
  p.vx = p.dir * SPEED;
  p.vy = p.vertical * SPEED;
}
export function slide(p, dx, dy) {
  const count = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 1.5);
  for (let j = 0; j < count; j++) {
    let x = clamp(p.x + dx / count, LOW, WIDTH - LOW),
      y = clamp(p.y + dy / count, LOW, HIGH);
    for (const q of boxes) if (inside(x, p.y, q)) x = dx > 0 ? q.l : q.r;
    for (const q of boxes) if (inside(x, y, q)) y = dy > 0 ? q.t : q.b;
    p.x = x;
    p.y = y;
  }
}
// Walking straight at a door frame or the corner of a prop used to stop a diver dead.
// If there is a way through within a few units to either side, ease towards it.
export function stride(p, dx, dy) {
  const x = p.x,
    y = p.y,
    length = Math.hypot(dx, dy);
  if (!length) return;
  slide(p, dx, dy);
  const flat = Math.abs(dx) > Math.abs(dy),
    gone = flat ? (p.x - x) * Math.sign(dx) : (p.y - y) * Math.sign(dy);
  if (gone > length * 0.3) return;
  if (Math.min(Math.abs(dx), Math.abs(dy)) > length * 0.4) return;
  // Look from where the step began. Sliding along the wall first, and easing back to the door after it, made a diver
  // in the corner beside a door shake to and fro.
  const slid = { x: p.x, y: p.y };
  p.x = x;
  p.y = y;
  const u = flat ? Math.sign(dx) * 5 : 0,
    v = flat ? 0 : Math.sign(dy) * 5;
  for (let o = 1; o <= 9; o++)
    for (const n of [-o, o]) {
      const side = { x: p.x + (flat ? 0 : n), y: p.y + (flat ? n : 0) };
      const ahead = { x: side.x + u, y: side.y + v };
      if (!clear(side.x, side.y) || !clear(ahead.x, ahead.y)) continue;
      if (!openLine(p, side) || !openLine(side, ahead)) continue;
      const nudge = Math.sign(n) * Math.min(o, length);
      slide(p, flat ? 0 : nudge, flat ? nudge : 0);
      return;
    }
  p.x = slid.x;
  p.y = slid.y;
}
export function step(p, dt, t) {
  const x = p.x,
    y = p.y;
  if (p.dir || p.vertical) {
    if (t >= p.walkUntil) {
      halt(p);
      return;
    }
    stride(p, p.dir * SPEED * dt, p.vertical * SPEED * dt);
    p.to = p.x;
    p.goalY = p.y;
  } else {
    let left = SPEED * dt;
    while (p.path.length && left > 0) {
      const target = p.path[0],
        d = distance(p, target);
      if (d <= left) {
        p.x = target.x;
        p.y = target.y;
        p.path.shift();
        left -= d;
      } else {
        p.x += ((target.x - p.x) * left) / d;
        p.y += ((target.y - p.y) * left) / d;
        left = 0;
      }
    }
  }
  if (Math.abs(p.x - x) > 0.00001) p.face = Math.sign(p.x - x);
  const moving = p.dir || p.vertical || p.path.length;
  p.vx = moving && dt > 0 ? (p.x - x) / dt : 0;
  p.vy = moving && dt > 0 ? (p.y - y) / dt : 0;
}
