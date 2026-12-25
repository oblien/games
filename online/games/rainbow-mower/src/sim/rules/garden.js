// Big Garden: one crew against the clock. Tough grass, gates, one till, workshop, rope, pests, Old Bramble. OWNER: modes.
// The parts live in src/sim/garden/. w.m.garden is what the pages see (GardenInfo in protocol.js), it changes at most twice per second.
import { BEDS, SHOP, GARDEN } from '../../content-garden.js';
import { MOWN } from '../lawn.js';
import { F } from '../../protocol.js';
import { dropMover, emit, live, packSize } from '../world.js';
import { chew, damage, toughness, resist, push, baseSpeed } from '../garden/grass.js';
import { setupBeds, stepBeds, recount, share } from '../garden/beds.js';
import { setupCrew, stepCrew, buy, cost, price } from '../garden/crew.js';
import { harvest, hard, strength } from '../garden/harvest.js';
import { rope } from '../garden/rope.js';
import { pests, popped, brambleLeft, restorePests } from '../garden/pests.js';
import { think } from '../garden/bots.js';
import { walls } from '../arena-events.js';

/**
 * Lost tries in a row by person, so the next one starts with a free upgrade. Every match is a new world, only the people stay the same.
 * World ids grow within a room: a smaller one means that this is another room, where nobody has lost yet.
 */
const lost = new Map();
const people = (w) => {
  const seats = live(w).map((m) => m.seat).filter(Boolean);
  return seats.length ? seats : [w.opts]; // bots among themselves, in tests
};
const triesOf = (w) => Math.max(0, ...people(w).map((who) => (lost.get(who)?.world < w.id ? lost.get(who).n : 0)));
const remember = (w, n) => people(w).forEach((who) => (n ? lost.set(who, { n, world: who === w.opts ? 0 : w.id }) : lost.delete(who)));
const level = (w) => GARDEN.hard[w.opts.hard] ?? GARDEN.hard.proper;
const minutes = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

export const garden = {
  id: 'garden',
  systems: [rope, pests, walls],
  setup(w) {
    const tries = triesOf(w);
    w.len = GARDEN.length + level(w).time;
    w.m.tries = tries;
    w.m.wonAt = 0;
    setupBeds(w);
    setupCrew(w, Math.min(GARDEN.free, tries));
    publish(w);
  },
  /** The saw of m is on cell i. */
  cut(w, m, i) {
    if (w.lawn.own[i] === MOWN || m.pack.length >= packSize(w, m)) return 0;
    const power = strength(w, m), what = harvest(w, m, i, power);
    if (what === 2) resist(m, w.lawn, i, m, w.t, power, toughness(w.arena, i, hard(w)), m.base);
    return what;
  },
  /** The same on every page, from what it knows: crew levels and difficulty in shared().mode, the pack in the flags. */
  predict(at, i) {
    const { lawn, m, mode, t } = at;
    if (lawn.own[i] === MOWN || m.flags & F.FULL) return 0;
    const power = damage(mode?.level?.[0] ?? 0, m.flags & F.FRENZY), hits = toughness(lawn.arena, i, mode?.hard ?? 1), what = chew(lawn, i, t, power, hits);
    if (what === 2) resist(at, lawn, i, m, t, power, hits, baseSpeed(mode?.level?.[4] ?? 0));
    return what;
  },
  ground: push,
  price,
  /** One crew: nobody robs anybody. */
  touch: () => true,
  action(w, m, name, data) {
    if (name !== 'buy') return undefined;
    const reply = buy(w, m, data?.id);
    publish(w);
    return reply;
  },
  think,
  step(w) {
    const news = stepBeds(w);
    stepCrew(w);
    const { finished } = w.m.beds;
    if (popped(w) && share(w, 7) === 1) finished[7] = true;
    // Won as soon as nothing is left to do. The last tufts still fall in a wave, but the clock does not matter any more.
    if (!w.m.wonAt && popped(w) && BEDS.every(({ id }) => id === BEDS.length || finished[id])) {
      w.m.wonAt = w.t;
      emit(w, 'star', { count: starsFor(w.len - w.t) });
    }
    if (news || w.t >= w.m.publishAt) publish(w);
  },
  over(w) {
    const { wonAt } = w.m;
    if (wonAt) {
      if (w.t < wonAt + 2 || (w.m.beds.waves.length && w.t < wonAt + 6)) return null; // everybody sees the last tufts fall
      const left = Math.max(0, w.len - wonAt), stars = starsFor(left);
      remember(w, 0);
      publish(w, stars);
      return { winners: live(w).map((m) => m.slot), team: -1, stars, title: ['', 'Garden saved!', 'Lovely garden!', 'Perfect garden!'][stars], subtitle: minutes(left) + ' before the Mayor arrives' };
    }
    if (w.t < w.len) return null;
    const mown = Math.floor(w.lawn.share(MOWN) * 100);
    remember(w, w.m.tries + 1);
    publish(w);
    return { winners: [], team: -1, stars: 0, title: mown >= 70 ? 'So close!' : 'Time is up!', subtitle: mown + '% mown. Next try: ' + ['one free upgrade', 'two free upgrades', 'three free upgrades'][Math.min(GARDEN.free, w.m.tries + 1) - 1] };
  },
  shared: (w) => w.m.garden,
  save(w) {
    const { crew, beds, pests: p } = w.m, b = p.bramble, tries = !w.over ? w.m.tries : w.over.stars ? 0 : w.m.tries + 1;
    return { till: Math.floor(crew.till), level: crew.level, open: beds.open.map(Number), tries, planted: p.planted.map((v) => (v === true ? 1 : 0)), bramble: b.state || b.hp <= 0 ? [Math.round(b.hp), b.max, b.sneezes] : null };
  },
  load(w, data) {
    const { crew, beds } = w.m;
    Object.assign(crew, { till: data.till, level: data.level, sync: true });
    beds.open = data.open.map((v) => !!v);
    recount(w);
    w.m.tries = data.tries;
    remember(w, data.tries);
    for (const o of [...w.movers]) if (o.kind === 'mole' || o.kind === 'weed') dropMover(w, o);
    restorePests(w, { planted: data.planted.map((v) => (v ? true : undefined)), bramble: data.bramble });
    stepCrew(w);
    publish(w);
  },
};
const starsFor = (left) => GARDEN.stars.filter((s) => left >= s).length;

/** What the pages know. A new object only when something changed. */
function publish(w, stars = 0) {
  const { crew, beds } = w.m;
  w.m.publishAt = w.t + 0.5;
  const next = {
    till: Math.floor(crew.till), level: [...crew.level], price: SHOP.map((_, k) => cost(w, k)), done: BEDS.map(({ id }) => (beds.finished[id] ? 100 : Math.min(99, Math.floor(share(w, id) * 100)))),
    open: BEDS.reduce((sum, { id }) => sum | (beds.open[id] ? 1 << (id - 1) : 0), 0), until: Math.round(w.t0 + w.len * 1000), stars, bramble: w.m.pests ? brambleLeft(w) : -1,
    try: w.m.tries + 1, hard: level(w).hits,
  };
  if (w.m.garden && JSON.stringify(next) === JSON.stringify(w.m.garden)) return;
  w.m.garden = next;
}
