// CONTENT. The cousin brain. think(g, b, dt) runs every step for each villager without a person and for sleepwalkers.
// It holds the same stick and presses the same buttons as people: b.input and g.press(b, verb). It never touches the state.
// Every 0.4 s it asks all jobs (jobs.js) what there is to do, keeps the running one unless another is 25% better, and then just does it.
import { BODY, SHOVE, TICK } from '../../data/rules.js';
import { AUTUMN, SPRING, SUMMER, WINTER } from '../../data/seasons.js';
import { BIG, VILLAGERS } from '../../data/villagers.js';
import { LEVELS } from '../../data/modes.js';
import { JOBS } from '../../protocol.js';
import { CONTEST_RULES } from '../contests/index.js';
import { free } from '../acts.js';
import { JOBS_BY } from './jobs.js';
import { busy, face, go, push, still, tap } from './steer.js';
import { high, insideBy, look, sense, worth } from './sense.js';

const ALWAYS = ['fight', 'rescue', 'sheep', 'steal', 'gate', 'wolf', 'wood', 'stone', 'build', 'pet', 'home'];
/** What is worth thinking about in which season */
const LISTS = [];
LISTS[SPRING] = ['herd', ...ALWAYS];
LISTS[SUMMER] = ['herd', 'milk', 'clover', 'wheel', 'stealWheel', 'bear', ...ALWAYS];
LISTS[AUTUMN] = ['mow', 'hay', 'stealHay', 'herd', 'wheel', ...ALWAYS];
LISTS[WINTER] = ['fire', 'hay', 'stealHay', ...ALWAYS];
/** What may go on while something of the same kind is on the back already */
const MORE = { hay: ['hay', 'stealHay'], milk: ['milk'], lamb: ['sheep'], log: ['wood'], stone: ['stone'] };
const LOAD_THOUGHT = { ewe: 'sheep', lamb: 'sheep', zvonko: 'sheep', hay: 'hay', log: 'wood', stone: 'stone', milk: 'milk', wheel: 'wheel', torch: 'fire', snowball: 'fight', body: 'fight' };

export const levelOf = (b) => LEVELS[b.level] ?? LEVELS.neighbour;
const fresh = (g, b) => ({
  // Brains take turns: the first thought of every body falls into a different step.
  think: g.now + (b.id % 12) * (1000 / TICK), wayAt: g.now + b.id * 17, gx: 0, gz: 0, way: { x: b.x, z: b.z, d: 0 }, taps: {}, actAt: 0, speed: 1, wants: false,
  job: null, bored: {}, luck: {}, calm: 0, shy: 0, forget: 0, gateSeg: -1, petAt: 0, seg: -1, raids: 0, raidAt: 0, greed: 4, gust: -1, brake: true,
  px: b.x, pz: b.z, pt: g.now, awe: 0, side: 1, cards: '',
});

/** A new segment: how many raids, how greedy, half charged nerves */
function wakeUp(g, b, L) {
  const { mind } = b, { rng, m } = g;
  mind.seg = m.seg;
  mind.job = null;
  mind.bored = {};
  mind.raids = Math.floor(L.raids + rng());
  mind.raidAt = m.season === SPRING ? rng.range(22000, 45000) : m.season === WINTER ? rng.range(6000, 45000) : rng.range(12000, 60000);
  mind.greed = rng.chance(L.brake) ? rng.int(3, 4) : 7;
  mind.speed = L.speed;
  mind.forget = 0;
}

export function think(g, b, dt) {
  const L = levelOf(b), { m } = g, mind = (b.mind ??= fresh(g, b));
  if (mind.seg !== m.seg) wakeUp(g, b, L);
  mind.wants = false;
  if (m.kind === 'contest') {
    const rule = CONTEST_RULES[m.contest?.id];
    if (m.contest?.phase === 'play' && rule?.bot) rule.bot(g, m.contest, b, mind, L, dt);
    else still(b);
    show(b, 'none');
    return;
  }
  if (m.kind === 'feast') return feast(g, b, mind);
  if (m.kind !== 'season' && m.kind !== 'golden') return pause(g, b, mind);
  if (!free(b) && !busy(b) && b.mode !== 'mow') {
    // Nothing to decide while flying, sitting or shouting. The stick stays where it was, so a dash is steered.
    if (!['lunge', 'dash', 'shout', 'throw', 'stumble'].includes(b.mode)) still(b);
    mind.pt = g.now;
    return;
  }
  if (gust(g, b, mind, L) || admire(g, b, mind, L)) return;

  if (g.now >= mind.think) {
    mind.think = g.now + 400;
    choose(g, b, mind, L);
    if (g.now >= b.bigAt) big(g, b, mind, L);
  }
  const job = mind.job;
  if (!job) return still(b);
  const S = (mind.S ??= {});
  if (!mind.S.m || g.now >= mind.senseAt) {
    mind.S = sense(g, b, L);
    mind.senseAt = g.now + 130;
  }
  const end = JOBS_BY[job.id].run(g, b, job, mind.S);
  if (end) {
    if (end === 'fail') mind.bored[job.key] = g.now + 5000;
    mind.job = null;
    mind.think = Math.min(mind.think, g.now + 60);
  }
  if (mind.wants) unstick(g, b, mind);
  else {
    mind.pt = g.now;
    mind.px = b.x;
    mind.pz = b.z;
  }
}
const show = (b, thought) => {
  const i = Math.max(0, JOBS.indexOf(thought));
  if (b.job !== i) b.job = i;
};

/** Every 0.4 s: what is the best thing to do from here? */
function choose(g, b, mind, L) {
  const S = (mind.S = sense(g, b, L)), old = mind.job;
  mind.senseAt = g.now + 130;
  if (busy(b)) return;
  let best = null;
  const offer = (id, c) => {
    if (!c || !(c.s > 0) || g.now < (mind.bored[c.key] ?? 0)) return;
    const same = old && old.id === id && old.key === c.key;
    // Whoever has just begun finishes the thought first: nobody runs in zigzags between two sheep.
    const s = c.s * (same ? (g.now - old.since < 1300 ? 1.7 : 1.25) : 1) * (old && old.id === id ? 1.08 : 1);
    if (!best || s > best.s) best = Object.assign(c, { id, s, same });
  };
  if (b.n && b.load !== 'none') {
    // Hands full: more of the same, or bring it where it pays.
    for (const id of MORE[b.load] ?? []) if (S.left > 8 || b.load === 'lamb') offer(id, JOBS_BY[id].find(g, b, S));
    if (!best || best.s < 0.28 || (b.load !== 'hay' && Math.hypot(best.x - b.x, best.z - b.z) > 9)) best = { id: 'carry', key: 'carry-' + b.load, x: b.x, z: b.z, s: 1, same: old?.id === 'carry' && old.key === 'carry-' + b.load };
  } else for (const id of LISTS[S.season]) offer(id, JOBS_BY[id].find(g, b, S));
  if (!best || best.same) return;
  const job = (mind.job = { ...best, since: g.now });
  JOBS_BY[job.id].start?.(g, b, job);
  mind.wayAt = Math.min(mind.wayAt, g.now + 60);
  // The bubble shows up half a second before the deed. Slow cousins need longer to believe their own idea.
  mind.actAt = g.now + (job.id === 'carry' || (old && JOBS_BY[old.id].think === JOBS_BY[job.id].think) ? 120 : Math.max(500, L.react));
  show(b, job.id === 'carry' ? LOAD_THOUGHT[b.load] ?? 'home' : JOBS_BY[job.id].think);
}

/** Nobody stands stuck: without progress for 1.5 s the job is forgotten for a while and a step to the side is made. */
function unstick(g, b, mind) {
  if (g.now < (mind.sideUntil ?? 0)) {
    b.input = { x: mind.sx, z: mind.sz, hold: 0 };
    return;
  }
  if (Math.hypot(b.x - mind.px, b.z - mind.pz) > 0.75) {
    mind.px = b.x;
    mind.pz = b.z;
    mind.pt = g.now;
    return;
  }
  if (g.now - mind.pt < 1500 || busy(b)) return;
  mind.pt = g.now;
  if (mind.job) mind.bored[mind.job.key] = g.now + 4000;
  // Hands full and nowhere to go: throw it. Something funny will happen.
  if (b.n && mind.job?.id === 'carry' && (mind.jams = (mind.jams ?? 0) + 1) % 2 === 0) tap(g, b, 'shove', 800);
  mind.job = null;
  mind.think = 0;
  const w = Math.atan2(b.input.x, b.input.z) + (mind.side = -mind.side) * g.rng.range(1.2, 2.2);
  mind.sx = Math.sin(w) * 0.9;
  mind.sz = Math.cos(w) * 0.9;
  mind.sideUntil = g.now + 450;
}

/** The wave runs through the grass. Whoever carries a tower stands still. Or does not. */
function gust(g, b, mind, L) {
  const { el } = g;
  if (el.wave < 0 && !el.gust) return false;
  const nr = Math.floor(g.t / 4000);
  if (mind.gust !== nr && el.wave >= 0 && el.wave < 0.5) {
    mind.gust = nr;
    mind.brake = g.rng.chance(L.brake);
  }
  if (b.load !== 'hay' || b.n < 4 || !mind.brake || el.wave < 0.45) return false;
  still(b);
  mind.pt = g.now;
  return true;
}
/** A cheese wheel on its way is a beautiful thing. Some cousins look at it a little too long. */
function admire(g, b, mind, L) {
  if (g.now < mind.awe) {
    const w = g.m.items.find((i) => i.id === mind.wheel);
    if (w) face(b, w.x, w.z);
    else still(b);
    mind.pt = g.now;
    return true;
  }
  if (g.now < (mind.aweAt ?? 0) || b.n || g.m.season !== SUMMER) return false;
  for (const i of g.m.items) {
    if (i.kind !== 'wheel' || !i.move || i.by === b.id || Math.hypot(i.vx, i.vz) < 3) continue;
    const dx = b.x - i.x, dz = b.z - i.z, d = Math.hypot(dx, dz);
    if (d > 8 || d < 1 || (dx * i.vx + dz * i.vz) / (d * Math.hypot(i.vx, i.vz)) < 0.85) continue;
    mind.aweAt = g.now + 6000;
    if (g.rng.chance(1 - L.brake)) {
      mind.awe = g.now + 1500;
      mind.wheel = i.id;
      show(b, 'wheel');
      return true;
    }
  }
  return false;
}

/** The big move, when it would be a good story */
function big(g, b, mind, L) {
  const S = mind.S, id = VILLAGERS[b.v].big.id, near = (o, d) => Math.hypot(o.x - b.x, o.z - b.z) < d;
  if (!free(b) || g.rng() > 0.25 + L.shove * 0.6) return;
  const prey = S.rivals.filter((r) => g.now > r.safeAt && !['down', 'air', 'lifted'].includes(r.mode)), rich = (r) => r.n && r.load !== 'none';
  const thief = (r) => insideBy(g, S.p, r.x, r.z) > -2;
  let ok = false;
  if (id === 'slipper') ok = prey.some((r) => near(r, BIG.slipper.range - 2) && (rich(r) || thief(r)));
  if (id === 'lift') {
    const r = prey.find((o) => near(o, BIG.lift.reach - 0.2));
    ok = !!r && !b.n;
  }
  if (id === 'dash') {
    const j = mind.job, d = j ? Math.hypot(j.x - b.x, j.z - b.z) : 0;
    ok = (d > 13 && !high(b.x, b.z) && !b.n) || prey.some((r) => near(r, 7) && ((r.x - b.x) * Math.sin(b.yaw) + (r.z - b.z) * Math.cos(b.yaw)) / Math.hypot(r.x - b.x, r.z - b.z) > 0.93);
  }
  if (id === 'dog') ok = S.W.loose.filter((a) => a.kind !== 'bato' && near(a, BIG.dog.range - 1)).length >= 3 && S.home.open && (S.season !== SUMMER || S.dusk);
  if (id === 'salt') ok = S.W.loose.filter((a) => a.kind !== 'bato' && near(a, 9)).length >= 4 && Math.hypot(S.at.gate.x - b.x, S.at.gate.z - b.z) < 13 && S.home.open;
  if (id === 'gusle') ok = prey.filter((r) => near(r, BIG.gusle.range - 1)).length >= (prey.some((r) => near(r, 5) && (rich(r) || thief(r))) ? 1 : 2);
  if (ok) tap(g, b, 'big', 2000);
}

/** Count and blueprint cards: go home, catch your breath, look around */
function pause(g, b, mind) {
  if (!free(b)) return still(b);
  show(b, 'none');
  if (g.m.kind !== 'pick' && g.m.kind !== 'count') return still(b);
  const S = mind.S?.m && mind.job === null ? mind.S : (mind.S = sense(g, b, levelOf(b)));
  if (b.n && b.load !== 'none') {
    const job = (mind.home ??= { id: 'carry', key: 'carry', since: g.now, at: 0 });
    if (JOBS_BY.carry.run(g, b, job, S)) mind.home = null;
    return;
  }
  mind.home = null;
  const next = S.season, G = S.at.gate, side = ((b.id % 3) - 1) * 1.6;
  const x = G.x + G.nx * 2.4 - G.nz * side, z = G.z + G.nz * 2.4 + G.nx * side;
  if (g.m.kind === 'count' || next === undefined) return still(b);
  if (go(g, b, x, z, { near: 0.8, pace: 0.8 }) < 1) still(b);
  if (mind.wants) unstick(g, b, mind);
}
/** Winners dance the kolo around the floor, losers carry plates in and out */
function feast(g, b, mind) {
  const { floor } = g.ground.map, won = g.m.houses === 1 || b.house === g.m.houseList.slice(0, g.m.houses).reduce((w, h, i, all) => (h.banked > all[w].banked ? i : w), 0);
  show(b, 'none');
  if (!['go', 'dance', 'serve', 'cheer', 'sulk'].includes(b.mode)) return still(b);
  if (won) {
    const a = Math.atan2(b.x - floor.x, b.z - floor.z) + 0.5, r = 3.1;
    push(b, floor.x + Math.sin(a) * r, floor.z + Math.cos(a) * r, 0.95, 2);
    return;
  }
  mind.plate ??= b.id;
  const a = mind.plate * 1.7, r = mind.plate % 2 ? 4.6 : 8.5, x = floor.x + Math.sin(a) * r, z = floor.z + Math.cos(a) * r;
  if (go(g, b, x, z, { near: 0.7, pace: 0.55 }) < 0.9) mind.plate += 1 + (b.id % 2) * 2;
}
export { look, worth, SHOVE, BODY };
