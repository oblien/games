// Checkpoint: everything a new host needs, in under 2.5 KB. Soldiers are saved as counts and placed again far away.
import { SLOTS, emptyCrew } from '../protocol.js';
import { DUEL, TICKS } from './limits.js';
import { crew, enterPlace, fillSlot, placeHero, setAct, setTwist } from '../sim/index.js';
import { regroup, roll } from './garrison.js';
import { startRound } from './megdan.js';
import { SCRIPTS } from './scripts.js';
import { mapOf } from './missions/kit.js';

const round = (v) => Math.round(v * 100) / 100;
const TEMP = new Set(['queue', 'swings', 'presses', 'balms', 'later', 'pass', 'keep', 'fallen', 'glow', 'idle', 'prize']);
const slim = (o, skip) => Object.fromEntries(Object.entries(o).filter(([k, v]) => !skip.has(k) && v !== undefined).map(([k, v]) => [k, typeof v === 'number' ? round(v) : v]));
const none = emptyCrew();

export function save(world) {
  const goal = world.goal && { ...slim(world.goal, TEMP), rest: roll(world) };
  return {
    run: world.run, goal, megdan: world.megdan && { ...world.megdan, bits: undefined, order: undefined }, vote: world.vote ?? undefined, tally: world.tally ?? undefined, rng: world.dice,
    crew: world.heroes.map((h) => {
      if (!h.on) return 0;
      const row = { seat: h.seat, name: h.name, hero: h.hero, weapon: h.weapon, hp: Math.round(h.hp), hpMax: h.hpMax, x: Math.round(h.x), y: Math.round(h.y), rally: Math.round(h.rally), glory: Math.round(h.glory), stamina: undefined };
      const more = { bot: h.bot, path: h.path, gifts: h.gifts, fusions: h.fusions, cards: h.cards, cardsUntil: h.cardsUntil, askPath: h.askPath, embers: h.embers, downUntil: Math.round(h.downUntil), downs: h.downs, look: h.look, mark: h.mark, deeds: h.deeds, past: h.past, act: ['down', 'away', 'hay'].includes(h.act) ? h.act : undefined };
      // Only what differs from an empty slot
      for (const [k, v] of Object.entries(more)) if (v && JSON.stringify(v) !== JSON.stringify(none[k]) && JSON.stringify(v) !== '{}') row[k] = k === 'deeds' || k === 'past' ? Object.fromEntries(Object.entries(v).filter(([, n]) => n).map(([d, n]) => [d, round(n)])) : v;
      return row;
    }),
  };
}
export function load(world, saved) {
  Object.assign(world, { run: saved.run, dice: saved.rng >>> 0, vote: saved.vote ?? null, tally: saved.tally ?? null, goal: null, megdan: saved.megdan ?? null });
  const run = world.run, now = world.now;
  run.scene++;
  (saved.crew ?? []).slice(0, SLOTS).forEach((c, slot) => { if (c) fillSlot(world, slot, { seat: c.seat, name: c.name, bot: !!c.bot }); });
  enterPlace(world, run.place, (saved.crew ?? []).map((c) => c && { x: c.x, y: c.y }));
  (saved.crew ?? []).slice(0, SLOTS).forEach((c, slot) => {
    if (!c) return;
    const h = world.heroes[slot], { x, y, act, bot, ...rest } = c;
    Object.assign(h, { gifts: {}, fusions: [], cards: null, cardsUntil: 0, askPath: false, path: 0, embers: 0, deeds: {}, past: {}, downs: 0, downUntil: 0, glory: 0, mark: 0 }, rest, { bot: !!bot });
    if (act) setAct(world, h, act);
    if (h.downUntil) h.downUntil = Math.max(h.downUntil, now + 6000);
    h.safeUntil = now + TICKS.peace;
  });
  if (saved.goal && SCRIPTS[saved.goal.mission]) {
    const { rest, ...goal } = saved.goal, script = SCRIPTS[goal.mission];
    world.goal = { away: {}, posts: {}, jobs: {}, ...goal, queue: [], peace: now + TICKS.peace };
    if (['caravan', 'defend'].includes(goal.mission)) world.goal.prize = { ...world.goal.base };
    script.enter(world, world.goal, mapOf(world));
    if (goal.mission === 'defend') world.goal.prize = { x: mapOf(world).exit.x, y: mapOf(world).exit.y };
    if (!goal.over) regroup(world, rest, TICKS.peace);
  }
  if (world.megdan) {
    // The round starts again, points and embers stay.
    const m = world.megdan;
    m.bits = {};
    if (m.limit) m.limit = Math.max(m.limit, now + 35000);
    if (m.stage === 'fight' || m.stage === 'intro') { m.round = Math.max(0, m.round - 1); startRound(world); } else setTwist(world);
    for (const h of crew(world)) if (h.act === 'hay' && m.alive & (1 << h.slot)) setAct(world, h, 'idle');
  }
  for (const h of crew(world)) placeHero(world, h, h.x, h.y);
  void DUEL;
}
