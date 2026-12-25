// S.life as a small row for the checkpoint (at most 2.5 KB) and back. Times move by the pause, so nobody loses seconds.
import { STATS } from '../data/awards.js';
import { isShopper } from '../data/people.js';
import { nextId } from '../sim/state.js';
import { freshLife } from './kit.js';
import { blank, freshTally } from './score.js';
import { adoptShopper } from './shoppers.js';

const r1 = (v) => Math.round(v * 10) / 10;
const digits = (list) => (list ?? []).map((t) => t.toString(16)).join('');
const products = (text) => [...(text ?? '')].map((c) => parseInt(c, 16) || 0);
/** Numbers of a clerk without the zeros at the end */
const pack = (s) => {
  const row = STATS.map((k) => r1(s?.[k] ?? 0));
  while (row.length && !row[row.length - 1]) row.pop();
  return row;
};
const unpack = (row) => {
  const s = blank();
  (row ?? []).forEach((v, i) => (s[STATS[i]] = v));
  return s;
};
const pairs = (o, fn) => Object.fromEntries(Object.entries(o ?? {}).map(([k, v]) => [k, fn(v)]));

export function saveLife(S) {
  const L = S.life;
  if (!L?.v) return null;
  const { stats, week, tally, blames, jobs, say, bots, people, q, ...rest } = L, week_ = L.flow.single || !L.flow.on ? {} : pairs(week, pack);
  void bots, jobs, q, people;
  const T = tally && Object.fromEntries(Object.entries(tally).filter(([k, v]) => k !== 'spills' && k !== 'catchAt' && (typeof v !== 'number' || v) && (typeof v !== 'object' || Object.keys(v ?? {}).length)));
  return {
    ...rest, t: S.t, later: rest.later.slice(0, 8), stats: pairs(stats, pack), week: week_, tally: T, blames: blames.slice(-8).map((b) => [b.what, b.n, b.blamed, b.by]), said: say.at,
    npcs: S.npcs.slice(0, 24).map((n) => {
      const b = n.b ?? {};
      return [n.id, n.kind, r1(n.x), r1(n.z), b.mode ?? '', Math.round(b.pat ?? 0), Math.round(b.max ?? 0), digits(b.list), digits(b.got), b.team ?? 0, b.role ?? 0];
    }),
  };
}

/** @returns the life row as it was, or a fresh one. S.npcs may already hold people from the last frame: they get their minds back. */
export function loadLife(S, saved, now) {
  const L = freshLife();
  if (!saved || saved.v !== 1) return L;
  try {
    // net.js lets the clock stand still while nobody is host, and core says so. Without that, times move by the pause.
    const shift = S.core?.shifted ? 0 : Math.max(0, now - (saved.t ?? now)), at = (v) => (v > 0 ? v + shift : v);
    const { stats, week, tally, blames, npcs, said, t, ...rest } = saved;
    void t;
    Object.assign(L, structuredCopy(rest));
    L.stats = pairs(stats, unpack);
    L.week = pairs(week, unpack);
    if (tally) L.tally = { ...freshTally(), ...tally };
    L.blames = (blames ?? []).map(([what, n, blamed, by]) => ({ what, n, blamed, by }));
    L.say.at = at(said ?? 0);
    L.later = L.later.map(([time, name, d]) => [at(time), name, d]);
    for (const v of L.vans) v.until = at(v.until);
    if (L.truck) L.truck.until = at(L.truck.until);
    if (L.leak) L.leak.next = at(L.leak.next);
    for (const f of L.fights) for (const k of ['until', 'from', 'hit']) f[k] = at(f[k]);
    if (L.boss) for (const k of ['at', 'until', 'next', 'rest']) if (L.boss[k]) L.boss[k] = at(L.boss[k]);
    if (L.dir) for (const k of ['spill', 'shelf', 'dark', 'sale', 'rush', 'breeze']) L.dir[k] = at(L.dir[k]);
    if (typeof L.dir?.hands === 'number') L.dir.hands = at(L.dir.hands);
    const minds = new Map((npcs ?? []).map((row) => [row[0], row]));
    // No frame from before (the host reloaded the page): people come from the checkpoint itself.
    if (!S.npcs.length) for (const [id, kind, x, z] of npcs ?? []) S.npcs.push({ id: S.npcs.some((n) => n.id === id) ? nextId(S, 'npc') : id, kind, x, y: 0, z, yaw: 0, vx: 0, vz: 0, st: 0, stT: 0, mood: 5, want: 0, ask: false, bag: 0, by: -1 });
    for (const n of S.npcs) {
      const row = minds.get(n.id);
      if (row && row[1] === n.kind) remember(S, n, row, L);
      else if (isShopper(n.kind)) adoptShopper(S, n);
      else n.b = { mode: n.kind === 5 ? 'run' : n.kind === 6 || n.kind === 7 ? 'roam' : 'walk', nav: {}, team: S.layout.teams === 2 && n.x > S.layout.w / 2 ? 1 : 0, got: Array.from({ length: n.bag ?? 0 }, () => 0), rack: -1, t: 0, meals: 0, bored: S.t + shift + 20000, butt: 0, seen: [], alarm: S.t, wants: 2, passed: -1 };
    }
    return L;
  } catch (e) {
    void e;
    return freshLife();
  }
}
const structuredCopy = (v) => JSON.parse(JSON.stringify(v));
function remember(S, n, [, kind, , , mode, pat, max, list, got, team, role], L) {
  if (isShopper(kind)) adoptShopper(S, n);
  else n.b = { nav: {}, rack: -1, t: 0, meals: 0, bored: S.t + 25000, butt: 0, seen: [], alarm: S.t, wants: 2, passed: -1 };
  Object.assign(n.b, { mode: mode === 'rage' || mode === 'pay' || mode === 'queue' ? 'till' : mode, list: products(list), got: products(got), team });
  if (max) (n.b.pat = Math.max(4, pat)), (n.b.max = max);
  if (role) {
    n.b.role = role;
    if (role === 'fighter') n.b.side = L.fights.some((f) => f.a === n.id) ? -1 : 1;
    if (role === 'street') Object.assign(n.b, { stop: { x: n.x, z: n.z }, think: 1 });
  }
  if (S.tills.some((t) => t.npc === n.id)) n.b.mode = 'pay';
  else if (S.tills.some((t) => t.queue.includes(n.id))) n.b.mode = 'queue';
}
