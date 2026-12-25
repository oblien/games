// Set scenes for the tests of the powers package: a full 3v3 pitch where nobody moves by himself. Owner: powers.
import { addBall, createWorld, fillTeams, newBall, press, step } from '../src/sim/index.js';
import { STATUS } from '../src/protocol.js';

export const DT = 1 / 60;
/** heroes: { slot: hero id }. Everybody waits in the corners, the ball lies far away. */
export function scene(heroes = {}, o = {}) {
  const w = createWorld({ seed: 11, time: 1e5, perTeam: 3, phase: 'play', ...o });
  fillTeams(w);
  w.clock = 80;
  for (const b of w.bodies) {
    if (!b) continue;
    b.bot.calm = true;
    if (heroes[b.slot]) b.hero = heroes[b.slot];
    Object.assign(b, { x: b.team ? 16 : -16, z: (b.slot & 3) * 3 - 4 + (b.team ? 2 : 0), yaw: b.team ? 0 : Math.PI, flux: 100 });
    if (b.keeper) { b.x = 0; b.z = b.team ? -24.4 : 24.4; }
  }
  w.balls = [];
  addBall(w, newBall(w, 14, 0.22, 20)).looseAt = 1e9;
  const log = [];
  const s = {
    w, log, ball: w.balls[0],
    b: (slot) => w.bodies[slot],
    put(slot, v) { Object.assign(w.bodies[slot], v); return w.bodies[slot]; },
    give(slot, charge = 0, els = ['frost', 'void', 'volt']) { const b = w.bodies[slot]; Object.assign(w.balls[0], { owner: slot, last: slot, x: b.x, z: b.z, charge, els: els.slice(0, charge), fuseAt: charge === 3 ? w.time + 5000 : 0, shot: null, pass: null, vx: 0, vy: 0, vz: 0 }); },
    press: (slot, name, d = {}) => press(w, w.bodies[slot], name, { a: null, p: 1, h: 0.3, q: true, to: -1, lob: false, d: 1, ...d }),
    /** sticks: { slot: { x, z, sprint } } */
    run(seconds, sticks = {}, each) {
      for (const slot of Object.keys(sticks)) w.bodies[slot].seat = 'p' + slot;
      for (let i = 0; i < Math.round(seconds * 60); i++) { step(w, DT, (slot) => ({ x: 0, z: 0, sprint: false, load: false, aim: 0, ...sticks[slot] })); log.push(...w.events.splice(0)); each?.(i); }
      return s;
    },
    seen: (name, test = () => true) => log.filter(([n, d]) => n === name && test(d)).map(([, d]) => d),
    is: (slot, status) => w.bodies[slot].status === STATUS[status],
  };
  // Fresh mods for everybody.
  s.run(DT);
  return s;
}
export const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
