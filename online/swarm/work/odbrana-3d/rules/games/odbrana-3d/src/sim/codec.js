// Battle <-> text. One keyframe every KEY_TICKS on every client: text = pack(battle), then load(battle, text). So all clients continue from exactly
// the same rounded numbers, and a late joiner who loads the text is identical to everybody else. checksum(text) detects a client that went astray.
// Rules: whatever step() reads must be in here. Pure picture fields (stride, run, face, hurt, kick) are left alone in live objects.
// Objects keep their identity by id, the view stores its own data per object.
import { bool, encode, decode, list, oneOf, struct, uint, varint } from '../../../../shared/pack.js';
import { createRandom, vec } from './math.js';
import { BUILDINGS, HEROES, KINDS, STATS } from './data.js';
import { Battle } from './battle.js';
import { makeUnit } from './friends.js';

const fix = (min, max, step) => {
  const top = Math.round((max - min) / step), bits = 32 - Math.clz32(top);
  const q = (v) => (v <= min ? 0 : v >= max ? top : Math.round((v - min) / step));
  return { write: (w, v) => w.bits(q(v), bits), read: (r) => min + Math.min(r.bits(bits), top) * step, q };
};
/** One bit when the value is the usual one */
const opt = (type, usual = 0) => ({ write(w, v) {
  const same = type.q && typeof v === 'number' ? type.q(v) === type.q(usual) && (usual === 0 || v === usual) : v === usual || v == null;
  bool.write(w, !same);
  if (!same) type.write(w, v);
}, read: (r) => (bool.read(r) ? type.read(r) : usual) });
const X = fix(-64, 1984, 1 / 16), Y = fix(-64, 1984, 1 / 16), ID = uint(14), SLOT = uint(3), PAD = uint(5), Hp = fix(0, 131071, 0.5), clock = (max, step = 1 / 240) => fix(0, max, step);
const POINT = struct({ x: X, y: Y });

const Straw = struct({
  id: ID, kind: oneOf(KINDS), road: uint(2), lane: fix(-10.5, 10.5, 1 / 16), d: fix(0, 4096, 1 / 32), hp: Hp, max: uint(17), speed: fix(20, 340, 1 / 64), wave: uint(6),
  slow: opt(clock(4)), strength: opt(fix(0, 1, 1 / 256)), stun: opt(clock(8)), waiting: opt(clock(4)), swing: opt(clock(0.5)), rest: opt(clock(2)), marked: opt(fix(0, 4095, 0.25)), fighting: bool,
  bought: opt(uint(4)), purse: bool, burn: opt(fix(0, 255, 0.25)), burning: opt(clock(4)), boss: opt(oneOf(['ram', 'drummer', 'shade', 'rider', 'banner', 'marshal']), null), phase: opt(uint(2)), timer: opt(fix(0, 1023, 1 / 60)), veil: bool,
});
const Hero = struct({ hero: SLOT, way: list(POINT, 3), air: opt(struct({ fx: X, fy: Y, tx: X, ty: Y, t: clock(4), time: clock(4), daze: clock(4) }), null), dazed: opt(clock(4)), wake: opt(fix(0, 1, 1 / 128)), rush: opt(clock(8)), big: opt(clock(12)), song: opt(clock(5)), bees: opt(clock(5)), costume: opt(clock(16)), swim: opt(clock(4)), away: opt(uint(1)) });
const Friend = struct({ id: ID, role: oneOf(['hero', 'ally', 'reserve']), side: uint(1), slot: opt(SLOT, -1), pad: opt(PAD, -1), place: uint(3), level: uint(2), x: X, y: Y, hp: Hp, max: uint(14), home: POINT, foe: opt(ID), foeHero: bool, expires: opt(fix(0, 1023, 1 / 60)), ready: opt(fix(0, 1023, 1 / 60)), moving: bool, swing: opt(clock(0.5)), rest: opt(clock(2)), more: opt(Hero, null) });
const Fort = struct({ index: PAD, owner: SLOT, variant: uint(3), level: uint(2), fork: opt(uint(1), -1), rank: opt(uint(3)), spent: uint(12), cd: opt(clock(12)), born: fix(0, 1023, 0.25), strong: bool, flag: POINT, hits: varint, cheer: opt(clock(12)), oro: opt(clock(12)), cheerBy: opt(SLOT, -1), cheerAgo: opt(clock(4)), goat: opt(clock(12)), taps: opt(uint(2)), mate: opt(PAD, -1), giftCd: opt(clock(4)) });
const Shot = struct({ kind: oneOf(['tower', 'keep', 'slide']), source: opt(PAD, -1), slot: SLOT, side: uint(1), from: POINT, to: POINT, enemy: opt(ID), time: clock(2), duration: clock(2), damage: fix(0, 4095, 0.25), radius: uint(8) });
const SheepT = struct({ id: uint(4), x: X, y: Y, hx: X, hy: Y, pen: opt(uint(1), -1), state: oneOf(['pen', 'loose', 'lift', 'carried', 'air', 'walk']), by: opt(SLOT, -1), t: fix(0, 63, 1 / 60), golden: bool, air: opt(struct({ fx: X, fy: Y, tx: X, ty: Y, time: clock(2) }), null) });
const ActorT = struct({ id: ID, kind: oneOf(['cart', 'wedding', 'tax', 'pot', 'ram', 'boulder', 'crash']), side: uint(1), by: opt(SLOT, -1), x: X, y: Y, road: opt(uint(2), -1), d: fix(-255, 3840, 1 / 16), lane: fix(-16, 16, 1 / 64), left: fix(0, 63, 1 / 60), n: fix(0, 15, 1 / 60), hp: fix(0, 1023, 0.25), radius: uint(8), hit: list(ID, 60) });
const Queue = list(struct({ t: fix(-64, 191, 1 / 60), gap: clock(4), n: uint(7), road: uint(2), alt: uint(2), kind: oneOf(KINDS), wave: uint(6), bought: opt(uint(4)) }), 120);
const SideT = struct({ hearts: uint(5), max: uint(5), bells: uint(2), aid: opt(clock(40, 1 / 60)), slide: opt(clock(40, 1 / 60)), fog: opt(clock(16)), magpies: opt(clock(16)), toy: opt(clock(16)), gone: uint(8), lost: uint(6), future: Queue, yard: list(struct({ item: uint(3), slot: SLOT, road: uint(2) }), 120) });
const SlotT = struct({ hero: SLOT, bot: uint(2), gold: varint, tribute: varint, spite: fix(0, 2, 1 / 4096), card: opt(uint(3), -1), cards: uint(6), shove: opt(clock(12)), skill: opt(clock(40, 1 / 60)), cheer: opt(clock(12)), hat: opt(clock(12)), hatWait: opt(clock(32, 1 / 60)), carry: opt(uint(4)), errand: opt(uint(4)), lift: opt(fix(0, 1, 1 / 256)), vote: bool, stats: list(varint, STATS.length), brain: list(varint, 8) });
const Whole = struct({
  tick: varint, mode: oneOf(['plan', 'active', 'over']), rngHigh: uint(16), rngLow: uint(16), lastId: ID, wave: uint(7), countdown: clock(120, 1 / 60), span: clock(120, 1 / 60), ramTime: opt(clock(60, 1 / 60)),
  winner: opt(uint(1), -1), reason: oneOf(['', 'gate', 'points', 'ram', 'draw', 'held', 'fallen']), toy: struct({ ready: clock(50, 1 / 60), hold: clock(4), side: opt(uint(1), -1) }),
  sides: list(SideT, 2), slots: list(SlotT, 8), bases: list(Fort, 31), friends: list(Friend, 120), enemies: list(Straw, 200), shots: list(Shot, 120), sheep: list(SheepT, 12), purses: list(struct({ id: ID, x: X, y: Y, left: clock(10) }), 20), actors: list(ActorT, 40),
});
const NUMBERS = 4; // stats are kept to a quarter

/** @param {Battle} b @returns {string} */
export function pack(b) {
  const rng = b.rng.state() >>> 0, foes = new Set(b.enemies.map((e) => e.id));
  return encode(Whole, {
    tick: b.tick, mode: b.mode, rngHigh: rng >>> 16, rngLow: rng & 65535, lastId: b.lastId, wave: b.wave, countdown: b.countdown, span: b.span, ramTime: b.ramTime, winner: b.result?.winner ?? -1, reason: b.result?.reason ?? '', toy: b.toy,
    sides: b.sides.map((s) => ({ ...s, future: s.future.map((f) => ({ ...f, t: f.time - b.time })) })),
    slots: b.slots.map((s) => ({ ...s, gold: Math.round(s.gold * 4), tribute: Math.round(s.tribute * 4), stats: s.stats.map((v) => Math.round(v * NUMBERS)) })),
    bases: b.bases.filter(Boolean).map((x) => ({ ...x, strong: x.priority === 'strong', cheerAgo: b.time - x.cheerAt })),
    friends: b.friends.map((f) => ({ ...f, foe: f.foe && f.foe.hp > 0 ? f.foe.id : 0, foeHero: f.foe?.role === 'hero', expires: f.expires === Infinity ? 0 : f.expires, ready: f.hp > 0 ? 0 : f.ready, more: f.role === 'hero' ? f : null })),
    enemies: b.enemies, shots: b.shots.filter((s) => s.kind !== 'tower' || (s.enemy && foes.has(s.enemy.id))).map((s) => ({ ...s, source: s.source && b.bases[s.source.index] === s.source ? s.source.index : -1, enemy: s.enemy?.id ?? 0 })),
    sheep: b.sheep, purses: b.purses, actors: b.actors,
  });
}
/** Write a keyframe into a battle of the same config. Existing objects are reused. False = damaged text. */
export function load(b, text) {
  const s = decode(Whole, text);
  if (!s || s.slots.length !== b.slots.length || s.sides.length !== b.sides.length) return false;
  const keep = (old, id) => old.find((o) => o.id === id);
  Object.assign(b, { tick: s.tick, mode: s.mode, lastId: s.lastId, wave: s.wave, countdown: s.countdown, span: s.span, ramTime: s.ramTime, toy: s.toy });
  b.rng = createRandom((s.rngHigh * 65536 + s.rngLow) | 0);
  s.sides.forEach((v, i) => Object.assign(b.sides[i], { ...v, future: v.future.map(({ t, ...f }) => ({ ...f, time: b.time + t })) }));
  const bases = b.field.sites.map(() => null);
  for (const v of s.bases) {
    const site = b.field.sites[v.index], old = b.bases[v.index], { strong, cheerAgo, ...rest } = v;
    bases[v.index] = Object.assign(old && old.variant === v.variant ? old : { kick: 0 }, rest, { x: site.x, y: site.y, side: site.side, kind: BUILDINGS[v.variant].shape, priority: strong ? 'strong' : 'first', cheerAt: v.cheerBy < 0 ? -99 : b.time - cheerAgo, guest: -1 });
  }
  for (const x of bases) if (x && x.mate >= 0) x.guest = bases[x.mate]?.variant ?? -1;
  b.bases = bases;
  b.bonds = bases.filter((x) => x && x.mate > x.index).map((x) => ({ a: x.index, b: x.mate }));
  b.enemies = s.enemies.map((v) => {
    const road = b.field.roads[v.road], p = road.at(v.d, v.lane);
    return Object.assign(keep(b.enemies, v.id) ?? { ...makeUnit(v.id, p, 1), inspired: false }, v, { x: p.x, y: p.y, side: road.side, remaining: road.length - v.d });
  });
  const friends = s.friends.map((v) => {
    const { more, foe, foeHero, ...rest } = v;
    return Object.assign(keep(b.friends, v.id) ?? makeUnit(v.id, v, 1), rest, more ?? {}, { expires: v.expires || Infinity, foe: null });
  });
  s.friends.forEach((v, i) => {
    if (v.foe) friends[i].foe = (v.foeHero ? friends : b.enemies).find((o) => o.id === v.foe) ?? null;
  });
  b.friends = friends;
  s.slots.forEach((v, i) => Object.assign(b.slots[i], { ...v, gold: v.gold / 4, tribute: v.tribute / 4, vote: v.vote ? 1 : 0, stats: v.stats.map((n) => n / NUMBERS), unit: friends.find((f) => f.role === 'hero' && f.slot === i) }));
  b.shots = s.shots.map((v) => ({ ...v, source: bases[v.source] ?? null, enemy: v.enemy ? (b.enemies.find((e) => e.id === v.enemy) ?? null) : null })).filter((v) => v.kind !== 'tower' || v.enemy);
  b.sheep = s.sheep.map((v) => Object.assign(keep(b.sheep, v.id) ?? { stride: 0, faceX: 1 }, v, { golden: v.golden ? 1 : 0 }));
  b.purses = s.purses;
  b.actors = s.actors.map((v) => Object.assign(keep(b.actors, v.id) ?? { stride: 0, faceX: 1, faceY: 0 }, v));
  b.result = s.mode === 'over' ? (b.result ?? { winner: s.winner, reason: s.reason, points: b.sides.map((x) => b.points(x.index)), stars: b.duel || s.winner !== 0 ? 0 : 1 + (b.sides[0].hearts >= 14 ? 1 : 0) + (b.sides[0].hearts >= b.sides[0].max ? 1 : 0) }) : null;
  return true;
}
/** Every client calls this on every KEY_TICKS tick: rounds the live state and returns the text */
export function keyframe(b) {
  const text = pack(b);
  if (!load(b, text)) throw Error('Keyframe damaged');
  return text;
}
export function restore(cfg, text) {
  const b = new Battle(cfg);
  if (!load(b, text)) return null;
  b.events = [];
  return b;
}
export { HEROES, Whole, vec };
