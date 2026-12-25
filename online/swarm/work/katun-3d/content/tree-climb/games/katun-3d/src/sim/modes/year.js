// CONTENT. The parts of a match that are not seasons, contests or votes: One Village and its demands, Sheep Thieves and its cards,
// the golden lamb of a tie, and the Feast.
import { ANIMALS, CLOCK, HOUSES } from '../../data/rules.js';
import { SPRING, SUMMER, AUTUMN, WINTER } from '../../data/seasons.js';
import { DEMANDS, GENERATIONS, THIEVES } from '../../data/modes.js';
import { createRng, hash } from '../../../../../shared/rng.js';
import { bank, free, mode, putDown, release, spawnItem } from '../acts.js';
import { anger } from '../bato.js';
import { spawnWolves } from '../beasts.js';
import { toCommons } from '../flock.js';
import { lamb, newAnimal, newBeast } from '../state.js';

const people = (m) => Math.max(3, m.bodies.filter((b) => !b.temp).length);

// ---- One Village ------------------------------------------------------------------------------------------------
/** What is different in this generation. From the ninth on two old troubles come back together. */
export function modsOf(gen, seed = 1) {
  if (gen <= GENERATIONS.length) return [...GENERATIONS[Math.max(1, gen) - 1].mods];
  return createRng(hash('generation', seed, gen)).shuffle(GENERATIONS.flatMap((g) => g.mods)).slice(0, 2);
}
export const generationName = (gen, mods) => (gen <= GENERATIONS.length ? GENERATIONS[Math.max(1, gen) - 1].name : mods.map((id) => GENERATIONS.find((g) => g.mods.includes(id))?.name).join(' and '));
/** Hearths that still burn, by home */
const hearths = (m) => m.homes.map((h) => !h.dark);
const alive = (m) => m.animals.filter((a) => a.mode !== 'lost').length;
const inside = (m) => m.animals.filter((a) => a.fold >= 0 && !m.homes[a.fold].dark && !['carried', 'lost', 'tug'].includes(a.mode)).length;
const total = (m, key) => m.homes.reduce((n, h) => n + h[key], 0);
const have = (m, d) => (d.id === 'animals' ? inside(m) : d.id === 'wheels' ? total(m, 'larder') - d.from : d.id === 'bundles' ? Math.max(d.have, total(m, 'stack') - d.from) : alive(m));

export function openDemand(g) {
  const { m } = g, row = DEMANDS[m.season], more = 1 + Math.max(0, m.gen - GENERATIONS.length) * 0.1, old = m.demand;
  const need = row.id === 'alive' ? Math.ceil(alive(m) * Math.min(0.9, row.need(people(m)) * more)) : Math.round(row.need(people(m)) * more);
  m.demand = { id: row.id, need, have: 0, hearths: hearths(m), gen: m.gen, best: Math.max(m.gen, old?.best ?? 0), past: old?.past ?? [], asked: [...(old?.asked ?? []), row.id], name: generationName(m.gen, m.mods), from: row.id === 'wheels' ? total(m, 'larder') : row.id === 'bundles' ? total(m, 'stack') : 0 };
  m.demand.have = have(m, m.demand);
}
export function watchDemand(g) {
  const { m } = g, d = m.demand;
  if (!d || m.kind !== 'season' || g.now < (g.demandAt ?? 0)) return;
  g.demandAt = g.now + 500;
  const n = have(m, d);
  if (n !== d.have) d.have = n;
}
/** The bell of One Village. A miss puts out the hearth where the fewest animals sleep. Three dark ones end the run. */
export function judge(g) {
  const { m } = g, d = m.demand;
  if (!d) return;
  d.have = have(m, d);
  const kept = d.have >= d.need;
  d.past = [...d.past, kept ? 'kept' : 'missed'];
  if (!kept) {
    let p = -1, least = Infinity;
    m.homes.forEach((h, i) => {
      const n = h.dark ? Infinity : m.animals.filter((a) => a.fold === i).length * 4 + h.stack + h.fire;
      if (n < least) (least = n), (p = i);
    });
    if (p >= 0) Object.assign(m.homes[p], { dark: true, fire: 0, open: true });
    d.hearths = hearths(m);
  }
  g.emit('call', { id: kept ? 'kept' : 'missed' });
  if (m.homes.every((h) => h.dark)) {
    m.plan.length = 0;
    m.last = true;
  }
}

/** Generation "Two rams": Bato has a cousin with the same opinions */
export function secondRam(g) {
  if (g.m.animals.some((a) => a.id === RAM_ID)) return;
  const a = newAnimal({ id: RAM_ID, kind: 'bato', name: 'Garonja' });
  g.m.animals.push(a);
  toCommons(g, a);
}
const RAM_ID = 26;

// ---- Sheep Thieves ----------------------------------------------------------------------------------------------
/** Morning, a long golden day, and a minute of night */
export const THIEF_LIGHT = [SPRING, AUTUMN, AUTUMN, AUTUMN, WINTER, WINTER];
export function thievesPlan(m) {
  const plan = [{ kind: 'intro', ms: CLOCK.introMs, season: SPRING }];
  for (let i = 0; i < THIEVES.bells; i++) {
    const last = i === THIEVES.bells - 1;
    plan.push({ kind: 'season', season: THIEF_LIGHT[i], ms: THIEVES.bellMs, bell: i }, { kind: 'count', season: THIEF_LIGHT[i], last, ms: last ? CLOCK.finalCountMs : 3500 });
  }
  return plan;
}
export function startThieves(g) {
  const { m } = g;
  const ewes = m.animals.filter((a) => a.kind === 'ewe').slice(0, THIEVES.ewes);
  m.animals = m.animals.filter((a) => a.kind !== 'ewe' || ewes.includes(a));
  m.mods = [];
}
/** After a season's rules were set up: no lambs, no hay, no caravan here. Only wind, wolves and the horn. */
export function quietSeason(g) {
  const { m } = g;
  const end = m.t1 - m.t0, bell = m.seg;
  g.cues = [{ at: Math.max(0, end - 8000), id: 'horn' }];
  if (m.mods.includes('gusts')) for (let at = 7000; at < end - 3000; at += 8000) g.cues.push({ at, id: 'gust' });
  g.cues.sort((a, b) => a.at - b.at);
  m.mown = null;
  m.caravan = null;
  m.items = m.items.filter((i) => i.kind !== 'hay');
  for (const h of m.homes) Object.assign(h, { site: null, stack: 0, fire: m.season === WINTER ? 6 : 0, fireAt: g.now + 1e6, pile: 0 });
  g.trouble = { seg: bell, at: g.now + 5000, n: 0 };
}
/** The card of this bell does its thing */
export function trouble(g) {
  const { m, rng } = g, T = (g.trouble ??= { seg: m.seg, at: g.now + 3000, n: 0 });
  if (m.kind !== 'season' || g.now < T.at) return;
  const { floor } = g.ground.map, bato = m.animals.find((a) => a.kind === 'bato');
  if (m.mods.includes('angryBato')) {
    T.at = g.now + 4000;
    // Whoever is nearest will do. No calm moods tonight.
    const prey = bato && m.bodies.filter((b) => free(b)).sort((a, b) => Math.hypot(a.x - bato.x, a.z - bato.z) - Math.hypot(b.x - bato.x, b.z - bato.z))[0];
    if (prey && Math.hypot(prey.x - bato.x, prey.z - bato.z) < 11) {
      bato.calmAt = 0;
      anger(g, bato, prey);
    }
  } else if (m.mods.includes('saltRain') && T.n < 3) {
    T.at = g.now + 7000;
    T.n++;
    const item = spawnItem(g, 'salt', floor.x + rng.range(-11, 11), floor.z + rng.range(-5, 4), { up: 6, by: -1 });
    if (item) item.until = g.now + 9000;
  } else if (m.mods.includes('wolves') && T.n < 1) {
    T.n++;
    T.at = g.now + 1e6;
    spawnWolves(g, 2);
  }
}
/** The deck of this match, from its seed: a new host draws the same cards */
const cardAt = (m, i) => createRng(hash('cards', m.seed)).shuffle(THIEVES.cards.map((c) => c.id))[Math.max(0, i) % THIEVES.cards.length];
/** Bell in Sheep Thieves: done at 50, otherwise the next card */
export function thiefBell(g) {
  const { m } = g;
  if (m.houseList.slice(0, m.houses).some((h) => h.banked >= THIEVES.goal)) {
    m.plan.length = 0;
    m.last = true;
    m.t1 = Math.round(g.now + CLOCK.finalCountMs);
    return;
  }
  if (m.last) return;
  const id = cardAt(m, THIEVES.bells - 1 - m.plan.filter((r) => r.kind === 'season').length);
  m.mods = [id];
  g.emit('card', { id });
}

// ---- Golden lamb ------------------------------------------------------------------------------------------------
export const GOLDEN_ID = 30;
/** Houses that share the first place */
export function tied(m) {
  const list = m.houseList.slice(0, m.houses), top = Math.max(...list.map((h) => h.banked));
  return list.flatMap((h, i) => (h.banked === top ? [i] : []));
}
const flockOf = (m, h) => m.animals.filter((a) => a.fold >= 0 && m.homes[a.fold].house === h && a.mode !== 'lost' && a.id !== GOLDEN_ID).length;
export const GOLDEN = {
  enter(g) {
    const { m } = g, { floor } = g.ground.map;
    const a = Object.assign(lamb(0), { id: GOLDEN_ID, name: 'Zlatka' });
    m.animals = m.animals.filter((o) => o.id !== GOLDEN_ID);
    m.animals.push(a);
    release(g, a, floor.x, floor.z, 'graze', 1500);
    m.beasts = m.beasts.filter((w) => w.kind === 'dog');
    // Nobody is nearer than anybody else
    const seen = [0, 0, 0];
    for (const b of m.bodies) {
      putDown(g, b, true);
      const p = g.ground.doorstep(b.home, seen[b.home]++);
      Object.assign(b, { x: p.x, z: p.z, yaw: p.yaw, up: 0, vx: 0, vz: 0, vy: 0 });
      mode(g, b, 'go', 0);
    }
    g.emit('golden', { x: floor.x, z: floor.z });
  },
  step(g) {
    const { m } = g, a = m.animals.find((o) => o.id === GOLDEN_ID), who = tied(m);
    if (who.length < 2) return;
    const home = a && a.fold >= 0 && !['carried', 'air', 'lost', 'tug'].includes(a.mode) ? m.homes[a.fold].house : -1;
    const late = m.t1 && g.now >= m.t1 - 40;
    let won = who.includes(home) && g.now - a.foldAt > 250 ? home : -1;
    if (won < 0 && late) {
      // Nobody brought it home: more sheep, then luck
      const best = Math.max(...who.map((h) => flockOf(m, h)));
      won = g.rng.pick(who.filter((h) => flockOf(m, h) === best));
    }
    if (won < 0) return;
    const b = home === won ? g.body(a.last) : null;
    bank(g, won, 1, 'bell', a?.x ?? 0, a?.z ?? 0, b && b.house === won ? b : null);
    for (const o of m.bodies) if (free(o)) mode(g, o, o.house === won ? 'cheer' : 'sulk', 1500);
    m.t1 = Math.round(Math.min(m.t1, g.now + 1800));
  },
  exit(g) {
    const { m } = g, a = m.animals.find((o) => o.id === GOLDEN_ID);
    if (tied(m).length > 1) {
      const who = tied(m), best = Math.max(...who.map((h) => flockOf(m, h)));
      bank(g, who.filter((h) => flockOf(m, h) === best)[0], 1, 'bell', 0, 0);
    }
    if (!a) return;
    for (const b of m.bodies) if (b.ids.includes(GOLDEN_ID)) putDown(g, b, true);
    m.animals.splice(m.animals.indexOf(a), 1);
  },
};

// ---- Feast ------------------------------------------------------------------------------------------------------
/** Who dances: the house with the most stars, in One Village everybody */
export const feastHouse = (m) => (m.houses === 1 ? 0 : m.houseList.slice(0, m.houses).reduce((w, h, i, all) => (h.banked > all[w].banked ? i : w), 0));
export const FEAST = {
  enter(g) {
    const { m } = g, { floor } = g.ground.map, won = feastHouse(m), dancers = m.bodies.filter((b) => b.house === won);
    m.t1 = 0;
    m.contest = m.vote = m.caravan = null;
    m.items = m.items.filter((i) => !['salt', 'snowball', 'torch', 'slipper'].includes(i.kind));
    dancers.forEach((b, i) => {
      putDown(g, b, true);
      Object.assign(b, g.ground.ring(i, dancers.length, 0.62), { up: 0, vx: 0, vz: 0, vy: 0, safeAt: 0 });
      mode(g, b, 'cheer', 1800);
    });
    const rest = m.bodies.filter((b) => b.house !== won);
    rest.forEach((b, i) => {
      putDown(g, b, true);
      Object.assign(b, g.ground.ring(i, rest.length, 1.45), { up: 0, vx: 0, vz: 0, vy: 0, safeAt: 0 });
      mode(g, b, 'sulk', 1800);
    });
    // Whoever the wolves took sits at their table, and wins at cards
    m.beasts = m.beasts.filter((w) => w.kind === 'dog');
    const lost = m.animals.filter((a) => a.mode === 'lost').slice(0, 3), x = floor.x + 9.5, z = floor.z - 2.5;
    lost.forEach((a, i) => {
      const w = (i / 3) * 6.283;
      Object.assign(a, { x: x + Math.sin(w) * 1.5, z: z + Math.cos(w) * 1.5, yaw: w + Math.PI, up: 0, vx: 0, vz: 0, mode: 'stare', until: g.now + 1e7, held: true, fold: -1 });
    });
    if (lost.length) for (const w of [1.05, 3.14, 5.24].slice(0, Math.min(2, lost.length + 1))) m.beasts.push(newBeast({ id: 8 + m.beasts.length, kind: 'wolf', x: x + Math.sin(w) * 1.6, z: z + Math.cos(w) * 1.6, yaw: w + Math.PI, mode: 'sit', until: g.now + 1e7, held: true }));
  },
  step(g) {
    const { m } = g, won = feastHouse(m);
    for (const b of m.bodies) {
      if (!free(b) && b.mode !== 'dance') continue;
      const on = (b.input.hold & 2) > 0;
      // The kolo: hold the dance button. Losers wear aprons.
      if (on) Object.assign(b, { mode: 'dance', until: g.now + 260 });
      else if (b.house !== won && b.mode !== 'sulk') Object.assign(b, { mode: 'serve', until: g.now + 260 });
    }
  },
  exit() {},
};
export const houseName = (h) => HOUSES[h]?.name ?? 'Nobody';
export { SUMMER, ANIMALS };
