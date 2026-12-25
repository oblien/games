// Bots: the other kids of the street. They press the same buttons as people. Owned by the street package.
// Baseline: chase the ball or the ring, shoot near the goal, lob now and then, strike with a timing error. See DESIGN.md section 4.
import { BOTS } from '../data.js';
import { KEEPER0 } from '../protocol.js';
import { attack, ballNow, flight, mates, press, random } from './world.js';
import { chances } from './strike.js';

/**
 * Steers one bot for one tick: sets k.stick and calls press(). memory: a plain object of this bot that lives in the world state.
 * @param {import('./world.js').World} W @param {import('./world.js').WorldKid} k @param {string} level key of BOTS @param {object} memory
 */
export function think(W, k, level, memory) {
  const L = BOTS[level] ?? BOTS.normal, dir = attack(k.side), f = W.field, b = ballNow(W), has = W.ball.own === k.i, goal = { x: dir * f.halfLen, z: 0 };
  const go = (x, z, stop = 0.3) => { const dx = x - k.x, dz = z - k.z, d = Math.hypot(dx, dz); k.stick = d < stop ? { x: 0, z: 0 } : { x: (dx / d) * Math.min(1, d), z: (dz / d) * Math.min(1, d) }; };
  if (memory.press && W.time >= memory.press.at) { const p = memory.press; memory.press = null; press(W, k, p.name, { ...p.data, ...k.stick }); }
  if (W.time < (memory.next ?? 0) || W.phase === 'goal') { if (W.phase === 'goal') k.stick = { x: 0, z: 0 }; return; }
  memory.next = W.time + 1000 / L.think;
  const r = random(W), near = mates(W, k).filter((m) => !m.human || true).every((m) => Math.hypot(m.x - b.x, m.z - b.z) >= Math.hypot(k.x - b.x, k.z - b.z));
  if (has) {
    const far = Math.hypot(goal.x - k.x, goal.z - k.z), rival = Math.min(...W.kids.filter((o) => o && o.side !== k.side).map((o) => Math.hypot(o.x - k.x, o.z - k.z)));
    go(goal.x, r.next() < 0.3 ? 4 * (r.next() - 0.5) : k.z * 0.5);
    if (memory.press) return;
    if (k.st === 'charge') { press(W, k, 'kickUp', { c: 0.3 + r.next() * 0.45, x: dir * 0.6, z: r.next() - 0.5 }); return; }
    if (far < 9 && r.chance(0.35)) press(W, k, 'kick', {});
    else if (rival > 3 && far < 13 && r.chance(0.4)) press(W, k, 'flick', {});
    else if (r.chance(rival < 2 ? 0.4 : 0.1) && mates(W, k).length) { const m = r.pick(mates(W, k)); const a = Math.atan2(m.z - k.z, m.x - k.x); press(W, k, 'pass', {}); press(W, k, 'passUp', { c: r.chance(0.5) ? 0.5 : 0.1, x: Math.cos(a), z: Math.sin(a) }); }
    return;
  }
  const p = flight(W), c = p && !W.ball.dead ? chances(p, W.time)[0] : null;
  if (c && near) {
    go(c.x, c.z, 0.15);
    if (!memory.press && memory.ring !== p.launch.id && Math.hypot(c.x - k.x, c.z - k.z) < 1.1) { memory.ring = p.launch.id; memory.press = { at: c.press + r.gauss(L.sigma * 1000), name: 'kick', data: {} }; }
    return;
  }
  if (near) { go(b.x, b.z, 0.1); if (W.ball.own < KEEPER0 && W.kids[W.ball.own].side !== k.side && Math.hypot(b.x - k.x, b.z - k.z) < 2.2 && r.chance(L.steal / L.think)) press(W, k, 'burst', { x: (b.x - k.x) / 2, z: (b.z - k.z) / 2 }); return; }
  const mine = W.ball.side === k.side; // somebody else has it: support or guard
  go(mine ? b.x + dir * 5 : (b.x - dir * f.halfLen) / 2, clamp(-b.z * 0.8 + (k.i % 2 ? 2 : -2), f.halfWid - 1.5), 0.8);
}
const clamp = (v, m) => Math.max(-m, Math.min(m, v));
