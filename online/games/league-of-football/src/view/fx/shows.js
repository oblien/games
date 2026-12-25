// Short pictures that begin with an event and end by themselves: impacts, ultimates, Overload, clash, goals. Owner: powers.
// A show is plain data plus a draw function of its age, so slow motion, hit-stops and replays need no extra code.
import { CHAIN } from '../../data/tuning.js';
import { COLORS, ELEMENT } from '../look.js';
import { M } from './marks.js';
import { ELEMENT_BURST } from './recipes.js';

const { sin, cos, PI, min, max, sqrt, pow, random } = Math, TAU = PI * 2, GOLDEN = 2.39996;
export const out = (t) => 1 - pow(1 - min(1, max(0, t)), 3);
export const ramp = (a, b, t) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
/** 0 → 1 with a small overshoot: things that pop out of the ground. */
export const pop = (t) => { if (t <= 0) return 0; if (t >= 1) return 1; const c = 1.9, q = t - 1; return 1 + (c + 1) * q * q * q + c * q * q; };

/** Stones, clods and boots that fly, land and shrink. dir: outward from x, z. */
function throwPieces(n, { up, side, size, spread = 0.4, colors, spin = 9 }) {
  return Array.from({ length: n }, (_, i) => {
    const a = i * GOLDEN + random() * 0.5, s = side[0] + random() * (side[1] - side[0]), u = up[0] + random() * (up[1] - up[0]), z = size[0] + random() * (size[1] - size[0]);
    return { a, x: sin(a) * spread * random(), z: cos(a) * spread * random(), vx: sin(a) * s, vz: cos(a) * s, vy: u, size: z, spin: [(random() - 0.5) * spin, (random() - 0.5) * spin, (random() - 0.5) * spin], color: colors[i % colors.length], wide: 0.75 + random() * 0.5 };
  });
}
function drawPieces(swarm, k, s, pieces, t, { gravity = 14, gone = 1, life = 1.4, grow = 1 } = {}) {
  for (const p of pieces) {
    const land = (p.vy + sqrt(p.vy * p.vy + 2 * gravity * 0.1)) / gravity, q = min(t, land), y = max(0.02, 0.1 + p.vy * q - 0.5 * gravity * q * q), size = p.size * grow * (1 - ramp(life - gone * 0.45, life, t));
    if (size < 0.01) continue;
    swarm.put(s.x + p.x + p.vx * q, (s.y ?? 0) * max(0, 1 - q * 2) + y, s.z + p.z + p.vz * q, p.a + p.spin[0] * q, p.spin[1] * q, p.spin[2] * q, size * p.wide, size, size, p.color ? k.col(p.color) : null);
  }
}
/** A bed of crystals that shoots out of the ground from the middle outwards, holds and melts. */
export function growCrystals(k, s, t, { radius, inner = 0.6, count, tall = [0.5, 1.2], speed = 16, end, lean = 0.42 }) {
  const n = Math.round(count * k.level);
  for (let i = 0; i < n; i++) {
    const share = (i + 0.5) / n, d = inner + (radius - inner) * sqrt(share), a = i * GOLDEN + s.seed, wobble = sin(i * 12.9 + s.seed), h = tall[0] + (tall[1] - tall[0]) * (0.5 + 0.5 * sin(i * 7.7 + s.seed * 3)), up = pop((t - d / speed) / 0.16), size = up * (1 - ramp(end - 0.35 - share * 0.2, end - share * 0.15, t));
    if (size < 0.02) continue;
    k.crystals.put(s.x + sin(a) * d, -0.04, s.z + cos(a) * d, a + wobble * 0.5, lean * (0.45 + 0.55 * (d / radius)) + wobble * 0.12, wobble * 0.2, h * 0.62 * size, h * size, h * 0.62 * size, k.col(i % 3 === 0 ? '#ecfcff' : i % 3 === 1 ? '#a9e9ff' : '#7fd4fb'));
  }
}
/** Lightning from the sky, fresh every few frames. */
function strike(k, s, t, until, { color = '#ffe27a', height = 13, width = 0.3, forks = 3, reach = 1.6 } = {}) {
  if (t > until) return;
  s.next ??= 0;
  if (t < s.next) return;
  s.next = t + 0.055;
  const top = [s.x + (random() - 0.5) * 3, height, s.z + (random() - 0.5) * 3];
  k.bolts.add(...top, s.x, 0.05, s.z, { color, width: width * (1 - t / until / 2), wild: 0.12, life: 0.11 });
  for (let i = 0; i < forks; i++) { const a = random() * TAU, r = reach * (0.5 + random() * 0.7), y = 1 + random() * 3.5; k.bolts.add(s.x + (random() - 0.5) * 0.6, y, s.z + (random() - 0.5) * 0.6, s.x + sin(a) * r, 0.08, s.z + cos(a) * r, { color, width: width * 0.36, wild: 0.2, life: 0.1 }); }
}
const team = (n) => COLORS.team[n] ?? '#ffffff';

/** life in seconds, start(k, s) once, draw(k, s, t, u) every frame with t = age and u = share of the life. */
const KINDS = {
  // ------------------------------------------------------------------------------------------------ football
  kick: {
    life: 0.3,
    start(k, s) { k.emit('fxPuff', s.x, 0.08, s.z, null, { count: 2 + s.power * 5, scale: 0.8 + s.power * 0.5 }); if (s.power > 0.35 && s.y < 0.6) k.emit('fxTurf', s.x, 0.06, s.z, null, { count: 2 + s.power * 8, power: 0.7 + s.power * 0.5, dir: s.dir }); if (s.charge) k.emit(ELEMENT_BURST[s.el] ?? 'fxSpark', s.x, s.y, s.z, null, { count: 5 + s.charge * 6 }); },
    draw(k, s, t, u) {
      if (s.power < 0.3 && !s.charge) return;
      const c = s.charge ? ELEMENT[s.el] : '#ffffff', a = (1 - u) * (0.35 + s.power * 0.4 + s.charge * 0.1), r = (0.4 + s.power * 0.5 + s.charge * 0.35) * (0.5 + out(u) * 0.9);
      k.air.add(M.halo, s.x, s.y, s.z, r, 0, c, a, 0.7, 0.12 * (1 - u) + 0.02);
      if (s.charge) k.air.add(M.flare, s.x, s.y, s.z, 0.5 + s.charge * 0.35 * (1 - u), 0, c, a, 0, 0, 0, s.seed);
    },
  },
  perfect: {
    life: 0.5,
    start(k, s) { for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; k.emit('fxSpark', s.x + sin(a) * 0.3, s.y, s.z + cos(a) * 0.3, '#ffd25a', { count: 1, dir: k.dir(sin(a), 0.35, cos(a)), power: 0.9 }); } k.emit('fxRune', s.x, s.y, s.z, null, { count: 8 }); },
    draw(k, s, t, u) {
      const q = 1 - u;
      k.air.add(M.halo, s.x, s.y, s.z, 0.35 + out(u) * 1.35, 0, '#ffcf52', q, 0.8, 0.05 + 0.05 * q);
      k.ground.add(M.shock, s.x, 0.05, s.z, 2.3, 0, '#ffd25a', q, out(u) * 0.95, 0, 0, 0, s.seed);
      k.air.add(M.flare, s.x, s.y, s.z, 1.5 * q + 0.2, 0, '#fff0b8', q, 0, 0, 0, 0.78);
    },
  },
  /** A charge travels from the passer to the receiver. */
  pass: {
    life: 0.34,
    draw(k, s, t, u) {
      const f = out(u * 1.3), x = s.x + (s.tx - s.x) * f, y = s.y + (s.ty - s.y) * f, z = s.z + (s.tz - s.z) * f;
      k.bolts.add(s.x + (s.tx - s.x) * max(0, f - 0.45), s.y + (s.ty - s.y) * max(0, f - 0.45), s.z + (s.tz - s.z) * max(0, f - 0.45), x, y, z, { color: s.color, width: 0.07 * (1 - u) + 0.015, wild: 0, life: 0 });
      k.air.add(M.flare, x, y, z, 0.55, 0, s.color, 1 - u * 0.6, 0, 0, 0, s.seed);
    },
  },
  charge: {
    life: 0.5,
    start(k, s) { k.emit(ELEMENT_BURST[s.el] ?? 'fxMote', s.x, s.y, s.z, null, { count: 6 + s.n * 5 }); },
    draw(k, s, t, u) {
      const q = 1 - u, at = k.ball() ?? s;
      k.air.add(M.halo, at.x, at.y, at.z, 0.3 + out(u) * (0.7 + s.n * 0.35), 0, s.color, q, 0.76, 0.05 + q * 0.06, 1);
      if (s.n >= 2) k.ground.add(M.shock, at.x, 0.045, at.z, 1.2 + s.n * 0.8, 0, s.color, q, out(u) * 0.95, 0, 0, 0, s.seed);
      if (s.n >= 3) { k.air.add(M.column, at.x, 0, at.z, 0.9 * q + 0.1, 3.4 * out(u * 3), '#ffb04a', q * 0.9); k.air.add(M.flare, at.x, at.y, at.z, 2.6 * q + 0.4, 0, '#fff2d0', q, 0, 0, 0, t * 3); }
    },
  },
  /** Small hit: steal, block, save, shove, post. */
  hit: {
    life: 0.32,
    start(k, s) { k.emit('fxSpark', s.x, s.y, s.z, s.color, { count: s.count ?? 9, power: s.power ?? 1 }); if (s.dust) k.emit('dust', s.x, 0.12, s.z, null, { count: 4 + s.dust * 6, scale: 0.8 + s.dust * 0.4 }); },
    draw(k, s, t, u) { const q = 1 - u, r = s.r ?? 0.8; k.air.add(M.halo, s.x, s.y, s.z, r * (0.35 + out(u) * 0.9), 0, s.color, q, 0.72, 0.1 * q + 0.03); k.air.add(M.flare, s.x, s.y, s.z, r * q + 0.15, 0, s.color, q, 0, 0, 0, s.seed); },
  },
  save: {
    life: 0.5,
    start(k, s) { k.emit('fxRune', s.x, s.y, s.z, null, { count: 12 }); k.emit('dust', s.x, 0.12, s.z, null, { count: 9, power: 1.3 }); },
    draw(k, s, t, u) { const q = 1 - u; for (let i = 0; i < 2; i++) k.air.add(M.halo, s.x, s.y, s.z, (s.big ? 1.6 : 1.1) * (0.3 + out(u * (1 + i * 0.6)) * 0.95), 0, i ? '#ffffff' : '#ffcf6a', q * 0.95, 0.74, 0.12 * q + 0.02); k.air.add(M.flare, s.x, s.y, s.z, 1.7 * q + 0.1, 0, '#fff0c8', q, 0, 0, 0, 0.4); },
  },
  post: {
    life: 0.45,
    start(k, s) { k.emit('sparks', s.x, s.y, s.z, null, { count: 18, dir: k.dir(-s.x * 0.05, 0.4, -s.z) }); k.emit('fxRune', s.x, s.y, s.z, null, { count: 5 }); },
    draw(k, s, t, u) { const q = 1 - u; for (let i = 0; i < 3; i++) k.air.add(M.halo, s.x, s.y, s.z, 0.3 + out(max(0, u - i * 0.12)) * 1.3, 0, '#fff4d6', q * 0.6, 0.8, 0.035); k.air.add(M.flare, s.x, s.y, s.z, 1.2 * q, 0, '#ffffff', q, 0, 0, 0, 0.2); },
  },
  dust: { life: 0.5, start(k, s) { const n = Math.round(8 + s.n * 10); for (let i = 0; i < n; i++) { const a = (i / n) * TAU; k.emit('dust', s.x + sin(a) * 0.35, 0.1, s.z + cos(a) * 0.35, s.color ?? null, { count: 1, dir: k.dir(sin(a), 0.25, cos(a)), power: 1 + s.n }); } k.emit('fxTurf', s.x, 0.1, s.z, null, { count: 6 + s.n * 6 }); }, draw(k, s, t, u) { k.ground.add(M.shock, s.x, 0.04, s.z, 1.2 + s.n * 1.4, 0, '#f2ecd2', 0.6 * (1 - u), out(u) * 0.95, 0, 0, 0, s.seed); } },
  /** FLUX CLASH: two colours crash into each other. */
  clash: {
    life: 0.65,
    start(k, s) {
      for (const n of [0, 1]) { const w = n ? 1 : -1; k.emit('fxSpark', s.x, s.y, s.z, team(n), { count: 22, dir: k.dir(s.nx * w, 0.3, s.nz * w), power: 1.5, scale: 1.5 }); k.emit('fxMote', s.x + s.nx * w * 0.4, s.y, s.z + s.nz * w * 0.4, team(n), { count: 9, power: 2, scale: 1.4 }); }
      k.emit('dust', s.x, 0.12, s.z, null, { count: 10, power: 1.6 });
      for (let i = 0; i < 6; i++) { const a = random() * TAU, r = 1.1 + random(); k.bolts.add(s.x, s.y, s.z, s.x + sin(a) * r, s.y + (random() - 0.3) * 1.4, s.z + cos(a) * r, { color: i % 2 ? team(0) : team(1), width: 0.09, wild: 0.22, life: 0.2 }); }
    },
    draw(k, s, t, u) {
      const q = 1 - u;
      for (const n of [0, 1]) { const w = (n ? 1 : -1) * (0.25 + out(u) * 0.75); k.air.add(M.halo, s.x + s.nx * w, s.y, s.z + s.nz * w, 0.5 + out(u) * 1.7, 0, team(n), q, 0.72, 0.13 * q + 0.03, 2); k.shells.ball(3, s.x + s.nx * w * 0.8, s.y, s.z + s.nz * w * 0.8, 0.3 + out(u * 1.6) * 1.05, k.col(team(n)), q * 0.9); }
      k.air.add(M.flare, s.x, s.y, s.z, 2.4 * q + 0.2, 0, '#ffffff', pow(q, 1.5), 0, 0, 0, 0.6);
      k.ground.add(M.shock, s.x, 0.045, s.z, 4.2, 0, '#ffffff', 0.8 * q, out(u) * 0.96, 0, 0, 0, s.seed);
      k.lamp(1, s.x, 1.4, s.z, '#ffffff', 60 * q * q, 11);
    },
  },
  ankle: { life: 0.8, start(k, s) { k.emit('stars', s.x, 0.7, s.z, null, { count: 9 }); k.emit('fxRune', s.x, 0.4, s.z, null, { count: 9 }); }, draw(k, s, t, u) { const q = 1 - u; if (s.pose) { const go = 4.6 * out(u); for (let i = 0; i < 18; i += 3) { k.tmp[i] = s.pose[i] + s.dx * go; k.tmp[i + 1] = s.pose[i + 1]; k.tmp[i + 2] = s.pose[i + 2] + s.dz * go; } k.shells.ghost(k.tmp, k.col(s.color), 0.75 * q); } k.ground.add(M.line, s.x, 0.04, s.z, 0.6 + out(u) * 1.2, 0, '#ffe27a', q, 12, 0.08, t * 3); } },

  // ------------------------------------------------------------------------------------------------ the bomb
  overload: {
    life: 1.7,
    start(k, s) {
      s.clods = throwPieces(Math.round(22 * k.level), { up: [4.5, 9.5], side: [2, 7.5], size: [0.14, 0.42], spread: 1.4, colors: ['#5b3f26', '#3f7a3c', '#7a5834', '#4f8f45', '#2f2018'] });
      s.boots = throwPieces(4, { up: [6.5, 9.5], side: [1.6, 4.2], size: [1.15, 1.5], spread: 0.6, colors: [null], spin: 16 });
      k.emit('explosion', s.x, 0.6, s.z, null, { scale: 2.1, power: 1.5 }); k.emit('fxEmber', s.x, 0.6, s.z, null, { count: 40, power: 5, scale: 1.6 }); k.emit('fxClod', s.x, 0.2, s.z, null, { count: 26, power: 1.5, scale: 1.2 });
      const n = Math.round(26 * k.level); for (let i = 0; i < n; i++) { const a = (i / n) * TAU; k.emit('dust', s.x + sin(a), 0.2, s.z + cos(a), '#d9c39a', { count: 1, dir: k.dir(sin(a), 0.12, cos(a)), power: 4.2, scale: 2 }); }
      k.flash('#ffd9a0', 0.32, 0.22);
    },
    draw(k, s, t) {
      const R = CHAIN.blastRadius, dome = R * (0.25 + 0.75 * out(t / 0.24)), fade = 1 - ramp(0.16, 0.62, t);
      k.shells.ball(0, s.x, 0.1, s.z, dome, k.col('#ff7a22'), fade, 0.86);
      k.shells.ball(3, s.x, 0.4, s.z, dome * 0.72, k.col('#ffe2a0'), 1 - ramp(0.02, 0.26, t));
      k.ground.add(M.shock, s.x, 0.05, s.z, R * 1.45, 0, '#ffb45a', 1 - ramp(0.2, 0.6, t), out(t / 0.5) * 0.98, 0, 0, 0, s.seed);
      k.ground.add(M.shock, s.x, 0.052, s.z, R * 1.05, 0, '#ffffff', 1 - ramp(0.15, 0.45, t), out((t - 0.06) / 0.36) * 0.98, 0, 0, 0, s.seed + 4);
      k.air.add(M.flare, s.x, 1.2, s.z, 7 * (1 - ramp(0, 0.3, t)) + 0.1, 0, '#fff0c0', 1 - ramp(0.05, 0.32, t), 0, 0, 0, 0.5);
      k.air.add(M.column, s.x, 0, s.z, 1.9 * (1 - ramp(0.1, 0.5, t)) + 0.05, 9 * out(t / 0.18), '#ff9a3a', 1 - ramp(0.12, 0.5, t));
      drawPieces(k.stones, k, s, s.clods, t, { life: 1.7 }); drawPieces(k.boots, k, s, s.boots, t, { gravity: 11, life: 1.7, gone: 0.6 });
      k.lamp(1, s.x, 2, s.z, '#ff9a4a', 320 * (1 - ramp(0, 0.6, t)), 24);
    },
  },

  // ------------------------------------------------------------------------------------------------ IMPACT of overcharged shots
  frost: {
    life: 1.7,
    start(k, s) { k.emit('fxShard', s.x, 0.6, s.z, null, { count: 26 * k.level, power: 1.2, scale: 1.3 }); k.emit('fxFrost', s.x, 0.8, s.z, null, { count: 34 * k.level, power: 2.6, scale: 1.5 }); k.flash('#c9f2ff', 0.2, 0.25); },
    draw(k, s, t) {
      const R = s.r, f = 1 - ramp(0.2, 0.62, t);
      k.shells.ball(1, s.x, 0.05, s.z, R * (0.2 + 0.8 * out(t / 0.22)), k.col('#a8ebff'), f, 0.8);
      k.ground.add(M.iceFloor, s.x, 0.03, s.z, R * 1.02, 0, '#ffffff', 1, t, s.life - t, 24, 0, s.seed);
      k.ground.add(M.shock, s.x, 0.05, s.z, R * 1.3, 0, '#e6fbff', 1 - ramp(0.2, 0.5, t), out(t / 0.42) * 0.97, 0, 0, 0, s.seed);
      growCrystals(k, s, t, { radius: R * 0.96, count: 34, end: s.life, tall: [0.45, 1.35] });
      k.air.add(M.flare, s.x, 0.9, s.z, 3.6 * (1 - ramp(0, 0.3, t)) + 0.05, 0, '#effcff', 1 - ramp(0.05, 0.3, t), 0, 0, 0, 0.26);
      k.lamp(1, s.x, 1.6, s.z, '#9be8ff', 130 * (1 - ramp(0.05, 0.8, t)), 14);
    },
  },
  void: {
    life: 1.15,
    start(k, s) { const n = Math.round(24 * k.level); for (let i = 0; i < n; i++) { const a = i * GOLDEN, r = s.r * (0.55 + 0.45 * random()); k.emit('fxDrift', s.x + sin(a) * r, 0.3 + random() * 2, s.z + cos(a) * r, null, { count: 1, dir: k.dir(-sin(a + 0.45), 0.05, -cos(a + 0.45)), power: 1.6, scale: 1.5 }); } },
    draw(k, s, t) {
      const y = 1.15, R = s.r, hold = ramp(0, 0.1, t) * (1 - ramp(0.5, 0.66, t)), core = 0.85 * hold * (1 + 0.08 * sin(t * 50));
      k.ground.add(M.swirl, s.x, 0.05, s.z, R, 0, ELEMENT.void, 1 - ramp(0.6, 1.1, t), min(1, t * 6), s.life - t, s.team);
      if (core > 0.02) { k.shells.ball(2, s.x, y, s.z, core, k.col('#d68bff'), 1); k.air.add(M.halo, s.x, y, s.z, core * 2, 0, '#e2a6ff', hold, 0.62, 0.05, 2, 0, 0, 0.9); }
      for (let i = 0; i < 4; i++) { const q = (t * 2.3 + i / 4) % 1; if (t < 0.56) k.air.add(M.halo, s.x, y, s.z, 0.5 + (1 - q) * R * 0.75, 0, ELEMENT.void, q * hold * 0.9, 0.86, 0.025 + q * 0.03, 1.5); }
      if (t > 0.56) { const u = (t - 0.56) / 0.4; k.air.add(M.halo, s.x, y, s.z, 0.4 + out(u) * 3.6, 0, '#f0d0ff', max(0, 1 - u), 0.78, 0.08); k.air.add(M.flare, s.x, y, s.z, 3 * max(0, 1 - u) + 0.05, 0, '#f6e4ff', max(0, 1 - u), 0, 0, 0, 0.3); if (!s.burst) { s.burst = true; k.emit('fxVoid', s.x, y, s.z, null, { count: 40 * k.level, power: 2.8, scale: 1.6 }); } }
      k.lamp(1, s.x, 1.6, s.z, ELEMENT.void, 110 * (1 - ramp(0.5, 1.1, t)), 13);
    },
  },
  volt: {
    life: 0.95,
    start(k, s) { k.emit('fxVolt', s.x, s.y, s.z, null, { count: 40 * k.level, power: 1.5, scale: 1.6 }); k.flash('#fff2b0', 0.24, 0.16); },
    draw(k, s, t) {
      const live = 1 - ramp(0.42, 0.85, t);
      strike(k, s, t, 0.3, { reach: 2.6, width: 0.34 });
      s.arc ??= 0;
      if (t < 0.62 && t >= s.arc) {
        s.arc = t + 0.06;
        let from = [s.x, s.y, s.z];
        for (const slot of s.hit) { const to = k.part(slot, 'chest'); if (!to) continue; k.bolts.add(...from, to.x, to.y, to.z, { color: ELEMENT.volt, width: 0.17, wild: 0.13, life: 0.12 }); k.bolts.add(...from, to.x, to.y, to.z, { color: '#fff6c8', width: 0.07, wild: 0.2, life: 0.1 }); from = [to.x, to.y, to.z]; }
        for (let i = 0; i < 3; i++) { const a = random() * TAU, r = 1.4 + random() * 2.2; k.bolts.add(s.x, s.y, s.z, s.x + sin(a) * r, 0.06, s.z + cos(a) * r, { color: ELEMENT.volt, width: 0.07, wild: 0.25, life: 0.1 }); }
      }
      k.ground.add(M.zap, s.x, 0.05, s.z, 3.6, 0, ELEMENT.volt, live);
      k.ground.add(M.shock, s.x, 0.052, s.z, 5, 0, '#fff0a0', 1 - ramp(0.1, 0.4, t), out(t / 0.34) * 0.97, 0, 0, 0, s.seed);
      for (const slot of s.hit) { const o = k.body(slot); if (o) k.ground.add(M.zap, o.x, 0.05, o.z, 1.2, 0, ELEMENT.volt, live * 0.9); }
      k.air.add(M.flare, s.x, s.y, s.z, 4 * (1 - ramp(0, 0.35, t)) + 0.05, 0, '#fffbe0', live, 0, 0, 0, t * 9);
      k.lamp(1, s.x, 1.8, s.z, '#ffe27a', 170 * live * (0.6 + 0.4 * sin(t * 90)), 15);
    },
  },
  quake: {
    life: 2.6,
    start(k, s) { s.pieces = throwPieces(Math.round(20 * k.level), { up: [4, 8], side: [0.8, 4], size: [0.2, 0.6], spread: s.r * 0.5, colors: ['#6e4a2e', '#8a6038', '#4c3322', '#9c7a50'] }); k.emit('fxQuake', s.x, 0.2, s.z, null, { count: 34 * k.level, power: 1.3, scale: 1.4 }); k.emit('fxTurf', s.x, 0.2, s.z, null, { count: 24 * k.level, power: 1.6, scale: 1.4 }); },
    draw(k, s, t) {
      k.ground.add(M.cracks, s.x, 0.045, s.z, s.r * 1.1, 0, ELEMENT.quake, 1 - ramp(1.7, 2.6, t), 1 - ramp(0.3, 1.8, t), 0.25 + 0.75 * out(t / 0.25), 0, 0, s.seed);
      k.ground.add(M.shock, s.x, 0.05, s.z, s.r * 1.35, 0, '#ffb26a', 1 - ramp(0.2, 0.55, t), out(t / 0.45) * 0.97, 0, 0, 0, s.seed);
      for (let i = 0; i < 9; i++) { const a = i * 0.698 + s.seed, d = s.r * (0.42 + 0.3 * (i % 2)), up = pop((t - d * 0.025) / 0.14) * (1 - ramp(1.8, 2.5, t)); if (up > 0.02) k.stones.put(s.x + sin(a) * d, -0.05 + up * 0.18, s.z + cos(a) * d, a, 0.75, i, 0.75 * up, 1.05 * up, 0.55 * up, k.col(i % 2 ? '#7a5434' : '#5c3f28')); }
      drawPieces(k.stones, k, s, s.pieces, t, { life: 2.3 });
      k.lamp(1, s.x, 1.2, s.z, '#ff9a4a', 120 * (1 - ramp(0.1, 0.9, t)), 13);
    },
  },
  boom: {
    life: 1.1,
    start(k, s) { k.emit('confetti', s.x, 0.8, s.z, null, { count: 70 * k.level, power: 0.95, floor: 0.03 }); k.emit('fxBoom', s.x, 0.8, s.z, null, { count: 44 * k.level, power: 1.5, scale: 1.4 }); },
    draw(k, s, t) {
      const c = ['#ff6fb5', '#ffd23f', '#6fe3ff'];
      for (let i = 0; i < 3; i++) { const u = (t - i * 0.07) / 0.5; if (u > 0 && u < 1) { k.ground.add(M.shock, s.x, 0.045 + i * 0.002, s.z, s.r * 1.2, 0, c[i], 1 - u, out(u) * 0.97, 0, 0, 0, s.seed + i); k.air.add(M.halo, s.x, 1, s.z, 0.5 + out(u) * (2.8 - i * 0.6), 0, c[i], 1 - u, 0.8, 0.06); } }
      k.shells.ball(0, s.x, 0.4, s.z, s.r * 0.8 * out(t / 0.2), k.col('#ff6fb5'), 1 - ramp(0.1, 0.5, t));
      k.air.add(M.flare, s.x, 1, s.z, 3.4 * (1 - ramp(0, 0.35, t)) + 0.05, 0, '#ffe6f2', 1 - ramp(0.1, 0.35, t), 0, 0, 0, t * 4);
      k.lamp(1, s.x, 1.4, s.z, '#ff8fc8', 110 * (1 - ramp(0, 0.6, t)), 12);
    },
  },
  gale: {
    life: 1.35,
    start(k, s) { k.emit('fxGale', s.x, 0.5, s.z, null, { count: 46 * k.level, power: 1.4, scale: 1.5 }); },
    draw(k, s, t) { whirl(k, s, t, { r: 1.5, height: 4.6, alpha: ramp(0, 0.12, t) * (1 - ramp(0.95, 1.35, t)) }); k.ground.add(M.shock, s.x, 0.05, s.z, s.r * 1.2, 0, '#c9ffe6', 1 - ramp(0.2, 0.55, t), out(t / 0.45) * 0.97, 0, 0, 0, s.seed); k.lamp(1, s.x, 1.8, s.z, ELEMENT.gale, 80 * (1 - ramp(0.4, 1.3, t)), 12); },
  },

  // ------------------------------------------------------------------------------------------------ skills
  /** A slit in the air: Nova leaves here and comes out there. */
  tear: {
    life: 0.42,
    start(k, s) { k.emit('fxVoid', s.x, s.y, s.z, null, { count: s.small ? 8 : 22, power: s.small ? 0.8 : 1.4, scale: s.small ? 0.8 : 1.2 }); },
    draw(k, s, t, u) {
      const open = sin(PI * min(1, 0.12 + u * 0.88)), h = s.small ? 0.42 : 1.25, w = (s.small ? 0.3 : 0.62) * open;
      k.shells.ball(2, s.x, s.y, s.z, w * 0.55, k.col('#d68bff'), min(1, open * 1.4), (h * 0.86) / max(0.05, w * 0.55));
      k.air.add(M.halo, s.x, s.y, s.z, w * 1.5, h * 1.25, ELEMENT.void, open, 0.66, 0.08, 3, 0, 0, 0.35);
      if (!s.small) { k.ground.add(M.line, s.x, 0.04, s.z, 0.4 + out(u) * 1.1, 0, ELEMENT.void, 1 - u, 0, 0.12); k.air.add(M.flare, s.x, s.y, s.z, 1.5 * (1 - u), 0, '#efc8ff', 1 - u, 0, 0, 0, s.seed); k.lamp(1, s.x, 1.3, s.z, ELEMENT.void, 60 * open, 8); }
    },
  },
  /** What the eye still sees of somebody who is gone. */
  ghost: { life: 0.5, draw(k, s, t, u) { k.shells.ghost(s.pose, k.col(s.color), (1 - u) * 0.95); } },
  /** VOID BLINK next to a rival: this is how long he has got to pass. */
  prey: {
    life: 0.35,
    draw(k, s, t, u) {
      const o = k.body(s.prey), b = k.body(s.slot);
      if (!o || !b || !o.hasBall) return;
      k.ground.add(M.line, o.x, 0.045, o.z, 1.9 - out(u) * 1.1, 0, team(s.team), 1, 8, 0.13, t * 9);
      k.ground.add(M.pool, o.x, 0.04, o.z, 1.7, 0, ELEMENT.void, 0.7);
      k.bolts.add(b.x, 1.1, b.z, o.x, 0.35, o.z, { color: ELEMENT.void, width: 0.09, wild: 0.08, life: 0 });
    },
  },
  dash: { life: 0.4, start(k, s) { k.emit('fxFrost', s.x, 0.3, s.z, null, { count: 18, power: 1.6, scale: 1.2 }); k.emit('fxShard', s.x, 0.2, s.z, null, { count: 9 }); }, draw(k, s, t, u) { k.ground.add(M.shock, s.x, 0.05, s.z, 2.4, 0, '#dff8ff', 1 - u, out(u) * 0.96, 0, 0, 0, s.seed); k.air.add(M.halo, s.x, 0.9, s.z, 0.4 + out(u) * 1.2, 0, ELEMENT.frost, 1 - u, 0.75, 0.09); } },
  surge: {
    life: 0.45,
    start(k, s) { k.emit('fxVolt', s.x, 0.8, s.z, null, { count: 26, power: 1.3, scale: 1.4 }); },
    draw(k, s, t, u) { strike(k, s, t, 0.16, { height: 6, width: 0.2, forks: 2, reach: 1.2 }); k.ground.add(M.zap, s.x, 0.05, s.z, 2.2, 0, ELEMENT.volt, 1 - u); k.ground.add(M.shock, s.x, 0.052, s.z, 2.6, 0, '#fff0a0', 1 - u, out(u) * 0.96, 0, 0, 0, s.seed); k.lamp(1, s.x, 1.2, s.z, '#ffe27a', 90 * (1 - u), 10); },
  },
  zap: {
    life: 0.55,
    start(k, s) { k.emit('fxVolt', s.x, 1, s.z, null, { count: 24, scale: 1.3 }); },
    draw(k, s, t, u) {
      const o = k.body(s.hit) ?? s, by = k.body(s.slot);
      s.next ??= 0;
      if (t >= s.next && t < 0.45) { s.next = t + 0.06; if (by && t < 0.2) k.bolts.add(by.x, 1.1, by.z, o.x, 1, o.z, { color: ELEMENT.volt, width: 0.16, wild: 0.16, life: 0.1 }); for (let i = 0; i < 3; i++) { const a = random() * TAU, q = a + 1 + random() * 2; k.bolts.add(o.x + sin(a) * 0.45, (o.y ?? 0) + 0.2 + random() * 0.6, o.z + cos(a) * 0.45, o.x + sin(q) * 0.4, (o.y ?? 0) + 1.1 + random() * 0.7, o.z + cos(q) * 0.4, { color: ELEMENT.volt, width: 0.055, wild: 0.28, life: 0.09 }); } }
      k.ground.add(M.zap, o.x, 0.05, o.z, 1.6, 0, ELEMENT.volt, 1 - u);
      k.lamp(1, o.x, 1.3, o.z, '#ffe27a', 60 * (1 - u), 8);
    },
  },
  /** ROCKET FIST: flies the same way the simulation flies it. */
  fist: {
    life: 0.62,
    draw(k, s, t) {
      const go = max(0, t - 0.18) * 26, far = min(9, s.far ?? 9), d = 0.6 + min(go, far), x = s.x + sin(s.yaw) * d, z = s.z + cos(s.yaw) * d, wait = t < 0.18, end = go >= far, size = wait ? 0.4 + (t / 0.18) * 0.6 : end ? 1 - ramp(0, 0.16, (go - far) / 26) : 1;
      if (wait) { k.ground.add(M.lane, s.x + sin(s.yaw) * 5, 0.045, s.z + cos(s.yaw) * 5, 0.85, 4.6, team(s.team), 0.8, t / 0.18, 0, 0, s.yaw); }
      if (size < 0.05) return;
      k.gloves.put(x, 1.15, z, s.yaw, 0, wait ? 0 : t * 11, 0.95 * size, 0.95 * size, 0.95 * size, null);
      if (!wait && !end) { s.puff = (s.puff ?? 0) + 1; k.emit('fire', x - sin(s.yaw) * 0.6, 1.1, z - cos(s.yaw) * 0.6, null, { count: 2, scale: 0.8 }); if (s.puff % 2) k.emit('smoke', x - sin(s.yaw) * 0.8, 1.1, z - cos(s.yaw) * 0.8, null, { count: 1, scale: 0.6 }); k.bolts.add(s.x + sin(s.yaw) * 0.7, 1.15, s.z + cos(s.yaw) * 0.7, x, 1.15, z, { color: '#ffb24a', width: 0.12, wild: 0, life: 0 }); }
      k.air.add(M.glow, x, 1.15, z, 1.5 * size, 0, '#ffcf6a', 0.6);
    },
  },
  /** Something is about to happen here. kind: circle or lane */
  soon: { life: 0.25, draw(k, s, t, u) { if (s.lane) k.ground.add(M.lane, s.x, 0.045, s.z, s.r, s.d, team(s.team), 1, u, 0, 0, s.yaw); else k.ground.add(M.marker, s.x, 0.045, s.z, s.r, 0, team(s.team), 1, u, s.team); } },
  needle: { life: 2.6, draw(k, s, t, u) { const up = pop(t / 0.14) * (1 - ramp(0.72, 1, u)), a = s.seed; for (let i = 0; i < 2; i++) { const w = i ? 0.78 : -0.78, h = 0.28 + 0.34 * abs(sin(a * 3 + i * 2)); if (up > 0.02) k.crystals.put(s.x + cos(s.yaw) * w, -0.03, s.z - sin(s.yaw) * w, s.yaw + (i ? PI / 2 : -PI / 2) + sin(a) * 0.6, 0.45, 0, h * 0.6 * up, h * up, h * 0.6 * up, k.col(i ? '#e6fbff' : '#9fe4ff')); } } },
  hoop: { life: 0.42, draw(k, s, t, u) { k.air.add(M.halo, s.x, s.y, s.z, 0.25 + out(u) * 0.6, 0, s.color, 1 - u, 0.78, 0.07); } },

  // ------------------------------------------------------------------------------------------------ ultimates
  windup: {
    life: 0.5,
    draw(k, s, t, u) {
      const b = k.body(s.slot), x = s.fixed || !b ? s.x : b.x, z = s.fixed || !b ? s.z : b.z, c = ELEMENT[s.el], bx = b?.x ?? x, bz = b?.z ?? z, y = (b?.y ?? 0) + 1;
      k.ground.add(M.marker, x, 0.046, z, s.r, 0, team(s.team), 0.95, u, s.team);
      k.ground.add(M.rune, x, 0.05, z, min(s.r * 0.72, 3.4), 0, c, 0.55 + u * 0.45, u, 0, 0, 0, s.seed);
      k.ground.add(M.pool, x, 0.03, z, max(9, s.r * 1.9), 0, c, 0.3 * ramp(0, 0.4, u));
      for (let i = 0; i < 3; i++) { const q = (u * 1.7 + i / 3) % 1; k.air.add(M.halo, bx, y, bz, 0.4 + (1 - q) * 2.4, 0, c, q * 0.8, 0.84, 0.03 + q * 0.04, 1); }
      k.air.add(M.flare, bx, y + 0.1, bz, 0.5 + u * 1.5, 0, c, 0.35 + u * 0.6, 0, 0, 0, t * 5);
      s.debt = (s.debt ?? 0) + k.dt * 60 * k.level;
      while (s.debt >= 1) { s.debt--; const a = random() * TAU, r = 1.6 + random() * 1.6; k.emit('fxDrift', bx + sin(a) * r, 0.2 + random() * 2, bz + cos(a) * r, c, { count: 1, dir: k.dir(-sin(a), 0.1, -cos(a)), power: 0.7 }); }
      k.lamp(1, bx, 2.2, bz, c, 40 + 90 * u, 18);
    },
  },
  cryo: {
    life: 1.35,
    start(k, s) { k.emit('fxShard', s.x, 0.7, s.z, null, { count: 40 * k.level, power: 1.7, scale: 1.5 }); const n = Math.round(40 * k.level); for (let i = 0; i < n; i++) { const a = i * GOLDEN, r = s.r * sqrt(random()); k.emit('fxFrost', s.x + sin(a) * r, 0.3 + random() * 1.6, s.z + cos(a) * r, null, { count: 2, power: 1.4, scale: 1.7 }); } k.flash('#c4f0ff', 0.3, 0.3); },
    draw(k, s, t) {
      const R = s.r, f = 1 - ramp(0.22, 0.75, t);
      k.shells.ball(1, s.x, 0, s.z, R * (0.12 + 0.88 * out(t / 0.28)), k.col('#9fe6ff'), f, 0.62);
      k.shells.ball(3, s.x, 0.6, s.z, R * 0.6 * out(t / 0.2), k.col('#e6fbff'), 1 - ramp(0.02, 0.3, t), 0.7);
      for (let i = 0; i < 3; i++) k.ground.add(M.shock, s.x, 0.05 + i * 0.001, s.z, R * (1.35 - i * 0.2), 0, i ? '#9be8ff' : '#ffffff', 1 - ramp(0.25, 0.65, t), out((t - i * 0.07) / 0.5) * 0.98, 0, 0, 0, s.seed + i);
      growCrystals(k, s, t, { radius: R * 0.98, inner: 1.3, count: 62, end: s.life, tall: [0.5, 1.7], speed: 24, lean: 0.55 });
      k.air.add(M.flare, s.x, 1.2, s.z, 6 * (1 - ramp(0, 0.4, t)) + 0.05, 0, '#f0fdff', 1 - ramp(0.05, 0.4, t), 0, 0, 0, 0.26);
      k.air.add(M.column, s.x, 0, s.z, 1.5 * (1 - ramp(0.1, 0.55, t)) + 0.05, 7 * out(t / 0.2), '#bff0ff', 0.9 * (1 - ramp(0.15, 0.55, t)));
      k.lamp(1, s.x, 2.4, s.z, '#9be8ff', 230 * (1 - ramp(0.05, 1, t)), 20);
    },
  },
  thunder: {
    life: 0.9,
    start(k, s) { k.emit('fxVolt', s.x, 1, s.z, null, { count: 60 * k.level, power: 1.8, scale: 1.7 }); k.emit('fxClod', s.x, 0.1, s.z, null, { count: 14 }); k.flash('#fff3b8', 0.32, 0.2); },
    draw(k, s, t) {
      strike(k, s, t, 0.5, { height: 15, width: 0.5, forks: 4, reach: 3 });
      const f = 1 - ramp(0.2, 0.7, t), b = k.body(s.slot) ?? s;
      k.air.add(M.column, s.x, 0, s.z, 1.5 * f + 0.05, 15, '#ffe27a', f); k.air.add(M.column, s.x, 0, s.z, 0.5 * f + 0.02, 15, '#ffffff', f);
      k.air.add(M.flare, b.x, 1.1, b.z, 5.5 * f + 0.05, 0, '#fffbe0', f, 0, 0, 0, t * 7);
      k.ground.add(M.zap, s.x, 0.05, s.z, 4.6, 0, ELEMENT.volt, 1 - ramp(0.4, 0.9, t)); k.ground.add(M.cracks, s.x, 0.044, s.z, 2.4, 0, '#ffd84d', 1 - ramp(0.5, 0.9, t), 1 - ramp(0, 0.6, t), out(t / 0.12), 0, 0, s.seed);
      k.ground.add(M.shock, s.x, 0.052, s.z, 7, 0, '#fff0a0', 1 - ramp(0.2, 0.6, t), out(t / 0.5) * 0.97, 0, 0, 0, s.seed);
      k.lamp(1, s.x, 2.6, s.z, '#ffe27a', 300 * f * (0.65 + 0.35 * sin(t * 80)), 22);
    },
  },
  /** A singularity gives up: everything flies out. */
  collapse: {
    life: 0.95,
    start(k, s) { k.emit('fxVoid', s.x, 1.4, s.z, null, { count: 70 * k.level, power: 4, scale: 1.9 }); const n = Math.round(30 * k.level); for (let i = 0; i < n; i++) { const a = (i / n) * TAU; k.emit('fxDrift', s.x, 0.8, s.z, null, { count: 1, dir: k.dir(sin(a), 0.12, cos(a)), power: 2.4, scale: 1.9 }); } k.flash('#e6c0ff', 0.32, 0.25); },
    draw(k, s, t, u) {
      const f = 1 - ramp(0.1, 0.6, t);
      k.shells.ball(3, s.x, 1.3, s.z, 0.5 + out(t / 0.35) * 5.4, k.col('#d68bff'), f); k.shells.ball(0, s.x, 1.3, s.z, 0.5 + out(t / 0.28) * 3.2, k.col('#a63bff'), f);
      for (let i = 0; i < 2; i++) k.air.add(M.halo, s.x, 1.4, s.z, 0.6 + out((t - i * 0.08) / 0.5) * (6.5 - i * 2), 0, i ? '#ffffff' : ELEMENT.void, f, 0.82, 0.05 + 0.04 * f);
      k.ground.add(M.shock, s.x, 0.05, s.z, 9.5, 0, '#dca0ff', 1 - ramp(0.2, 0.7, t), out(t / 0.55) * 0.98, 0, 0, 0, s.seed); k.ground.add(M.cracks, s.x, 0.043, s.z, 4, 0, ELEMENT.void, 1 - u, 1 - u, 1, 0, 0, s.seed);
      k.air.add(M.flare, s.x, 1.4, s.z, 6 * f + 0.05, 0, '#fbeeff', f, 0, 0, 0, 0.35);
      k.lamp(1, s.x, 2, s.z, '#c878ff', 260 * f, 20);
    },
  },
  slam: { life: 2.6, start(k, s) { KINDS.quake.start(k, s); k.emit('dust', s.x, 0.2, s.z, '#d8b48a', { count: 24, power: 2.6, scale: 1.7 }); }, draw(k, s, t, u) { KINDS.quake.draw(k, s, t, u); } },
  /** Hands of gold, a pink balloon, a gust: short bursts with their colour. */
  burst: {
    life: 0.6,
    start(k, s) { k.emit(ELEMENT_BURST[s.el], s.x, s.y, s.z, null, { count: s.count ?? 26, power: s.power ?? 1.4, scale: s.scale ?? 1.3 }); },
    draw(k, s, t, u) { const q = 1 - u, c = s.color ?? ELEMENT[s.el], r = s.r ?? 1.8; k.air.add(M.halo, s.x, s.y, s.z, 0.3 + out(u) * r, 0, c, q, 0.78, 0.07 * q + 0.02); k.air.add(M.flare, s.x, s.y, s.z, r * q + 0.05, 0, c, q, 0, 0, 0, s.seed); k.ground.add(M.shock, s.x, 0.045, s.z, r * 1.5, 0, c, q, out(u) * 0.96, 0, 0, 0, s.seed); k.lamp(1, s.x, s.y + 0.5, s.z, c, (s.light ?? 40) * q, 10); },
  },
  poof: { life: 0.4, start(k, s) { k.emit('steam', s.x, s.y, s.z, s.color ?? null, { count: 8, scale: 1.2 }); k.emit('fxMote', s.x, s.y, s.z, s.color ?? '#ffffff', { count: 6 }); }, draw() {} },
  rubble: { life: 1.5, start(k, s) { s.pieces = throwPieces(Math.round(26 * k.level), { up: [2.5, 7.5], side: [1.2, 5], size: [0.22, 0.65], spread: 2.2, colors: ['#7b7f92', '#5c6074', '#9a9db0', '#8a5a34'] }); k.emit('fxQuake', s.x, 0.8, s.z, null, { count: 26, power: 1.2, scale: 1.4 }); k.emit('dust', s.x, 0.5, s.z, null, { count: 16, power: 1.6, scale: 1.8 }); }, draw(k, s, t) { drawPieces(k.stones, k, s, s.pieces, t, { life: 1.5 }); } },
  flat: { life: 0.5, start(k, s) { for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; k.emit('dust', s.x + sin(a) * 0.5, 0.1, s.z + cos(a) * 0.5, null, { count: 1, dir: k.dir(sin(a), 0.1, cos(a)), power: 2 }); } k.emit('stars', s.x, 0.5, s.z, null, { count: 7 }); }, draw(k, s, t, u) { k.ground.add(M.shock, s.x, 0.045, s.z, 2.6, 0, '#ffd0e6', 1 - u, out(u) * 0.96, 0, 0, 0, s.seed); } },

  // ------------------------------------------------------------------------------------------------ goals
  goal: {
    life: 3.2,
    start(k, s) {
      const side = Math.sign(s.z) || 1; s.side = side;
      for (const w of [-1, 1]) k.emit('confetti', s.gx + w * 3.7, 0.4, s.gz - side * 0.8, null, { count: 42 * k.level, dir: k.dir(-w * 0.35, 1.5, -side * 0.9), power: 1.15, floor: 0.03 });
      k.emit(ELEMENT_BURST[s.el], s.x, s.y, s.z - side * 0.5, null, { count: 40 * k.level, power: 2.2, scale: 1.7 });
      s.rockets = [0.3, 0.62, 0.95, 1.4, 1.95, ...(s.value > 1 ? [0.45, 0.8, 1.15, 1.65, 2.3] : [])].map((at, i) => ({ at, x: s.gx + sin(i * 2.4 + s.seed) * 10, y: 5.6 + (i % 3) * 1.5, z: s.gz + side * (1 + (i % 2) * 2.4), c: i % 3 === 2 ? '#ffffff' : i % 2 ? team(s.team) : ELEMENT[s.el] }));
    },
    draw(k, s, t, u) {
      const c = ELEMENT[s.el], q = 1 - ramp(0, 0.7, t), big = s.value > 1 ? 1.5 : 1;
      if (t < 0.75) {
        k.air.add(M.halo, s.x, s.y, s.z, 0.6 + out(t / 0.6) * 5 * big, 0, c, q, 0.8, 0.06 * q + 0.02); k.air.add(M.halo, s.x, s.y, s.z, 0.4 + out((t - 0.08) / 0.6) * 3.2 * big, 0, team(s.team), q, 0.8, 0.09 * q + 0.02);
        k.air.add(M.flare, s.x, s.y, s.z, 5 * big * q + 0.1, 0, '#ffffff', q, 0, 0, 0, 0.4 + t);
        k.ground.add(M.shock, s.x, 0.05, s.gz - s.side * 0.8, 9 * big, 0, c, q, out(t / 0.7) * 0.97, 0, 0, 0, s.seed);
      }
      for (const w of [-1, 1]) k.air.add(M.column, s.gx + w * 3.4, 0, s.gz, 0.55 * (1 - ramp(0.7, 1.6, t)) + 0.02, 9 * out(t / 0.35), team(s.team), 0.8 * (1 - ramp(0.8, 1.7, t)));
      for (const r of s.rockets) {
        const a = t - r.at;
        if (a < -0.25 || a > 0.6) continue;
        if (a < 0) { const f = 1 + a / 0.25; k.bolts.add(r.x, r.y * f * 0.7, r.z, r.x, r.y * f, r.z, { color: r.c, width: 0.09, wild: 0, life: 0 }); continue; }
        if (!r.lit) { r.lit = true; k.emit('fxRocket', r.x, r.y, r.z, r.c, { count: (s.value > 1 ? 56 : 40) * k.level, scale: 1.25 }); }
        k.air.add(M.flare, r.x, r.y, r.z, 3.2 * (1 - a / 0.6) + 0.05, 0, r.c, 1 - a / 0.6, 0, 0, 0, r.x); k.air.add(M.halo, r.x, r.y, r.z, 0.4 + out(a / 0.6) * 3, 0, r.c, (1 - a / 0.6) * 0.6, 0.86, 0.04);
      }
      k.lamp(1, s.x, 2, s.gz - s.side * 2, c, 150 * big * (1 - ramp(0.2, 1.4, t)), 20);
    },
  },
  gold: { life: 7, draw(k, s, t) { s.debt = (s.debt ?? 0) + k.dt * 26 * k.level * (1 - ramp(5, 7, t)); const f = k.focus; while (s.debt >= 1) { s.debt--; k.emit('fxGold', f.x + (random() - 0.5) * 26, 6.5 + random() * 3.5, f.z + (random() - 0.6) * 22 * k.side, null, { count: 3, floor: 0.03, scale: 1.2 }); } k.lamp(1, f.x, 6, f.z, '#ffd98a', 60 * (1 - ramp(4, 7, t)), 30); } },
};
const { abs } = Math;

/** Rising rings of wind, also used by the UPDRAFT zone. */
export function whirl(k, s, t, { r, height, alpha }) {
  for (let i = 0; i < 7; i++) {
    const q = (i / 7 + t * 0.75) % 1, y = q * height, w = r * (0.45 + 0.75 * q), a = alpha * sin(PI * q);
    k.air.add(M.line, s.x + sin(t * 5 + i) * 0.1, y + 0.1, s.z + cos(t * 5 + i) * 0.1, w, 0, i % 2 ? '#d8ffec' : ELEMENT.gale, a, 3, 0.14, t * (9 - i) + i);
  }
  for (let i = 0; i < 3; i++) { const p = t * 6.5 + (i * TAU) / 3, y0 = ((t * 1.3 + i / 3) % 1) * height, y1 = min(height, y0 + 0.9), w0 = r * (0.5 + 0.7 * (y0 / height)), w1 = r * (0.5 + 0.7 * (y1 / height)); k.bolts.add(s.x + sin(p) * w0, y0, s.z + cos(p) * w0, s.x + sin(p + 1.1) * w1, y1, s.z + cos(p + 1.1) * w1, { color: ELEMENT.gale, width: 0.1 * alpha, wild: 0, life: 0 }); }
}

export function createShows(k) {
  let list = [];
  return {
    get count() { return list.length; },
    /** @returns the running show, its fields may be changed */
    start(kind, data) {
      const K = KINDS[kind];
      if (!K) return null;
      const s = { kind, t: 0, seed: random() * 60, life: K.life, x: 0, y: 1, z: 0, ...data };
      if (list.length > 110) list.shift();
      K.start?.(k, s);
      list.push(s);
      return s;
    },
    find: (kind, test = () => true) => list.find((s) => s.kind === kind && test(s)) ?? null,
    stop(kind, test = () => true) { list = list.filter((s) => s.kind !== kind || !test(s)); },
    update(dt) {
      for (const s of list) { s.t += dt; if (s.t < s.life) KINDS[s.kind].draw(k, s, s.t, s.t / s.life); }
      if (list.some((s) => s.t >= s.life)) list = list.filter((s) => s.t < s.life);
    },
    clear() { list = []; },
  };
}
export const SHOW_KINDS = Object.keys(KINDS);
