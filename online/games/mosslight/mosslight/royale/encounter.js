import { clamp, delta, distance } from './map.js';
import { HUNT } from './island-field.js';
import { shotFrame } from './lag.js';
import { direction, eye, trace } from './combat.js';
import { alive, event, hitCover, hurt } from './rules.js';

const { max, min, sin, cos, hypot, atan2, round, exp } = Math;
export const powers = [
  { name: 'Fireburst', time: 0.71, damage: 48, radius: 4.7 },
  { name: 'Ice lance', time: 0.54, damage: 33, radius: 3.4 },
  { name: 'Chain bolt', time: 0.82, damage: 54, radius: 2.6 },
];
const dist3 = (a, b) => hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const point = (p) => ({ x: p.x, y: p.y + (p.boss ? 0 : eye(p) * 0.7), z: p.z });
function clear(f, a, b) {
  const d = dist3(a, b) || 0.001;
  return f.obstruction(a.x, a.y, a.z, (b.x - a.x) / d, (b.y - a.y) / d, (b.z - a.z) / d, d) >= d - 0.2;
}
export function dragonFire(s, p, i) {
  const k = p.mount,
    g = powers[k];
  p.cool = g.time;
  p.shots++;
  const frame = shotFrame(s, p);
  const { o, d } = direction(frame, p, i.yaw, i.pitch, i.aim, !!i.assist);
  const h = trace(frame.players, p, o, d, 79, frame);
  p.lastImpact = h;
  p.castAt = s.time;
  let struck = h.target;
  const enemies = s.players.filter((q) => q.hp > 0 && q.team !== p.team && !q.chute);
  if (s.boss?.hp > 0) enemies.push(s.boss);
  const impact = { x: h.x - d.x * 0.13, y: h.y - d.y * 0.13, z: h.z - d.z * 0.13 };
  // Fire thaws frost, frost grounds storm, lightning pierces flame.
  const counter = (k + 1) % 3 === s.boss?.id;
  const boost = s.mode === HUNT ? (counter ? 2.06 : k === s.boss?.id ? 1.08 : 1.55) : 1;
  for (const q of enemies) {
    const center = point(q);
    const r = dist3(impact, center);
    if (q !== h.target && (r > g.radius || !clear(s.field, impact, center))) continue;
    const power = g.damage * (q === h.target ? (h.head ? 1.32 : 1) : 0.82 - (0.47 * r) / g.radius);
    if (k === 1 && !q.boss) q.chill = 1.38;
    const factor = p.bot && !q.bot && !q.boss ? [0.31, 0.53, 0.78][s.level] : 1;
    hurt(s, p, q, round(power * boost * factor), 6 + k, h.head && q === h.target);
    if (!struck) struck = q;
  }
  if (k === 2 && struck) {
    const chain = new Set([struck]);
    for (let n = 0; n < 2; n++) {
      const origin = point(struck);
      const next = enemies
        .filter(
          (a) =>
            !chain.has(a) && a.hp > 0 && dist3(point(a), origin) < 13 && clear(s.field, origin, point(a)),
        )
        .sort((a, b) => distance(a, origin) - distance(b, origin))[0];
      if (!next) break;
      event(s, 'chain', struck.index, next.index);
      hurt(s, p, next, p.bot && !next.bot ? round(29 * [0.35, 0.55, 0.8][s.level]) : 29, 8);
      struck = next;
      chain.add(next);
    }
  }
  hitCover(s, h.cover, 96);
  event(s, 'cast', p.index, round(h.x * 10), round(h.y * 10), round(h.z * 10));
}

function nextBoss(s, ring) {
  const hunt = s.mode === HUNT;
  const id = hunt ? s.cleared : (s.seed + s.cleared) % 3;
  const count = alive(s).length;
  const health = hunt
    ? round([1040, 1550, 2040][id] * [0.56, 1, 1.26][s.level] * (1 + (count - 1) * 0.67))
    : 405;
  const x = hunt ? -2 : ring.x,
    z = hunt ? -2 : ring.z - 5;
  s.boss = {
    id,
    boss: true,
    index: 12,
    team: -1,
    x,
    y: max(8.15, s.field.ground(x, z) + 6),
    z,
    yaw: Math.PI,
    vy: 0,
    bank: 0,
    born: s.time,
    hp: health,
    maxHP: health,
    scale: hunt ? 1.43 : 1.18,
    flinch: -10,
    wingSpeed: 0,
    flying: true,
    target: 0,
    volley: 0,
    weakHits: 0,
    enraged: hunt,
    next: s.time + (hunt ? (s.cleared ? 2.4 : 3.2) : 4.5),
  };
  event(s, 'spawn', id);
}
// These same marks drive the expanding rings, damage and HUD warning. A
// ranger can run out, jump the blast or break its line with a bramble wall.
export function marks(b) {
  const a = b?.attack;
  if (!a) return [];
  const { x, y, z, angle } = a;
  const points = [{ x, y, z, r: a.r }];
  const count = b.id === 1 ? 2 : b.id === 2 || a.fury ? 1 : 0;
  for (let j = 1; j <= count; j++)
    for (const k of [-1, 1]) {
      const len = k * j * (b.id === 1 ? 3.4 : 6.25);
      points.push({ x: x + cos(angle) * len, y, z: z + sin(angle) * len, r: b.id === 1 ? 2.79 : 3.51 });
    }
  return points;
}
export function danger(s, p) {
  if (!s.boss?.attack || s.boss.attack.hit) return false;
  return marks(s.boss).some((a) => distance(a, p) < a.r + 0.24 && Math.abs(a.y - p.y) < 4.4);
}
export function bossMouth(b) {
  return {
    x: b.x + sin(b.yaw) * 4.65 * b.scale,
    y: b.y + 0.91 * b.scale,
    z: b.z - cos(b.yaw) * 4.65 * b.scale,
  };
}
// Ground attacks must reach the ground under a ranger. A line to their
// head can clear a freshly built wall even though their feet are guarded.
export function sheltered(field, b, p, hit) {
  const source = bossMouth(b);
  const x = p.x - source.x,
    y = p.y + 0.31 - source.y,
    z = p.z - source.z;
  const d = hypot(x, y, z) || 1;
  return field.obstruction(source.x, source.y, source.z, x / d, y / d, z / d, d, false, hit) < d - 0.22;
}
function strike(s, b) {
  const a = b.attack,
    marksAtImpact = marks(b);
  const power = [36, 40, 47][b.id] * [0.53, 1, 1.22][s.level];
  const broken = new Set();
  for (const q of alive(s)) {
    if (q.chute) continue;
    const nearest = marksAtImpact.find((m) => distance(m, q) < m.r + 0.26 && Math.abs(m.y - q.y) < 4.65);
    if (!nearest) continue;
    const hit = {};
    if (sheltered(s.field, b, q, hit)) {
      if (hit.cover) broken.add(hit.cover);
      continue;
    }
    const dmg = round(power * (a.fury ? 1.18 : 1));
    hurt(s, null, q, dmg, -4 - b.id);
    if (b.id === 1) q.chill = 1.2;
    if (b.id === 2 && q.grounded) {
      q.vy = 5;
      q.grounded = false;
    }
  }
  for (const obj of broken) hitCover(s, obj, 120);
  event(s, 'impact', b.id, round(a.x * 10), round(a.y * 10), round(a.z * 10));
  a.hit = true;
  // A missed dodge leaves a brief hazard: smouldering embers, an ice
  // patch or a second lightning strike on the original marks.
  a.pulses = 0;
}
export function lingering(b) {
  if (!b?.attack?.hit) return 0;
  return [2.26, 2.1, 1.32][b.id];
}
function hazard(s, b) {
  const a = b.attack;
  const age = s.time - a.at;
  const length = lingering(b);
  if (age > length) {
    b.attack = null;
    return;
  }
  const tick = b.id === 2 ? 0.87 : 0.49;
  if (age < tick * (a.pulses + 1) || (b.id === 2 && a.pulses)) return;
  a.pulses++;
  const points = marks(b);
  if (b.id === 2) event(s, 'impact', b.id, round(a.x * 10), round(a.y * 10), round(a.z * 10));
  for (const p of alive(s)) {
    if (p.chute || Math.abs(a.y - p.y) > 1.95 || !points.some((m) => distance(m, p) < m.r * 0.91)) continue;
    if (sheltered(s.field, b, p)) continue;
    if (b.id === 1) p.chill = 0.78;
    hurt(s, null, p, round([7, 3, 33][b.id] * [0.47, 1, 1.15][s.level]), -4 - b.id);
  }
}
export function dragonsTick(s, ring, dt) {
  const hunt = s.mode === HUNT;
  if (!s.boss) {
    if (hunt || s.time >= (s.field.wide ? 26 : 8.6)) nextBoss(s, ring);
    return;
  }
  const b = s.boss;
  if (b.hp <= 0) {
    const delay = s.time - b.died;
    if (hunt && s.cleared >= 3) {
      if (delay > 1.65) s.winner = 0;
    } else if (delay > (hunt ? 4.6 : 14) && s.cleared < 3 && (hunt || ring.r > 13)) nextBoss(s, ring);
    return;
  }
  const heroes = alive(s).filter((q) => !q.chute);
  if (!heroes.length) return;
  const focus = s.players[b.target];
  if (!focus?.hp || focus.chute) {
    b.target = heroes[(s.seed + b.volley) % heroes.length].index;
  }
  const target = s.players[b.target];
  const age = s.time - b.born;
  const fury = b.hp < b.maxHP * 0.43;
  const moving = age > 3 || !hunt || s.cleared;
  if (moving) {
    const spin = b.id === 1 ? -1 : 1;
    // Keep an unbroken orbit while changing speed in the last phase.
    b.angle = (b.angle ?? b.id * 1.72) + dt * (fury ? 0.42 : 0.243);
    const a = spin * b.angle;
    const center = hunt ? target : ring;
    const radius = hunt ? 18 + 3.4 * cos(a * 1.45) : min(14, ring.r * 0.58);
    const x = s.field.wide ? center.x + sin(a) * radius : clamp(center.x + sin(a) * radius, -37, 37),
      z = s.field.wide ? center.z - cos(a) * radius : clamp(center.z - cos(a) * radius, -37, 37);
    const clearance = max(s.field.floor(b.x, b.z, Infinity, 0.52), s.field.floor(x, z, Infinity, 0.48));
    const y = max(clearance + 3.2, 9.17 + sin(a * 1.54) * 2.12);
    const speed = b.attack && !b.attack.hit ? 0.28 : 1;
    const rate = 1 - exp(-dt * (fury ? 1.64 : 1.25) * speed);
    const n = min(rate, (dt * speed * (fury ? 10.3 : 7.6)) / max(0.01, hypot(x - b.x, z - b.z)));
    b.wingSpeed = (hypot(x - b.x, z - b.z) * n) / dt;
    const xx = b.x + (x - b.x) * n,
      zz = b.z + (z - b.z) * n;
    const minY = s.field.floor(xx, zz, Infinity, 1.25) + 2.29;
    if (minY < b.y + 0.28) {
      b.x = xx;
      b.z = zz;
    } else b.y = min(minY, b.y + dt * 9);
    b.vy = ((y - b.y) * rate) / dt;
    b.y += (y - b.y) * rate;
  }
  const facing = b.attack && !b.attack.hit ? b.attack : target;
  const turn = delta(atan2(facing.x - b.x, b.z - facing.z), b.yaw);
  b.bank += (clamp(-turn * 0.68, -0.46, 0.46) - b.bank) * (1 - exp(-dt * 5));
  b.yaw += clamp(turn, -dt * 2.7, dt * 2.7);
  if (!b.enraged) return;
  if (b.attack?.hit) hazard(s, b);
  if (!b.attack && s.time >= b.next) {
    b.volley++;
    if (hunt && heroes.length > 1) {
      // Rotate the threatened player even while one gunner holds aggro.
      b.target = heroes[(b.volley - 1) % heroes.length].index;
    }
    const q = s.players[b.target];
    const delay = [2.6, 1.87, 1.52][s.level] * (fury ? 0.89 : 1);
    b.attack = {
      x: q.x,
      y: q.y,
      z: q.z,
      angle: atan2(q.x - b.x, b.z - q.z),
      r: b.id === 1 ? 3.82 : 4.98,
      at: s.time + delay,
      hit: false,
      fury,
    };
    b.next = s.time + delay + (fury ? 1.72 : 2.38);
    event(s, 'warn', b.id, q.index);
  }
  if (b.attack && s.time >= b.attack.at && !b.attack.hit) strike(s, b);
}
