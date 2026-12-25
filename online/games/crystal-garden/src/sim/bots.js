// Bots play through the same input as people: a point, closed fingers, a tap. They need time to see things, move a cursor of limited speed,
// miss a little, misread colours now and then and lose interest. Everything human about them is a number in LEVELS.
import { RULES } from '../rules.js';
import { worth, gild, GOLD, HIDDEN, POT_SIZE } from './outcome.js';
import { inRing, jugOf, careOf, scoreOf, flagOf, dist } from './world.js';

/** see: seconds to notice a change. think: pause between two decisions. aim: error in units. misread: wrong colour in mind. noise: bad judgement.
 *  cursor: speed of the hand in units per second. mean: love of sabotage. regrip: chance per second to answer a tug in time. slaps: urge to slap without a reason */
export const LEVELS = {
  easy: { see: 0.7, think: 0.6, aim: 0.36, misread: 0.18, noise: 0.65, cursor: 8, mean: 0.45, regrip: 0.6, slaps: 0.3 },
  normal: { see: 0.45, think: 0.34, aim: 0.24, misread: 0.07, noise: 0.35, cursor: 13, mean: 0.7, regrip: 1.5, slaps: 0.5 },
  hard: { see: 0.27, think: 0.2, aim: 0.14, misread: 0.02, noise: 0.15, cursor: 18, mean: 0.85, regrip: 2.8, slaps: 0.4 },
};
if (typeof process !== 'undefined' && process.env?.MEAN) for (const l of Object.values(LEVELS)) l.mean = +process.env.MEAN;

/** What a pot is worth when the bell rings with these jugs in its ring. */
export function future(w, p, kinds) {
  const beads = [...p.beads], up = flagOf(w) === 'upside';
  for (const k of kinds) { beads.push(k === GOLD ? gild(p.seed, beads, p.wish) : k); if (beads.length >= POT_SIZE) break; }
  return worth(p.seed, beads, up);
}
const kindsIn = (w, p, without) => inRing(w, p).filter((j) => j.id !== without).map((j) => j.kind);
/** How much a drop less for this pot is worth to a rival: the leader is everybody's favourite victim. */
const envy = (w, p, L) => { const s = scoreOf(w, p).score, top = Math.max(...w.pots.map((q) => q.score)); return L.mean * (top > 0 && s === top ? 1.2 : 0.85); };

export function think(w, h) {
  const L = LEVELS[h.bot] ?? LEVELS.normal, r = w.rng, now = w.time;
  const b = (h.brain ??= { x: h.x, z: h.z, plan: null, at: 0, act: 0, grip: false, had: false, again: 0 });
  const out = { x: b.x, z: b.z, grip: b.grip, slap: null };
  const end = () => { out.x = b.x; out.z = b.z; out.grip = b.grip; return out; };
  if (w.phase !== 'day') { b.grip = false; b.plan = null; b.at = now + L.see * 1000 * r.range(0.5, 1.2); aim(b, w.springs[0][0] + (w.pots[h.pot].x * 0.4), w.springs[0][1] + (w.pots[h.pot].z * 0.4), L, w); return end(); }
  if (now < h.numb) { b.grip = false; b.plan = null; b.had = false; b.at = now + L.see * 700; return end(); }
  const held = jugOf(w, h), left = (w.bellAt - now) / 1000;
  if (!held && b.had) { b.plan = null; b.had = b.grip = false; b.at = Math.max(b.at, now + L.see * 900); } // somebody took it
  if (held) {
    b.had = b.grip = true;
    if (b.plan?.to === undefined || b.plan.jug !== held.id) b.plan = place(w, h, held, L);
    const p = b.plan, tug = held.by.length > 1, q = p.to >= 0 ? w.pots[p.to] : null, x = q ? q.x + p.dx : p.dx, z = q ? q.z + p.dz : p.dz;
    aim(b, x, z, L, w);
    const near = Math.hypot(h.x - x, h.z - z), v = Math.hypot(h.vx, h.vz), let_go = () => { b.grip = b.had = false; b.plan = null; b.at = now + L.think * 1000 * r.range(0.6, 1.4); };
    if (tug) { if (held.by[0] === h.i && held.slip - now < 1100 && r.chance(L.regrip / RULES.TICK)) { b.grip = b.had = false; b.again = now + 190; } } // the old grip is about to slip: press again
    else if (near < 0.3 && v < RULES.STILL * 0.8 && !(p.keep && left < 1.3)) let_go();
    else if (p.throwAt && near < p.throwAt && v > RULES.STILL + 0.3) let_go();
    return end();
  }
  if (b.again) { if (now >= b.again) { b.again = 0; b.grip = true; b.act = now + 300; } return end(); }
  if (now >= b.at) { b.plan = choose(w, h, L, left); b.at = now + 1000 * L.think * r.range(0.8, 1.6); }
  const p = b.plan;
  if (!p) { b.grip = false; aim(b, w.pots[h.pot].x * 0.8, w.pots[h.pot].z * 0.8, L, w); return end(); }
  if (p.slap !== undefined) {
    const v = w.hands[p.slap];
    b.grip = false;
    aim(b, v.x, v.z, L, w);
    if (dist(h, v) < w.r.LUNGE * 0.7 && now > h.cool && now > b.act) { out.slap = [b.x, b.z]; b.act = now + 300; b.plan = null; b.at = now + L.see * 500; }
  } else {
    const j = w.jugs.find((x) => x.id === p.jug);
    if (!j || (j.by.length && !p.tug)) { b.plan = null; b.grip = false; b.at = Math.min(b.at, now + L.see * 1000); return end(); }
    aim(b, j.x, j.z, L, w);
    if (!b.grip && now > b.act && dist(h, j) < w.r.REACH * 0.8) { b.grip = true; b.act = now + 260; }
    else if (b.grip && now > b.act) { b.grip = false; b.act = now + 120; }
  }
  return end();
}
/** The cursor moves like a hand: limited speed and a small error. */
function aim(b, x, z, L, w) {
  if (w.time > (b.err ?? 0)) { b.err = w.time + 500; b.ex = w.rng.gauss(0, L.aim) * 0.6; b.ez = w.rng.gauss(0, L.aim) * 0.6; }
  const dx = x + b.ex - b.x, dz = z + b.ez - b.z, s = Math.min(1, L.cursor / RULES.TICK / (Math.hypot(dx, dz) || 1));
  b.x += dx * s;
  b.z += dz * s;
}
const read = (w, j, L, miss) => (!j.seen ? w.rng.int(0, 4) : j.kind !== GOLD && w.rng.chance(miss) ? w.rng.int(0, 4) : j.kind);

/** Where should this jug go? To the pot that pays me if it helps there, else to the rival it hurts most, else away. */
function place(w, h, jug, L) {
  const r = w.rng, own = careOf(w, h.pot), left = (w.bellAt - w.time) / 1000, kind = read(w, jug, L, L.misread);
  let best = null, top = 0.05;
  for (const p of w.pots) {
    const ring = kindsIn(w, p, jug.id);
    if (ring.length >= w.r.DRINKS) continue;
    const gain = future(w, p, [...ring, kind]) - future(w, p, ring);
    const v = (p === own ? gain : -gain * envy(w, p, L)) * (1 + r.gauss(0, L.noise * 0.5)), time = dist(jug, p) / w.r.CARRY, s = time > left ? v * 0.1 : v / (0.6 + time);
    if (s > top) { top = s; best = p; }
  }
  if (!best) { const a = Math.atan2(own.z, own.x) + r.range(-1, 1); return { jug: jug.id, to: -1, dx: own.x - Math.cos(a) * 2.4, dz: own.z - Math.sin(a) * 2.4 }; }
  const a = Math.atan2(h.z - best.z, h.x - best.x) + r.range(-0.9, 0.9), d = w.r.RING * 0.72;
  return { jug: jug.id, to: best.i, dx: Math.cos(a) * d, dz: Math.sin(a) * d, keep: best === own, throwAt: r.chance(best === own ? 0.25 : 0.5) ? 1.3 : 0 };
}
/** The most useful thing to do now. */
function choose(w, h, L, left) {
  const r = w.rng, own = careOf(w, h.pot);
  let best = null, top = 0.06;
  const offer = (v, time, plan) => { const s = ((v * Math.max(0.1, 1 + r.gauss(0, L.noise))) / (time + 0.7)) * (time > left ? 0.12 : 1); if (s > top) { top = s; best = plan; } };
  const mine = kindsIn(w, own), rings = w.pots.map((p) => inRing(w, p)), taken = new Set(w.hands.filter((x) => x !== h && x.pot === h.pot && x.brain?.plan?.jug !== undefined).map((x) => x.brain.plan.jug));
  for (const j of w.jugs) {
    if (j.by.includes(h.i) || j.by.length > 1 || w.time - j.born < L.see * 1000 || taken.has(j.id)) continue;
    const kind = read(w, j, L, L.misread * 0.5), at = w.pots.find((p) => rings[p.i].includes(j));
    let v = 0, to = own;
    if (at === own) { const list = kindsIn(w, own, j.id); v = future(w, own, list) - future(w, own, [...list, kind]); } // a bad jug in my own ring: out with it
    else {
      const get = mine.length < w.r.DRINKS ? future(w, own, [...mine, kind]) - future(w, own, mine) : 0;
      let hurt = 0, spoil = 0;
      if (at) { const list = kindsIn(w, at, j.id); hurt = (future(w, at, [...list, kind]) - future(w, at, list)) * envy(w, at, L); }
      if (get < 0.3) for (const p of w.pots) if (p !== own && p !== at && rings[p.i].length < w.r.DRINKS) {
        const list = rings[p.i].map((x) => x.kind), s = (future(w, p, list) - future(w, p, [...list, kind])) * envy(w, p, L);
        if (s > spoil) { spoil = s; to = p; }
      }
      v = Math.max(get, spoil) + Math.max(0, hurt);
    }
    if (v <= 0) continue;
    const time = dist(h, j) / w.r.FREE + dist(j, to) / w.r.CARRY + 0.35;
    if (!j.by.length) offer(v, time, { jug: j.id });
    else {
      const who = w.hands[j.by[0]];
      if (who.pot === h.pot) continue;
      offer(v * 0.8, time + w.r.SLIP * 0.7, { jug: j.id, tug: true });
      if (w.time > who.safe) offer(v * 0.8, time + 0.2 + Math.max(0, h.cool - w.time) / 1000, { slap: who.i });
    }
  }
  // Nothing useful to do: people slap whoever is near, just because.
  if (!best && w.time > h.cool && r.chance(L.slaps)) {
    const near = w.hands.filter((v) => !v.out && v.pot !== h.pot && w.time > v.safe).sort((a, b) => dist(a, h) - dist(b, h))[0];
    if (near && dist(near, h) < 4) best = { slap: near.i };
  }
  return best;
}
