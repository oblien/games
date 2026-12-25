// A whole match between bots in the pure simulation, for rules, balance and property tests. Milliseconds, no network.
import { think } from '../../src/bots/brain.js';
import { createSim } from '../../src/sim/index.js';
import { createRng } from '../../../../shared/rng.js';

export const TICK = 1 / 30;
/** Fresh match. teams: [['warrior','mage'], ['rogue','paladin']] */
export function match(teams, { mode = 'arena', arena = 'tusk', twist = 'none', seed = 1, ffa = false, emit, boons, size } = {}) {
  const events = [], S = {}, clock = { now: 1000 };
  const sim = createSim({ emit: (name, fields) => (events.push({ name, at: clock.now, ...fields }), emit?.(name, fields)) });
  const crew = teams.flatMap((team, t) => team.map((cls, n) => ({ seat: 't' + t + n, isBot: true, cls, team: t, boons: [...(boons?.[t]?.[n] ?? [])] })));
  sim.start(S, { mode, arena, twist, seed, ffa, size, crew }, clock.now);
  return { sim, S, events, clock };
}
/** Skip to FIGHT and put everybody where the test wants them. spots: [[x, z, yaw], ...] by slot */
export function fight(g, spots = [], inputs = () => undefined) {
  while (g.S.m.phase !== 'fight') tick(g, inputs);
  spots.slice(0, g.S.slots.length).forEach(([x, z, yaw = 0], i) => Object.assign(g.S.slots[i].body, { x, z, y: 0, yaw, vx: 0, vz: 0, drive: null }));
  for (const u of g.S.slots) u.jumped = g.clock.now;
  g.events.length = 0;
  return g;
}
export function tick(g, inputs = () => undefined) {
  g.clock.now += 1000 / 30;
  return g.sim.step(g.S, inputs, TICK, g.clock.now);
}
export function run(g, seconds, inputs) {
  for (let i = 0; i < Math.round(seconds * 30); i++) if (tick(g, inputs)) return true;
  return false;
}
export const press = (g, slot, button, more = {}) => g.sim.press(g.S, slot, { button, seen: g.clock.now, target: null, yaw: g.S.slots[slot].body.yaw, x: 0, z: 0, ...more }, g.clock.now);
export const named = (g, name) => g.events.filter((e) => e.name === name);

/** All bodies are played by bots until the match is over. every: called once per step. @returns seconds played */
export function play(g, { level = 'gladiator', levels, limit = 60 * 14, every, until } = {}) {
  const { S, sim, clock } = g, rng = createRng(S.m.seed * 7919 + 13), minds = S.slots.map((u, i) => ({ at: i * 37, input: undefined }));
  const began = clock.now;
  while ((clock.now - began) / 1000 < limit) {
    clock.now += 1000 / 30;
    S.slots.forEach((u, i) => {
      const mind = (minds[i] ??= { at: 0, input: undefined }), lv = levels?.[u.team] ?? level;
      if (clock.now < mind.at) return;
      mind.at = clock.now + 1000 / { rookie: 4, gladiator: 5, champion: 6 }[lv];
      const t = think(S, i, clock.now, rng, { level: lv });
      mind.input = t.input;
      if (t.press) sim.press(S, i, t.press, clock.now);
    });
    const end = sim.step(S, (i) => minds[i]?.input, TICK, clock.now);
    every?.(g);
    if (end || until?.(g)) break;
  }
  return (clock.now - began) / 1000;
}
