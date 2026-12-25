// The running match as one JSON: for the checkpoint, for a new host and for a host who reloads the page. OWNER: core.
// Shape and budget: Checkpoint in protocol.js. The lawn is written last and gets all the characters the rest leaves.
import { SLOTS, TURF } from '../tune.js';
import { VERSION } from '../protocol.js';
import { encodeLawn, decodeLawn, paintHomes, NEVER } from '../sim/lawn.js';
import { setProp } from '../sim/arenas.js';
import { createWorld, tower } from '../sim/world.js';
import { RULES } from '../sim/rules/index.js';

const utf8 = new TextEncoder();
export const bytes = (value) => utf8.encode(typeof value === 'string' ? value : JSON.stringify(value)).length;
const r1 = (v) => Math.round((v || 0) * 10) / 10, r2 = (v) => Math.round((v || 0) * 100) / 100;

const STATS = ['cut', 'stolen', 'lost', 'worst', 'rams', 'hit', 'bites', 'passed', 'frenzy', 'frenzies', 'gold', 'loops', 'best', 'late', 'air', 'fence', 'sheep', 'ducks', 'rope', 'bought'];
const TIMERS = ['cool', 'safe', 'zoom', 'frenzy', 'turbo', 'mega', 'magnet'];
const saveMower = (m) => [
  r1(m.x), r1(m.z), r2(m.yaw), Math.round(m.coins), m.taken, m.level.join(''), m.tower || m.pack.map((v) => v.toString(16)).join(''), r2(m.clip), Math.round(m.goldClip), m.item, r2(m.combo), m.charges, m.double,
  m.revenge, Math.round(m.since), m.cards, m.offer ?? 0, TIMERS.map((k) => r1(m[k])), STATS.map((k) => (k === 'best' || k === 'late' ? Math.round((m.stat[k] || 0) * 1000) / 1000 : Math.round(m.stat[k] || 0))), m.stat.by,
];
function loadMower(m, row) {
  const [x, z, yaw, coins, taken, level, pack, clip, goldClip, item, combo, charges, double, revenge, since, cards, offer, timers, stats, by] = row;
  Object.assign(m, { x, z, yaw, coins, taken, clip, goldClip, item, combo, charges, double, revenge, since, level: [...String(level).padStart(5, '0')].map(Number), pack: [...String(pack)].map((c) => parseInt(c, 16)), last: { x, z, yaw }, trail: [] });
  if (Array.isArray(cards)) m.cards = cards;
  if (Array.isArray(offer)) (m.offer = offer), (m.offerT = 8);
  TIMERS.forEach((k, i) => (m[k] = Number(timers?.[i]) || 0));
  STATS.forEach((k, i) => (m.stat[k] = Number(stats?.[i]) || 0));
  if (by?.length === SLOTS) m.stat.by = by;
  tower(m);
}
const hooksOf = (w) => [w.rules, ...(w.rules.systems ?? [])];

/** @param {object} s HostState  @param {number} limit bytes for everything */
export function saveMatch(s, limit) {
  const { gone, ...L } = s.lobby, w = s.world;
  void gone;
  const out = { v: VERSION, lobby: L, looks: s.looks, n: s.worlds, skill: s.skill, next: s.next, slots: s.slots.map((q) => q && [q.seat ?? 0, q.color, q.team, q.look, q.bot, q.revenge, q.on ?? 0, q.lawn, q.owner ?? 0]) };
  if (w.mode === 'lobby' || L.phase === 'countdown') return out;
  const garden = w.mode === 'garden', over = L.phase === 'results';
  out.world = { mode: w.mode, arena: w.arena.id, size: w.arena.size, t: r2(w.t), len: w.len, seed: w.seed, few: w.few, rush: w.rush, crown: w.crown ?? -1, carry: w.carry, homes: w.homes.map((h) => [h.x, h.z, r2(h.yaw), h.value, h.slot]), props: w.arena.props.map((p) => (p.solid ? 1 : 0)).join(''), rng: w.rng.state };
  out.mowers = w.mowers.map((m) => m && (over ? [r1(m.x), r1(m.z), r2(m.yaw)] : saveMower(m)));
  out.mode = Object.fromEntries(hooksOf(w).filter((h) => h.save).map((h) => [h.id, h.save(w) ?? null]));
  out.lawn = encodeLawn(w.lawn, { bits: garden ? 1 : 4, limit: Math.max(600, limit - bytes(out) - 12) });
  return out;
}

/** Rebuild the world of a saved match. t0 and the pause are set by the caller. @returns {import('../sim/world.js').World|null} null when it does not fit together */
export function loadMatch(saved, { id, slots, opts, t0 }) {
  const d = saved.world;
  if (!d || !RULES[d.mode] || !Array.isArray(saved.mowers) || !slots.some(Boolean)) return null;
  const w = createWorld({ id, mode: d.mode, rules: RULES[d.mode], arena: d.arena, size: d.size, seed: d.seed, slots, opts, len: d.len, t: d.t, carry: d.carry });
  w.t0 = t0(d.t);
  w.len = d.len; // a mode may have changed it in setup
  Object.assign(w, { few: d.few, rush: d.rush, crown: d.crown, movers: [], loose: [], out: [] });
  w.rng.state = d.rng;
  // Everything a mode painted in setup() is older than the saved lawn.
  w.lawn.home.fill(0);
  w.homes = d.homes.map(([x, z, yaw, value, slot]) => ({ x, z, yaw, value, slot }));
  if (d.mode !== 'garden') paintHomes(w.lawn, w.homes, TURF.home);
  if (!decodeLawn(w.lawn, saved.lawn, { bits: d.mode === 'garden' ? 1 : 4, time: NEVER })) return null;
  for (let i = 0; i < w.lawn.N; i++) if (w.lawn.home[i] && w.lawn.own[i] !== w.lawn.home[i]) w.lawn.set(i, w.lawn.home[i], NEVER);
  w.lawn.at.fill(NEVER);
  [...(d.props ?? '')].forEach((c, i) => setProp(w.arena, i, c === '1'));
  w.mowers.forEach((m, i) => {
    const row = saved.mowers[i];
    if (!m || !row) return;
    if (row.length > 3) loadMower(m, row);
    else Object.assign(m, { x: row[0], z: row[1], yaw: row[2] });
    const home = w.homes.find((h) => h.slot === m.slot);
    if (home) m.home = home;
  });
  for (const h of hooksOf(w)) if (h.load && saved.mode?.[h.id] != null) h.load(w, saved.mode[h.id]);
  w.lawn.take();
  w.out = [];
  w.n = 100; // far ahead of every page, so all of them ask for the lawn at once
  return w;
}
