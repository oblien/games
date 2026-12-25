// What a crystal becomes. Pure functions on (seed, beads). Used by the rules, the bubbles above the pots and the bots.
import { SEEDS } from '../data/seeds.js';
import { GEMS } from '../data/gems.js';
import { RULES } from '../rules.js';

export const POT_SIZE = RULES.SIZE; // a pot closes after so many drops
export const NEED = 4; // the best four of them count: two wrong drops are forgiven, the third one hurts
export const MYTH_POINTS = 12; // all five colours in one pot
export const GOLD = 5; // the golden jug: becomes the drop this pot needs most
export const HIDDEN = 6; // colour nobody has seen yet (twist Blind Jugs)

export const countOf = (beads) => { const c = [0, 0, 0, 0, 0]; for (const b of beads) if (b >= 0 && b < 5) c[b]++; return c; };
const missingFor = (count, need) => { let m = 0; for (let i = 0; i < 5; i++) m += Math.max(0, need[i] - count[i]); return m; };

/** Points of a finished stone. `upside`: plain stones pay ten, everything else two. */
export const pointsOf = (kind, type, points, upside = false) => (upside ? (type === 'plain' ? 10 : 2) : points);

/** Every goal that can still be reached, nearest first: { kind, points, missing: [drop, ...], myth }. */
export function goals(seed, beads) {
  const count = countOf(beads), left = POT_SIZE - beads.length, list = [];
  for (const t of SEEDS[seed].treasures) {
    if (missingFor(count, t.need) > left) continue;
    const missing = [];
    for (let i = 0; i < 5; i++) for (let k = count[i]; k < t.need[i]; k++) missing.push(i);
    list.push({ kind: t.kind, points: t.points, missing, myth: false });
  }
  const none = [0, 1, 2, 3, 4].filter((i) => !count[i]);
  if (none.length <= left) list.push({ kind: SEEDS[seed].myth, points: MYTH_POINTS, missing: none, myth: true });
  return list.sort((a, b) => a.missing.length - b.missing.length || b.points - a.points);
}
/** The wish shown above the pot. `keep` is the goal shown before: it stays while it is as near as the best one, so a bubble never flickers. */
export function wish(seed, beads, keep = -1) {
  const list = goals(seed, beads);
  if (!list.length) return null;
  const old = list.find((g) => g.kind === keep);
  return old && old.missing.length <= list[0].missing.length ? old : list[0];
}
/** Which colour a golden drop turns into. */
export function gild(seed, beads, keep = -1) {
  const g = wish(seed, beads, keep);
  if (g) return g.missing[0];
  const count = countOf(beads);
  return count.indexOf(Math.max(...count));
}
/** The plain stone these beads lead to: the most common colour. A tie goes to the colour that came last, so the final drop matters. */
export function plainKind(seed, beads) {
  const count = countOf(beads);
  let best = 0;
  for (let i = 1; i < 5; i++) if (count[i] > count[best] || (count[i] === count[best] && beads.lastIndexOf(i) > beads.lastIndexOf(best))) best = i;
  return SEEDS[seed].plain[best];
}
/** The finished stone, or null while the pot is still growing: { kind, points, type: 'treasure' | 'myth' | 'plain' }. */
export function result(seed, beads) {
  const count = countOf(beads);
  for (const t of SEEDS[seed].treasures) if (!missingFor(count, t.need)) return { kind: t.kind, points: t.points, type: 'treasure' };
  if (count.every(Boolean)) return { kind: SEEDS[seed].myth, points: MYTH_POINTS, type: 'myth' };
  if (beads.length < POT_SIZE) return null;
  const kind = plainKind(seed, beads);
  return { kind, points: GEMS[kind].stars, type: 'plain' };
}
/** Rare colours under UV, decided by the stone's own number: [kind, percent, name]. From the original. */
const RARES = { 1: [5, 'Red Glow'], 19: [4, 'Red Glow'], 20: [4, 'Red Glow'], 37: [20, 'Yellow Glow'], 42: [8, 'Blue Glow'] };
export function rare(kind, id) {
  const row = RARES[kind];
  if (!row) return null;
  let h = Math.imul(id ^ (id >>> 16), 0x45d9f3b);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  return ((h ^ (h >>> 16)) >>> 0) % 100 < row[0] ? row[1] : null;
}

// Expected worth of a half grown pot, about "points times the chance to finish". Only for hints and bots.
const CHANCE = [1, 0.8, 0.56, 0.37, 0.24, 0.16];
const memo = new Map();
export function worth(seed, beads, upside = false) {
  const key = (upside ? 'u' : '') + seed + ':' + countOf(beads).join('') + beads.length;
  let v = memo.get(key);
  if (v !== undefined) return v;
  const glow = (kind) => (GEMS[kind].glows ? RULES.GLOW * 0.8 : 0);
  const done = result(seed, beads);
  if (done) v = pointsOf(done.kind, done.type, done.points, upside) + glow(done.kind);
  else {
    const kind = plainKind(seed, beads), near = goals(seed, beads);
    v = (upside ? 10 : GEMS[kind].stars + glow(kind)) * (0.3 + 0.08 * beads.length);
    if (upside) v -= near.length ? (6 - near[0].missing.length) * 0.4 : -2; // here a treasure is an accident to avoid
    else {
      let extra = 0;
      for (const g of near) { const x = (g.points + glow(g.kind)) * CHANCE[g.missing.length]; extra = Math.max(extra, x) + Math.min(extra, x) * 0.15; }
      v = Math.max(v, extra);
    }
  }
  memo.set(key, v);
  return v;
}
/** Does one more drop bring this pot closer to a goal? 1 yes, 0 neither, -1 it hurts. The tick or cross above a jug in a ring. */
export function helps(seed, beads, drop, upside = false) {
  if (drop === GOLD) return upside ? 0 : 1;
  const next = [...beads, drop];
  if (upside) return Math.sign(Math.round((worth(seed, next, true) - worth(seed, beads, true)) * 2));
  const now = goals(seed, beads)[0], then = goals(seed, next)[0], done = result(seed, next);
  if (done) return done.type === 'plain' ? (now ? -1 : 0) : 1;
  if (!now) return 0;
  if (!then) return -1;
  return then.missing.length < now.missing.length ? 1 : worth(seed, next) < worth(seed, beads) - 0.2 ? -1 : 0;
}
