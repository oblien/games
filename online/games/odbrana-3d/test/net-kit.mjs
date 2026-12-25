// Shared by the network tests: a room of real match objects in the in-memory ONVO room. Virtual time, 60 picture frames per second on every device.
import assert from 'node:assert/strict';
import { fakeRoom } from '../../../testkit/fake-room.mjs';
import { createMatch } from '../src/net/match.js';
import { pack } from '../src/sim/codec.js';

export const FRAME = 1000 / 60;
/** @param {{seats?:number, options?:object, latency?:number, jitter?:number, loss?:number, stall?:object, start?:boolean}} o */
export async function open({ seats = 2, options = {}, start = true, ...rest } = {}) {
  const r = fakeRoom({ seats, latency: 60, jitter: 20, capacity: 8, ...rest });
  const T = {
    r,
    /** @type {ReturnType<typeof createMatch>[]} */
    matches: [],
    hidden: new Set(), // devices that draw no pictures
    said: [],
    battles: [], // how many Battle objects every device was given
    checkpoint: 0,
    seat(i, game = r.games[i]) {
      const m = createMatch(game, { onSay: (...a) => T.said.push([i, ...a]), onBattle: (b) => (T.battles[i] = (T.battles[i] ?? 0) + (b ? 1 : 0)) });
      r.attach(game, m.handlers);
      T.matches[i] = m;
      return m;
    },
    /** Virtual milliseconds with pictures. each(i, match) is called after every frame */
    async run(ms, each) {
      const end = r.now + ms;
      while (r.now < end - 1e-6) {
        await r.advance(Math.min(FRAME, end - r.now));
        for (const [i, m] of T.matches.entries()) if (m && !T.hidden.has(i)) {
          m.frame();
          m.battle?.take();
          each?.(i, m);
        }
        for (const m of T.matches) if (m) T.checkpoint = Math.max(T.checkpoint, m.net.stats.checkpointBytes);
      }
    },
    async until(fn, ms = 8000, label = String(fn).slice(0, 100)) {
      const end = r.now + ms;
      while (!fn()) {
        if (r.now > end) throw Error('Timed out: ' + label + '\n' + T.state() + (r.errors[0] ? '\n' + r.errors[0].error.stack : ''));
        await T.run(50);
      }
    },
    state: () => T.matches.map((m, i) => i + ' ' + m?.net.phase + ' ' + m?.status + ' ' + JSON.stringify(m?.debug)).join('\n'),
    /** A promise needs time to pass */
    async go(promise, ms = 400) {
      const [value] = await Promise.all([promise, T.run(ms)]);
      return value;
    },
    async refuse(promise, reason, ms = 700) {
      const [e] = await Promise.all([promise.then(() => assert.fail('was accepted: ' + reason), (error) => error), T.run(ms)]);
      if (reason) assert.match(e.message, reason);
    },
    async set(more) {
      for (const [key, value] of Object.entries(more)) await T.go(T.matches[0].lobbyAct('option', { key, value }), 60);
    },
    async start() {
      const round = T.matches[0].info.round;
      await T.go(T.matches[0].lobbyAct('start'), 200);
      await T.until(() => T.matches.every((m, i) => T.hidden.has(i) || !m || (m.battle && m.debug.round === round + 1)), 9000, 'a battle on every device');
    },
    /** The page is opened again: a new program on the same seat */
    async reload(i, awayMs = 900) {
      r.drop(i);
      T.matches[i].dispose();
      T.matches[i] = null;
      await T.run(awayMs);
      T.seat(i);
      r.back(i);
      await T.run(50);
    },
    async join(name) {
      const game = await r.join(name), i = r.games.length - 1;
      T.seat(i, game);
      return i;
    },
    /** Everybody passes the next keyframe with the same state. Devices that left are null */
    async same(label = '') {
      const here = () => T.matches.filter((m) => m && m.net.phase === 'live' && m.info?.cfg);
      const goal = Math.max(...here().map((m) => m.debug?.key ?? 0)) + 600, seen = new Map();
      await T.until(() => {
        for (const m of here()) if (m.debug && !m.debug.lost && m.debug.key === goal) seen.set(m, m.debug.sum);
        return here().every((m) => seen.has(m) || m.battle?.over);
      }, 25000, 'keyframe ' + goal + ' on every device ' + label);
      const sums = new Set(seen.values());
      assert.equal(sums.size, 1, label + ': every device has the same state at tick ' + goal + '\n' + T.state());
      assert.ok(seen.size >= 1);
      return goal;
    },
    clean() {
      r.assertClean();
      for (const m of T.matches) if (m) assert.deepEqual(m.net.stats.warnings, [], 'no warnings of net.js');
      assert.ok(T.checkpoint < 7900, 'checkpoint is ' + T.checkpoint + ' bytes');
      return T.checkpoint;
    },
    /** People who tap around: buildings, sheep, straw, pranks. Deterministic. Call it once per second or so */
    async play(turn, who = T.matches.map((_, i) => i)) {
      for (const i of who) {
        const m = T.matches[i], b = m?.battle, me = m?.slot;
        if (!b || !me || b.over || m.net.phase !== 'live') continue;
        const k = turn + i * 3, u = me.unit;
        const pad = b.field.sites.findIndex((s, n) => s.side === me.side && !b.bases[n]), mine = b.bases.find((x) => x && x.side === me.side && x.level < 3);
        const job = [
          () => pad >= 0 && m.act('build', pad, [0, 2, 3, 4, 1][k % 5]),
          () => m.act('move', u.x + 60 - (k % 4) * 40, u.y + 50 - (k % 3) * 50),
          () => b.duel && m.act('grab', 1 + (k % 8)),
          () => mine && m.act('raise', mine.index, k & 1),
          () => b.duel && m.act('buy', k % 7, 0),
          () => m.act('prank'),
          () => m.act('shove', u.x + 80, u.y),
          () => m.act('skill', u.x, u.y),
          () => m.act(k & 1 ? 'slide' : 'aid', u.x + 90, u.y),
          () => mine && m.act('cheer', mine.index),
        ][k % 10];
        const done = job();
        if (done) done.catch(() => {});
      }
    },
  };
  for (let i = 0; i < seats; i++) T.seat(i);
  await T.until(() => T.matches.every((m) => m.net.phase === 'live' || m.net.phase === 'solo'), 8000, 'everybody is live');
  if (options) await T.set(options);
  if (start) await T.start();
  return T;
}
export { assert, pack };
