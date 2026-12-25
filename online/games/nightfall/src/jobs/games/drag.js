// Jobs with something in your hand: inky, wires, weld, filter, sort, kelp, scrub, dish, noodles. Owner: jobs.
import { mouth, satellite, algae, mask, GRID, SYMBOL, FOOD, GUNK } from '../logic.js';
import { C, INK, TAU, at, shape, patch, stroke, round, oval, ball, block, bolt, eyes, thing, fish, boot, can, sock, fishbone, whale, duck, symbol, symbolColor, food, axo, dark, light, mix } from '../art.js';
import { sea, metal, monitor, shine, pipe, fill, down, hazard } from '../sets.js';
import { clamp, lerp, smooth, back, far, label } from '../kit.js';

/** Things fly home on a spring. */
const home = (k) => ({ x: k.spring(0, 210, 17), y: k.spring(0, 210, 17) });

// ---- Feed Inky ---------------------------------------------------------------------------------------------------------

export function inky(k) {
  const d = k.d, rows = [], eaten = new Set(), pos = d.tray.map(() => home(k)), gape = k.spring(0, 420, 20), belly = k.spring(0, 180, 9);
  let held = -1, grip = [0, 0], chew = 0, mood = 'calm', moodT = 0, yuck = null, wasOpen = false;
  const slot = (i) => ({ x: k.X((i + 0.5) / 5), y: k.Y(1) - 9.5 }), face = () => ({ x: k.cx, y: k.y + (k.h - 20) * 0.45, s: Math.min(1.12, (k.h - 20) / 62) }), lips = () => { const f = face(); return { x: f.x, y: f.y + 13 * f.s }; };
  const isOpen = () => mouth(d, k.ms / 1000) > 0;
  function serve() {
    const f = d.tray[held], m = lips(), i = held;
    held = -1;
    if (f.boot) {
      // Pfff! Right back at you.
      (mood = 'mad'), (moodT = 1.1), (yuck = { x: m.x, y: m.y, vx: 38, vy: -60, turn: 0 });
      belly.kick(-5);
      k.oops(m.x, m.y, { text: 'BLEH!', cost: 0.9, sound: 'jobSpit' });
      pos[i].x.set(0), pos[i].y.set(60);
      return;
    }
    eaten.add(i);
    rows.push([i, k.ms]);
    (chew = 0.55), (mood = 'happy'), (moodT = 0.9);
    belly.kick(6);
    k.sound('jobGulp', { detune: rows.length * 90 });
    k.good(m.x, m.y, { color: ['#ff9b3d', C.yellow, '#fff'], n: 8 });
    if (rows.length >= k.steps) k.win({ a: rows });
  }
  return {
    back(g) {
      sea(g, k, { top: '#2f8fd6', deep: '#1b2f7a', sand: false });
      block(g, k.x - 3, k.Y(1) - 20, k.w + 6, 24, 3, '#ffcf2e', { lip: 2 });
      for (let i = 0; i < 5; i++) shape(g, '#e08a1c', (p) => oval(p, slot(i).x, slot(i).y + 0.8, 8, 7.6), 1);
    },
    down(p) {
      const n = d.tray.map((_, i) => ({ i, ...slot(i) })).filter((o) => !eaten.has(o.i)).sort((a, b) => far(a.x, a.y, p.x, p.y) - far(b.x, b.y, p.x, p.y))[0];
      if (!n || far(n.x, n.y, p.x, p.y) > 13) return;
      held = n.i;
      grip = [n.x + pos[n.i].x.v, n.y + pos[n.i].y.v];
      k.sound('jobGrab');
      this.move(p);
    },
    move(p) {
      if (held < 0) return;
      const s = slot(held);
      grip = [p.x, p.y - (p.touch ? 5 : 0)];
      pos[held].x.set(grip[0] - s.x), pos[held].y.set(grip[1] - s.y);
      const m = lips();
      if (far(grip[0], grip[1], m.x, m.y) < 9.5 * face().s && isOpen() && (!rows.length || k.ms - rows.at(-1)[1] > 70)) serve();
    },
    up() {
      if (held < 0) return;
      const i = held, m = lips();
      if (far(grip[0], grip[1], m.x, m.y) < 17) {
        if (isOpen() || mouth(d, k.ms / 1000 - 0.15) > 0 || mouth(d, k.ms / 1000 + 0.15) > 0) return void serve();
        // Lips are shut: it slips off.
        k.sound('jobBoing', { volume: 0.7 });
        belly.kick(3);
        k.say('Mmpf', m.x + 16, m.y - 4, '#fff', 7);
      }
      held = -1;
      pos[i].x.to = pos[i].y.to = 0;
    },
    tick(dt) {
      gape.to = chew > 0 ? 0.12 + 0.12 * Math.sin(k.t * 34) : mouth(d, k.t);
      chew = Math.max(0, chew - dt);
      moodT -= dt;
      if (moodT <= 0) mood = 'calm';
      if (isOpen() !== wasOpen) (wasOpen = !wasOpen), wasOpen && k.sound('jobMouth', { volume: 0.5 });
      if (yuck) (yuck.vy += 160 * dt), (yuck.x += yuck.vx * dt), (yuck.y += yuck.vy * dt), (yuck.turn += 8 * dt), yuck.y > k.Y(1.2) && (yuck = null);
      if (held >= 0) this.move({ x: grip[0], y: grip[1], touch: false });
    },
    draw(g) {
      const f = face(), o = Math.max(0, gape.v), eyeTo = held >= 0 ? [grip[0] - f.x, grip[1] - f.y] : [Math.sin(k.t * 0.9) * 20, 26], len = Math.hypot(...eyeTo) || 1, look = [eyeTo[0] / len, eyeTo[1] / len], c = mood === 'mad' ? '#ff6b7f' : '#c77dff';
      at(g, f.x, f.y, [f.s * (1 + belly.v * 0.5), f.s * (1 - belly.v * 0.4)], 0, (q) => {
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
          const w = Math.sin(k.t * 2.4 + i * 1.7 + s) * 5, path = (p) => (p.moveTo(s * (6 + i * 5), 12), p.bezierCurveTo(s * (16 + i * 7), 30 - i * 5, s * (22 + i * 8) + w, 22 - i * 8, s * (24 + i * 8), 6 - i * 9 + w));
          stroke(q, INK, 9.6 - i, path), stroke(q, dark(c, 0.14), 6.8 - i, path);
          stroke(q, light(c, 0.5), 1.2, (p) => (p.moveTo(s * (12 + i * 6), 20 - i * 3), p.lineTo(s * (14 + i * 6), 21 - i * 3.4)));
        }
        shape(q, c, (p) => (p.moveTo(-23, 10), p.bezierCurveTo(-33, -34, 33, -34, 23, 10), p.bezierCurveTo(20, 25, -20, 25, -23, 10)), 1.7);
        patch(q, 'rgba(255,255,255,.4)', (p) => oval(p, -9.6, -17, 7, 3, -0.5));
        patch(q, dark(c, 0.2), (p) => (oval(p, 14, -15, 2.4, 1.8), oval(p, 18.4, -9, 1.6, 1.3), oval(p, 10, -19.6, 1.3, 1)));
        patch(q, 'rgba(255,90,140,.45)', (p) => (oval(p, -16.6, 5.6, 3.6, 2.3), oval(p, 16.6, 5.6, 3.6, 2.3)));
        for (const s of [-1, 1]) shape(q, '#fff', (p) => oval(p, s * 8.6, -4.4, 6.6, 7.4), 1.2), patch(q, INK, (p) => oval(p, s * 8.6 + look[0] * 2.4, -4.4 + look[1] * 2.8, 3.3, 3.8)), patch(q, '#fff', (p) => oval(p, s * 8.6 + look[0] * 2.4 - 1.1, -6 + look[1] * 2.8, 1.2));
        if (mood === 'mad') for (const s of [-1, 1]) stroke(q, INK, 2.4, (p) => (p.moveTo(s * 2.4, -9), p.lineTo(s * 14.6, -14.6)));
        // Mouth
        if (o > 0.06) {
          shape(q, '#8c1f3f', (p) => oval(p, 0, 13, 6 + 4.4 * o, 1 + 7.6 * o), 1.4);
          patch(q, '#ff7f9f', (p) => oval(p, 0, 13 + 4.6 * o, 4.6 * o + 1.4, 2.6 * o));
        } else stroke(q, INK, 1.9, (p) => (mood === 'happy' ? p.arc(0, 9.4, 5, 0.35, Math.PI - 0.35) : (p.moveTo(-5, 13), p.quadraticCurveTo(0, 11.4, 5, 13))));
      });
      // Thought bubble: open or shut, readable from the corner of the eye.
      for (const [i, t] of d.tray.entries()) {
        if (eaten.has(i)) continue;
        const s = slot(i), x = s.x + pos[i].x.v, y = s.y + pos[i].y.v, up = held === i;
        if (i === held) continue;
        at(g, x, y, up ? 1 : 0.76, t.tilt, (q) => (t.boot ? boot(q) : fish(q, t.look, { t: k.t + i })));
      }
      if (held >= 0) at(g, grip[0], grip[1], 0.98, Math.sin(k.t * 14) * 0.14, (q) => (d.tray[held].boot ? boot(q) : fish(q, d.tray[held].look, { t: k.t * 2, mood: 'calm' })));
      if (yuck) at(g, yuck.x, yuck.y, 1, yuck.turn, (q) => boot(q));
    },
    hint() {
      const i = d.tray.findIndex((t, n) => !t.boot && !eaten.has(n)), m = lips();
      const n = held >= 0 ? held : i;
      return n < 0 ? null : { k: 'drag', x: slot(n).x, y: slot(n).y, to: [m.x, m.y + 2], when: isOpen() };
    },
  };
}

// ---- Connect Wires -----------------------------------------------------------------------------------------------------

export function wires(k) {
  const d = k.d, rows = [], done = new Map(), tip = d.left.map(() => home(k)), plugs = d.right.map(() => k.spring(0, 380, 12));
  let held = -1, end = [0, 0], zap = null;
  const L = (i) => ({ x: k.x + 12.5, y: k.Y((i + 0.5) / 4) }), R = (j) => ({ x: k.x + k.w - 12.5, y: k.Y((j + 0.5) / 4) });
  const cable = (g, a, b, color, live) => {
    const sag = 5 + Math.abs(b.x - a.x) * 0.1, line = (p) => (p.moveTo(a.x, a.y), p.bezierCurveTo(a.x + 22, a.y + sag, b.x - 22, b.y + sag, b.x, b.y));
    stroke(g, INK, 8.4, line), stroke(g, dark(color, 0.18), 5.6, line), stroke(g, color, 4, line), stroke(g, 'rgba(255,255,255,.4)', 1.1, line);
    if (!live) return;
    g.setLineDash([3, 10]);
    g.lineDashOffset = -k.t * 60;
    stroke(g, '#fff', 2, line);
    g.setLineDash([]);
  };
  return {
    back(g) {
      metal(g, k, '#1d3a6e', { seams: 1 });
      for (let i = 0; i < 6; i++) stroke(g, 'rgba(99,248,229,.13)', 1.2, (p) => (p.moveTo(k.X(0.3), k.Y(0.08 + i * 0.17)), p.lineTo(k.X(0.4 + (i % 3) * 0.06), k.Y(0.08 + i * 0.17)), p.lineTo(k.X(0.46 + (i % 3) * 0.06), k.Y(0.14 + i * 0.15)), p.lineTo(k.X(0.7), k.Y(0.14 + i * 0.15))));
      for (const x of [k.x - 3, k.x + k.w - 19]) block(g, x, k.y - 4, 22, k.h + 8, 4, '#3d6aa6', { shine: 0.18 });
    },
    down(p) {
      const i = d.left.map((_, n) => n).filter((n) => !done.has(n)).sort((a, b) => far(L(a).x, L(a).y, p.x, p.y) - far(L(b).x, L(b).y, p.x, p.y))[0];
      if (i === undefined || Math.abs(L(i).y - p.y) > k.h / 7 || p.x > k.cx) return;
      held = i;
      end = [p.x, p.y];
      k.sound('jobGrab');
    },
    move(p) {
      if (held < 0) return;
      end = [p.x, p.y];
    },
    up(p) {
      if (held < 0) return;
      const i = held, j = d.right.map((_, n) => n).filter((n) => ![...done.values()].includes(n)).sort((a, b) => far(R(a).x, R(a).y, p.x, p.y) - far(R(b).x, R(b).y, p.x, p.y))[0], near = j !== undefined && Math.abs(R(j).y - p.y) < k.h / 7 && p.x > R(j).x - 17;
      held = -1;
      const s = L(i);
      tip[i].x.set(p.x - s.x - 8), tip[i].y.set(p.y - s.y);
      tip[i].x.to = tip[i].y.to = 0;
      if (!near) return void k.sound('jobBoing', { volume: 0.5 });
      if (d.left[i] !== d.right[j]) {
        zap = { x: R(j).x - 8, y: R(j).y, until: k.t + 0.35 };
        plugs[j].kick(9);
        return k.oops(zap.x, zap.y, { text: 'BZZT!', cost: 0.8, sound: 'jobZap', stars: 8 });
      }
      done.set(i, j);
      rows.push([i, j, Math.max(k.ms, rows.length ? rows.at(-1)[2] + 61 : 0)]);
      plugs[j].kick(-9);
      k.sound('jobPlug');
      k.good(R(j).x - 6, R(j).y, { color: [symbolColor(SYMBOL[d.left[i]]), '#fff', C.yellow], n: 12 });
      if (rows.length >= k.steps) k.win({ a: rows });
    },
    draw(g) {
      d.right.forEach((s, j) => {
        const p = R(j), on = [...done.values()].includes(j), near = held >= 0 && Math.abs(p.y - end[1]) < k.h / 7 && end[0] > p.x - 20;
        shape(g, '#0b1f42', (q) => round(q, p.x - 17, p.y - 6.4, 12, 12.8, 3), 1.3);
        at(g, p.x, p.y, [1 + plugs[j].v * 0.3 + (near ? 0.12 : 0), 1 - plugs[j].v * 0.3 + (near ? 0.12 : 0)], 0, (q) => {
          ball(q, 0, 0, 8.8, on ? symbolColor(SYMBOL[s]) : '#dfeaff', { line: 1.5 });
          at(q, 0, -0.4, 0.62, 0, (r) => symbol(r, SYMBOL[s], on ? '#fff' : null, 1.7));
        });
      });
      d.left.forEach((s, i) => {
        const p = L(i), a = { x: p.x + 7, y: p.y }, color = symbolColor(SYMBOL[s]);
        if (done.has(i)) cable(g, a, { x: R(done.get(i)).x - 9, y: R(done.get(i)).y }, color, true);
        else if (held !== i) cable(g, a, { x: p.x + 15 + tip[i].x.v, y: p.y + tip[i].y.v }, color), plug(g, p.x + 17 + tip[i].x.v, p.y + tip[i].y.v, color);
      });
      if (held >= 0) cable(g, { x: L(held).x + 7, y: L(held).y }, { x: end[0] - 5, y: end[1] }, symbolColor(SYMBOL[d.left[held]])), plug(g, end[0] - 1, end[1], symbolColor(SYMBOL[d.left[held]]), 1.18);
      d.left.forEach((s, i) => {
        const p = L(i), color = symbolColor(SYMBOL[s]);
        ball(g, p.x, p.y, held === i ? 9.6 : 8.8, color, { line: 1.5 });
        at(g, p.x, p.y - 0.4, 0.62, 0, (r) => symbol(r, SYMBOL[s], '#fff', 1.7));
      });
      if (zap && k.t < zap.until) for (let n = 0; n < 4; n++) { const a = k.random() * TAU, w = 9 + k.random() * 9; for (const [c, lw] of [[INK, 3.4], ['#fff36b', 1.6]]) stroke(g, c, lw, (p) => (p.moveTo(zap.x, zap.y), p.lineTo(zap.x + Math.cos(a) * w * 0.45 + 2, zap.y + Math.sin(a) * w * 0.45 - 2), p.lineTo(zap.x + Math.cos(a) * w * 0.6 - 2, zap.y + Math.sin(a) * w * 0.6 + 2), p.lineTo(zap.x + Math.cos(a) * w, zap.y + Math.sin(a) * w))); }
    },
    hint() {
      const i = held >= 0 ? held : d.left.findIndex((_, n) => !done.has(n));
      if (i < 0) return null;
      const j = d.right.indexOf(d.left[i]);
      return { k: 'drag', x: L(i).x + 6, y: L(i).y, to: [R(j).x - 4, R(j).y] };
    },
  };
}
function plug(g, x, y, color, s = 1) {
  at(g, x, y, s, 0, (q) => {
    shape(q, '#f3e7c0', (p) => (p.rect(4, -3.2, 4.4, 2), p.rect(4, 1.2, 4.4, 2)), 1);
    block(q, -5, -5, 9.6, 10, 2.4, color, { line: 1.4, lip: 1.8 });
  });
}

// ---- Weld the Crack ----------------------------------------------------------------------------------------------------

const NEED = 0.3;
export function weld(k) {
  const d = k.d, heat = d.crack.slice(1).map(() => 0), rows = d.crack.slice(1).map(() => null), cooled = heat.map(() => 0), hiss = k.loop('jobWeld'), jet = k.loop('jobWater', { volume: 0.35 });
  let torch = null, off = 0, out = 0, drips = 0;
  const P = (i) => ({ x: k.X(d.crack[i].x), y: k.Y(d.crack[i].y) }), pct = (x, y) => [((x - k.x) / k.w) * 100, ((y - k.y) / k.h) * 100];
  const toLine = (x, y, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, u = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)); return far(x, y, a.x + dx * u, a.y + dy * u); };
  function burn(x, y, dt) {
    let best = 1e9;
    for (let i = 0; i < heat.length; i++) {
      const v = toLine(x, y, P(i), P(i + 1));
      best = Math.min(best, v);
      if (rows[i] || v > 9) continue;
      const [px, py] = pct(x, y);
      // The host wants the torch close to the middle of the piece.
      if (Math.hypot(px - (d.crack[i].x + d.crack[i + 1].x) * 50, py - (d.crack[i].y + d.crack[i + 1].y) * 50) > 14.5) continue;
      heat[i] += dt / NEED;
      if (heat[i] < 1) continue;
      rows[i] = [Math.round(px), Math.round(py), k.ms];
      const m = { x: (P(i).x + P(i + 1).x) / 2, y: (P(i).y + P(i + 1).y) / 2 };
      k.good(m.x, m.y, { color: ['#ffb52e', '#fff36b', '#fff'], n: 7, kind: 'dot' });
      jet.set?.({ volume: 0.35 * (1 - k.n / k.steps) });
      if (rows.every(Boolean)) return k.win({ a: rows }), best;
    }
    return best;
  }
  return {
    back(g) {
      metal(g, k, '#4d79ad', { seams: 2 });
      stroke(g, 'rgba(7,23,51,.2)', 0.8, (p) => { for (let i = 0; i < 14; i++) p.moveTo(k.X((i * 0.37) % 1), k.Y((i * 0.61) % 1)), p.lineTo(k.X((i * 0.37) % 1) + 5, k.Y((i * 0.61) % 1) - 2); });
    },
    down(p) {
      if (out > 0) return;
      torch = { x: p.x, y: p.y - (p.touch ? 7 : 0) };
      k.sound('jobFlame');
    },
    move(p) {
      if (!torch) return;
      const to = { x: p.x, y: p.y - (p.touch ? 7 : 0) }, n = Math.min(12, Math.ceil(far(torch.x, torch.y, to.x, to.y) / 3)), from = { ...torch };
      // Fast fingers jump: weld along the way, too.
      for (let i = 1; i <= n && !k.over; i++) burn(lerp(from.x, to.x, i / n), lerp(from.y, to.y, i / n), 0.028);
      torch = to;
    },
    up() {
      torch = null;
    },
    tick(dt) {
      out = Math.max(0, out - dt);
      drips += dt;
      for (const i of rows.keys()) if (rows[i]) cooled[i] = Math.min(1, cooled[i] + dt * 0.7);
      hiss.set?.({ volume: torch && !k.over ? 0.8 : 0, rate: 0.95 + Math.sin(k.t * 9) * 0.04 });
      if (!k.over && drips > 0.09) {
        drips = 0;
        const open = rows.map((r, i) => (r ? -1 : i)).filter((i) => i >= 0), i = open[(k.random() * open.length) | 0];
        if (i !== undefined) { const u = k.random(); k.burst(lerp(P(i).x, P(i + 1).x, u), lerp(P(i).y, P(i + 1).y, u), { n: 2, kind: 'drop', color: ['#8fe6ff', '#fff'], speed: 26, up: 24, gravity: 130, size: 2, life: 0.55, spread: 0 }); }
      }
      if (!torch || k.over) return;
      const v = burn(torch.x, torch.y, dt);
      if (k.over) return;
      if (!k.calm || k.random() < 0.4) k.burst(torch.x, torch.y, { n: 1, kind: 'line', color: ['#fff36b', '#ffb52e', '#fff'], speed: 70, gravity: 120, size: 2, life: 0.32, spread: 0 });
      off = v > 15 ? off + dt : Math.max(0, off - dt * 2);
      if (off < 0.45) return;
      // Welding thin air: the torch chokes.
      (off = 0), (out = 0.8);
      k.burst(torch.x, torch.y, { n: 7, kind: 'puff', color: ['#39496b', '#6d7f9f'], speed: 18, gravity: -40, size: 3, life: 0.8 });
      k.oops(torch.x, torch.y, { text: 'Pfft', cost: 0.75, sound: 'jobFizzle', stars: 0 });
      torch = null;
    },
    draw(g) {
      const line = (from, to) => (p) => { p.moveTo(P(from).x, P(from).y); for (let i = from + 1; i <= to; i++) p.lineTo(P(i).x, P(i).y); };
      stroke(g, INK, 5.4, line(0, 10));
      stroke(g, '#0d4d7c', 2.8, line(0, 10));
      for (const i of rows.keys()) {
        if (rows[i]) {
          const hot = 1 - cooled[i], c = mix(mix('#b9cde4', '#ff8a1e', Math.min(1, hot * 1.6)), '#fff3b0', Math.max(0, hot * 1.5 - 0.6));
          stroke(g, INK, 7.4, line(i, i + 1)), stroke(g, c, 5, line(i, i + 1));
          for (let n = 0; n < 4; n++) { const u = (n + 0.5) / 4; stroke(g, mix(c, INK, 0.28), 0.8, (p) => p.arc(lerp(P(i).x, P(i + 1).x, u), lerp(P(i).y, P(i + 1).y, u), 2.1, -1, 1)); }
        } else {
          stroke(g, `rgba(170,240,255,${0.55 + 0.35 * Math.sin(k.t * 9 + i)})`, 1.2, line(i, i + 1));
          if (heat[i] > 0) stroke(g, `rgba(255,150,40,${Math.min(1, heat[i])})`, 3.6, line(i, i + 1));
        }
      }
      if (torch) {
        const f = 1 + Math.sin(k.t * 40) * 0.16;
        patch(g, 'rgba(255,190,80,.28)', (p) => oval(p, torch.x, torch.y, 13 * f));
        patch(g, 'rgba(255,240,180,.6)', (p) => oval(p, torch.x, torch.y, 6 * f));
        patch(g, '#fff', (p) => oval(p, torch.x, torch.y, 2.8 * f));
      }
      const x = torch?.x ?? k.X(0.86), y = torch?.y ?? k.Y(0.9);
      if (!k.over) at(g, x, y, 1.05, torch ? Math.sin(k.t * 30) * 0.02 : 0, (q) => {
        stroke(q, INK, 6.6, (p) => (p.moveTo(9, 12), p.bezierCurveTo(16, 26, 20, 30, 26, 60))), stroke(q, C.red, 3.8, (p) => (p.moveTo(9, 12), p.bezierCurveTo(16, 26, 20, 30, 26, 60)));
        at(q, 0.8, 1.8, 1, -0.55, (r) => (shape(r, '#ffe2a0', (p) => (p.moveTo(-1.6, 0), p.lineTo(1.6, 0), p.lineTo(2.6, 6), p.lineTo(-2.6, 6), p.closePath()), 1.1), block(r, -3.6, 5.6, 7.2, 12, 2.2, C.yellow, { line: 1.3 }), block(r, -4.4, 9, 8.8, 3.4, 1.4, C.coral, { line: 1.1, lip: 1 })));
      });
    },
    hint() {
      const i = rows.findIndex((r) => !r);
      return i < 0 ? null : { k: 'follow', x: (P(i).x + P(i + 1).x) / 2, y: (P(i).y + P(i + 1).y) / 2 + (k.touch ? 7 : 0), touch: true };
    },
  };
}

// ---- Unclog the Filter -------------------------------------------------------------------------------------------------

export function filter(k) {
  const d = k.d, rows = [], gone = new Set(), pull = d.gunk.map(() => home(k)), flying = [], swirl = k.spring(0, 40, 8);
  let held = -1, from = [0, 0], creak = 0;
  const r = () => Math.min(k.w, k.h) / 2 - 5, anchor = (i) => { const a = (i / 4) * TAU - TAU / 8, q = r() * 0.52; return { x: k.cx + Math.cos(a) * q, y: k.cy + Math.sin(a) * q }; };
  return {
    back(g) {
      metal(g, k, '#1c6f86', { seams: 2 });
      const R = r();
      shape(g, '#0f4a63', (p) => oval(p, k.cx, k.cy, R + 3), 1.8);
      patch(g, '#7fd9e3', (p) => oval(p, k.cx, k.cy - 0.5, R + 1.9));
      shape(g, '#062b44', (p) => oval(p, k.cx, k.cy, R - 1), 1.4);
    },
    down(p) {
      const n = d.gunk.map((_, i) => ({ i, ...anchor(i) })).filter((o) => !gone.has(o.i)).sort((a, b) => far(a.x, a.y, p.x, p.y) - far(b.x, b.y, p.x, p.y))[0];
      if (!n || far(n.x, n.y, p.x, p.y) > 15) return;
      held = n.i;
      from = [p.x, p.y];
      k.sound('jobSquish');
    },
    move(p) {
      if (held < 0) return;
      const i = held, g = d.gunk[i], dx = p.x - from[0], dy = p.y - from[1], v = Math.hypot(dx, dy), slack = 1 - Math.min(0.32, v / 130);
      pull[i].x.set(dx * slack), pull[i].y.set(dy * slack);
      if (Math.floor(v / 9) > creak) k.sound('jobStretch', { detune: v * 16, volume: 0.6 });
      creak = Math.floor(v / 9);
      if (v < g.need) return;
      // Snap!
      const a = anchor(i), n = Math.max(1, v);
      gone.add(i), (held = -1), (creak = 0);
      flying.push({ x: a.x + dx * slack, y: a.y + dy * slack, vx: (dx / n) * 90, vy: (dy / n) * 90 - 60, turn: g.tilt, look: g.look });
      rows.push([i, Math.min(g.need + 4, Math.round(v)), Math.max(k.ms, rows.length ? rows.at(-1)[2] + 81 : 0)]);
      swirl.to = rows.length;
      k.sound('jobSnap', { detune: rows.length * 80 });
      k.burst(a.x, a.y, { n: 7, kind: 'drop', color: ['#7dd957', '#c5f08a'], speed: 46, up: 14, size: 3 });
      k.good(a.x, a.y, { color: ['#8fe6ff', '#fff'] });
      if (rows.length >= k.steps) k.win({ a: rows });
    },
    up() {
      if (held < 0) return;
      pull[held].x.to = pull[held].y.to = 0;
      (held = -1), (creak = 0);
      k.sound('jobBoing', { volume: 0.6 });
    },
    tick(dt) {
      for (const f of flying) (f.vy += 230 * dt), (f.x += f.vx * dt), (f.y += f.vy * dt), (f.turn += 7 * dt);
    },
    draw(g) {
      const R = r();
      // Water behind the grate gets faster and brighter with every strand that is gone.
      for (let i = 0; i < 3; i++) stroke(g, `rgba(130,235,255,${0.12 + swirl.v * 0.13})`, 3.4, (p) => { for (let a = 0; a < 5; a += 0.3) p.lineTo(k.cx + Math.cos(a + k.t * (0.5 + swirl.v * 1.3) + i * 2.1) * a * R * 0.18, k.cy + Math.sin(a + k.t * (0.5 + swirl.v * 1.3) + i * 2.1) * a * R * 0.18); });
      for (const c of [INK, '#ffcf2e']) {
        const w = c === INK ? 5.8 : 3.2;
        stroke(g, c, w, (p) => { for (let i = -2; i <= 2; i++) { const u = i * R * 0.36, v = Math.sqrt(Math.max(0, (R - 1) ** 2 - u * u)); p.moveTo(k.cx + u, k.cy - v), p.lineTo(k.cx + u, k.cy + v), p.moveTo(k.cx - v, k.cy + u), p.lineTo(k.cx + v, k.cy + u); } });
      }
      for (const [i, q] of d.gunk.entries()) {
        if (gone.has(i)) continue;
        const a = anchor(i), x = a.x + pull[i].x.v, y = a.y + pull[i].y.v, v = far(x, y, a.x, a.y), tight = clamp(v / (q.need * 0.72)), sh = held === i ? tight * Math.sin(k.t * 60) * 0.8 : 0;
        for (let n = -1; n <= 1; n++) {
          const ox = n * 6, w = 4.6 - tight * 2.6, line = (p) => (p.moveTo(a.x + ox, a.y + 4), p.quadraticCurveTo((a.x + x) / 2 + ox * 0.4, (a.y + y) / 2 + 5 * (1 - tight), x + ox * 0.3, y));
          stroke(g, INK, w + 2.6, line), stroke(g, mix('#6fc24a', '#e8ff9a', tight), w, line);
        }
        shape(g, '#5aa83c', (p) => { for (let n = 0; n < 7; n++) { const b = (n / 7) * TAU; oval(p, a.x + Math.cos(b) * 7, a.y + Math.sin(b) * 5.6, 4.2); } }, 1.3);
        patch(g, '#7dd957', (p) => { for (let n = 0; n < 7; n++) { const b = (n / 7) * TAU; oval(p, a.x + Math.cos(b) * 6.4, a.y + Math.sin(b) * 5 - 0.8, 3.6); } oval(p, a.x, a.y, 5); });
        at(g, x + sh, y, 0.98 + tight * 0.1, q.tilt + Math.sin(k.t * 2 + i) * 0.06, (h) => thing(h, GUNK[q.look], k.t));
      }
      for (const f of flying) if (f.y < k.Y(1.3)) at(g, f.x, f.y, 1.05, f.turn, (h) => thing(h, GUNK[f.look], k.t));
    },
    hint() {
      const i = held >= 0 ? held : d.gunk.findIndex((_, n) => !gone.has(n));
      if (i < 0) return null;
      const a = anchor(i), n = Math.hypot(k.cx - a.x, k.cy - a.y), w = d.gunk[i].need + 5;
      return { k: 'drag', x: a.x, y: a.y, to: [a.x + ((k.cx - a.x) / n) * w, a.y + ((k.cy - a.y) / n) * w] };
    },
  };
}

// ---- Sort the Catch ----------------------------------------------------------------------------------------------------

export function sort(k) {
  const d = k.d, rows = [], x = k.spring(0, 260, 20), y = k.spring(0, 260, 20), sway = [k.spring(0, 260, 11), k.spring(0, 260, 11)], thrown = [];
  let n = 0, held = false, inAt = 0.1, wrong = null;
  const draw = (g, it, t) => (it.junk ? [boot, (q) => sock(q, 1), can, fishbone][it.look](g) : fish(g, it.look, { t })), mid = () => ({ x: k.cx, y: k.Y(0.52) }), speed = () => 5.2 + n * 0.55, side = () => Math.min(40, k.w / 2 - 14.5);
  const ready = () => k.t >= inAt && n < d.items.length && !k.over;
  function send(side) {
    const it = d.items[n], m = mid(), right = side === (it.junk ? 1 : 0);
    held = false;
    if (!right) {
      // The bin does not want fish. The tank does not want boots.
      wrong = side;
      sway[side].kick(-9);
      x.set((side ? 1 : -1) * k.w * 0.3), (x.to = 0), y.set(-6), (y.to = 0);
      return k.oops(k.cx + (side ? 1 : -1) * k.w * 0.32, m.y, { text: it.junk ? 'Yuck!' : 'Hey!', cost: 0.75, sound: it.junk ? 'jobSpit' : 'jobSlap' });
    }
    thrown.push({ it, x: m.x + x.v, y: m.y + y.v, side, at: k.t });
    if (thrown.length > 4) thrown.shift();
    rows.push([side, Math.max(k.ms, rows.length ? rows.at(-1)[1] + 61 : 0)]);
    n++;
    sway[side].kick(8);
    inAt = k.t + 1 / speed();
    x.set(0), y.set(-k.h * 0.34), (y.to = 0);
    k.sound(side ? 'jobClack' : 'jobSplash', { detune: n * 60, volume: 0.8 });
    k.good(k.cx + (side ? 1 : -1) * k.w * 0.34, m.y + 4, { color: side ? ['#fff', C.yellow] : ['#8fe6ff', '#fff'], n: 6 });
    if (n >= d.items.length) k.win({ a: rows });
  }
  return {
    back(g) {
      metal(g, k, '#26538f', { seams: 3 });
      block(g, k.cx - 13, k.y - 6, 26, k.h * 0.64 + 6, 4, '#3a4b6e', { shine: 0.1 });
      for (let i = 0; i < 9; i++) patch(g, 'rgba(255,255,255,.12)', (p) => p.rect(k.cx - 12, k.y + 2 + i * 6, 24, 1.3));
    },
    down(p) {
      if (!ready()) return;
      if (Math.abs(p.x - k.cx) > k.w * 0.24) return send(p.x > k.cx ? 1 : 0);
      held = true;
      k.sound('jobGrab', { volume: 0.6 });
    },
    move(p) {
      if (!held) return;
      x.set(clamp(x.v + p.dx, -k.w, k.w)), y.set(clamp(y.v + p.dy, -20, 24));
      if (Math.abs(x.v) > k.w * 0.23) send(x.v > 0 ? 1 : 0);
    },
    up(p) {
      if (!held) return;
      held = false;
      if (Math.abs(x.v) > 9 || Math.abs(p.dx) > 3) return send(x.v + p.dx > 0 ? 1 : 0);
      (x.to = 0), (y.to = 0);
    },
    draw(g) {
      const m = mid();
      for (const s of [0, 1]) at(g, k.cx + (s ? 1 : -1) * side(), k.Y(0.62), [0.9 + sway[s].v * 0.4, 0.98 - sway[s].v * 0.4], 0, (q) => {
        // Left: a tank for fish. Right: a bin for junk.
        if (s) {
          shape(q, '#8c95ab', (p) => (p.moveTo(-14, -14), p.lineTo(14, -14), p.lineTo(11, 20), p.lineTo(-11, 20), p.closePath()), 1.7);
          patch(q, '#aab5cc', (p) => (p.moveTo(-14, -14), p.lineTo(-6, -14), p.lineTo(-5.4, 20), p.lineTo(-11, 20), p.closePath()));
          stroke(q, 'rgba(7,23,51,.35)', 1.2, (p) => (p.moveTo(-3, -10), p.lineTo(-2.4, 17), p.moveTo(5.4, -10), p.lineTo(4.4, 17)));
          shape(q, '#c9d3e6', (p) => round(p, -16, -18, 32, 5.6, 2), 1.5);
          at(q, 0, 4, 0.72, -0.12, (r) => boot(r));
        } else {
          shape(q, 'rgba(120,225,255,.9)', (p) => round(p, -15, -13, 30, 33, 6), 1.7);
          patch(q, '#2aa5d8', (p) => (p.moveTo(-13.6, -5 + Math.sin(k.t * 3)), p.quadraticCurveTo(-6, -8, 0, -5), p.quadraticCurveTo(7, -2, 13.6, -5 - Math.sin(k.t * 3)), p.lineTo(13.6, 14), p.quadraticCurveTo(13.6, 18.4, 9, 18.4), p.lineTo(-9, 18.4), p.quadraticCurveTo(-13.6, 18.4, -13.6, 14), p.closePath()));
          at(q, Math.sin(k.t * 1.4) * 3, 6, 0.74, 0, (r) => fish(r, 0, { t: k.t }));
          shape(q, C.yellow, (p) => round(p, -17, -17, 34, 5.4, 2), 1.5);
          stroke(q, 'rgba(255,255,255,.75)', 1.4, (p) => (p.moveTo(-10.6, -7), p.lineTo(-10.6, 10)));
        }
      });
      if (n < d.items.length) for (let i = Math.min(2, d.items.length - 1 - n); i >= 1; i--) at(g, k.cx, m.y - 17 * i - 5 * Math.max(0, (inAt - k.t) * speed()), 0.62, 0, (q) => draw(q, d.items[n + i], k.t));
      ball(g, m.x, m.y + 2, 12.8, '#17335f', { line: 1.6, shine: 0.12 });
      patch(g, 'rgba(99,248,229,.18)', (p) => oval(p, m.x, m.y + 1.4, 11, 10.2));
      for (const t of thrown) {
        const u = (k.t - t.at) * 3.4;
        if (u >= 1) continue;
        at(g, lerp(t.x, k.cx + (t.side ? 1 : -1) * side(), u), lerp(t.y, k.Y(0.6), u) - Math.sin(u * Math.PI) * 17, 1 - u * 0.4, (t.side ? 1 : -1) * u * 7, (q) => draw(q, t.it, k.t));
      }
      if (n < d.items.length && !k.over) {
        at(g, m.x + x.v, m.y + y.v, held ? 1.2 : 1.05, x.v * 0.016 + Math.sin(k.t * 5) * 0.05, (q) => draw(q, d.items[n], k.t * 2));
        if (!held && ready() && Math.abs(x.v) < 2) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) stroke(g, `rgba(255,255,255,${0.2 + 0.5 * (((k.t * 1.8 + i * 0.4) % 1))})`, 2, (p) => (p.moveTo(m.x + s * (14.6 + i * 3.4), m.y - 24.4), p.lineTo(m.x + s * (17.4 + i * 3.4), m.y - 21), p.lineTo(m.x + s * (14.6 + i * 3.4), m.y - 17.6)));
      }
    },
    hint() {
      if (n >= d.items.length) return null;
      const m = mid(), s = d.items[n].junk ? 1 : -1;
      return ready() ? { k: 'drag', x: m.x, y: m.y, to: [m.x + s * k.w * 0.3, m.y] } : { k: 'tap', x: m.x, y: m.y, when: false };
    },
  };
}

// ---- Water the Kelp ----------------------------------------------------------------------------------------------------

export function kelp(k) {
  const d = k.d, rows = [], wet = d.pots.map(() => 0), grown = d.pots.map(() => k.spring(0, 170, 9)), full = new Set(), water = k.loop('jobWater');
  let aim = null, spray = 0;
  const pot = (i) => ({ x: k.X(d.pots[i].x), y: k.Y(d.pots[i].row ? 0.44 : 0.86) }), nozzle = () => ({ x: k.X(0.5), y: k.y + 3 });
  return {
    back(g) {
      sea(g, k, { top: '#7be0c2', deep: '#1f7f74', sand: false });
      for (const row of [1, 0]) {
        const y = k.Y(row ? 0.44 : 0.86) + 5;
        block(g, k.x - 4, y, k.w + 8, 6.4, 2, '#d8925a', { lip: 2, shine: 0.3 });
        patch(g, 'rgba(7,23,51,.18)', (p) => p.rect(k.x, y + 6.4, k.w, 3));
      }
      pipe(g, C.coral, 5, [[k.x - 4, k.y + 1], [k.x + k.w + 4, k.y + 1]], []);
    },
    down(p) {
      aim = [p.x, p.y];
    },
    move(p) {
      aim = [p.x, p.y];
    },
    up() {
      aim = null;
    },
    tick(dt) {
      water.set?.({ volume: aim && !k.over ? 0.8 : 0 });
      spray += dt;
      if (!aim || k.over) return;
      if (spray > 0.03) (spray = 0), k.burst(aim[0], aim[1], { n: 2, kind: 'drop', color: ['#8fe6ff', '#fff'], speed: 34, up: 18, gravity: 160, size: 1.9, life: 0.3, spread: 4 });
      for (const [i, q] of d.pots.entries()) {
        const p = pot(i), dx = Math.abs(aim[0] - p.x), dy = aim[1] - p.y;
        if (dx > 10.5 || dy > 14 || dy < -22) continue;
        if (full.has(i)) {
          if (Math.abs(grown[i].speed) < 0.6) grown[i].kick(1.3);
          continue;
        }
        wet[i] += dt;
        if (wet[i] < q.need) continue;
        full.add(i);
        grown[i].to = 1;
        rows.push([i, Math.round(((aim[0] - k.x) / k.w) * 100), Math.max(k.ms, rows.length ? rows.at(-1)[2] + 61 : 0)]);
        k.sound('jobSprout', { detune: rows.length * 100 });
        k.good(p.x, p.y - 12, { color: [C.lime, C.yellow, '#fff'] });
        if (rows.length >= k.steps) return k.win({ a: rows });
      }
    },
    draw(g) {
      const n = nozzle();
      for (const i of [3, 4, 0, 1, 2]) {
        const q = d.pots[i], p = pot(i), v = Math.max(0, grown[i].v), c = [C.coral, C.aqua, C.yellow, C.violet, C.pink][q.look];
        at(g, p.x, p.y, 1, 0, (h) => {
          if (v > 0.03) plant(h, q.look, v, k.t + i);
          else stroke(h, '#8a7a4a', 1.8, (o) => (o.moveTo(0, -7), o.quadraticCurveTo(-1, -12, 3.4 + Math.sin(k.t * 2 + i), -12)));
          shape(h, dark(c, 0.1), (o) => (o.moveTo(-8, -7), o.lineTo(8, -7), o.lineTo(6, 5), o.lineTo(-6, 5), o.closePath()), 1.5);
          patch(h, c, (o) => (o.moveTo(-8, -7), o.lineTo(4, -7), o.lineTo(2.6, 5), o.lineTo(-6, 5), o.closePath()));
          shape(h, light(c, 0.3), (o) => round(o, -9.4, -9, 18.8, 4.4, 1.6), 1.3);
          eyes(h, 0, -0.6, 1.25, 2.7, { mood: full.has(i) ? 'happy' : wet[i] > 0 ? 'calm' : 'scared', look: [0, -0.6] });
          if (!full.has(i)) {
            // Fills up like a glass: how much more water.
            stroke(h, 'rgba(7,23,51,.55)', 3, (o) => (o.moveTo(-6.4, 9), o.lineTo(6.4, 9)));
            if (wet[i] > 0) stroke(h, '#8fe6ff', 1.7, (o) => (o.moveTo(-6.4, 9), o.lineTo(-6.4 + 12.8 * clamp(wet[i] / q.need), 9)));
          }
        });
      }
      const to = aim ?? [k.cx + Math.sin(k.t) * 6, n.y + 24], a = Math.atan2(to[1] - n.y, to[0] - n.x);
      if (aim && !k.over) {
        const bend = (p) => (p.moveTo(n.x + Math.cos(a) * 14, n.y + Math.sin(a) * 14), p.quadraticCurveTo((n.x + to[0]) / 2 + Math.sin(k.t * 20) * 1.2, (n.y + to[1]) / 2 - 3, to[0], to[1]));
        stroke(g, 'rgba(7,60,110,.55)', 8.4, bend), stroke(g, '#55c8f5', 6.2, bend);
        g.setLineDash([4, 5]), (g.lineDashOffset = -k.t * 90);
        stroke(g, '#e3fbff', 2.4, bend);
        g.setLineDash([]);
      }
      at(g, n.x, n.y, 1, a - Math.PI / 2, (q) => (block(q, -4.6, 4, 9.2, 10, 2.4, C.yellow, { line: 1.5 }), shape(q, C.steel, (p) => (p.moveTo(-3.4, 13), p.lineTo(3.4, 13), p.lineTo(4.6, 18), p.lineTo(-4.6, 18), p.closePath()), 1.3)));
      ball(g, n.x, n.y, 6.4, C.coral, { line: 1.5 });
    },
    hint() {
      const left = d.pots.map((_, i) => i).filter((i) => !full.has(i)).sort((a, b) => far(pot(a).x, pot(a).y, ...(aim ?? [k.x, k.Y(1)])) - far(pot(b).x, pot(b).y, ...(aim ?? [k.x, k.Y(1)])))[0];
      return left === undefined ? null : { k: 'follow', x: pot(left).x, y: pot(left).y - 4 };
    },
  };
}
function plant(g, look, v, t) {
  const h = 17 * v, w = Math.sin(t * 2.4) * 1.4, c = ['#ff7f9f', '#ffd23a', '#ff9b3d', '#c77dff', '#5fd8ff'][look];
  stroke(g, INK, 5, (p) => (p.moveTo(0, -7), p.quadraticCurveTo(w, -8 - h * 0.5, w * 1.6, -7 - h))), stroke(g, '#4fbf5b', 2.6, (p) => (p.moveTo(0, -7), p.quadraticCurveTo(w, -8 - h * 0.5, w * 1.6, -7 - h)));
  for (const s of [-1, 1]) at(g, w * 0.7, -9 - h * 0.4, v, s * 0.5, (q) => shape(q, '#6fdc62', (p) => (p.moveTo(0, 0), p.quadraticCurveTo(s * 5, -5, s * 9, -1), p.quadraticCurveTo(s * 5, 2, 0, 0)), 1));
  at(g, w * 1.6, -8 - h, v, t % TAU, (q) => { for (let i = 0; i < 6; i++) at(q, 0, 0, 1, (i / 6) * TAU, (r) => shape(r, c, (p) => oval(p, 0, -4.4, 2.6, 3.4), 0.9)); });
  at(g, w * 1.6, -8 - h, v, 0, (q) => (ball(q, 0, 0, 3.6, '#fff0a8', { line: 1 }), eyes(q, 0, -0.2, 0.75, 1.5, { mood: 'happy' })));
}

// ---- Scrub the Porthole ------------------------------------------------------------------------------------------------

export function scrub(k) {
  const d = k.d, green = algae(d), wiped = green.map(() => false), shrink = green.map(() => 0), total = green.filter(Boolean).length;
  let count = 0, hand = null, foam = [], squeak = 0, wave = 0, seen = 0;
  const R = () => Math.min(k.w, k.h) / 2 - 5, cell = (i) => ({ x: k.cx + (((i % GRID) + 0.5) / (GRID / 2) - 1) * R(), y: k.cy + ((Math.floor(i / GRID) + 0.5) / (GRID / 2) - 1) * R() }), size = () => (R() / GRID) * 2;
  function wipe(x, y) {
    const reach = size() * 1.32;
    for (let i = 0; i < green.length; i++) {
      if (!green[i] || wiped[i]) continue;
      const c = cell(i);
      if (far(c.x, c.y, x, y) > reach) continue;
      wiped[i] = true;
      count++;
      if (++squeak % 5 === 0) k.sound('jobSqueak', { detune: k.random() * 500 - 150, volume: 0.6 });
      if (k.random() < 0.5) foam.push({ x: c.x + k.random() * 4 - 2, y: c.y + k.random() * 4 - 2, r: 1.4 + k.random() * 2.6, at: k.t });
    }
    if (foam.length > 40) foam.splice(0, foam.length - 40);
    const goal = Math.ceil(total * 0.92), steps = Math.floor((count / goal) * k.steps);
    while (k.n < steps && k.n < k.steps) k.good(x, y, { color: ['#fff', '#c9fbf6'], kind: 'bubble', n: 5 });
    if (count >= goal) k.win({ m: mask(wiped) });
  }
  return {
    back(g) {
      metal(g, k, '#3a4a8e', { seams: 2 });
      const r = R();
      shape(g, '#c98516', (p) => oval(p, k.cx, k.cy, r + 4.4), 1.8);
      patch(g, C.yellow, (p) => oval(p, k.cx, k.cy - 0.7, r + 3.6));
      for (let i = 0; i < 8; i++) bolt(g, k.cx + Math.cos((i / 8) * TAU + 0.39) * (r + 2.1), k.cy + Math.sin((i / 8) * TAU + 0.39) * (r + 2.1), 1.5, '#ffe58a', i);
      const v = g.createLinearGradient(0, k.cy - r, 0, k.cy + r);
      v.addColorStop(0, '#59d9ee'), v.addColorStop(0.6, '#1b86c4'), v.addColorStop(1, '#0c4a86');
      shape(g, v, (p) => oval(p, k.cx, k.cy, r), 1.5);
    },
    down(p) {
      hand = [p.x, p.y];
      wipe(p.x, p.y);
    },
    move(p) {
      if (!hand) return;
      const n = Math.min(14, Math.ceil(far(hand[0], hand[1], p.x, p.y) / 4)), a = hand;
      for (let i = 1; i <= n && !k.over; i++) wipe(lerp(a[0], p.x, i / n), lerp(a[1], p.y, i / n));
      hand = [p.x, p.y];
    },
    up() {
      hand = null;
    },
    tick(dt) {
      for (let i = 0; i < shrink.length; i++) if ((wiped[i] || (k.over && green[i])) && shrink[i] < 1) shrink[i] = Math.min(1, shrink[i] + dt * 5);
      foam = foam.filter((f) => k.t - f.at < 0.9);
      seen += ((count / total) - seen) * Math.min(1, dt * 5);
      wave = count > total * 0.45 ? Math.min(1, wave + dt * 1.4) : 0;
    },
    draw(g) {
      const r = R(), s = size();
      g.save();
      g.beginPath(), oval(g, k.cx, k.cy, r - 0.8), g.clip();
      for (const [u, w] of [[-0.6, 0.2], [0.1, 0.34]]) patch(g, 'rgba(255,255,255,.16)', (p) => (p.moveTo(k.cx + u * r, k.cy - r), p.lineTo(k.cx + (u + w) * r, k.cy - r), p.lineTo(k.cx + (u + w + 0.6) * r, k.cy + r), p.lineTo(k.cx + (u + 0.3) * r, k.cy + r), p.closePath()));
      patch(g, '#0b3f6f', (p) => (p.moveTo(k.cx - r, k.cy + r), p.lineTo(k.cx - r, k.cy + r * 0.62), p.quadraticCurveTo(k.cx - r * 0.4, k.cy + r * 0.4, k.cx, k.cy + r * 0.66), p.quadraticCurveTo(k.cx + r * 0.5, k.cy + r * 0.86, k.cx + r, k.cy + r * 0.5), p.lineTo(k.cx + r, k.cy + r), p.closePath()));
      at(g, k.cx + Math.sin(k.t * 0.8) * 3, k.cy + Math.sin(k.t * 1.3) * 2 - 1, (r / 36) * 1.02, Math.sin(k.t * 0.9) * 0.05, (q) => whale(q, { t: k.t, wave: k.over ? 1 : wave }));
      // The slime: ink first, then colour, so all blobs melt into one.
      const cells = [];
      for (let i = 0; i < green.length; i++) if (green[i] && shrink[i] < 1) { const c = cell(i), v = (i * 37) % 7; cells.push([c.x + (v - 3) * 0.3, c.y + (((i * 53) % 7) - 3) * 0.3, s * (0.78 + v * 0.02) * (1 - smooth(shrink[i])), v]); }
      patch(g, INK, (p) => { for (const c of cells) if (c[2] > 0.4) oval(p, c[0], c[1], c[2] + 1.5); });
      patch(g, '#3f9b46', (p) => { for (const c of cells) if (c[2] > 0.4) oval(p, c[0], c[1], c[2]); });
      patch(g, '#63c84f', (p) => { for (const c of cells) if (c[2] > 0.8) oval(p, c[0] - 0.4, c[1] - 1, c[2] * 0.8); });
      patch(g, '#a5ec6c', (p) => { for (const c of cells) if (c[3] % 3 === 0 && c[2] > 1) oval(p, c[0] - 1.4, c[1] - 2, c[2] * 0.2, c[2] * 0.13); });
      patch(g, '#2f7d3b', (p) => { for (const c of cells) if (c[3] === 4 && c[2] > 1) oval(p, c[0] + 1.4, c[1] + 1.2, c[2] * 0.17); });
      for (const f of foam) { const u = (k.t - f.at) / 0.9; g.globalAlpha = 1 - u; shape(g, '#fff', (p) => oval(p, f.x, f.y + u * 5, f.r * (1 - u * 0.4)), 0.5); g.globalAlpha = 1; }
      patch(g, 'rgba(255,255,255,.14)', (p) => (p.moveTo(k.cx - r * 0.8, k.cy + r * 0.5), p.lineTo(k.cx + r * 0.1, k.cy - r), p.lineTo(k.cx + r * 0.4, k.cy - r * 0.92), p.lineTo(k.cx - r * 0.5, k.cy + r * 0.8), p.closePath()));
      g.restore();
      const [x, y] = hand ?? [k.cx + r * 0.86, k.cy + r * 0.86];
      if (!k.over) at(g, x, y, hand ? 1.08 : 0.95, hand ? Math.sin(k.t * 20) * 0.08 : -0.3, (q) => {
        block(q, -11, -7.4, 22, 15.6, 4, '#ffd23a', { line: 1.6 });
        patch(q, '#e8a81e', (p) => (oval(p, -5.6, -1, 1.5, 1.2), oval(p, 3.4, 1.6, 1.8, 1.4), oval(p, 6.6, -3, 1.2, 0.9), oval(p, -1.8, 3.4, 1, 0.8)));
        shape(q, '#4fbf7b', (p) => round(p, -11, -7.4, 22, 4.4, 2), 1.1);
      });
    },
    hint() {
      let best = null, v = 1e9;
      const [x, y] = hand ?? [k.cx - 20, k.cy - 20];
      for (let i = 0; i < green.length; i++) if (green[i] && !wiped[i]) { const c = cell(i), w = far(c.x, c.y, x, y); if (w < v) (v = w), (best = c); }
      return best && { k: 'follow', x: best.x, y: best.y };
    },
  };
}

// ---- Aim the Dish ------------------------------------------------------------------------------------------------------

export function dish(k) {
  const d = k.d, rows = [], ring = { x: 0, y: 0 }, tone = k.loop('jobSignal'), pop = k.spring(0, 260, 12);
  let on = 0, last = -1e9, hand = null;
  const aimed = () => { const s = satellite(d, k.ms / 1000); return Math.hypot(s.x - ring.x, s.y - ring.y); }, center = () => ({ x: k.cx, y: k.cy - 3 });
  return {
    back(g) {
      fill(g, k, down(g, k, ['#141c52', '#2b2f86', '#5a3f9e']));
      for (let i = 0; i < 52; i++) { const u = (i * 0.7548 + 0.11) % 1, v = (i * 0.5698 + 0.31) % 1; patch(g, i % 5 ? 'rgba(255,255,255,.55)' : '#ffe58a', (p) => oval(p, k.X(u), k.Y(v), i % 7 ? 0.55 : 1)); }
      ball(g, k.X(0.84), k.Y(0.2), 8, '#ffd9a0', { line: 1.4 });
      patch(g, 'rgba(200,120,60,.4)', (p) => (oval(p, k.X(0.84) - 2, k.Y(0.2) - 1, 2), oval(p, k.X(0.84) + 3, k.Y(0.2) + 2.6, 1.4)));
      patch(g, '#0f2a52', (p) => (p.moveTo(k.x - 1, k.Y(1.02)), p.lineTo(k.x - 1, k.Y(0.9)), p.quadraticCurveTo(k.X(0.3), k.Y(0.84), k.X(0.5), k.Y(0.9)), p.quadraticCurveTo(k.X(0.8), k.Y(0.98), k.X(1.02), k.Y(0.88)), p.lineTo(k.X(1.02), k.Y(1.02)), p.closePath()));
    },
    down(p) {
      hand = p;
      // A finger would hide the satellite, so touch moves the ring from anywhere. The mouse simply points.
      if (!p.touch) this.hover(p);
    },
    move(p) {
      hand = p;
      if (!p.touch) return this.hover(p);
      (ring.x = clamp(ring.x + p.dx * 1.15, -k.w / 2 + 6, k.w / 2 - 6)), (ring.y = clamp(ring.y + p.dy * 1.15, -k.h / 2 + 6, k.h / 2 - 4));
    },
    hover(p) {
      if (k.lock) return;
      const c = center();
      (ring.x = clamp(p.x - c.x, -k.w / 2 + 6, k.w / 2 - 6)), (ring.y = clamp(p.y - c.y, -k.h / 2 + 6, k.h / 2 - 4));
    },
    up() {
      hand = null;
    },
    tick(dt) {
      if (k.over) return;
      const good = aimed() < 14.5;
      on = good ? on + dt : 0;
      tone.set?.({ volume: good ? 0.5 : 0.16, rate: good ? 1 + rows.length * 0.05 : 0.6 });
      if (!good || on < 0.12 || k.ms - last < 335) return;
      last = k.ms;
      rows.push([k.ms, Math.round(ring.x), Math.round(ring.y)]);
      pop.kick(3);
      const c = center();
      if (rows.length % 3 === 0) k.good(c.x + ring.x, c.y + ring.y, { color: [C.aqua, '#fff', C.yellow] });
      else k.sound('jobPing', { detune: rows.length * 70, volume: 0.5 });
      if (rows.length >= 12) k.win({ a: rows });
    },
    draw(g) {
      const c = center(), s = satellite(d, k.ms / 1000), good = aimed() < 14.5, x = c.x + s.x, y = c.y + s.y, rx = c.x + ring.x, ry = c.y + ring.y, bx = k.cx, by = k.Y(1) - 5, a = Math.atan2(ry - by, rx - bx);
      patch(g, good ? 'rgba(99,248,229,.26)' : 'rgba(255,255,255,.1)', (p) => (p.moveTo(bx, by - 6), p.lineTo(rx + Math.cos(a + Math.PI / 2) * 12, ry + Math.sin(a + Math.PI / 2) * 12), p.lineTo(rx + Math.cos(a - Math.PI / 2) * 12, ry + Math.sin(a - Math.PI / 2) * 12), p.closePath()));
      at(g, x, y, 1 + pop.v * 0.4, Math.sin(k.t * 1.4) * 0.3, (q) => {
        for (const n of [-1, 1]) shape(q, '#3f7ddb', (p) => round(p, n * 11 - 5.6, -3.4, 11.2, 6.8, 1), 1.2), stroke(q, '#a8cdff', 0.7, (p) => (p.moveTo(n * 11 - 5, 0), p.lineTo(n * 11 + 5, 0), p.moveTo(n * 11 - 1.6, -3), p.lineTo(n * 11 - 1.6, 3), p.moveTo(n * 11 + 2, -3), p.lineTo(n * 11 + 2, 3)));
        stroke(q, INK, 1.4, (p) => (p.moveTo(0, -5), p.lineTo(2.4, -10)));
        ball(q, 2.6, -10.6, 1.5, good ? C.lime : C.red, { line: 0.8 });
        block(q, -5, -5.4, 10, 10.8, 3, '#f4f3fc', { line: 1.4 });
        eyes(q, 0, -0.6, 1.4, 2.4, { mood: good ? 'happy' : 'calm', look: [ring.x > s.x ? 0.8 : -0.8, 0] });
      });
      const size = 13.6 + (good ? Math.sin(k.t * 12) * 0.5 : 0);
      stroke(g, INK, 5, (p) => oval(p, rx, ry, size)), stroke(g, good ? C.lime : C.yellow, 2.8, (p) => oval(p, rx, ry, size));
      for (let i = 0; i < 4; i++) stroke(g, INK, 3.4, (p) => { const w = (i / 4) * TAU; p.moveTo(rx + Math.cos(w) * (size + 1), ry + Math.sin(w) * (size + 1)), p.lineTo(rx + Math.cos(w) * (size + 4.4), ry + Math.sin(w) * (size + 4.4)); }), stroke(g, good ? C.lime : C.yellow, 1.6, (p) => { const w = (i / 4) * TAU; p.moveTo(rx + Math.cos(w) * (size + 1), ry + Math.sin(w) * (size + 1)), p.lineTo(rx + Math.cos(w) * (size + 4.4), ry + Math.sin(w) * (size + 4.4)); });
      if (rows.length) stroke(g, '#fff', 1.7, (p) => p.arc(rx, ry, size + 2.7, -Math.PI / 2, -Math.PI / 2 + (rows.length / 12) * TAU));
      // The dish itself turns after the ring.
      block(g, bx - 7, by - 1, 14, 9, 2, C.coral, { line: 1.5 });
      at(g, bx, by - 3, 1, a + Math.PI / 2, (q) => (shape(q, '#e6eefc', (p) => (p.moveTo(-12, -4), p.quadraticCurveTo(0, 9, 12, -4), p.quadraticCurveTo(0, -1, -12, -4)), 1.5), stroke(q, INK, 1.6, (p) => (p.moveTo(0, 0), p.lineTo(0, -10))), ball(q, 0, -10.6, 2, good ? C.lime : C.yellow, { line: 0.9 })));
    },
    hint() {
      const c = center(), s = satellite(d, k.ms / 1000);
      // Touch moves the ring as far as the finger moves, so the finger has to go from where it is.
      return hand?.touch ? { k: 'follow', x: hand.x + (s.x - ring.x) / 1.15, y: hand.y + (s.y - ring.y) / 1.15 } : { k: 'follow', x: c.x + s.x, y: c.y + s.y };
    },
  };
}

// ---- Cook the Noodles --------------------------------------------------------------------------------------------------

export function noodles(k) {
  const d = k.d, rows = [], flying = [], bowls = d.shelf.map(() => k.spring(0, 320, 11)), pot = k.spring(0, 200, 9), boil = k.loop('jobBoil', { volume: 0.3 });
  let n = 0, fire = 0, flip = 0, grab = null;
  const slotH = () => Math.min(20, k.h * 0.2), slot = (i) => ({ x: k.X(((i % 3) + 0.5) / 3), y: k.Y(1) - slotH() * (i < 3 ? 1.52 : 0.52) }), potAt = () => ({ x: k.cx, y: k.y + 16 + (k.h - 16 - slotH() * 2) * 0.62 });
  function toss() {
    if (flip) return;
    flip = 0.001;
    rows.push([9, Math.max(k.ms, rows.at(-1)[1] + 61)]);
    pot.kick(-8);
    k.sound('jobToss');
  }
  return {
    back(g) {
      fill(g, k, down(g, k, ['#ffe3a8', '#ffb36b']));
      for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) patch(g, (i + j) % 2 ? 'rgba(255,255,255,.3)' : 'rgba(210,110,50,.12)', (p) => p.rect(k.X(i / 9) + 0.4, k.y + j * 10 + 0.4, k.w / 9 - 0.8, 9.2));
      block(g, k.x - 3, k.Y(1) - slotH() * 2 - 2.6, k.w + 6, slotH() * 2 + 8, 3, '#c96a3e', { lip: 2, shine: 0.2 });
      for (let i = 0; i < 6; i++) { const s = slot(i); shape(g, '#8f4326', (p) => round(p, s.x - k.w / 6 + 1.6, s.y - slotH() / 2 + 1, k.w / 3 - 3.2, slotH() - 2, 3.4), 0.9); }
      // Stove
      const p0 = potAt();
      block(g, p0.x - 21, p0.y + 13, 42, 7, 2.4, '#5b6b8c', { lip: 1.6 });
    },
    down(p) {
      if (n >= 5) {
        if (far(p.x, p.y, potAt().x, potAt().y) < 26) grab = p;
        return;
      }
      const i = d.shelf.map((_, j) => j).find((j) => Math.abs(slot(j).x - p.x) < k.w / 6 && Math.abs(slot(j).y - p.y) < slotH() / 2 + 1);
      if (i === undefined) return;
      const id = d.shelf[i], s = slot(i), to = potAt(), ok = id === d.ticket[n];
      bowls[i].kick(-7);
      flying.push({ id, x: s.x, y: s.y, tx: to.x, ty: to.y - 8, at: k.t, ok });
      if (!ok) {
        // The pot has taste. It burps fire.
        k.after(0.26, () => ((fire = 0.7), pot.kick(9), k.sound('jobBurp')));
        return k.oops(s.x, s.y, { cost: 0.95, sound: 'jobNope', stars: 0 });
      }
      rows.push([id, Math.max(k.ms, rows.length ? rows.at(-1)[1] + 61 : 0)]);
      n++;
      const now = n;
      k.after(0.24, () => {
        pot.kick(5);
        k.sound('jobPlop', { detune: now * 60 });
        k.good(to.x, to.y - 8, { color: ['#ffd05c', '#fff', C.coral], n: 7 });
      });
    },
    move(p) {
      if (grab && grab.y - p.y > 7) (grab = null), toss();
    },
    up() {
      if (grab) (grab = null), toss();
    },
    tick(dt) {
      fire = Math.max(0, fire - dt);
      while (flying.length && k.t - flying[0].at > 0.8) flying.shift();
      if (!flip || k.over) return;
      flip += dt / 0.62;
      if (flip < 1) return;
      flip = 1;
      pot.kick(7);
      k.sound('jobPlop', { detune: 700 });
      k.good(potAt().x, potAt().y - 8, { color: ['#ffd05c', '#fff', C.yellow], n: 14 });
      k.win({ a: rows });
    },
    draw(g) {
      const p0 = potAt();
      // The ticket
      block(g, k.cx - 37, k.y + 1.6, 74, 15.4, 2, '#fff8e6', { lip: 1.4, shine: 0 });
      for (let i = 0; i < 5; i++) {
        const x = k.cx - 29.6 + i * 14.8, now = i === n && !k.over;
        if (now) shape(g, C.yellow, (p) => round(p, x - 7, k.y + 2.6, 14, 12.6, 3), 1), at(g, x, k.y + 21.4 + Math.sin(k.t * 8) * 0.9, 1, 0, (q) => shape(q, C.coral, (p) => (p.moveTo(-3.4, 2.4), p.lineTo(0, -2.6), p.lineTo(3.4, 2.4), p.closePath()), 1));
        g.globalAlpha = i < n ? 0.35 : 1;
        at(g, x, k.y + 8.8, now ? 0.62 + Math.sin(k.t * 8) * 0.03 : 0.52, 0, (q) => food(q, FOOD[d.ticket[i]]));
        g.globalAlpha = 1;
        if (i < n) stroke(g, C.leaf, 2, (p) => (p.moveTo(x - 3.4, k.y + 9), p.lineTo(x - 0.8, k.y + 11.8), p.lineTo(x + 4, k.y + 5.6)));
      }
      // Pot with a face
      const lift = flip && !k.over ? Math.sin(Math.min(1, flip) * Math.PI) : 0;
      for (let i = 0; i < 3; i++) patch(g, i % 2 ? '#fff36b' : '#ff8a3c', (p) => { const x = p0.x - 10 + i * 10, h = 5 + Math.sin(k.t * 11 + i * 2) * 1.6; p.moveTo(x - 3.4, p0.y + 13.4), p.quadraticCurveTo(x - 2, p0.y + 10, x, p0.y + 13 - h), p.quadraticCurveTo(x + 2, p0.y + 10, x + 3.4, p0.y + 13.4), p.closePath(); });
      at(g, p0.x, p0.y - lift * 5, [1 + pot.v * 0.28, 1 - pot.v * 0.28], lift * -0.2, (q) => {
        for (const s of [-1, 1]) stroke(q, INK, 5.4, (p) => p.arc(s * 20, -1.4, 4, 0, TAU)), stroke(q, C.yellow, 2.6, (p) => p.arc(s * 20, -1.4, 4, 0, TAU));
        shape(q, dark(C.red, 0.12), (p) => (p.moveTo(-19, -9), p.lineTo(19, -9), p.bezierCurveTo(19, 13, 12, 13, 0, 13), p.bezierCurveTo(-12, 13, -19, 13, -19, -9)), 1.7);
        patch(q, C.red, (p) => (p.moveTo(-17.6, -8), p.lineTo(13, -8), p.bezierCurveTo(13, 9, 6, 10.4, -3, 10.4), p.bezierCurveTo(-13, 10.4, -17.6, 8, -17.6, -8)));
        patch(q, 'rgba(255,255,255,.35)', (p) => oval(p, -12.4, -1.6, 1.8, 5, 0.1));
        shape(q, '#7a3b1a', (p) => oval(p, 0, -9, 19, 4.6), 1.6);
        patch(q, '#ffb94a', (p) => oval(p, 0, -8.4, 16.8, 3.4));
        for (let i = 0; i < Math.min(n, 5) && !lift; i++) at(q, -11 + i * 5.5, -10 + Math.sin(k.t * 3 + i) * 0.7, 0.36, i, (r) => food(r, FOOD[d.ticket[i]]));
        for (let i = 0; i < 3; i++) stroke(q, 'rgba(255,255,255,.8)', 0.7, (p) => oval(p, -8 + i * 8, -8.4, 1 + ((k.t * 1.8 + i * 0.4) % 1) * 1.8));
        eyes(q, 0, 0.6, 2, 5.4, { mood: fire > 0 ? 'mad' : k.over ? 'happy' : 'calm', look: [Math.sin(k.t), -0.6] });
        fire > 0 ? shape(q, '#7c1b38', (p) => oval(p, 0, 7, 3, 2.4), 0.8) : stroke(q, INK, 1.2, (p) => p.arc(0, 3.6, 3, 0.5, Math.PI - 0.5));
      });
      if (lift) for (let i = 0; i < 5; i++) at(g, p0.x - 9 + i * 4.5, p0.y - 14 - lift * (25 + (i % 3) * 5), 0.66, flip * 9 + i, (q) => food(q, FOOD[d.ticket[i]]));
      if (fire > 0) for (let i = 0; i < 5; i++) patch(g, ['#ff5a3c', '#ff9b3d', '#fff36b'][i % 3], (p) => oval(p, p0.x + (i - 2) * 4 + Math.sin(k.t * 30 + i) * 2, p0.y - 16 - i * 3.6 * fire, 7 - i));
      for (const [i, id] of d.shelf.entries()) {
        const s = slot(i), used = d.ticket.slice(0, n).includes(id), b = bowls[i];
        at(g, s.x, s.y, [1 + b.v * 0.3, 1 - b.v * 0.3], 0, (q) => {
          shape(q, used ? '#9b6a55' : C.aqua, (p) => (p.moveTo(-11, -0.6), p.lineTo(11, -0.6), p.bezierCurveTo(10, 8, 5, 7.6, 0, 7.6), p.bezierCurveTo(-5, 7.6, -10, 8, -11, -0.6)), 1.3);
          if (!used) patch(q, 'rgba(255,255,255,.4)', (p) => oval(p, -5.6, 3, 1.3, 2.4, 0.3)), at(q, 0, -1.6, 0.74, 0, (r) => food(r, FOOD[id]));
        });
      }
      for (const f of flying) {
        const u = (k.t - f.at) / 0.24;
        if (u < 1) at(g, lerp(f.x, f.tx, u), lerp(f.y, f.ty, u) - Math.sin(u * Math.PI) * 16, 0.85, u * 6, (q) => food(q, FOOD[f.id]));
        else if (!f.ok) at(g, f.tx + (u - 1) * 13, f.ty - Math.sin((u - 1) * 1.3) * 26, 0.85, u * 7, (q) => food(q, FOOD[f.id]));
      }
      if (n >= 5 && !flip) for (let i = 0; i < 3; i++) stroke(g, `rgba(255,255,255,${0.35 + 0.6 * ((k.t * 1.8 + i * 0.33) % 1)})`, 3, (p) => (p.moveTo(p0.x - 6, p0.y - 18 - i * 5), p.lineTo(p0.x, p0.y - 23 - i * 5), p.lineTo(p0.x + 6, p0.y - 18 - i * 5)));
    },
    hint() {
      if (n >= 5) return flip ? null : { k: 'drag', x: potAt().x, y: potAt().y, to: [potAt().x, potAt().y - 22] };
      const s = slot(d.shelf.indexOf(d.ticket[n]));
      return { k: 'tap', x: s.x, y: s.y };
    },
  };
}
export { monitor, shine, hazard, duck, axo, label, back, can };
