// The match as JSON, twice:
//   checkpoint  public, everybody in the room can read it. Never says which piece of furniture is whom. For a host whose page was reloaded
//   handover    complete, travels privately to the new host after "Make host". He goes on in the same second
import { hash } from '../../../../shared/rng.js';
import { BLASTERS, CAPACITY } from './tables.js';
import { MOVER } from './space.js';
import { STATS, createCat, newStats, storyScore, sum } from './game.js';

const r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000, ms = Math.round;
/** Drops zeros at the end */
const short = (list) => {
  let n = list.length;
  while (n && !list[n - 1]) n--;
  return list.slice(0, n);
};
const statsOut = (s) => short(STATS.map((k) => ms(s[k] * 10) / 10)), statsIn = (list) => Object.fromEntries(STATS.map((k, i) => [k, Number(list?.[i]) || 0]));
const later = (o, now) => Object.fromEntries(Object.entries(o).filter(([, t]) => t > now).map(([k, t]) => [k, ms(t)]));
const story = (l) => l && [l.kind, l.color, r2(l.x), r2(l.y), r2(l.z), r2(l.yaw), ms(l.secs ?? 0), l.walked, l.looked, l.since ? ms(l.since) : 0, l.paws ?? 0];
const tale = (a) => (Array.isArray(a) ? { kind: a[0], color: a[1], x: a[2], y: a[3], z: a[4], yaw: a[5], secs: a[6], walked: a[7] ?? {}, looked: a[8] ?? {}, since: a[9], paws: a[10] } : null);
const flags = ['out', 'bot', 'driven', 'statue'], untils = ['soakedUntil', 'jamUntil', 'slowUntil', 'immuneUntil', 'boltUntil', 'reloadAt', 'unseen'], pasts = ['lastHit', 'lastWater', 'lastBack', 'outAt', 'away'];

function catOut(c, now, secret) {
  const b = c.body, hidden = c.mover >= 0, o = { s: c.seat, r: c.role, d: r3(c.dry), n: r2(c.nerve), g: r2(c.gain), l: [c.left.become, c.left.decoy, c.left.gadget, r2(c.left.energy), ms(c.left.energyAt)], w: c.warp[0], e: [c.blaster, c.gadget, c.perk], t: c.tank, x: statsOut(c.stats), y: ms(c.dryTime ?? 0), f: c.refills };
  const at = later(c.at, now), un = later(Object.fromEntries(untils.map((k) => [k, c[k]])), now);
  if (Object.keys(at).length) o.a = at;
  if (Object.keys(un).length) o.u = un;
  const on = flags.filter((k) => c[k]);
  if (on.length) o.q = on;
  o.p = Object.fromEntries(pasts.filter((k) => c[k] > 0).map((k) => [k, ms(c[k])]));
  if (Object.keys(c.mods).length) o.m = c.mods;
  // A disguised cat has no place in the public version: place and furniture together would give it away.
  if (hidden && !secret) o.h = 1;
  else o.b = [r3(b.x), r3(b.y), r3(b.z), r3(b.yaw), b.ground ? 1 : 0, r2(b.glide), r2(c.lookYaw), r2(c.lookPitch)];
  if (secret) {
    Object.assign(o, { i: c.mover, k: c.kind, c: c.color, z: c.locked ? 1 : 0, v: c.whistles.map((t) => ms(t)), o: c.soaks.slice(-4).map((v) => [v[0], r3(v[1]), ms(v[2])]) });
    if (c.story) o.j = story(c.story);
    if (c.lock) o.L = story(c.lock);
    if (c.mind) o.M = [c.mind.char ?? '', c.mind.state ?? '', c.mind.home ? [r2(c.mind.home.x), r2(c.mind.home.y), r2(c.mind.home.z)] : 0];
  }
  return o;
}
function catIn(o, now) {
  const c = createCat(o.s, o.r, { time: now });
  Object.assign(c, { dry: o.d, nerve: o.n, gain: o.g, blaster: o.e[0], gadget: o.e[1], perk: o.e[2], tank: o.t ?? BLASTERS[0].tank, stats: statsIn(o.x), dryTime: o.y, refills: o.f, mods: o.m ?? {}, ...(o.u ?? {}), ...(o.p ?? {}) });
  [c.left.become, c.left.decoy, c.left.gadget, c.left.energy, c.left.energyAt] = o.l;
  Object.assign(c.at, o.a ?? {});
  for (const k of flags) c[k] = !!o.q?.includes(k);
  c.warp[0] = o.w;
  if (o.b) {
    const [x, y, z, yaw, ground, glide, lookYaw, lookPitch] = o.b;
    Object.assign(c.body, { x, y, z, yaw, ground: !!ground, glide, safe: [x, y, z] });
    Object.assign(c, { lookYaw, lookPitch, safe: [x, y, z] });
    c.warp = [o.w, x, y, z, yaw, 0];
  }
  if (o.h) c.lost = true;
  if (o.i !== undefined) {
    Object.assign(c, { mover: o.i, kind: o.k, color: o.c, locked: !!o.z, whistles: o.v ?? [], soaks: o.o ?? [], story: tale(o.j), lock: tale(o.L) });
    if (o.M) c.memory = { char: o.M[0], state: o.M[1], home: o.M[2] ? { x: o.M[2][0], y: o.M[2][1], z: o.M[2][2] } : null };
  }
  return c;
}
const PLAIN = ['phase', 'since', 'endsAt', 'total', 'world', 'mode', 'seed', 'plan', 'golden', 'of', 'tail', 'event', 'caught', 'sorry', 'hurt', 'lastCatch', 'over', 'stopped', 'winner', 'escaped', 'reveal', 'result', 'skips', 'eased', 'shown', 'pressed', 'items', 'shift'];

function out(s, now, secret) {
  const r = s.round, L = s.lobby, m = s.match, yard = r.phase === 'lobby' || r.phase === 'podium';
  const app = {
    v: 2, full: secret ? 1 : 0, lobby: { phase: L.phase, opts: L.opts, startsAt: L.startsAt, endsAt: L.endsAt, round: L.round, results: L.results }, count: s.count, warps: s.warps, looks: s.looks, gone: s.gone,
    gear: Object.fromEntries(Object.entries(s.gear).map(([k, v]) => [k, [v.blaster, v.gadget, v.perk]])),
    match: m && { ...m, stats: Object.fromEntries(Object.entries(m.stats).map(([k, v]) => [k, statsOut(v)])) },
    last: r.phase === 'podium' ? s.last : null,
    round: { ...Object.fromEntries(PLAIN.map((k) => [k, r[k]])), open: r.open.map(Number), cats: yard && !secret ? [] : [...r.cats.values()].map((c) => catOut(c, now, secret)) },
  };
  if (app.last) app.round.result = null;
  const rows = [...r.movers.values()].sort((a, b) => a.id - b.id);
  app.round.movers = yard && !secret ? [] : rows.map((v) => [v.id, v.kind, v.color, r2(v.x), r3(v.y), r2(v.z), r3(v.yaw), ...(secret ? [v.owner, v.by, v.locked ? 1 : 0, v.carrier, v.off ? v.off.map(r3) : 0, ms(v.born), v.whistleAt] : [])]);
  let moved = [...r.moved].map(([id, p]) => (p ? [id, p.x, p.y, p.z, p.yaw] : [id]));
  if (secret) app.round.stomps = r.stomps.map((v) => [v.id, v.seat, ms(v.moment), ms(v.due)]);
  // Never over the limit of the platform: knocked over bowls are the first thing to be forgotten.
  const limit = secret ? 6500 : 7350;
  app.round.moved = moved;
  let size = Buffer8(app);
  if (size > limit) {
    app.round.moved = moved = moved.slice(-Math.max(0, moved.length - Math.ceil((size - limit) / 24)));
    size = Buffer8(app);
  }
  if (size > limit && secret) for (const c of app.round.cats) delete c.j;
  if (Buffer8(app) > limit) app.gone = {};
  return app;
}
const text = new TextEncoder(), Buffer8 = (o) => text.encode(JSON.stringify(o)).length;

export const checkpoint = (g, s) => out(s, g.time, false);
export const handover = (g, s) => out(s, g.time, true);

/**
 * @param {any} g @param {any} lobby @param {any} saved one of the two above, or null when there is nothing
 * @returns state
 */
export function restore(g, lobby, saved, ctx, last) {
  const L = lobby.restore(saved?.lobby, last?.shared?.lobby, ctx), now = ctx.time;
  for (const seat of ctx.seats) {
    if (!L.seats[seat.id]) lobby.join(L, seat, ctx);
    if (seat.isBot) L.seats[seat.id].filled ??= true;
  }
  const s = { lobby: L, count: saved?.count ?? 1, warps: saved?.warps ?? 1000, match: null, round: null, looks: saved?.looks ?? {}, gear: {}, gone: saved?.gone ?? {}, last: saved?.last ?? null, busy: false };
  for (const [k, v] of Object.entries(saved?.gear ?? {})) s.gear[k] = { blaster: v[0], gadget: v[1], perk: v[2] };
  g.rng.state = hash('rng', now, s.count);
  if (!saved?.round) {
    if (L.phase === 'play' || L.phase === 'countdown') L.phase = 'lobby';
    return s;
  }
  const o = saved.round, m = saved.match;
  if (m) s.match = { ...m, stats: Object.fromEntries(Object.entries(m.stats).map(([k, v]) => [k, statsIn(v)])) };
  s.round = {
    ...Object.fromEntries(PLAIN.map((k) => [k, o[k]])), open: o.open.map(Boolean), cats: new Map(o.cats.map((c) => [c.s, catIn(c, now)])), movers: new Map(), moved: new Map(o.moved.map(([id, x, y, z, yaw]) => [id, x === undefined ? 0 : { x, y, z, yaw }])),
    haunts: new Map(), zoneRest: {}, stomps: (o.stomps ?? []).map(([id, seat, moment, due]) => ({ id, seat, moment, due })), tidy: [], lastDanger: 0,
  };
  if (o.phase === 'podium') s.round.result = s.last;
  for (const [id, kind, color, x, y, z, yaw, owner = -1, by = -1, locked = 1, carrier = -1, off = 0, born = 0, whistleAt = 0] of o.movers)
    s.round.movers.set(id, { id, owner, decoy: owner < 0, by, kind, color, x, y, z, yaw, locked: !!locked, act: 'still', carrier, off: off || null, wetUntil: 0, whistleAt, born });
  // The lobby this page has seen is newer than the checkpoint. When both disagree the match wins.
  if (['lobby', 'podium'].includes(o.phase)) {
    if (L.phase === 'play') L.phase = 'lobby';
  } else if (L.phase !== 'play') L.phase = 'play';
  if (!saved.full) s.claims = { until: now + 1500 };
  return s;
}

/** After a host reload every guest says which furniture was his */
export function recover(g, s, cat, view) {
  if (!s.claims || !cat || !view || typeof view !== 'object') return;
  if (Array.isArray(view.warp) && Number.isInteger(view.warp[0])) {
    // The guest is where he is. Trust the first position he reports instead of dragging him back.
    s.warps = Math.max(s.warps, view.warp[0]);
    cat.warp = [view.warp[0], ...cat.warp.slice(1)];
    cat.trust = g.time + 2500;
  }
  if (!cat.lost || !Number.isInteger(view.mover)) return;
  const m = g.r.movers.get(view.mover);
  if (m && m.owner < 0 && m.kind === view.kind) claim(g, cat, m, !!view.locked);
}
function claim(g, cat, m, locked) {
  Object.assign(m, { owner: cat.seat, by: cat.seat, decoy: false, locked });
  Object.assign(cat, { mover: m.id, kind: m.kind, color: m.color, locked, lost: false });
  Object.assign(cat.body, { x: m.x, y: m.y, z: m.z, yaw: m.yaw, ground: true, safe: [m.x, m.y, m.z] });
  cat.safe = [m.x, m.y, m.z];
  cat.warp = [cat.warp[0], m.x, m.y, m.z, m.yaw, 0];
  if (locked) cat.lock = { since: g.time, kind: m.kind, color: m.color, x: m.x, y: m.y, z: m.z, yaw: m.yaw, walked: {}, looked: {}, secs: 0 };
}
/** What nobody claimed goes to the host himself and to bots. The rest stays behind as decoys. */
export function settleClaims(g, s) {
  if (!s.claims || g.time < s.claims.until) return;
  s.claims = null;
  const lost = [...g.r.cats.values()].filter((c) => c.lost), free = g.rng.shuffle([...g.r.movers.values()].filter((m) => m.owner < 0));
  for (const cat of lost.sort((a, b) => Number(a.bot) - Number(b.bot))) {
    const m = free.shift();
    if (m) {
      claim(g, cat, m, true);
      g.warp(cat, m.x, m.y, m.z, m.yaw, 1);
    } else {
      cat.lost = false;
      const p = g.patrol()[0]?.body, at = g.layout.places[(cat.seat * 5) % g.layout.places.length], spot = g.freeSpot(at.x, at.z, g.space.floor(at.x, at.z)?.y ?? 0);
      g.warp(cat, spot.x, spot.y, spot.z, p?.yaw ?? 0, 1);
    }
  }
}
export { MOVER, CAPACITY, newStats, storyScore, sum };
