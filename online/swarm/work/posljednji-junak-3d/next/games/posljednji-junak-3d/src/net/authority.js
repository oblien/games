// Host side: turns the rules into the options of shared/net.js. SKELETON, package "core" completes it.
import { TICK, SNAPSHOT_HZ, INPUT_HZ, NEUTRAL, PRESSES, SAVE_VERSION, cleanInput, cleanPress } from '../protocol.js';
import { createMoveGuard } from '../../../../shared/interp.js';
import { NET } from '../data/tune.js';
import { lobby } from '../data/lobby.js';
import { stepWorld, pressHero, fillSlot, emptySlot, dress, walk } from '../sim/index.js';
import { packWorld } from './snapshot.js';

const guard = createMoveGuard({ maxSpeed: NET.maxSpeed, axes: ['x', 'y'] });

/**
 * @param {{flow: import('../modes/index.js').Flow, think: (world:object, hero:object, dt:number)=>{frame:object, presses:{name:string, data:object}[]}}} parts
 * @returns options for createNet: init restore checkpoint step input action bot join leave snapshot shared
 */
export function createAuthority({ flow, think }) {
  const slotOf = (s, seat) => s.world.heroes.find((h) => h.on && h.seat === seat.id);
  const seatIn = (s, seat, ctx) => {
    // Somebody new takes the place of a bot first, then a free slot. The slot keeps gifts, health and Glory.
    const h = slotOf(s, seat) ?? s.world.heroes.find((x) => !x.on);
    if (!h) return;
    const person = !seat.isBot;
    fillSlot(s.world, h.slot, { seat: seat.id, name: flow.nameOf?.(s.world, seat) ?? seat.name, bot: !person, self: person, remote: person && !seat.isHost && !ctx.solo });
    dress(s.world, h, s.lobby.seats[seat.id]?.pick ?? h.hero, h.weapon);
  };
  return {
    tick: TICK, snapshotHz: SNAPSHOT_HZ, inputHz: INPUT_HZ, checkpointMs: 4000, neutral: NEUTRAL,
    init: (ctx) => ({ lobby: lobby.init(ctx), world: flow.fresh(ctx), recent: [] }),
    restore(saved, ctx, last) {
      const s = { lobby: lobby.restore(saved?.lobby, last?.shared?.lobby, ctx), world: flow.fresh(ctx), recent: [] };
      if (saved?.v === SAVE_VERSION) flow.load(s.world, saved, ctx);
      return s;
    },
    checkpoint: (s) => ({ v: SAVE_VERSION, lobby: s.lobby, ...flow.save(s.world) }),
    join(s, seat, ctx) { lobby.join(s.lobby, seat, ctx); seatIn(s, seat, ctx); },
    leave(s, seat, ctx) { lobby.leave(s.lobby, seat, ctx); const h = slotOf(s, seat); if (h) emptySlot(s.world, h.slot); },
    input: (s, seat, raw) => cleanInput(raw),
    action(s, seat, name, data, ctx) {
      const hero = slotOf(s, seat);
      if (PRESSES.includes(name)) { if (hero) pressHero(s.world, hero, name, cleanPress(data, ctx.time)); return null; }
      if (lobby.owns(name)) {
        const out = lobby.action(s.lobby, seat, name, data, ctx);
        if (name === 'pick' && hero) dress(s.world, hero, data.pick, hero.weapon);
        return out;
      }
      if (!hero) throw Error('Not on the field');
      return flow.action(s.world, hero, name, data ?? {}, ctx);
    },
    bot(s, seat, dt, ctx) {
      const hero = slotOf(s, seat);
      if (!hero) return NEUTRAL;
      const { frame, presses } = think(s.world, hero, dt);
      for (const p of presses) pressHero(s.world, hero, p.name, cleanPress(p.data, ctx.time));
      return frame;
    },
    step(s, dt, ctx) {
      const world = s.world;
      world.now = ctx.time;
      const change = lobby.step(s.lobby, ctx);
      for (const seat of ctx.seats) if (!slotOf(s, seat)) seatIn(s, seat, ctx);
      if (change === 'play') flow.begin(world, s.lobby.opts, ctx);
      if (change === 'lobby') flow.camp(world, ctx);
      for (const seat of ctx.seats) {
        const hero = slotOf(s, seat);
        if (!hero) continue;
        hero.input = ctx.input(seat);
        if (hero.self && hero.input.q === hero.q && hero.input.t) {
          const p = guard((hero.guard ??= {}), hero, { x: hero.input.px, y: hero.input.py }, ctx.time);
          walk(world, hero, p.x - hero.x, p.y - hero.y, 14);
        }
      }
      stepWorld(world, dt, flow.hooks);
      const results = flow.step(world, dt, ctx);
      if (results) lobby.finish(s.lobby, results, ctx);
      for (const c of world.cues) s.recent.push(c);
      world.cues.length = 0;
      for (const [name, data] of world.said) ctx.broadcast(name, data);
      world.said.length = 0;
    },
    snapshot(s) {
      const text = packWorld(s.world, s.recent);
      s.recent = s.recent.filter((c) => (c.sent = (c.sent ?? 0) + 1) < 3); // three times each, a lost snapshot loses nothing
      return text;
    },
    shared: (s) => ({
      lobby: lobby.view(s.lobby),
      crew: s.world.heroes.map((h) => ({ seat: h.on ? h.seat : null, name: h.name, bot: h.bot, hero: h.hero, weapon: h.weapon, path: h.path, gifts: h.gifts, fusions: h.fusions, cards: h.cards, cardsUntil: h.cardsUntil, askPath: h.askPath, hpMax: h.hpMax, glory: Math.round(h.glory), embers: h.embers, look: h.look, downUntil: h.downUntil })),
      ...flow.shared(s.world),
    }),
  };
}
