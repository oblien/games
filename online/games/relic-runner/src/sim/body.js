// One body on the road. A deterministic machine: same moves at the same ticks give the same path on every device.
// The wearer's page runs it live, the host replays it from the stamped moves, everybody else runs it ahead from the last snapshot.
import { BODY, LANE, DT, HZ, ticks } from '../config.js';
import { distK } from './pace.js';
import { ACT, passes } from './blocks.js';

const EASE = 1 - Math.exp(-BODY.steer * DT);
export const MOVES = ['l', 'r', 'u', 'd'];

export function makeBody(k, d = 0, lane = 0) {
  return { k, d, push: 0, lane, x: lane * LANE, y: 0, vy: 0, act: ACT.run, left: 0, buf: 0, low: 0, coins: 0, charm: 0, safe: 0, coinAt: -1 };
}
/** Road metre of a body */
export const roadOf = (b) => distK(b.k) + b.d;

/** A press. Returns the lane change as -1, 0 or 1 so the host can look for a shove. */
export function press(b, move) {
  if (b.act === ACT.fall) return 0;
  if (move === 'l' || move === 'r') {
    const dir = move === 'l' ? -1 : 1, lane = Math.max(-1, Math.min(1, b.lane + dir));
    if (lane === b.lane) return 0;
    b.lane = lane;
    return dir;
  }
  if (move === 'u') {
    if (b.y <= 0 && b.vy <= 0) jump(b);
    else b.buf = ticks(BODY.buffer);
  } else if (move === 'd') {
    if (b.y <= 0 && b.vy <= 0) slide(b);
    else {
      b.vy = Math.min(b.vy, BODY.dive);
      b.low = 1;
      b.buf = 0;
    }
  }
  return 0;
}
function jump(b) {
  if (b.act === ACT.slide) b.push -= (BODY.lunge * b.left) / ticks(BODY.slide);
  b.act = ACT.jump;
  b.left = 0;
  b.vy = BODY.jump;
  b.y = 0.001;
  b.buf = 0;
}
function slide(b) {
  if (b.act === ACT.slide) return;
  b.act = ACT.slide;
  b.left = ticks(BODY.slide);
  b.low = 0;
}
/** Somebody shoved this body one lane further. true: it hit the wall and stumbles */
export function shove(b, dir) {
  const lane = b.lane + dir;
  if (lane < -1 || lane > 1) {
    stumble(b, BODY.stumble);
    return true;
  }
  b.lane = lane;
  return false;
}
export function stumble(b, metres) {
  b.push -= metres;
  if (b.y <= 0) {
    b.act = ACT.stumble;
    b.left = ticks(0.4);
  }
}
/**
 * One tick. field: { near(s): Block[], coins(s0, s1): Coin[], known?(block, k): boolean }
 * Returns the block that hit, or null. A charm is used up here, so the caller only sees hits that cost the body.
 */
export function stepBody(b, field) {
  const s0 = distK(b.k) + b.d;
  b.k++;
  b.x += (b.lane * LANE - b.x) * EASE;
  if (b.y > 0 || b.vy > 0) {
    b.y += b.vy * DT;
    b.vy -= BODY.gravity * DT;
    if (b.y <= 0) {
      b.y = b.vy = 0;
      b.act = ACT.run;
      if (b.buf > 0) jump(b);
      else if (b.low) slide(b);
    }
  }
  if (b.buf > 0) b.buf--;
  if (b.left > 0 && --b.left === 0 && (b.act === ACT.slide || b.act === ACT.stumble)) b.act = ACT.run;
  b.d -= BODY.pull * b.d * DT;
  if (b.push) {
    const step = Math.sign(b.push) * Math.min(Math.abs(b.push), 14 * DT);
    b.push -= step;
    b.d += step;
  }
  b.d = Math.max(BODY.back, Math.min(BODY.front, b.d));
  const s = distK(b.k) + b.d;
  for (const c of field.coins(s0, s)) {
    if (c.s <= b.coinAt || Math.abs(b.x - c.lane * LANE) > 1 || Math.abs(b.y + 0.9 - c.y) > 1.1) continue;
    b.coinAt = c.s;
    b.push += BODY.coin;
    if (++b.coins >= BODY.charm && !b.charm) {
      b.coins -= BODY.charm;
      b.charm = 1;
    }
  }
  if (b.k < b.safe) return null;
  for (const block of field.near(s)) {
    if (passes(block, b, s) || (field.known && !field.known(block, b.k, s))) continue;
    if (b.charm) {
      b.charm = 0;
      b.safe = b.k + ticks(1);
      b.broke = block.id ?? -1;
      return null;
    }
    return block;
  }
  return null;
}
export const seconds = (k) => k / HZ;
