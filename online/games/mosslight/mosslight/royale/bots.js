import { clamp, delta, distance } from './map.js';
import { closestLoot, eye, equip, gunOf, reload } from './combat.js';
import { danger, marks } from './encounter.js';
import { mounted } from './kinetics.js';
import { fallen, canRescue } from './rescue.js';
import { nav } from './navigation.js';

const { sin, cos, abs, max, hypot, atan2, PI } = Math;

// Pick up only useful items. A bot looking for a relic has to walk over to it
// and pass the same height, range and cover checks as a human.
function value(p, k) {
  if (k === 11) return p.bonds ? 0 : 4;
  if (k === 7) return p.armor < 47 ? 2 : 0;
  if (k === 8) return p.med < 2 ? 1 : 0;
  if (k === 6) return p.hp < 70 || p.energy < 55 || p.bag[0].stock < 24 ? 1 : 0;
  if (k === 9) return !p.frag ? 1 : 0;
  if (k === 10) return 2.8;
  return k < 6 && (p.bag[0].stock < 12 || (p.bag[0].id === 3 && k === 0)) ? 0.8 : 0;
}
function supplies(s, p, ring) {
  let best = 0,
    choice;
  for (const item of s.loot) {
    if (item.gone) continue;
    const gain = value(p, item.k);
    if (!gain) continue;
    const d = distance(p, item);
    if (d > 11 * gain || d > 22 || distance(item, ring) > ring.r - 2) continue;
    const score = gain / (2 + d);
    if (score > best) {
      choice = item;
      best = score;
    }
  }
  return choice;
}
function destination(s, p, ring, run, safe) {
  const { sectors, island, clearPoint } = s.field;
  const ally = s.players[p.index ^ 1];
  const duo = s.duos && ally?.hp > 0;
  const lost = fallen(s, p);
  if (lost && !run && distance(lost, ring) < ring.r - 1 && distance(lost, p) < 36) return lost;
  const ping = duo && s.markers[p.team];
  if (island && ping?.end > s.time && distance(ping, ring) < ring.r - 3 && distance(ping, p) > 5)
    return ping;
  // A partner covering a human stays within a sprint of them, but will
  // follow a safe waypoint even if that means breaking formation.
  if (
    duo &&
    distance(p, ally) > (island && !ally.bot ? 9 : 14) &&
    distance(ally, ring) < ring.r - 4 &&
    safe &&
    !run
  )
    return ally;
  if (island && !run && !mounted(p)) {
    const item = supplies(s, p, ring);
    if (item) return item;
  }
  if (s.field.wide && !run && s.time < 33) {
    const t = s.rng() * Math.PI * 2;
    return clearPoint(p.x + Math.cos(t) * 14, p.z + Math.sin(t) * 14);
  }
  const center = run || !safe ? ring.next : sectors[Math.floor(s.rng() * sectors.length)];
  const r = run || !safe ? ring.next.r * 0.48 : 9;
  const goal = clearPoint(center.x + (s.rng() - 0.5) * r, center.z + (s.rng() - 0.5) * r);
  return distance(goal, ring) > ring.r - 3 ? ring.next : goal;
}
function think(s, p, ring, run, command) {
  const { island, visible } = s.field;
  const hard = s.level === 2;
  p.think = 0.17 + s.rng() * 0.16;
  let target = -1,
    best = hard ? 78 : s.level ? 62 : 46;
  for (const q of s.players) {
    if (q.team === p.team || !q.hp || q.chute) continue;
    if (
      island &&
      !q.bot &&
      s.time < (s.field.wide ? [35, 26, 19] : [23, 13, 7])[s.level] &&
      p.attacker !== q.index
    )
      continue;
    const d = distance(p, q) * (q.index === p.focus ? 0.78 : 1);
    if (d < best && visible(p, q, eye(p))) {
      target = q.index;
      best = d;
    }
  }
  // An engaged wild dragon can pull a ranger's attention between duels.
  const b = s.boss;
  if (target < 0 && b?.hp > 0 && b.enraged && b.target === p.index && distance(p, b) < 32 && visible(p, b))
    target = 12;
  if (target !== p.focus) {
    p.focus = target;
    p.action = s.time + (hard ? 0.26 : 0.46) + s.rng() * 0.64;
  }
  const lost = fallen(s, p);
  if (lost && mounted(p) && !run && distance(p, lost) < 4) command(s, p, 'ride');
  if (island && !mounted(p) && p.grounded && !p.heal) {
    if (canRescue(s, p) && !run && (target < 0 || (best > 11 && s.time - p.lastHurt > 1.3)))
      command(s, p, 'get');
    const item = closestLoot(s, p);
    if (!p.rescuing && item && value(p, item.k) > 0 && (item.k >= 6 || target < 0)) command(s, p, 'get');
    // Stagger launches after a pickup. Save the flight for a fight or a
    // difficult rotation instead of burning it while standing on a hill.
    if (
      p.bonds &&
      !lost &&
      !p.rest &&
      s.time > 15 + p.index * 0.8 &&
      ring.r > 6 &&
      (run || (target >= 0 && best > 7)) &&
      (s.level || p.index % 3 === 0)
    ) {
      command(s, p, 'ride');
      p.rethink = 0;
    }
  }
  if (!mounted(p)) {
    if (p.hp < 45 && p.med && !p.heal && !run && target < 0) command(s, p, 'med');
    if (!p.bag[p.slot].stock && !p.bag[p.slot].ammo) equip(p, 1);
    if (target < 0 && p.bag[p.slot].ammo < gunOf(p).mag * 0.48) reload(p);
  }
  if (!p.goal || p.goal.gone || distance(p, p.goal) < 2.6 || p.rethink < s.time || (run && !p.running)) {
    const safe = distance(p, ring.next) < max(2, ring.next.r - 4);
    p.goal = destination(s, p, ring, run, safe);
    p.rethink = s.time + 4 + s.rng() * 3;
    p.running = run;
    p.path = null;
  }
  p.error = (s.rng() - 0.5) * (hard ? 0.046 : s.level ? 0.085 : 0.15);
  p.errorY = (s.rng() - 0.5) * (hard ? 0.034 : 0.064);
}
// The whole lobby can land on the same tick. Spread path searches over
// the following ticks and keep following the old route until its turn.
// Movement and visibility still test the current cover immediately.
function route(s, p) {
  const chart = nav(s.field);
  if (p.path && p.navVersion === chart.version) return;
  if (s.routeTime !== s.time) {
    s.routeTime = s.time;
    s.routes = 0;
  }
  if (s.routes >= 2) return;
  s.routes++;
  p.path = chart.find(p, p.goal);
  p.navVersion = chart.version;
}

// Try climbing before spending energy. If a jump returned us to the
// same spot, open a spring on the next attempt.
function obstacle(s, p, i, command) {
  i.lift = !p.grounded && p.vy > -0.5 && p.climbUntil > s.time;
  if (!i.jump || p.heal) return;
  p.rethink = 0;
  if (
    !p.springWait &&
    !p.buildWait &&
    p.blocked &&
    p.blocked.until > s.time &&
    distance(p, p.blocked) < 1.6
  ) {
    command(s, p, 'bloom');
    p.blocked = null;
  } else p.blocked = { x: p.x, z: p.z, until: s.time + 2.9 };
  p.climbUntil = s.time + 0.85;
  i.lift = true;
  i.fire = i.aim = false;
}

function avoid(s, p, i) {
  let risk = null;
  if (danger(s, p)) risk = marks(s.boss).find((m) => distance(m, p) < m.r + 0.26);
  for (const g of s.grenades) {
    if (g.fuse > 1.3 || abs(g.y - p.y) > 4 || distance(g, p) > 6.7) continue;
    if (s.players[g.by]?.team === p.team && g.by !== p.index) continue;
    risk = g;
    break;
  }
  if (!risk) return;
  const heading = atan2(p.x - risk.x, risk.z - p.z) - i.yaw;
  i.x = sin(heading);
  i.z = cos(heading);
  i.fast = true;
  i.crouch = i.fire = i.aim = false;
}
// Human guest controls and bots both enter the same character controller.
export function ai(s, p, ring, dt, command) {
  const { island } = s.field;
  const i = p.control;
  if (p.chute) {
    i.pitch = -0.22;
    i.yaw = p.yaw;
    i.z = !island && s.time < 2.8 ? 0.38 : 0;
    return i;
  }
  const hard = s.level === 2;
  const run =
    distance(p, ring) > ring.r - 6 ||
    (s.field.wide &&
      distance(p, ring.next) > Math.max(3, ring.next.r - 5) &&
      distance(p, ring.next) - ring.next.r > Math.max(0, ring.next.end - s.time - 8) * 4.3);
  if ((p.think -= dt) <= 0) think(s, p, ring, run, command);
  if (p.rescuing && p.heal > 0) {
    i.x = i.z = 0;
    i.fire = i.fast = i.aim = i.jump = false;
    i.crouch = true;
    return i;
  }
  const enemy = p.focus === 12 ? s.boss : s.players[p.focus];
  const attack = !!(enemy?.hp > 0);
  const flying = mounted(p);
  if (flying) p.path = null;
  else route(s, p);
  if (
    island &&
    p.grounded &&
    !p.buildWait &&
    p.energy > 42 &&
    s.time - p.lastHurt < 0.34 &&
    !p.heal &&
    !run &&
    s.time > p.action &&
    s.time > (p.lastCover ?? 0) + 6 &&
    attack &&
    distance(enemy, p) > 10
  ) {
    p.lastCover = s.time;
    command(s, p, 'wall');
    p.rethink = 0;
  }
  while (p.path?.length && distance(p, p.path.at(-1)) < (island ? 0.79 : 1.55)) p.path.pop();
  const goal = (!flying && p.path?.at(-1)) || p.goal;
  const ally = s.duos && s.players[p.index ^ 1];
  const attending = ally && !run && p.goal === ally && !ally.hp && ally.rescueUntil > s.time;
  const regroup =
    ally && island && !run && !ally.bot && ally.hp && p.goal === ally && distance(ally, p) > 8;
  let desired = atan2(goal.x - p.x, p.z - goal.z),
    move = desired;
  i.fire = false;
  i.pitch = -0.08;
  i.fast = !!(run || attending || regroup);
  i.aim = false;
  let speed = i.fast ? 1 : 0.74;
  if (attack) {
    const d = distance(p, enemy);
    desired = atan2(enemy.x - p.x, p.z - enemy.z) + p.error;
    const height = enemy.boss ? 0 : eye(enemy) - 0.42;
    i.pitch = clamp(atan2(enemy.y + height - p.y - eye(p), d) + p.errorY, -1.34, 1.31);
    if (!run && !regroup && !attending) {
      const preferred = flying ? 17 : gunOf(p).pellets ? 5 : p.index % 3 === 1 ? 14 : 9;
      move = desired + sin(s.time * 1.83 + p.index) * 1.8 + (d < preferred ? PI * 0.85 : 0);
      speed = d > 28 ? 0.68 : 0.49;
    }
    i.aim = d > 22 && !i.fast;
    i.fire =
      abs(delta(desired, p.yaw)) < 0.095 &&
      s.time > p.action &&
      s.time > (island ? (enemy.bot ? 8.5 : 6) : hard ? 7 : enemy.bot ? 8.5 : s.level ? 12 : 16) &&
      sin(s.time * 2.7 + p.index) > (island && !enemy.bot ? [0.4, -0.14, -0.71][s.level] : -0.72);
    if (island && !flying && i.fire && d < 2.1 && !enemy.boss && !gunOf(p).pellets) command(s, p, 'cut');
    if (
      island &&
      !flying &&
      i.fire &&
      p.frag &&
      !p.heal &&
      !p.reload &&
      p.cool <= 0 &&
      !enemy.boss &&
      d > 19 &&
      d < 29 &&
      abs(p.y - enemy.y) < 2.8 &&
      s.time > (p.throwAt ?? 14 + p.index) &&
      (s.level || enemy.bot) &&
      !s.players.some((a) => a.hp && a.team === p.team && distance(a, enemy) < 10)
    ) {
      p.throwAt = s.time + 17 + s.rng() * 7;
      command(s, p, 'frag');
    }
  }
  i.yaw = delta(p.yaw + clamp(delta(desired, p.yaw), -dt * 4.3, dt * 4.3), 0);
  i.z = cos(move - i.yaw) * speed;
  i.x = sin(move - i.yaw) * speed;
  if (p.move && hypot(p.vx, p.vz) < 0.33 && p.grounded) p.free += dt;
  else p.free = 0;
  i.jump = p.free > 0.23;
  if (island) {
    if (flying) {
      i.lift = false;
      i.jump = run && !p.dashWait && abs(delta(move, i.yaw)) < 0.6;
    } else obstacle(s, p, i, command);
    i.crouch = !!(
      p.grounded &&
      !run &&
      !attending &&
      attack &&
      s.time - p.lastHurt < 1.6 &&
      sin(s.time * 1.94 + p.index) < -0.29
    );
    avoid(s, p, i);
  }
  if (!island && p.free > 0.37) p.rethink = 0;
  return i;
}
