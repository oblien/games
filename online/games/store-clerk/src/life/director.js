// The director: who comes in and when, what goes wrong and when, and every change of S.env (gate, waves, light, bus).
// It works through the plan of the day, scales it with the crew, and makes its own trouble when the store gets too tidy.
import { BIGS, GOODS, THING, WET } from '../data/goods.js';
import { NPC } from '../data/people.js';
import { CREW, MONTH, RIVAL, SHIFT } from '../data/shift.js';
import { TUNE } from '../data/tune.js';
import { addItem, addSpill, isDown, pushRack } from '../sim/api.js';
import { fact } from '../sim/emit.js';
import { dist, has } from '../sim/state.js';
import { anybody, clamp, dayOf, isOpen, later, left, shoppers, since, teams } from './kit.js';
import { startBoss } from './boss.js';
import { starsFor } from './score.js';
import { say } from './speaker.js';
import { fumble, inside, room, spawnShopper, waiting } from './shoppers.js';
import { fuseSpot, openSpot, shortages, startAnimal, startBig, startFight, startLeak, startThief, startTruck, startVan } from './trouble.js';
import { startStreet, stepStreet } from './rival.js';

/** What happens on this day. [seconds, incident, extra] */
function planOf(S) {
  const r = S.round, L = S.layout;
  if (r.mode === 'rival') return RIVAL.truckAt.map((t) => [t, 'drop']).concat([[RIVAL.inspector[0], 'inspector', 'rich'], [RIVAL.inspector[1], 'inspector', 'poor'], [32, 'raccoon'], [78, 'thief'], [118, 'rush']]).sort((a, b) => a[0] - b[0]);
  if (r.mode === 'month') {
    const odd = [...(L.racks.some((k) => k.kind === 'freezer') ? [[60, 'leak']] : [])];
    return [[25, 'thief'], [70, 'truck', 'piano'], [82, L.theme === 'night' ? 'raccoon' : 'goat'], [105, 'fight'], [120, 'thief'], [148, 'rush'], ...MONTH.boss.map((t) => [t, 'boss']), ...odd].sort((a, b) => a[0] - b[0]);
  }
  return dayOf(S).plan;
}

export function startDirector(S) {
  const r = S.round, day = dayOf(S);
  S.life.dir = {
    i: 0, arrive: 1.2, burst: 0, spill: S.t, shelf: S.t, hands: false, stars: 0, last: false, warned: false,
    van: r.mode === 'rival' ? 0 : r.crew >= day.vanCrew ? day.vanAt : 0, gate: 0, wave: 0, dark: 0, cut: 0, bus: 0, sale: 0, rush: 0, breeze: S.t,
  };
  if (r.mode === 'rival') startStreet(S);
}

// ------------------------------------------------------------------------------------------------ arrivals

function arrivals(S, dt) {
  const D = S.life.dir, r = S.round;
  if (r.mode === 'rival') return stepStreet(S, dt);
  if (left(S) < 7) return; // nobody comes in while the shutters go down
  if ((D.arrive -= dt) > 0) return;
  const here = inside(S, 0), crowd = waiting(S, 0).length, factor = r.mode === 'month' ? 1.15 : dayOf(S).arrivals;
  let pause = 60 / (CREW.perMinute[r.crew] * factor);
  if (D.burst > 0) (D.burst--), (pause = 0.35);
  else {
    if (since(S) < SHIFT.opening) pause *= SHIFT.openingGap;
    // Long lines scare people away. A struggling crew gets fewer customers, not a wall of failure.
    if (crowd > SHIFT.queueStop * r.crew) pause *= SHIFT.stopGap;
    else if (crowd > SHIFT.queueSlow * r.crew) pause *= SHIFT.slowGap;
    pause *= S.rng.range(0.7, 1.3);
  }
  D.arrive = pause;
  if (here < room(S) + (D.burst ? 3 : 0) && S.npcs.length < 26) spawnShopper(S);
}
export function startRush(S, seconds = SHIFT.rush, size = 0) {
  const D = S.life.dir;
  S.round.rush = true;
  D.rush = S.t + seconds * 1000;
  D.burst = size || Math.round(2 + S.round.crew / 2);
  D.arrive = Math.min(D.arrive, 0.6);
  fact(S, 'rush');
  say(S, 'rush');
}
function startSale(S) {
  const goods = S.layout.racks.filter((r) => r.kind === 'shelf' && !isDown(S, r.i)).map((r) => r.good), t = goods.length ? S.rng.pick(goods) : 0;
  S.round.sale = t;
  S.life.dir.sale = S.t + 22000;
  fact(S, 'sale2', { t });
  say(S, 'sale', { item: t });
  startRush(S, 20);
}

// ------------------------------------------------------------------------------------------------ incidents

const twin = (S, n, fn, gapSeconds, name) => {
  fn();
  for (let i = 1; i < n; i++) later(S, i * gapSeconds, name);
};
/** One incident, scaled by the crew. Also what the test page calls. */
export function incident(S, kind, extra) {
  const crew = S.round.crew, D = S.life.dir;
  if (kind === 'thief') twin(S, Math.min(4, Math.max(1, CREW.thieves[crew] + (extra ? extra - 1 : 0))), () => startThief(S, { team: randomTeam(S) }), 1.6, 'thief');
  else if (kind === 'fight') twin(S, CREW.fights[crew], () => startFight(S), 6, 'fight');
  else if (kind === 'goat') twin(S, CREW.fights[crew], () => startAnimal(S, NPC.GOAT), 5, 'goat');
  else if (kind === 'raccoon') twin(S, CREW.fights[crew] + (crew >= 4 ? 1 : 0), () => startAnimal(S, NPC.RACCOON, { team: randomTeam(S) }), 2.5, 'raccoon');
  else if (kind === 'one-thief') startThief(S, { team: randomTeam(S) });
  else if (kind === 'one-fight') startFight(S);
  else if (kind === 'one-goat') startAnimal(S, NPC.GOAT);
  else if (kind === 'one-raccoon') startAnimal(S, NPC.RACCOON, { team: randomTeam(S) });
  else if (kind === 'boss') startBoss(S);
  else if (kind === 'inspector') {
    const rich = S.cash[0] >= S.cash[1] ? 0 : 1;
    startBoss(S, { inspector: true, team: extra === 'poor' ? 1 - rich : rich, walk: 22 });
  } else if (kind === 'rush') startRush(S);
  else if (kind === 'sale') startSale(S);
  else if (kind === 'leak') startLeak(S);
  else if (kind === 'truck' || kind === 'drop') {
    const street = S.layout.street, at = street ? { x: (street.x0 + street.x1) / 2, z: (street.z0 + street.z1) / 2 } : null;
    startTruck(S, at ? { at, boxes: 4 } : {});
    const big = BIGS.findIndex((b) => b.id === (extra ?? (at ? S.rng.pick(['fridge', 'piano']) : '')));
    if (big >= 0) twin(S, Math.min(2, CREW.bigs[crew]), () => later(S, 3, 'big', { k: big, at }), 5, 'fridge');
  } else if (kind === 'cake') startBig(S, 2);
  else if (kind === 'fridge') startBig(S, 0);
  else if (kind === 'van') startVan(S);
  else if (kind === 'quiet') quiet(S, true);
  void D;
}
const randomTeam = (S) => S.rng.pick(teams(S));

/** Nothing broke for a while? Then a jar drops, or a shopper leans on a shelf. */
function quiet(S, now = false) {
  const D = S.life.dir;
  if (left(S) < 15 && !now) return;
  if (S.spills.some((s) => s.k !== WET)) D.spill = S.t;
  if (S.racks.some((r) => Math.abs(r.tilt) > 45)) D.shelf = S.t;
  if (now || S.t - D.spill > SHIFT.quietSpill * 1000) {
    D.spill = S.t;
    const here = shoppers(S).filter((n) => n.b?.mode === 'shop' && !n.b.role && n.st === 0), n = here.length ? S.rng.pick(here) : null, sells = S.layout.racks.filter((r) => GOODS[r.good].breaks && !isDown(S, r.i));
    if (n && sells.length) {
      const t = S.rng.pick(sells).good;
      fact(S, 'break', { by: -1, t, x: n.x + 0.5, z: n.z });
      addSpill(S, GOODS[t].spill, n.x + S.rng.range(-0.5, 0.5), n.z + S.rng.range(-0.3, 0.5), -1);
    }
  }
  if (S.t - D.shelf > SHIFT.quietShelf * 1000) {
    D.shelf = S.t;
    const list = S.layout.racks.filter((r) => r.kind === 'shelf' && !isDown(S, r.i) && S.layout.twist !== 'waves');
    if (list.length) {
      const r = S.rng.pick(list), dir = S.rng.sign();
      pushRack(S, r.i, 70, dir, -1); // it creaks first
      later(S, 0.45, 'lean', { rack: r.i, dir });
    }
  }
}
export function lean(S, { rack, dir }) {
  if (isOpen(S)) pushRack(S, rack, 95, dir, -1);
}

// ------------------------------------------------------------------------------------------------ the building

/** The only place that changes S.env. */
function building(S, dt) {
  const D = S.life.dir, E = S.env, t = since(S), twist = S.layout.twist;
  if (twist === 'gate') {
    const open = (t + TUNE.gate.every - 3) % TUNE.gate.every < TUNE.gate.open;
    if (open !== E.gate) (E.gate = open), fact(S, 'gate', { on: open ? 1 : 0 });
  } else if (twist === 'waves') {
    const swell = Math.sin((t / TUNE.deck.period) * Math.PI * 2) * 0.35, next = TUNE.deck.waves[D.wave];
    let deck = swell;
    if (next !== undefined && next < S.round.closesAt && t > next - TUNE.deck.warn) {
      const dir = D.wave % 2 ? -1 : 1;
      if (!D.warned) (D.warned = true), fact(S, 'wave', { dir }), say(S, 'wave');
      const k = t - next;
      if (k > 0) deck = dir * (k < 0.7 ? k / 0.7 : Math.max(0, 1 - (k - 1.6) / 1.2));
      if (k > 2.8) (D.wave++), (D.warned = false);
    }
    E.deck = clamp(deck, -1, 1);
  } else if (twist === 'power') {
    const cut = TUNE.power.cuts[D.cut];
    if (!E.dark && cut !== undefined && t > cut) {
      D.cut++;
      D.dark = S.t + TUNE.power.time * 1000;
      E.dark = true;
      S.life.fuse = { p: 0, done: false };
      fact(S, 'power', { on: 0, ...fuseSpot(S) });
    } else if (E.dark && (S.t > D.dark || S.life.fuse?.done)) {
      E.dark = false;
      S.life.fuse = null;
      fact(S, 'power', { on: 1 });
    }
  } else if (twist === 'bus') {
    const phase = t % RIVAL.busEvery, start = RIVAL.busEvery - 4;
    if (phase > start - RIVAL.busWarn && phase < start && !D.horn) (D.horn = true), fact(S, 'bus', { z: 0 }), S.rng.chance(0.4) && say(S, 'bus');
    if (phase < 1) D.horn = false;
    E.bus = phase >= start ? clamp((phase - start) / 2.4, 0.001, 1) : 0;
    if (E.bus >= 1) E.bus = 0;
  }
  void dt;
}
/** Everything quiet again: called when the doors close. */
export function calmBuilding(S) {
  Object.assign(S.env, { dark: false, deck: 0, bus: 0, gate: true });
  S.life.fuse = null;
}

// ------------------------------------------------------------------------------------------------ every step

export function stepDirector(S, dt, ctx) {
  const L = S.life, D = L.dir, r = S.round;
  if (!D) return;
  building(S, dt);
  if (!isOpen(S)) return;
  const t = since(S), plan = planOf(S);
  while (plan[D.i] && t >= plan[D.i][0]) {
    const [, kind, extra] = plan[D.i++];
    if (left(S) > 12) incident(S, kind, extra);
  }
  // Van orders: the shared job that keeps big crews busy.
  if (D.van && t >= D.van && left(S) > SHIFT.noVanAtEnd) {
    D.van = t + CREW.vanEvery[r.crew];
    if (L.vans.length < 2) startVan(S);
  }
  if (r.rush && S.t > D.rush && !r.last) r.rush = false;
  if (r.sale >= 0 && S.t > D.sale) r.sale = -1;
  arrivals(S, dt);
  if (S.t - (D.breeze ?? 0) > 500) (D.breeze = S.t), quiet(S);

  if (!r.last && left(S) <= SHIFT.lastCall) {
    r.last = true;
    fact(S, 'lastCall');
    say(S, 'lastCall');
  }
  if (r.mode === 'team') {
    const n = starsFor(S);
    if (n > D.stars) (D.stars = n), fact(S, 'star', { n }), ctx.save?.();
    // One slip left: everybody runs. Once per shift.
    if (!D.hands && S.slips[0] >= r.limit - 1 && S.slips[0] < r.limit && !S.lobby?.opts?.calm) {
      D.hands = S.t + SHIFT.allHands * 1000;
      r.hands = true;
      const by = anybody(S);
      fact(S, 'allHands', { by });
      say(S, 'lastSlip');
      say(S, 'allHands', { name: by });
    }
  }
  if (r.hands && S.t > D.hands) r.hands = false; // core makes everybody faster while it is set
}
void addItem, THING, dist, has, fumble, openSpot, shortages;
