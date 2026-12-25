// Jobs with one tap at the right place or the right moment: bubbles, crabs, signals, crates, pulse. Owner: jobs.
import { bubble, bubbleY, crab, crabX, sweep, lit, hook, tapped } from '../logic.js';
import { C, INK, TAU, at, shape, patch, stroke, round, oval, ball, block, eyes, thing, fish, crabby, whale, duck, crate, symbol, food, axo, dark, light, mix, starPath } from '../art.js';
import { sea, metal, monitor, shine, hazard, pipe, fill, down } from '../sets.js';
import { clamp, lerp, smooth, back, far, label } from '../kit.js';

// ---- Pop the Bubbles ---------------------------------------------------------------------------------------------------

const TOYS = ['fish', 'duck', 'boot', 'star', 'bone', 'sock'];
export function bubbles(k) {
  const d = k.d, done = new Set(), rows = [], falling = [], place = (b, t) => ({ x: k.X(b.x) + Math.sin(t * 1.7 + b.sway) * 1.7, y: k.Y(bubbleY(b, t)), r: b.r * 0.95 });
  let blink = 0, donk = 0;
  const alive = () => {
    const out = [];
    for (let id = 0; id < 96; id++) {
      const b = bubble(d, id);
      if (b.at > k.t + 0.4 || done.has(id)) continue;
      const y = bubbleY(b, k.t);
      if (y > -0.1 && y < 1.14) out.push({ b, id, ...place(b, k.t) });
    }
    return out;
  };
  function pop(o, chain) {
    if (done.has(o.id) || k.over) return;
    done.add(o.id);
    rows.push([o.id, k.ms]);
    k.good(o.x, o.y, { color: o.b.gold ? [C.yellow, '#fff'] : ['#c9fbf6', '#fff', C.aqua], kind: 'drop', n: 9 });
    k.sound('jobPop', { volume: 0.7 });
    falling.push({ x: o.x, y: o.y, v: -34, turn: 0, spin: (o.id % 2 ? 5 : -5), toy: o.b.gold ? 'star' : TOYS[o.b.toy], at: k.t });
    if (falling.length > 8) falling.shift();
    if (rows.length >= k.steps) return k.win({ a: rows });
    if (!o.b.gold || chain) return;
    k.ring(o.x, o.y, 30, C.yellow, 0.4);
    k.sound('jobGold');
    // The proof wants moments that never run backwards, so the neighbours go in the same moment.
    for (const n of alive().filter((q) => q.id !== o.id && far(q.x, q.y, o.x, o.y) < 34).sort((a, b) => far(a.x, a.y, o.x, o.y) - far(b.x, b.y, o.x, o.y)).slice(0, 3)) pop(n, true);
  }
  return {
    multi: true,
    back(g) {
      sea(g, k, { top: '#3fd0e8', deep: '#0b4d86' });
      pipe(g, C.coral, 6, [[k.X(0.5), k.Y(1.05)], [k.X(0.5), k.Y(0.9)]], [[k.X(0.5), k.Y(0.9), true]]);
      for (const u of [0.24, 0.76]) pipe(g, C.coral, 4.4, [[k.X(u), k.Y(1.05)], [k.X(u), k.Y(0.945)]], [[k.X(u), k.Y(0.94), true]]);
    },
    tick(dt) {
      donk = Math.max(0, donk - dt);
      blink = (blink + dt) % 3.4;
      for (const f of falling) (f.v += 130 * dt), (f.y += f.v * dt), (f.turn += f.spin * dt);
    },
    down(p) {
      const o = alive().filter((q) => far(q.x, q.y, p.x, p.y) < q.r + 3.4).sort((a, b) => far(a.x, a.y, p.x, p.y) - far(b.x, b.y, p.x, p.y))[0];
      if (o) return pop(o);
      donk = 0.5;
      k.sound('jobDonk', { volume: 0.6 });
    },
    draw(g) {
      // The neighbour behind the glass looks up when you knock.
      const gx = k.X(0.5 + 0.36 * Math.sin(k.t * 0.35)), way = Math.cos(k.t * 0.35) > 0 ? 1 : -1;
      at(g, gx, k.Y(0.7) + Math.sin(k.t * 1.6) * 1.5, [0.8 * way, 0.8], 0, (q) => fish(q, 5, { t: k.t * 0.6, mood: donk > 0 ? 'dizzy' : 'calm' }));
      for (const f of falling) if (f.y < k.Y(1.15)) at(g, f.x, f.y, 0.62, f.turn, (q) => thing(q, f.toy, k.t));
      for (const o of alive()) {
        const w = Math.sin(k.t * 3 + o.b.sway) * 0.035, gold = o.b.gold, r = o.r;
        at(g, o.x, o.y, [1 + w, 1 - w], 0, (q) => {
          if (gold) patch(q, 'rgba(255,225,90,.28)', (p) => oval(p, 0, 0, r * (1.2 + 0.08 * Math.sin(k.t * 6))));
          shape(q, gold ? 'rgba(255,214,60,.62)' : 'rgba(190,244,255,.34)', (p) => oval(p, 0, 0, r), 0.9);
          at(q, 0, 0.6, (r / 12) * 0.64, Math.sin(k.t * 1.3 + o.b.sway) * 0.35, (s) => (gold ? symbol(s, 'star', '#fff6c2') : thing(s, TOYS[o.b.toy], k.t)));
          patch(q, gold ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.14)', (p) => oval(p, 0, 0, r * 0.98));
          stroke(q, 'rgba(255,255,255,.85)', 1.3, (p) => p.arc(0, 0, r * 0.76, Math.PI * 1.05, Math.PI * 1.42));
          patch(q, '#fff', (p) => oval(p, r * 0.42, -r * 0.56, r * 0.1));
        });
      }
    },
    hint() {
      const o = alive().filter((q) => q.y > k.Y(0.16) && q.y < k.Y(0.92)).sort((a, b) => far(a.x, a.y, k.cx, k.cy) - (a.b.gold ? 20 : 0) - far(b.x, b.y, k.cx, k.cy) + (b.b.gold ? 20 : 0))[0];
      return o && { k: 'tap', x: o.x, y: o.y };
    },
  };
}

// ---- Shoo the Crabs ----------------------------------------------------------------------------------------------------

export function crabs(k) {
  const d = k.d, gone = new Set(), rows = [], flying = [], leaves = Array.from({ length: 24 }, () => k.spring(0, 340, 9));
  const place = (c) => ({ x: k.X(crabX(c, k.t)), y: k.Y(c.y) + 4 - Math.abs(Math.sin(k.t * 16 + c.id)) * 1.1 });
  const alive = () => {
    const out = [];
    for (let id = 0; id < 84; id++) {
      const c = crab(d, id);
      if (c.at > k.t + 0.4 || gone.has(id)) continue;
      const x = crabX(c, k.t);
      if (x > -0.12 && x < 1.12) out.push({ c, id, ...place(c) });
    }
    return out;
  };
  return {
    multi: true,
    back(g) {
      fill(g, k, down(g, k, ['#4d3a86', '#2d2566']));
      for (let i = 0; i < 5; i++) patch(g, 'rgba(180,140,255,.14)', (p) => (p.moveTo(k.X(0.1 + i * 0.2), k.y - 1), p.lineTo(k.X(0.18 + i * 0.2), k.y - 1), p.lineTo(k.X(0.3 + i * 0.2), k.Y(1.02)), p.lineTo(k.X(0.02 + i * 0.2), k.Y(1.02)), p.closePath()));
      for (let r = 0; r < 4; r++) {
        const y = k.Y(0.17 + r * 0.22) + 10;
        block(g, k.x - 6, y, k.w + 12, 8.4, 3, '#8a5a3a', { lip: 2, shine: 0.16 });
        patch(g, '#5b3826', (p) => round(p, k.x - 4, y + 0.6, k.w + 8, 3.4, 1.6));
      }
    },
    down(p) {
      const o = alive().filter((q) => far(q.x, q.y, p.x, p.y) < 13).sort((a, b) => far(a.x, a.y, p.x, p.y) - far(b.x, b.y, p.x, p.y))[0];
      if (!o) {
        let best = 0, far2 = 1e9;
        leaves.forEach((_, i) => { const q = spot(i), v = far(q.x, q.y, p.x, p.y); if (v < far2) (far2 = v), (best = i); });
        leaves[best].kick(5);
        return void k.sound('jobRustle', { volume: 0.7 });
      }
      gone.add(o.id);
      rows.push([o.id, k.ms]);
      flying.push({ x: o.x, y: o.y, vx: (o.c.side ? 1 : -1) * 42, vy: -88, look: o.c.look, turn: 0 });
      k.sound('jobEek', { detune: (o.id % 5) * 120 - 200 });
      k.good(o.x, o.y, { color: ['#fff', C.yellow] });
      if (rows.length >= k.steps) k.win({ a: rows });
    },
    tick(dt) {
      for (const f of flying) (f.vy += 210 * dt), (f.x += f.vx * dt), (f.y += f.vy * dt), (f.turn += 9 * dt * Math.sign(f.vx));
      while (flying.length && flying[0].y > k.Y(1.3)) flying.shift();
      for (const o of alive()) for (let i = 0; i < 24; i++) if (Math.abs(leaves[i].v) < 0.02 && Math.floor(i / 6) === Math.round((o.c.y - 0.17) / 0.22) && Math.abs(spot(i).x - o.x) < 5) leaves[i].kick(1.6);
    },
    draw(g) {
      const list = alive();
      for (let r = 0; r < 4; r++) {
        for (const o of list) if (Math.round((o.c.y - 0.17) / 0.22) === r) at(g, o.x, o.y, [0.92 * (o.c.side ? -1 : 1), 0.92], Math.sin(k.t * 18 + o.id) * 0.06, (q) => (crabby(q, o.c.look, { t: k.t + o.id }), at(q, 0, -13.6 + Math.sin(k.t * 16) * 0.6, 0.62, 0.3, (s) => food(s, 'kelp'))));
        for (let i = r * 6; i < r * 6 + 6; i++) {
          const q = spot(i), s = leaves[i];
          at(g, q.x, q.y, [1 + s.v * 0.5, 1 - s.v * 0.5], s.v * 0.4, (h) => lettuce(h, i));
        }
      }
      for (const f of flying) at(g, f.x, f.y, 1, f.turn, (q) => crabby(q, f.look, { t: k.t * 2, mood: 'scared' }));
    },
    hint() {
      const o = alive().filter((q) => q.x > k.X(0.12) && q.x < k.X(0.88)).sort((a, b) => far(a.x, a.y, k.cx, k.cy) - far(b.x, b.y, k.cx, k.cy))[0];
      return o && { k: 'tap', x: o.x, y: o.y };
    },
  };
  function spot(i) {
    return { x: k.X(0.085 + (i % 6) * 0.166), y: k.Y(0.17 + Math.floor(i / 6) * 0.22) + 10.4 };
  }
}
function lettuce(g, i) {
  const c = i % 3 ? '#74d357' : '#a7e25c';
  shape(g, dark(c, 0.3), (p) => (p.moveTo(-6, 1), p.bezierCurveTo(-9, -4, -5, -7.4, -2.6, -5), p.bezierCurveTo(-1.4, -9.4, 3, -8.8, 2.8, -5), p.bezierCurveTo(6, -7, 9, -3, 6, 1), p.closePath()), 1.1);
  patch(g, c, (p) => (p.moveTo(-4.6, 0.6), p.bezierCurveTo(-7, -3, -4, -6, -1.8, -3.4), p.bezierCurveTo(-0.4, -7, 2.4, -6.4, 2.2, -3.4), p.bezierCurveTo(5, -5, 7, -2, 4.6, 0.6), p.closePath()));
  stroke(g, '#dff7a8', 0.7, (p) => (p.moveTo(0, 0.6), p.lineTo(0.4, -4)));
}

// ---- Track Signals -----------------------------------------------------------------------------------------------------

export function signals(k) {
  const d = k.d, rows = [], got = new Map(), noise = k.spring(0, 200, 12), hum = k.loop('jobRadar', { volume: 0.3 });
  let ping = 0, before = 0;
  const R = () => Math.min(k.w, k.h) / 2 - 4.4, pos = (b) => ({ x: k.cx + Math.cos(b.a) * b.r * R(), y: k.cy + Math.sin(b.a) * b.r * R() });
  const shapeOf = (g, look, c) => at(g, 0, 0, 0.62, 0, (q) => {
    if (look === 0) shape(q, c, (p) => (p.moveTo(9, 0), p.bezierCurveTo(4, -8, -4, -7, -6, 0), p.lineTo(-11, -5), p.lineTo(-10, 0), p.lineTo(-11, 5), p.lineTo(-6, 0), p.bezierCurveTo(-4, 7, 4, 8, 9, 0)), 1.2);
    else if (look === 1) shape(q, c, (p) => (p.moveTo(-10, 1), p.bezierCurveTo(-6, -9, 9, -9, 10, 1), p.bezierCurveTo(8, 8, -5, 8, -10, 1), p.moveTo(-9, 0), p.lineTo(-14, -5), p.lineTo(-14, 4), p.closePath()), 1.2);
    else if (look === 2) shape(q, c, (p) => (round(p, -10, -3.6, 20, 9, 4.4), round(p, -3, -8, 6, 6, 1.6), p.moveTo(1, -8), p.lineTo(1, -11), p.lineTo(4, -11), p.lineTo(4, -10), p.lineTo(2, -10), p.lineTo(2, -8)), 1.2);
    else shape(q, c, (p) => (p.moveTo(-10, -1), p.quadraticCurveTo(-5, 1, -1, 0), p.bezierCurveTo(-4, -10, 9, -11, 6.4, -2), p.bezierCurveTo(10, 2, 7, 8, 0, 8), p.bezierCurveTo(-7, 8, -10, 4, -10, -1)), 1.2);
  });
  return {
    back(g) {
      metal(g, k, '#234a80', { seams: 2 });
      const r = R();
      shape(g, '#122c57', (p) => oval(p, k.cx, k.cy, r + 3), 1.8);
      patch(g, '#3a5f98', (p) => oval(p, k.cx, k.cy - 0.6, r + 2.2));
      const v = g.createRadialGradient(k.cx, k.cy, 0, k.cx, k.cy, r);
      v.addColorStop(0, '#0f6b4f'), v.addColorStop(1, '#04301f');
      shape(g, v, (p) => oval(p, k.cx, k.cy, r), 1.2);
      for (const u of [0.33, 0.66, 0.97]) stroke(g, 'rgba(110,255,170,.34)', 0.7, (p) => oval(p, k.cx, k.cy, r * u));
      stroke(g, 'rgba(110,255,170,.28)', 0.7, (p) => (p.moveTo(k.cx - r, k.cy), p.lineTo(k.cx + r, k.cy), p.moveTo(k.cx, k.cy - r), p.lineTo(k.cx, k.cy + r)));
      for (let i = 0; i < 24; i++) stroke(g, 'rgba(110,255,170,.5)', 0.8, (p) => { const a = (i / 24) * TAU; p.moveTo(k.cx + Math.cos(a) * r * 0.93, k.cy + Math.sin(a) * r * 0.93), p.lineTo(k.cx + Math.cos(a) * r * 0.98, k.cy + Math.sin(a) * r * 0.98); });
    },
    down(p) {
      const n = d.blips.map((b, i) => ({ i, b, ...pos(b) })).filter((o) => !got.has(o.i)).sort((a, b) => far(a.x, a.y, p.x, p.y) - far(b.x, b.y, p.x, p.y))[0];
      if (!n || far(n.x, n.y, p.x, p.y) > 12.5) return;
      if (lit(d, n.b, k.ms / 1000, 0.12) <= 0 || (rows.length && k.ms - rows.at(-1)[1] < 85)) {
        noise.kick(16);
        return k.oops(n.x, n.y, { text: '?', cost: 0.55, sound: 'jobStatic', stars: 0 });
      }
      got.set(n.i, k.t);
      rows.push([n.i, k.ms]);
      k.good(n.x, n.y, { color: ['#7dffb0', C.yellow] });
      if (rows.length >= k.steps) k.win({ a: rows });
    },
    tick() {
      const a = sweep(d, k.t);
      for (const [i, b] of d.blips.entries()) if (!got.has(i) && lit(d, b, before) <= 0 && lit(d, b, k.t) > 0) (ping = k.t), k.sound('jobPing', { detune: i * 200 - 300, volume: 0.8 });
      before = k.t;
      hum.set?.({ volume: 0.3, rate: 1 + Math.sin(a) * 0.04 });
    },
    draw(g) {
      const r = R(), a = sweep(d, k.t);
      for (let i = 0; i < 14; i++) patch(g, `rgba(120,255,170,${0.3 * (1 - i / 14)})`, (p) => { const from = a - d.dir * i * 0.075, to = from - d.dir * 0.085; p.moveTo(k.cx, k.cy), p.arc(k.cx, k.cy, r - 0.8, Math.min(from, to), Math.max(from, to)), p.closePath(); });
      stroke(g, '#d9ffe6', 1.5, (p) => (p.moveTo(k.cx, k.cy), p.lineTo(k.cx + Math.cos(a) * (r - 1.4), k.cy + Math.sin(a) * (r - 1.4))));
      ball(g, k.cx, k.cy, 2.6, C.yellow, { line: 1 });
      for (const [i, b] of d.blips.entries()) {
        const q = pos(b), on = got.get(i), glow = lit(d, b, k.t);
        if (on !== undefined) {
          const s = back(Math.min(1, (k.t - on) * 4));
          stroke(g, C.yellow, 1.7, (p) => { for (let n = 0; n < 4; n++) { const w = n * (TAU / 4) + 0.35 + (k.t - on) * 0.4; p.moveTo(q.x + Math.cos(w) * 9 * s, q.y + Math.sin(w) * 9 * s), p.arc(q.x, q.y, 9 * s, w, w + 0.87); } });
          at(g, q.x, q.y, s, 0, (h) => shapeOf(h, b.look, C.yellow));
          continue;
        }
        if (glow > 0) {
          patch(g, `rgba(150,255,190,${0.42 * glow})`, (p) => oval(p, q.x, q.y, 11.5 + 2 * glow));
          g.globalAlpha = 0.45 + 0.55 * glow;
          at(g, q.x, q.y, 1 + 0.25 * glow, 0, (h) => shapeOf(h, b.look, '#b9ffcf'));
          g.globalAlpha = 1;
        } else {
          stroke(g, 'rgba(140,255,185,.55)', 0.9, (p) => oval(p, q.x, q.y, 7.4));
          patch(g, 'rgba(140,255,185,.55)', (p) => oval(p, q.x, q.y, 2));
        }
      }
      if (Math.abs(noise.v) > 0.02) for (let i = 0; i < 16; i++) patch(g, 'rgba(210,255,225,.5)', (p) => p.rect(k.cx + (k.random() - 0.5) * r * 1.6, k.cy + (k.random() - 0.5) * r * 1.5, 7, 1));
      shine(g, k.cx - r * 0.7, k.cy - r * 0.68, r * 1.4, r * 1.36);
    },
    hint() {
      const list = d.blips.map((b, i) => ({ i, b, ...pos(b), wait: (((b.a - sweep(d, k.t)) * d.dir) % TAU + TAU) % TAU, on: lit(d, b, k.t) })).filter((o) => !got.has(o.i)), now = list.filter((o) => o.on > 0.35).sort((a, b) => b.on - a.on)[0];
      const o = now ?? list.sort((a, b) => a.wait - b.wait)[0];
      return o && { k: 'tap', x: o.x, y: o.y, when: !!now };
    },
  };
}

// ---- Stack the Crates --------------------------------------------------------------------------------------------------

const TALL = 12.6;
export function crates(k) {
  const d = k.d, rows = [], stack = [], sway = k.spring(0, 60, 2.6), lost = [];
  let fall = null, wait = 0, flag = 0;
  const floor = () => k.Y(1) - 9, landY = () => floor() - TALL * (stack.length + 0.5), top = () => k.y + 19;
  const drop = () => {
    if (fall || wait > 0 || rows.length >= k.steps) return;
    const x = hook(d, rows.length, k.t);
    fall = { x, y: top(), v: 10, t: k.ms, look: d.crates[rows.length].look };
    k.sound('jobClack');
  };
  return {
    back(g) {
      metal(g, k, '#2f6aa0', { seams: 3 });
      // Round window of the cargo hold.
      const r = Math.min(23, k.h * 0.27), wy = k.Y(0.46);
      shape(g, '#1a3e70', (p) => oval(p, k.cx, wy, r + 3.4), 1.6);
      const v = g.createLinearGradient(0, wy - r, 0, wy + r);
      v.addColorStop(0, '#4fd4ea'), v.addColorStop(1, '#0e5d97');
      shape(g, v, (p) => oval(p, k.cx, wy, r), 1.1);
      patch(g, 'rgba(255,255,255,.2)', (p) => (p.moveTo(k.cx - r * 0.5, wy + r * 0.86), p.lineTo(k.cx + r * 0.1, wy - r), p.lineTo(k.cx + r * 0.42, wy - r * 0.9), p.lineTo(k.cx - r * 0.16, wy + r * 0.98), p.closePath()));
      for (let i = 0; i < 8; i++) patch(g, C.steel, (p) => oval(p, k.cx + Math.cos((i / 8) * TAU + 0.4) * (r + 1.9), wy + Math.sin((i / 8) * TAU + 0.4) * (r + 1.9), 0.9));
      hazard(g, k.x - 1, k.Y(1) - 4, k.w + 2, 5);
      block(g, k.cx - 24, k.Y(1) - 9, 48, 6, 2, C.steel, { lip: 1.6 });
      block(g, k.x - 3, k.y + 2.4, k.w + 6, 4.4, 1.6, C.yellow, { lip: 1.4 });
    },
    down: drop,
    tick(dt) {
      wait = Math.max(0, wait - dt);
      if (k.over) flag += dt;
      for (const l of lost) (l.v += 190 * dt), (l.y += l.v * dt), (l.x += l.vx * dt), (l.turn += l.spin * dt);
      if (!fall) return;
      fall.v += 260 * dt;
      fall.y += fall.v * dt;
      if (fall.y < landY()) return;
      const n = rows.length, before = n ? rows[n - 1][0] / 10 : 0, off = fall.x - before, limit = n ? d.wide * 0.55 : 20.5;
      if (Math.abs(off) > limit) {
        // It tips over the edge and takes its time doing so.
        lost.push({ x: fall.x, y: fall.y, v: -34, vx: Math.sign(off) * 26, turn: 0, spin: Math.sign(off) * 5, look: fall.look });
        k.oops(k.cx + fall.x, fall.y, { text: 'Whoops!', cost: 0.7, sound: 'jobTumble' });
        wait = 0.55;
        sway.kick(off * 0.6);
      } else {
        stack.push({ x: fall.x, look: fall.look, s: k.spring(0.22, 420, 12) });
        rows.push([Math.round(fall.x * 10), fall.t]);
        sway.kick(off * 1.1);
        k.burst(k.cx + fall.x, fall.y + TALL / 2, { n: 6, kind: 'puff', color: ['#ffe2b8', '#f7cfa0'], speed: 34, gravity: 0, size: 2.4 });
        k.sound('jobThud', { detune: n * 120 });
        const neat = Math.abs(off) < 3 && n;
        if (neat) k.say('Neat!', k.cx + fall.x, fall.y - 9, C.yellow, 9);
        k.good(k.cx + fall.x, fall.y);
        wait = 0.2;
        if (rows.length >= k.steps) k.win({ a: rows });
      }
      fall = null;
    },
    draw(g) {
      const n = rows.length, lean = (i) => sway.v * 0.05 * (i + 1) * (i + 1);
      for (const [i, c] of stack.entries()) at(g, k.cx + c.x + lean(i), floor() - TALL * i, [1 + c.s.v, 1 - c.s.v], sway.v * 0.004 * (i + 1), (q) => at(q, 0, -TALL / 2, 1, 0, (r) => crate(r, d.wide, TALL, c.look)));
      if (k.over) {
        const last = stack.at(-1);
        at(g, k.cx + last.x + lean(3), floor() - TALL * 4, back(flag * 3), 0, (q) => (stroke(q, INK, 2.4, (p) => (p.moveTo(0, 0), p.lineTo(0, -13))), shape(q, C.aqua, (p) => (p.moveTo(0, -13), p.quadraticCurveTo(5, -15 + Math.sin(k.t * 9), 11, -11), p.quadraticCurveTo(5, -9 + Math.sin(k.t * 9), 0, -7), p.closePath()), 1.2)));
      }
      for (const l of lost) if (l.y < k.Y(1.3)) at(g, k.cx + l.x, l.y, 1, l.turn, (q) => crate(q, d.wide, TALL, l.look));
      if (n < k.steps) {
        const x = fall ? hook(d, n, k.t) : hook(d, n, k.t), speed = Math.cos(d.crates[n].speed * k.t + d.crates[n].phase) * d.crates[n].speed, tilt = -speed * 0.09;
        block(g, k.cx + x - 6, k.y + 1.2, 12, 6.4, 2, C.coral, { lip: 1.6 });
        at(g, k.cx + x, k.y + 7, 1, tilt, (q) => {
          stroke(q, INK, 2.6, (p) => (p.moveTo(0, 0), p.lineTo(0, top() - k.y - 14)));
          stroke(q, C.cream, 1, (p) => (p.moveTo(0, 0), p.lineTo(0, top() - k.y - 14)));
          at(q, 0, top() - k.y - 12, 1, 0, (r) => (shape(r, C.steel, (p) => (p.moveTo(-7, 3), p.lineTo(-4, -2.4), p.lineTo(4, -2.4), p.lineTo(7, 3), p.lineTo(4.6, 3), p.lineTo(2.6, 0.4), p.lineTo(-2.6, 0.4), p.lineTo(-4.6, 3), p.closePath()), 1.1)));
          if (!fall && wait <= 0) at(q, 0, top() - k.y - 7, 1, 0, (r) => crate(r, d.wide, TALL, d.crates[n].look));
        });
        if (fall) at(g, k.cx + fall.x, fall.y, [0.95, 1.07], 0, (q) => crate(q, d.wide, TALL, fall.look));
        else if (wait <= 0) {
          // Shadow on the place where it would land.
          const y = floor() - TALL * n, ok = Math.abs(x - (n ? rows[n - 1][0] / 10 : 0)) < (n ? d.wide * 0.55 : 20.5);
          patch(g, ok ? 'rgba(99,248,229,.6)' : 'rgba(7,23,51,.3)', (p) => oval(p, k.cx + x, y - 0.6, d.wide * 0.5, 1.4));
        }
      }
    },
    hint() {
      if (fall || wait > 0 || rows.length >= k.steps) return { k: 'tap', x: k.cx, y: k.Y(0.6), when: false };
      return { k: 'tap', x: k.cx, y: k.Y(0.6), when: Math.abs(hook(d, rows.length, k.t) - (rows.length ? rows.at(-1)[0] / 10 : 0)) < 4 };
    },
  };
}

// ---- Check the Pulse ---------------------------------------------------------------------------------------------------

export function pulse(k) {
  const d = k.d, rows = [], beat = k.spring(0, 260, 11), hands = k.spring(0, 300, 14);
  let round_ = 0, mode = 'show', from = 0.45, taps = [], played = -1, mood = 'calm', moodUntil = 0;
  const marks = () => { let v = 0; return [0, ...d.rounds[round_].map((n) => (v += n))]; }, total = () => marks().at(-1);
  const show = (delay) => ((mode = 'show'), (from = k.t + delay), (played = -1), (taps = []));
  const box = () => ({ x: k.x + 5, y: k.y + 5, w: k.w - 10, h: Math.min(27, k.h * 0.32) }), heart = () => ({ x: k.cx, y: k.y + box().h + 9 + (k.h - box().h - 9) / 2 });
  const thump = (strong) => (beat.kick(strong ? 7 : 5), k.sound('jobBeat', { volume: strong ? 1 : 0.85 }));
  return {
    back(g) {
      fill(g, k, down(g, k, ['#ffd9e4', '#ff9fc0']));
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) patch(g, 'rgba(255,255,255,.28)', (p) => p.rect(k.X(i / 8), k.Y(j / 8), k.w / 8, k.h / 8));
      const b = box();
      monitor(g, b.x, b.y, b.w, b.h);
    },
    down() {
      if (mode !== 'tap') return void beat.kick(2);
      const now = k.ms;
      if (taps.length && now - taps.at(-1) < 90) return;
      taps.push(now);
      thump(true);
      hands.kick(-5);
      const h = heart();
      k.good(h.x, h.y, { color: [C.pink, '#fff', C.red], n: 6 });
      if (taps.length < 4) return;
      if (tapped(d, round_, taps)) {
        rows.push(taps);
        (mood = 'happy'), (moodUntil = k.t + 9);
        if (rows.length >= 2) return k.win({ a: rows });
        round_++;
        return show(0.75);
      }
      // Hiccup! The heart shows it once more.
      k.undo(round_ * 4);
      (mood = 'dizzy'), (moodUntil = k.t + 1.1);
      k.oops(h.x, h.y - 14, { text: 'Hic!', cost: 0.75, sound: 'jobHiccup' });
      show(0.95);
    },
    tick() {
      if (k.t > moodUntil) mood = 'calm';
      if (mode === 'show') {
        const list = marks(), n = list.findLastIndex((v) => k.t >= from + v * d.beat);
        if (n > played) (played = n), thump(false);
        if (k.t > from + total() * d.beat + 0.38) mode = 'tap';
      } else if (taps.length && k.ms - taps.at(-1) > 2400 && !k.over) k.undo(round_ * 4), show(0.3);
    },
    draw(g) {
      const b = box(), h = heart(), list = marks(), all = total(), px = (v) => b.x + 8 + (b.w - 16) * (v / all), mid = b.y + b.h * 0.62;
      const peak = (p, x, s) => (p.lineTo(x - 3.4, mid), p.lineTo(x - 1.6, mid - 13 * s), p.lineTo(x + 0.9, mid + 6 * s), p.lineTo(x + 3, mid));
      const line = (upTo, s) => (p) => { p.moveTo(b.x + 2, mid); for (const v of list.slice(0, upTo)) peak(p, px(v), s); p.lineTo(upTo >= 4 ? b.x + b.w - 2 : Math.min(b.x + b.w - 2, px(list[Math.max(0, upTo - 1)]) + 6), mid); };
      stroke(g, 'rgba(99,248,229,.28)', 1.4, line(4, 0.8));
      if (mode === 'show') {
        if (played >= 0) stroke(g, C.aqua, 1.9, line(played + 1, 1));
        const at_ = clamp((k.t - from) / d.beat, 0, all);
        if (k.t > from - 0.1) patch(g, '#fff', (p) => oval(p, px(at_), mid, 1.8));
      } else if (taps.length) stroke(g, C.yellow, 1.9, line(taps.length, 1));
      // Four lamps: which beat is next.
      list.forEach((v, i) => ball(g, px(v), b.y + b.h - 4, 2.2, (mode === 'tap' ? i < taps.length : i <= played) ? (mode === 'tap' ? C.yellow : C.aqua) : '#24476f', { line: 0.7, shine: 0.3 }));
      shine(g, b.x, b.y, b.w, b.h);
      const s = 2.5 * (Math.min(k.w, k.h - b.h) / 80), my = mode === 'tap' && !k.over;
      if (my) stroke(g, 'rgba(255,255,255,.75)', 2, (p) => oval(p, h.x, h.y, 26 + Math.sin(k.t * 6) * 1.5));
      patch(g, 'rgba(120,20,60,.22)', (p) => oval(p, h.x, h.y + 9.6 * s, 7.4 * s, 1.4 * s));
      at(g, h.x, h.y, [s * (1 + beat.v * 1.1), s * (1 + beat.v * 0.8)], 0, (q) => {
        const path = (p) => (p.moveTo(0, 8.4), p.bezierCurveTo(-13.4, -0.6, -8.6, -10.6, 0, -4.8), p.bezierCurveTo(8.6, -10.6, 13.4, -0.6, 0, 8.4));
        shape(q, '#c22950', path, 1);
        at(q, -0.2, -0.5, 0.93, 0, (r) => patch(r, my ? '#ff5d83' : '#f2527a', path));
        patch(q, 'rgba(255,255,255,.55)', (p) => oval(p, -4.4, -4, 2.2, 1.1, -0.7));
        eyes(q, 0, -0.8, 1.15, 2.7, { mood: mood === 'calm' && !my ? 'happy' : mood, look: [Math.sin(k.t), 0] });
        stroke(q, INK, 0.55, (p) => (mood === 'dizzy' ? (p.moveTo(-1.6, 2.6), p.quadraticCurveTo(-0.6, 1.7, 0, 2.5), p.quadraticCurveTo(0.8, 3.3, 1.6, 2.4)) : p.arc(0, 1.2, 1.3, 0.4, Math.PI - 0.4)));
      });
    },
    hint() {
      if (mode !== 'tap') return { k: 'tap', x: heart().x, y: heart().y, when: false };
      const want = taps.length ? d.rounds[round_][taps.length - 1] * d.beat * 1000 : 0;
      return { k: 'tap', x: heart().x, y: heart().y + 4, when: !taps.length || k.ms - taps.at(-1) >= want - 8 };
    },
  };
}
export { label, lerp, smooth, whale, duck, axo, mix, light, starPath };
