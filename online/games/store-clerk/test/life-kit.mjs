// A room without a network: the same rules object that net.js runs, stepped as fast as Node can. For life-*.test.mjs and balance.mjs.
import { gameRules } from '../src/net/game.js';
import { PHASE } from '../src/protocol.js';

/**
 * @param {{seed?:number, humans?:number, opts?:object, bots?:number}} o humans: seats with a person who does nothing unless you set room.inputs[id]
 * bots: extra helpers added by hand. opts: lobby options that differ from the defaults
 * drive: people play with the brain of a bot, so that a full crew can be simulated
 */
export function makeRoom({ seed = 1, humans = 1, opts = {}, bots = 0, saved = null, last = null, time = 0, seats: given = null, drive = false } = {}) {
  const events = [], rules = gameRules({ seed }), inputs = {}, counts = {};
  let S = null, seq = 0;
  const seats = given ?? [];
  const ctx = {
    time, seats, isHost: true, solo: humans === 1,
    seat: (id) => seats.find((s) => s.id === id) ?? null,
    input: (seat) => (seat.isBot || (drive && !inputs[seat.id]) ? rules.bot(S, seat, 1 / 30, ctx) : (inputs[seat.id] ?? { m: [0, 0], y: null, b: 0 })) ?? { m: [0, 0], y: null, b: 0 },
    broadcast(name, data) {
      counts[name] = (counts[name] ?? 0) + 1;
      if (room.record) events.push([Math.round(ctx.time), name, data]);
      room.on?.(name, data);
    },
    send() {}, save() { room.saves++; },
    addBot: () => add(true), removeBot: (id) => drop(id),
  };
  const add = (isBot) => {
    const used = new Set(seats.map((s) => s.index));
    let index = 0;
    while (used.has(index)) index++;
    const seat = { id: (isBot ? 'bot-' : 'seat-') + ++seq, index, name: isBot ? 'Bot' : 'Player ' + (index + 1), isBot, isHost: !isBot && !seats.some((s) => !s.isBot), connected: true, owner: isBot ? null : 'owner-' + seq };
    seats.push(seat);
    rules.join(S, seat, ctx);
    return seat;
  };
  const drop = (id) => {
    const k = seats.findIndex((s) => s.id === id);
    if (k < 0) return;
    rules.leave(S, seats[k], ctx);
    seats.splice(k, 1);
  };
  const room = {
    ctx, rules, seats, inputs, events, counts, saves: 0, record: false, on: null,
    get S() { return S; },
    add: () => add(false), addBot: () => add(true), drop,
    act: (seat, name, data) => rules.action(S, seat, name, data, ctx),
    step(n = 1) {
      for (let i = 0; i < n; i++) {
        ctx.time += 1000 / 30;
        rules.step(S, 1 / 30, ctx);
      }
    },
    /** Run until fn(S) is true. @returns {boolean} */
    until(fn, seconds = 60) {
      for (let i = 0; i < seconds * 30; i++) {
        if (fn(S)) return true;
        this.step();
      }
      return !!fn(S);
    },
    /** Press start and wait until the doors are open. */
    open() {
      for (const s of seats) if (!s.isBot) this.act(s, 'ready', { ready: true });
      if (S.lobby.phase === 'lobby') this.act(seats.find((s) => s.isHost), 'start', {});
      return this.until((W) => W.round.phase === PHASE.OPEN, 30);
    },
    checkpoint: () => JSON.parse(JSON.stringify(rules.checkpoint(S))),
  };
  if (saved) S = rules.restore(saved, ctx, last ?? { snapshot: null, shared: null });
  else {
    S = rules.init(ctx);
    for (let i = 0; i < humans; i++) add(false);
    for (const [key, value] of Object.entries(opts)) room.act(seats[0], 'option', { key, value });
    for (let i = 0; i < bots; i++) add(true);
  }
  return room;
}
