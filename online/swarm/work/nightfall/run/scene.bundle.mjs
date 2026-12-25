var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// a:art
var art_default = ["cover", "reef", "atlas"];

// ../copy/src/layout.js
var layout_exports = {};
__export(layout_exports, {
  HEIGHT: () => HEIGHT,
  WIDTH: () => WIDTH,
  approachPoint: () => approachPoint,
  area: () => area,
  cell: () => cell,
  clamp: () => clamp,
  clock: () => clock,
  colors: () => colors,
  corridors: () => corridors,
  furniture: () => furniture,
  hatches: () => hatches,
  hub: () => hub,
  hunt: () => hunt,
  killRange: () => killRange,
  minPlayers: () => minPlayers,
  paints: () => paints,
  place: () => place,
  reportRange: () => reportRange,
  rooms: () => rooms,
  spawns: () => spawns,
  stations: () => stations,
  tasks: () => tasks
});
var WIDTH = 420;
var HEIGHT = 310;
var clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
var rooms = [
  // x y width height label floor trim
  [20, 20, 90, 80, "Aquarium", "#6fc6cc", "#41e6fb"],
  [150, 10, 90, 60, "Sonar", "#8aafe4", "#509bff"],
  [310, 20, 90, 80, "Reactor", "#dea686", "#ff793f"],
  [40, 130, 80, 40, "Pumps", "#83bad0", "#3d9ec8"],
  [10, 200, 90, 80, "Cargo", "#d1b188", "#ffbe38"],
  [150, 230, 120, 70, "Dock", "#aaa9da", "#9771ff"],
  [310, 170, 100, 80, "Med bay", "#9acec9", "#2bd5ad"],
  [170, 100, 100, 100, "Control", "#80bcd2", "#29d5fc"]
];
var corridors = [
  [110, 40, 40, 20],
  [240, 40, 70, 20],
  [190, 70, 20, 30],
  [60, 100, 20, 30],
  [120, 140, 50, 20],
  [270, 140, 90, 20],
  [340, 100, 20, 70],
  [50, 170, 20, 30],
  [100, 240, 50, 20],
  [220, 200, 20, 30],
  [270, 230, 40, 20],
  [360, 250, 20, 40],
  [260, 270, 100, 20]
];
var covers = ([l, t, w, h], x, y) => x >= l && x < l + w && y >= t && y < t + h;
var floor = [...rooms, ...corridors];
var cell = (x, y) => floor.some((r) => covers(r, x, y));
var area = (p) => rooms.findIndex((r) => covers(r, p.x, p.y));
var place = (p) => rooms[area(p)]?.[4] ?? "Passage";
var hub = { x: 220, y: 166 };
var spawns = [
  [218, 171],
  [232, 171],
  [204, 171],
  [245, 158],
  [192, 158],
  [243, 135],
  [195, 135],
  [218, 123]
].map(([x, y]) => ({ x, y }));
var furniture = [
  // frame in equipment atlas, floor x, feet y, width. First eight are interactive.
  [0, 64, 55, 26],
  [1, 197, 36, 33],
  [2, 359, 54, 32],
  [8, 84, 144, 26],
  [6, 51, 236, 33],
  [3, 208, 265, 36],
  [7, 360, 211, 28],
  [4, 218, 148, 34],
  [5, 36, 84, 23],
  [5, 94, 83, 22],
  [5, 36, 38, 19],
  [8, 385, 83, 22],
  [6, 328, 84, 18],
  [6, 25, 264, 16],
  [6, 83, 219, 19],
  [6, 166, 282, 19],
  [8, 255, 286, 19],
  [5, 391, 190, 20],
  [1, 330, 192, 23],
  [5, 183, 187, 17],
  [5, 255, 187, 17],
  [1, 247, 118, 20],
  [5, 184, 119, 16],
  [6, 165, 55, 15]
];
var tasks = [
  "Clear bubbles",
  "Track signals",
  "Connect wires",
  "Open valves",
  "Sort freight",
  "Fuel sub",
  "Check pulse"
];
var stations = furniture.slice(0, 8).map(([type, x, y], id) => ({
  x,
  y: y + 4,
  id,
  type,
  name: rooms[id][4],
  task: tasks[id] ?? "Call meeting"
}));
var hatches = [
  { x: 92, y: 35 },
  { x: 377, y: 64 },
  { x: 389, y: 230 },
  { x: 169, y: 248 },
  { x: 32, y: 214 }
];
var paints = [
  "#ff70a9",
  "#24e6ce",
  "#ffc72f",
  "#a480ff",
  "#ff6148",
  "#70de47",
  "#56acff",
  "#f4f3fc"
];
var colors = ["Pink", "Mint", "Gold", "Violet", "Red", "Lime", "Blue", "Pearl"];
var minPlayers = 2;
var reportRange = 24;
var killRange = 16;
var hunt = (n) => n < 4;
var clock = (t) => Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
var offsets = [
  [0, 1],
  [13, 1],
  [-13, 1],
  [6.5, 15],
  [-6.5, 15],
  [19, 14],
  [-19, 14],
  [25, 1]
];
function approachPoint(n, station) {
  const [dx, dy] = offsets[n], q = stations[station];
  return { x: q.x + dx, y: q.y + dy };
}

// ../copy/src/deck.js
var SPEED = 43;
var LOW = 3.6;
var HIGH = HEIGHT - LOW;
var distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var boxes = [];
function solid(x, y, rx, ry, wall = false) {
  const box2 = { x, y, rx, ry, l: x - rx, r: x + rx, t: y - ry, b: y + ry, wall };
  boxes.push(box2);
  return box2;
}
var voids = [];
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
var props = furniture.map(([type, x, y, w]) => ({ ...solid(x, y - 4, w * 0.41 + 1.6, 6), type, w }));
var within = (a, b, r) => distance(a, b) <= r && openLine(a, b, true);
function nearStation(p) {
  return stations.findIndex((q) => {
    const dx = Math.abs(p.x - q.x), dy = p.y - q.y;
    return dx <= 26 && dy >= -10 && dy <= 16 && (dx <= 20 || dy < 5) && openLine(p, q, true);
  });
}
function inside(x, y, q) {
  return x > q.l && x < q.r && y > q.t && y < q.b;
}
function clear(x, y) {
  if (x < LOW || x > WIDTH - LOW || y < LOW || y > HIGH) return false;
  for (const q of boxes) if (inside(x, y, q)) return false;
  return true;
}
function closest(x, y) {
  x = clamp(x, LOW, WIDTH - LOW);
  y = clamp(y, LOW, HIGH);
  if (clear(x, y)) return { x, y };
  let best = Infinity, point;
  for (const q of boxes) {
    if (!inside(x, y, q)) continue;
    for (const [a, b] of [
      [q.l, y],
      [q.r, y],
      [x, q.t],
      [x, q.b]
    ]) {
      const d = (x - a) ** 2 + (y - b) ** 2;
      if (d < best && clear(a, b)) {
        point = { x: a, y: b };
        best = d;
      }
    }
  }
  if (point) return point;
  for (const v of vertices) {
    const d = (v.x - x) ** 2 + (v.y - y) ** 2;
    if (d < best) {
      point = v;
      best = d;
    }
  }
  return point ?? hub;
}
function openLine(a, b, sight = false) {
  const dx = b.x - a.x, dy = b.y - a.y;
  for (const q of boxes) {
    const inset = sight ? q.wall ? LOW : 1.5 : 1e-5;
    const lo = q.l + inset, hi = q.r - inset, top = q.t + inset, base = q.b - inset;
    if (a.x <= lo && b.x <= lo || a.x >= hi && b.x >= hi || a.y <= top && b.y <= top || a.y >= base && b.y >= base)
      continue;
    let enter = 0, exit = 1;
    if (dx) {
      const u = (lo - a.x) / dx, v = (hi - a.x) / dx;
      enter = Math.max(enter, Math.min(u, v));
      exit = Math.min(exit, Math.max(u, v));
    }
    if (dy) {
      const u = (top - a.y) / dy, v = (base - a.y) / dy;
      enter = Math.max(enter, Math.min(u, v));
      exit = Math.min(exit, Math.max(u, v));
    }
    if (enter < exit) return false;
  }
  return true;
}
var vertices = [];
for (const q of boxes) {
  for (const x of [q.l - 0.4, q.r + 0.4])
    for (const y of [q.t - 0.4, q.b + 0.4]) if (clear(x, y)) vertices.push({ x, y });
}
var graph = vertices.map(() => []);
for (let i = 0; i < vertices.length; i++)
  for (let j = 0; j < i; j++) {
    const u = vertices[i], v = vertices[j];
    if (!openLine(u, v)) continue;
    const len = distance(u, v);
    graph[i].push([j, len]);
    graph[j].push([i, len]);
  }
function route(p, x, y) {
  const dest = closest(x, y);
  if (openLine(p, dest)) return [dest];
  const n = vertices.length, dist = vertices.map((v) => openLine(p, v) ? distance(p, v) : Infinity);
  const done = new Uint8Array(n), parent = new Int16Array(n).fill(-1);
  let end = -1, best = Infinity;
  for (let k = 0; k < n; k++) {
    let i = -1, cost = best;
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
function halt(p) {
  p.to = p.x;
  p.goalY = p.y;
  p.path = [];
  p.dir = 0;
  p.vertical = 0;
  p.walkUntil = 0;
  p.vx = 0;
  p.vy = 0;
}
function pathTo(p, x, y) {
  halt(p);
  p.path = route(p, x, y);
  const last = p.path.at(-1);
  if (last) {
    p.to = last.x;
    p.goalY = last.y;
  }
}
function steer(p, x, y, t) {
  halt(p);
  const length = Math.max(1, Math.hypot(x, y));
  p.dir = x / length;
  p.vertical = y / length;
  p.walkUntil = t + 0.52;
  p.vx = p.dir * SPEED;
  p.vy = p.vertical * SPEED;
}
function slide(p, dx, dy) {
  const count = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 1.5);
  for (let j = 0; j < count; j++) {
    let x = clamp(p.x + dx / count, LOW, WIDTH - LOW), y = clamp(p.y + dy / count, LOW, HIGH);
    for (const q of boxes) if (inside(x, p.y, q)) x = dx > 0 ? q.l : q.r;
    for (const q of boxes) if (inside(x, y, q)) y = dy > 0 ? q.t : q.b;
    p.x = x;
    p.y = y;
  }
}
function step(p, dt, t) {
  const x = p.x, y = p.y;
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
      const target = p.path[0], d = distance(p, target);
      if (d <= left) {
        p.x = target.x;
        p.y = target.y;
        p.path.shift();
        left -= d;
      } else {
        p.x += (target.x - p.x) * left / d;
        p.y += (target.y - p.y) * left / d;
        left = 0;
      }
    }
  }
  if (Math.abs(p.x - x) > 1e-5) p.face = Math.sign(p.x - x);
  const moving = p.dir || p.vertical || p.path.length;
  p.vx = moving && dt > 0 ? (p.x - x) / dt : 0;
  p.vy = moving && dt > 0 ? (p.y - y) / dt : 0;
}

// ../copy/src/motion.js
function motion() {
  const actors = [];
  let serial = 0, stamp = 0, dispatch = 0, lag = 0.05, dx = 0, dy = 0, key = "", destination = null, path = null, ack = 0;
  function intent(x, y, id = 0, point = null) {
    destination = point;
    path = null;
    dx = x;
    dy = y;
    serial = id;
    dispatch = performance.now() / 1e3;
  }
  function receive(s) {
    const t = performance.now() / 1e3;
    const k = s.token + "-" + s.reset + "-" + s.phase;
    if (k !== key) {
      actors.length = 0;
      key = k;
      intent(0, 0);
    }
    if (s.ack && s.ack === serial && ack !== serial) {
      ack = serial;
      lag = clamp(0.65 * lag + 0.35 * (t - dispatch) * 0.5, 8e-3, 0.14);
    }
    stamp = t;
    for (const p of s.players) {
      if (p.x == null) {
        actors[p.i] = null;
        continue;
      }
      const b = actors[p.i] ??= { samples: [] };
      const h = b.samples;
      if (!s.time || !h.at(-1)?.time || h.at(-1).time > s.time || p.transition !== b.transition) h.length = 0;
      if (h.length && h.at(-1).time === s.time) h.pop();
      h.push({ time: s.time, x: p.x, y: p.y });
      if (h.length > 8) h.shift();
    }
  }
  function pose(p, s, dt, time) {
    const b = actors[p.i] ??= { samples: [] }, own = p.i === s.me;
    let face = p.face, move = p.move;
    const age = clamp(time - stamp, 0, 0.14);
    const snap = s.phase !== "play" && s.phase !== "lobby" || s.intro || p.busy || !b.last || time - b.last > 0.3 || p.dead !== b.dead || p.transition !== b.transition;
    if (snap) {
      b.x = p.x;
      b.y = p.y;
    } else if (own) {
      const pending = serial !== 0 && serial !== s.ack && time - dispatch < 0.42;
      if (destination && !pending && !p.move) destination = null;
      const local = dx || dy || destination;
      if (destination) {
        if (!path) {
          path = { x: b.x, y: b.y, face };
          pathTo(path, destination.x, destination.y);
        }
        const x = path.x, y = path.y;
        step(path, dt, time);
        face = path.face;
        move = distance(path, { x, y }) > 5e-3;
        slide(b, path.x - x, path.y - y);
      } else if (local) {
        const x = b.x, y = b.y;
        slide(b, dx * SPEED * dt, dy * SPEED * dt);
        if (dx) face = Math.sign(dx);
        move = distance(b, { x, y }) > 5e-3;
      }
      if (!pending) {
        const goal = { x: p.x, y: p.y };
        slide(goal, p.vx * (age + lag), p.vy * (age + lag));
        const error = distance(goal, b);
        const ratio = error > 16 ? 1 : 1 - Math.exp(-dt * (local ? 6 : 34));
        if (!local || error > 0.55) slide(b, (goal.x - b.x) * ratio, (goal.y - b.y) * ratio);
      } else if (!local) move = false;
    } else {
      const history = b.samples;
      const ideal = s.time + age * 1e3 - 86;
      if (!s.time || !b.clock || history.length < 2 || Math.abs(ideal - b.clock) > 240) b.clock = ideal;
      else
        b.clock = Math.min(
          s.time + 55,
          b.clock + dt * 1e3 * clamp(1 + (ideal - b.clock - dt * 1e3) / 240, 0.8, 1.2)
        );
      const at = b.clock;
      let j = history.findIndex((a) => a.time >= at);
      if (j === 0) {
        b.x = history[0].x;
        b.y = history[0].y;
      } else if (j > 0) {
        const a = history[j - 1], z = history[j], u = (at - a.time) / (z.time - a.time);
        b.x = a.x + (z.x - a.x) * u;
        b.y = a.y + (z.y - a.y) * u;
      } else {
        b.x = p.x;
        b.y = p.y;
        const ahead = clamp((at - s.time) / 1e3, 0, 0.055);
        slide(b, (p.vx ?? 0) * ahead, (p.vy ?? 0) * ahead);
      }
    }
    b.last = time;
    b.dead = p.dead;
    b.transition = p.transition;
    return { p: { ...p, move, face }, b, x: b.x, y: b.y, own };
  }
  return { receive, pose, intent };
}

// ../copy/src/actors.js
var ink = "#0b1834";
var gills = ["#fa365b", "#00a89f", "#ff8525", "#8841e6", "#d92750", "#34ab34", "#2670e7", "#afa5dc"];
var sheet = (w, h) => {
  const a = document.createElement("canvas");
  a.width = w;
  a.height = h;
  return a;
};
var cache = /* @__PURE__ */ new Map();
function sprite(i, pose = 0, back = false) {
  const key = i + ":" + pose + ":" + back;
  if (cache.has(key)) return cache.get(key);
  const a = sheet(208, 200), c = a.getContext("2d", { willReadFrequently: true });
  c.translate(104, 184);
  c.scale(2, 2);
  c.lineWidth = 2.25;
  c.lineJoin = c.lineCap = "round";
  const tone = paints[i], fin = gills[i];
  const fallen = pose === -1, moving = pose > 1;
  const pace = moving ? Math.sin((pose - 2) * Math.PI / 4) : 0;
  const bounce = moving ? Math.abs(pace) * 3.2 : pose;
  const grad2 = (x, y, n, col) => {
    const g = c.createRadialGradient(x, y, 0, x, y, n);
    col.forEach((v, j) => g.addColorStop(j / (col.length - 1), v));
    return g;
  };
  const paint = (fill, line = ink, p) => {
    if (fill) {
      c.fillStyle = fill;
      p ? c.fill(p) : c.fill();
    }
    if (line) {
      c.strokeStyle = line;
      p ? c.stroke(p) : c.stroke();
    }
  };
  const path = (d, f, l) => paint(f, l, new Path2D(d));
  const oval2 = (x, y, w, h, f, l, r = 0) => {
    c.beginPath();
    c.ellipse(x, y, w, h, r, 0, Math.PI * 2);
    paint(f, l);
  };
  const coat = grad2(4, -34, 29, ["#64a4bc", "#336098", "#1b2b59"]);
  const amber = grad2(2, -14, 18, ["#fffa8c", "#ffc739", "#ea7121"]);
  if (fallen) {
    c.translate(-8, -4);
    c.rotate(1.37);
    c.scale(0.79, 0.79);
    c.translate(4, 26);
  }
  c.save();
  c.translate(-7, -22);
  c.rotate(pace * 0.24 - bounce * 0.085);
  path("M7 4 Q-14 -1 -26 -12 Q-24 13 -1 13 Q9 12 7 4Z", fin);
  path("M0 5 Q-11 5 -21 -4 Q-14 9 2 9Z", tone, null);
  c.restore();
  for (const sign of [-1, 1]) {
    const swing = pace * sign;
    c.save();
    c.translate(sign * 8 + swing * 5, Math.min(0, -swing * 6));
    c.rotate(swing * 0.42);
    oval2(0, -11, 6.6, 9, coat);
    path("M-7 -11 Q1 -13 6 -11 L7 -8 Q12 -7 11 -3 Q11 1 -5 0 Q-8 -1 -7 -11Z", amber);
    path("M-5 -3 Q1 -1 10 -4", null, "#a04a2d");
    path("M-4 -9 L3 -9", null, "#fffaac");
    c.restore();
  }
  c.translate(0, -bounce);
  c.rotate(pace * 0.055);
  function arm(side) {
    c.save();
    c.translate(12 * side, -32);
    c.rotate(-side * (0.25 + 0.68 * pace));
    oval2(0, 6, 6.1, 10, coat);
    oval2(0, 13, 5.6, 5.6, tone);
    path("M-4 8 L4 8", null, "#ffcf43");
    c.restore();
  }
  arm(1);
  path("M-14 -31 Q-15 -41 0 -41 Q15 -41 15 -31 L13 -14 Q0 -11 -14 -15Z", coat);
  path("M-14 -23 Q0 -20 14 -23 L14 -17 Q1 -14 -14 -17 Z", amber);
  path("M-3 -23 H5 V-17 H-3Z", "#b5edf7");
  if (back) {
    oval2(0, -30, 10, 9, "#354771");
    path("M-5 -27 H5", null, "#71f6fa");
  } else {
    path("M-7 -37 L1 -28 L9 -37", null, "#101d46");
    path("M1 -28 V-23", null, "#9cc5dd");
  }
  arm(-1);
  c.translate(0, -53 - bounce * 0.36);
  for (const side of [-1, 1]) {
    for (let f = 0; f < 3; f++) {
      c.save();
      c.scale(side, 1);
      c.translate(21, (f - 1) * 8);
      c.rotate((f - 1) * 0.81 + pace * 0.18 - 0.05);
      path(
        "M-3 -4 Q4 -9 6 -6 Q10 -10 12 -6 Q16 -8 16 -4 Q24 -3 18 2 Q18 6 14 4 Q13 9 9 6 Q7 9 2 5 L-3 5Z",
        fin
      );
      c.lineWidth = 1.5;
      path("M0 1 Q8 2 15 -2", null, "#ffe9e8a8");
      path("M6 -5 L8 -5", null, "#fff6");
      c.restore();
    }
  }
  const skin = grad2(-9, -12, 39, ["#ffffff", tone, tone, fin]);
  path("M-25 0 C-25 -14 -15 -23 0 -23 C14 -23 25 -15 26 0 Q28 20 1 20 Q-26 20 -25 0 Z", skin);
  path("M-21 -10 Q-11 -24 7 -20", null, "#fffe");
  oval2(-11, -15, 4.7, 1.9, "#fffd", null, -0.41);
  if (!back || fallen) {
    c.translate(4, 0);
    for (const x of [-11, 11]) {
      oval2(x * 1.35, 8, 4, 2.1, "#fd456c80", null);
      if (fallen) {
        c.lineWidth = 2.7;
        path("M" + (x - 3) + " -3l6 7m0 -7l-6 7", null, ink);
      } else if (pose === 1) {
        path("M" + (x - 3) + " 2q3 2 6 0", null, ink);
      } else {
        oval2(x, 1, 3.8, 6.6, "#0a1028", null);
        oval2(x - 0.85, -1.7, 1.55, 2, "white", null);
        oval2(x + 0.4, 4.7, 1.9, 1.1, "#8e98fb99", null);
      }
    }
    c.lineWidth = 1.8;
    if (fallen) path("M-4 9 Q0 5 4 9", null, ink);
    else if (moving) oval2(0, 7, 2.6, 2.9, "#813654");
    else path("M-4 6 Q-2 9 0 7 Q2 9 4 6", null, ink);
  }
  cache.set(key, a);
  return a;
}

// ../copy/src/environment.js
var scale = 5;
var margin = 132;
var ink2 = "#0b2241";
function box(c, x, y, w, h, r, fill, line, l = 0.4) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (line) {
    c.lineWidth = l;
    c.strokeStyle = line;
    c.stroke();
  }
}
function oval(c, x, y, rx, ry, f, s, l = 0.3) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = l;
    c.stroke();
  }
}
function grad(c, x, y, z, t, ...stops) {
  const g = c.createLinearGradient(x, y, z, t);
  stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v));
  return g;
}
function patches(c, x, y, w, h, col) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
  for (let j = 0; j < h; j += 10)
    for (let i = 0; i < w; i += 10) {
      const u = i + x, v = j + y;
      const g = grad(c, u, v, u + 6, v + 11, "#ffffff3c", "#ffffff10", "#2531600e");
      box(c, u + 0.08, v + 0.08, 9.84, 9.84, 0.74, g, "#22416a45", 0.18);
      box(c, u + 0.26, v + 0.26, 9.48, 9.48, 0.5, null, "#f8feff65", 0.18);
      if ((i + j) % 20 === 0) {
        for (const a of [0.92, 9.08])
          for (const b of [0.92, 9.08]) oval(c, u + a, v + b, 0.15, 0.15, "#22436372");
      } else if ((i * 3 + j * 5) % 70 === 0) {
        for (let a = 0; a < 3; a++) box(c, u + 5 + a, v + 0.88, 0.5, 1.3, 0.2, "#203c6950");
      }
    }
}
function stripe(c, x, y, w) {
  box(c, x, y, w, 1.6, 0.15, ink2);
  c.save();
  c.translate(x + 0.4, y + 0.2);
  c.transform(1, 0, -0.6, 1, 0, 0);
  c.fillStyle = "#ffcc33";
  for (let i = 1; i < w - 1; i += 2.6) c.fillRect(i, 0, 1.33, 1.2);
  c.restore();
}
function scenery(sea) {
  const a = sheet((WIDTH + margin * 2) * scale, (HEIGHT + margin * 2) * scale), c = a.getContext("2d", { alpha: false, willReadFrequently: true });
  c.scale(scale, scale);
  c.translate(margin, margin);
  c.lineJoin = "round";
  for (let j = -1; j < 3; j++)
    for (let i = -1; i < 3; i++) {
      const w = 225, h = 168;
      c.save();
      c.translate(i * w + (i % 2 ? w : 0), j * h + (j % 2 ? h : 0));
      c.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1);
      c.drawImage(sea, 0, 0, w + 0.1, h + 0.1);
      c.restore();
    }
  c.fillStyle = "#00205242";
  c.fillRect(-margin, -margin, WIDTH + margin * 2, HEIGHT + margin * 2);
  const deck = [...corridors, ...rooms];
  for (const [dy, pad, color] of [
    [11, 6, "#012a575b"],
    [7, 5, "#001d40b5"],
    [4, 4, "#082340"],
    [3.4, 3.55, "#1c4066"],
    [1.2, 3.35, "#406995"],
    [-0.2, 3, "#0d2243"],
    [0, 2.1, "#c7e9ef"],
    [0, 1, "#305078"]
  ]) {
    for (const [x, y, w, h] of deck)
      box(c, x - pad, y + dy - pad, w + 2 * pad, h + 2 * pad, 2 + pad * 0.65, color);
  }
  for (const [x, y, w, h] of corridors) {
    patches(c, x, y, w, h, "#8ba4c1");
    const horizontal = w >= h;
    c.save();
    c.translate(horizontal ? x : x + w, y);
    if (!horizontal) c.rotate(Math.PI / 2);
    const a2 = horizontal ? w : h, b = horizontal ? h : w;
    for (const yy of [2, b - 2]) {
      box(c, 0, yy - 1, a2, 2, 0, "#2d4565");
      for (let i = 1; i < a2; i += 5) box(c, i, yy - 0.34, 3.2, 0.68, 0.2, "#7af7ff");
    }
    for (const u of [2, a2 - 2]) {
      c.save();
      c.translate(u, 4);
      c.rotate(Math.PI / 2);
      stripe(c, 0, 0, b - 8);
      c.restore();
    }
    c.restore();
  }
  for (const [i, [x, y, w, h, name, col, trim]] of rooms.entries()) {
    patches(c, x, y, w, h, col);
    box(c, x + 3, y + 3, w - 6, h - 6, 5, null, "#27426352", 1.45);
    box(c, x + 3, y + 3, w - 6, h - 6, 5, null, "#ffffffc0", 0.58);
    box(c, x + 5, y + 5, w - 10, h - 10, 3, null, "#ffffff6b", 0.19);
    const cx = x + w / 2, cy = y + h * 0.58;
    for (const dx of [-1, 1]) {
      c.save();
      c.translate(cx + dx * (w * 0.5 - 8), y + h / 2);
      c.scale(dx, 1);
      c.fillStyle = "#fcfeff88";
      for (let j = 0; j <= 1; j++) {
        c.beginPath();
        c.moveTo(-j * 2, -2.5);
        c.lineTo(1.7 - j * 2, 0);
        c.lineTo(-j * 2, 2.5);
        c.lineTo(-1 - j * 2, 2.5);
        c.lineTo(0.7 - j * 2, 0);
        c.lineTo(-1 - j * 2, -2.5);
        c.fill();
      }
      c.restore();
    }
    if (i === 7) {
      oval(c, 218, 141, 25, 20, "#357aa1aa", "#e5fdffab", 0.5);
      oval(c, 218, 141, 22, 17, "#7caacf", "#20456b80", 1.8);
      c.setLineDash([2, 4]);
      oval(c, 218, 141, 22, 17, null, "#80f9ff", 0.65);
      c.setLineDash([]);
    }
    if (i === 6) {
      for (const sx of [-1, 1]) {
        box(c, cx + sx * 29 - 4, cy - 1.6, 8, 3.2, 0.4, "#fff9");
        box(c, cx + sx * 29 - 1.6, cy - 4, 3.2, 8, 0.4, "#fff9");
      }
    }
    if (i === 5 || i === 4 || i === 2) {
      for (const v of [-1, 1]) {
        stripe(c, cx - 17, cy + v * 12, 34);
      }
    }
    const ty = y + h - 11;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "1000 4.5px system-ui";
    c.fillStyle = "#163a6069";
    c.fillText(name.toUpperCase(), cx, ty);
    c.fillStyle = "#efffff75";
    c.fillText(name.toUpperCase(), cx, ty - 0.26);
    for (const u of [cx - 19, cx + 19]) {
      box(c, u - 2, ty - 1, 4, 2, 0.4, "#24416166");
      box(c, u - 1.6, ty - 0.55, 3.2, 1.1, 0.2, trim);
    }
    const g = c.createRadialGradient(cx, cy, h * 0.15, cx, cy, Math.max(w, h) * 0.69);
    g.addColorStop(0, "#fff0");
    g.addColorStop(0.68, "#14428120");
    g.addColorStop(1, "#00214876");
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
  }
  for (let y = 0; y < HEIGHT; y += 10)
    for (let x = 0; x < WIDTH; x += 10) {
      if (!cell(x, y)) continue;
      if (!cell(x, y - 10)) {
        let count = 0;
        if (!cell(x - 10, y) || cell(x - 10, y - 10)) {
          while (cell(x + count * 10, y) && !cell(x + count * 10, y - 10)) count++;
          const w = 10 * count;
          c.save();
          c.translate(x, y);
          box(c, -2, -11, w + 4, 11.9, 1.3, ink2);
          box(c, -1.45, -10.45, w + 2.9, 3, 1, grad(c, 0, -10.5, 0, -8, "#e1f4fc", "#659fbf", "#223959"));
          box(c, -1, -1, w + 2, 1.65, 0.3, grad(c, 0, -1, 0, 0.65, "#afd6e5", "#31547a"));
          const n = Math.max(1, Math.round(w / 17));
          for (let k = 0; k < n; k++) {
            const a2 = w / n * k, b = w / n;
            box(c, a2 + 0.4, -8.7, b - 0.8, 7.3, 0.58, "#517b9d", ink2, 0.56);
            box(
              c,
              a2 + 1,
              -8.25,
              b - 2,
              6.45,
              0.46,
              grad(c, 0, -8.25, 0, -1.8, "#135897", "#07b5cf", "#68f8f6"),
              ink2,
              0.32
            );
            c.save();
            c.clip();
            c.globalAlpha = 0.6;
            c.drawImage(
              sea,
              (x * 22 + k * 30) % 1100,
              (y * 11 + x * 12) % 630,
              320,
              165,
              a2 + 1,
              -8.25,
              b - 2,
              6.45
            );
            c.restore();
            c.fillStyle = "#dbffff60";
            c.beginPath();
            c.moveTo(a2 + b * 0.44, -8);
            c.lineTo(a2 + b * 0.64, -8);
            c.lineTo(a2 + b * 0.36, -2);
            c.lineTo(a2 + b * 0.16, -2);
            c.closePath();
            c.fill();
            box(c, a2 + b / 2 - 2.8, -10.3, 5.6, 1.1, 0.4, "#deffff", ink2, 0.15);
            box(
              c,
              a2 - 1.1,
              -9.6,
              2.2,
              9.9,
              0.6,
              grad(c, a2 - 1, -9, a2 + 1, -9, "#94bfda", "#40628b", "#224063"),
              ink2
            );
            box(c, a2 - 0.4, -7, 0.8, 4, 0.35, "#bfffff");
          }
          const sh = grad(c, 0, 0, 0, 6, "#001a4c55", "#001e5c00");
          c.fillStyle = sh;
          c.fillRect(0, 0.3, w, 6);
          c.restore();
        }
      }
      for (const sx of [-1, 1])
        if (!cell(x + sx * 10, y)) {
          c.save();
          c.translate(sx < 0 ? x : x + 10, y);
          c.scale(-sx, 1);
          box(c, -3.3, -0.25, 4, 10.5, 0.65, "#37618a", ink2);
          box(c, -2.55, 0.1, 2.6, 9.75, 0.5, grad(c, -2.6, 0, 0, 0, "#99bacd", "#d5ecf1", "#6599c4"));
          box(c, -1.92, 1.6, 1.27, 6.9, 0.4, ink2);
          box(c, -1.67, 1.95, 0.77, 6.2, 0.35, "#74f3ff");
          c.fillStyle = grad(c, 0.4, 0, 3.8, 0, "#0d295d48", "#10306700");
          c.fillRect(0.4, 0, 3.4, 10);
          c.restore();
        }
      if (!cell(x, y + 10)) {
        box(c, x - 0.2, y + 9.4, 10.4, 5.2, 0.58, "#315077", ink2);
        box(c, x - 0.1, y + 9.5, 10.2, 2.4, 0.4, grad(c, 0, y + 9.5, 0, y + 11.9, "#e6f4fb", "#769cbc"));
        box(c, x + 1, y + 12.4, 8, 1.5, 0.35, ink2);
        box(c, x + 1.5, y + 12.7, 7, 0.8, 0.3, "#5fe9f3");
      }
    }
  for (const { x, y } of hatches) {
    oval(c, x, y, 7.6, 5.5, "#4e6f91", ink2, 0.48);
    oval(c, x, y, 6.3, 4.35, "#112745", "#9db8d3", 0.52);
    for (let i = -2; i <= 2; i++) {
      const w = 11 - i * i;
      box(c, x - w / 2, y + i * 1.52 - 0.5, w, 1, 0.25, "#537290");
    }
  }
  for (const [, x, y, w] of furniture) {
    oval(c, x + 0.6, y - 2, w * 0.46, w * 0.17, "#08295545");
    oval(c, x, y - 2, w * 0.4, w * 0.124, "#05224049");
  }
  return a;
}
var bounds = [
  [50, 8, 364, 402],
  [411, 66, 423, 319],
  [849, 25, 392, 371],
  [8, 428, 397, 382],
  [424, 431, 382, 374],
  [840, 429, 400, 372],
  [21, 856, 384, 365],
  [421, 838, 417, 388],
  [833, 858, 410, 357]
];
function furnish(img2) {
  return furniture.map(([type, x, y, w], id) => {
    const [a, b, u, v] = bounds[type], h = w * v / u;
    const tex = sheet(Math.round(9 * w), Math.round(9 * h));
    tex.getContext("2d", { willReadFrequently: true }).drawImage(img2, a, b, u, v, 0, 0, tex.width, tex.height);
    return { x, y, w, h, tex, id, depth: y - 4 };
  });
}

// ../copy/src/scene.js
var cover = art_default[0];
function closestTask(s) {
  const p = s.players[s.me];
  if (p?.x == null) return -1;
  let best = Infinity, idx = -1;
  for (const q of stations.slice(0, 7)) {
    if (s.done.includes(q.id)) continue;
    const d = distance(p, q);
    if (d < best) {
      best = d;
      idx = q.id;
    }
  }
  return idx;
}
var img = async (src) => {
  const a = new Image();
  a.src = src;
  await a.decode();
  return a;
};
var ink3 = "#0b1b38";
var underwater = [...rooms, ...corridors];
function insideDeck(x, y) {
  return underwater.some(([l, t, w, h]) => x >= l - 4 && x <= l + w + 4 && y >= t - 10 && y <= t + h + 6);
}
function miniMap(canvas, s) {
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.clearRect(0, 0, WIDTH, HEIGHT);
  for (const [x, y, w, h] of [...rooms, ...corridors]) box(c, x, y, w, h, 4, "#97c2e8a1");
  const me = s.players[s.me];
  for (const q of stations.slice(0, 7))
    if (!s.done.includes(q.id)) oval(c, q.x, q.y, 10, 10, "#ffd344", ink3, 3);
  if (s.leak)
    for (const i of s.leak.sites) {
      const q = stations[i];
      oval(c, q.x, q.y, 20, 20, "#fc375a", "#ffdab2", 6);
    }
  if (s.scan) {
    c.font = "900 36px system-ui";
    c.textAlign = "center";
    c.textBaseline = "middle";
    s.scan.forEach((n, i) => {
      if (!n) return;
      const q = stations[i];
      oval(c, q.x, q.y, 25, 25, "#57ffe7", ink3, 4);
      c.fillStyle = ink3;
      c.fillText(String(n), q.x, q.y);
    });
  }
  if (me?.x != null) oval(c, me.x, me.y, 17, 17, paints[me.i], "white", 6);
}
function scene(canvas) {
  const c = canvas.getContext("2d", { alpha: false }), track = motion();
  let sea, items, quality = 1, dest, cam, flash = -1, hitAt = 0;
  const ready = Promise.all(art_default.slice(1).map(img)).then(async ([reef, atlas]) => {
    const floor2 = scenery(reef);
    sea = typeof createImageBitmap === "function" ? await createImageBitmap(floor2).catch(() => floor2) : floor2;
    items = furnish(atlas);
  });
  const stamps = /* @__PURE__ */ new Map();
  function texture(key, w, h, draw) {
    let out = stamps.get(key);
    if (!out) {
      out = sheet(w, h);
      const pen = out.getContext("2d", { willReadFrequently: true });
      draw(pen);
      stamps.set(key, out);
    }
    return out;
  }
  const bubble = texture("bubble", 32, 32, (pen) => {
    oval(pen, 16, 16, 13, 13, "#ccffff30", "#ceffff89", 3);
    oval(pen, 12, 10, 3, 2, "#efffffaf");
  });
  function badge(x, y, text, fg, bg, size) {
    const stamp = texture(text + fg + bg, 192, 60, (pen) => {
      pen.font = "900 34px system-ui";
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      const w = Math.min(188, pen.measureText(text).width + 36);
      box(pen, 96 - w / 2, 3, w, 54, 23, bg, ink3, 3);
      pen.fillStyle = fg;
      pen.fillText(text, 96, 31, 161);
    });
    const k = size / 34;
    c.drawImage(stamp, x - 96 * k, y - 30 * k, 192 * k, 60 * k);
  }
  function ping(x, y, color, label, t) {
    const stamp = texture(label + color, 100, 110, (pen) => {
      pen.translate(50, 46);
      pen.scale(10, 10);
      pen.beginPath();
      pen.moveTo(-1.6, 2.6);
      pen.lineTo(0, 5.25);
      pen.lineTo(1.6, 2.6);
      pen.strokeStyle = ink3;
      pen.lineWidth = 0.85;
      pen.stroke();
      pen.fillStyle = color;
      pen.fill();
      oval(pen, 0, 0, 3.8, 3.8, color, ink3, 0.49);
      pen.textBaseline = "middle";
      pen.textAlign = "center";
      pen.font = "1000 5.2px system-ui";
      pen.fillStyle = ink3;
      pen.fillText(label, 0, 0.13);
    });
    c.drawImage(stamp, x - 5, y + Math.sin(t * 4) * 0.68 - 4.6, 10, 11);
  }
  function paint(s, time, dt, top, bottom) {
    if (s.players[s.me]?.x == null) return;
    const w = innerWidth, h = innerHeight;
    const dpr = clamp(devicePixelRatio, 1, 1.35) * quality;
    const ratio = Math.min(dpr, Math.sqrt(235e4 / (w * h)));
    const pw = Math.round(w * ratio), ph = Math.round(h * ratio);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const actors = s.players.filter((v) => v.x != null).map((p) => track.pose(p, s, dt, time));
    const self = actors.find((a) => a.own);
    const u = Math.max(w / 246, h / 210, Math.min(w / 82, Math.max(3.9, h / 99)));
    const left = self.x - w * 0.5 / u, topEdge = self.y - (h * 0.54 + top * 0.3 - bottom * 0.4) / u;
    cam = { u, left, topEdge };
    const W = w / u, H = h / u;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(sea, (left + margin) * scale, (topEdge + margin) * scale, W * scale, H * scale, 0, 0, pw, ph);
    c.setTransform(u * ratio, 0, 0, u * ratio, -left * u * ratio, -topEdge * u * ratio);
    for (let n = 0; n < (quality < 0.85 ? 18 : 34); n++) {
      const x = (n * 59.7 - left * 0.84) % W;
      const h2 = (time * (1 + n % 6) + n * 37 + topEdge * 0.75) % H;
      const bx = left + (x + W) % W + Math.sin(time + 3 * n) * 0.72, by = topEdge + H - (h2 + H) % H;
      if (bx >= 0 && bx <= WIDTH && by >= 0 && by <= HEIGHT && insideDeck(bx, by)) continue;
      const r = 0.42 + n % 4 * 0.11;
      c.drawImage(bubble, bx - r, by - r, r * 2, r * 2);
    }
    const k = s.role === "killer";
    const dot = time * 2 % 1;
    for (const a of hatches) {
      if (Math.abs(a.x - self.x) > W * 0.6 || Math.abs(a.y - self.y) > H * 0.7) continue;
      if (k) oval(c, a.x, a.y, 7.6, 5.6, null, "#ff334d", 0.5 + 0.2 * dot);
    }
    if (dest) {
      if (distance(dest, self) < 2 || time - dest.at > 9) dest = null;
      else {
        oval(c, dest.x, dest.y, 3.7 + 0.6 * dot, 1.98 + 0.3 * dot, "#bfffff59", "white", 0.48);
        oval(c, dest.x, dest.y, 1.1, 0.68, "#fff");
      }
    }
    for (const body of s.bodies) {
      const { x, y, i } = body;
      oval(c, x, y, 8.2, 3.45, "#8e2348aa", "#8b253c", 0.48);
      for (let n = 0; n < 6; n++)
        oval(c, x + Math.sin(i + n * 45) * 9, y + Math.cos(n * 16) * 3, 0.45 + n * 0.08, 0.42, "#92133e");
      c.drawImage(sprite(i, -1), x - 9.2, y - 14.2, 18.3, 16);
    }
    const visible = items.filter(
      (o) => o.x + o.w / 2 > left && o.x - o.w / 2 < left + W && o.y >= topEdge && o.y - o.h < topEdge + H
    );
    const entries = [...visible, ...actors.map((a) => ({ ...a, depth: a.y + (a.own ? 6 : 0) }))].sort(
      (a, b) => a.depth - b.depth
    );
    for (const it of entries) {
      const { x, y } = it;
      if (it.tex) {
        const hide = self.y < it.depth && self.y > y - it.h - 2 && Math.abs(self.x - x) < it.w * 0.52 + 3;
        if (hide) c.globalAlpha = 0.48;
        c.drawImage(it.tex, x - it.w * 0.5, y - it.h, it.w, it.h);
        c.globalAlpha = 1;
        continue;
      }
      const { p, own, b } = it;
      const target = s.victim === p.i || s.danger === p.i;
      oval(c, x, y, 5.45, 2.1, "#0e224571");
      if (own || target) oval(c, x, y, 6.25, 2.56, null, target ? "#ff203c" : "#fff", target ? 0.78 : 0.46);
      if (target) oval(c, x, y, 7.2 + dot, 3.2 + dot * 0.3, null, "#ed184877", 0.42);
      b.walk = (b.walk ?? 0) + (p.move ? dt * 14 : 0);
      const frame = p.move ? 2 + Math.floor(b.walk) % 8 : (time + p.i * 0.8) % 4 < 0.1 ? 1 : 0;
      const bob = Math.sin(time * 3 + p.i) * 0.23;
      c.save();
      c.translate(x, y + (p.dead ? -3 + Math.sin(time * 3) : 0));
      c.scale(p.face || 1, 1);
      if (p.dead || p.away) c.globalAlpha = 0.54;
      const vy = y - (b.prevY ?? y);
      if (!p.move) b.back = false;
      if (Math.abs(vy) > 0.02 || Math.abs(x - (b.prevX ?? x)) > 0.03)
        b.back = vy < -0.03 && Math.abs(vy) > Math.abs(x - b.prevX) * 1.6;
      b.prevX = x;
      b.prevY = y;
      c.drawImage(sprite(p.i, frame, b.back), -9.1, -15.85 + bob, 18.2, 17.4 - bob);
      if (p.dead) oval(c, 0, -18, 3, 0.75, null, "#ffff94", 0.48);
      c.restore();
    }
    for (const a of actors.sort((a2, b) => a2.own - b.own)) {
      const { x, y, own, p } = a;
      if (!own && Math.abs(self.y - y) < 5 && Math.abs(self.x - x) < 10) continue;
      const target = s.victim === p.i || s.danger === p.i;
      const dy = p.dead ? 25 : 17.3;
      badge(
        x,
        y - dy,
        p.away ? "Away" : own ? "You" : colors[p.i],
        target ? "#fff" : own ? ink3 : "#fff",
        target ? "#de1745" : own ? "#fff" : ink3,
        clamp(15 / u, 2.05, 3)
      );
    }
    if (s.scan) oval(c, self.x, self.y, 5 + dot * 65, 5 + dot * 65, null, "#3effe878", 0.6);
    if (s.leak) {
      const size = 1.2 + Math.sin(time * 5) * 0.6;
      c.strokeStyle = "#fe4767aa";
      c.lineWidth = size;
      c.strokeRect(left, topEdge, W, H);
    }
    if (s.dark && !(k || self.p.dead)) {
      const g = c.createRadialGradient(self.x, self.y, 9, self.x, self.y, 28);
      g.addColorStop(0, "#00031600");
      g.addColorStop(0.71, "#040a20bd");
      g.addColorStop(1, "#03081bfa");
      c.fillStyle = g;
      c.fillRect(left, topEdge, W, H);
    }
    for (const it of visible) {
      if (s.leak?.sites.includes(it.id)) {
        const x = it.x, y = it.y;
        for (let i = 0; i < 9; i++) {
          const f = (time * 1.6 + i * 0.347) % 1;
          const size = 0.6 + 1.4 * f;
          c.drawImage(bubble, x + Math.sin(i * 12) * f * 11 - size, y - f * 30, size * 2, size * 2);
        }
        ping(x + it.w * 0.34, y - it.h * 0.78, "#ff334d", "!", time);
        continue;
      }
      if (it.id > 6 || s.done.includes(it.id)) continue;
      if (!k && s.dark && distance(it, self) > 27) continue;
      ping(it.x + it.w * 0.34, it.y - it.h * 0.78, "#ffdb3a", "!", time);
    }
    for (const q of s.bodies) if (!s.hunt && !self.p.dead) ping(q.x - 5, q.y - 12, "#ff526a", "!", time);
    if (s.flash !== flash) {
      flash = s.flash;
      if (flash >= 0) hitAt = time;
    }
    if (flash >= 0) {
      const body = s.bodies.find((b) => b.i === flash);
      if (body) {
        const f = clamp((time - hitAt) / 0.49, 0, 1);
        c.save();
        c.translate(body.x, body.y - 6);
        c.globalAlpha = 1 - f;
        c.rotate(-0.8 + f * 0.46);
        c.scale(1 + f, 0.8 + f);
        c.fillStyle = "#ff2553";
        c.beginPath();
        c.moveTo(-14, -3);
        c.quadraticCurveTo(-3, 4, 16, -3);
        c.quadraticCurveTo(0, 11, -14, -3);
        c.fill();
        c.strokeStyle = "#fff";
        c.lineWidth = 0.79;
        c.stroke();
        c.restore();
      }
    }
  }
  return {
    ready,
    paint,
    receive: track.receive,
    configure: (q) => quality = q,
    intent(x, y, no) {
      dest = null;
      track.intent(x, y, no);
    },
    destination(point, id) {
      dest = { ...point, at: performance.now() / 1e3 };
      track.intent(0, 0, id, point);
    },
    point(x, y) {
      return cam ? { x: x / cam.u + cam.left, y: y / cam.u + cam.topEdge } : null;
    }
  };
}

// ../copy/src/rules.js
var tidy = (x) => Math.round(x * 100) / 100;
var index = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
var order = (n) => Array.from({ length: n }, (_, i) => i);
var running = (g) => g.phase === "play" || g.phase === "vote";
function conductor({ random = Math.random, stamp = () => Math.random().toString(36).slice(2) } = {}) {
  const options = { minutes: 4, tasks: 3, kill: 19, radio: "meetings" };
  let host, people = [], reserved = [], g, nonce = 0;
  const roll = (n) => Math.floor(random() * n);
  function shuffled(n) {
    const values = order(n);
    for (let i = n - 1; i > 0; i--) {
      const j = roll(i + 1);
      [values[i], values[j]] = [values[j], values[i]];
    }
    return values;
  }
  function position(p, spot) {
    Object.assign(p, spot, { face: 1, work: null, sealing: null, transition: (p.transition ?? 0) + 1 });
    halt(p);
  }
  function create(id, i) {
    const p = {
      id,
      i,
      alias: id.slice(-4).toUpperCase().replace(/[^A-Z0-9]/g, ""),
      done: [],
      ping: 0,
      scan: 0,
      sealing: null,
      ack: 0,
      dead: false,
      gone: false,
      called: false,
      announced: false
    };
    position(p, spawns[i]);
    return p;
  }
  function setup(live) {
    const ids = live ? people : reserved;
    g = {
      token: stamp(),
      members: ids.map(create),
      phase: live ? "play" : "lobby",
      killer: live ? roll(ids.length) : -1,
      hunt: live && hunt(ids.length),
      t: 0,
      reset: 0,
      ready: live ? 2.45 : 0,
      options,
      until: live ? options.minutes * 60 + 2.45 : 0,
      leak: null,
      breach: 18,
      bodies: [],
      target: (ids.length - 1) * (ids.length === 3 ? Math.min(options.tasks, 2) : options.tasks),
      score: 0,
      blade: live ? hunt(ids.length) ? 16 : 11 : 0,
      lights: 12,
      hatch: 0,
      blackout: 0,
      meeting: null,
      verdict: null,
      final: null,
      flash: null
    };
  }
  setup(false);
  const find = (id) => g.members.find((p) => p.id === id);
  const remaining = (t) => Math.max(0, Math.ceil(t - g.t));
  const alive = () => g.members.filter((q) => !q.dead && !q.gone);
  const livingCrew = () => alive().filter((p) => p.i !== g.killer);
  const actual = (p) => p && people.includes(p.id);
  const killer = (p) => p?.i === g.killer;
  const dark = () => g.blackout > g.t;
  const radius = (p) => !p ? 0 : dark() && !killer(p) && !p.dead ? 24 : 78;
  const seen = (p, q) => p === q || !!p && !!q && (!q.dead || p.dead) && !q.gone && within(p, q, radius(p));
  const stop = () => g.members.forEach((p) => {
    p.work = null;
    p.sealing = null;
    halt(p);
  });
  function end(crew, reason, cancelled = false) {
    stop();
    g.leak = null;
    g.final = { crew, reason, killer: g.killer, cancelled };
    g.phase = "result";
    g.meeting = null;
    g.blackout = 0;
    g.ready = 0;
    g.verdict = null;
  }
  function check() {
    if (!running(g)) return;
    if (g.members[g.killer]?.gone) return end(true, "The killer left the room.");
    if (!livingCrew().length || !g.hunt && livingCrew().length === 1)
      return end(false, g.hunt ? "No one survived the hunt." : "Only one crew member survived.");
    if (g.score >= g.target) return end(true, "The crew finished every task.");
  }
  function update(s) {
    host = s.host;
    people = s.players;
    reserved = s.reserved ?? people;
    if (g.phase === "lobby") {
      if (reserved.join(",") !== g.members.map((p) => p.id).join(",")) {
        const old = g.members;
        g.members = reserved.map((id, i) => {
          const p = old.find((q) => q.id === id) ?? create(id, i);
          p.i = i;
          return p;
        });
        g.reset++;
      }
    } else if (running(g)) {
      for (const p of g.members) {
        if (!actual(p)) {
          halt(p);
          p.sealing = null;
          p.work = null;
        }
        if (!reserved.includes(p.id) && !p.gone) {
          p.gone = true;
          p.dead = true;
          p.announced = true;
          if (!killer(p))
            g.target = Math.max(
              g.score,
              g.target - Math.max(
                0,
                (g.members.length === 3 ? Math.min(options.tasks, 2) : options.tasks) - p.done.length
              )
            );
        }
      }
      if (!g.members.some((p) => !p.gone)) setup(false);
      else check();
    }
  }
  function nearest(p, list, range) {
    if (!p || p.dead) return;
    let best, d = range;
    for (const q of list) {
      if (q === p || !within(p, q, d)) continue;
      best = q;
      d = distance(p, q);
    }
    return best;
  }
  const bodyAt = (p) => nearest(p, g.bodies, reportRange);
  const target = (p) => killer(p) ? nearest(p, livingCrew().filter(actual), killRange) : void 0;
  const tunnel = (p) => hatches.findIndex((h) => within(p, h, 10));
  function meeting(p, body) {
    if (g.hunt || p.dead) return;
    stop();
    g.blackout = 0;
    g.flash = null;
    g.leak = null;
    for (const q of g.members) q.announced = q.dead;
    g.meeting = {
      id: ++nonce,
      by: p.i,
      body: body?.i ?? -1,
      room: place(body ?? p),
      age: body ? Math.floor((g.t - body.at) / 5) * 5 : null,
      ballots: /* @__PURE__ */ new Map(),
      until: g.t + 42
    };
    g.phase = "vote";
    g.bodies = [];
  }
  function resolve() {
    const m = g.meeting;
    const votes = g.members.map(() => 0);
    let skips = 0;
    for (const [i, n] of m.ballots) {
      if (g.members[i].dead) continue;
      if (n === -1) skips++;
      else if (!g.members[n].dead) votes[n]++;
    }
    const max = Math.max(...votes), choices = order(votes.length).filter((i) => votes[i] === max);
    const out = max > skips && choices.length === 1 ? choices[0] : -1;
    if (out >= 0) {
      g.members[out].dead = true;
      g.members[out].announced = true;
    }
    g.verdict = { out, votes, skips };
    g.meeting = null;
    if (out === g.killer) {
      end(true, "You voted out the killer.");
      return;
    }
    g.phase = "play";
    g.reset++;
    g.until += 42 - (m.until - g.t) + 3;
    g.ready = g.t + 3;
    g.blade = g.ready + Math.min(options.kill, 10);
    g.breach = g.ready + 14;
    g.lights = g.ready + 8;
    g.members.forEach((p) => position(p, spawns[p.i]));
    check();
  }
  function work(p, i) {
    halt(p);
    const layouts = [
      shuffled(6),
      shuffled(9).slice(0, 4),
      shuffled(4),
      order(3).map(() => roll(3) + 1),
      shuffled(6),
      [],
      order(5).map(() => roll(4))
    ];
    p.work = { id: ++nonce, i, layout: layouts[i], hits: [], step: 0, bad: 0 };
  }
  function input(p, a, b) {
    const w = p.work;
    if (!w || a !== w.id || !Number.isInteger(b)) return;
    const { i, hits, layout, step: n } = w;
    let solved = false;
    if (i === 0 || i === 1) {
      if (!layout.includes(b)) {
        if (i === 1) w.bad++;
        return;
      }
      if (hits.includes(b)) return;
      hits.push(b);
      solved = hits.length === layout.length;
    } else if (i === 2) {
      const left = Math.floor(b / 4), right = b % 4;
      if (!index(b, 16) || hits.includes(left)) return;
      if (layout[right] !== left) {
        w.bad++;
        return;
      }
      hits.push(left);
      solved = hits.length === 4;
    } else if (i === 3) {
      if (!index(b, 3)) return;
      layout[b] = (layout[b] + 1) % 4;
      solved = layout.every((v) => !v);
    } else if (i === 4 || i === 6) {
      if (b !== (i === 4 ? layout.indexOf(n) : layout[n])) {
        w.bad++;
        return;
      }
      solved = n === layout.length - 1;
    } else if (i === 5) {
      if (b !== n % 2) {
        w.bad++;
        return;
      }
      solved = n === 7;
    }
    w.step++;
    if (solved) {
      if (g.phase === "play") {
        if (p.done.includes(i)) return;
        p.done.push(i);
        if (!killer(p)) g.score++;
      }
      p.finished = ++nonce;
      p.work = null;
      check();
    }
  }
  function command(id, msg) {
    if (!Array.isArray(msg) || msg[0] !== g.token || !people.includes(id)) return;
    const [, op, a, b, serial] = msg;
    if (op === "set" && host === id && g.phase === "lobby") {
      const choices = {
        minutes: [3, 4, 6],
        tasks: [2, 3, 4],
        kill: [12, 19, 26],
        radio: ["meetings", "live"]
      };
      if (typeof a === "string" && Object.hasOwn(choices, a) && choices[a].includes(b)) options[a] = b;
      return;
    }
    if (op === "begin" && host === id && !running(g) && people.length >= minPlayers && people.length <= 8) {
      setup(true);
      return;
    }
    if (op === "lobby" && host === id && g.phase === "result") {
      setup(false);
      return;
    }
    const p = find(id);
    if (!p || p.gone) return;
    if (g.phase === "vote") {
      const m = g.meeting;
      if (op === "ballot" && !p.dead && !m.ballots.has(p.i) && m.id === b && (a === -1 || index(a, g.members.length) && !g.members[a].dead)) {
        m.ballots.set(p.i, a);
        if (alive().every((q) => m.ballots.has(q.i))) resolve();
      }
      return;
    }
    if (g.phase === "result" || g.t < g.ready) return;
    if (op === "seal" && g.leak && !p.dead && !killer(p) && !p.work) {
      const site = nearStation(p);
      if (g.leak.sites.includes(site) && !p.sealing) {
        halt(p);
        p.sealing = { site, until: g.t + 2.2 };
      }
      return;
    }
    if (op === "exit") {
      p.sealing = null;
      p.work = null;
      return;
    }
    if (op === "key") {
      input(p, a, b);
      return;
    }
    if (p.work) return;
    if (op === "walk" || op === "go") {
      if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isSafeInteger(serial) || serial <= 0) return;
      p.sealing = null;
      if (op === "go") {
        if (a < -200 || b < -200 || a > 620 || b > 510) return;
        pathTo(p, a, b);
      } else {
        if (Math.abs(a) > 1 || Math.abs(b) > 1) return;
        steer(p, a, b, g.t);
      }
      p.ack = serial;
      return;
    }
    if (op === "task" && !p.sealing) {
      const i = nearStation(p);
      if (index(i, 7) && !p.done.includes(i)) work(p, i);
      return;
    }
    if (g.phase !== "play" || p.dead) return;
    if (op === "report") {
      const body = bodyAt(p);
      if (body) meeting(p, body);
    }
    if (op === "call" && !g.leak && !p.called && !g.hunt && nearStation(p) === 7 && g.t > 8) {
      p.called = true;
      meeting(p);
    }
    if (op === "sonar" && !killer(p) && g.t >= p.ping && !dark()) {
      p.scan = g.t + 6;
      p.ping = g.t + 30;
    }
    if (!killer(p)) return;
    if (op === "breach" && !g.leak && g.t >= g.breach && !dark()) {
      g.leak = { until: g.t + 42, sites: g.hunt ? [3] : [2, 3] };
      g.breach = g.t + 75;
      g.lights = Math.max(g.lights, g.t + 15);
    }
    if (op === "kill" && g.t >= g.blade) {
      const q = target(p);
      if (!q || a !== q.i) return;
      const body = { at: g.t, x: tidy(q.x), y: tidy(q.y), i: q.i };
      g.bodies.push(body);
      g.flash = { ...body, until: g.t + 0.57 };
      q.dead = true;
      q.sealing = null;
      q.work = null;
      halt(q);
      g.blade = g.t + (g.hunt ? Math.min(options.kill, 12) : options.kill);
      check();
    }
    if (op === "dark" && !g.leak && g.t >= g.lights) {
      g.blackout = g.t + 7;
      g.lights = g.t + 32;
    }
    if (op === "hatch" && g.t >= g.hatch) {
      const i = tunnel(p);
      if (i < 0 || !index(a, hatches.length) || i === a) return;
      position(p, hatches[a]);
      g.hatch = g.t + 9;
    }
  }
  function tick(dt) {
    g.t += dt;
    if (g.phase === "vote") {
      if (g.t >= g.meeting.until) resolve();
      return;
    }
    if (g.phase === "result") return;
    if (g.t >= g.ready) g.verdict = null;
    if (g.phase === "play" && g.t >= g.until) {
      end(false, "The crew ran out of time.");
      return;
    }
    if (g.leak) {
      for (const p of g.members) {
        if (!p.sealing || !actual(p) || p.dead || g.t < p.sealing.until) continue;
        if (p.sealing.until <= g.leak.until && nearStation(p) === p.sealing.site)
          g.leak.sites = g.leak.sites.filter((i) => i !== p.sealing.site);
        p.sealing = null;
      }
      if (!g.leak.sites.length) {
        for (const p of g.members) p.sealing = null;
        g.leak = null;
      } else if (g.leak.until <= g.t) return end(false, "The pressure breach flooded the lab.");
    }
    for (const p of g.members)
      if (actual(p) && !p.work && (p.dir || p.vertical || p.path.length)) step(p, dt, g.t);
  }
  function snapshot(id) {
    const p = find(id), m = g.meeting, inPlay = g.phase === "play", k = killer(p), active = inPlay && p && !p.dead;
    const vote = m ? {
      id: m.id,
      by: m.by,
      room: m.room,
      age: m.age,
      body: m.body,
      left: remaining(m.until),
      cast: [...m.ballots.keys()],
      mine: m.ballots.get(p?.i) ?? null
    } : null;
    const members = g.members.map((q) => {
      const pub = {
        i: q.i,
        alias: q.alias,
        away: !actual(q),
        gone: q.gone,
        dead: q === p || g.final || q.announced ? q.dead : false
      };
      if (!inPlay && g.phase !== "lobby" || !seen(p, q)) return pub;
      return {
        ...pub,
        x: tidy(q.x),
        y: tidy(q.y),
        move: !!(tidy(q.vx) || tidy(q.vy)),
        face: q.face,
        transition: q.transition,
        vx: tidy(q.vx),
        vy: tidy(q.vy),
        ...q === p ? { busy: !!q.work } : {}
      };
    });
    let scan = null;
    if (active && !k && !dark() && p.scan > g.t) {
      scan = rooms.map(() => 0);
      for (const other of g.members) {
        const i = area(other);
        if (other !== p && actual(other) && !other.dead && i >= 0) scan[i]++;
      }
    }
    const flash = g.flash?.until > g.t && p && within(p, g.flash, radius(p)) ? g.flash.i : -1;
    return {
      token: g.token,
      phase: g.phase,
      me: p?.i ?? -1,
      host: host === id,
      count: people.length,
      reset: g.reset,
      ack: p?.ack ?? 0,
      time: members.some((q) => q.move) ? Math.round(g.t * 1e3) : 0,
      players: members,
      hunt: g.hunt,
      options: g.options,
      scan,
      ping: active && !k ? remaining(p.ping) : 0,
      sealing: p?.sealing ? remaining(p.sealing.until) : 0,
      leak: g.leak ? { left: remaining(g.leak.until), sites: g.leak.sites } : null,
      role: p && g.phase !== "lobby" ? k ? "killer" : "crew" : null,
      intro: remaining(g.ready),
      left: inPlay ? remaining(g.until) : 0,
      score: g.score,
      target: g.target,
      done: p?.done ?? [],
      work: p?.work ?? null,
      finished: p?.finished ?? 0,
      flash,
      bodies: inPlay && p ? g.bodies.filter((b) => within(p, b, radius(p))).map(({ x, y, i }) => ({ x, y, i })) : [],
      report: active && !g.hunt ? bodyAt(p)?.i ?? -1 : -1,
      call: !!(active && !g.leak && !g.hunt && !p.called && g.t > 8 && nearStation(p) === 7),
      dark: remaining(g.blackout),
      vote,
      verdict: g.verdict,
      final: g.final,
      ...active && k ? {
        victim: target(p)?.i ?? -1,
        kill: remaining(g.blade),
        breach: remaining(g.breach),
        lights: remaining(g.lights),
        hatch: remaining(g.hatch),
        vent: tunnel(p),
        trail: g.hunt && g.t % 9 < 3 && g.t > 15 ? place(livingCrew()[0] ?? p) : null
      } : {},
      ...active && !k && g.hunt ? { danger: seen(p, g.members[g.killer]) ? g.killer : -1 } : {}
    };
  }
  return {
    // This data belongs exclusively to a trusted worker. A player's view
    // remains filtered through snapshot(id), including after a replacement.
    checkpoint() {
      const meeting2 = g.meeting ? { ...g.meeting, ballots: [...g.meeting.ballots] } : null;
      return { format: 1, game: { ...g, meeting: meeting2 }, nonce };
    },
    restore(saved) {
      if (saved?.format !== 1 || !Number.isSafeInteger(saved.nonce) || !Array.isArray(saved.game?.members) || saved.game.members.length > spawns.length || !["lobby", "play", "vote", "result"].includes(saved.game.phase) || saved.game.phase === "vote" && !Array.isArray(saved.game.meeting?.ballots))
        throw Error("Unsupported Undertow checkpoint");
      nonce = saved.nonce;
      g = structuredClone(saved.game);
      if (g.meeting) g.meeting.ballots = new Map(g.meeting.ballots);
      Object.assign(options, g.options);
      g.options = options;
      people = [];
      reserved = [];
      host = void 0;
    },
    update,
    command,
    snapshot,
    tick,
    get state() {
      return g;
    }
  };
}
export {
  closestTask,
  conductor,
  cover,
  layout_exports as layout,
  miniMap,
  scene,
  sprite
};
