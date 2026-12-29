import * as verdant from './map.js';
import { valid } from '../island.js';
import { approach, choosing, distribute, dropHeight, islandCircles, selectSite } from './deployment.js';
import { remember } from './lag.js';
import { beginCut, cutTick } from './blade.js';
import { ai } from './bots.js';
import { rescue, rescueTick } from './rescue.js';
import { grenade, grenades } from './grenades.js';
import { changedCover } from './navigation.js';
import { clamp, mix, distance, random } from './map.js';
import { CLASSIC, HUNT, islandField, buildPosition } from './island-field.js';
import { mounted, callDragon, cycleElement, bloomCost, wallCost } from './kinetics.js';
import { dragonsTick, dragonFire } from './encounter.js';
import { event, hurt, defeat, alive, winning, earn, hitCover } from './rules.js';
export { defeat, alive, winning };
import {
  guns,
  makeSlot,
  gunOf,
  progress,
  equip,
  ballistics,
  motion,
  reload,
  closestLoot,
} from './combat.js';

export const callsigns = [
  'Briar',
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
  'Dragon egg',
];
export function circlePlan(seed, field = verdant, mode = CLASSIC) {
  const { clearPoint } = field;
  if (mode === HUNT)
    return [
      { x: 0, z: 0, r: 58, end: 0 },
      { x: 0, z: 0, r: 58, wait: 240, end: 240 },
    ];

  if (field.wide) return islandCircles(seed, field);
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
    x = f.x + Math.sin(angle) * (f.r - r) * 0.61;
    z = f.z + Math.cos(angle) * (f.r - r) * 0.61;
    let point = clearPoint(x, z);
    if (field.island && distance(point, f) > f.r - r) point = { x: f.x, z: f.z };
    plan.push({ ...point, r, end, wait: f.end + (f.end ? 10 : 21) });
  }
  return plan;
}
export function zone(s) {
  const i = s.plan.findIndex((p) => p.end > s.time);
  const n = i < 0 ? s.plan.length - 1 : Math.max(1, i),
    next = s.plan[n],
    start = s.plan[n - 1];
  const u = clamp((s.time - next.wait) / Math.max(0.01, next.end - next.wait), 0, 1);
  const t = s.field.wide ? u * u * (3 - 2 * u) : u;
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
export function makeMatch(
  seed,
  seats = [],
  duos = false,
  bots = true,
  level = 1,
  mode = CLASSIC,
  save = null,
) {
  const hunt = mode === HUNT;
  if (save && !valid(save)) save = null;
  if (hunt) {
    bots = false;
    duos = false;
  }
  const field = mode === CLASSIC ? verdant : islandField(save, !hunt);
  const { clearPoint, ground, lootSpots } = field;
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
    mode,
    field,
    boss: null,
    cleared: 0,
    rewards: 0,
    archive: (save?.bonds || 0) & 7,
    plan: circlePlan(seed, field, mode),
    loot: [],
    grenades: [],
    events: [],
    seq: 0,
    winner: null,
    markers: [],
  };
  const sites = field.wide ? distribute(field, duos ? Math.ceil(count / 2) : count, seed) : null;
  const side = seed % 2 ? 1 : -1;
  for (let j = 0; j < count; j++) {
    const bot = j >= seats.length;
    const team = hunt ? 0 : duos ? j >> 1 : j;
    let p;
    if (field.wide) {
      p = approach(sites[team], duos && j % 2);
    } else if (hunt) {
      const x = -2 + ((j % 4) - 1.5) * 2.2 + 3.3,
        z = 18 + Math.floor(j / 4) * 3.2;
      p = clearPoint(x, z, 1.1);
      for (let k = 1; k <= 45 && s.players.some((q) => distance(q, p) < 2.1); k++)
        p = clearPoint(
          x + 3 * Math.sin(k * 2.4) * Math.sqrt(k),
          z + 3 * Math.cos(k * 2.4) * Math.sqrt(k),
          1,
        );
    } else {
      const a = (duos ? team / Math.ceil(count / 2) : j / count) * Math.PI * 2;
      const r = 54 + rng() * 35;
      let x = side * r * Math.sin(a),
        z = r * Math.cos(a);
      if (!team) {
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
      p = clearPoint(x, z, 1.1);
    }
    const primary = bot ? [0, 2, 3, 5, 0, 2, 4][j % 7] : 0;
    s.players.push({
      ...p,
      index: j,
      id: seats[j] ?? '',
      team,
      bot,
      y: ground(p.x, p.z) + (hunt ? 0 : field.wide ? dropHeight : 31),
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
      yaw: field.wide
        ? p.yaw
        : hunt
          ? Math.atan2(-2 - p.x, p.z + 2)
          : team === 0
            ? 0
            : !bots && count === 2
              ? Math.PI
              : Math.atan2(-p.x, p.z),
      pitch: hunt ? 0.208 : field.wide ? -0.66 : -0.11,
      move: false,
      crouch: false,
      fast: false,
      aim: false,
      chute: !hunt,
      grounded: hunt,
      mount: -1,
      element: hunt && save?.bonds ? Math.floor(Math.log2(save.bonds)) : 0,
      bonds: hunt ? (save?.bonds || 0) & 7 : 0,
      flight: 0,
      wingHP: 0,
      rest: 0,
      slide: 0,
      dash: 0,
      dashWait: 0,
      chill: 0,
      glide: false,
      bank: 0,
      energy: 100,
      buildWait: 0,
      castAt: -10,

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
  if (field.island) {
    s.cacheStart = s.loot.length;
    for (const a of field.crates) {
      s.loot.push({
        x: a.x,
        y: a.y,
        z: a.z,
        k: a.index % 4 === 0 && !hunt ? 11 : [7, 6, 9, 4, 8][a.index % 5],
        gone: true,
      });
    }
    if (!hunt) {
      // The meadow and cape relics give a second path to a first flight.
      for (const [x, z] of [
        [-7, 17],
        [21, -16],
        [-26, -9],
        [36, -254],
        [-104, -102],
        [112, 69],
        [-14, 119],
        [-142, 33],
      ]) {
        const p = clearPoint(x, z, 0.8);
        s.loot.push({ ...p, y: ground(p.x, p.z), k: 11, gone: false });
      }
    }
  }
  const next = s.plan[2] || s.plan[1];
  for (let i = 0; i < 2; i++) {
    const { x, z } = clearPoint(next.x + (i === 0 ? -14 : 15), next.z + 11);
    s.loot.push({
      x,
      z,
      y: ground(x, z),
      k: 10,
      at: field.wide ? (i ? 146 : 64) : i ? 83 : 34,
      gone: true,
    });
  }
  s.fixed = s.loot.length;
  if (hunt) dragonsTick(s, zone(s), 0);
  return s;
}
function shoot(s, p, i) {
  if (mounted(p)) return dragonFire(s, p, i);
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
  for (const h of hits) {
    if (h.cover) hitCover(s, h.cover, h.power);
    if (h.target) {
      const row = amounts.get(h.target) || { amount: 0, head: false };
      row.amount += h.power;
      row.head ||= h.head;
      amounts.set(h.target, row);
    }
  }
  for (const [target, row] of amounts) {
    let damage = p.bot
      ? Math.max(1, Math.round(row.amount * (target.bot ? 0.78 : [0.32, 0.56, 0.94][s.level])))
      : row.amount;
    if (s.field.island && p.bot && !target.bot && !target.boss) {
      // Preserve time to react to an ambush or a close shotgun blast.
      damage = Math.min([16, 29, 60][s.level], damage);
    }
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
  if (k === 11) {
    const roll = (s.loot.indexOf(item) + s.seed) % 3;
    let id = roll;
    for (let i = 0; i < 3 && p.bonds & (1 << id); i++) id = (id + 1) % 3;
    earn(s, p, id);
  }
  if (k === 6 || k === 10) p.energy = Math.min(100, p.energy + 35);
  item.gone = true;
  event(s, 'get', p.index, k);
}
export function command(s, p, action, a, b) {
  if (!p || p.hp <= 0 || winning(s)) return;
  if (action === 'site') return selectSite(s, p, a);
  if (p.chute && choosing(s)) return;
  if (
    action === 'pin' &&
    Number.isFinite(a) &&
    Number.isFinite(b) &&
    (s.field.island ? s.field.insideMap(a, b) : Math.hypot(a, b) < 121)
  ) {
    s.markers[p.team] = { x: a, z: b, end: s.time + 35 };
    const ally = s.duos && s.players[p.index ^ 1];
    if (ally?.bot && s.field.island) ally.rethink = ally.think = -1;
  }
  if (s.field.island) {
    if (p.cut) return;
    if (action === 'cut') return beginCut(p);
    if (action === 'ride') callDragon(p);
    if (action === 'cycle') cycleElement(p);
    if (mounted(p)) return;
    if (!p.chute && !p.buildWait && !p.heal) {
      if (action === 'wall' && p.energy >= wallCost && p.grounded) {
        const wall = buildPosition(s, p);
        if (wall) {
          const walls = s.field.walls;
          if (walls.length >= 14) changedCover(s.field, walls.shift());
          changedCover(s.field, wall);
          walls.push(wall);
          p.energy -= wallCost;
          p.buildWait = 0.56;
          event(s, 'build', p.index, 0);
        } else event(s, 'blocked', p.index);
      }
      if (action === 'bloom' && p.energy >= bloomCost && p.grounded && !p.springWait) {
        const blooms = s.field.blooms;
        if (blooms.length >= 8) blooms.shift();
        blooms.push({ x: p.x, y: p.y, z: p.z, born: s.time, owner: p.index });
        p.energy -= bloomCost;
        p.buildWait = 0.58;
        event(s, 'build', p.index, 1);
      }
    }
  }
  if (action === 'slot') equip(p, p.slot ? 0 : 1);
  if (action === 'primary') equip(p, 0);
  if (action === 'secondary') equip(p, 1);
  if (action === 'reload') reload(p);
  if (p.chute) return;
  if (action === 'med' && p.med && p.hp < 100 && p.heal === 0) {
    p.reload = 0;
    p.rescuing = false;
    p.heal = 2.45;
  }
  if (action === 'get' && !rescue(s, p)) pickup(s, p, closestLoot(s, p));
  if (action === 'frag' && p.frag && p.cool <= 0 && s.grenades.length < 8) {
    p.frag--;
    p.heal = p.reload = 0;
    p.cool = 0.55;
    s.grenades.push(grenade(p, a, b));
  }
}
export function tick(s, dt) {
  if (winning(s)) return;
  if (s.history) remember(s);
  s.time += dt;
  const ring = zone(s);
  if (s.field.island) {
    const f = s.field;
    for (let j = f.walls.length - 1; j >= 0; j--)
      if (!f.walls[j].hp || s.time - f.walls[j].born > 22) changedCover(f, f.walls.splice(j, 1)[0]);
    while (f.blooms.length && s.time - f.blooms[0].born > 16) f.blooms.shift();
    dragonsTick(s, ring, dt);
    if (winning(s)) return;
  }
  for (const item of s.loot)
    if (item.at && s.time >= item.at) {
      item.gone = false;
      item.at = 0;
      event(s, 'drop');
    }
  for (const p of s.players) {
    if (p.hp <= 0) continue;
    const i = p.bot ? ai(s, p, ring, dt, command) : p.control;
    if (p.rescuing) {
      const ally = rescueTick(s, p, dt);
      if (ally) event(s, 'revive', p.index, ally.index);
    }
    progress(p, dt);
    motion(p, i, dt, s);
    if (p.cut) cutTick(s, p, dt);
    if (!p.chute && (i.fire || p.triggerUntil > s.time) && p.cool <= 0 && p.reload <= 0 && p.heal <= 0) {
      shoot(s, p, i);
      p.triggerUntil = 0;
      if (!p.bot && !mounted(p) && gunOf(p).tag === 'SEMI') i.fire = false;
    }
    if (!p.bot) i.jump = false;
    if (
      s.mode !== HUNT &&
      (distance(p, ring) > ring.r || s.time >= s.plan.at(-1).end) &&
      Math.floor(s.time * 2) !== Math.floor((s.time - dt) * 2)
    )
      hurt(s, null, p, (s.field.wide ? [0, 1, 2, 3, 5, 8, 14] : [0, 2, 3, 5, 8, 14])[ring.n], -1);
  }
  grenades(s, dt);
  const live = alive(s);
  // Keep the victory once the final dragon falls. Time spent watching
  // its landing cannot change a last-second win into a timeout.
  if (s.mode === HUNT && s.cleared === 3) {
    if (s.time >= 240 || !live.length) s.winner = 0;
    return;
  }
  if (!live.length || (s.mode === HUNT && s.time >= 240)) s.winner = -1;
  else if (s.mode === HUNT) return;
  else if (live.every((p) => p.team === live[0].team)) s.winner = live[0].team;
}
