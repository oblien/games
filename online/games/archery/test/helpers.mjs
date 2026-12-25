// Small helpers for the tests: a headless match with bots, and a flat empty field for shooting tests.
import { act, createWorld, addArcher, stepWorld, spawn } from '../src/sim/world.js';
import { modeOf } from '../src/modes/index.js';
import { think } from '../src/bots/index.js';
import { HERO, HERO_IDS } from '../src/data/heroes.js';
import { CFG } from '../src/config.js';
import { fakeRoom } from '../../../testkit/fake-room.mjs';
import { createClient } from '../src/net/client.js';

/** Play a bot match to the end. Returns the world. each(w) runs after every step. */
export function botMatch({ mode = 'heist', map = 'sunCourt', size = 3, seed = 1, level = 3, maxSeconds = 400, opts = {}, each = null } = {}) {
  const def = modeOf(mode), w = createWorld({ map, mode: def, seed, rules: def.rules });
  for (let i = 0; i < size * 2; i++) addArcher(w, { name: 'Bot ' + i, team: w.rules.teams ? i % 2 : null, hero: HERO_IDS[(seed * 3 + i) % 8], level });
  def.start(w, opts);
  const dt = 1 / CFG.TICK;
  for (let i = 0; i < maxSeconds * CFG.TICK && !w.result; i++) {
    w.time += 1000 / CFG.TICK;
    stepWorld(w, dt, think);
    each?.(w);
    w.events.length = 0;
  }
  return w;
}
/** Two or more archers on an open lane of Sun Court, no mode, no bots. */
export function range({ people = 2, heroes = ['fox', 'fox'], rules = {}, map = 'sunCourt' } = {}) {
  const w = createWorld({ map, mode: {}, seed: 7, rules });
  for (let i = 0; i < people; i++) spawn(w, addArcher(w, { name: 'P' + i, team: i % 2, hero: heroes[i % heroes.length] }), { x: 12 + i * 20, z: 16.5 }, { safe: 0 });
  w.events.length = 0;
  return w;
}
export function run(w, seconds, think = () => ({ mx: 0, mz: 0, yaw: 0, pitch: 0 }), each = null) {
  for (let i = 0; i < Math.round(seconds * CFG.TICK); i++) {
    w.time += 1000 / CFG.TICK;
    stepWorld(w, 1 / CFG.TICK, think);
    each?.(w);
  }
}

/** Aim from archer a at a height on archer b (or at a point {x, y, z}) and let go after ms of drawing. k in extra: 'special' or 'ult', made ready first. */
export function shot(w, a, b, up, ms = 400, extra = {}) {
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) - CFG.BOW_OUT;
  if (extra.k === 'ult') a.ult = 100;
  if (extra.k === 'special') a.coolAt = 0;
  return act(w, a, 'shot', { n: 1, t: w.time, v: w.time, x: a.x, y: a.y, z: a.z, a: Math.atan2(dz, dx), p: Math.atan2(b.y + up - a.y - CFG.BOW_Y, d), d: ms, k: '', ...extra });
}
/** Archers on Sun Court exactly where a test wants them: list of [hero, team, x, z]. */
export function field(list, { map = 'sunCourt', rules = {} } = {}) {
  const w = createWorld({ map, mode: {}, seed: 7, rules });
  for (const [hero, team, x, z, y = 0] of list) spawn(w, addArcher(w, { name: HERO[hero].name + w.archers.length, team, hero }), { x, y, z }, { safe: 0 });
  w.events.length = 0;
  return w;
}

export const still = { mx: 0, my: 0, lookX: 0, lookY: 0 };
/** Turn the warm-up of a room into an empty range: no straw dummies in the lane, no clothes, no stands. Archers and rules stay as they are. */
export function bare(w) {
  w.mode = { id: 'warmup' };
  w.block = null;
  w.movers.length = w.stands.length = w.zones.length = 0;
  for (const a of w.archers) a.c.lost = a.c.lostNearHome = 0;
  return w;
}
/** A room full of real clients. hands[i](view, client) returns the controls of player i for this frame. */
export async function openRoom(options) {
  const room = fakeRoom({ latency: 60, jitter: 15, seed: 5, ...options });
  const all = [];
  const add = (game) => {
    const client = createClient(game);
    room.attach(game, client.net.handlers);
    const p = { client, game, hands: () => still, eye: null, view: null, seen: {} };
    all.push(p);
    return p;
  };
  room.games.forEach(add);
  const play = async (ms) => {
    for (let t = 0; t < ms; t += 16) {
      for (const p of all) {
        if (p.gone) continue;
        p.view = p.client.frame(0.016, p.view ? p.hands(p.view, p.client) : still, p.eye);
        for (const e of p.view.events) (p.seen[e.name] ??= []).push(e);
        p.watch?.(p.view, p.client);
      }
      await room.advance(16);
    }
  };
  return { room, all, play, add };
}
