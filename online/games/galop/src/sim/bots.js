// Bots. They see late, look back only sometimes, mistime jumps, and press the same three buttons as people.
import { HOLD, LANE, LEN } from '../tune.js';
import { createRng, hash } from '../../../../shared/rng.js';
import { ITEMS } from '../data/items.js';
import { ropeTarget } from './items.js';
import { DOWN, RIDER, WOLFLING, airTime, statsOf } from './rider.js';
import { beside, clamp } from './track.js';

/** How people differ, from 0 (first evening) to 1 (plays every day). */
export const human = (skill) => ({
  delay: 0.42 - 0.2 * skill, // seconds until something seen is acted on
  think: 0.34 - 0.18 * skill, // seconds between decisions
  back: 0.35 + 0.6 * skill, // chance per decision to notice somebody behind on the strip
  leap: 0.68 + 0.3 * skill, // chance to time a jump over an obstacle
  dodge: 0.12 + 0.68 * skill, // chance to answer a coming touch at all
  timing: 0.55 - 0.45 * skill, // seconds by which the moment of a dodge is off
  breath: 0.3 + 0.7 * skill, // keeps breath for the chase
  aim: 0.45 + 0.55 * skill, // chance to choose the best victim or lane
  mean: 0.25 + 0.5 * skill, // likes to shove
});
export function makeBrain(i, seed, skill) {
  const rng = createRng(hash('brain', i, seed));
  return { i, skill, ...human(skill), rng, next: rng() * 0.3, will: true, checked: -1, leapAt: 0, target: -1 };
}
/** @returns {{push:boolean, steer:number, jump:boolean, use?:boolean}} what the hands do in this step */
export function think(b, a, r, track) {
  const { rng } = b, out = { push: a.push, steer: 0, jump: false };
  if (a.form === DOWN || r.t < 0) return { push: r.t > -1, steer: 0, jump: false };
  const h = statsOf(a);
  // Obstacles: decide once per obstacle how well the jump will be timed.
  const o = track.obstacles[a.gate], dist = o ? o.at - a.d : 1e9;
  if (o && dist < 42 && b.checked !== a.gate) {
    b.checked = a.gate;
    b.leapAt = rng() < b.leap ? 0.36 + 0.26 * rng() : -1;
  }
  if (a.form === RIDER && o && dist < a.speed * b.leapAt && !beside(o, a.x) && a.height === 0) out.jump = true;
  if (r.t < b.next) return out;
  b.next = r.t + b.think * (0.7 + 0.6 * rng());
  // The world as it was a moment ago, moved forward in the head.
  const seen = memory(r, r.t - b.delay), old = r.t - seen.t;
  const others = seen.rows.filter((q) => q.i !== a.i && q.form !== DOWN).map((q) => ({ ...q, gap: q.d + q.speed * old - a.d }));
  if (a.form === WOLFLING) return hunt(b, a, r, others, out);
  if (a.hold >= 0) return hand(b, a, r, others, out, o, dist);
  return flee(b, a, r, others, out, o, dist, h);
}
/** What everybody could see at a time in the last half second. One recording per ride, shared by all bots. */
const films = new WeakMap();
export function record(r) {
  let film = films.get(r);
  if (!film) films.set(r, (film = []));
  film.push({ t: r.t, rows: r.animals.map((o) => ({ i: o.i, d: o.d, x: o.x, vx: o.vx, lane: o.lane, speed: o.speed, height: o.height, hold: o.hold, form: o.form, safe: o.safe, fumble: o.fumble, energy: o.energy, bitten: o.bitten, leapWait: o.leapWait })) });
  if (film.length > 16) film.shift();
}
function memory(r, t) {
  const film = films.get(r) ?? [];
  let k = film.length - 1;
  while (k > 0 && film[k].t > t) k--;
  return film[k] ?? { t: r.t, rows: r.animals };
}
const toward = (a, lane) => Math.sign(lane - a.lane);

function hand(b, a, r, others, out, o, dist) {
  let best = null, cost = 1e9;
  for (const q of others) {
    if (q.form !== RIDER || q.hold >= 0 || q.safe > 0.5) continue;
    const c = (q.gap >= -LEN ? Math.max(0, q.gap - LEN) / Math.max(1.2, HOLD.sprint - q.speed) + Math.abs(q.x - a.x) * 0.16 : -q.gap / 5 + 0.8) + (1 - b.aim) * rnd(b) * 1.5 - (q.i === b.target ? 0.35 : 0);
    if (c < cost) (cost = c), (best = q);
  }
  b.target = best?.i ?? -1;
  out.push = !(best && best.gap < -LEN * 0.8);
  if (!best) return out;
  const tool = ITEMS[a.item - 1]?.id;
  if (tool === 'pepper' && best.gap > 4 && best.gap < 16 && rnd(b) < 0.5 + 0.4 * b.aim) out.use = true;
  if (tool === 'lasso' && ropeTarget(r.animals, a) && rnd(b) < 0.4 + 0.5 * b.aim) out.use = true;
  if ((tool === 'garlic' || tool === 'honey' || tool === 'drum') && rnd(b) < 0.04) out.use = true;
  // Straight behind: close in. Beside: lean in. Avoid hay on the way when there is time.
  out.steer = toward(a, best.lane);
  // Wait for a jumper to come down before reaching. Beginners do not.
  if (Math.abs(best.gap) < LEN + 1.6 && (best.height > 0.12 || a.fumble > 0.35) && rnd(b) < b.aim) {
    if (Math.abs(best.x - a.x) > HOLD.reachX) out.steer = 0;
    else if (best.gap > LEN) out.push = false;
  }
  if (o && dist < 16 && dist > 4 && b.leapAt < 0 && !beside(o, (a.lane + out.steer) * LANE)) out.steer = beside(o, a.x) ? 0 : out.steer || (a.lane > 0 ? -1 : 1);
  return out;
}
const rnd = (b) => b.rng();

function flee(b, a, r, others, out, o, dist, h) {
  const notice = rnd(b) < b.back, holders = others.filter((q) => q.hold >= 0 && a.safe < 0.6);
  const ahead = others.filter((q) => q.form === RIDER && q.hold < 0);
  let near = null;
  for (const q of holders) if ((q.gap > -9 || notice) && q.gap > -30 && (!near || Math.abs(q.gap) < Math.abs(near.gap))) near = q;
  const wolves = others.filter((q) => q.form === WOLFLING && q.gap < 0 && q.gap > -14 && Math.abs(q.x - a.x) < 1.5);
  // Which lane?
  let lane = a.lane, top = -1e9;
  const s = nextShoe(a, r, b);
  for (let l = -2; l <= 2; l++) {
    if (Math.abs(l - a.lane) > 2) continue;
    let c = -0.7 * Math.abs(l - a.lane) + (1.3 - b.aim) * rnd(b) * 1.2;
    if (s && l === s.lane) c += 1.5 * b.aim;
    if (!a.item && r.baskets.some((k) => k.lane === l && k.at > a.d + 3 && k.at < a.d + 26)) c += 2.2;
    if (r.traps.some((k) => k.lane === l && k.at > a.d && k.at < a.d + 14)) c -= 2 * b.aim;
    if (o && dist < 34 && dist > 3 && !beside(o, l * LANE)) c -= b.leapAt < 0 ? 2.6 : 0.5;
    for (const q of holders) {
      if (q !== near && !notice) continue;
      const dx = Math.abs(l - q.lane), g = q.gap;
      if (g < 1 && g > -24) c -= dx === 0 ? 5.5 * (1 + g / 40) : dx === 1 && g > -LEN - 2.5 ? 3.4 : 0;
      if (g >= 1 && g < 14) c -= dx === 0 ? 7 : dx === 1 && g < LEN + 1.5 ? 3 : 0;
    }
    if (wolves.length && Math.abs(l * LANE - a.x) < 1) c -= 2;
    for (const q of ahead) {
      if (Math.abs(q.gap) < LEN + 0.6 && q.lane === l && l !== a.lane) c -= 4;
      if (q.gap > 0 && q.gap < 10 && Math.abs(q.x - l * LANE) < 1.4) c -= 2 * (1 - q.gap / 12);
    }
    if (c > top) (top = c), (lane = l);
  }
  out.steer = a.height > 0.1 ? 0 : toward(a, lane);
  // Tools
  const tool = ITEMS[a.item - 1]?.id, eager = 0.25 + 0.6 * b.aim;
  if (tool) {
    const back = near && near.gap < 0.5 && near.gap > -11, wolfNear = wolves.some((q) => q.gap > -8);
    const yes = tool === 'pepper' ? back : tool === 'garlic' ? (back && near.gap > -6) || wolfNear : tool === 'honey' ? (back && Math.abs(near.x - a.x) < 1.6) || (wolfNear && rnd(b) < 0.3) :
      tool === 'drum' ? near && Math.abs(near.gap) < 6 : back && ropeTarget(r.animals, a);
    if (yes && rnd(b) < eager) out.use = true;
    else if (!near && r.phase === 'tag' && rnd(b) < 0.03) out.use = true;
  }
  // Never lean into the sausages by accident, if seen.
  for (const q of holders) if (Math.abs(q.gap) < LEN + 0.4 && Math.sign(q.x - a.x) === out.steer && Math.abs(q.x - a.x) < LANE * 1.6 && rnd(b) < b.aim) out.steer = 0;
  // Breath
  if (!b.will && a.energy > 52 + 22 * rnd(b)) b.will = true;
  if (a.energy < 10 + 16 * rnd(b)) b.will = false;
  const last = r.phase === 'last', dash = r.phase === 'dash' || (r.phase === 'free' && r.until - r.t < 2.5);
  const place = ahead.filter((q) => q.gap > 0).length, of = ahead.length + 1;
  const chased = near && near.gap < 1.5 && near.gap > -20;
  out.push = last ? a.energy > 3 : chased ? a.energy > 2 : near && near.gap > 0 && near.gap < 12 ? false : dash ? place > of * 0.35 || a.energy > 55 : b.will && a.energy > 100 * b.breath * 0.75;
  // A touch is coming: jump so that it goes under me. People feel the moment, some of them badly.
  for (const q of holders) {
    const eta = contact(a, q);
    if (eta > 1.4 || q.fumble > eta + 0.1) continue;
    if (b.warned !== q.i + 100 * Math.floor(r.t / 1.6)) {
      b.warned = q.i + 100 * Math.floor(r.t / 1.6);
      b.answer = rnd(b) < b.dodge;
      b.off = (rnd(b) - 0.35) * 2 * b.timing;
    }
    if (b.answer && eta < 0.42 + b.off && !a.leapWait) out.jump = true;
    // Next to me but not leaning yet: brake and let it rush past.
    if (Math.abs(q.gap) < LEN && Math.abs(q.x - a.x) > HOLD.reachX && Math.abs(q.x - a.x) < LANE * 1.5 && rnd(b) < b.aim * 0.6) out.push = false;
  }
  if (wolves.some((q) => q.gap > -5) && rnd(b) < b.dodge) out.jump = true;
  // Shove somebody who stands next to me into trouble.
  if (!near && a.energy > 45 && rnd(b) < b.mean * 0.22) {
    const q = ahead.find((x) => Math.abs(x.gap) < LEN * 0.7 && Math.abs(x.lane - a.lane) === 1);
    if (q) out.steer = Math.sign(q.lane - a.lane);
  }
  return out;
}
/** Seconds until this holder touches me if nobody changes anything. */
export function contact(a, q) {
  const dx = q.x - a.x, side = Math.abs(dx), long = Math.abs(q.gap);
  const closing = q.gap < 0 ? q.speed - a.speed : a.speed - q.speed;
  const forward = long < HOLD.reachD ? 0 : closing > 0.2 ? (long - HOLD.reachD) / closing : 9;
  const toward = -Math.sign(dx) * (q.vx - a.vx) + (Math.abs(q.lane - a.lane) < 1 && side > HOLD.reachX ? 3 : 0);
  const across = side < HOLD.reachX ? 0 : toward > 0.4 ? (side - HOLD.reachX) / toward : 9;
  return Math.max(forward, across);
}
function nextShoe(a, r, b) {
  const s = b.track?.shoes[a.shoe];
  return s && s.at - a.d < 40 && s.at - a.d > 5 ? s : null;
}
function hunt(b, a, r, others, out) {
  let best = null, cost = 1e9;
  for (const q of others) {
    if (q.form !== RIDER) continue;
    const c = Math.abs(q.gap - 3) / 4 + Math.abs(q.x - a.x) * 0.25 + (q.bitten > 0 ? 2 : 0) - (q.hold >= 0 ? 0.8 : 0) + rnd(b) * (1 - b.aim);
    if (c < cost) (cost = c), (best = q);
  }
  if (!best) return { push: true, steer: 0, jump: false };
  out.steer = toward(a, best.lane);
  out.push = best.gap > 2 && a.energy > 4;
  if (!a.useWait && best.gap > 0 && best.gap < 12 && rnd(b) < 0.25 + 0.3 * b.aim) out.use = true;
  if (best.gap > 3 && best.gap < 6.5 && Math.abs(best.x - a.x) < 1.1 && !a.leapWait && a.shoveWait < 0.4 && rnd(b) < 0.4 + 0.5 * b.aim) out.jump = true;
  return out;
}
export { airTime, clamp };
