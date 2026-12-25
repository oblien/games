// The only place that talks to shared/net.js. Everything else asks this object.
//
//   const match = createMatch(game, { onChange, onSay, onPhase });
//   each picture frame:  match.frame();  draw(match.battle, match.fraction);  for (const e of match.battle.take()) ...
//   a button:            match.act('build', pad, variant)          -> Promise<true>, rejects with a short reason
//
import { createNet } from '../../../../shared/net.js';
import { CMD_BURST, CMD_RATE, FENCE_HZ, LEAD, OP, SIM_HZ, VERSION, cleanCommand, cleanSay } from '../protocol.js';
import { awards, headline, table } from '../sim/awards.js';
import { BOT_NAMES } from '../sim/data.js';
import { mixSeed } from '../sim/math.js';
import { Lockstep } from './lockstep.js';
import { buildConfig, createRoom } from './lobby.js';

const no = (reason) => {
  throw Error(reason);
};
const END_SCENE = 5000; // ms between the end of the battle and the results screen

/**
 * @param {any} game ONVO game
 * @param {{ onChange?:(keys:string[])=>void, onSay?:(slot:number, kind:number, value:number, x:number, y:number)=>void, onPhase?:(phase:string)=>void, onBattle?:(battle:object|null)=>void }} hooks
 *   onChange: lobby or match info changed, redraw screens. onBattle: a new Battle object starts to be played (new round, late join, resync)
 */
export function createMatch(game, hooks = {}) {
  const room = createRoom(), now = game.env?.now ?? (() => performance.now()); // tests bring their own clock
  /** @type {Lockstep|null} */
  let play = null; // the battle on this device
  let syncing = false, syncAt = -1e9, last = 0, stepAt = 0, current = null;
  const buckets = new Map();

  const fresh = (ctx) => ({ lobby: room.init(ctx), info: { round: 0, cfg: null, seats: [], names: [], tally: [0, 0], unlocked: 0, stars: '' }, endAt: 0 });
  const swap = (next) => {
    play = next;
    hooks.onBattle?.(next?.battle ?? null);
  };

  // ---- host -------------------------------------------------------------------------------------------------------------------
  function startRound(s, ctx) {
    const seed = mixSeed(Math.floor(ctx.time), s.lobby.round, ctx.seats.length) >>> 1;
    const made = buildConfig(s.lobby, ctx.seats.filter((x) => !x.isBot), seed);
    s.info = { ...s.info, ...made, round: s.info.round + 1 };
    s.endAt = 0;
    swap(new Lockstep(s.info.cfg, s.info.round, true));
    ctx.save();
  }
  function command(ctx, slot, cmd) {
    const row = play.stamp(slot, cmd);
    ctx.broadcast('c', row);
  }
  /** A person takes the place of a bot, preferably on the side with fewer people */
  function dropIn(s, seat, ctx) {
    const { cfg, seats, names } = s.info, people = [0, 1].map((side) => seats.filter((id, i) => id && cfg.slots[i].side === side).length);
    const free = seats.map((id, i) => i).filter((i) => !seats[i]).sort((a, b) => people[cfg.slots[a].side] - people[cfg.slots[b].side] || a - b)[0];
    if (free === undefined) return;
    seats[free] = seat.id;
    names[free] = seat.name;
    command(ctx, free, [OP.auto, 0, 0, 0]);
  }
  function stepOut(s, seat, ctx) {
    const i = s.info.seats.indexOf(seat.id);
    if (i < 0) return;
    s.info.seats[i] = null;
    s.info.names[i] = BOT_NAMES[(i + s.info.round) % BOT_NAMES.length];
    if (play && !play.battle.over) command(ctx, i, [OP.auto, s.lobby.opts.bots, 0, 0]);
  }
  const running = (s) => s.lobby.phase === 'play' && play?.host;
  function results(s) {
    const b = play.battle, { seats, names, cfg } = s.info, id = (slot) => seats[slot] ?? 'slot-' + slot;
    if (b.duel && b.result.winner >= 0) s.info.tally[b.result.winner]++;
    return { title: headline(b), winner: b.result.winner, reason: b.result.reason, points: b.result.points, stars: b.result.stars, mode: cfg.mode, map: cfg.map, tally: s.info.tally.slice(), rows: table(b).map((r) => ({ id: id(r.slot), name: names[r.slot], team: r.side, ...r })), awards: awards(b).map((a) => ({ ...a, player: id(a.slot), name: names[a.slot] })) };
  }

  const net = createNet(game, {
    tick: SIM_HZ, snapshotHz: FENCE_HZ, neutral: null, privateReplies: true, checkpointMs: 4000,
    init: fresh,
    checkpoint: (s) => ({ v: VERSION, lobby: s.lobby, info: s.info, endAt: s.endAt, sync: running(s) ? play.sync() : null, tick: running(s) ? play.battle.tick : 0 }),
    restore(saved, ctx, before) {
      const s = { ...fresh(ctx), ...(saved?.v === VERSION ? { info: saved.info, endAt: saved.endAt } : {}) };
      s.lobby = room.restore(saved?.lobby, before.shared?.lobby, ctx);
      if (before.shared?.info) s.info = structuredClone(before.shared.info);
      if (s.lobby.phase === 'play') {
        // the newest state wins: this page may have played the battle as a guest, else the checkpoint
        const mine = play && play.round === s.info.round && !play.lost ? play : null;
        const next = mine ?? (saved?.sync && saved.sync.round === s.info.round ? Lockstep.from(s.info.cfg, saved.sync, true, saved.tick) : null);
        if (next) {
          next.host = true;
          if (next !== play) swap(next);
        } else s.lobby.phase = 'lobby';
      }
      return s;
    },
    join(s, seat, ctx) {
      room.join(s.lobby, seat, ctx);
      if (!seat.isBot && running(s) && !s.info.seats.includes(seat.id)) dropIn(s, seat, ctx);
    },
    leave(s, seat, ctx) {
      room.leave(s.lobby, seat, ctx);
      if (!seat.isBot) stepOut(s, seat, ctx);
    },
    action(s, seat, name, data, ctx) {
      if (room.owns(name)) return room.action(s.lobby, seat, name, data, ctx);
      if (name === 'sync') return running(s) ? play.sync() : no('No battle');
      const slot = s.info.seats.indexOf(seat.id);
      if (name === 'say') {
        const say = cleanSay(data) ?? no('Unknown');
        ctx.broadcast('say', [slot, ...say]);
        return true;
      }
      if (name === 'progress') {
        if (Number.isInteger(data) && data > s.info.unlocked && data < 48) s.info.unlocked = data;
        return true;
      }
      if (name !== 'c') no('Unknown');
      if (!running(s) || play.battle.over) no('No battle');
      if (slot < 0) no('You are watching');
      const cmd = cleanCommand(data) ?? no('Unknown');
      const b = buckets.get(seat.id) ?? { left: CMD_BURST, at: ctx.time };
      b.left = Math.min(CMD_BURST, b.left + ((ctx.time - b.at) * CMD_RATE) / 1000);
      b.at = ctx.time;
      buckets.set(seat.id, b);
      if (b.left < 1) no('Too fast');
      b.left--;
      command(ctx, slot, cmd);
      return true;
    },
    step(s, dt, ctx) {
      const change = room.step(s.lobby, ctx);
      if (change === 'play') startRound(s, ctx);
      if (!running(s)) return;
      if (!play.battle.over) {
        play.tick();
        stepAt = now();
        return;
      }
      s.endAt ||= ctx.time + END_SCENE;
      if (ctx.time >= s.endAt) {
        s.endAt = 0;
        room.finish(s.lobby, results(s), ctx);
      }
    },
    snapshot: (s) => (running(s) ? play.now : [0, 0, 0, 0, 0]),
    shared: (s) => ({ lobby: room.view(s.lobby), info: s.info }),
    onSnapshot(f, info) {
      if (info.local || !Array.isArray(f) || !f[0]) return;
      if (info.reset && play) play.lost = true; // the host started again: its history may differ
      current = f;
      if (!play || play.round !== f[0]) return;
      play.fence(f);
    },
    onEvent(name, data) {
      if (name === 'c' && play && !play.host) play.receive(data);
      if (name === 'say') hooks.onSay?.(...data);
    },
    onShared(shared, changed) {
      if (shared.lobby?.phase === 'lobby' && play) swap(null);
      hooks.onChange?.(changed);
    },
    onPlayers: () => hooks.onChange?.(['players']),
    onPhase(phase) {
      if (phase === 'solo' || phase === 'joining') swap(null);
      hooks.onPhase?.(phase);
      hooks.onChange?.(['phase']);
    },
  });

  // ---- guest -----------------------------------------------------------------------------------------------------------------
  /** Fetch the battle of the host when this device has none, the wrong one or a wrong state */
  function follow(t) {
    const { lobby, info } = net.shared;
    if (net.isHost || net.phase !== 'live' || !info?.cfg || !current || current[0] !== info.round || lobby?.phase !== 'play') return;
    if ((play && play.round === info.round && !play.lost) || syncing || t - syncAt < 1200) return;
    syncing = true;
    syncAt = t;
    net.act('sync', 0).then(
      (sync) => {
        syncing = false;
        if (sync.round !== net.shared.info?.round) return;
        const next = Lockstep.from(net.shared.info.cfg, sync, false, Math.max(sync.tick, current[1] - 2));
        if (!next) return;
        // rows that arrived while the answer was travelling
        if (play && play.round === next.round) for (const r of [...play.rows, ...play.early.values()].sort((a, b) => a[0] - b[0])) next.receive(r);
        next.fence(current);
        swap(next);
      },
      () => (syncing = false),
    );
  }

  return {
    net,
    room,
    /** @returns {import('../sim/battle.js').Battle|null} */
    get battle() {
      return play?.battle ?? null;
    },
    get info() {
      return net.shared.info ?? null;
    },
    get lobby() {
      return net.shared.lobby ?? null;
    },
    /** my Slot in the battle or null = watching */
    get slot() {
      const i = net.shared.info?.seats.indexOf(net.me?.id ?? '') ?? -1;
      return i >= 0 ? (play?.battle.slots[i] ?? null) : null;
    },
    /** side I look at the valley from */
    get side() {
      return this.slot?.side ?? 0;
    },
    nameOf: (slot) => net.shared.info?.names[slot] ?? '',
    isPerson: (slot) => !!net.shared.info?.seats[slot],
    /** 0..1 progress to the next step, for smooth pictures */
    get fraction() {
      return !play ? 1 : play.host ? Math.min(1, ((now() - stepAt) * SIM_HZ) / 1000) : play.fraction;
    },
    /** Call once per picture frame */
    frame() {
      const t = now(), ms = Math.min(1000, t - last);
      last = t;
      follow(t);
      if (play && !play.host && !play.lost && (net.phase === 'live' || net.phase === 'reconnecting')) play.advance(ms);
    },
    /** @param {string} name of OPS @returns {Promise<true>} */
    act: (name, a = 0, b = 0, c = 0) => net.act('c', [OP[name], Math.round(a), Math.round(b), Math.round(c)]),
    say: (kind, value = 0, x = 0, y = 0) => net.act('say', [kind, value, Math.round(x), Math.round(y)]),
    lobbyAct: (name, data) => net.act(name, data),
    progress: (map) => net.act('progress', map),
    /** for tests and the debug line */
    get debug() {
      return play ? { round: play.round, tick: play.battle.tick, limit: play.limit, lost: play.lost, key: play.key.tick, sum: play.key.sum, rows: play.rows.length, host: play.host } : null;
    },
    LEAD,
    handlers: net.handlers,
    dispose: () => net.dispose(),
  };
}
