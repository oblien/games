// The trusted conductor: the same rules inside the operator's room worker. Installed by referee.mjs, never part of the browser bundle. Owner: core.
import { NET } from '../data/config.js';
import { createRules } from '../sim/conductor.js';
import { encodeView, decodeInput } from './protocol.js';
import { toText, fromText } from './seal.js';

/**
 * @param {any} room RoomRules argument of ONVO @param {{now:() => number, every:(fn:() => void, ms:number) => () => void, seed:number}} env
 */
export function createReferee(room, env) {
  room.authoritative();
  const rules = createRules({ seed: env.seed }), sent = new Map(), index = new Map();
  let state = null, time = 0, last = env.now(), tick = 0, policy = '', roster = '';
  const ctx = {
    get time() { return time; },
    get seats() {
      const { host, players, reserved } = room.seats();
      return reserved.map((id) => ({ id, index: index.get(id), name: 'Player ' + (index.get(id) + 1), isBot: false, isHost: id === host, connected: players.includes(id), owner: null })).sort((a, b) => a.index - b.index);
    },
    solo: false, seat: (id) => ctx.seats.find((s) => s.id === id), save() {},
    broadcast: (name, data) => room.seats().players.forEach((id) => room.send(id, { t: 'e', name, data: data ?? null })),
    send: (id, name, data) => room.send(id, { t: 'e', name, data: data ?? null }),
  };
  const known = new Map(); // seat id -> connected
  function follow() {
    const { players, reserved } = room.seats();
    for (const id of reserved) if (!index.has(id)) {
      let i = 0;
      while ([...index.values()].includes(i)) i++;
      index.set(id, i);
    }
    const gone = [...known.keys()].filter((id) => !reserved.includes(id));
    state ??= rules.init(ctx);
    for (const id of gone) {
      rules.leave(state, { id, index: index.get(id) }, ctx);
      known.delete(id);
      index.delete(id);
      sent.delete(id);
    }
    for (const id of reserved) {
      const online = players.includes(id);
      if (!known.has(id)) rules.join(state, ctx.seat(id), ctx);
      else if (known.get(id) !== online) rules.presence(state, ctx.seat(id), online, ctx), sent.delete(id);
      known.set(id, online);
    }
    const rows = JSON.stringify(ctx.seats.map((s) => [s.id, s.index]));
    if (rows !== roster) (roster = rows), players.forEach((id) => sent.has(id) && room.send(id, { t: 'o', o: JSON.parse(rows) }));
  }
  /** Room chat and voice: ghosts among themselves, silence during tides. */
  function permissions() {
    const phase = state.round.phase, split = state.lobby.phase === 'play' && phase !== 'win', quiet = phase === 'tide' || phase === 'run' || phase === 'masks';
    const members = {};
    if (split) for (const s of ctx.seats) {
      const a = rules.mineOf(state, s.id);
      members[s.id] = a && a.alive ? (quiet ? { group: 'live', voice: 'off', text: 'off' } : { group: 'live' }) : { group: 'ghosts' };
    }
    const key = split ? state.round.id + JSON.stringify(members) : '';
    if (key === policy) return;
    policy = key;
    room.restrict(split ? { groups: [{ id: 'live', label: quiet ? 'Radio silent until the meeting' : 'Meeting' }, { id: 'ghosts', label: 'Ghosts' }], members } : null);
  }
  function publish() {
    const shared = Object.entries(rules.shared(state)).map(([k, v]) => [k, JSON.stringify(v ?? null)]);
    for (const id of room.seats().players) {
      let row = sent.get(id);
      const m = Math.round(time);
      if (!row) continue;
      const changed = shared.filter(([k, text]) => row.shared.get(k) !== text);
      if (changed.length && room.send(id, { t: 's', m, s: Object.fromEntries(changed.map(([k, text]) => [k, JSON.parse(text)])) })) changed.forEach(([k, text]) => row.shared.set(k, text));
      const mine = JSON.stringify(rules.mine(state, id));
      if (mine !== row.mine && room.send(id, { t: 'p', p: JSON.parse(mine) })) row.mine = mine;
      const view = toText(encodeView(rules.view(state, id)));
      if (view !== row.view && room.send(id, { t: 'v', m, v: view })) row.view = view;
    }
  }
  function advance() {
    const now = env.now(), step = 1000 / NET.tick;
    if (now - last > 1500) last = now - 1500;
    while (now - last >= step) {
      last += step;
      if (!room.seats().players.length) continue;
      time += step;
      follow();
      rules.step(state, step / 1000, ctx);
      permissions();
      if (++tick % Math.round(NET.tick / NET.refereeViewHz) === 0) publish();
    }
  }
  follow();
  const stop = env.every(advance, 1000 / NET.tick);
  return {
    receive(id, d) {
      if (!d || typeof d !== 'object' || !state) return;
      follow();
      const seat = ctx.seat(id);
      if (!seat) return;
      if (d.t === 'h') {
        sent.set(id, { shared: new Map(), mine: '', view: '' });
        return void room.send(id, { t: 'w', m: Math.round(time), o: ctx.seats.map((s) => [s.id, s.index]) });
      }
      if (d.t === 'i') {
        const body = fromText(d.v);
        if (body?.length === 6) rules.input(state, id, decodeInput(body));
      }
      if (d.t === 'a' && Number.isInteger(d.id)) {
        let ok = true, result;
        try {
          result = rules.action(state, seat, d.name, d.data, ctx) ?? null;
        } catch (e) {
          ok = false;
          result = String(e?.message ?? 'failed').slice(0, 80);
        }
        room.send(id, { t: 'r', id: d.id, ok, result });
      }
    },
    close: stop,
    get state() { return state; },
  };
}
