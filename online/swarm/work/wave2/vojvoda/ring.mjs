// Working prototype of the proposed online rules for Vojvoda ("Two roads, two neighbours").
// Pure: no DOM, no clock, no Math.random. The state is plain JSON, so it can go into a checkpoint.
// The fight formulas (movement, reach, damage, support, horn, bridge flag, crossing) are ported from the original game.js:
// za 2156, P0 2226, et 2309, Oa 2072, _a 2100, ca 2018 (MIT, Copyright (c) 2026 Stevan Bogosavljevic). Everything about the ring is new.
//
// Ring: every banner has exactly two roads. Road r joins banner `a` (at 0) and banner `b` (at 100): a.right === r.id, b.left === r.id.
// With two banners both roads join the same pair, no special case needed.
// Units store p = steps walked from their OWN end (0..100). Place on the road: side 0 (a) -> p, side 1 (b) -> 100 - p.
// dir 0 = left road, 1 = right road, always seen from the player's own camp.

export const T = {
  round: 270, dusk: 210,                               // seconds. After dusk no deals, all quiet roads open
  gold: 6, goldMax: 10, bagMax: 20,                    // income stops at goldMax, chests may fill the bag to bagMax
  pace: [[0, 1], [90, 1.25], [180, 1.6], [240, 2]],    // income over time
  share: 0.6,                                          // income of one member = members ^ -share
  bridgePay: 0.2,
  ambush: 1, ambushTime: 10, loot: 1,                  // speed and loot bonus for whoever breaks the peace. Off (1): tested on 160 fresh rounds, 1.7 changed nothing
  chest: 1, chestMax: 20, hand: 4,                     // gold per second into the chest of a quiet road, seconds a hand stays out
  wall: [0, 0, 900, 700, 560, 520, 480, 450, 430, 410, 400, 390, 380], // by number of banners at the start
  wallTake: 0.4, wallGrow: 0.15,                       // conquest: + share of the base wall. Room for more with every member
  siege: 4,                                            // wall damage per second while the other flag flies on the bridge
  shock: 45,                                           // where enemies on the next road land when a camp falls
  siegeDusk: 2,                                        // factor on siege after dusk: the walls burn, the round must end
  mend: 1,                                             // wall repair per second for every member after the first: more hands, stronger wall
  speed: 1.3, gap: 6.8, cap: 4, capMax: 7,
  rest: 10, cross: 5, crossTime: 1.45,
  duelTime: 2.6, duelAgain: 2, duelRest: 10,
  truceWindow: 8, truceLock: 4, truceBack: 0.5,
  revoltAfter: 20, revoltUntil: 225, revoltWall: 0.6,
};
export const UNITS = {
  band: { cost: 3, life: 73, speed: 6.7, hit: 15, period: 0.96 },
  guard: { cost: 4, life: 144, speed: 4.8, hit: 12, period: 1.06 },
  horse: { cost: 5, life: 88, speed: 11, hit: 16, period: 0.92 },
  hero: { cost: 0, life: 155, speed: 9.2, hit: 18, period: 0.98 },
};
export const BEATS = { band: 'horse', horse: 'guard', guard: 'band' };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const note = (s, name, data) => { s.events.push({ t: s.now, name, ...data }); };
const newRoad = (id, a, b) => ({ id, a, b, quiet: true, lock: 0, chest: 0, hands: [0, 0], who: [0, 0], meter: 0, owner: 0, support: [0, 0], units: [[], []], duel: null, duelAt: -99, thief: null, openAt: -99 });

export function createRing(count) {
  const wall = T.wall[count], s = { now: 0, over: null, serial: 0, roads: {}, banners: {}, commanders: [], base: wall, nextRoad: count, events: [] };
  for (let i = 0; i < count; i++) {
    s.commanders.push({ id: i, banner: i, gold: T.gold, horn: 20, rest: 0, cross: 0, hero: 0, joined: 0, revolted: false, sent: 0, taken: 0, stolen: 0, shared: 0, duels: 0, broke: 0 });
    s.banners[i] = { id: i, members: [i], wall, from: null, boost: 0, pay: 1, left: (i - 1 + count) % count, right: i };
    s.roads[i] = newRoad(i, i, (i + 1) % count);
  }
  return s;
}
const at = (s, c, dir) => { const b = s.banners[s.commanders[c].banner]; return { b, r: s.roads[dir ? b.right : b.left], side: dir ? 0 : 1 }; };
export const capOf = (b) => Math.min(T.capMax, T.cap + ((b.members.length - 1) >> 1));
const wallMax = (s, b) => s.base * (1 + T.wallGrow * (b.members.length - 1));

function open(s, r, c) {
  if (!r.quiet) return;
  r.quiet = false; r.hands = [0, 0]; r.thief = c; r.openAt = s.now;
  s.commanders[c].broke++;
  note(s, 'war', { by: c, road: r.id, chest: Math.floor(r.chest) });
}
/** Returns '' or the reason why not. */
export function send(s, c, role, dir) {
  const me = s.commanders[c], u = UNITS[role], { b, r, side } = at(s, c, dir);
  if (s.over || !u) return 'over';
  if (r.lock > 0) return 'truce';
  const mine = r.units[side];
  if (role === 'hero') {
    if (me.rest > 0) return 'resting';
    if (me.hero) return cross(s, c, me, r, side);
  } else if (me.gold < u.cost) return 'gold';
  else if (mine.filter((x) => x.role !== 'hero').length >= capOf(b)) {
    if (r.support[side] > 0) return 'full';
    r.support[side] = u.cost + 1; me.gold -= u.cost; me.sent++;
    for (const x of mine.slice(0, 2)) x.life = Math.min(x.max, x.life + u.cost * 6);
    return '';
  }
  open(s, r, c);
  const last = mine.at(-1);
  mine.push({ id: ++s.serial, role, owner: c, p: Math.min(1, last ? last.p - T.gap : 1), life: u.life, max: u.life, cool: 0.06, swing: 0, stun: 0, run: 0, jump: 0 });
  if (role === 'hero') { me.hero = s.serial; me.cross = T.cross; } else me.gold -= u.cost;
  me.sent++;
  return '';
}
function cross(s, c, me, r, side) {
  const from = Object.values(s.roads).find((q) => q.units.some((l) => l.some((x) => x.id === me.hero)));
  if (me.cross > 0 || !from || from === r || from.duel) return 'resting';
  const k = from.units.findIndex((l) => l.some((x) => x.id === me.hero)), hero = from.units[k].find((x) => x.id === me.hero);
  open(s, r, c);
  from.units[k] = from.units[k].filter((x) => x !== hero);
  const foe = r.units[1 - side][0];
  hero.p = clamp((r.units[side][0]?.p ?? 26) + 3, 1, Math.max(1, 100 - (foe?.p ?? 0) - T.gap));
  hero.stun = T.crossTime; hero.jump = T.crossTime; hero.run = 0; me.cross = T.cross;
  r.units[side].unshift(hero);
  return '';
}
export function blow(s, c) {
  const me = s.commanders[c], b = s.banners[me.banner];
  if (me.horn < 100 || b.boost > 0) return false;
  me.horn = 0; b.boost = 4.5;
  for (const dir of [0, 1]) {
    const { r, side } = at(s, c, dir);
    for (const x of r.units[side]) { x.life = Math.min(x.max, x.life + 23); x.cool = 0; if (!x.jump) x.stun = 0; }
    for (const x of r.units[1 - side]) x.stun = Math.max(x.stun, 0.81);
  }
  return true;
}
/** One button, two meanings. Quiet road: split the chest. Road at war: truce. Both only when the neighbour's hand is out too. */
export function hand(s, c, dir) {
  const { b, r, side } = at(s, c, dir);
  if (s.now >= T.dusk || (!r.quiet && b.id !== c)) return false;             // only the leader ends a war
  r.hands[side] = s.now + (r.quiet ? T.hand : T.truceWindow); r.who[side] = c;
  if (r.hands[1 - side] <= s.now) return true;
  r.hands = [0, 0];
  if (!r.quiet) { peace(s, r); return true; }
  const half = r.chest / 2;
  for (const w of r.who) { const o = s.commanders[w]; o.gold = Math.min(T.bagMax, o.gold + half); o.shared += half; }
  note(s, 'split', { road: r.id, who: [...r.who], gold: Math.round(half) });
  r.chest = 0;
  return true;
}
function peace(s, r) {
  for (const list of r.units) for (const x of list) {
    const o = s.commanders[x.owner];
    if (x.role === 'hero') o.hero = 0; else o.gold = Math.min(T.goldMax, o.gold + UNITS[x.role].cost * T.truceBack);
  }
  Object.assign(r, newRoad(r.id, r.a, r.b), { lock: T.truceLock });
  note(s, 'peace', { road: r.id });
}
/** The three cards double as the three moves of a duel, with the same triangle. */
export function stance(s, c, role) {
  if (BEATS[role]) for (const id in s.roads) { const d = s.roads[id].duel; if (d) for (const k of [0, 1]) if (d.who[k] === c) d.pick[k] = role; }
}
/** Once per round a member with a full horn raises his own banner again. The troops on that road follow him. */
export function revolt(s, c, dir) {
  const me = s.commanders[c], old = s.banners[me.banner];
  if (s.over || old.id === c || me.revolted || me.horn < 100 || s.now - me.joined < T.revoltAfter || s.now > T.revoltUntil) return false;
  const id = s.nextRoad++, front = s.roads[dir ? old.right : old.left];
  me.horn = 0; me.revolted = true; me.banner = c; me.joined = s.now;
  old.members = old.members.filter((m) => m !== c);
  const b = (s.banners[c] = { id: c, members: [c], wall: s.base * T.revoltWall, from: null, boost: 0, pay: 1, left: id, right: id });
  if (dir) { b.right = front.id; front.a = c; s.roads[id] = newRoad(id, old.id, c); old.right = id; }
  else { b.left = front.id; front.b = c; s.roads[id] = newRoad(id, c, old.id); old.left = id; }
  front.hands = [0, 0];
  note(s, 'revolt', { by: c, from: old.id });
  return true;
}
/** Banner `lost` fell. Its people and its other road belong to `won` now, the winners march on to that road. */
function take(s, r, won, lost) {
  const W = s.banners[won], L = s.banners[lost], left = Object.keys(s.banners).length - 1, k = r.a === won ? 0 : 1, winners = r.units[k];
  note(s, 'fall', { by: won, lost, size: L.members.length, left });
  if (winners[0]) s.commanders[winners[0].owner].taken++;
  W.members.push(...L.members);
  if (left === 1) { s.over = { won, how: 'united', size: W.members.length, t: s.now }; return; }
  for (const x of r.units[1 - k]) if (x.role === 'hero') s.commanders[x.owner].hero = 0;
  const next = s.roads[k ? L.left : L.right];
  if (k) { next.b = won; W.left = next.id; } else { next.a = won; W.right = next.id; }
  // Shock wave: whoever was already storming the fallen camp is thrown back to the bridge, or the winner would inherit a lost front.
  next.units[1 - k].forEach((x, i) => { x.p = Math.min(x.p, T.shock - i * T.gap); x.stun = Math.max(x.stun, 1); x.run = 0; });
  next.meter = next.owner = 0; next.support = [0, 0];
  const mine = next.units[k];
  let room = capOf(W) - mine.filter((x) => x.role !== 'hero').length;
  if (winners.length) open(s, next, winners[0].owner);
  for (const x of winners) {
    if (x.role !== 'hero' && room-- <= 0) { const o = s.commanders[x.owner]; o.gold = Math.min(T.goldMax, o.gold + UNITS[x.role].cost * T.truceBack); continue; }
    x.p = Math.min(1, mine.length ? mine.at(-1).p - T.gap : 1); x.run = 0;
    mine.push(x);
  }
  next.hands = [0, 0];
  delete s.roads[r.id]; delete s.banners[lost];
  W.wall = Math.min(wallMax(s, W), W.wall + s.base * T.wallTake);
  for (const m of L.members) { const o = s.commanders[m]; o.banner = won; o.joined = s.now; o.horn = Math.min(o.horn, 40); }
}

const hurt = (b, r, v) => { b.wall -= v; b.from = r.id; };
const horn = (s, c, v) => { const o = s.commanders[c]; if (s.banners[o.banner].boost <= 0) o.horn = Math.min(100, o.horn + v); };
function act(s, r, side, i, dt) {
  const mine = r.units[side], x = mine[i], foe = r.units[1 - side][0];
  if (x.stun > 0) return;
  const B = s.banners[side ? r.b : r.a], E = s.banners[side ? r.a : r.b], u = UNITS[x.role], ahead = mine[i - 1];
  const gap = foe ? 100 - foe.p - x.p : 300, room = ahead ? ahead.p - x.p - T.gap : 1e9, boost = B.boost > 0;
  const sneak = r.thief !== null && s.now - r.openAt < T.ambushTime && s.commanders[r.thief].banner === B.id;
  const m = room < -0.01 ? Math.max(room, -dt * 17) : clamp(Math.min(96.2 - x.p, gap - T.gap, room), 0, u.speed * T.speed * (boost ? 1.38 : 1) * (sneak ? T.ambush : 1) * dt);
  x.p += m; x.run += Math.max(m, 0);
  if (x.p >= 48 && r.chest > 0) {                                             // first soldier on the bridge takes the chest
    const o = s.commanders[x.owner], g = r.chest * (sneak ? T.loot : 1); r.chest = 0;
    o.gold = Math.min(T.bagMax, o.gold + g); o.stolen += g;
    if (g >= 2) note(s, 'steal', { by: x.owner, road: r.id, gold: Math.round(g) });
  }
  if (x.cool > 0 || i > 1 || x.p < -0.01) return;                             // only the first two of a road fight
  const hits = foe && gap <= (i ? T.gap * 2 + 0.6 : T.gap + 0.65);
  if (!hits && 100 - x.p > (i ? T.gap : 0) + 4.05) return;
  const rush = x.role === 'horse' && x.run >= 10, led = mine.some((o) => o.role === 'hero' && o !== x && Math.abs(o.p - x.p) < 14);
  x.cool = u.period * (boost ? 0.7 : 1); x.swing = 0.42; x.run = 0;
  let v = u.hit;
  if (!hits) v += rush ? 21 : 0;
  else if (x.role === 'band' && foe.role === 'guard') v *= 0.49;
  else if (x.role === 'horse' && foe.role === 'band') v *= 0.65;
  else if (rush) { v += foe.role === 'guard' ? 62 : 28; foe.stun = Math.max(foe.stun, 0.48); }
  v = Math.round(v * (i ? 0.63 : 1) * (led ? 1.28 : 1) * (boost ? 1.18 : 1) * (r.support[side] > 0 ? 1.32 : 1));
  if (hits) foe.life -= v; else hurt(E, r, v);
  horn(s, x.owner, 1.4);
}
function duel(s, r) {
  const a = r.units[0][0], b = r.units[1][0];
  if (!r.duel) {
    if (a?.role !== 'hero' || b?.role !== 'hero' || a.jump || b.jump || 100 - a.p - b.p > T.gap + 0.65 || s.now - r.duelAt < T.duelRest) return false;
    r.duel = { who: [a.owner, b.owner], pick: [null, null], until: s.now + T.duelTime, draws: 0 };
    for (const w of r.duel.who) s.commanders[w].duels++;
    note(s, 'duel', { a: a.owner, b: b.owner });
  }
  const d = r.duel, [x, y] = d.pick;
  if (s.now < d.until) return true;
  const win = x === y ? 0 : x === null ? -1 : y === null ? 1 : BEATS[x] === y ? 1 : -1;
  if (!win && ++d.draws < 3) { d.until = s.now + T.duelAgain; d.pick = [null, null]; return true; }
  r.duel = null; r.duelAt = s.now;
  if (win) { const w = win > 0 ? a : b; (win > 0 ? b : a).life = 0; w.life = w.max; horn(s, w.owner, 25); }
  else if (s.now < T.dusk) peace(s, r);                                       // three draws: they shake hands and go home
  else a.life = b.life = 0;
  return false;
}
export function income(s, b) {
  let pace = 1; for (const [from, k] of T.pace) if (s.now >= from) pace = k;
  const held = (s.roads[b.left].owner === -1) + (s.roads[b.right].owner === 1);
  return (1 + held * T.bridgePay) * pace * b.members.length ** -T.share;
}

export function step(s, dt) {
  if (s.over) return;
  s.now += dt;
  for (const id in s.banners) { const b = s.banners[id]; b.boost = Math.max(0, b.boost - dt); b.pay = income(s, b); b.wall = Math.min(Math.max(b.wall, wallMax(s, b)), b.wall + T.mend * (b.members.length - 1) * dt); }
  for (const o of s.commanders) {
    if (o.gold < T.goldMax) o.gold = Math.min(T.goldMax, o.gold + s.banners[o.banner].pay * dt);
    o.rest = Math.max(0, o.rest - dt); o.cross = Math.max(0, o.cross - dt);
    horn(s, o.id, 2.5 * dt);
  }
  const first = Math.round(s.now / dt) & 1;                                   // sides take turns, so nobody profits from being `a`
  for (const id in s.roads) {
    const r = s.roads[id];
    r.lock = Math.max(0, r.lock - dt);
    if (r.quiet) {
      if (s.now < T.dusk) { r.chest = Math.min(T.chestMax, r.chest + T.chest * dt); continue; }
      r.quiet = false; note(s, 'dusk', { road: r.id });
    }
    for (const k of [0, 1]) {
      r.support[k] = Math.max(0, r.support[k] - dt);
      for (const x of r.units[k]) { x.cool = Math.max(0, x.cool - dt); x.swing = Math.max(0, x.swing - dt); x.stun = Math.max(0, x.stun - dt); x.jump = Math.max(0, x.jump - dt); }
    }
    if (!duel(s, r)) for (const k of [first, 1 - first]) for (let i = 0; i < r.units[k].length; i++) act(s, r, k, i, dt);
    for (const k of [0, 1]) {
      let dead = false;
      for (const x of r.units[k]) if (x.life <= 0) {
        dead = true; horn(s, x.owner, 5);
        const by = r.units[1 - k][0]; if (by) horn(s, by.owner, 8);
        if (x.role === 'hero') { const o = s.commanders[x.owner]; o.hero = 0; o.rest = T.rest; }
      }
      if (dead) r.units[k] = r.units[k].filter((x) => x.life > 0);
    }
    const hold = (r.units[0][0]?.p ?? 0) >= 49 ? 1 : (r.units[1][0]?.p ?? 0) >= 49 ? -1 : 0;
    if (hold) {
      r.meter = clamp(r.meter + hold * dt * 1.23, -1, 1);
      if (r.meter * hold === 1) { if (r.owner !== hold) note(s, 'flag', { road: r.id, side: hold }); r.owner = hold; }
      else if (r.owner === -hold && r.meter * hold >= 0) r.owner = 0;
    }
    if (r.owner) hurt(s.banners[r.owner === 1 ? r.b : r.a], r, T.siege * (s.now >= T.dusk ? T.siegeDusk : 1) * dt);
  }
  for (const b of Object.values(s.banners)) {
    if (b.wall > 0 || !s.banners[b.id]) continue;
    const r = s.roads[b.from];
    if (!r || (r.a !== b.id && r.b !== b.id)) { b.wall = 1; continue; }        // fell in the same step as its enemy
    take(s, r, r.a === b.id ? r.b : r.a, b.id);
    if (s.over) return;
  }
  if (s.now >= T.round) {
    const [w, second] = Object.values(s.banners).sort((x, y) => y.members.length - x.members.length || y.wall - x.wall);
    s.over = { won: w.id, how: second.members.length === w.members.length ? 'wall' : 'bell', size: w.members.length, t: s.now };
  }
}
