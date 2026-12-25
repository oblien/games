// A match without network and picture: the fastest way to try rules, missions and bots.
//   const t = table({ bots: 4, opts: { mode: 'expedition', book: 0 } }); t.run(60); t.world.foes.length; t.results
import { flow } from '../src/modes/index.js';
import { think } from '../src/bots/index.js';
import { stepWorld, pressHero, fillSlot, dress } from '../src/sim/index.js';
import { HEROES } from '../src/protocol.js';

/** @param {{bots?:number, opts?:object, seed?:number, heroes?:string[], level?:string}} setup */
export function table({ bots = 4, opts = {}, seed = 1, heroes = HEROES } = {}) {
  const ctx = { time: seed * 1000, seats: [], solo: true, broadcast() {}, save() {}, addBot() {}, removeBot() {} };
  const world = flow.fresh(ctx), events = [];
  world.dice = seed;
  for (let slot = 0; slot < bots; slot++) { fillSlot(world, slot, { seat: 'bot-' + slot, name: 'Bot ' + slot, bot: true }); dress(world, world.heroes[slot], heroes[slot % heroes.length]); }
  const t = {
    world, events, ctx, results: null,
    begin(more = {}) { flow.begin(world, { mode: 'expedition', book: 0, level: 'company', bots: 0, sabre: true, ...opts, ...more }, ctx); return t; },
    /** until the match is over or this many seconds passed */
    run(seconds, stop) {
      for (let i = 0; i < seconds * 60 && !t.results; i++) {
        ctx.time += 1000 / 60;
        world.now = ctx.time;
        for (const hero of world.heroes) if (hero.on && hero.bot) { const { frame, presses } = think(world, hero, 1 / 60); hero.input = frame; for (const p of presses) pressHero(world, hero, p.name, p.data); }
        stepWorld(world, 1 / 60, flow.hooks);
        t.results = flow.step(world, 1 / 60, ctx) ?? t.results;
        for (const [name, data] of world.said) events.push({ time: ctx.time, name, ...data });
        world.said.length = world.cues.length = 0;
        if (stop?.(world)) break;
      }
      return t;
    },
  };
  return t;
}
