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
export const props = furniture.map(([type, x, y, w]) => ({ ...solid(x, y - 4, w * 0.41 + 1.6, 6), type, w }));
export const within = (a, b, r) => distance(a, b) <= r && openLine(a, b, true);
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
export function openLine(a, b, sight = false) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  for (const q of boxes) {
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
export function step(p, dt, t) {
  const x = p.x,
    y = p.y;
  if (p.dir || p.vertical) {
    if (t >= p.walkUntil) {
      halt(p);
      return;
    }
    slide(p, p.dir * SPEED * dt, p.vertical * SPEED * dt);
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
export { boxes, voids, vertices, graph };
