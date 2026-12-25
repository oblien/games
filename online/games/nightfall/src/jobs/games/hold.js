// Jobs with something to hold or to turn: fill, steam, radio. And the scanner, where you only stand still. Owner: jobs.
import { FACTS } from '../logic.js';
import { COLORS } from '../../data/looks.js';
import { C, INK, TAU, at, shape, patch, stroke, round, oval, ball, block, bolt, eyes, thing, axo, whale, duck, fish, symbol, crabby, dark, light, mix } from '../art.js';
import { metal, monitor, shine, pipe, fill as paint, down } from '../sets.js';
import { clamp, lerp, back, far } from '../kit.js';

// ---- Fill 'er Up -------------------------------------------------------------------------------------------------------

export function fill(k) {
  const d = k.d, rows = [], level = d.cells.map(() => 0), cap = d.cells.map(() => k.spring(0, 260, 12)), pump = k.spring(0, 320, 18), hum = k.loop('jobPump');
  let on = false, burst = 0, leak = 0, mood = 0;
  const n = () => rows.length, tube = (i) => ({ x: k.X((i + 0.5) / 3), y: k.y + 15, w: 21, h: k.h - 45 }), button = () => ({ x: k.cx, y: k.Y(1) - 12.5 });
  function letGo() {
    if (!on) return;
    on = false;
    pump.to = 0;
    const i = n(), c = d.cells[i], v = level[i];
    if (!c || v < c.lo) return;
    const t = tube(i);
    rows.push([Math.round(clamp(v, c.lo, c.hi) * 1000), k.ms]);
    cap[i].to = 1;
    k.sound('jobPlug');
    k.good(t.x, t.y + t.h * (1 - v), { color: [C.lime, C.yellow, '#fff'], n: 12 });
    if (rows.length >= k.steps) k.win({ a: rows });
  }
  return {
    back(g) {
      metal(g, k, '#2a5f8f', { seams: 3 });
      for (let i = 0; i < 3; i++) {
        const t = tube(i);
        pipe(g, C.steel, 5, [[t.x, t.y + t.h + 2], [t.x, k.Y(1) - 14], [k.cx, k.Y(1) - 14]], []);
        shape(g, '#0b2444', (p) => round(p, t.x - t.w / 2, t.y, t.w, t.h, 6), 1.7);
        block(g, t.x - t.w / 2 - 2, t.y + t.h - 3, t.w + 4, 6.4, 2, C.yellow, { lip: 1.6 });
      }
    },
    down() {
      if (burst > 0 || k.over) return;
      (on = true), (pump.to = 1);
      k.sound('jobClack');
    },
    up: letGo,
    tick(dt) {
      burst = Math.max(0, burst - dt);
      mood = Math.max(0, mood - dt);
      const i = n(), c = d.cells[i];
      hum.set?.({ volume: on && !k.over ? 0.8 : 0, rate: 0.75 + (level[i] ?? 0) * 0.8 });
      if (!c || k.over) return;
      if (on) {
        level[i] += c.v * dt;
        if ((leak += dt) > 0.05) (leak = 0), k.burst(tube(i).x, tube(i).y + tube(i).h * (1 - Math.min(1, level[i])), { n: 1, kind: 'bubble', color: '#e6ffd0', speed: 9, up: 8, gravity: -30, size: 2, life: 0.4, spread: 6 });
        if (level[i] <= c.hi) return;
        // Too much! It sneezes everything out again.
        const t = tube(i);
        (on = false), (pump.to = 0), (level[i] = 0), (burst = 0.7), (mood = 0.8);
        k.burst(t.x, t.y, { n: 18, kind: 'drop', color: ['#8be04e', '#d6ff9a'], speed: 48, up: 60, gravity: 190, size: 3.4, life: 0.9, spread: 6 });
        k.oops(t.x, t.y + 9, { text: 'Achoo!', cost: 0.7, sound: 'jobSneeze', stars: 0 });
      } else level[i] = Math.max(0, level[i] - dt * 0.16);
    },
    draw(g) {
      const now = n();
      for (const [i, c] of d.cells.entries()) {
        const t = tube(i), v = clamp(level[i]), y = t.y + t.h * (1 - v), active = i === now && !k.over, x0 = t.x - t.w / 2, shakeX = active && on ? Math.sin(k.t * 50) * 0.35 : 0;
        // The band to stop in
        const y1 = t.y + t.h * (1 - c.hi), y2 = t.y + t.h * (1 - c.lo), inside = v >= c.lo && v <= c.hi;
        patch(g, inside || i < now ? '#7dff6a' : active ? `rgba(110,240,100,${0.62 + 0.25 * Math.sin(k.t * 7)})` : 'rgba(110,240,100,.32)', (p) => p.rect(x0 + 1.2, y1, t.w - 2.4, y2 - y1));
        if (v > 0.004) {
          const w = Math.sin(k.t * 7 + i) * (on && active ? 1.3 : 0.6);
          patch(g, i < now ? '#ffd23a' : '#ffb52e', (p) => (p.moveTo(x0 + 1.4, Math.min(t.y + t.h - 1, y + w)), p.quadraticCurveTo(t.x, y - w * 1.6, x0 + t.w - 1.4, Math.min(t.y + t.h - 1, y - w)), p.lineTo(x0 + t.w - 1.4, t.y + t.h - 3), p.lineTo(x0 + 1.4, t.y + t.h - 3), p.closePath()));
          patch(g, 'rgba(255,255,255,.5)', (p) => p.rect(x0 + 1.4, y - 0.4, t.w - 2.8, 1.3));
        }
        for (const q of [y1, y2]) g.setLineDash([2.4, 1.8]), stroke(g, '#fff', 1, (p) => (p.moveTo(x0 + 1.6, q), p.lineTo(x0 + t.w - 1.6, q))), g.setLineDash([]);
        stroke(g, INK, 1.7, (p) => round(p, x0, t.y, t.w, t.h, 6));
        stroke(g, 'rgba(255,255,255,.55)', 1.7, (p) => (p.moveTo(x0 + 4, t.y + 6), p.lineTo(x0 + 4, t.y + t.h - 12)));
        const up = 1 - clamp(cap[i].v, 0, 1.2);
        at(g, t.x + shakeX, t.y - 1 - up * (active && level[i] === 0 && burst > 0 ? 13 : 3.4), 1, up * (burst > 0 && active ? 0.5 : 0), (q) => {
          block(q, -9.4, -7.6, 18.8, 8.8, 3, i < now ? C.lime : active ? C.coral : '#7d93b8', { line: 1.4, lip: 1.8 });
          eyes(q, 0, -4, 1.4, 3.4, { mood: i < now ? 'happy' : active && mood > 0 ? 'ouch' : active && on ? 'focus' : 'calm', look: [0, 0.8] });
        });
        if (active) for (const s of [-1, 1]) at(g, t.x + s * (t.w / 2 + 4.6 + Math.sin(k.t * 8)), (y1 + y2) / 2, 1, 0, (q) => shape(q, C.yellow, (p) => (p.moveTo(-s * 2.6, 0), p.lineTo(s * 2.4, -3.4), p.lineTo(s * 2.4, 3.4), p.closePath()), 1.1));
      }
      const b = button();
      block(g, b.x - 16, b.y - 1, 32, 11.6, 4, '#4a5f8a', { line: 1.6, shine: 0.2 });
      at(g, b.x, b.y - 4.4 + clamp(pump.v, -0.1, 1.1) * 4.6, 1, 0, (q) => (shape(q, dark(C.red, 0.3), (p) => oval(p, 0, 2.4, 13.6, 8), 1.6), shape(q, on ? '#ff8a7a' : C.red, (p) => oval(p, 0, -0.4, 13.6, 7.8), 1), patch(q, 'rgba(255,255,255,.5)', (p) => oval(p, -4.6, -3.2, 4.4, 1.6, -0.2))));
      if (!on && !k.over && burst <= 0) stroke(g, `rgba(255,255,255,${0.4 + 0.4 * Math.sin(k.t * 7)})`, 1.5, (p) => oval(p, b.x, b.y - 3, 17.4, 11.4));
    },
    hint() {
      const i = n(), c = d.cells[i], b = button();
      return c ? { k: 'hold', x: b.x, y: b.y - 3, on: burst <= 0 && level[i] < (c.lo + c.hi) / 2 } : null;
    },
  };
}

// ---- Vent the Steam ----------------------------------------------------------------------------------------------------

export function steam(k) {
  const d = k.d, rows = [], blow = k.loop('jobSteam', { volume: 0.25 }), slide = k.spring(0, 120, 16), needle = k.spring(0, 120, 11), jolt = k.spring(0, 320, 12);
  let turns = 0, angle = 0, last = null, still = 0, puff = 0, notch = 0, over = 0;
  const n = () => rows.length, wheel = () => { const r = Math.min(25, (k.h - 33) / 2 - 2, k.w * 0.29); return { x: k.cx, y: k.Y(1) - r - 6, r }; }, gauge = () => ({ x: k.cx, y: k.y + 25, r: 19 });
  /** Turns to the angle of the needle: 0 = far left. */
  const dial = (v, w) => Math.PI * (1.04 + 0.92 * clamp(v / (w.to * 1.42), -0.04, 1.04));
  function lock() {
    const g = gauge();
    rows.push([Math.round(turns * 100), Math.max(k.ms, rows.length ? rows.at(-1)[1] + 301 : 0)]);
    k.sound('jobClunk');
    k.good(g.x, g.y - 4, { color: [C.lime, '#fff', C.yellow], n: 12 });
    k.burst(k.X(0.12), k.Y(0.5), { n: 7, kind: 'puff', color: ['#fff', '#dff4ff'], speed: 30, gravity: -50, size: 5, life: 0.8 });
    k.burst(k.X(0.88), k.Y(0.5), { n: 7, kind: 'puff', color: ['#fff', '#dff4ff'], speed: 30, gravity: -50, size: 5, life: 0.8 });
    if (rows.length >= k.steps) return k.win({ a: rows });
    (turns = 0), (still = 0), (last = null), (notch = 0), (over = 0);
    slide.set(1), (slide.to = 0);
  }
  return {
    back(g) {
      metal(g, k, '#7a3f5e', { seams: 2 });
      for (const u of [0.09, 0.91]) pipe(g, C.coral, 7, [[k.X(u), k.y - 4], [k.X(u), k.Y(1.05)]], [[k.X(u), k.Y(0.3), true], [k.X(u), k.Y(0.75), true]]);
      const q = gauge();
      shape(g, '#c98516', (p) => (p.arc(q.x, q.y, q.r + 4, Math.PI, 0), p.lineTo(q.x + q.r + 4, q.y + 6), p.lineTo(q.x - q.r - 4, q.y + 6), p.closePath()), 1.8);
      patch(g, C.yellow, (p) => (p.arc(q.x, q.y, q.r + 3.2, Math.PI, 0), p.lineTo(q.x + q.r + 3.2, q.y + 4.4), p.lineTo(q.x - q.r - 3.2, q.y + 4.4), p.closePath()));
      shape(g, '#fff8e6', (p) => (p.arc(q.x, q.y, q.r, Math.PI, 0), p.lineTo(q.x + q.r, q.y + 3), p.lineTo(q.x - q.r, q.y + 3), p.closePath()), 1.2);
    },
    down(p) {
      const w = wheel();
      if (far(p.x, p.y, w.x, w.y) > w.r + 11) return;
      last = Math.atan2(p.y - w.y, p.x - w.x);
      k.sound('jobGrab');
    },
    move(p) {
      const w = wheel(), c = d.wheels[n()];
      if (last === null || !c) return;
      const a = Math.atan2(p.y - w.y, p.x - w.x);
      if (far(p.x, p.y, w.x, w.y) < 3.5) return void (last = a);
      const step = Math.atan2(Math.sin(a - last), Math.cos(a - last));
      last = a;
      angle += step;
      turns = Math.max(-0.05, turns + (step * c.dir) / TAU);
      if (Math.floor(turns * 8) !== notch) (notch = Math.floor(turns * 8)), k.sound('jobRatchet', { detune: turns * 500, volume: 0.6 });
    },
    up() {
      last = null;
    },
    tick(dt) {
      const c = d.wheels[n()];
      if (!c || k.over) return void blow.set?.({ volume: 0 });
      needle.to = turns;
      const inside = Math.abs(turns - c.to) <= c.tol, past = turns > c.to + c.tol;
      blow.set?.({ volume: 0.18 + Math.min(1, turns / c.to) * 0.4, rate: 0.8 + turns * 0.25 });
      if ((puff += dt) > 0.11) (puff = 0), k.burst(k.X(k.random() < 0.5 ? 0.09 : 0.91), k.Y(0.3 + k.random() * 0.45), { n: 1, kind: 'puff', color: ['#fff', '#dff4ff'], speed: 15 + turns * 20, gravity: -45, size: 2.4 + Math.min(2.4, turns * 2.4), life: 0.7 });
      still = inside && slide.v < 0.2 ? still + dt : 0;
      // Hands off in the green: locked at once. Holding still does it, too.
      if (inside && slide.v < 0.2 && (last === null || still > 0.3) && (!rows.length || k.ms - rows.at(-1)[1] > 305)) return lock();
      over = past ? over + dt : 0;
      if (turns < c.to * 1.36) return;
      // Too far: the wheel whips back.
      (last = null), (turns = 0.12), (notch = 0);
      jolt.kick(12);
      k.burst(gauge().x, gauge().y, { n: 10, kind: 'puff', color: ['#fff', '#ffd9d0'], speed: 44, gravity: -20, size: 5, life: 0.8 });
      k.oops(gauge().x, gauge().y - 2, { text: 'PFFFT!', cost: 0.7, sound: 'jobHissBig', stars: 0 });
    },
    draw(g) {
      const i = Math.min(n(), 2), c = d.wheels[i], q = gauge(), w = wheel(), arc = (a, b, color, r = q.r - 4, lw = 6) => { stroke(g, color, lw, (p) => p.arc(q.x, q.y, r, a, b)); };
      g.save();
      g.lineCap = 'butt';
      arc(Math.PI * 1.04, Math.PI * 1.96, '#ff8a7a');
      arc(dial(c.to - c.tol, c), dial(c.to + c.tol, c), '#4fdc6a', q.r - 4, 7.4);
      g.restore();
      for (let m = 0; m <= 10; m++) { const a = Math.PI * (1.04 + 0.092 * m); stroke(g, INK, m % 5 ? 0.7 : 1.3, (p) => (p.moveTo(q.x + Math.cos(a) * (q.r - 1), q.y + Math.sin(a) * (q.r - 1)), p.lineTo(q.x + Math.cos(a) * (q.r - (m % 5 ? 2.6 : 4)), q.y + Math.sin(a) * (q.r - (m % 5 ? 2.6 : 4))))); }
      const a = dial(k.over ? c.to : needle.v, c) + (Math.sin(k.t * 40) * 0.012 + jolt.v * 0.06), inside = Math.abs(turns - c.to) <= c.tol;
      stroke(g, INK, 4, (p) => (p.moveTo(q.x, q.y), p.lineTo(q.x + Math.cos(a) * (q.r - 4.6), q.y + Math.sin(a) * (q.r - 4.6)))), stroke(g, C.red, 1.9, (p) => (p.moveTo(q.x, q.y), p.lineTo(q.x + Math.cos(a) * (q.r - 4.8), q.y + Math.sin(a) * (q.r - 4.8))));
      ball(g, q.x, q.y, 3.4, inside || k.over ? C.lime : C.yellow, { line: 1.2 });
      // The wheel. The next one rolls in from the side.
      const color = ['#ff5d5d', '#4fc3ff', '#ffcf2e'][c.color % 3], x = w.x + slide.v * k.w, r = w.r;
      at(g, x, w.y + 1.6, 1, 0, (h) => patch(h, 'rgba(7,23,51,.32)', (p) => oval(p, 0, 3, r + 2, r + 1)));
      block(g, x - 5, w.y - 5, 10, 10, 3, '#5b6b8c', { line: 1.2 });
      at(g, x, w.y, [1 + jolt.v * 0.04, 1 - jolt.v * 0.04], angle + slide.v * 7, (h) => {
        for (let s = 0; s < 4; s++) at(h, 0, 0, 1, (s / 4) * TAU, (m) => (stroke(m, INK, 7.6, (p) => (p.moveTo(0, 0), p.lineTo(r - 4, 0))), stroke(m, color, 4.6, (p) => (p.moveTo(0, 0), p.lineTo(r - 4, 0)))));
        stroke(h, INK, 9.6, (p) => oval(p, 0, 0, r - 4)), stroke(h, color, 6.4, (p) => oval(p, 0, 0, r - 4)), stroke(h, light(color, 0.5), 1.4, (p) => p.arc(0, 0, r - 2.6, -2.6, -0.9));
        for (let s = 0; s < 8; s++) ball(h, Math.cos((s / 8) * TAU) * (r - 4), Math.sin((s / 8) * TAU) * (r - 4), 3.3, light(color, 0.2), { line: 1.1, shine: 0 });
        ball(h, 0, 0, 6.4, C.steel, { line: 1.5 });
      });
      if (!k.over && slide.v < 0.3) {
        // Which way round: a fat arrow that runs around the wheel.
        const t = k.t * 2.2 * c.dir, back_ = turns > c.to + c.tol, dir = back_ ? -c.dir : c.dir, from = (back_ ? -k.t * 2.2 * c.dir : t), col = back_ ? '#ff9d8a' : '#fff';
        const e = from + dir * 1.25, R = r + 5.4;
        stroke(g, INK, 5.6, (p) => p.arc(w.x, w.y, R, Math.min(from, e), Math.max(from, e))), stroke(g, col, 2.8, (p) => p.arc(w.x, w.y, R, Math.min(from, e), Math.max(from, e)));
        at(g, w.x + Math.cos(e) * R, w.y + Math.sin(e) * R, 1, e + (dir > 0 ? Math.PI / 2 : -Math.PI / 2), (h) => shape(h, col, (p) => (p.moveTo(-1, -5), p.lineTo(6.4, 0), p.lineTo(-1, 5), p.closePath()), 1.4));
      }
    },
    hint() {
      const c = d.wheels[n()], w = wheel();
      if (!c) return null;
      if (slide.v > 0.2) return { k: 'spin', x: w.x, y: w.y, r: w.r - 4, dir: c.dir, on: false };
      return { k: 'spin', x: w.x, y: w.y, r: w.r - 4, dir: c.dir, on: turns < c.to, speed: 6 };
    },
  };
}

// ---- Tune the Radio ----------------------------------------------------------------------------------------------------

const HOSTS = [(g, t) => duck(g), (g, t) => at(g, -1, 1, 0.58, 0, (q) => whale(q, { t, wave: 1 })), (g, t) => crabby(g, 0, { t }), (g, t) => fish(g, 1, { t })];
export function radio(k) {
  const d = k.d, rows = [], noise = k.loop('jobNoise'), tone = k.loop('jobTone'), lamp = k.spring(0, 240, 10);
  let v = 0.5, last = null, good = 0, shown = -9, tick = 0;
  const screen = () => ({ x: k.x + 6, y: k.y + 5.4, w: k.w - 12, h: (k.h - 12) * 0.42 }), knob = () => { const s = screen(), top = s.y + s.h + 17; return { x: k.cx, y: top + (k.Y(1) - top) / 2 + 0.5, r: Math.min(17.5, (k.Y(1) - top) / 2 - 1.6) }; };
  const goal = () => d.to[rows.length];
  function turn(by) {
    v = clamp(v + by);
    if (Math.floor(v * 32) !== tick) (tick = Math.floor(v * 32)), k.sound('jobTick', { volume: 0.5, detune: v * 700 });
  }
  return {
    back(g) {
      metal(g, k, '#8a5a3a', { seams: 1 });
      for (let i = 0; i < 9; i++) patch(g, 'rgba(60,25,10,.16)', (p) => p.rect(k.x, k.y + 4 + i * (k.h / 9), k.w, 1.1));
      const s = screen(), n = knob();
      monitor(g, s.x, s.y, s.w, s.h);
      shape(g, '#fff3cf', (p) => round(p, k.x + 6, s.y + s.h + 6, k.w - 12, 8.6, 3), 1.3);
      for (let i = 0; i <= 20; i++) stroke(g, '#7a4a2a', i % 5 ? 0.6 : 1.1, (p) => (p.moveTo(k.x + 10 + ((k.w - 20) * i) / 20, s.y + s.h + 7.4), p.lineTo(k.x + 10 + ((k.w - 20) * i) / 20, s.y + s.h + (i % 5 ? 9.6 : 11))));
      for (const u of [0.13, 0.87]) for (let i = 0; i < 4; i++) patch(g, '#2a160c', (p) => round(p, k.X(u) - 7, n.y - 9 + i * 5, 14, 2.6, 1.3));
      shape(g, '#5b3826', (p) => oval(p, n.x, n.y + 1, n.r + 3.2), 1.5);
    },
    down(p) {
      const n = knob(), s = screen();
      if (p.y < s.y + s.h + 4) return;
      last = far(p.x, p.y, n.x, n.y) < n.r + 9 ? { a: Math.atan2(p.y - n.y, p.x - n.x) } : { x: p.x };
      k.sound('jobGrab', { volume: 0.6 });
    },
    move(p) {
      if (!last || k.over) return;
      const n = knob();
      if (last.a === undefined) return turn((p.x - last.x) / (k.w - 20)), void (last.x = p.x);
      const a = Math.atan2(p.y - n.y, p.x - n.x);
      if (far(p.x, p.y, n.x, n.y) > 3) turn(Math.atan2(Math.sin(a - last.a), Math.cos(a - last.a)) / 4.7);
      last.a = a;
    },
    up() {
      last = null;
    },
    tick(dt) {
      const to = goal();
      if (to === undefined || k.over) return noise.set?.({ volume: 0 }), void tone.set?.({ volume: 0 });
      const off = Math.abs(v - to), near = clamp(1 - off / 0.3);
      noise.set?.({ volume: 0.5 * (1 - near * 0.9) });
      tone.set?.({ volume: 0.1 + near * 0.5, rate: 0.7 + v * 0.7 });
      good = off <= 0.043 ? good + dt : 0;
      if (good < 0.34 || (rows.length && k.ms - rows.at(-1)[1] < 310)) return;
      good = 0;
      shown = k.t;
      rows.push([Math.round(v * 1000) / 1000, k.ms]);
      lamp.kick(9);
      const s = screen();
      k.sound('jobStation' + (d.tune[rows.length - 1] % 4));
      k.good(s.x + s.w / 2, s.y + s.h / 2, { color: [C.aqua, C.yellow, '#fff'], n: 12 });
      if (rows.length >= k.steps) k.win({ a: rows });
    },
    draw(g) {
      const s = screen(), n = knob(), to = goal() ?? d.to.at(-1), mid = s.y + s.h / 2, off = Math.abs(v - to), hit = off <= 0.043, wave = (f, amp, w) => (p) => { for (let u = 0; u <= 1.001; u += 0.02) { const y = mid + Math.sin(u * (7 + f * 34) + k.t * 3.4) * amp * (0.35 + 0.65 * Math.sin(u * Math.PI)) + (w ? (k.random() - 0.5) * w : 0); p.lineTo(s.x + 1.6 + (s.w - 3.2) * u, y); } };
      const sinceShow = k.t - shown;
      g.save();
      g.beginPath(), round(g, s.x, s.y, s.w, s.h, 3.4), g.clip();
      if (sinceShow < 0.75 && rows.length) {
        patch(g, C.aqua, (p) => p.rect(s.x, s.y, s.w, s.h));
        for (let i = 0; i < 12; i++) at(g, s.x + s.w / 2, mid, 1, (i / 12) * TAU + k.t, (q) => patch(q, i % 2 ? 'rgba(255,255,255,.4)' : 'rgba(255,218,58,.5)', (p) => (p.moveTo(0, 0), p.lineTo(-14, -90), p.lineTo(14, -90), p.closePath())));
        at(g, s.x + s.w / 2, mid + 1, back(sinceShow * 5) * Math.min(1.7, s.h / 21), Math.sin(k.t * 16) * 0.12, (q) => HOSTS[d.tune[rows.length - 1] % 4](q, k.t));
      } else {
        stroke(g, 'rgba(7,23,51,.7)', 8, wave(to, s.h * 0.34, 0));
        stroke(g, C.aqua, 5.6, wave(to, s.h * 0.34, 0));
        stroke(g, INK, 4.4, wave(v, s.h * 0.34, off * 9));
        stroke(g, hit ? '#c8ff6a' : C.yellow, 2.4, wave(v, s.h * 0.34, off * 9));
        if (hit) patch(g, 'rgba(140,255,120,.16)', (p) => p.rect(s.x, s.y, s.w, s.h));
        for (let i = 0; i < off * 34; i++) patch(g, 'rgba(255,255,255,.35)', (p) => p.rect(s.x + k.random() * s.w, s.y + k.random() * s.h, 5 * k.random() + 1, 0.8));
        shine(g, s.x, s.y, s.w, s.h);
      }
      g.restore();
      const dx = k.x + 10 + (k.w - 20) * v;
      shape(g, C.red, (p) => (p.moveTo(dx - 3, s.y + s.h + 4.6), p.lineTo(dx + 3, s.y + s.h + 4.6), p.lineTo(dx + 1, s.y + s.h + 12.6), p.lineTo(dx - 1, s.y + s.h + 12.6), p.closePath()), 1);
      at(g, n.x, n.y, [1 + lamp.v * 0.1, 1 - lamp.v * 0.1], (v - 0.5) * 4.7, (q) => {
        shape(q, '#1d2c4d', (p) => { for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, r = i % 2 ? n.r : n.r - 1.7; p.lineTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); }, 1.6);
        ball(q, 0, 0, n.r - 4.2, C.yellow, { line: 1.3 });
        shape(q, C.red, (p) => round(p, -1.9, -n.r + 1.6, 3.8, 8.4, 1.8), 1);
      });
      eyes(g, n.x, n.y + 0.6, 1.7, 4, { mood: hit || k.over ? 'happy' : 'calm', look: [clamp((to - v) * 6, -1, 1), 0] });
      if (!last && !k.over) for (const m of [-1, 1]) { const from = m > 0 ? -0.75 : Math.PI + 0.75, e = from + m * 0.85; stroke(g, 'rgba(255,255,255,.8)', 1.9, (p) => p.arc(n.x, n.y, n.r + 6, Math.min(from, e), Math.max(from, e))); at(g, n.x + Math.cos(e) * (n.r + 6), n.y + Math.sin(e) * (n.r + 6), 1, e + (m * Math.PI) / 2, (q) => patch(q, '#fff', (p) => (p.moveTo(-1, -3.2), p.lineTo(4.4, 0), p.lineTo(-1, 3.2), p.closePath()))); }
    },
    hint() {
      const to = goal(), n = knob();
      if (to === undefined) return null;
      const off = to - v;
      return { k: 'spin', x: n.x, y: n.y, r: n.r, dir: Math.sign(off) || 1, on: Math.abs(off) > 0.012, speed: 3 };
    },
  };
}

// ---- Body Scan ---------------------------------------------------------------------------------------------------------

export function scan(k) {
  const d = k.d, rows = [], pops = d.facts.map(() => k.spring(0, 230, 11)), beam = k.loop('jobScan', { volume: 0.4 }), tickle = k.spring(0, 240, 8);
  // Where the strange things sit inside an axolotl.
  const SPOTS = [[0, -25], [-9.6, 10], [9.6, 12], [-29, 17], [30, 13], [-9, 25], [9, 27]];
  let giggle = 0;
  const body = () => ({ x: k.cx, y: k.cy + 0.5, s: Math.min(k.w / 90, k.h / 78) });
  return {
    back(g) {
      paint(g, k, down(g, k, ['#0b3a55', '#06263f']));
      stroke(g, 'rgba(99,248,229,.14)', 0.5, (p) => { for (let x = k.x; x < k.x + k.w; x += 6) p.moveTo(x, k.y), p.lineTo(x, k.y + k.h); for (let y = k.y; y < k.y + k.h; y += 6) p.moveTo(k.x, y), p.lineTo(k.x + k.w, y); });
      block(g, k.cx - 30, k.Y(1) - 7, 60, 10, 4, C.yellow, { lip: 2 });
    },
    down() {
      giggle = 0.6;
      tickle.kick(7);
      k.sound('jobGiggle');
    },
    tick(dt) {
      giggle = Math.max(0, giggle - dt);
      beam.set?.({ rate: 1 + Math.sin(k.t * 2.2) * 0.1 });
      if (k.over) return;
      const n = rows.length;
      if (k.t < 0.9 + n * 0.94) return;
      const b = body(), [x, y] = SPOTS[n];
      rows.push([d.facts[n], k.ms]);
      pops[n].to = 1;
      k.good(b.x + x * b.s, b.y + y * b.s, { color: [C.aqua, '#fff'], n: 7 });
      if (rows.length >= k.steps) k.win({ a: rows });
    },
    draw(g) {
      const b = body(), c = COLORS[k.color]?.hex ?? C.pink, w = Math.sin(k.t * 2.2), y = b.y + w * 34 * b.s, glow = mix(c, '#63f8e5', 0.4);
      at(g, b.x, b.y, [b.s * (1 + tickle.v * 0.12), b.s * (1 - tickle.v * 0.12)], Math.sin(k.t * 30) * giggle * 0.05, (q) => {
        // X-ray: glowing outline, soft inside.
        const outline = (p) => (p.moveTo(-13, 4), p.bezierCurveTo(-34, -2, -30, -32, 0, -32), p.bezierCurveTo(30, -32, 34, -2, 13, 4), p.bezierCurveTo(20, 10, 19, 26, 12, 29), p.lineTo(-12, 29), p.bezierCurveTo(-19, 26, -20, 10, -13, 4), p.closePath());
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) at(q, s * 22, -19 + i * 6.4, 1, s * (-0.62 + i * 0.52 + Math.sin(k.t * 2.4 + i) * 0.07), (r) => {
          const leaf = (p) => (p.moveTo(0, -2.6), p.bezierCurveTo(s * 6, -6.6, s * 15, -5, s * 18, 0), p.bezierCurveTo(s * 15, 5, s * 6, 6.6, 0, 2.6), p.closePath());
          patch(r, mix('#ff6fa5', '#0b3a55', 0.42), leaf), stroke(r, glow, 2, leaf);
          stroke(r, 'rgba(255,255,255,.6)', 0.8, (p) => (p.moveTo(s * 2, 0), p.lineTo(s * 14, 0), p.moveTo(s * 7, 0), p.lineTo(s * 9.4, -3), p.moveTo(s * 7, 0), p.lineTo(s * 9.4, 3)));
        });
        const tail = (p) => (p.moveTo(12, 24), p.bezierCurveTo(26, 28, 32, 18 + w * 2, 38, 24 + w * 3), p.bezierCurveTo(32, 34, 22, 34, 11, 29)); stroke(q, glow, 3, tail);
        patch(q, mix(c, '#0b3a55', 0.62), outline);
        stroke(q, glow, 2.6, outline);
        stroke(q, 'rgba(255,255,255,.75)', 0.9, outline);
        // Skeleton of a very small engineer
        g.globalAlpha = 0.42;
        stroke(q, '#e8fffb', 1.9, (p) => { p.moveTo(0, 3), p.lineTo(0, 25); for (let i = 0; i < 4; i++) p.moveTo(-8 + i, 8 + i * 4.4), p.quadraticCurveTo(0, 11 + i * 4.4, 8 - i, 8 + i * 4.4); });
        g.globalAlpha = 1;
        eyes(q, 0, -12, 3, 8.4, { mood: giggle > 0 || k.over ? 'happy' : 'calm', look: [0, clamp(w * 1.4, -1, 1)], ink: '#06263f' });
        stroke(q, '#06263f', 1.5, (p) => p.arc(0, -7, 3.4, 0.5, Math.PI - 0.5));
        for (const [i, f] of d.facts.entries()) {
          const v = pops[i].v;
          if (v < 0.02) continue;
          at(q, SPOTS[i][0], SPOTS[i][1], v, Math.sin(k.t * 2 + i) * 0.12, (r) => (shape(r, 'rgba(9,40,70,.86)', (p) => oval(p, 0, 0, 8.4), 0), stroke(r, C.aqua, 1.3, (p) => oval(p, 0, 0, 8.4)), at(r, 0, 0, 0.58, 0, (h) => thing(h, FACTS[f], k.t))));
        }
      });
      const v = g.createLinearGradient(0, y - 11, 0, y + 1);
      v.addColorStop(0, w > 0 ? 'rgba(99,248,229,0)' : 'rgba(99,248,229,.02)'), v.addColorStop(1, 'rgba(99,248,229,.4)');
      if (!k.over) patch(g, v, (p) => p.rect(k.x, y - 11, k.w, 12)), stroke(g, '#eafffb', 1.5, (p) => (p.moveTo(k.x, y), p.lineTo(k.x + k.w, y)));
      for (const s of [-1, 1]) block(g, k.cx + s * (k.w / 2 - 2) - 4, y - 5, 8, 10, 2, C.yellow, { line: 1.3 });
    },
    hint: () => null,
  };
}
export { bolt, symbol, axo, lerp, dark };
