// Megdan: friends against friends on a round stone floor. Rounds, points, twists, the burning edge, the hay.
// The core owns blows, pushes, the edge and the teeter. It reports who is out through hooks.out. Here is decided what that means.
import { NOBODY, SLOTS, TAU, angleTo, dist, openPlace } from '../protocol.js';
import { ARENAS, TWISTS } from '../data/content.js';
import { DUEL, PHASE } from '../data/tune.js';
import { startSpot } from '../data/places.js';
import { addShot, addThing, addZone, crew, cue, deed, enterPlace, hurtHero, placeHero, pushHero, random, say, setAct, setTwist } from '../sim/index.js';

export const ARENA_KEYS = ['guvno', 'bridge', 'lake', 'roof'];
const PICKS = ['sheep', 'ice', 'moustache', 'glass', 'cabbage', 'storm', 'wind'];
const bit = (slot) => 1 << slot;
const count = (mask) => [0, 1, 2, 3].filter((s) => mask & bit(s)).length;

/**
 * @param {{arena:string, forSabre?:boolean, crown?:boolean, picker?:number}} o
 * Between missions: two people play best of three, more play one round of Last Hero Standing. As a mode of its own: first to 5, or first to 15 / best after 7 rounds.
 */
export function openMegdan(world, { arena, forSabre = false, crown = false, picker = NOBODY }) {
  const n = crew(world).length, duel = n <= 2;
  world.megdan = {
    rule: duel ? 'duel' : 'standing', arena, twist: '', round: 0, need: duel ? (forSabre ? 2 : 5) : forSabre ? 0 : 15, score: [0, 0, 0, 0], teams: [-1, -1, -1, -1], alive: 0, stage: 'intro', until: 0, picker: NOBODY, cards: [], winner: NOBODY, forSabre,
    crown, rounds: duel ? (forSabre ? 3 : 9) : forSabre ? 1 : 7, limit: forSabre ? Math.round(world.now + (crown ? 90000 : duel ? 80000 : PHASE.megdanMax)) : 0, fell: [], ko: [0, 0, 0, 0], tail: 0, slump: [0, 0, 0, 0],
  };
  enterPlace(world, 'ring:' + arena);
  if (picker !== NOBODY && world.heroes[picker]?.on) askTwist(world, picker, 4000); else startRound(world);
  if (world.megdan.stage === 'pick') { line(world); }
}
/** Everybody on a spot, looking to the middle */
function line(world) {
  const list = crew(world), m = world.megdan;
  shape(world, list.length);
  list.forEach((h, i) => { const s = startSpot(world.ring, (i + m.round) % list.length, list.length); placeHero(world, h, s.x, s.y, s.a); });
}
function shape(world, n) {
  const ring = world.ring, arena = ARENAS[world.megdan.arena];
  if (ring.shape === 'box') { ring.w = arena.w; ring.h = arena.h; ring.r = Math.round(arena.w / 2); } else ring.r = DUEL.ring[Math.max(2, Math.min(4, n))];
  ring.hot = false;
}
export function startRound(world) {
  const m = world.megdan, list = crew(world), now = world.now;
  m.round++;
  Object.assign(world, { shots: [], zones: [], things: [], kolos: [], foes: [] });
  line(world);
  setTwist(world, m.twist);
  Object.assign(m, { stage: 'intro', until: Math.round(now + PHASE.round), alive: list.reduce((n, h) => n | bit(h.slot), 0), fell: [], winner: NOBODY, picker: NOBODY, cards: [], next: 0, gust: 0, began: 0, bits: {} });
  for (const h of list) {
    const hp = m.twist === 'glass' ? TWISTS.glass.hp : DUEL.hp[h.hero] ?? 100;
    Object.assign(h, { hpMax: hp, hp, stamina: 100, rally: Math.min(h.rally, 40), downUntil: 0, downs: 0, aid: 0, carry: 0, pending: [], counterUntil: 0, beats: 0, safeUntil: m.until + 150, dashReady: 0, reloadAt: 0, parryWait: 0 });
    setAct(world, h, 'idle');
  }
  if (m.twist === 'sheep') { const d = random(world); for (let i = 0; i < TWISTS.sheep.count; i++) { const a = d() * TAU, t = addThing(world, 'sheep', Math.cos(a) * (world.ring.r + 70), Math.sin(a) * (world.ring.r + 70) * (world.ring.shape === 'box' ? 0.4 : 1), { a: a + Math.PI, tag: 'sheep' }); m.bits[t.id] = d() * TAU; } }
  say(world, 'round', { stage: 'intro', n: m.round });
}
const lastPlace = (world) => { const m = world.megdan; return crew(world).slice().sort((a, b) => m.score[a.slot] - m.score[b.slot] || m.fell.indexOf(a.slot) - m.fell.indexOf(b.slot))[0]?.slot ?? NOBODY; };
function askTwist(world, picker, ms) {
  const m = world.megdan;
  Object.assign(m, { stage: 'pick', until: Math.round(world.now + ms), picker, cards: random(world).shuffle(PICKS.filter((t) => t !== m.twist)).slice(0, 3), asked: Math.round(world.now) });
}
export function pickTwist(world, hero, i) {
  const m = world.megdan;
  if (!m || m.stage !== 'pick') throw Error('Too late');
  if (m.picker !== hero.slot) throw Error('Not your turn');
  if (!m.cards[i]) throw Error('Not possible now');
  m.twist = m.cards[i];
  startRound(world);
}
/** Somebody left the ring or has no health left. Counts once. */
export function outOfRing(world, hero, how, by = NOBODY) {
  const m = world.megdan;
  if (!m || !(m.alive & bit(hero.slot)) || m.stage !== 'fight') { if (m && m.stage !== 'fight' && hero.act !== 'hay') { const s = startSpot(world.ring, hero.slot, SLOTS); placeHero(world, hero, s.x, s.y, s.a); hero.hp = Math.max(1, hero.hp); hero.downUntil = 0; } return; }
  m.alive &= ~bit(hero.slot);
  m.fell.push(hero.slot);
  if (how === 'edge') hero.deeds.out = (hero.deeds.out ?? 0) + 1;
  if (by !== NOBODY && by !== hero.slot && world.heroes[by]?.on) { m.ko[by]++; if (m.rule === 'standing') m.score[by]++; deed(world, world.heroes[by], 'ko', m.crown ? 2 : 1); }
  say(world, 'ko', { slot: hero.slot, by: by === hero.slot ? NOBODY : by, how, x: Math.round(hero.x), y: Math.round(hero.y) });
  if (how !== 'edge') cue(world, 'out', hero, { who: hero.slot });
  toHay(world, hero);
}
/** A seat in the hay (or on the bank), where they went over the edge */
export function toHay(world, hero) {
  const ring = world.ring, a = Math.hypot(hero.x, hero.y) > 40 ? Math.atan2(hero.y, hero.x) : (hero.slot * TAU) / 4, box = ring.shape === 'box', far = (box ? ARENAS[world.megdan.arena].w / 2 : DUEL.ring[4]) + 46;
  const p = box ? { x: Math.sign(Math.cos(a) || 1) * far, y: Math.max(-90, Math.min(90, hero.y)) } : { x: Math.cos(a) * far, y: Math.sin(a) * far };
  Object.assign(hero, { hp: Math.max(1, hero.hp), downUntil: 0, pending: [], struck: true, beats: 0 });
  placeHero(world, hero, p.x, p.y, a + Math.PI);
  setAct(world, hero, 'hay');
}
/** One step. Returns true when the whole Megdan is decided and the last pose has been held. */
export function stepMegdan(world, dt) {
  const m = world.megdan, now = world.now;
  for (const h of crew(world)) if (m.stage !== 'pick' && !(m.alive & bit(h.slot)) && !m.fell.includes(h.slot)) { // came in the middle of it: hay, a cabbage, and the lowest score
    m.fell.unshift(h.slot);
    m.score[h.slot] = Math.min(...crew(world).filter((o) => o !== h).map((o) => m.score[o.slot]), 99) % 99;
    toHay(world, h);
  }
  for (let s = 0; s < SLOTS; s++) if (m.alive & bit(s) && !world.heroes[s].on) m.alive &= ~bit(s);
  if (m.stage === 'pick') {
    const p = world.heroes[m.picker];
    if (now >= m.until || !p?.on || (p.bot && now > m.asked + 1300)) { m.twist = m.cards[random(world).int(0, 2)]; startRound(world); }
    return false;
  }
  if (m.stage === 'intro') {
    for (const h of crew(world)) h.safeUntil = m.until + 150;
    if (now >= m.until) { Object.assign(m, { stage: 'fight', until: 0, began: Math.round(now) }); say(world, 'round', { stage: 'fight', n: m.round }); cue(world, 'whistle', world.ring); }
    return false;
  }
  if (m.stage === 'fight') { fight(world, m, dt); return false; }
  if (m.stage === 'over') return now >= m.until;
  if (now < m.until) return false; // ko: the winner twirls the moustache
  const top = Math.max(...crew(world).map((h) => m.score[h.slot]));
  if (m.round >= m.rounds || (m.need && top >= m.need) || crew(world).length < 2 || (m.limit && now > m.limit)) { over(world, m); return false; }
  m.tail |= bit(lastPlace(world));
  askTwist(world, lastPlace(world), m.forSabre ? 3500 : PHASE.twist);
  return false;
}
function fight(world, m, dt) {
  const now = world.now, ring = world.ring, spent = now - m.began, n = count(m.alive) + m.fell.length;
  const burn = DUEL.burn.after + DUEL.burn.perFighter * n, late = m.limit && now > m.limit;
  if (spent > burn || late) {
    if (!ring.hot) { ring.hot = true; cue(world, 'burn', ring); }
    const v = DUEL.burn.speed * (late ? 5 : spent > burn + 15000 ? 2.5 : 1) * dt;
    if (ring.shape === 'box') { ring.w = Math.max(120, ring.w - 2 * v * 1.6); ring.r = Math.round(ring.w / 2); } else ring.r = Math.max(56, ring.r - v);
  }
  twists(world, m, dt);
  if (count(m.alive) > 1 && !(late && now > m.limit + 9000)) return;
  // Decided. Everybody out at once: the last one to fall wins. Out of time: the healthiest.
  const alive = crew(world).filter((h) => m.alive & bit(h.slot)).sort((a, b) => b.hp / b.hpMax - a.hp / a.hpMax), best = alive[0]?.slot ?? m.fell.at(-1);
  const order = [...alive.map((h) => h.slot), ...m.fell.filter((s) => s !== best).reverse()];
  if (!order.includes(best)) order.unshift(best);
  if (m.rule === 'duel') m.score[best]++; else order.slice(0, 3).forEach((s, i) => { m.score[s] += Math.max(0, Math.min(3, order.length) - i); });
  for (const h of crew(world)) {
    if (h.slot === best) { h.embers = 0; m.slump[h.slot] = 0; if (h.act === 'idle' || h.act === 'brace') setAct(world, h, 'taunt', PHASE.ko); } else { h.embers = Math.min(DUEL.ember.max, (h.embers ?? 0) + 1); m.slump[h.slot]++; }
    h.safeUntil = now + PHASE.ko;
  }
  m.order = order;
  Object.assign(m, { stage: 'ko', until: Math.round(now + PHASE.ko), winner: best, alive: bit(best) });
  setTwist(world);
  m.took = [...(m.took ?? []), Math.round(spent / 100) / 10].slice(-9);
  say(world, 'round', { stage: 'ko', n: m.round, winner: best });
}
/** Final order: points, then the last round */
export function ranks(world) { const m = world.megdan; return crew(world).map((h) => h.slot).sort((a, b) => m.score[b] - m.score[a] || (m.order ?? []).indexOf(a) - (m.order ?? []).indexOf(b)); }
function over(world, m) {
  const list = ranks(world), twice = m.crown ? 2 : 1;
  ['first', 'second', 'third'].forEach((name, i) => { const h = world.heroes[list[i]]; if (h && i < Math.max(1, list.length - (list.length < 3 ? 1 : 0))) deed(world, h, name, twice); });
  const best = world.heroes[list[0]];
  if (best && m.tail & bit(best.slot)) best.deeds.comeback = (best.deeds.comeback ?? 0) + 1;
  for (const h of crew(world)) h.embers = 0;
  Object.assign(m, { stage: 'over', until: Math.round(world.now + 2400), winner: list[0] ?? NOBODY });
  if (best) setAct(world, best, 'taunt', 2400);
  say(world, 'round', { stage: 'over', n: m.round, winner: list[0] });
}

// ---------------------------------------------------------------------------------------------------------------------- twists
const inside = (world, d) => { const r = world.ring; return r.shape === 'box' ? { x: (d() - 0.5) * r.w * 0.9, y: (d() - 0.5) * r.h * 0.9 } : (() => { const a = d() * TAU, q = Math.sqrt(d()) * r.r * 0.94; return { x: Math.cos(a) * q, y: Math.sin(a) * q }; })(); };
function twists(world, m, dt) {
  const now = world.now, t = TWISTS[m.twist], fighters = crew(world).filter((h) => m.alive & bit(h.slot));
  if (!t) return;
  if (m.twist === 'sheep') for (const s of world.things) {
    if (s.kind !== 'sheep') continue;
    // The flock trots across, turns outside and comes back. Whoever is in the way goes along.
    const out = Math.hypot(s.x, s.y) > world.ring.r + 90 || (world.ring.shape === 'box' && Math.abs(s.y) > world.ring.h * 0.5 + 60);
    if (out) s.a = Math.atan2(-s.y, -s.x) + Math.sin(now / 700 + (m.bits[s.id] ?? 0)) * 0.7;
    const wobble = Math.sin(now / 900 + (m.bits[s.id] ?? 0)) * 0.012, v = 78 * dt;
    s.a += wobble;
    s.x += Math.cos(s.a) * v; s.y += Math.sin(s.a) * v;
    for (const h of fighters) if (dist(h, s) < 27 && h.safeUntil < now && now > (m.bits['h' + h.slot] ?? 0) && !['dash', 'fly', 'tumble', 'teeter'].includes(h.act)) { m.bits['h' + h.slot] = Math.round(now + 900); pushHero(world, h, s.a, 62, 300); cue(world, 'snap', h, { who: h.slot, a: s.a }); }
  }
  if (now < m.next) return;
  const d = random(world);
  if (m.twist === 'cabbage') {
    m.next = now + t.every;
    const target = d() < 0.45 && fighters.length ? d.pick(fighters) : inside(world, d), to = { x: target.x + d.range(-26, 26), y: target.y + d.range(-26, 26) };
    if (world.shots.length < 18) addShot(world, 'cabbage', { x: to.x - 150 + d() * 300, y: to.y - 230 }, to, DUEL.cabbage.flight, { blow: { damage: 0, push: DUEL.cabbage.push } });
  } else if (m.twist === 'storm') {
    m.next = now + t.every;
    const target = d.pick(fighters.length ? fighters : [{ x: 0, y: 0 }]);
    for (const p of [target, inside(world, d)]) addZone(world, 'disc', p.x, p.y, t.radius, t.warn, { blow: { damage: t.damage, push: t.push }, tag: 'storm' });
  } else if (m.twist === 'wind') {
    // The flag shows the next gust 1.5 s early, then everybody is carried a few steps. A braced hero stands like a rock.
    if (!m.gust) { m.gust = Math.round((m.blow = d() * TAU) * 100) / 100; m.next = now + t.warn; return; }
    for (const h of fighters) if (h.act !== 'brace' && h.act !== 'dash' && h.act !== 'fly') pushHero(world, h, m.blow, t.push * 0.8, 340);
    cue(world, 'burn', world.ring, { a: m.blow, p: 2 });
    m.gust = 0;
    m.next = now + 4200;
  }
}
/** A cabbage that the core did not resolve itself (blow without damage) */
export function cabbageLands(world, shot) {
  const p = { x: shot.tx, y: shot.ty };
  for (const h of crew(world)) if (h.act !== 'hay' && h.slot !== shot.by && dist(h, p) < DUEL.cabbage.radius) hurtHero(world, h, { damage: 0, push: DUEL.cabbage.push, angle: angleTo(p, h), by: shot.by });
}
export const publicMegdan = (m) => m && ({ rule: m.rule, arena: m.arena, twist: m.twist, round: m.round, need: m.need, score: m.score, teams: m.teams, alive: m.alive, stage: m.stage, until: m.until, picker: m.picker, cards: m.cards, winner: m.winner, forSabre: m.forSabre, crown: m.crown, rounds: m.rounds, limit: m.limit, gust: m.gust || 0 });
export const arenaOf = (world) => openPlace(world.place).id;
