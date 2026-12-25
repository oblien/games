// Connects the rules to shared/net.js. Returns the options for createNet. Owned by core.
// The rules never trust what arrives here: everything is measured, clamped or thrown away before it reaches the store.
import { lobby } from '../data/lobby.js';
import { MAP_IDS } from '../data/maps.js';
import { encodeFrame, isFree, PRESS, PRIVATE_FACTS } from '../protocol.js';
import { actLife, joinLife, leaveLife, saveLife, shareLife, startLife, thinkBot } from '../life/index.js';
import { createSim, loadSim, makeClerk, mem, saveSim, seatClerk, toSpawn } from '../sim/state.js';
import { report } from '../sim/clerks.js';
import { breakHolds, dropHold } from '../sim/people.js';
import { press, stepWorld } from '../sim/world.js';
import { overlayFrame } from './resume.js';

const number = (v, max = 100) => (Number.isFinite(v) ? Math.max(-max, Math.min(max, v)) : 0);
const pair = (p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]);

/** @param {{seed?:number, onSnapshot?:Function, onShared?:Function, onEvent?:Function, onPhase?:Function, onPlayers?:Function}} hooks the view's side */
export function gameRules(hooks = {}) {
  return {
    tick: 30, snapshotHz: 15, inputHz: 12, neutral: { m: [0, 0], y: null, b: 0 },
    init(ctx) {
      const S = createSim(hooks.seed ?? 1 + Math.floor(Math.random() * 1e9));
      S.lobby = lobby.init(ctx);
      startLife(S, ctx);
      return S;
    },
    /** A new host, or the same one after a reload: the checkpoint, and on top of it the last picture everybody saw. */
    restore(saved, ctx, last) {
      const S = loadSim(saved?.sim ?? null);
      S.lobby = lobby.restore(saved?.lobby, last?.shared?.lobby, ctx);
      overlayFrame(S, saved?.sim ?? null, ctx, last);
      startLife(S, ctx, saved?.life ?? null);
      // Commission is public, so nobody loses a dollar between two checkpoints.
      const values = last?.shared?.values;
      if (S.core.newer && values && S.life.values)
        for (const c of S.clerks) if (Number.isFinite(values[c.id])) (S.life.values[c.id] = values[c.id]), S.life.stats?.[c.id] && (S.life.stats[c.id].value = values[c.id]);
      return S;
    },
    checkpoint: (S) => ({ sim: saveSim(S), lobby: S.lobby, life: saveLife(S) }),
    join(S, seat, ctx) {
      const row = lobby.join(S.lobby, seat, ctx);
      let c = seatClerk(S, seat.id);
      if (!c) {
        // The number of somebody who left may be taken over: nothing of the old clerk may stay behind.
        for (const old of S.clerks.filter((k) => k.id === seat.index)) dropOut(S, old);
        S.clerks.push((c = makeClerk(seat.index, seat.id, { bot: seat.isBot, team: Number(row?.team ?? 0) || 0, apron: row?.pick })));
        toSpawn(S, c);
      }
      c.id = seat.index;
      c.bot = !!seat.isBot;
      delete S.inputs[c.id];
      joinLife(S, c, seat, ctx);
    },
    leave(S, seat, ctx) {
      const c = seatClerk(S, seat.id);
      if (c) {
        breakHolds(S, c);
        dropHold(S, c);
        leaveLife(S, c, seat, ctx);
        dropOut(S, c);
      }
      lobby.leave(S.lobby, seat, ctx);
    },
    input(S, seat, raw) {
      const c = seatClerk(S, seat.id);
      if (!c || !raw || !pair(raw.m)) return undefined;
      let x = number(raw.m[0], 1), z = number(raw.m[1], 1);
      const len = Math.hypot(x, z);
      if (len > 1) (x /= len), (z /= len);
      const out = { m: [x, z], y: number(raw.y, 7), b: raw.b & 3 };
      if (pair(raw.p) && Number.isInteger(raw.f)) {
        out.p = [number(raw.p[0]), number(raw.p[1])]; // believed or not in sim/clerks.js
        out.f = raw.f & 7;
        mem(c).fSeen = out.f;
      }
      return out;
    },
    action(S, seat, name, data, ctx) {
      if (lobby.owns(name)) return lobby.action(S.lobby, seat, name, data, ctx);
      const c = seatClerk(S, seat.id);
      if (!c) throw Error('Not in the store yet');
      if (name in PRESS) {
        const args = Array.isArray(data) ? data.slice(0, 8).map((v) => number(v, 1000)) : [];
        // A press carries its own position, because it arrives before the position of the same message.
        if (name !== 'mash' && name !== 'emote' && args.length > 2 && isFree(c.st) && mem(c).fSeen === c.f) report(S, c, args[0], args[1]);
        return void press(S, c, name, args, ctx);
      }
      const result = actLife(S, c, seat, name, data, ctx);
      if (result === undefined) throw Error('Unknown action');
      return result;
    },
    bot(S, seat, dt, ctx) {
      const c = seatClerk(S, seat.id);
      return c ? thinkBot(S, c, dt, ctx) : undefined;
    },
    step(S, dt, ctx) {
      for (const seat of ctx.seats) {
        const c = seatClerk(S, seat.id);
        if (c) S.inputs[c.id] = ctx.input(seat);
      }
      stepWorld(S, dt, ctx);
      let loud = 0;
      for (const [name, data] of S.out.splice(0)) if (!PRIVATE_FACTS.has(name) && !(name === 'thud' && ++loud > 3)) ctx.broadcast(name, data);
      if (S.core.phase !== S.round.phase) {
        if (S.core.phase !== undefined) ctx.save?.();
        S.core.phase = S.round.phase;
      }
    },
    snapshot: (S) => encodeFrame(S, MAP_IDS.indexOf(S.round.map)),
    shared: (S) => ({ lobby: lobby.view(S.lobby), ...shareLife(S) }),
    onSnapshot: hooks.onSnapshot, onShared: hooks.onShared, onEvent: hooks.onEvent, onPhase: hooks.onPhase, onPlayers: hooks.onPlayers,
  };
}
/** Out of the store, and out of everybody's hands. */
function dropOut(S, c) {
  for (const o of S.clerks) if (o.hold?.k === 24 && o.hold.a === c.id) o.hold = null;
  for (const k of S.carts) k.rider === c.id && (k.rider = -1), k.by === c.id && (k.by = -1);
  for (const b of S.bigs) b.a === c.id && (b.a = -1), b.b === c.id && (b.b = -1);
  for (const t of S.tills) if (t.cashier === c.id) t.cashier = -1;
  delete S.inputs[c.id];
  if (S.core.hen) delete S.core.hen[c.id];
  S.clerks = S.clerks.filter((k) => k !== c);
}
