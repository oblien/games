// The only place that talks to shared/net.js. Everything else asks this object.
//
//   const match = createMatch(game, { onChange, onSay, onPhase });
//   each picture frame:  match.frame(() => board.before());  draw(match.battle, match.fraction);  for (const e of match.battle.take()) ...
//   a button:            match.act('build', pad, variant)          -> Promise<true>, rejects with a short reason
//
import { createNet } from '../../../../shared/net.js';
import { CMD_BURST, CMD_RATE, FENCE_HZ, LEAD, OP, OPS, SIM_HZ, VERSION, clampArg, cleanCommand, cleanSay } from '../protocol.js';
import { awards, headline, table } from '../sim/awards.js';
import { BOT_NAMES } from '../sim/data.js';
import { mixSeed } from '../sim/math.js';
import { pack } from '../sim/codec.js';
import { Lockstep } from './lockstep.js';
import { buildConfig, campaignOpen, chooseMap, createRoom, short, villageSize } from './lobby.js';
import { createSender, fetchSync, readFence, readRows, readSync, writeFence, writeRows, writeSync } from './wire.js';

const no = (reason) => {
  throw Error(reason);
};
const END_SCENE = 5000; // ms between the end of the battle and the results screen
const COUSIN_AWAY = 3000, COUSIN_IDLE = 45000; // ms until a bot helps somebody whose connection is gone, who does nothing
const COUSIN = 2; // level of that bot
const BATCH = 250; // ms between two reliable packets of commands. The fences carry them faster
const RETRY = 1200; // ms between two questions for the whole battle

/**
 * @param {any} game ONVO game
 * @param {{ onChange?:(keys:string[])=>void, onSay?:(slot:number, kind:number, value:number, x:number, y:number)=>void, onPhase?:(phase:string)=>void, onBattle?:(battle:object|null)=>void }} hooks
 *   onChange: lobby or match info changed, redraw screens. onBattle: a new Battle object starts to be played (new round, late join, resync)
 */
export function createMatch(game, hooks = {}) {
  const room = createRoom(), now = game.env?.now ?? (() => performance.now()), random = game.env?.random ?? (() => Math.random()); // tests bring their own clock
  /** @type {Lockstep|null} */
  let play = null; // the battle on this device
  /** @type {Lockstep|null} */
  let shadow = null; // guest: the same battle from the host's text, catching up out of sight before it replaces `play`
  let syncing = false, syncAt = -1e9, last = now(), current = null;
  let idle = null; // guest: { life, round } while no battle runs
  let loose = []; // guest: commands that arrived while no battle was there to take them
  const buckets = new Map(), sender = createSender(), stats = { syncs: 0, reasons: [] };

  const fresh = (ctx) => ({ lobby: room.init(ctx), info: { round: 0, life: 1 + Math.floor(random() * 1e6), cfg: null, seats: [], names: [], tally: [0, 0], unlocked: 0, stars: '', next: null }, endAt: 0, seed: 0, active: {}, away: {}, helped: {}, past: {} });
  let ready = false; // a reloaded host has its battle back before createMatch() returns: tell nobody before that
  function swap(next) {
    if (next === play) return;
    play = next;
    shadow = null;
    if (ready) hooks.onBattle?.(next?.battle ?? null);
  }
  /** The newest facts about the battle. The host reads its own state, the public copy is up to 0.1 s older */
  const facts = () => (net.isHost ? net.state?.info : null) ?? net.shared.info ?? null;

  // ---- host -------------------------------------------------------------------------------------------------------------------
  const running = (s) => s.lobby.phase === 'play' && !!play?.host;
  const persons = (ctx) => ctx.seats.filter((x) => !x.isBot);
  /** The countdown begins: decide the map now, so that everybody can paint it before the battle */
  function prepare(s, ctx) {
    const { opts } = s.lobby, n = persons(ctx).length;
    s.seed = mixSeed(Math.floor(ctx.time), s.lobby.round, n, Math.floor(random() * 65536)) >>> 1;
    s.info.next = { mode: opts.mode, map: chooseMap(opts, s.seed, s.info.cfg), sizes: Array(opts.mode === 'feud' ? 2 : 1).fill(villageSize(opts, n)) };
  }
  function startRound(s, ctx) {
    if (!s.info.next) prepare(s, ctx);
    s.info = { ...s.info, ...buildConfig(s.lobby, persons(ctx), s.seed, s.info.cfg), round: s.info.round + 1, next: null };
    Object.assign(s, { endAt: 0, active: {}, away: {}, helped: {}, past: {} });
    for (const x of persons(ctx)) {
      s.active[x.id] = ctx.time;
      if (!x.connected) s.away[x.id] = ctx.time;
    }
    batch.length = 0;
    const next = new Lockstep(s.info.cfg, s.info.round, true, now);
    next.life = s.info.life;
    swap(next);
    ctx.save();
  }
  const batch = []; // commands that still have to travel on the reliable way
  let batchAt = 0;
  const command = (slot, cmd) => batch.push(play.stamp(slot, cmd));
  function flush(ctx) {
    if (!batch.length || ctx.time - batchAt < BATCH) return;
    batchAt = ctx.time;
    if (!ctx.solo) ctx.broadcast('c', [play.round, writeRows(batch.splice(0, 200))]);
    else batch.length = 0;
  }
  /** A person takes the place of a bot: his old one, else on the side with fewer people */
  function dropIn(s, seat, ctx) {
    const { cfg, seats, names } = s.info, people = [0, 1].map((side) => seats.filter((id, i) => id && cfg.slots[i].side === side).length);
    const free = seats.map((id, i) => i).filter((i) => !seats[i]).sort((a, b) => people[cfg.slots[a].side] - people[cfg.slots[b].side] || a - b), old = s.past[seat.owner];
    const i = free.includes(old) ? old : free[0];
    if (i === undefined) return;
    seats[i] = seat.id;
    names[i] = short(seat.name);
    s.active[seat.id] = ctx.time;
    command(i, [OP.auto, 0, 0, 0]);
  }
  function stepOut(s, seat) {
    const i = s.info.seats.indexOf(seat.id);
    for (const key of ['active', 'away', 'helped']) delete s[key][seat.id];
    if (i < 0) return;
    if (seat.owner) s.past[seat.owner] = i;
    s.info.seats[i] = null;
    s.info.names[i] = BOT_NAMES[(i + s.info.round) % BOT_NAMES.length];
    if (running(s) && !play.battle.over) command(i, [OP.auto, s.lobby.opts.bots, 0, 0]);
  }
  /** "Ana's cousin": a bot helps people who are away or do nothing, until their first command */
  function cousins(s, ctx) {
    for (const [i, id] of s.info.seats.entries()) {
      if (!id || s.helped[id]) continue;
      const gone = s.away[id] !== undefined && ctx.time - s.away[id] > COUSIN_AWAY, idle = ctx.time - (s.active[id] ??= ctx.time) > COUSIN_IDLE;
      if (!gone && !idle) continue;
      s.helped[id] = 1;
      command(i, [OP.auto, COUSIN, 0, 0]);
    }
  }
  function takeBack(s, id, ctx) {
    s.active[id] = ctx.time;
    if (!s.helped[id]) return;
    delete s.helped[id];
    const i = s.info.seats.indexOf(id);
    if (i >= 0 && running(s) && !play.battle.over) command(i, [OP.auto, 0, 0, 0]);
  }
  function results(s) {
    const b = play.battle, { seats, names, cfg } = s.info, id = (slot) => seats[slot] ?? 'slot-' + slot;
    if (b.duel && b.result.winner >= 0) s.info.tally[b.result.winner]++;
    if (cfg.mode === 'campaign' && b.result.winner === 0) {
      s.info.unlocked = Math.max(s.info.unlocked, Math.min(47, cfg.map + 1));
      const stars = [...(s.info.stars || '').padEnd(48, '0')];
      stars[cfg.map] = String(Math.max(+stars[cfg.map], b.result.stars));
      s.info.stars = stars.join('');
    }
    return { title: headline(b), winner: b.result.winner, reason: b.result.reason, points: b.result.points, stars: b.result.stars, mode: cfg.mode, map: cfg.map, wave: b.wave, tally: s.info.tally.slice(), rows: table(b).map((r) => ({ id: id(r.slot), name: names[r.slot], team: r.side, ...r })), awards: awards(b).map((a) => ({ ...a, player: id(a.slot), name: names[a.slot] })) };
  }
  /** Everything a reloaded page or a new host needs. The battle of this very moment, smaller than keyframe + commands since then */
  function save(s, more) {
    const { gone, ...lobby } = s.lobby, out = { v: VERSION, lobby: { ...lobby, gone: Object.fromEntries(Object.entries(gone).slice(-4)) }, info: s.info, endAt: s.endAt, past: s.past, sync: null, ...more };
    if (!running(s)) return out;
    const b = play.battle;
    out.sync = writeSync({ round: play.round, tick: b.tick, next: play.next, key: pack(b), rows: play.rows.filter((r) => r[1] > b.tick) });
    return out;
  }
  /** One counter for everything a person may send: commands count 1, shouts 2 */
  function tooFast(seat, ctx, cost = 1) {
    const b = buckets.get(seat.id) ?? { left: CMD_BURST, at: ctx.time };
    b.left = Math.min(CMD_BURST, b.left + (Math.max(0, ctx.time - b.at) * CMD_RATE) / 1000);
    b.at = ctx.time;
    buckets.set(seat.id, b);
    if (b.left < cost) no('Too fast');
    b.left -= cost;
  }

  const net = createNet(game, {
    tick: SIM_HZ, snapshotHz: FENCE_HZ, neutral: null, privateReplies: true, checkpointMs: 4000,
    init: fresh,
    checkpoint: (s) => save(s),
    handover: (s) => save(s, { handover: 1, recent: running(s) ? writeRows(play.rows.filter((r) => r[1] > play.limit - 180)) : '' }),
    restore(saved, ctx, before) {
      const known = saved?.v === VERSION ? saved : null, s = fresh(ctx), life = s.info.life;
      // The old host hands over the truth. After a reload the checkpoint is all there is. In between, the last thing this page saw is newer than the checkpoint
      const seen = known?.handover ? null : before.shared;
      const info = seen?.info ?? known?.info;
      s.lobby = room.restore(known?.lobby, seen?.lobby, ctx);
      if (info) s.info = { ...structuredClone(info), life };
      Object.assign(s, { endAt: known?.endAt ?? 0, past: known?.past ?? {} });
      if (s.lobby.phase !== 'play') return s;
      // This page may have played the battle as a guest all the time. Then only the newest commands are missing
      const mine = play && play.round === s.info.round && play.life === info?.life && !play.lost ? play : null, sync = known?.sync ? readSync(known.sync) : null;
      if (mine && known?.recent) for (const row of readRows(known.recent) ?? []) mine.receive(row);
      const next = mine && !mine.lost ? mine : sync?.round === s.info.round ? Lockstep.from(s.info.cfg, sync, true, 0, now) : null;
      if (!next) {
        s.lobby.phase = 'lobby';
        return s;
      }
      next.lead();
      next.life = life;
      for (const [i, id] of s.info.seats.entries()) if (id && next.battle.slots[i].bot) s.helped[id] = 1;
      swap(next);
      return s;
    },
    join(s, seat, ctx) {
      room.join(s.lobby, seat, ctx);
      if (!seat.isBot && running(s) && !s.info.seats.includes(seat.id)) dropIn(s, seat, ctx);
    },
    leave(s, seat, ctx) {
      room.leave(s.lobby, seat, ctx);
      buckets.delete(seat.id);
      if (!seat.isBot) stepOut(s, seat);
    },
    presence(s, seat, connected, ctx) {
      if (!connected) s.away[seat.id] = ctx.time;
      else {
        delete s.away[seat.id];
        takeBack(s, seat.id, ctx);
      }
    },
    action(s, seat, name, data, ctx) {
      if (room.owns(name)) {
        if (name === 'option' && data?.key === 'camp' && Number.isInteger(data.value) && !campaignOpen(data.value, s.info.unlocked, persons(ctx).length)) no('Win the map before it first');
        return room.action(s.lobby, seat, name, data, ctx);
      }
      if (name === 'sync') return running(s) ? sender(play.sync(), data) : no('No battle');
      const slot = s.info.seats.indexOf(seat.id);
      if (name === 'say') {
        const say = cleanSay(data) ?? no('Unknown');
        tooFast(seat, ctx, 2);
        ctx.broadcast('say', [slot, ...say]);
        return true;
      }
      if (name === 'progress') {
        if (Number.isInteger(data) && data > s.info.unlocked && data < 48) s.info.unlocked = data;
        return true;
      }
      if (name === 'stop') {
        if (!seat.isHost && !ctx.solo) no('Only the host can do that');
        if (s.lobby.phase !== 'play') no('No battle');
        s.lobby.phase = 'lobby';
        s.lobby.results = null;
        for (const row of Object.values(s.lobby.seats)) row.ready = false;
        ctx.save();
        return true;
      }
      if (name !== 'c') no('Unknown');
      if (!running(s) || play.battle.over) no('No battle');
      if (slot < 0) no('You are watching');
      const cmd = cleanCommand(data) ?? no('Unknown');
      tooFast(seat, ctx);
      takeBack(s, seat.id, ctx);
      command(slot, cmd);
      return true;
    },
    step(s, dt, ctx) {
      const change = room.step(s.lobby, ctx), { phase } = s.lobby;
      if (change === 'play') startRound(s, ctx);
      else if (phase === 'countdown' && !s.info.next) prepare(s, ctx);
      else if (phase !== 'countdown' && s.info.next) s.info.next = null;
      if (phase === 'lobby' && play) swap(null);
      if (!running(s)) return;
      if (!play.battle.over) {
        play.beat();
        if (ctx.tick % 15 === 0) cousins(s, ctx);
        flush(ctx);
        return;
      }
      s.endAt ||= ctx.time + END_SCENE;
      if (ctx.time >= s.endAt) {
        s.endAt = 0;
        room.finish(s.lobby, results(s), ctx);
      }
    },
    snapshot: (s) => (running(s) ? writeFence(play.now) : [0, 0, 0, 0, 0]),
    shared: (s) => ({ lobby: room.view(s.lobby), info: s.info }),
    onSnapshot(raw, info) {
      if (info.local) return;
      const f = readFence(raw);
      current = f && f[0] ? f : null;
      if (!current) return;
      if (f[5]) keep(f[0], f[5]);
      const life = net.shared.info?.life;
      for (const L of [play, shadow]) if (L && !L.host && L.round === f[0] && L.life === life) L.fence(f);
    },
    onEvent(name, data) {
      if (name === 'c' && Array.isArray(data) && !net.isHost) {
        const rows = readRows(data[1]);
        if (!rows) return;
        keep(data[0], rows);
        const life = net.shared.info?.life;
        for (const L of [play, shadow]) if (L && !L.host && L.round === data[0] && L.life === life) for (const r of rows) L.receive(r);
      }
      if (name === 'say') hooks.onSay?.(...data);
    },
    onShared(shared, changed) {
      const { lobby, info } = shared;
      if (!net.isHost) {
        if (lobby?.phase === 'lobby' && play) swap(null);
        // Who is here when a round starts can begin by himself, the config says it all. Everybody else asks for the battle, see follow()
        if (lobby?.phase !== 'play') idle = info ? { life: info.life, round: info.round } : null;
        else if (idle && info?.cfg && info.life === idle.life && info.round === idle.round + 1) begin(info);
      }
      hooks.onChange?.(changed);
    },
    onPlayers: () => hooks.onChange?.(['players']),
    onPhase(phase) {
      if (phase !== 'live') syncing = false;
      if (phase === 'solo') idle = current = null; // "joining" also comes when the host changes. Then the battle may stay on the screen for that moment
      if (phase === 'solo' && play && !play.host) swap(null);
      if (phase === 'reconnecting' && play && !play.host) play.patience = 150; // commands of that time will not come again
      hooks.onPhase?.(phase);
      hooks.onChange?.(['phase']);
    },
  });

  // ---- guest -----------------------------------------------------------------------------------------------------------------
  /** Commands that no battle on this device has taken yet. A battle that is fetched right now needs them */
  function keep(round, rows) {
    for (const r of rows) loose.push([round, r]);
    if (loose.length > 400) loose.splice(0, loose.length - 300);
  }
  function feed(L) {
    for (const [round, r] of loose) if (round === L.round) L.receive(r);
  }
  function begin(info) {
    idle = null;
    const L = new Lockstep(info.cfg, info.round, false, now);
    L.life = info.life;
    feed(L);
    if (current?.[0] === info.round) L.fence(current);
    swap(L);
  }
  /** Fetch the battle of the host when this device has none, the wrong one or a wrong state */
  function follow(t) {
    const { lobby, info } = net.shared;
    if (net.isHost) return;
    if (play?.host) play.follow(); // somebody else decides now
    if (net.phase !== 'live' || !info?.cfg || lobby?.phase !== 'play' || !current || current[0] !== info.round) return;
    if (play && play.life !== info.life) play.give('new host');
    if (shadow && (shadow.lost || shadow.life !== info.life || shadow.round !== info.round)) shadow = null;
    if (shadow || syncing || (play && play.round === info.round && !play.lost) || t - syncAt < RETRY) return;
    syncing = true;
    syncAt = t;
    stats.syncs++;
    stats.reasons.push(!play || play.round !== info.round ? 'no battle' : play.why);
    const { round, life, cfg } = info;
    fetchSync((ask) => net.act('sync', ask)).then(
      (sync) => {
        syncing = false;
        const here = net.shared.info;
        if (net.isHost || !sync || sync.round !== here?.round || round !== here.round || life !== here.life) return;
        const next = Lockstep.from(cfg, sync, false, 0, now);
        if (!next) return;
        next.life = life;
        feed(next);
        if (current?.[0] === next.round) next.fence(current);
        shadow = next;
      },
      () => (syncing = false),
    );
  }
  /** Bring the fetched battle to the present, in small portions, then show it */
  function chase(t) {
    const covered = !play || play.round !== shadow.round, goal = shadow.limit - 6;
    shadow.seen = t;
    shadow.battle.muted = true;
    for (let n = 0; shadow.battle.tick < goal && !shadow.battle.over && (n < 8 || now() - t < (covered ? 24 : 8)); n++) shadow.tick();
    shadow.battle.muted = false;
    shadow.overdue();
    if (shadow.lost || (shadow.battle.tick < goal && !shadow.battle.over)) return;
    shadow.clock = shadow.battle.tick;
    loose = [];
    swap(shadow);
  }

  queueMicrotask(() => {
    ready = true;
    if (play) hooks.onBattle?.(play.battle);
  });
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
    /** my Slot in the battle or null = watching. slot.bot > 0: a bot helps me because I did nothing, my next command ends that */
    get slot() {
      const i = facts()?.seats.indexOf(net.me?.id ?? '') ?? -1;
      return i >= 0 ? (play?.battle.slots[i] ?? null) : null;
    },
    /** side I look at the valley from */
    get side() {
      return this.slot?.side ?? 0;
    },
    nameOf: (slot) => facts()?.names[slot] ?? '',
    isPerson: (slot) => !!facts()?.seats[slot],
    /** 0..1 progress to the next step, for smooth pictures */
    get fraction() {
      return play ? play.fraction : 1;
    },
    /**
     * What the player should be told right now: 'menu' no battle, 'fetching' the battle is on its way (just joined, or a new host), 'catching' far behind, cover the picture,
     * 'host-away', 'reconnecting', 'watching' no place in this battle, 'playing'
     */
    get status() {
      const { lobby } = net.shared;
      if (net.phase === 'host-away' || net.phase === 'reconnecting') return net.phase;
      if (lobby?.phase !== 'play') return 'menu';
      if (!play || play.round !== net.shared.info?.round || (net.phase === 'joining' && !net.isHost)) return 'fetching';
      return play.catching ? 'catching' : this.slot ? 'playing' : 'watching';
    },
    /**
     * Call once per picture frame.
     * @param {() => void} [before] called right before the last step of this frame: keep the positions there (board.before()), then the picture glides without jumps
     */
    frame(before) {
      const t = now(), ms = Math.min(1000, t - last);
      last = t;
      follow(t);
      if (shadow) chase(t);
      if (play && net.phase !== 'host-away') play.advance(ms, before);
      else if (play) play.seen = t;
    },
    /** @param {string} name of OPS @returns {Promise<true>} */
    act(name, ...args) {
      const row = OPS[OP[name]] ?? [name];
      return net.act('c', [OP[name], 0, 0, 0].map((v, i) => (i ? clampArg(row[i], args[i - 1] ?? 0) : v)));
    },
    say: (kind, value = 0, x = 0, y = 0) => net.act('say', [kind, value, clampArg('x', x), clampArg('y', y)]),
    /** pick, team, ready, option, start, cancel, rematch, toLobby, shuffleTeams of shared/lobby.js and 'stop' = host ends the battle */
    lobbyAct: (name, data) => net.act(name, data),
    /** Highest open campaign map of this player. The room plays what anybody has reached */
    progress: (map) => net.act('progress', map),
    /** May the room play this campaign map? */
    campaignOpen: (map) => campaignOpen(map, net.shared.info?.unlocked ?? 0, net.players.filter((x) => !x.isBot).length),
    /** for tests and the debug line */
    get debug() {
      return play ? { round: play.round, tick: play.battle.tick, limit: play.limit, reserve: Math.round(play.reserve * 10) / 10, lost: play.lost, key: play.key.tick, sum: play.key.sum, rows: play.rows.length, host: play.host, ...play.stats, ...stats } : null;
    },
    LEAD,
    handlers: net.handlers,
    dispose: () => net.dispose(),
  };
}
