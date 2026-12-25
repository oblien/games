// Hat Heist: carry stolen hats to your stand, rob the stand of the team in the lead. Decrees, pies, crates, last call, overtime.
// Option score "defeats": the plain team battle, one point per defeat, the stands stay closed.
import { CFG } from '../config.js';
import { HATS, hatValue } from '../data/hats.js';
import { HEIST } from '../data/modes.js';
import { charge, emit } from '../sim/combat.js';
import { loot, teamOfHat } from '../sim/hats.js';
import { spawn, spawnPoint } from '../sim/world.js';
import { autoLevel, castBots } from '../bots/cast.js';
import { decreeStatus, dropCrown, endDecree, GOLD, goldOnFloor, planDecrees, resumeDecrees, stepDecrees } from './decrees.js';
import { loadPickups, placePickups, savePickups, stepPickups } from './pickups.js';

/** Points of both sides. */
const scoreOf = (w) => (w.m.by === 'defeats' ? w.m.pts : w.stands.map((s) => hatValue(s.hats)));
const sizeOf = (w, team) => w.archers.filter((a) => !a.free && a.team === team).length;

export default {
  id: 'heist',
  rules: { teams: true, save: true },
  start(w, opts = {}) {
    const size = Math.max(1, Math.min(4, Math.max(sizeOf(w, 0), sizeOf(w, 1)))), by = opts.score === 'defeats' ? 'defeats' : 'hats';
    w.stands = by === 'hats' ? w.map.stands.map((s, team) => ({ team, x: s.x, z: s.z, hats: [], open: false })) : [];
    w.m = {
      target: opts.target ?? (by === 'hats' ? HEIST.target[size] : HEIST.defeats), ends: Math.round(w.time + HEIST.time * 1000), last: false, over: false, by, pts: [0, 0], bank: {},
      d: planDecrees(w, opts.decrees === false ? [] : HEIST.decrees), auto: !(opts.level > 0), levelAt: Math.round(w.time + 45000),
    };
    placePickups(w);
    castBots(w);
    for (const a of w.archers) if (!a.free) spawn(w, a, spawnPoint(w, a), { safe: 2 });
  },
  step(w, dt) {
    const m = w.m, before = scoreOf(w);
    if (!m.last && w.time >= m.ends - (HEIST.time - HEIST.lastCall) * 1000) {
      m.last = true;
      emit(w, 'lastcall', {});
    }
    stepDecrees(w, m.d, Math.abs(before[0] - before[1]), HEIST.crownGap);
    stepPickups(w);
    w.cheer = [0, 1].map((t) => (before[1 - t] - before[t] >= CFG.ULT.CHEER_GAP ? CFG.ULT.CHEER : 1));
    if (m.by === 'hats') stepStands(w, before);
    if (w.time >= m.levelAt) {
      m.levelAt += 45000;
      castBots(w);
      if (m.auto) autoLevel(w, before);
    }
    const now = scoreOf(w), top = now[0] === now[1] ? -1 : now[0] > now[1] ? 0 : 1;
    if (w.result) return;
    if (top >= 0 && now[top] >= m.target) finish(w, top, 'target');
    else if (w.time < m.ends) return;
    else if (top >= 0) finish(w, top, 'time');
    else if (!m.over) overtime(w);
    else finish(w, -1, 'draw');
  },
  onDefeat(w, a, by) {
    // The smaller side of an uneven match comes back faster.
    if (Number.isFinite(a.respawnAt)) a.respawnAt -= 1000 * Math.max(0, sizeOf(w, 1 - a.team) - sizeOf(w, a.team));
    if (w.m.by !== 'defeats') return;
    const team = by ? by.team : 1 - a.team;
    w.m.pts[team]++;
    emit(w, 'score', { t: team, n: w.m.pts[team], why: 'defeat' });
    if (w.m.over && !w.result) finish(w, team, 'overtime');
  },
  status: (w) => ({ target: w.m.target, ends: w.m.ends, last: w.m.last ? 1 : 0, score: scoreOf(w), by: w.m.by, over: w.m.over ? 1 : 0, ...decreeStatus(w.m.d) }),
  goals,
  save: (w) => ({ ...w.m, pick: savePickups(w), gold: goldOnFloor(w) }),
  load(w, { pick, gold, ...m }) {
    w.m = m;
    loadPickups(w, pick);
    resumeDecrees(w, m.d, gold);
    if (m.by === 'defeats') w.stands = [];
    else openStands(w, scoreOf(w));
  },
};

/** The stand of the side in the lead is open for robbers, at the last call both are. In overtime only banking counts. */
function openStands(w, count) {
  w.stands.forEach((s, t) => (s.open = !w.m.over && (w.m.last || count[t] > count[1 - t])));
}
function stepStands(w, count) {
  const m = w.m, S = CFG.STAND;
  openStands(w, count);
  for (const a of w.archers) {
    if (a.free) continue;
    const at = (m.bank[a.slot] ??= { t: 0, row: 0, side: -1 });
    const side = a.alive && !a.out ? w.stands.findIndex((s) => (a.x - s.x) ** 2 + (a.z - s.z) ** 2 < S.RADIUS ** 2) : -1;
    if (side !== at.side) Object.assign(at, { side, row: 0, t: Math.round(w.time + (side === a.team ? S.FIRST : S.ROB_EVERY) * 1000) });
    if (side < 0 || w.time < at.t || w.time - a.hitAt < S.HIT_PAUSE * 1000) continue;
    const stand = w.stands[side];
    if (side === a.team) {
      const i = a.hats.findLastIndex((h) => h.o !== a.slot && teamOfHat(w, h) !== a.team);
      if (i < 0) continue;
      const [hat] = a.hats.splice(i, 1);
      stand.hats.push(hat);
      a.c.banked += HATS[hat.k]?.value ?? 1;
      a.busy = w.time + 500;
      charge(w, a, CFG.ULT.BANK);
      at.t = Math.round(w.time + S.EVERY * 1000 * (m.last ? HEIST.bankFast : 1));
      emit(w, 'bank', { i: a.slot, t: side, k: hat.k, o: hat.o, n: hatValue(stand.hats), row: ++at.row });
      if (m.over && !w.result) finish(w, a.team, 'overtime');
    } else if (stand.open && stand.hats.length && at.row < S.ROB_MAX && a.hats.length < w.rules.maxHats) {
      const hat = stand.hats.pop(), was = hat.o;
      hat.o = 15; // hot goods: nobody's hat any more, so it is worth a point to whoever brings it home. One visit is a swing of up to 8
      a.hats.push(hat);
      a.c.robbed++;
      a.c.tallest = Math.max(a.c.tallest, a.hats.length);
      a.busy = w.time + 1000;
      at.t = Math.round(w.time + S.ROB_EVERY * 1000);
      emit(w, 'rob', { i: a.slot, t: side, k: hat.k, o: was, n: hatValue(stand.hats), row: ++at.row });
    }
  }
}
/** A tie at the bell: the next hat home wins, and the king throws in his crown. */
function overtime(w) {
  const m = w.m;
  m.over = true;
  m.last = true;
  m.ends = Math.round(w.time + HEIST.overtime * 1000);
  emit(w, 'bell', {});
  emit(w, 'phase', { p: 'overtime', title: 'Overtime', sub: m.by === 'hats' ? 'Next hat home wins' : 'Next defeat wins' });
  endDecree(w, m.d);
  m.d.at = [];
  const golden = w.loose.some((h) => h.k === GOLD) || w.archers.some((a) => a.hats.some((h) => h.k === GOLD));
  if (m.by === 'hats' && !golden && !m.d.crown) dropCrown(w, m.d, 3);
}
function finish(w, team, why) {
  if (w.result) return;
  if (why !== 'target') emit(w, 'bell', {});
  emit(w, 'over', { win: team, why });
  w.result = { win: team, why, score: scoreOf(w) };
}

/** What is worth doing, for the bots. Weights are honest, every bot bends them with its own character. */
function goals(w, a) {
  const m = w.m, list = [], left = (m.ends - w.time) / 1000, hurry = m.over || left < 32;
  for (const h of w.loose) {
    const d = Math.hypot(h.x - a.x, h.z - a.z), mine = h.o === a.slot || teamOfHat(w, h) === a.team, value = HATS[h.k]?.value ?? 1;
    if (a.hats.length >= w.rules.maxHats && !mine) continue;
    if (m.by === 'defeats') d < 9 && mine && h.o !== a.slot && list.push({ k: 'grab', x: h.x, y: h.y, z: h.z, id: h.id, w: a.hp < 80 ? 0.5 : 0.1 });
    else if (d < 26 || value > 1) list.push({ k: 'grab', x: h.x, y: h.y, z: h.z, id: h.id, own: mine ? 1 : 0, w: value > 1 ? 1 : mine ? 0.4 + (a.hp < 70 ? 0.15 : 0) : 0.8 });
  }
  if (m.by === 'defeats') return list;
  const n = loot(w, a), home = w.stands[a.team], theirs = w.stands[1 - a.team], score = scoreOf(w);
  if (n) list.push({ k: 'bank', x: home.x, z: home.z, n, w: hurry ? 1 : Math.min(1, 0.22 + 0.2 * n + (score[a.team] + n >= m.target ? 0.4 : 0)) });
  if (theirs.open && theirs.hats.length && a.hats.length < 8) list.push({ k: 'rob', x: theirs.x, z: theirs.z, n: theirs.hats.length, w: score[a.team] < score[1 - a.team] ? 0.6 : 0.35 });
  if (home.open && home.hats.length) {
    const thief = w.archers.find((e) => e.alive && !e.out && e.team !== a.team && Math.hypot(e.x - home.x, e.z - home.z) < 7);
    list.push({ k: 'guard', x: home.x, z: home.z, slot: thief?.slot ?? -1, w: thief ? 0.75 : 0.22 });
  }
  if (m.d.crown) list.push({ k: 'go', x: m.d.crown.x, y: m.d.crown.y, z: m.d.crown.z, w: 0.5 });
  return list;
}
