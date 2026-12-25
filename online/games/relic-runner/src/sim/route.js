// Is there a way through? A small dynamic program over lanes and postures in steps of 0.1 s.
// The host uses it to refuse unfair traps, bots use it to choose their next move.
import { BODY, HZ, LANE } from '../config.js';
import { distK, speedK } from './pace.js';
import { ACT, NEED } from './blocks.js';

export const STEP = 6; // ticks
// Postures: 0 on the ground, 1 to 7 in the air, 8 to 14 sliding
const AIR = 7, SLIDE = 7, POSES = 1 + AIR + SLIDE;
const INF = 1e6;
export const STAY = 0, LEFT = 1, RIGHT = 2, UP = 3, DOWN = 4;
export const KEY = [null, 'l', 'r', 'u', 'd'];
export const MAX_STEPS = 26;

function survives(need, pose) {
  if (need === NEED.solid) return false;
  if (need === NEED.low) return pose >= 2 && pose <= 6;
  if (need === NEED.high) return pose > AIR;
  return pose >= 1 && pose <= AIR;
}
// The edges of a jump or slide are risky, the middle is safe
function risk(need, pose) {
  if (need === NEED.low) return pose === 2 || pose === 6 ? 0.6 : 0;
  if (need === NEED.high) return pose === 1 + AIR || pose === POSES - 1 ? 0.6 : 0;
  return need === NEED.hole && (pose === 1 || pose === AIR) ? 0.7 : 0;
}
/** price[asks * POSES + pose]: what it costs to be in this posture where these needs are asked. INF: hit */
const price = new Float32Array(16 * POSES);
for (let a = 0; a < 16; a++) for (let p = 0; p < POSES; p++) {
  let c = 0;
  for (let n = 0; n < 4; n++) if (a & (1 << n)) c += survives(n, p) ? risk(n, p) : INF;
  price[a * POSES + p] = c;
}
const after = (p) => (p === 0 || p === AIR || p === POSES - 1 ? 0 : p + 1);
const NEXT = Array.from({ length: POSES }, (_, p) => after(p));

const ask = new Uint8Array((MAX_STEPS + 2) * 3), fear = new Float32Array((MAX_STEPS + 2) * 3);
const best = new Float32Array((MAX_STEPS + 2) * 3 * POSES), pick = new Uint8Array(best.length);

/** Posture a live body is in, as a step number */
export function poseOf(b) {
  if (b.y > 0 || b.vy > 0) return Math.max(1, Math.min(AIR, 1 + Math.floor(((BODY.jump - b.vy) / BODY.gravity) * 10)));
  if (b.act === ACT.slide) return Math.min(POSES - 1, 1 + AIR + Math.floor((BODY.slide * HZ - b.left) / STEP));
  return 0;
}
/**
 * Plan for a body. blocks: what it knows about. Returns { cost, move, wait } or null when no way is left. wait in ticks.
 * @param {{k:number,d:number,lane:number,pose:number}} from
 * @param {Float32Array|null} [taste] extra cost per step and lane (step * 3 + lane + 1): coins, stares, rivals
 */
export function plan(from, blocks, steps = 16, taste = null, margin = 0.35) {
  steps = Math.min(steps, MAX_STEPS);
  ask.fill(0, 0, (steps + 1) * 3);
  let a = distK(from.k) + from.d;
  const v = speedK(from.k), pace = (v * STEP) / HZ, ramp = ((speedK(from.k + 60) - v) * STEP * STEP) / HZ / HZ;
  for (const b of blocks) {
    if (b.s1 < a - margin) continue;
    for (let i = 0, s = a, step = pace; i <= steps; i++, s += step, step += ramp) {
      if (b.s0 > s + step + margin) continue;
      if (b.s1 < s - margin) break;
      const bit = 1 << b.need;
      if (b.lanes & 1) ask[i * 3] |= bit;
      if (b.lanes & 2) ask[i * 3 + 1] |= bit;
      if (b.lanes & 4) ask[i * 3 + 2] |= bit;
    }
  }
  // It is unpleasant to stand in a lane that ends soon: people leave early
  for (let l = 0; l < 3; l++) {
    fear[steps * 3 + l] = taste ? taste[steps * 3 + l] : 0;
    for (let i = steps - 1, near = 99; i >= 0; i--) {
      near = ask[(i + 1) * 3 + l] & 9 ? 0 : near + 1;
      fear[i * 3 + l] = (near < 2 ? 0.45 : near < 12 ? 0.1 : 0) + (taste ? taste[i * 3 + l] : 0);
    }
  }
  best.fill(0, (steps + 1) * 3 * POSES, (steps + 2) * 3 * POSES);
  for (let i = steps; i >= 0; i--)
    for (let l = 0; l < 3; l++) {
      const here = ask[i * 3 + l] * POSES;
      for (let p = 0; p < POSES; p++) {
        const base = (i * 3 + l) * POSES + p;
        let low = INF, move = STAY;
        if (price[here + p] < INF) {
          const n = NEXT[p], stay = price[here + p] + fear[i * 3 + l] + best[((i + 1) * 3 + l) * POSES + n];
          if (stay < low) low = stay;
          if (l > 0 && price[ask[i * 3 + l - 1] * POSES + p] < INF) {
            const c = 1 + price[ask[i * 3 + l - 1] * POSES + p] + fear[i * 3 + l - 1] + best[((i + 1) * 3 + l - 1) * POSES + n];
            if (c < low) (low = c), (move = LEFT);
          }
          if (l < 2 && price[ask[i * 3 + l + 1] * POSES + p] < INF) {
            const c = 1 + price[ask[i * 3 + l + 1] * POSES + p] + fear[i * 3 + l + 1] + best[((i + 1) * 3 + l + 1) * POSES + n];
            if (c < low) (low = c), (move = RIGHT);
          }
        }
        if ((p === 0 || p > AIR) && price[here + 1] < INF) {
          const c = 1.2 + price[here + 1] + fear[i * 3 + l] + best[((i + 1) * 3 + l) * POSES + 2];
          if (c < low) (low = c), (move = UP);
        }
        if ((p === 0 || (p >= 3 && p <= AIR)) && price[here + 1 + AIR] < INF) {
          const c = 1.2 + price[here + 1 + AIR] + fear[i * 3 + l] + best[((i + 1) * 3 + l) * POSES + 2 + AIR];
          if (c < low) (low = c), (move = DOWN);
        }
        best[base] = low;
        pick[base] = move;
      }
    }
  const l = from.lane + 1;
  let p = from.pose;
  const cost = best[l * POSES + p];
  if (cost >= INF) return null;
  for (let i = 0; i <= steps; i++) {
    const move = pick[(i * 3 + l) * POSES + p];
    if (move !== STAY) return { cost, move, wait: i * STEP };
    p = NEXT[p];
  }
  return { cost, move: STAY, wait: steps * STEP };
}
export const laneOfX = (x) => Math.max(-1, Math.min(1, Math.round(x / LANE)));
