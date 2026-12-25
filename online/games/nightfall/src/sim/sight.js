// Who perceives what. The only place that turns the full state into a View, so secrets can leak nowhere else. Pure. Owner: core.
import { KITS } from '../data/kits.js';
import { SIGHT, KILL, HOLD } from '../data/config.js';
import { POSES, FACES, WINDUPS } from '../data/looks.js';
import { STATUS, FLAG, emptyView, isMeeting } from '../net/protocol.js';
import { packDuo } from '../jobs/duo.js';
import { JOBS } from '../data/jobs.js';
import { deckOf, planOf, everyone, living, dist, speedOf, sightOf, cardOf } from './state.js';
import { killRange } from './reach.js';

const P = Object.fromEntries(POSES.map((name, i) => [name, i])), F = Object.fromEntries(FACES.map((name, i) => [name, i]));
const FX_MS = 340;

export function poseOf(s, a) {
  const phase = s.round.phase, moving = a.go > 0.15 && speedOf(s, a) > 0;
  if (a.act && a.act.until > s.now) return a.act.pose;
  if (!a.alive) return P.ghost;
  if (a.swell && a.swell.at <= s.now) return P.swell;
  if (isMeeting(phase) || phase === 'flood' || phase === 'deal') return P.sit;
  if (a.blind > s.now) return P.blind;
  if (a.aboard >= 0) return P.cheer;
  if (a.duo) return P.crank;
  if (moving) return a.seenBody > s.now ? P.panic : phase === 'run' || a.sprint > s.now ? P.run : P.walk;
  if (a.hold) return a.hold.key.startsWith('door') ? P.push : P.hold;
  if (a.work) return a.work.kind === 'scan' ? P.scan : a.i % 2 ? P.work : P.kneel;
  if (a.idle) return P.sleep;
  return P.idle;
}
function faceOf(s, a) {
  if (a.mood && a.mood.until > s.now) return a.mood.face;
  if (a.seenBody > s.now) return F.scared;
  if (a.swell && a.swell.at <= s.now) return F.shocked;
  if (s.round.phase === 'run') return a.side === 'lurker' ? F.angry : F.scared;
  if (a.idle) return F.sleepy;
  return s.round.phase === 'lobby' ? F.happy : F.neutral;
}
function ringOf(s, a) {
  if (a.work) return 1 + Math.min(6, Math.floor((a.work.n / Math.max(1, JOBS[a.work.kind]?.steps ?? 1)) * 6.99));
  return 0;
}
function flagsOf(s, a, viewer) {
  let f = 0;
  if (a.side === 'lurker' && (s.round.phase === 'run' || s.round.phase === 'masks' || s.round.phase === 'win')) f |= FLAG.glow;
  if (a.shield >= 0 && viewer?.i === a.shield) f |= FLAG.shield;
  // Wind-ups give themselves away: the key turns faster while a kill is ready.
  if (!a.seat && a.alive && a.side === 'lurker' && a.killAt <= s.now && s.round.phase === 'tide') f |= FLAG.fast;
  if (a.wet > s.now) f |= FLAG.wet;
  return f;
}
/** Where this actor looks from, and how far. */
export function eyesOf(s, a) {
  const deck = deckOf(s);
  if (a.eye) {
    const [x, y] = deck.map.watch.eyes[a.eye - 1];
    return { x, y, r: SIGHT.eye, cone: null };
  }
  let r = sightOf(s, a), cone = null;
  if (a.hatch >= 0) r = SIGHT.tunnel;
  if (s.alarm?.kind === 'blackout' && a.side !== 'lurker') cone = { dir: a.facing, angle: (SIGHT.lampAngle * Math.PI) / 180, circle: SIGHT.lampCircle };
  if (inInk(s, a)) r = SIGHT.ink;
  return { x: a.x, y: a.y, r, cone };
}
export const inInk = (s, p) => s.things.some((t) => t.kind === 'ink' && dist(t, p) < KITS.inkjet.n.radius);
const turnTo = (a, b) => Math.abs(((((a - b) % 6.283185) + 9.424778) % 6.283185) - 3.141593);

/** Can `a` see a point right now? */
export function sees(s, a, p, eyes = eyesOf(s, a)) {
  const d = Math.hypot(p.x - eyes.x, p.y - eyes.y);
  if (d > eyes.r || a.blind > s.now) return false;
  if (eyes.cone && d > eyes.cone.circle && turnTo(Math.atan2(p.y - eyes.y, p.x - eyes.x), eyes.cone.dir) > eyes.cone.angle / 2) return false;
  if (d > SIGHT.ink && inInk(s, p)) return false;
  return planOf(s).sight(eyes.x, eyes.y, p.x, p.y);
}

/** @param {any} a the viewer, null = somebody who only watches @returns {import('../net/protocol.js').View} */
export function viewOf(s, a) {
  const now = s.now, phase = s.round.phase, deck = deckOf(s);
  const v = emptyView(a?.x ?? deck.sub.x, a?.y ?? deck.button.y), me = v.me;
  const ghost = !a || !a.alive, all = ghost || phase === 'lobby' || (phase !== 'tide' && phase !== 'run');
  const eyes = a ? eyesOf(s, a) : { x: me.x, y: me.y, r: 99, cone: null };
  if (a) {
    me.warp = a.warp;
    me.speed = speedOf(s, a);
    me.status =
      (a.alive ? 0 : STATUS.ghost) | (a.hatch >= 0 ? STATUS.tunnel : 0) | (a.blind > now ? STATUS.blind : 0) | (inInk(s, a) ? STATUS.ink : 0) | (a.swell && a.swell.at <= now ? STATUS.swollen : 0) | (a.work ? STATUS.working : 0) |
      (me.speed ? 0 : STATUS.held) | (a.aboard >= 0 ? STATUS.aboard : 0) | (eyes.cone ? STATUS.lamp : 0) | (a.late > now ? STATUS.late : 0) | (a.idle ? STATUS.asleep : 0) | (a.dashes > 0 || (ghost && a.dash + 3000 < now) ? STATUS.dash : 0) | (a.mask ? STATUS.disguised : 0);
    me.pose = poseOf(s, a);
    me.face = faceOf(s, a);
    me.flags = flagsOf(s, a, a);
    me.work = ringOf(s, a);
    me.eye = a.eye;
    me.hatch = a.hatch;
    const left = (t) => Math.max(0, (t - now) / 1000);
    me.kit = left(a.kitAt[0]);
    me.kit2 = left(a.kitAt[1]);
    if (a.side === 'lurker') {
      me.kill = left(Math.max(a.killAt, a.calm));
      me.sabo = left(s.saboAt);
      me.slam = left(a.slamAt);
      if (a.alive) me.target = targetOf(s, a)?.i ?? -1;
    } else if (a.alive) me.target = kitTarget(s, a)?.i ?? -1;
    if (a.hold) me.hold = (a.hold.t / a.hold.need) * 15;
    if (a.duo) {
      const run = s.work.runs.find((r) => r.id === a.duo.id);
      if (run) v.duo = packDuo(run.d, now);
    }
    if (a.sonar > now) v.heads = deck.rooms.map((r) => living(s).filter((o) => o.hatch < 0 && o.x >= r.x && o.x <= r.x + r.w && o.y >= r.y && o.y <= r.y + r.h).length);
  } else me.status = STATUS.ghost;
  if (ghost && phase === 'tide') v.motes = s.motes ?? 0;

  const list = [];
  for (const o of everyone(s)) {
    if (o === a || (!o.alive && !ghost) || (o.out && !ghost) || o.aboard >= 0) continue;
    if (!all && (o.hatch >= 0 || !sees(s, a, o, eyes))) continue;
    if (all && o.hatch >= 0 && !ghost) continue;
    const mask = o.mask && !ghost && a?.side !== 'lurker' ? o.mask.as : -1;
    list.push({ h: mask >= 0 ? 16 + (o.i & 7) : o.i, i: mask >= 0 ? mask : o.i, x: o.x, y: o.y, facing: o.facing, pose: poseOf(s, o), face: faceOf(s, o), flags: flagsOf(s, o, a), work: ringOf(s, o) });
  }
  const at = ghost && a ? a : eyes, order = (p, q) => Math.hypot(p.x - at.x, p.y - at.y) - Math.hypot(q.x - at.x, q.y - at.y);
  v.actors = list.sort(order);
  if (phase === 'tide' || phase === 'run') v.bodies = s.bodies.filter((b) => !b.hidden && (ghost || sees(s, a, b, eyes))).sort(order);
  v.things = s.things.filter((t) => all || dist(t, eyes) < 3 || sees(s, a, t, eyes)).sort(order).map((t) => (t.kind === 'ink' ? { ...t, a: Math.min(31, ((t.until - now) / 1000) * 3.8) } : t));
  // The Tracker's own mark. It sticks to the body, not to the look. Under the floor it only shows where it was lost.
  if (a?.alive && a.tag && a.tag.x !== undefined) v.things.unshift({ kind: 'tag', id: 0, x: a.tag.x, y: a.tag.y, a: s.actors[a.tag.t].hatch >= 0 ? 31 : a.tag.t });
  for (let i = s.fx.length - 1; i >= 0 && v.fx.length < 7; i--) {
    const f = s.fx[i];
    if (now - f.at > FX_MS) break;
    const seen = all || sees(s, a, f, eyes) || (a && f.i === a.i);
    if (seen || Math.hypot(f.x - eyes.x, f.y - eyes.y) <= f.hear) v.fx.push({ n: f.n, kind: f.kind, x: f.x, y: f.y, i: seen ? f.i : -1 });
  }
  return v;
}
/** Nearest victim in range of the red button. */
export function targetOf(s, a) {
  const range = killRange(a.kits, cardOf(s));
  return nearest(s, a, range, (o) => o.side !== 'lurker' && !o.swell);
}
/** Nearest actor in range of the first kit that needs one. */
export function kitTarget(s, a, n = -1) {
  const kit = KITS[n >= 0 ? a.kits[n] : a.kits.find((k) => KITS[k].target === 'actor' && KITS[k].button)];
  return kit?.target === 'actor' ? nearest(s, a, kit.range, () => true) : null;
}
function nearest(s, a, range, ok) {
  let best = null, far = range;
  for (const o of living(s)) {
    if (o === a || o.hatch >= 0 || o.aboard >= 0 || !ok(o)) continue;
    const d = dist(a, o);
    if (d <= far && planOf(s).sight(a.x, a.y, o.x, o.y)) (far = d), (best = o);
  }
  return best;
}
export const isWindup = (id) => WINDUPS.some((w) => w.id === id);
export { KILL, HOLD };
