import {
  clamp,
  mix,
  delta,
  distance,
  ground,
  floor,
  clearPoint,
  visible,
  fits,
  lootSpots,
  sectors,
  random,
  obstruction,
} from './map.js';
import {
  guns,
  makeSlot,
  gunOf,
  eye,
  aimVector,
  progress,
  equip,
  ballistics,
  motion,
  reload,
  closestLoot,
} from './combat.js';

export const callsigns = [
  'Cinder',
  'Brook',
  'Pollen',
  'Thistle',
  'Foxfire',
  'Bluff',
  'Oat',
  'Comet',
  'Flint',
  'Hush',
  'Sorrel',
  'Nori',
];
export const input = () => ({
  yaw: 0,
  pitch: 0,
  x: 0,
  z: 0,
  fire: false,
  aim: false,
  crouch: false,
  fast: false,
});
export const supplies = [
  '',
  '',
  '',
  '',
  '',
  '',
  'Field pack',
  'Armor plate',
  'First aid',
  'Frag grenade',
  'Supply drop',
];
export const alive = (s) => s.players.filter((p) => p.hp > 0);
export const winning = (s) => s.winner !== null;
export function circlePlan(seed) {
  const rng = random(seed + 341);
  let x = 0,
    z = 0;
  const plan = [{ x, z, r: 118, end: 0 }];
  for (const [end, r] of [
    [48, 78],
    [89, 46],
    [126, 23],
    [154, 9],
    [180, 0],
  ]) {
    const f = plan.at(-1),
      angle = rng() * 6.283;
    x += Math.sin(angle) * (f.r - r) * 0.61;
    z += Math.cos(angle) * (f.r - r) * 0.61;
    const point = clearPoint(x, z);
    plan.push({ ...point, r, end, wait: f.end + (f.end ? 10 : 21) });
  }
  return plan;
}
export function zone(s) {
  const i = s.plan.findIndex((p) => p.end > s.time);
  const n = i < 0 ? s.plan.length - 1 : Math.max(1, i),
    next = s.plan[n],
    start = s.plan[n - 1];
  const t = clamp((s.time - next.wait) / (next.end - next.wait), 0, 1);
  return {
    x: mix(start.x, next.x, t),
    z: mix(start.z, next.z, t),
    r: mix(start.r, next.r, t),
    next,
    n,
    seconds: Math.max(0, Math.ceil((s.time < next.wait ? next.wait : next.end) - s.time)),
    closing: s.time >= next.wait,
  };
}
export function makeMatch(seed, seats = [], duos = false, bots = true, level = 1) {
  const rng = random(seed);
  const count = bots ? 12 : seats.length;
  const s = {
    seed,
    duos,
    bots,
    level,
    rng,
    time: 0,
    players: [],
    plan: circlePlan(seed),
    loot: [],
    grenades: [],
    events: [],
    seq: 0,
    winner: null,
    markers: [],
  };
  const side = seed % 2 ? 1 : -1;
  for (let j = 0; j < count; j++) {
    const bot = j >= seats.length;
    const team = duos ? j >> 1 : j;
    let a = (duos ? team / Math.ceil(count / 2) : j / count) * Math.PI * 2;
    let r = 54 + rng() * 35;
    let x = side * r * Math.sin(a),
      z = r * Math.cos(a);
    if (team === 0) {
      x = 1;
      z = 60;
    }
    if (!bots && count === 2) {
      x = -7;
      z = j === 0 ? 15 : -15;
    }
    if (bot && j === count - 1) {
      x = -3;
      z = 28;
    }
    if (duos && j % 2) {
      x = s.players[j - 1].x + 6;
      z = s.players[j - 1].z + 3;
    }
    const p = clearPoint(x, z, 1.1);
    const primary = bot ? [0, 2, 3, 5, 0, 2, 4][j % 7] : 0;
    s.players.push({
      ...p,
      index: j,
      id: seats[j] ?? '',
      team,
      bot,
      y: ground(p.x, p.z) + 31,
      vy: 0,
      vx: 0,
      vz: 0,
      bag: [makeSlot(primary), makeSlot(1)],
      slot: 0,
      hp: 100,
      armor: 35,
      med: 2,
      frag: 2,
      heat: 0,
      cool: 0,
      reload: 0,
      heal: 0,
      kills: 0,
      damage: 0,
      rank: 0,
      yaw: team === 0 ? 0 : !bots && count === 2 ? Math.PI : Math.atan2(-p.x, p.z),
      pitch: -0.11,
      move: false,
      crouch: false,
      fast: false,
      aim: false,
      chute: true,
      grounded: false,
      lastHurt: -10,
      attacker: -1,
      shots: 0,
      think: 0,
      focus: -1,
      action: 0,
      free: 0,
      control: input(),
    });
  }
  for (const a of s.players) {
    a.control.yaw = a.yaw;
    a.control.pitch = a.pitch;
  }
  for (const [x, z] of lootSpots.slice(0, 144)) {
    let k = Math.floor(rng() * 10);
    if (k === 1) k = 6;
    s.loot.push({ x, y: ground(x, z), z, k, gone: false });
  }
  const next = s.plan[2];
  for (let i = 0; i < 2; i++) {
    const { x, z } = clearPoint(next.x + (i === 0 ? -14 : 15), next.z + 11);
    s.loot.push({ x, z, y: ground(x, z), k: 10, at: i ? 83 : 34, gone: true });
  }
  s.fixed = s.loot.length;
  return s;
}
function event(s, ...values) {
  s.events.push([++s.seq, ...values]);
  if (s.events.length > 7) s.events.shift();
}
export function defeat(s, p, attacker, gun) {
  if (p.rank) return;
  p.hp = 0;
  p.armor = 0;
  p.heal = p.reload = 0;
  p.attacker = attacker?.index ?? -1;
  const remaining = alive(s);
  p.rank = 1 + remaining.length;
  if (s.duos && !remaining.some((q) => q.team === p.team)) {
    const rank = 1 + new Set(remaining.map((q) => q.team)).size;
    for (const q of s.players) if (q.team === p.team) q.rank = rank;
  }
  if (attacker && attacker !== p) {
    attacker.kills++;
    attacker.armor = Math.min(75, attacker.armor + 15);
  }
  event(s, 'out', p.index, attacker?.index ?? -1, gun);
  s.loot.push({ x: p.x, z: p.z, y: ground(p.x, p.z), k: 6, gone: false });
}
function hurt(s, p, q, power, gun, head = false) {
  if (q.hp <= 0) return;
  const absorb = gun === -1 ? 0 : Math.min(q.armor, Math.ceil(power * 0.68));
  q.armor -= absorb;
  if (p && p !== q) {
    p.damage += Math.min(power, q.hp + absorb);
    q.lastHurt = s.time;
    q.attacker = p.index;
    q.heal = 0;
    event(s, 'hit', p.index, q.index, power, +head);
  }
  q.hp -= power - absorb;
  if (q.hp <= 0) defeat(s, q, p, gun);
}
function shoot(s, p, i) {
  const g = gunOf(p),
    slot = p.bag[p.slot];
  if (!slot.ammo) {
    reload(p);
    return;
  }
  p.cool = g.time * (p.bot ? (s.level === 2 ? 1.42 : 2.05) : 1);
  p.shots++;
  slot.ammo--;
  const hits = ballistics(s, p, i.yaw, i.pitch, i.aim, !!i.assist);
  p.lastImpact = hits[0];
  p.heat = Math.min(1.35, p.heat + 0.23);
  const amounts = new Map();
  for (const h of hits)
    if (h.target) {
      const row = amounts.get(h.target) || { amount: 0, head: false };
      row.amount += h.power;
      row.head ||= h.head;
      amounts.set(h.target, row);
    }
  for (const [target, row] of amounts) {
    const damage = p.bot
      ? Math.max(1, Math.round(row.amount * (target.bot ? 0.78 : [0.32, 0.56, 0.94][s.level])))
      : row.amount;
    hurt(s, p, target, damage, slot.id, row.head);
  }
  if (!slot.ammo) reload(p);
}
function pickup(s, p, item) {
  if (!item || item.gone) return;
  const k = item.k;
  if (k < 6) {
    if (p.bag[p.slot].id === k) {
      p.bag[p.slot].stock = Math.min(260, p.bag[p.slot].stock + guns[k].mag * 2);
    } else {
      p.bag[p.slot] = makeSlot(k);
      p.reload = p.heat = p.heal = 0;
      p.cool = 0.23;
    }
  }
  if (k === 6 || k === 10)
    for (const slot of p.bag) slot.stock = Math.min(260, slot.stock + guns[slot.id].mag * 3);
  if (k === 6 || k === 8 || k === 10) p.med = Math.min(p.med + 1, 5);
  if (k === 7 || k === 10) p.armor = Math.min(75, p.armor + 50);
  if (k === 9 || k === 10) p.frag = Math.min(p.frag + 2, 5);
  if (k === 10) {
    p.bag[p.slot] = makeSlot(4);
    p.reload = p.heat = 0;
  }
  item.gone = true;
  event(s, 'get', p.index, k);
}
export function command(s, p, action, a, b) {
  if (!p || p.hp <= 0 || winning(s)) return;
  if (action === 'pin' && Number.isFinite(a) && Number.isFinite(b) && Math.hypot(a, b) < 121) {
    s.markers[p.team] = { x: a, z: b, end: s.time + 35 };
  }
  if (action === 'slot') equip(p, p.slot ? 0 : 1);
  if (action === 'primary') equip(p, 0);
  if (action === 'secondary') equip(p, 1);
  if (action === 'reload') reload(p);
  if (p.chute) return;
  if (action === 'med' && p.med && p.hp < 100 && p.heal === 0) {
    p.reload = 0;
    p.heal = 2.45;
  }
  if (action === 'get') pickup(s, p, closestLoot(s, p));
  if (action === 'frag' && p.frag && p.cool <= 0 && s.grenades.length < 8) {
    p.frag--;
    p.heal = p.reload = 0;
    p.cool = 0.55;
    const d = aimVector(p.yaw, clamp(p.pitch + 0.32, -0.4, 1.38));
    s.grenades.push({
      x: p.x,
      y: p.y + eye(p),
      z: p.z,
      u: d.x * 22,
      v: d.y * 22,
      w: d.z * 22,
      fuse: 1.75,
      by: p.index,
    });
  }
}
function grenades(s, dt) {
  for (const g of s.grenades) {
    g.fuse -= dt;
    g.v -= 18 * dt;
    const x = g.x + g.u * dt,
      z = g.z + g.w * dt;
    if (fits(x, z, g.y, 0.11, 0.14)) {
      g.x = x;
      g.z = z;
    } else {
      g.u *= -0.42;
      g.w *= -0.42;
    }
    const h = floor(g.x, g.z, g.y) + 0.11;
    g.y += g.v * dt;
    if (g.y < h) {
      g.y = h;
      g.v = Math.abs(g.v) * 0.37;
      g.u *= 0.66;
      g.w *= 0.66;
    }
    if (g.fuse > 0) continue;
    const owner = s.players[g.by];
    event(s, 'blast', Math.round(g.x * 10), Math.round(g.y * 10), Math.round(g.z * 10));
    for (const p of alive(s)) {
      const d = Math.hypot(g.x - p.x, g.y - p.y - 1, g.z - p.z);
      if (d > 9 || (p.team === owner.team && p !== owner)) continue;
      if (obstruction(g.x, g.y, g.z, (p.x - g.x) / d, (p.y + 1 - g.y) / d, (p.z - g.z) / d, d) < d - 0.1)
        continue;
      hurt(s, owner, p, Math.round(165 * (1 - d / 9)), -2);
    }
  }
  s.grenades = s.grenades.filter((g) => g.fuse > 0);
}
// A shared navigation grid steers bots around the same cover used for combat.
const count = 111,
  size = count * count;
let pass;
const cell = (x, z) =>
  clamp(Math.round(x / 2) + 55, 0, 110) + count * clamp(Math.round(z / 2) + 55, 0, 110);
const point = (i) => ({ x: ((i % count) - 55) * 2, z: (Math.floor(i / count) - 55) * 2 });
function path(p, goal) {
  if (!pass) {
    pass = new Uint8Array(size);
    for (let j = 0; j < size; j++) {
      const { x, z } = point(j);
      pass[j] = +fits(x, z, ground(x, z), 0.87);
    }
  }
  const from = cell(p.x, p.z),
    to = cell(goal.x, goal.z);
  const came = new Int16Array(size),
    q = [from];
  came[from] = -1;
  let best = from,
    min = 1e6;
  for (let k = 0; k < q.length && k < 8800; k++) {
    const u = q[k],
      a = point(u),
      d = (a.x - goal.x) ** 2 + (a.z - goal.z) ** 2;
    if (d < min) {
      min = d;
      best = u;
    }
    if (u === to || d < 5) break;
    for (const j of [u - 1, u + 1, u - count, u + count]) {
      if (!pass[j] || came[j]) continue;
      came[j] = u;
      q.push(j);
    }
  }
  const list = [];
  while (best !== from && best > 0 && list.length < 180) {
    list.push(point(best));
    best = came[best];
  }
  return list;
}
function ai(s, p, ring, dt) {
  const i = p.control;
  if (p.chute) {
    i.pitch = -0.22;
    i.yaw = p.yaw;
    i.z = s.time < 2.8 ? 0.38 : 0;
    return i;
  }
  const hard = s.level === 2;
  const run = distance(p, ring) > ring.r - 6;
  const safe = distance(p, ring.next) < Math.max(2, ring.next.r - 4);
  if ((p.think -= dt) <= 0) {
    p.think = 0.17 + s.rng() * 0.16;
    let target = -1,
      best = hard ? 78 : s.level ? 62 : 46;
    for (const q of s.players) {
      if (q.team === p.team || !q.hp || q.chute) continue;
      const d = distance(p, q) * (q.index === p.focus ? 0.78 : 1);
      if (d < best && visible(p, q)) {
        target = q.index;
        best = d;
      }
    }
    if (target !== p.focus) {
      p.focus = target;
      p.action = s.time + (hard ? 0.26 : 0.46) + s.rng() * 0.64;
    }
    if (p.hp < 45 && p.med && !p.heal && !run && target < 0) command(s, p, 'med');
    if (!p.bag[p.slot].stock && !p.bag[p.slot].ammo) equip(p, 1);
    if (p.focus < 0 && p.bag[p.slot].ammo < gunOf(p).mag * 0.48) reload(p);
    if (!p.goal || distance(p, p.goal) < 3 || p.rethink < s.time || (run && !p.running)) {
      const ally = s.players[p.index ^ 1];
      const friend = s.duos && ally?.hp > 0 && distance(p, ally) > 14 && distance(ally, ring) < ring.r - 4;
      const goal = run || !safe ? ring.next : friend ? ally : sectors[Math.floor(s.rng() * sectors.length)];
      const r = run || !safe ? ring.next.r * 0.48 : friend ? 4 : 9;
      p.goal = clearPoint(goal.x + (s.rng() - 0.5) * r, goal.z + (s.rng() - 0.5) * r);
      if (distance(p.goal, ring) > ring.r - 3) p.goal = ring.next;
      p.path = path(p, p.goal);
      p.rethink = s.time + 4 + s.rng() * 3;
      p.running = run;
    }
    p.error = (s.rng() - 0.5) * (hard ? 0.046 : s.level ? 0.085 : 0.15);
    p.errorY = (s.rng() - 0.5) * (hard ? 0.034 : 0.064);
  }
  const enemy = s.players[p.focus];
  const attack = enemy && enemy.hp > 0;
  while (p.path?.length && distance(p, p.path.at(-1)) < 1.6) p.path.pop();
  const goal = p.path?.at(-1) || p.goal;
  let desired = Math.atan2(goal.x - p.x, p.z - goal.z),
    move = desired;
  i.fire = false;
  i.pitch = -0.08;
  i.fast = run;
  i.aim = false;
  let speed = run ? 1 : 0.74;
  if (attack) {
    const d = distance(p, enemy);
    desired = Math.atan2(enemy.x - p.x, p.z - enemy.z) + p.error;
    i.pitch = Math.atan2(enemy.y + eye(enemy) - 0.42 - p.y - eye(p), d) + p.errorY;
    if (!run) {
      move = desired + Math.sin(s.time * 1.83 + p.index) * 1.8 + (d < 9 ? Math.PI * 0.85 : 0);
      speed = d > 28 ? 0.68 : 0.49;
    }
    i.aim = d > 22 && !run;
    i.fire =
      Math.abs(delta(desired, p.yaw)) < 0.095 &&
      s.time > p.action &&
      s.time > (hard ? 7 : enemy.bot ? 8.5 : s.level ? 12 : 16) &&
      Math.sin(s.time * 2.7 + p.index) > -0.72;
  }
  i.yaw = p.yaw + clamp(delta(desired, p.yaw), -dt * 4.3, dt * 4.3);
  i.z = Math.cos(move - i.yaw) * speed;
  i.x = Math.sin(move - i.yaw) * speed;
  if (p.move && Math.hypot(p.vx, p.vz) < 0.33 && p.grounded) p.free += dt;
  else p.free = 0;
  i.jump = p.free > 0.23;
  if (p.free > 0.37) p.rethink = 0;
  return i;
}
export function tick(s, dt) {
  if (winning(s)) return;
  s.time += dt;
  const ring = zone(s);
  for (const item of s.loot)
    if (item.at && s.time >= item.at) {
      item.gone = false;
      item.at = 0;
      event(s, 'drop');
    }
  for (const p of s.players) {
    if (p.hp <= 0) continue;
    const i = p.bot ? ai(s, p, ring, dt) : p.control;
    progress(p, dt);
    motion(p, i, dt);
    if (!p.chute && (i.fire || p.triggerUntil > s.time) && p.cool <= 0 && p.reload <= 0 && p.heal <= 0) {
      shoot(s, p, i);
      p.triggerUntil = 0;
      if (!p.bot && gunOf(p).tag === 'SEMI') i.fire = false;
    }
    if (!p.bot) i.jump = false;
    if (
      (distance(p, ring) > ring.r || s.time >= 180) &&
      Math.floor(s.time * 2) !== Math.floor((s.time - dt) * 2)
    )
      hurt(s, null, p, [0, 2, 3, 5, 8, 14][ring.n], -1);
  }
  grenades(s, dt);
  const live = alive(s);
  if (!live.length) s.winner = -1;
  else if (live.every((p) => p.team === live[0].team)) s.winner = live[0].team;
}
