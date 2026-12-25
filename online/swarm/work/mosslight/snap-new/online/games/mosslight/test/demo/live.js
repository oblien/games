// A whole festival in one browser page without a server, for looking at one part of the game while others work on theirs.
//
//   import { live, still } from './live.js';
//   live((frame, party) => { island.update(frame); cast.update(frame); }, { event: 'hotduck', people: 1 });   real rules, Locals play
//   const frame = still();                                                                                      every form and every kind side by side
//
// Build one page:  node build.mjs demo cast   ->  test/demo/cast.js  as  dist-demo-cast/site/index.html
// Take pictures:   withBrowser() and shot() of testkit/browser.mjs, page.goto('file://...'), or any static server.
import { KINDS, NOBODY, FORMS } from '../../src/core/protocol.js';
import { SEAT_COLORS, LOCALS, COSMETICS, SLOTS, writeLook, TEAMS } from '../../src/core/content.js';
import { setTempo } from '../../src/core/tempo.js';
import { empty } from '../../src/rules/island.js';

globalThis.Buffer ??= { byteLength: (text) => new TextEncoder().encode(text).length };

/** @param {(frame:import('../../src/core/types.js').Frame, party:any) => void} draw */
export async function live(draw, { people = 1, event = 'hotduck', tempo = 1, start = true, locals = 6 } = {}) {
  const { openParty, pilot } = await import('../harness.mjs');
  setTempo(tempo);
  const party = openParty({ people, latency: 30, jitter: 5 });
  party.players.forEach((p) => (p.drive = pilot));
  await party.run(1);
  party.sim().s.fest.opts.locals = locals;
  if (start) party.host.act('ring', { event });
  let last = performance.now();
  async function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    await party.run(Math.max(1 / 30, dt));
    draw(party.host.frame, party);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return party;
}

/** A frame that never moves: 8 travellers in all forms, looks and colours, and one entity of every kind in rows behind them. */
export function still({ x = 101, z = 38, y = 4.8, spread = 2.2 } = {}) {
  const actors = Array.from({ length: 8 }, (_, i) => ({
    i, id: 'demo-' + i, name: LOCALS[i % 7].name, color: SEAT_COLORS[i], hue: SEAT_COLORS[i], me: i === 0, local: i > 3, away: false, seen: true,
    x: x + (i - 3.5) * spread, y, z, yaw: Math.PI, aim: Math.PI, pitch: 0, vx: 0, vy: 0, vz: 0, speed: 0, ground: y, mode: 'walk', grounded: true, fire: false, armed: i === 1,
    boost: false, cast: false, emote: i, bank: 0, walk: 0, car: null, dragon: -1, level: i * 4 + 1, glow: 20 * i, rank: 8 - i, team: i % 5,
    look: i > 3 ? LOCALS[i - 4].look : writeLook(SLOTS.map((slot) => (i * 3) % COSMETICS[slot].length)),
    st: { form: FORMS[i], scale: 0, drops: i % 4, out: false, safe: false, crown: i === 2, team: i % 5, role: 0, pace: 1, lock: 0, gun: i % 4, tank: 10, prank: i, carry: i, holder: NOBODY, score: i * 7, push: null, warp: null },
  }));
  const ents = KINDS.slice(1).map((kind, k) => ({ id: k + 1, kind, x: x + ((k % 9) - 4) * 3, y, z: z - 6 - Math.floor(k / 9) * 5, yaw: Math.PI, state: 0, value: 120, owner: NOBODY }));
  const world = empty();
  return {
    dt: 1 / 60, clock: 1, now: 1000, me: actors[0], actors, ents, shots: [], nums: [], world, field: world, event: null, def: null, hud: {}, spot: null, phase: 'live', ping: 40, slot: 0, st: actors[0].st,
    fest: { mode: 'festival', phase: 'play', t0: 0, t1: 90000, no: 1, of: 3, plan: ['hotduck'], next: null, pick: null, twist: null, hour: 'morning', opts: {}, crown: 2, champ: null, last: null, medals: [], titles: [], call: null, fly: null, votes: [], rivals: [0, 0], speed: 1 },
    people: Object.fromEntries(actors.map((a) => [a.i, { id: a.id, name: a.name, look: a.look, glow: a.glow, team: a.team, local: a.local ? a.i - 4 : -1, ready: false, level: a.level, wins: 0 }])),
    view: { x, y: y + 3, z: z + 9, yaw: 0, pitch: -0.2, fov: 55 }, teams: TEAMS,
  };
}
