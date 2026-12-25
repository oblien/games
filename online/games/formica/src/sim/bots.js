// Bots play with the same stick and buttons as people and know only what a person could see. Their mistakes are human:
// they look away, press late, get greedy, walk crooked, bite too early. skill 0..1. style 0 thief .. 1 hunter. greed 0..1.
import { SUIT, RING, GUARD, tingleRadius } from '../tune.js';
import { ACT, NONE, SUGAR, LEAF, CRUMBS, nearCrack } from './crowd.js';
import { inView } from './eyes.js';
import { doIt, bite, biteTarget, suitOf, placeAt } from './thieves.js';

export const newMind = (rng, { skill = 0.5, style = 0.4, greed = 0.4, delay = 0.09 } = {}) => ({
  skill, style, greed, delay, look: 0, lookAt: 0, watch: new Set(), sus: new Map(), plan: '', next: rng.range(0.5, 2.5), target: null, giveUp: 0, ring: 0, pressAt: 0, patience: rng.range(0.25, 0.95), crack: '',
  path: null, to: '', bend: 0, bendAt: 0, want: 1, half: false, dash: false, lull: 0, rng,
});

// ---- eyes ----------------------------------------------------------------------------------------------------------

/** Look around, remember what was odd. m.sus: body -> log-odds against an ordinary ant. */
function watch(w, p, a, m, eyes, dt) {
  const r = w.rng, sharp = 0.35 + 0.6 * m.skill, span = 2 + Math.round(m.skill * 3);
  if (w.t > m.lookAt) {
    // People look where something may happen: cracks and pantry, mostly in walking direction.
    const goals = Object.values(w.hall.goals), g = r.chance(0.55) ? r.pick(goals) : null;
    m.look = g ? Math.atan2(g[0] - a.x, g[1] - a.z) : a.yaw + r.gauss(0, 0.8);
    m.lookAt = w.t + r.range(0.9, 2.6);
  }
  for (const uid of m.watch) {
    const b = w.ants[uid % 100];
    if (!b.on || eyes.uid(b) !== uid || !inView(w, a, m.look, b)) m.watch.delete(uid);
  }
  const R = w.rules.tingle ? w.rules.tingle * tingleRadius(w.count) : 0;
  let close = 0;
  if (p.tingle) for (const b of w.ants) if (b.on && b !== a && Math.hypot(b.x - a.x, b.z - a.z) < R) close++;
  for (const b of w.ants) {
    if (!b.on || b === a) continue;
    const c = eyes.of(b);
    if (!c) continue;
    const uid = eyes.uid(b), d = Math.hypot(b.x - a.x, b.z - a.z), eye = sharp * (d > 7 ? 0.55 : 1);
    if (!m.watch.has(uid)) {
      const odd = c.loud && r.chance(c.once ? c.loud * eye : dt * 2.2 * c.loud * eye);
      if (!odd && !(m.watch.size < span && r.chance(dt * (b.load === SUGAR ? 1.4 : 0.5)))) continue;
      if (!inView(w, a, m.look, b)) continue;
      if (m.watch.size >= span) m.watch.delete(m.watch.values().next().value);
      m.watch.add(uid);
      if (c.once) m.sus.set(uid, Math.min(7, (m.sus.get(uid) ?? 0) + c.once * r.range(0.75, 1.15)));
      continue;
    }
    let s = m.sus.get(uid) ?? 0;
    if (c.rate) s += c.rate * dt * (0.5 + 0.6 * m.skill);
    if (c.once && r.chance(eye * 1.3)) s += c.once * r.range(0.75, 1.15);
    // The antennae: somebody within reach is a person. No tingle next to an ant clears it.
    if (R && d < R * 0.95) s += p.tingle ? (dt * 1.5 * m.skill) / Math.max(1, close) : -dt * 1.3 * m.skill;
    m.sus.set(uid, Math.max(-2.5, Math.min(7, s)));
  }
}
/** How sure somebody feels that this ant is a person. */
function chance(w, m, uid) {
  let ants = 0, people = -1;
  for (const a of w.ants) if (a.on) ants++;
  for (const q of w.people) if (q?.state === 'suit') people++;
  return 1 / (1 + Math.exp(-(Math.log(Math.max(0.5, people) / ants) + (m.sus.get(uid) ?? 0))));
}
function pickTarget(w, a, m, eyes, far, trust) {
  let best = null, sure = trust;
  for (const [uid, s] of m.sus) {
    const b = w.ants[uid % 100];
    if (!b.on || eyes.uid(b) !== uid) { m.sus.delete(uid); continue; }
    if (s < 0.8 || Math.hypot(b.x - a.x, b.z - a.z) > far || !inView(w, a, m.look, b)) continue;
    const c = chance(w, m, uid);
    if (c > sure) (sure = c), (best = uid);
  }
  return best;
}

// ---- thumbs --------------------------------------------------------------------------------------------------------

/** Push the stick towards a goal like a person: roughly right, corrected now and then. Returns true on arrival. */
function drive(w, p, body, m, key, run = false) {
  const r = w.rng;
  if (m.to !== key || !m.path) {
    m.to = key;
    m.path = w.hall.route(body.x, body.z, key, r.gauss(0, 0.5));
    if (!key.startsWith('crack')) {
      const q = m.path.at(-1), k = r.range(0, 6.28), d = r.range(0.2, 1.4);
      m.path[m.path.length - 1] = [q[0] + Math.cos(k) * d, q[1] + Math.sin(k) * d];
    }
  }
  const [x, z] = m.path[0], last = m.path.length === 1, d = Math.hypot(x - body.x, z - body.z);
  if (d < (last ? 0.6 : 1.1)) {
    if (last && !key.startsWith('crack')) return (m.path = null), (m.to = ''), true;
    if (!last) m.path.shift();
  }
  if (w.t > m.bendAt) (m.bend = r.gauss(0, 0.2 - 0.12 * m.skill)), (m.bendAt = w.t + r.range(0.35, 0.9));
  const yaw = Math.atan2(x - body.x, z - body.z) + m.bend * Math.min(1, d);
  p.wish.x = Math.sin(yaw);
  p.wish.z = Math.cos(yaw);
  p.wish.run = run;
  return false;
}
export function thinkBot(w, p, m, eyes, dt) {
  const wish = p.wish;
  wish.x = wish.z = 0;
  wish.run = false;
  if (p.state === 'bare') return flee(w, p, m);
  if (p.state === 'guard') return patrol(w, p, m, eyes, dt);
  const a = suitOf(w, p);
  if (!a) {
    if (m.plan || m.path) Object.assign(m, { plan: '', target: null, dash: false, path: null, to: '', crack: '', half: false });
    return;
  }
  watch(w, p, a, m, eyes, dt);
  answerDrum(w, p, a, m);
  if (a.act) return;
  if (w.rules.bite && !m.target && w.t > m.next) {
    const far = 4 + 5 * m.style;
    // Curiosity: whoever has waited long gets impatient and bites at less.
    m.target = pickTarget(w, a, m, eyes, far, 0.66 - 0.2 * m.style + (1 - m.skill) * w.rng.range(-0.22, 0.08));
    if (m.target) m.giveUp = w.t + 3 + 3 * m.style;
    // A bare bug close by is hard to resist.
    else for (const q of w.people) if (q?.state === 'bare' && Math.hypot(q.x - a.x, q.z - a.z) < 2.6 && w.rng.chance(0.25 + 0.5 * m.style)) (m.target = 100000 + q.slot), (m.giveUp = w.t + 1.5);
  }
  if (m.target) return hunt(w, p, a, m, eyes);
  steal(w, p, a, m);
}
/** A person sees the ring come and presses about when it arrives. Sometimes the mind is elsewhere. */
function answerDrum(w, p, a, m) {
  const r = w.rng, ring = w.ring;
  if (ring && m.ring !== ring.id) {
    m.ring = ring.id;
    // Easy to forget in the middle of something
    const lapse = r.chance(0.24 - 0.17 * m.skill + (m.target || m.dash ? 0.12 : 0)), at = ring.t + Math.hypot(a.x - ring.x, a.z - ring.z) / RING.speed;
    m.pressAt = lapse && r.chance(0.45) ? 0 : at + (lapse ? r.range(0.45, 1.1) : r.gauss(0.12, 0.1 + 0.08 * (1 - m.skill)));
    if (!m.pressAt) p.stats.missed++;
  }
  if (m.pressAt && w.t >= m.pressAt + m.delay) (doIt(w, p, m.pressAt), (m.pressAt = 0));
}
function hunt(w, p, a, m, eyes) {
  const bug = m.target >= 100000 ? w.people[m.target - 100000] : null, b = bug ?? w.ants[m.target % 100];
  if (w.t > m.giveUp || (bug ? bug.state !== 'bare' : !b.on || eyes.uid(b) !== m.target)) return void Object.assign(m, { target: null, plan: '', path: null, to: '', next: w.t + 0.4 });
  const d = Math.hypot(b.x - a.x, b.z - a.z), lead = Math.min(0.6, d * 0.12);
  m.look = Math.atan2(b.x - a.x, b.z - a.z);
  // Aim a little ahead of a walking target. Run only if it gets away.
  p.wish.x = b.x + Math.sin(b.yaw) * b.v * lead - a.x;
  p.wish.z = b.z + Math.cos(b.yaw) * b.v * lead - a.z;
  p.wish.run = d > 1.7 && (CRUMBS[b.load] > 0 || !!bug) && m.style + m.skill * 0.4 > 0.4;
  if (d < SUIT.reach * 0.92 && w.t >= p.biteAt) {
    const rows = w.ants.filter((q) => q.on && q !== a).map((q) => [q.i, q]);
    if (bug) rows.push([100 + bug.slot, bug]);
    if (bite(w, p, biteTarget(a, m.look, rows)) === 'torn') m.sus.set(m.target, -3);
    Object.assign(m, { target: null, plan: '', path: null, to: '', next: w.t + w.rng.range(0.6, 1.4) });
  }
}
/** The honest day of a thief. */
function steal(w, p, a, m) {
  const r = w.rng, at = placeAt(w, a), n = CRUMBS[a.load], dark = w.dark && w.t > w.dark.from && w.t < w.dark.until - 0.6;
  // Royal jelly: everybody wants it, everybody sees it.
  if (w.jelly && w.jelly.by === p.slot) return void drive(w, p, a, m, (m.crack ||= nearCrack(w, a)));
  if (w.jelly && w.jelly.by < 0 && !n && (m.plan === 'jelly' || r.chance(0.002 + 0.004 * m.greed))) {
    m.plan = 'jelly';
    const d = Math.hypot(w.jelly.x - a.x, w.jelly.z - a.z);
    if (d < 1.2) return void doIt(w, p);
    if (d < 4) return void ((p.wish.x = w.jelly.x - a.x), (p.wish.z = w.jelly.z - a.z));
    return void drive(w, p, a, m, 'queen');
  }
  if (m.plan === 'jelly') m.plan = '';
  if (w.t < m.next) return;
  if (n) {
    if (at === 'pantry' && n < m.want) return (m.next = w.t + r.range(0.5, 1.1)), void doIt(w, p);
    // The careful one walks along the sugar trail first and leaves it late.
    if (!m.crack && !m.half && n === 1 && r.chance(m.patience * 0.7)) (m.half = true), (m.to = ''), (m.plan = r.chance(0.6) ? 'queen' : 'nursery');
    if (m.half && m.plan) {
      if (!drive(w, p, a, m, m.plan)) return;
      m.plan = '';
    }
    m.crack ||= nearCrack(w, a);
    const c = w.hall.goals[m.crack], d = Math.hypot(c[0] - a.x, c[1] - a.z);
    // Somebody is close: wait for a better moment. Good thieves are patient.
    if (p.tingle && d < 5 && d > 1.4 && !dark && m.lull < 4 * m.skill) return void (m.lull += 1 / 30);
    if (dark || (d < 4.5 && m.skill < 0.45 && r.chance(0.01)) || n > 1 && d < 5 && r.chance(0.02)) m.dash = true;
    return void drive(w, p, a, m, m.crack, m.dash && d < 9);
  }
  Object.assign(m, { crack: '', dash: false, half: false, lull: 0 });
  if (a.load === LEAF) {
    if (m.plan === 'garden' || r.chance(m.patience)) {
      m.plan = 'garden';
      if (at !== 'garden') return void drive(w, p, a, m, 'garden');
    }
    m.plan = '';
    m.next = w.t + 0.6;
    return void doIt(w, p); // in the garden, or careless in the middle of the hall
  }
  if (at === 'pantry') {
    // How many crumbs? Greed, and being behind.
    if (r.chance(0.5)) return void (m.next = w.t + r.range(0.3, 1.2)); // wait here like the others and watch who takes what
    const best = Math.max(...w.people.map((q) => q?.shown ?? 0)), behind = best - p.score > 4 ? 0.25 : 0;
    m.want = r.chance(0.12 + 0.4 * m.greed + behind) ? (r.chance(0.25 + 0.4 * m.greed) ? 3 : 2) : 1;
    m.next = w.t + r.range(0.5, 1);
    m.plan = '';
    return void doIt(w, p);
  }
  if (!m.plan || m.plan === 'garden') m.plan = r.chance(m.style * 0.45) ? r.pick(['queen', 'nursery', 'garden']) : 'pantry';
  if (drive(w, p, a, m, m.plan)) (m.plan = ''), (m.next = w.t + r.range(0.4, 1.6));
}
/** The bot is the inspector: walks from place to place, drums, looks who is late. */
function patrol(w, p, m, eyes, dt) {
  watch(w, p, p, m, eyes, dt);
  if (w.t < p.sorry || w.t < p.holdUntil) return void (m.target = null);
  if (w.t > p.drumAt && w.rng.chance(dt * (0.25 + 0.5 * m.skill))) w.mode.drum?.(w, p);
  const rows = () => [...w.ants.filter((q) => q.on).map((q) => [q.i, q]), ...w.people.filter((q) => q?.state === 'bare').map((q) => [100 + q.slot, q])];
  m.target ??= pickTarget(w, p, m, eyes, 9, 0.55 - 0.2 * (1 - m.skill) * w.rng());
  const b = m.target != null ? w.ants[m.target % 100] : null;
  if (b && b.on && eyes.uid(b) === m.target) {
    p.wish.x = b.x + Math.sin(b.yaw) * b.v * 0.2 - p.x;
    p.wish.z = b.z + Math.cos(b.yaw) * b.v * 0.2 - p.z;
    if (Math.hypot(b.x - p.x, b.z - p.z) < GUARD.reach * 0.85 && bite(w, p, biteTarget(p, Math.atan2(b.x - p.x, b.z - p.z), rows(), GUARD.reach)) === 'sorry') m.sus.set(m.target, -3), (m.target = null);
    return;
  }
  m.target = null;
  m.plan ||= w.rng.pick(['pantry', 'pantry', 'crack' + w.rng.int(0, w.hall.cracks.length - 1), 'nursery']);
  if (drive(w, p, p, m, m.plan) || (m.plan.startsWith('crack') && Math.hypot(w.hall.goals[m.plan][0] - p.x, w.hall.goals[m.plan][1] - p.z) < 2.5)) (m.plan = ''), (m.path = null), (m.to = '');
}
function flee(w, p, m) {
  if (m.plan !== 'flee') {
    // The nearest hole, but not through the ants that come.
    const by = w.hall.cracks.map(([x, z], i) => [Math.hypot(x - p.x, z - p.z) + w.ants.reduce((s, a) => s + (a.on && a.chase === p.slot && (a.x - p.x) * (x - p.x) + (a.z - p.z) * (z - p.z) > 0 ? 1.6 : 0), 0) * (0.4 + m.skill), i]).sort((a, b) => a[0] - b[0]);
    Object.assign(m, { plan: 'flee', path: null, to: '', target: null, crack: 'crack' + by[w.rng.chance(0.75 + 0.25 * m.skill) ? 0 : 1][1] });
  }
  drive(w, p, p, m, m.crack);
}
export { ACT, NONE };
