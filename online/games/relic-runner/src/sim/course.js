// The temple's own obstacles and the coins, from one seed. Every page builds the same road. Ported from COURSE_PATTERNS and
// generate() of the original, in seconds instead of metres, because our speed is a function of time.
import { createRng } from '../../../../shared/rng.js';
import { RUN } from '../config.js';
import { ALL, NEED, laneBit } from './blocks.js';
import { distAt, speedAt, GATE } from './pace.js';

/** kinds the view draws. Traps continue this list in traps.js */
export const PATTERNS = [
  { steps: ['guardian'] },
  { steps: ['log'] },
  { steps: ['beam'] },
  { steps: ['gap'] },
  { steps: ['log', 'beam'] },
  { steps: ['beam', 'log'] },
  { steps: ['guardian', 'guardian'] },
  { steps: ['guardian', 'gap'], from: 14 },
  { steps: ['pair'], from: 10 },
  { steps: ['pair', 'guardian'], from: 20 },
  { steps: ['broken'], from: 16 },
  { steps: ['log', 'broken'], from: 30 },
  { steps: ['log', 'gap', 'beam'], from: 34 },
  { steps: ['guardian', 'pair', 'guardian'], from: 44 },
];

/** One obstacle as a block. s is its middle, lane the lane it is about */
export function obstacle(kind, s, lane, span = 0) {
  if (kind === 'guardian') return { kind, lane, need: NEED.solid, lanes: laneBit(lane), s0: s - 0.6, s1: s + 0.6 };
  if (kind === 'pair') return { kind, lane, need: NEED.solid, lanes: ALL & ~laneBit(lane), s0: s - 0.6, s1: s + 0.6 }; // lane is the free one
  if (kind === 'log') return { kind, lane: 0, need: NEED.low, lanes: ALL, s0: s - 0.5, s1: s + 0.5 };
  if (kind === 'beam') return { kind, lane: 0, need: NEED.high, lanes: ALL, s0: s - 0.5, s1: s + 0.5 };
  if (kind === 'gap') return { kind, lane: 0, need: NEED.hole, lanes: ALL, s0: s - 2.8, s1: s + 2.8 };
  return { kind: 'broken', lane, need: NEED.hole, lanes: ALL & ~laneBit(lane), s0: s, s1: s + span }; // lane is the one that survives
}

export function buildCourse(seed, { density = 1 } = {}) {
  const rng = createRng(seed), blocks = [], coins = [];
  let t = 5;
  const end = RUN.length - 2.2;
  while (t < end) {
    const inFinale = t > RUN.finale;
    const p = rng.pick(PATTERNS.filter((x) => (x.from ?? 0) <= t && (!inFinale || x.steps.length < 3)));
    let lane = rng.int(-1, 1);
    for (const kind of p.steps) {
      if (t > end) break;
      const s = distAt(t);
      if (kind === 'guardian' && blocks.at(-1)?.kind === 'guardian') lane = rng.pick([-1, 0, 1].filter((l) => l !== lane));
      const span = kind === 'broken' ? speedAt(t) * rng.range(1.2, 1.7) : 0;
      blocks.push(obstacle(kind, s, lane, span));
      t += span / speedAt(t) + rng.range(1.05, 1.3);
    }
    t += rng.range(0.9, 1.7) / density;
  }
  // Coins: short strings in one lane, never inside a block, over a log in a bow
  let s = 30;
  while (s < GATE - 40) {
    const lane = rng.int(-1, 1), n = rng.int(5, 8);
    for (let i = 0; i < n; i++) {
      const at = s + i * 3, hit = blocks.find((b) => at > b.s0 - 4 && at < b.s1 + 4 && b.lanes & laneBit(lane));
      if (!hit) coins.push({ s: at, lane, y: 0.9 });
      else if (hit.need === NEED.low || (hit.need === NEED.hole && hit.kind === 'gap')) coins.push({ s: at, lane, y: 2.3 });
    }
    s += n * 3 + rng.range(24, 46);
  }
  blocks.forEach((b, i) => (b.id = -1 - i));
  return { seed, blocks, coins };
}
/** Fast access while bodies move forward. All bodies are within 40 m, so a window that only moves on is enough. */
export function createField(course, traps) {
  let b0 = 0, c0 = 0;
  const near = [], some = [];
  return {
    near(s) {
      near.length = 0;
      while (b0 < course.blocks.length && course.blocks[b0].s1 < s - 45) b0++;
      while (b0 > 0 && course.blocks[b0 - 1].s1 > s - 45) b0--;
      for (let i = b0; i < course.blocks.length && course.blocks[i].s0 < s + 3; i++) if (course.blocks[i].s1 > s - 3) near.push(course.blocks[i]);
      for (const t of traps()) if (t.s0 < s + 3 && t.s1 > s - 3) near.push(t);
      return near;
    },
    coins(a, z) {
      some.length = 0;
      while (c0 > 0 && course.coins[c0 - 1].s > a - 45) c0--;
      while (c0 < course.coins.length && course.coins[c0].s < a - 45) c0++;
      for (let i = c0; i < course.coins.length && course.coins[i].s <= z; i++) if (course.coins[i].s > a) some.push(course.coins[i]);
      return some;
    },
    ahead(s, metres) {
      const out = [];
      while (b0 > 0 && course.blocks[b0 - 1].s1 > s - 45) b0--;
      for (let i = b0; i < course.blocks.length && course.blocks[i].s0 < s + metres; i++) if (course.blocks[i].s1 > s - 1) out.push(course.blocks[i]);
      return out;
    },
  };
}
