// operatives.js: the emulated players. A fixed roster of AI operatives, the same for everybody and on every visit,
// each with a name, a rating, a record, a favourite weapon and hours they keep; and the matchmaker that fills a
// queue from those who are about. Pure: the time and the dice come in (tools/rank_test.mjs checks it).
//
// They are bots and the game says so wherever they stand: nothing here is ever shown as a person.
//
//   ROSTER                                  ROSTER_SIZE operatives { id, name, rp0, from, hours, gun, kd, games, winRate }
//   ratingOf(op, at, drift) -> rp           their rating now: rp0, a slow wander by day, and what matches with the
//                                           player did to it (profile.drift)
//   doing(op, at) -> 'off' | 'match' | 'ranked' | 'casual' | 'idle'    what they are at, in five-minute slots
//   census(at) -> { about, match, ranked, casual }                     how many, for the Play screen
//   ladder(at, profile) -> { rows: [{ op | null, rp, place }], mine, total }   everybody by rating; op null is the player
//   planSearch({ queue, rp, need, at, drift, rng }) -> { joins: [{ t, op, rp }], wait }   one search, decided at its
//                                           start: who joins and when (seconds), and when the match is full
//   estimateWait({ queue, rp, need, at, drift }) -> seconds            the middle of many such searches
//   makeTeams(me, found) -> { mates, foes }                            two even sides by rating
//   settle(drift, players, won) -> drift                               the operatives' own ratings after a match

import { nm_make } from '../sim/names.js';
import { mx_rng } from '../sim/mathx.js';

export const ROSTER_SIZE = 320;
const SLOT_MS = 5 * 60 * 1000;
const DAY_MS = 24 * 3600 * 1000;
const GUNS = ['M4A1', 'AK', 'MP5', 'DMR', 'Shotgun', 'Sniper'];
const LONGEST = 32;                 // s: past this the queue takes whoever is nearest in rating

function hash(a, b) {
  let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b ^ 0x2545F491, 0xC2B2AE35);
  h = Math.imul(h ^ (h >>> 15), 0x2C1B3C6D);
  h = Math.imul(h ^ (h >>> 12), 0x297A2D39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

function build() {
  const rng = mx_rng(20261212);
  const names = [];
  const seen = new Set();
  for (let guard = 0; names.length < ROSTER_SIZE && guard < 200; guard++) {
    for (const n of nm_make(16, rng)) {
      const k = n.toLowerCase();
      if (!seen.has(k) && names.length < ROSTER_SIZE) { seen.add(k); names.push(n); }
    }
  }
  return names.map((name, id) => {
    // a bell about low Gold, with a thin top: three dice for the middle, one in fourteen much better
    const bell = (rng() + rng() + rng()) / 3;
    const rp0 = Math.round(Math.max(15, (bell - 0.5) * 2100 + 860) + (rng() < 0.07 ? 350 + rng() * 550 : 0));
    const games = 30 + Math.floor(rng() * rng() * 900);
    return {
      id, name, rp0, from: Math.floor(rng() * 24), hours: 7 + Math.floor(rng() * 9), gun: GUNS[Math.floor(rng() * GUNS.length)],
      kd: Math.round((0.62 + rp0 / 1500 + (rng() - 0.5) * 0.35) * 100) / 100, games, winRate: Math.round(44 + rp0 / 170 + (rng() - 0.5) * 8),
    };
  });
}
export const ROSTER = build();

export function ratingOf(op, at, drift) {
  const day = at / DAY_MS;
  const wander = 34 * Math.sin(day * 0.9 + op.id) + 22 * Math.sin(day * 2.3 + op.id * 1.7);
  return Math.max(0, Math.round(op.rp0 + wander + ((drift && drift[op.id]) || 0)));
}

export function doing(op, at) {
  const hour = (at % DAY_MS) / 3600000;
  if ((hour - op.from + 24) % 24 >= op.hours) return 'off';
  const h = hash(op.id, Math.floor(at / SLOT_MS));
  return h < 0.40 ? 'match' : h < 0.66 ? 'ranked' : h < 0.92 ? 'casual' : 'idle';
}

export function census(at) {
  const c = { about: 0, match: 0, ranked: 0, casual: 0 };
  for (const op of ROSTER) {
    const d = doing(op, at);
    if (d === 'off') continue;
    c.about++;
    if (c[d] !== undefined) c[d]++;
  }
  return c;
}

export function ladder(at, profile) {
  const rows = ROSTER.map((op) => ({ op, rp: ratingOf(op, at, profile && profile.drift), place: 0 }));
  if (profile) rows.push({ op: null, rp: profile.rp, place: 0 });
  rows.sort((a, b) => b.rp - a.rp || (a.op ? 1 : -1));
  let mine = null;
  rows.forEach((r, i) => { r.place = i + 1; if (!r.op) mine = r; });
  return { rows, mine, total: rows.length };
}

// Those in this queue come in one by one; Ranked takes only a near rating, and widens its reach every second.
const MEAN = { ranked: 24, casual: 46 };
const reach = (queue, t) => (queue === 'casual' ? 1e9 : 130 + t * 26);
export function planSearch(o) {
  const at = o.at;
  const pool = [];
  for (const op of ROSTER) {
    const d = doing(op, at);
    if (d === 'off' || d === 'idle') continue;
    const rp = ratingOf(op, at, o.drift);
    // the ones in a match come free later, then queue again
    const come = -Math.log(1 - o.rng() * 0.9999) * MEAN[o.queue] + (d === o.queue ? 0 : 14 + o.rng() * 60);
    const gap = Math.abs(rp - o.rp);
    const near = o.queue === 'casual' ? 0 : Math.max(0, (gap - 130) / 26);
    pool.push({ op, rp, t: Math.max(0.7 + o.rng() * 0.5, come, near), gap });
  }
  pool.sort((a, b) => a.t - b.t);
  let joins = pool.slice(0, o.need);
  if (joins.length < o.need || joins[joins.length - 1].t > LONGEST) {
    joins = joins.filter((j) => j.t <= LONGEST);
    const have = new Set(joins.map((j) => j.op.id));
    const rest = ROSTER.filter((op) => !have.has(op.id)).map((op) => { const rp = ratingOf(op, at, o.drift); return { op, rp, gap: Math.abs(rp - o.rp), t: 0 }; })
      .sort((a, b) => a.gap - b.gap);
    while (joins.length < o.need) { const j = rest.shift(); j.t = LONGEST + (joins.length / o.need) * 2; joins.push(j); }
  }
  // nobody lands in the same instant: each join is seen
  for (let i = 1; i < joins.length; i++) if (joins[i].t < joins[i - 1].t + 0.22) joins[i].t = joins[i - 1].t + 0.22;
  return { joins, wait: joins.length ? joins[joins.length - 1].t + 0.6 : 0 };
}

export function estimateWait(o) {
  const rng = mx_rng((Math.floor(o.at / SLOT_MS) ^ (o.rp | 0)) >>> 0);
  const w = [];
  for (let i = 0; i < 21; i++) w.push(planSearch(Object.assign({}, o, { rng })).wait);
  w.sort((a, b) => a - b);
  return w[10];
}

// Strongest first, each to the side that is behind: the player's side starts with the player.
// squad: the people who came with the player ({ op, rp, rank }): always on the player's side.
export function makeTeams(me, found, squad) {
  const sq = squad || [];
  const size = Math.ceil((found.length + 1 + sq.length) / 2);
  const mates = sq.slice();
  const foes = [];
  let a = me + sq.reduce((n, f) => n + f.rp, 0);
  let b = 0;
  for (const f of found.slice().sort((x, y) => y.rp - x.rp)) {
    const full = mates.length + 1 >= size;
    if (!full && (a <= b || foes.length >= size)) { mates.push(f); a += f.rp; } else { foes.push(f); b += f.rp; }
  }
  return { mates, foes };
}

export function settle(drift, winners, losers) {
  const out = Object.assign({}, drift);
  const add = (list, v) => { for (const f of list) if (f.op.id !== undefined) out[f.op.id] = Math.max(-300, Math.min(300, (out[f.op.id] || 0) + v)); };
  add(winners, 9);
  add(losers, -8);
  // the oldest go first when there are many
  const keys = Object.keys(out);
  for (const k of keys) if (out[k] === 0) delete out[k];
  for (const k of Object.keys(out).slice(0, Math.max(0, Object.keys(out).length - 160))) delete out[k];
  return out;
}
