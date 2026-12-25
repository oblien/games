// The rule side of the solo jobs: what the host deals and how it checks the answer. Pure: no DOM. Used by the panel and by the conductor. Owner: jobs.
//
//   deal(kind, seed)          everything the panel draws. Always the same for one kind and seed
//   check(kind, seed, proof)  is this answer complete and right? proof is small JSON (under 700 characters): { a: rows of numbers } or { m: mask } for the porthole
//   solve(kind, seed)         a perfect answer, for tests, wind-ups and stand-ins
//
// Moving things are functions of the time since the panel opened (seconds in the panel, milliseconds in a proof), so the host can ask
// "was that bubble really there at that moment?". Places are 0..1 of the stage or units (the short side of a stage is always 100 units).
import { JOBS } from '../data/jobs.js';
import { createRng } from '../../../../shared/rng.js';

const TAU = Math.PI * 2;
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const turn = (a) => ((a % TAU) + TAU) % TAU;
/** How far b lies behind a in direction dir, 0..TAU. */
const behind = (a, b, dir) => turn((a - b) * dir);

// ---- things that move, shared by panel and check ---------------------------------------------------------------------

const BUBBLES = 24, CRABS = 14;
/** Bubble number id. The list repeats, so there is always another one. */
export function bubble(d, id) {
  const b = d.bubbles[id % BUBBLES];
  return { ...b, id, at: b.at + Math.floor(id / BUBBLES) * d.cycle };
}
/** Height of a bubble, 1 = floor, 0 = surface. */
export const bubbleY = (b, t) => 1.12 - (t - b.at) * b.v;
export function crab(d, id) {
  const c = d.crabs[id % CRABS];
  return { ...c, id, at: c.at + Math.floor(id / CRABS) * d.cycle };
}
/** Way of a crab over the stage, 0..1 = visible. */
export const crabX = (c, t) => (c.side ? 1.12 - (t - c.at) * c.v : -0.12 + (t - c.at) * c.v);
/** Mouth of the octopus: 0 shut, 1 wide open. */
export function mouth(d, t) {
  const total = d.beats.reduce((s, b) => s + b[0] + b[1], 0);
  let left = ((t % total) + total) % total;
  for (const [shut, open] of d.beats) {
    if (left < shut) return 0;
    left -= shut;
    if (left < open) return Math.min(1, left / 0.14, (open - left) / 0.14);
    left -= open;
  }
  return 0;
}
/** Angle of the radar line. */
export const sweep = (d, t) => d.from + d.dir * (t / d.lap) * TAU;
/** Side offset of the hook for crate n, in units from the middle. */
export const hook = (d, n, t) => d.crates[n].reach * Math.sin(d.crates[n].speed * t + d.crates[n].phase);
/** Place of the satellite in units from the middle. */
export const satellite = (d, t) => ({ x: 27 * Math.sin(d.fx * t + d.px) + 7 * Math.sin(d.fx * 2.3 * t + d.py), y: 21 * Math.sin(d.fy * t + d.py) + 6 * Math.cos(d.fy * 1.9 * t + d.px) });

export const SYMBOL = ['star', 'heart', 'moon', 'drop', 'shell', 'bolt'];
export const FOOD = ['noodles', 'egg', 'shrimp', 'kelp', 'chili', 'mushroom'];
export const FACTS = ['bone', 'fish', 'duck', 'heart', 'boot', 'key', 'star', 'spring'];
export const GUNK = ['sock', 'kelp', 'hair', 'bone', 'boot', 'net'];
export const GRID = 10;
/** Rhythms of the heart in beats between four taps. */
const HEARTS = [[1, 1, 2], [2, 1, 1], [1, 2, 1], [1, 1, 1], [2, 1, 2], [1, 2, 2]];

// ---- one row per kind: deal, check, solve ------------------------------------------------------------------------------

const ok = (v) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e7;
/** A list of n rows with w numbers each, or null. */
const rows = (p, n, w) => (Array.isArray(p?.a) && p.a.length === n && p.a.every((r) => Array.isArray(r) && r.length === w && r.every(ok)) ? p.a : null);
const distinct = (a) => new Set(a.map((r) => r[0])).size === a.length;
/** Times in column k (ms) never run backwards. */
const rising = (a, k, gap = 0) => a.every((r, i) => r[k] >= 0 && (!i || r[k] - a[i - 1][k] >= gap));
const whole = (v, below) => Number.isInteger(v) && v >= 0 && v < below;
const each = (a, fn) => !!a && a.every(fn);
const r3 = (v) => Math.round(v * 1000) / 1000;

const KINDS = {
  bubbles: {
    deal(rng) {
      const lanes = [...rng.shuffle([0, 1, 2, 3, 4, 5]), ...rng.shuffle([0, 1, 2, 3, 4, 5]), ...rng.shuffle([0, 1, 2, 3, 4, 5]), ...rng.shuffle([0, 1, 2, 3, 4, 5])];
      return {
        cycle: 24 * 0.42,
        bubbles: times(BUBBLES, (i) => ({ x: r3(0.13 + lanes[i] * 0.148 + rng.range(-0.02, 0.02)), at: r3(i < 8 ? -4.2 + i * 0.52 : (i - 7) * 0.42), v: r3(rng.range(0.21, 0.27)), r: r3(rng.range(9.5, 12)), gold: i % 6 === 4, sway: r3(rng.range(0, TAU)), toy: rng.int(0, 5) })),
      };
    },
    check(d, p, n) {
      const a = rows(p, n, 2);
      return !!a && distinct(a) && rising(a, 1) && a.every(([id, t]) => {
        if (!whole(id, 4000)) return false;
        const y = bubbleY(bubble(d, id), t / 1000);
        return y > -0.12 && y < 1.16;
      });
    },
    solve: (d, n) => ({ a: times(n, (i) => [i + 4, 400 + i * 330]).filter(([id, t]) => { const y = bubbleY(bubble(d, id), t / 1000); return y > 0 && y < 1.1; }).concat(times(30, (i) => [i + 14, 3800 + i * 330]).filter(([id, t]) => { const y = bubbleY(bubble(d, id), t / 1000); return y > 0 && y < 1.1; })).slice(0, n) }),
  },
  inky: {
    deal: (rng) => ({ beats: times(6, (i) => [r3(i ? rng.range(0.6, 0.95) : 0.45), r3(rng.range(1.05, 1.5))]), tray: rng.shuffle([0, 1, 2, 3, 9]).map((k, i) => ({ boot: k === 9, look: k === 9 ? 9 : (k + rng.int(0, 1) * 4) % 6, tilt: r3(rng.range(-0.3, 0.3)), i })) }),
    check(d, p, n) {
      const a = rows(p, n, 2);
      return !!a && distinct(a) && rising(a, 1, 60) && a.every(([id, t]) => whole(id, d.tray.length) && !d.tray[id].boot && (mouth(d, t / 1000) > 0 || mouth(d, t / 1000 - 0.16) > 0 || mouth(d, t / 1000 + 0.16) > 0));
    },
    solve(d) {
      const fish = d.tray.map((f, i) => (f.boot ? -1 : i)).filter((i) => i >= 0), a = [];
      for (let t = 300; a.length < fish.length; t += 50) if (mouth(d, t / 1000) === 1 && (!a.length || t - a.at(-1)[1] >= 500)) a.push([fish[a.length], t]);
      return { a };
    },
  },
  signals: {
    deal(rng) {
      const from = rng.range(0, TAU), dir = rng.sign(), gap = TAU / 5;
      return { from: r3(from), dir, lap: r3(rng.range(3.7, 4.2)), blips: times(5, (i) => ({ a: r3(turn(from + dir * (0.75 + i * gap + rng.range(-0.18, 0.18)))), r: r3(i % 2 ? rng.range(0.74, 0.84) : rng.range(0.42, 0.62)), look: rng.int(0, 3) })) };
    },
    check(d, p, n) {
      const a = rows(p, n, 2);
      return !!a && distinct(a) && rising(a, 1, 80) && a.every(([id, t]) => whole(id, d.blips.length) && lit(d, d.blips[id], t / 1000, 0.12) > 0);
    },
    solve: (d, n) => ({ a: d.blips.map((b, i) => [i, Math.round((behind(b.a, d.from, d.dir) / TAU) * d.lap * 1000) + 90]).sort((x, y) => x[1] - y[1]).slice(0, n) }),
  },
  radio: {
    deal(rng) {
      const to = [];
      for (let last = 0.5; to.length < 3; ) {
        const v = r3(rng.range(0.07, 0.93));
        if (Math.abs(v - last) >= 0.24) to.push((last = v));
      }
      return { to, tune: rng.shuffle([0, 1, 2, 3]) };
    },
    check: (d, p, n) => each(rows(p, n, 2), ([v], i) => Math.abs(v - d.to[i]) <= 0.05) && rising(p.a, 1, 300),
    solve: (d) => ({ a: d.to.map((v, i) => [v, 1200 + i * 1500]) }),
  },
  wires: {
    deal(rng) {
      const left = rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4);
      let right = rng.shuffle(left);
      if (right.join() === left.join()) right = [right[1], right[2], right[3], right[0]];
      return { left, right };
    },
    check: (d, p, n) => each(rows(p, n, 3), ([l, r]) => whole(l, 4) && whole(r, 4) && d.left[l] === d.right[r]) && distinct(p.a) && rising(p.a, 2, 60),
    solve: (d) => ({ a: d.left.map((s, l) => [l, d.right.indexOf(s), 600 + l * 800]) }),
  },
  weld: {
    deal(rng, n) {
      let y = rng.range(0.35, 0.65), way = rng.sign();
      const crack = times(n + 1, (i) => {
        if (i) (y += way * rng.range(0.09, 0.2)), (way = y > 0.7 ? -1 : y < 0.3 ? 1 : rng.chance(0.62) ? -way : way);
        return { x: r3(0.12 + (i / n) * 0.76), y: r3(Math.min(0.78, Math.max(0.22, y))) };
      });
      return { crack };
    },
    // Row i: where the torch was (0..100 of the stage) when section i closed.
    check: (d, p, n) => each(rows(p, n, 3), ([x, y, t], i) => t >= 0 && Math.hypot(x - (d.crack[i].x + d.crack[i + 1].x) * 50, y - (d.crack[i].y + d.crack[i + 1].y) * 50) <= 17) && new Set(p.a.map((r) => r[2])).size > n / 2,
    solve: (d, n) => ({ a: times(n, (i) => [Math.round((d.crack[i].x + d.crack[i + 1].x) * 50), Math.round((d.crack[i].y + d.crack[i + 1].y) * 50), 500 + i * 320]) }),
  },
  steam: {
    deal: (rng) => ({ wheels: times(3, (i) => ({ dir: i ? rng.sign() : 1, to: r3(rng.range(0.95, 1.45)), tol: 0.17, color: i })) }),
    // Turns in hundredths, in the direction of the arrow.
    check: (d, p, n) => each(rows(p, n, 2), ([v], i) => Math.abs(v / 100 - d.wheels[i].to) <= d.wheels[i].tol + 0.02) && rising(p.a, 1, 300),
    solve: (d) => ({ a: d.wheels.map((w, i) => [Math.round(w.to * 100), 1400 + i * 1500]) }),
  },
  filter: {
    deal: (rng) => ({ gunk: rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4).map((look) => ({ look, need: rng.int(26, 38), tilt: r3(rng.range(-0.4, 0.4)) })) }),
    check: (d, p, n) => each(rows(p, n, 3), ([id, pull]) => whole(id, 4) && pull >= d.gunk[id].need && pull <= d.gunk[id].need + 4) && distinct(p.a) && rising(p.a, 2, 80),
    solve: (d) => ({ a: d.gunk.map((g, i) => [i, g.need + 1, 700 + i * 700]) }),
  },
  crates: {
    deal: (rng) => ({ wide: 27, crates: times(4, (i) => ({ reach: r3(rng.range(27, 33)), speed: r3((i % 2 ? -1 : 1) * (1.75 + i * 0.22 + rng.range(-0.1, 0.1))), phase: r3(rng.range(0, TAU)), look: rng.int(0, 4) })) }),
    // Row: place of the crate in tenths of a unit from the middle, moment of the drop.
    check(d, p, n) {
      const a = rows(p, n, 2);
      return !!a && rising(a, 1, 250) && a.every(([x, t], i) => Math.abs(x / 10 - hook(d, i, t / 1000)) <= 2.5 && Math.abs(x - (i ? a[i - 1][0] : 0)) / 10 <= (i ? d.wide * 0.56 : 21));
    },
    solve(d, n) {
      const a = [];
      for (let t = 500, last = 0; a.length < n; t += 10) {
        const x = hook(d, a.length, t / 1000);
        if (Math.abs(x - last) < 1.2) a.push([Math.round(x * 10), t]), (last = x), (t += 900);
      }
      return { a };
    },
  },
  sort: {
    deal(rng, n) {
      const items = [];
      while (items.length < n) {
        const junk = items.length > 1 && items.at(-1).junk === items.at(-2).junk ? !items.at(-1).junk : rng.chance(0.5);
        items.push({ junk, look: rng.int(0, junk ? 3 : 5) });
      }
      return { items };
    },
    check: (d, p, n) => each(rows(p, n, 2), ([side], i) => side === (d.items[i].junk ? 1 : 0)) && rising(p.a, 1, 60),
    solve: (d) => ({ a: d.items.map((it, i) => [it.junk ? 1 : 0, 500 + i * 450]) }),
  },
  fill: {
    deal: (rng) => ({ cells: times(3, (i) => { const lo = r3(rng.range(0.46, 0.74)); return { lo, hi: r3(lo + 0.19 - i * 0.015), v: r3(0.56 + i * 0.09 + rng.range(0, 0.05)) }; }) }),
    check: (d, p, n) => each(rows(p, n, 2), ([v], i) => v / 1000 >= d.cells[i].lo - 0.002 && v / 1000 <= d.cells[i].hi + 0.002) && rising(p.a, 1, 300),
    solve: (d) => ({ a: d.cells.map((c, i) => [Math.round((c.lo + c.hi) * 500), 1300 + i * 1500]) }),
  },
  pulse: {
    deal(rng) {
      const [a, b] = rng.shuffle([0, 1, 2, 3, 4, 5]);
      return { beat: r3(rng.range(0.32, 0.36)), rounds: [HEARTS[a], HEARTS[b]] };
    },
    // Two rows with the moments of four taps. The tempo may differ, the rhythm has to be right.
    check(d, p) {
      const a = rows(p, 2, 4);
      return !!a && a.every((r, i) => tapped(d, i, r)) && a[1][0] > a[0][3];
    },
    solve(d) {
      let t = 1800;
      return { a: d.rounds.map((gaps) => { const r = [t, ...gaps.map((g) => (t += Math.round(g * d.beat * 1000)))]; t += 2400; return r; }) };
    },
  },
  scan: {
    deal: (rng) => ({ facts: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 7), gap: 0.9 }),
    check: (d, p, n) => each(rows(p, n, 2), ([fact], i) => fact === d.facts[i]) && rising(p.a, 1, 800) && p.a[0][1] >= 800,
    solve: (d) => ({ a: d.facts.map((f, i) => [f, 900 + i * 900]) }),
  },
  noodles: {
    deal: (rng) => ({ ticket: rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 5), shelf: rng.shuffle([0, 1, 2, 3, 4, 5]) }),
    // Five ingredients in the order of the ticket, then 9 = the flip.
    check: (d, p, n) => each(rows(p, n, 2), ([v], i) => v === (i < 5 ? d.ticket[i] : 9)) && rising(p.a, 1, 60),
    solve: (d) => ({ a: [...d.ticket, 9].map((v, i) => [v, 600 + i * 700]) }),
  },
  kelp: {
    deal(rng) {
      const slots = rng.shuffle([0, 1, 2, 3, 4]);
      return { pots: times(5, (i) => ({ x: r3([0.17, 0.5, 0.83, 0.33, 0.67][i] + rng.range(-0.02, 0.02)), row: i < 3 ? 0 : 1, need: r3(rng.range(0.42, 0.62)), look: slots[i] })) };
    },
    // Row: pot, side place of the water (0..100) when it was full, time.
    check: (d, p, n) => each(rows(p, n, 3), ([id, x]) => whole(id, 5) && Math.abs(x - d.pots[id].x * 100) <= 13) && distinct(p.a) && rising(p.a, 2, 60),
    solve: (d) => ({ a: d.pots.map((q, i) => [i, Math.round(q.x * 100), 900 + i * 900]) }),
  },
  crabs: {
    deal(rng) {
      const rowsOf = [...rng.shuffle([0, 1, 2, 3]), ...rng.shuffle([0, 1, 2, 3]), ...rng.shuffle([0, 1, 2, 3]), ...rng.shuffle([0, 1])];
      return { cycle: CRABS * 0.46, crabs: times(CRABS, (i) => ({ side: rng.int(0, 1), y: r3(0.17 + rowsOf[i] * 0.22), v: r3(rng.range(0.3, 0.42)), at: r3(i < 4 ? -1.9 + i * 0.5 : (i - 3.4) * 0.46), look: rng.int(0, 5) })) };
    },
    check(d, p, n) {
      const a = rows(p, n, 2);
      return !!a && distinct(a) && rising(a, 1) && a.every(([id, t]) => whole(id, 4000) && Math.abs(crabX(crab(d, id), t / 1000) - 0.5) < 0.64);
    },
    solve(d, n) {
      const a = [];
      for (let id = 1, t = 400; a.length < n && id < 60; id++) {
        const c = crab(d, id);
        while (crabX(c, t / 1000) === undefined || (c.side ? crabX(c, t / 1000) > 0.9 : crabX(c, t / 1000) < 0.1)) t += 60;
        if (Math.abs(crabX(c, t / 1000) - 0.5) < 0.45) a.push([id, t]), (t += 260);
      }
      return { a };
    },
  },
  scrub: {
    // Fourteen blobs of algae on a round window. Cells of a 10 x 10 grid that lie under a blob have to be wiped.
    deal: (rng) => ({ blobs: times(15, (i) => { const a = i < 8 ? (i / 8) * TAU + rng.range(-0.2, 0.2) : rng.range(0, TAU), r = i < 8 ? rng.range(0.55, 0.72) : i < 13 ? rng.range(0.12, 0.42) : rng.range(0.3, 0.7); return { x: r3(Math.cos(a) * r), y: r3(Math.sin(a) * r), r: r3(rng.range(0.24, 0.34)), look: rng.int(0, 2) }; }) }),
    check(d, p) {
      if (typeof p?.m !== 'string' || !/^[0-9a-f]{25}$/.test(p.m)) return false;
      const green = algae(d), wiped = unmask(p.m);
      let hit = 0;
      for (let i = 0; i < GRID * GRID; i++) if (wiped[i]) { if (!green[i]) return false; hit++; }
      return hit >= green.filter(Boolean).length * 0.92;
    },
    solve: (d) => ({ m: mask(algae(d)) }),
  },
  dish: {
    deal: (rng) => ({ fx: r3(rng.range(0.75, 0.95) * rng.sign()), fy: r3(rng.range(0.95, 1.2) * rng.sign()), px: r3(rng.range(0, TAU)), py: r3(rng.range(0, TAU)) }),
    // Twelve looks through the ring, a third of a second each: time, side, height in units from the middle.
    check: (d, p) => each(rows(p, 12, 3), ([t, x, y]) => { const s = satellite(d, t / 1000); return Math.hypot(s.x - x, s.y - y) <= 17; }) && rising(p.a, 0, 290),
    solve: (d) => ({ a: times(12, (i) => { const t = 700 + i * 340, s = satellite(d, t / 1000); return [t, Math.round(s.x), Math.round(s.y)]; }) }),
  },
};

/** How bright a blip is right after the line has crossed it: 1..0. early = seconds before the crossing that still count. */
export function lit(d, b, t, early = 0) {
  const since = (behind(sweep(d, t + early), b.a, d.dir) / TAU) * d.lap;
  return since < 0.85 + early && t + early >= (behind(b.a, d.from, d.dir) / TAU) * d.lap ? 1 - since / (0.85 + early) + 0.001 : 0;
}
/** Do four taps have the rhythm of this round? @param {number[]} taps ms */
export function tapped(d, round, taps) {
  const want = d.rounds[round], got = want.map((_, i) => taps[i + 1] - taps[i]), scale = got.reduce((s, v) => s + v, 0) / want.reduce((s, v) => s + v, 0) / (d.beat * 1000);
  return got.every((v) => v > 60) && scale > 0.5 && scale < 2 && got.every((v, i) => Math.abs(v / scale / (d.beat * 1000) - want[i]) <= 0.5);
}
/** Cells of the porthole that are green. */
export function algae(d) {
  return times(GRID * GRID, (i) => {
    const x = ((i % GRID) + 0.5) / (GRID / 2) - 1, y = (Math.floor(i / GRID) + 0.5) / (GRID / 2) - 1;
    return Math.hypot(x, y) < 0.88 && d.blobs.some((b) => Math.hypot(b.x - x, b.y - y) < b.r * 0.92);
  });
}
/** 100 yes or no as 25 characters. */
export const mask = (list) => times(25, (i) => (list.slice(i * 4, i * 4 + 4).reduce((s, v) => s * 2 + (v ? 1 : 0), 0)).toString(16)).join('');
export const unmask = (text) => [...text].flatMap((c) => { const v = parseInt(c, 16); return [v & 8, v & 4, v & 2, v & 1].map(Boolean); });

// ---- the three doors ---------------------------------------------------------------------------------------------------

/** What the panel needs to draw this job. Always the same for one kind and seed. @returns {any} */
export function deal(kind, seed) {
  const steps = JOBS[kind]?.steps ?? 1;
  return { kind, seed, steps, ...KINDS[kind]?.deal(createRng((seed >>> 0) * 31 + kind.length * 977 + kind.charCodeAt(1)), steps) };
}
/** Is this answer complete and right? The conductor checks the time (JOBS[kind].min) and the place on its own. @param {any} proof small JSON from the panel @returns {boolean} */
export function check(kind, seed, proof) {
  if (!Object.hasOwn(KINDS, kind) || !proof || typeof proof !== 'object') return false;
  const d = deal(kind, seed);
  return KINDS[kind].check(d, proof, d.steps) === true;
}
/** A perfect answer. @returns {any} */
export function solve(kind, seed) {
  const d = deal(kind, seed);
  return KINDS[kind]?.solve(d, d.steps) ?? null;
}
/** Kinds with a real game. */
export const REAL = Object.keys(KINDS);
