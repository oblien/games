// What a wind-up knows: it remembers who it saw, where, with whom and doing what, and turns that into suspicion. DESIGN.md 4.2.
// Nothing in this file (or in talk.js, bots.js think()) ever gets the state of the rules. It gets what a person on the same seat gets:
//   m.view (View)  m.mine (Mine)  m.shared (Shared)  m.deck  m.act(name, data)  and its own memory m.b. A test feeds it views without the others. Pure. Owner: core.
import { POSES } from '../data/looks.js';
import { KITS } from '../data/kits.js';
import { FLAG } from '../net/protocol.js';

export const P = Object.fromEntries(POSES.map((name, i) => [name, i]));
/** Reasons on the wire, see ACCUSE and ACTS in data/claims.js. */
export const WHY = { follow: 0, story: 1, near: 2, spoil: 3, gut: 4 }, DID = { body: 0, tunnel: 1, chase: 2, fake: 3, run: 4, fix: 5 };
/** A fact worth this much is hard: more than two wind-ups may say it about the same person. */
export const HARD = 60;

export function createMind(rng, bot) {
  return {
    bot, at: 0, stage: '', since: 0,
    // body
    path: [], to: null, hold: false, look: null, lane: rng.range(-0.55, 0.55), swing: rng.range(0, 6.28), v: 0, pause: 0, stuck: 0, still: 0,
    // memory
    seen: {}, sus: {}, facts: {}, with: {}, watch: {}, bodies: {}, trail: [], roles: {}, follow: {}, alone: null, clear: {}, dead: 0, news: null, duos: [], met: -1,
    // plans
    task: null, busy: null, spot: null, duo: null, wait: 0, alarm: null, hunt: null, strike: null, tunnel: null, killed: -1e9, friend: -1, joked: false, tide: 0, count: 0,
  };
}

export const suspicion = (m, i) => (m.b.sus[i] ??= 30 + m.rng.range(-8, 8));
/** Remember a fact about somebody. Every fact counts once until the next meeting is over. @param {{r?:number, a?:number, y?:number, key?:any}} [o] room, act and reason for the talk */
export function blame(m, i, kind, points, o = {}) {
  const { b, mine } = m, key = kind + (o.key ?? '');
  if (i < 0 || i === mine.i || mine.mates.includes(i)) return false;
  const list = (b.facts[i] ??= {});
  if (list[key]) return false;
  list[key] = { kind, points, r: o.r ?? -1, a: o.a ?? -1, y: o.y ?? WHY.gut, t: m.now };
  b.sus[i] = Math.max(0, Math.min(100, kind === 'kill' ? 100 : suspicion(m, i) + points));
  if (points >= HARD) b.news = { i, t: m.now };
  return true;
}
/** The strongest fact against somebody that I saw or heard myself, or null. */
export function proof(m, i, own = true) {
  let best = null;
  for (const f of Object.values(m.b.facts[i] ?? {})) if (f.points > 0 && (!own || f.kind !== 'word') && (!best || f.points > best.points)) best = f;
  return best;
}
export const known = (m) => m.shared.cast.filter((c) => !c.gone && c.i !== m.mine.i);
const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) <= r;

/** Everything I perceive right now goes into the memory. Called with every thought. */
export function notice(m) {
  const { b, now, view, mine, deck, level, rng } = m, me = view.me, free = m.phase === 'tide';
  m.people = view.actors.filter((o) => o.i !== mine.i && o.pose !== P.ghost);
  m.others = m.people.filter((o) => !mine.mates.includes(o.i));
  if (m.phase !== 'tide' && m.phase !== 'run') return;
  const here = deck.roomAt(me.x, me.y);
  if (b.trail.at(-1)?.r !== here) b.trail.push({ t: now, r: here, w: -1 }), b.trail.length > 12 && b.trail.shift();
  for (const o of m.people) {
    const r = deck.roomAt(o.x, o.y), old = b.seen[o.i];
    if (deck.inRoom(o.x, o.y) && r === here) b.trail.at(-1).w = o.i;
    b.seen[o.i] = { t: now, x: o.x, y: o.y, r, work: o.work, moved: old && now - old.t < 900 ? Math.hypot(o.x - old.x, o.y - old.y) > 0.25 : true };
    // Who was together with whom: the last company of a victim is the first question of every meeting.
    for (const q of m.people) if (q !== o && near(o, q, 5)) (b.with[o.i] ??= {})[q.i] = now;
    if (!free || mine.mates.includes(o.i)) continue;
    if (o.pose === P.lunge) blame(m, o.i, 'kill', 100, { r, a: DID.body, y: WHY.near });
    if (o.pose === P.enter || o.pose === P.exit) blame(m, o.i, 'tunnel', b.roles[o.i] === 'plumber' ? 25 : 60, { r, a: DID.tunnel, y: WHY.gut });
    else if (o.flags & FLAG.wet && !b.facts[o.i]?.tunnel && spots(m, o.i, 'wet')) blame(m, o.i, 'tunnel', b.roles[o.i] === 'plumber' ? 12 : 38, { r, a: DID.tunnel, y: WHY.gut });
    // The key of a wind-up turns fast while it can kill. People learn to watch for it, so do the clever ones.
    if (o.flags & FLAG.fast && spots(m, o.i, 'fast') && rng.chance(0.02)) blame(m, o.i, 'key', 14, { r, y: WHY.gut });
    work(m, o, r);
    follow(m, o);
  }
  if (!free) return;
  for (const body of view.bodies) {
    if (b.bodies[body.i]) continue;
    b.bodies[body.i] = { t: now, x: body.x, y: body.y, r: deck.roomAt(body.x, body.y) };
    // Only who stands there when I come in is suspicious, not who comes in after me.
    for (const o of m.others) if (near(o, body, 8) && Math.hypot(o.x - body.x, o.y - body.y) < Math.hypot(me.x - body.x, me.y - body.y) + 1) blame(m, o.i, 'near', near(o, body, 4) ? 35 : 26, { r: deck.roomAt(body.x, body.y), a: DID.body, y: WHY.near });
  }
  for (const f of view.fx) if (f.kind === 'dart' && f.i >= 0) blame(m, f.i, 'dart', 60, { r: deck.roomAt(f.x, f.y), a: DID.chase, y: WHY.near });
  const only = m.others.length === 1 && !view.bodies.length ? m.others[0].i : -1;
  if (b.alone?.i !== only) b.alone = { i: only, t: now };
  else if (only >= 0 && now - b.alone.t > 8000) blame(m, only, 'calm', -6);
}
/** Do I notice such a small thing about this person at all? Decided once per tide. */
function spots(m, i, what) {
  const key = what + i + ':' + m.shared.round.tide;
  return (m.b.watch[key] ??= m.rng.chance(m.level.spy) ? 1 : 0) === 1;
}
/** Somebody works in front of me: a job that ends far too early was none, a body scan is a proof. */
function work(m, o, r) {
  const { b, now } = m, w = b.watch['job' + o.i];
  if (o.pose === P.scan) {
    const from = (b.clear[o.i] ??= now);
    if (now - from > 2500) (b.sus[o.i] = 5), (b.facts[o.i] = {}), (b.clear[o.i] = -1);
    return;
  }
  if (b.clear[o.i] > 0) delete b.clear[o.i];
  if (o.work > 0) {
    if (!w) b.watch['job' + o.i] = { from: now, t: now };
    else w.t = now;
  } else if (w) {
    // I have to have seen the beginning and the end.
    if (now - w.t < 500 && w.t - w.from > 400 && w.t - w.from < 2600) blame(m, o.i, 'fake', 12, { r, a: DID.fake, y: WHY.gut });
    delete b.watch['job' + o.i];
  }
}
function follow(m, o) {
  const { b, view } = m;
  if (view.me.pose !== P.walk && view.me.pose !== P.run) return;
  if (!near(o, view.me, 4.5) || !b.seen[o.i].moved) return;
  if ((b.follow[o.i] = (b.follow[o.i] ?? 0) + 0.2) > 7) blame(m, o.i, 'follow', 9, { r: b.seen[o.i].r, a: DID.chase, y: WHY.follow });
}

/** Could somebody I saw at `seen` be in room r at time t? Straight line and full speed, so a "no" is certain. */
export function possible(deck, seen, r, t) {
  const q = deck.rooms[r], dx = Math.max(q.x - seen.x, 0, seen.x - q.x - q.w), dy = Math.max(q.y - seen.y, 0, seen.y - q.y - q.h);
  return Math.hypot(dx, dy) <= (Math.max(0, t - seen.t) / 1000) * 4.9 + 2.5;
}
/** The statements are on the table: compare them with what I remember. Once per meeting. */
export function judge(m) {
  const { b, mine, shared, deck, level, now } = m, meet = shared.meet, me = mine.i, cold = meet.facts.cold, victims = meet.fell;
  const died = b.metAt - Math.max(0, cold) * 1000;
  for (const v of victims) for (const [i, t] of Object.entries(b.with[v] ?? {})) if (Math.abs(died - t) < 20000 && b.seen[v] && Math.abs(b.seen[v].t - t) < 6000) blame(m, Number(i), 'last', 30, { r: b.seen[v].r, a: DID.chase, y: WHY.near });
  // A spoiled buddy job: my partner did it, if I had only one it is certain.
  const mates = b.duos.filter((d) => d.tide === b.tide);
  if (meet.facts.spoiled > 0 && mine.side !== 'lurker') for (const d of mates) blame(m, d.i, 'spoil', meet.facts.clean === 0 && mates.length === 1 ? 45 : 25, { y: WHY.spoil, r: d.r });
  else if (!meet.facts.spoiled) for (const d of mates) blame(m, d.i, 'clean', -12, { key: d.t });
  for (const [key, c] of Object.entries(meet.alibis ?? {})) {
    const i = Number(key), seen = b.seen[i];
    if (i === me) continue;
    if (c.w === me) mine.truth && mine.truth.w === i && mine.truth.r === c.r ? blame(m, i, 'withme', -16) : (!mine.truth || mine.truth.r !== c.r) && blame(m, i, 'liar', 40, { r: c.r, y: WHY.story });
    else if (seen && b.metAt - seen.t < Math.min(9000, level.memory * 250) && !possible(deck, seen, c.r, b.metAt)) blame(m, i, 'liar', 40, { r: seen.r, y: WHY.story });
  }
  for (const s of meet.strings) string(m, s);
  if (meet.body >= 0 && meet.by >= 0 && meet.by !== me) blame(m, meet.by, 'report', level.vote < 55 ? 3 : -5);
}
/** A red string. If I am at one end I know who of us told the truth. */
export function string(m, s) {
  const me = m.mine.i, honest = m.mine.side === 'crew';
  if (s.a === me || s.b === me) honest && blame(m, s.a === me ? s.b : s.a, 'string', 24, { key: s.a + '-' + s.b, y: WHY.story });
  else for (const [i, o] of [[s.a, s.b], [s.b, s.a]]) blame(m, i, 'string', 15, { key: s.a + '-' + s.b, y: WHY.story, o });
}

const WORTH = { kill: 0, follow: 9, story: 11, near: 15, spoil: 14, gut: 5 };
/** Somebody says something about somebody. How much it counts depends on how much I trust the speaker. */
export function hear(m, row) {
  const { b, mine, shared } = m, i = row.i, c = row.c, me = mine.i;
  if (i === me) return;
  const trust = Math.max(0, Math.min(1.15, (64 - suspicion(m, i)) / 30));
  if ((c.k === 'accuse' || c.k === 'saw') && c.t === me) return void (mine.side === 'crew' && blame(m, i, 'against', 11, { y: WHY.gut }));
  if (c.k === 'accuse') blame(m, c.t, 'word', [WORTH.follow, WORTH.story, WORTH.near, WORTH.spoil, WORTH.gut][c.y] * trust, { key: i, y: c.y === WHY.gut ? WHY.gut : c.y });
  if (c.k === 'saw' && c.a !== DID.fix) blame(m, c.t, 'word', [16, 27, 12, 9, 12][c.a] * trust, { key: 's' + i, r: c.r, a: c.a, y: c.a === DID.body ? WHY.near : WHY.gut });
  if (c.k === 'saw' && c.a === DID.fix) blame(m, c.t, 'good', -8 * trust, { key: i });
  if (c.k === 'defend') blame(m, c.t, 'good', -(c.y === 1 ? 14 : 10) * trust, { key: i });
  if (c.k === 'role') {
    b.roles[i] = c.y;
    if (KITS[c.y]?.side === 'lurker') blame(m, i, 'mad', 10, { y: WHY.gut });
    const tunnel = b.facts[i]?.tunnel;
    if (c.y === 'plumber' && tunnel?.points === 60) (tunnel.points = 25), (b.sus[i] = Math.max(0, suspicion(m, i) - 35));
    // Every special kit exists once. Two of them: one of the two lies.
    if (c.y !== 'deckhand') {
      if (mine.kits.includes(c.y)) blame(m, i, 'thief', 45, { y: WHY.story });
      else for (const [o, kit] of Object.entries(b.roles)) if (kit === c.y && Number(o) !== i) blame(m, i, 'twin', 18, { y: WHY.story }), blame(m, Number(o), 'twin', 18, { y: WHY.story });
    }
  }
}
/** Somebody left and the side is public: whoever pushed the right name rises, whoever pushed a friend falls. */
export function learn(m) {
  const { shared, mine } = m, result = shared.meet?.result;
  if (!result || result.out < 0 || !result.side) return;
  const bad = result.side === 'lurker', votes = result.votes ?? {};
  for (const { i, c } of shared.meet.log) {
    if (c.k === 'accuse' && c.t === result.out) blame(m, i, 'judge', bad ? -15 : 7, { key: 'a' });
    if (c.k === 'defend' && c.t === result.out && bad) blame(m, i, 'judge', 18, { key: 'd', y: WHY.gut });
  }
  for (const [i, t] of Object.entries(votes)) if (Number(i) < 16 && bad && t === result.out) blame(m, Number(i), 'judge', -8, { key: 'v' });
  void mine;
}
/** A new stretch of free play: feelings fade a little, small facts are forgotten, hard ones stay. */
export function rest(m) {
  const { b } = m;
  for (const i of Object.keys(b.sus)) {
    const hard = Object.values(b.facts[i] ?? {}).filter((f) => f.points >= HARD);
    b.facts[i] = Object.fromEntries(hard.map((f) => [f.kind, f]));
    if (!hard.length) b.sus[i] = 30 + (b.sus[i] - 30) * 0.72;
  }
  Object.assign(b, { with: {}, bodies: {}, follow: {}, alone: null, news: null, watch: {} });
}
