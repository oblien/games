// STREET MATCH: two goals, two Kevins, 3 minutes. This file decides what counts, the football itself is in ../world.js.
// core package: baseline is kick-off, goals, out, clock and results. Still to build: freeze, last light, last ball, next goal wins,
// Dad, THE BIKE, heat, tricks, awards (docs/PLAN.md 3 and your brief).
import { AWARDS, MATCH, SIDES, STRIKE } from '../../data.js';
import { KEEPER0, NOBODY } from '../../protocol.js';
import { attack, drop, emit, everyone, neighbour, setState, stepWorld } from '../world.js';

/** @type {import('./index.js').Mode} */
export const street = {
  id: 'street',
  start(W, { length = MATCH.length }) {
    W.mode = { score: [0, 0], until: 0, goalAt: 0, front: -1, scorer: null };
    W.clock = length;
    kickoff(W, -1);
    emit(W, 'whistle', { k: 'start' });
  },
  step(W, dt) {
    const S = W.mode, marks = stepWorld(W, dt);
    if (W.phase === 'live') { W.clock = Math.max(0, W.clock - dt); }
    for (const m of marks) {
      if (m.kind === 'goal' && W.phase === 'live') goal(W, m);
      else if (m.kind === 'post' || m.kind === 'bar') emit(W, 'post', { side: m.side, bar: m.kind === 'bar', by: W.ball.last });
      else if (m.kind === 'out') { W.ball.dead = true; W.ball.back = W.time + MATCH.neighbour * 1000; S.out = { x: m.x, z: m.z }; emit(W, 'out', { by: W.ball.last, x: +m.x.toFixed(1), z: +m.z.toFixed(1), gag: Math.floor(m.t * 97) % 4 }); }
    }
    if (W.ball.dead && W.ball.back && W.time >= W.ball.back) { W.ball.back = 0; neighbour(W, S.out); }
    if (W.phase === 'goal' && W.time >= S.until) kickoff(W, S.front);
    if (W.phase === 'live' && W.clock <= 0) { W.phase = 'over'; S.until = W.time + 1200; emit(W, 'whistle', { k: 'end' }); }
  },
  press: () => false,
  extra: () => null,
  over(W) {
    if (W.phase !== 'over' || W.time < W.mode.until) return null;
    const [a, b] = W.mode.score, win = a === b ? -1 : a > b ? 0 : 1, rows = everyone(W).map((k) => ({ i: k.i, side: k.side, style: k.stats.style, points: k.stats.points, goals: k.stats.goals })).sort((p, q) => q.style - p.style);
    return { title: win < 0 ? 'DRAW! NOBODY EATS.' : SIDES[win].name + ' WINS!', win, score: [a, b], rows, awards: awards(W) };
  },
};
function kickoff(W, side) {
  W.phase = 'live';
  const f = W.field, count = [0, 0];
  for (const k of everyone(W)) {
    const n = count[k.side]++, dir = attack(k.side), first = n === 0 && k.side === side;
    Object.assign(k, { x: first ? -dir * 0.8 : -dir * (3.2 + (n % 2) * 3 + (side === 1 - k.side ? 1.2 : 0)), z: first ? 0 : (n % 2 ? 1 : -1) * (1.6 + n * 1.3) * (f.halfWid / 9), vx: 0, vz: 0, yaw: dir > 0 ? 0 : Math.PI, charge: 0, lob: 0, strike: null, touches: 0 });
    setState(W, k, 'move');
  }
  drop(W, side < 0 ? 0 : -attack(side) * 0.3, 0, side < 0 ? 8 : 1.2);
}
function goal(W, m) {
  const S = W.mode, side = m.side > 0 ? 0 : 1, l = W.ball.launch, by = [...W.ball.chain].reverse().find((i) => W.kids[i]?.side === side) ?? NOBODY, k = W.kids[by], direct = l.by === by;
  const pts = direct ? STRIKE[l.kind]?.pts ?? 1 : 1, chain = W.ball.chain.filter((i) => i !== by && W.kids[i]?.side === side), assist = chain.at(-1) ?? NOBODY;
  S.score[side] += pts;
  if (k) { k.stats.points += pts; k.stats.goals++; k.stats.style += { drive: 40, volley: 100, header: 80, bicycle: 200, bikebike: 500 }[l.kind] ?? 40; }
  if (W.kids[assist]) W.kids[assist].stats.assists++;
  W.phase = 'goal';
  S.until = W.time + MATCH.goalPause * 1000;
  S.front = 1 - side;
  for (const o of everyone(W)) if (!o.strike) setState(W, o, o.side === side ? 'joy' : 'grief');
  emit(W, 'goal', { side, by, assist, k: l.kind, pts, value: pts, score: [...S.score], x: +m.x.toFixed(2), y: +m.y.toFixed(2), z: +m.z.toFixed(2) });
}
/** One award per person, the best ratio to its threshold wins. */
function awards(W) {
  const used = new Set(), out = [];
  for (const k of everyone(W).filter((o) => o.human)) {
    const best = AWARDS.filter((a) => !used.has(a.id) && a.stat !== 'clean').map((a) => ({ a, r: (k.stats[a.stat] ?? 0) / a.need })).filter((v) => v.r >= 1 && v.a.id !== 'legend').sort((p, q) => q.r - p.r)[0]?.a ?? AWARDS.at(-1);
    used.add(best.id);
    out.push({ i: k.i, id: best.id, title: best.title, text: best.text.replace('{n}', Math.round(k.stats[best.stat] ?? 0)) });
  }
  return out;
}
