// The engine under every job panel: stage, pointer, springs, sparkles, the note scale, the helping glove and the little party at the end.
// No DOM in here. panel.js puts a play on a canvas, test/unit/jobs.test.mjs lets a robot play it by following the glove. Owner: jobs.
//
//   const play = createPlay(make, options)    make(k) builds one game: { back(g), draw(g), tick(dt), down(p), move(p), up(p), hover(p), hint() }, everything optional but draw
//   play.resize(px, px)  play.tick(seconds)  play.draw(ctx)  play.point('down'|'move'|'up'|'hover', id, px, px, touch)
//
// Units: the short side of the stage is 100, the long side at most 150. A game lives in the window of a toy machine: k.x k.y k.w k.h, k.X(0..1), k.Y(0..1).
// Everything smaller than 17 units is less than 48 CSS pixels on the smallest panel (280 x 280): do not make it a target.
import { C, INK, TAU, at, shape, patch, stroke, round, oval, ball, bolt, glove, eyes, dark, light, mix, starPath } from './art.js';

/** Semitones of the steps, one after the other. Every finished step is one note higher. */
export const SCALE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24];
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => (k = clamp(k)) * k * (3 - 2 * k);
/** 0..1 with a jump over the goal. */
export const back = (k) => 1 + 2.6 * (clamp(k) - 1) ** 3 + 1.6 * (clamp(k) - 1) ** 2;
export const far = (a, b, c, d) => Math.hypot(a - c, b - d);
export const FONT = '"Lilita One", "Nunito", "Arial Rounded MT Bold", system-ui, sans-serif';
/** Text with an ink line. */
export function label(g, text, x, y, size, color = '#fff', { align = 'center', line = 0.24 } = {}) {
  g.font = `900 ${size}px ${FONT}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  if (line) {
    g.lineJoin = 'round';
    g.lineWidth = size * line;
    g.strokeStyle = INK;
    g.strokeText(text, x, y);
  }
  g.fillStyle = color;
  g.fillText(text, x, y);
}

/** Colours of the machine around the window. */
export const CASES = { yellow: ['#ffcb2b', '#ff8f3a'], aqua: ['#3fd6d2', '#ffcf2e'], coral: ['#ff7a66', '#ffcf2e'], lime: ['#8fdc52', '#ffcf2e'], violet: ['#a184ff', '#4fe3e0'], steel: ['#8fb0d8', '#ffcf2e'] };
const SPARKS = 90;

/**
 * @param {(k:any) => any} make
 * @param {{steps?:number, min?:number, deal?:any, look?:string, calm?:boolean, touch?:boolean, sound?:any, step?:(n:number) => void, done?:(proof:any) => void, verify?:(proof:any) => boolean, lamps?:boolean, random?:() => number}} o
 */
export function createPlay(make, o) {
  const springs = new Set(), timers = [], sparks = [], floats = [], loops = [], random = o.random ?? Math.random;
  let game, scale = 1, ox = 0, oy = 0, idle = 0, touched = false, hintAge = 0, end = null, closed = false, pointer = null, dizzy = 0;

  const k = {
    d: o.deal, calm: !!o.calm, touch: !!o.touch, random, steps: o.steps ?? 1, n: 0, t: 0, over: false, lock: 0, x: 5, y: 13, w: 90, h: 81, W: 100, H: 100,
    /** Colour of my axolotl, index into COLORS. */
    color: 0, look: o.look ?? 'yellow',
    /** Milliseconds since the panel opened, for proofs. */
    get ms() {
      return Math.round(k.t * 1000);
    },
    X: (u) => k.x + k.w * u, Y: (v) => k.y + k.h * v,
    get cx() {
      return k.x + k.w / 2;
    },
    get cy() {
      return k.y + k.h / 2;
    },
    spring(v = 0, stiff = 300, damp = 15) {
      const s = { v, to: v, speed: 0, stiff, damp, kick: (n) => ((s.speed += n), s), set: (n) => ((s.v = s.to = n), (s.speed = 0), s) };
      springs.add(s);
      return s;
    },
    /** Scale pair for at(): squashes without changing the size. */
    squash: (s, size = 1) => [size * (1 + s.v), size * (1 - s.v)],
    after: (seconds, fn) => void timers.push({ at: k.t + seconds, fn }),
    sound: (name, options) => o.sound?.play?.(name, options),
    /** A sound that goes on until the panel closes. */
    loop(name, options) {
      const h = o.sound?.play?.(name, { loop: true, volume: 0, ...options }) ?? { set() {}, stop() {} };
      loops.push(h);
      return h;
    },
    burst(x, y, { n = 8, color = C.yellow, kind = 'star', speed = 52, gravity = 95, size = 2.5, life = 0.6, up = 0, spread = 2 } = {}) {
      const list = Array.isArray(color) ? color : [color];
      for (let i = 0; i < (k.calm ? Math.ceil(n / 2) : n); i++) {
        if (sparks.length >= SPARKS) sparks.shift();
        const a = random() * TAU, v = speed * (0.45 + random() * 0.65);
        sparks.push({ x: x + Math.cos(a) * spread, y: y + Math.sin(a) * spread, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, gravity, size: size * (0.7 + random() * 0.6), life: life * (0.7 + random() * 0.5), age: 0, kind, color: list[(random() * list.length) | 0], turn: random() * TAU, spin: (random() - 0.5) * 11 });
      }
    },
    ring: (x, y, size = 16, color = C.yellow, life = 0.36) => void (sparks.length < SPARKS && sparks.push({ x, y, vx: 0, vy: 0, gravity: 0, size, life, age: 0, kind: 'ring', color, turn: 0, spin: 0 })),
    say: (text, x, y, color = '#fff', size = 9) => void floats.push({ text, x: clamp(x, k.x + size * text.length * 0.3, k.x + k.w - size * text.length * 0.3), y, color, size, age: 0 }),
    /** One step is done. */
    good(x = k.cx, y = k.cy, { color = [C.yellow, C.aqua, '#fff'], n = 9, kind = 'star', quiet = false } = {}) {
      if (k.over || k.n >= k.steps) return;
      k.n++;
      lamps[k.n - 1]?.kick(9);
      machine.kick(0.5);
      k.burst(x, y, { n, color, kind });
      k.ring(x, y, 15, Array.isArray(color) ? color[0] : color);
      if (!quiet) k.sound('jobNote', { detune: SCALE[Math.min(k.n, SCALE.length) - 1] * 100, vary: false });
      o.step?.(k.n);
    },
    /** Lamps go out again (the heartbeat was wrong). */
    undo(n) {
      if (k.over) return;
      k.n = clamp(n, 0, k.steps);
      o.step?.(k.n);
    },
    /** Something funny went wrong. It costs a moment, never the job. */
    oops(x = k.cx, y = k.cy, { text = '', cost = 0.8, sound = 'jobOops', stars = 6 } = {}) {
      k.lock = Math.max(k.lock, cost);
      shake.kick(k.calm ? 18 : 60);
      if (stars) k.burst(x, y, { n: stars, color: ['#fff', C.coral], kind: 'star', speed: 40 });
      if (text) k.say(text, x, y - 6, C.coral, 10);
      if (sound) k.sound(sound);
    },
    /** All steps are done. The panel says thank you, then the answer goes to the host. */
    win(proof) {
      if (k.over) return;
      k.over = true;
      pointer = null;
      end = { proof, at: k.t, sent: false };
      for (const h of loops) h.stop?.(0.2);
      k.sound('jobDone', { vary: false, detune: (o.tune ?? 0) * 100 });
      k.burst(k.cx, k.cy, { n: k.calm ? 10 : 26, kind: 'confetti', color: [C.yellow, C.aqua, C.coral, C.lime, '#fff'], speed: 85, gravity: 120, life: 1, size: 3 });
      k.ring(k.cx, k.cy, 40, '#fff', 0.45);
      k.ring(k.cx, k.cy, 58, C.yellow, 0.6);
      medal.to = 1;
    },
    get dizzy() {
      return dizzy;
    },
  };
  const lamps = Array.from({ length: k.steps }, () => k.spring(0, 420, 14)), machine = k.spring(0, 260, 13), shake = k.spring(0, 900, 16), medal = k.spring(0, 190, 13);
  game = make(k);

  function resize(width, height) {
    const r = clamp(width / Math.max(1, height), 1 / 1.5, 1.5);
    k.W = r >= 1 ? 100 * r : 100;
    k.H = r >= 1 ? 100 : 100 / r;
    scale = Math.min(width / k.W, height / k.H);
    ox = (width - k.W * scale) / 2;
    oy = (height - k.H * scale) / 2;
    Object.assign(k, { x: 5, y: 13, w: k.W - 10, h: k.H - 18.5 });
    game.resize?.();
  }
  resize(390, 390);

  function tick(dt) {
    if (closed) return;
    dt = Math.min(dt, 0.1);
    k.t += dt;
    k.lock = Math.max(0, k.lock - dt);
    dizzy = clamp(dizzy + (k.lock > 0 ? dt * 8 : -dt * 5));
    for (let left = dt; left > 0; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120);
      for (const s of springs) {
        s.speed += ((s.to - s.v) * s.stiff - s.speed * s.damp) * h;
        s.v += s.speed * h;
      }
    }
    for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= k.t) timers.splice(i, 1)[0].fn();
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.age += dt;
      s.vy += s.gravity * dt;
      s.vx *= 1 - dt * 1.4;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.turn += s.spin * dt;
      if (s.age >= s.life) sparks.splice(i, 1);
    }
    for (let i = floats.length - 1; i >= 0; i--) if ((floats[i].age += dt) > 0.95) floats.splice(i, 1);
    idle = pointer ? 0 : idle + dt;
    hintAge = !k.over && !k.lock && idle > (touched ? 2.6 : 0.7) ? hintAge + dt : 0;
    game.tick?.(dt);
    if (!end || end.sent) return;
    // The host refuses answers that come faster than anybody could play.
    if (k.t < end.at + 0.8 || k.t < (o.min ?? 0) + 0.12) return;
    end.sent = true;
    if (o.verify && !o.verify(end.proof)) {
      // Cannot happen when a game follows its own rules. If it does: start again instead of being stuck.
      console.warn('Undertow: the answer of a job was not complete, starting again');
      Object.assign(k, { over: false, n: 0 });
      end = null;
      medal.set(0);
      o.step?.(0);
      game = make(k);
      return;
    }
    o.done?.(end.proof);
  }

  /** A finger or the mouse, in CSS pixels of the canvas. */
  function point(type, id, px, py, touch = false) {
    if (closed || k.over) return;
    const p = { x: (px - ox) / scale, y: (py - oy) / scale, id, touch, dx: 0, dy: 0 };
    if (type === 'hover') return void game.hover?.(p);
    if (type === 'down') {
      touched = true;
      idle = hintAge = 0;
      if (k.lock > 0) return;
      k.ring(p.x, p.y, 6, 'rgba(255,255,255,.7)', 0.22);
      if (game.multi) return void game.down?.(p);
      if (pointer) return;
      pointer = p;
      return void game.down?.(p);
    }
    if (game.multi || pointer?.id !== id) return;
    p.dx = p.x - pointer.x;
    p.dy = p.y - pointer.y;
    pointer = p;
    if (type === 'move') game.move?.(p);
    else (pointer = null), game.up?.(p);
  }

  // ---- drawing -------------------------------------------------------------------------------------------------------

  /** The toy machine around the window. Never changes, so panel.js keeps it as a picture. */
  function paintCase(g) {
    const [color, trim] = CASES[k.look] ?? CASES.yellow, { W, H } = k, hole = (p) => round(p, k.x, k.y, k.w, k.h, 6);
    g.beginPath();
    g.rect(-60, -60, W + 120, H + 120);
    hole(g);
    g.fillStyle = dark(color, 0.3);
    g.fill('evenodd');
    g.beginPath();
    round(g, 0.6, 0.6, W - 1.2, H - 3.4, 8);
    hole(g);
    g.fillStyle = color;
    g.fill('evenodd');
    patch(g, light(color, 0.55), (p) => round(p, 5, 1.9, W - 10, 1.5, 0.7));
    // Rim of the window: ink, a coloured lip, ink again.
    stroke(g, INK, 4.6, hole);
    stroke(g, trim, 2.2, hole);
    stroke(g, 'rgba(255,255,255,.5)', 0.7, (p) => (p.moveTo(k.x + 7, k.y - 0.6), p.lineTo(k.x + k.w * 0.45, k.y - 0.6)));
    for (const [x, y] of [[6.2, 6.8], [W - 6.2, 6.8]]) bolt(g, x, y, 2.3, light(color, 0.35), x * 0.7);
    if (o.lamps === false || k.steps > 12) return;
    const w = k.steps * 6.6 + 4;
    shape(g, '#10264d', (p) => round(p, W / 2 - w / 2, 2.6, w, 8, 4), 1.1);
  }
  function paintLamps(g) {
    if (o.lamps === false || k.steps > 12) return;
    const glow = k.over ? 0.5 + 0.5 * Math.sin(k.t * 18) : 0;
    for (let i = 0; i < k.steps; i++) {
      const on = i < k.n, x = k.W / 2 + (i - (k.steps - 1) / 2) * 6.6, s = lamps[i];
      if (on) patch(g, 'rgba(255,240,140,.35)', (p) => oval(p, x, 6.6, 4 + glow));
      at(g, x, 6.6, k.squash(s), 0, (q) => ball(q, 0, 0, 2.35, on ? (glow > 0.5 ? '#fff6b8' : C.yellow) : '#35517f', { line: 0.7, shine: on ? 0.8 : 0.25 }));
    }
  }
  function paintSparks(g) {
    for (const s of sparks) {
      const left = 1 - s.age / s.life;
      if (s.kind === 'ring') {
        const r = s.size * (0.35 + 0.65 * (1 - left * left));
        g.globalAlpha = left;
        stroke(g, s.color, 0.6 + left * 2.2, (p) => oval(p, s.x, s.y, r));
        g.globalAlpha = 1;
        continue;
      }
      const size = s.size * Math.min(1, left * 2.4);
      at(g, s.x, s.y, 1, s.turn, (q) => {
        if (s.kind === 'star') shape(q, s.color, (p) => starPath(p, size * 1.25, size * 0.6), 0.5);
        else if (s.kind === 'confetti') patch(q, s.color, (p) => p.rect(-size * 0.7, -size * 0.35 * Math.cos(s.turn * 2), size * 1.4, size * 0.7 * Math.abs(Math.cos(s.turn * 2)) + 0.2));
        else if (s.kind === 'puff') (q.globalAlpha = left * 0.8), patch(q, s.color, (p) => oval(p, 0, 0, s.size * (1.6 - left * 0.8)));
        else if (s.kind === 'line') stroke(q, s.color, size * 0.5, (p) => (p.moveTo(-size, 0), p.lineTo(size, 0)));
        else if (s.kind === 'bubble') stroke(q, s.color, 0.6, (p) => oval(p, 0, 0, size * 0.8)), patch(q, 'rgba(255,255,255,.4)', (p) => oval(p, -size * 0.25, -size * 0.25, size * 0.25));
        else shape(q, s.color, (p) => oval(p, 0, 0, size * 0.62), 0.45);
      });
    }
    for (const f of floats) {
      const a = f.age / 0.95, up = back(Math.min(1, a * 4));
      g.globalAlpha = clamp((1 - a) * 3);
      at(g, f.x, f.y - a * 9, up, 0, (q) => label(q, f.text, 0, 0, f.size, f.color));
      g.globalAlpha = 1;
    }
  }
  function paintHint(g) {
    if (hintAge <= 0) return;
    const h = game.hint?.();
    if (!h) return;
    const u = (hintAge % 1.5) / 1.5, show = Math.min(1, hintAge * 5);
    let x = h.x, y = h.y, press = 0;
    if (h.k === 'tap') {
      press = u > 0.35 && u < 0.6 ? 1 : 0;
      if (press) (g.globalAlpha = 1 - (u - 0.35) * 3), stroke(g, '#fff', 1.4, (p) => oval(p, x, y, 4 + (u - 0.35) * 34)), (g.globalAlpha = 1);
      else (x += 2.5), (y += 3.5);
    } else if (h.k === 'drag' && h.to) {
      const v = smooth((u - 0.2) / 0.5);
      press = u > 0.15 && u < 0.78 ? 1 : 0;
      g.globalAlpha = 0.75 * show;
      g.setLineDash([2.4, 3]);
      stroke(g, '#fff', 1.3, (p) => (p.moveTo(h.x, h.y), p.lineTo(h.to[0], h.to[1])));
      g.setLineDash([]);
      g.globalAlpha = 1;
      (x = lerp(h.x, h.to[0], v)), (y = lerp(h.y, h.to[1], v));
    } else if (h.k === 'spin') {
      const a = hintAge * 3.4 * h.dir - 1.2;
      press = 1;
      (x = h.x + Math.cos(a) * h.r), (y = h.y + Math.sin(a) * h.r);
    } else if (h.k === 'hold') {
      press = u > 0.15 && u < 0.85 ? 1 : 0;
      if (press) (g.globalAlpha = 0.8), stroke(g, '#fff', 1.6, (p) => p.arc(x, y, 9, -Math.PI / 2, -Math.PI / 2 + TAU * smooth((u - 0.15) / 0.7))), (g.globalAlpha = 1);
    } else if (h.k === 'follow') (press = 1), (x += Math.sin(hintAge * 5) * 5), (y += Math.cos(hintAge * 3.4) * 2);
    g.globalAlpha = show;
    at(g, x, y, 1.05, 0, (q) => glove(q, press));
    g.globalAlpha = 1;
  }
  /** The star that is proud of you. */
  function paintMedal(g) {
    if (!end || medal.v < 0.02) return;
    const age = k.t - end.at, x = k.cx, y = k.cy, s = Math.max(0.01, medal.v);
    g.globalAlpha = clamp(age * 5) * 0.55;
    patch(g, '#071d3d', (p) => p.rect(k.x, k.y, k.w, k.h));
    g.globalAlpha = 0.9;
    at(g, x, y, s, age * 0.9, (q) => {
      for (let i = 0; i < 10; i++) at(q, 0, 0, 1, (i / 10) * TAU, (r) => patch(r, i % 2 ? 'rgba(255,218,58,.42)' : 'rgba(99,248,229,.32)', (p) => (p.moveTo(-3, -8), p.lineTo(-7, -44), p.lineTo(7, -44), p.lineTo(3, -8), p.closePath())));
    });
    g.globalAlpha = 1;
    at(g, x, y, [s * (1 + medal.speed * 0.012), s * (1 - medal.speed * 0.012)], Math.sin(age * 7) * 0.09, (q) => {
      shape(q, dark(C.yellow, 0.25), (p) => starPath(p, 25, 14.6), 2.2);
      patch(q, C.yellow, (p) => starPath(p, 23.4, 13.6));
      patch(q, 'rgba(255,255,255,.6)', (p) => oval(p, -6.4, -8.6, 4, 1.8, -0.7));
      eyes(q, 0, -0.6, 2.7, 5.4, { mood: 'happy' });
      patch(q, 'rgba(255,90,100,.4)', (p) => (oval(p, -9, 4, 2.2, 1.4), oval(p, 9, 4, 2.2, 1.4)));
      shape(q, '#8c1f3f', (p) => (p.arc(0, 3.4, 3.4, 0, Math.PI), p.closePath()), 0.8);
    });
  }
  /** @param {CanvasRenderingContext2D} g @param {{back?:any, front?:any}} [layers] ready pictures of the still parts, else they are drawn */
  function draw(g, layers = {}, still = '') {
    g.save();
    g.translate(ox, oy);
    g.scale(scale, scale);
    if (still === 'back') game.back?.(g);
    else if (still === 'front') paintCase(g);
    if (still) return void g.restore();
    const s = shake.v * (k.calm ? 0.3 : 1), m = 1 + machine.v * 0.02;
    g.translate(s, 0);
    g.translate(k.W / 2, k.H / 2), g.scale(m, m), g.translate(-k.W / 2, -k.H / 2);
    layers.back ? layers.back(g, k.W, k.H, ox / scale, oy / scale) : game.back?.(g);
    game.draw(g);
    paintMedal(g);
    layers.front ? layers.front(g, k.W, k.H, ox / scale, oy / scale) : paintCase(g);
    paintLamps(g);
    game.over?.(g);
    paintSparks(g);
    paintHint(g);
    g.restore();
  }
  return {
    k, tick, draw, resize, point,
    /** What the glove shows right now. The robot of the tests does exactly this. */
    hint: () => (k.over || k.lock ? null : (game.hint?.() ?? null)),
    toPixels: (x, y) => [ox + x * scale, oy + y * scale],
    get game() {
      return game;
    },
    get finished() {
      return !!end?.sent;
    },
    close() {
      closed = true;
      for (const h of loops) h.stop?.(0.12);
      game.close?.();
    },
  };
}
export { mix };
