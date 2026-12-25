// Soggy Rally: two laps of the coast road, everybody drives, everybody shoots. Five splashes and a car spins.
// The road is a circle around the island, so a place on it is one angle: route(a) of rules/county.js, driven towards larger a.
import { route, radius, gates, tau } from '../rules/county.js';
import { floor } from '../rules/island.js';
import { LOCK } from '../core/protocol.js';
import { far, angle, bend, clamp, each, prey, items, regrow, small, NONE } from './tools.js';

const { hypot, atan2, sin, cos, abs, min, max, floor: down } = Math;
const LAPS = 2, ALL = LAPS * 8 + 1; // the first arch is the start line, the last one the finish
const WIDE = 5.8, MIDDLE = 1.75, SOAKED = 5, WET = 6, LOST = 3;
const BONUS = [20, 15, 12, 9, 7, 5, 3, 1], PRANKS = ['honey', 'horn', 'umbrella'];
const arch = (n) => 0.19 + (n * tau) / 8;
const at = (p) => atan2(p.x, p.z);
/** Radians to the next arch, negative when somebody drove past it. */
const ahead = (p, n) => bend(at(p), arch(n));
/** Metres beside the middle of the road, positive on the outside. */
const beside = (p, a = at(p)) => hypot(p.x, p.z) - radius(a);
/** How far somebody is: arches and the part of the way to the next one. */
export const progress = (p, n) => n + (n >= ALL ? 0 : 1 - clamp(ahead(p, n) / (tau / 8), 0, 1.4));

/** @type {import('../core/types.js').EventDef} */
export default {
  id: 'rally',
  camera: { distance: 9, pitch: 0.3, fov: 64 },
  pranks: PRANKS,

  setup(g) {
    // Whoever has the least glow starts in front.
    const row = [...g.all].sort((a, b) => a.glow - b.glow || a.i - b.i), spread = g.rnd.shuffle(row.map((q) => q.i));
    row.sort((a, b) => a.glow - b.glow || spread.indexOf(a.i) - spread.indexOf(b.i));
    const place = Object.fromEntries(row.map((q, k) => [q.i, route(0.0747 - k * 0.0235, k % 2 ? -2 : 2)]));
    g.doc.starts = g.doc.who.map((i) => ({ x: place[i].x, z: place[i].z, yaw: place[i].yaw }));
    g.doc.ride = 'car';
    g.doc.mounts = each(g, (q) => q.i);
    // car: arches passed, splashes, seconds until they dry, seconds of boost, seconds lost, time of the last lap line
    Object.assign(g.e, { car: each(g, () => [0, 0, 0, 0, 0, 0]), home: [], items: [] });
    for (let k = 0; k < 8; k++) g.nums[k] = 0;
    for (const n of [2, 4, 6]) for (const lane of [-3.5, 0, 3.5]) {
      const p = route(arch(n) - 0.1, lane);
      g.e.items.push(g.spawn('item', { x: p.x, y: floor(p.x, p.z) + 1.1, z: p.z }).id);
    }
    for (const q of g.all) g.lock(q.i, LOCK.grab | LOCK.fly);
  },
  start(g) {
    // Locals are good enough to follow and slow enough to be caught.
    const skill = { sleepy: 0.89, cheerful: 0.94, feisty: 0.985 }[g.mood] ?? 0.94;
    for (const q of g.all) if (q.local >= 0) g.pace(q.i, skill + (q.local % 4) * 0.01 - (g.mind(q.i).who.slow ? 0.03 : 0), 'skill');
  },

  step(g, dt) {
    const { e } = g, order = ranks(g);
    regrow(g, dt);
    for (const q of g.people) {
      const c = e.car[q.i], p = q.body, rank = order.indexOf(q.i);
      if (!c || p.vehicle < 0) continue;
      const was = q.road ?? { x: p.x, z: p.z };
      if (c[0] < ALL) {
        arches(g, q, c, was);
        g.pace(q.i, 1 + min(0.16, rank * 0.04), 'place');
        lost(g, q, c, dt);
        items(g, q, was, rank, PRANKS);
      }
      if (c[3] > 0 && (c[3] -= dt) <= 0) g.pace(q.i, 1, 'boost');
      if (c[2] > 0 && (c[2] -= dt) <= 0) c[1] = 0;
      q.st.drops = min(4, c[1]);
      q.road = { x: p.x, z: p.z };
    }
  },

  /** Water does not turn drivers into ducks, it makes the road slippery. */
  splash(g, q, v) {
    const c = v && g.e.car[v.i];
    if (!c || v.st.safe || v.body.spin > 0) return true;
    q.stats.hits++;
    c[1]++;
    c[2] = WET;
    g.fx('hit', q.i, v.i, min(4, c[1]));
    if (c[1] < SOAKED) return true;
    spin(g, v, q.i);
    return true;
  },

  think(g, q, dt) {
    const m = g.mind(q.i), { want } = m, p = q.body, c = g.e.car[q.i], n = c[0];
    if (p.spin > 0 || p.vehicle < 0) return want;
    if (m.side === undefined || m.often(9)) m.side = m.rnd.pick([-2.2, -1.2, 1.4, 2.4]);
    // A readable mistake: now and then somebody looks at the sea and runs wide.
    m.drift = max(0, (m.drift ?? 0) - dt);
    if (!m.drift && m.often({ sleepy: 11, cheerful: 18, feisty: 32 }[g.mood] ?? 18)) (m.drift = 0.9 + (m.who.doze ? 0.5 : 0)), (m.wide = m.rnd.sign() * 6.6);
    let lane = m.drift ? m.wide : m.side;
    const a = at(p), r = hypot(p.x, p.z), rest = ahead(p, n) * r, mine = beside(p, a), v = max(6, p.speed);
    if (!m.drift && n < ALL) {
      if (m.aims !== n) (m.aims = n), (m.middle = m.rnd() < ({ sleepy: 0.3, cheerful: 0.55, feisty: 0.85 }[g.mood] ?? 0.55));
      if (rest > 0 && rest < 60 && m.middle) lane = 0;
      const pod = !q.st.prank && g.e.items.map((id) => g.ent(id)).filter((i) => !i.state && far(q, i) < 45 && bend(a, at(i)) > 0.02).sort((x, y) => abs(beside(x) - mine) - abs(beside(y) - mine))[0];
      if (pod) lane = beside(pod);
      // Around whatever is slower: another car, a puddle of honey.
      for (const o of [...g.people.filter((o) => o !== q && (o.body.speed ?? 0) < v - 0.5), ...g.ents('honey')]) {
        const b = o.body ?? o, gap = bend(a, at(b)) * r, side = beside(b);
        if (gap > 0.5 && gap < 8 + v * 0.45 && abs(side - lane) < 2.9) lane = side > 0 ? side - 3.4 : side + 3.4;
      }
    }
    const to = route(a + (6 + v * 0.42) / r, clamp(lane, -6.8, 6.8)), err = bend(p.yaw, atan2(to.x - p.x, p.z - to.z));
    want.wheel = clamp(err * 3.6, -1, 1);
    want.cruise = true;
    want.gas = n >= ALL ? 0.45 : abs(err) > 0.9 ? 0.35 : 1;
    if (p.speed < 2 && g.time > 3 && (m.back = (m.back ?? 0) + dt) > 0.7) (want.gas = -1), (want.wheel = -want.wheel), m.back > 1.5 && (m.back = 0);
    else if (p.speed > 4) m.back = 0;
    const foe = prey(g, q, 21, (o) => g.e.car[o.i][0] < ALL || m.idle2);
    if (foe) m.shoot(foe);
    if (q.st.prank && m.often(1.1)) {
      const close = g.people.filter((o) => o !== q && far(q, o) < 9 && abs(bend(p.yaw, angle(q, o))) < 1.1)[0];
      const behind = g.people.filter((o) => o !== q && far(q, o) < 16 && abs(bend(p.yaw, angle(q, o))) > 2.3)[0];
      if (close) want.aim = angle(q, close);
      if (close || behind) m.prank();
    }
    return want;
  },

  keep: (g) => small(g.e),
  result(g) {
    return { rows: ranks(g, g.all).map((i, k) => ({ i, points: g.seat(i).st.score, place: k + 1 })) };
  },

  /** Eight arches that never move. The next one of each driver is st.score. */
  scene(doc, now, out) {
    gates.forEach((p, k) => out.push({ id: 64 + k, kind: 'gate', x: p.x, y: floor(p.x, p.z), z: p.z, yaw: p.yaw, state: 0, value: 0, owner: NONE }));
  },

  hud(v) {
    const { me, nums } = v, n = (a) => min(ALL, passed(a, nums)), home = (a) => nums[a.i] ?? 0;
    const list = v.actors.filter((a) => a.st.form !== 'watch').sort((a, b) => (home(a) || 99) - (home(b) || 99) || progress(b, n(b)) - progress(a, n(a)) || a.i - b.i);
    const k = list.indexOf(me), mine = me ? n(me) : 0, front = list[k - 1], next = gates[mine % 8], missed = me && mine < ALL && ahead(me, mine) < -0.03;
    return {
      goal: !me ? null : home(me) ? 'You are home! Soak the others' : missed ? 'You missed an arch. Turn around!' : mine === 0 ? 'Push the gas! Two laps' : me.st.drops > 3 ? 'One more splash and you spin!' : k === 0 ? 'You lead! Watch your back' : front && !home(front) ? `Catch ${front.name}!` : 'Drive home!',
      list: list.map((a) => ({ i: a.i, score: home(a) ? ['', '1st', '2nd', '3rd'][home(a)] ?? home(a) + 'th' : `${n(a)}/${ALL}` })),
      banner: mine === 9 ? { text: 'Final lap!', tone: 'accent' } : null,
      marks: me && mine < ALL ? [{ id: 'arch', x: next.x, y: me.y + 7.5, z: next.z, icon: 'flag', color: mine === ALL - 1 ? '#ffd21f' : '#fff5d9', label: mine === ALL - 1 ? 'Finish' : next.name, always: true }] : [],
      bars: me && !home(me) ? [{ key: 'soaked', label: 'Soaked', value: me.st.drops, max: SOAKED, tone: me.st.drops > 2 ? 'bad' : 'info' }] : [],
      edge: me?.st.drops > 3 ? 'danger' : null,
    };
  },
};

/** Before the finish the score is the number of arches, the finish adds the bonus of the place. */
const passed = (a, nums) => (nums[a.i] ? ALL : a.st.score);

/** Slots from first to last. */
function ranks(g, list = g.people) {
  const { car, home } = g.e, k = (i) => (home.includes(i) ? 1000 - home.indexOf(i) : progress(g.seat(i).body, car[i]?.[0] ?? 0));
  const value = new Map(list.map((q) => [q.i, k(q.i)]));
  return list.map((q) => q.i).sort((a, b) => value.get(b) - value.get(a) || a - b);
}

function arches(g, q, c, was) {
  const p = q.body, { e } = g, n = c[0], before = ahead(was, n), now = ahead(p, n);
  if (!(before > 0 && now <= 0 && before < 0.5 && now > -0.5)) return;
  const lane = beside(p, arch(n));
  if (abs(lane) > WIDE) return;
  c[0]++;
  q.st.tank = 14; // every arch fills the tank
  g.score(q.i, 1, 'arch');
  if (abs(lane) < MIDDLE) {
    c[3] = 1.2;
    g.pace(q.i, 1.28, 'boost');
    g.fx('sting', 'boost', q.i);
  }
  if (c[0] % 8 === 1 && c[0] > 1) {
    const seconds = g.time - c[5];
    q.stats.rally = max(q.stats.rally, Math.round(seconds));
    if (c[0] < ALL) g.fx('lap', q.i, down(c[0] / 8) + 1);
  }
  if (c[0] % 8 === 1) c[5] = g.time;
  if (c[0] < ALL) return;
  e.home.push(q.i);
  const place = e.home.length;
  g.nums[q.i] = place;
  g.pace(q.i, 1, 'place');
  g.score(q.i, BONUS[place - 1] ?? 1, 'finish');
  g.fx('finish', q.i, place);
  if (place === 1) {
    g.mayor(4);
    g.endIn(12000);
  }
  if (g.people.every((o) => o.local >= 0 || e.home.includes(o.i)) && g.humans > 0) g.endIn(place === 1 ? 6000 : 3500);
}

function spin(g, v, by) {
  const c = g.e.car[v.i];
  c[1] = c[2] = 0;
  g.push(v.i, 6, 0, 0, by);
  v.st.safe = true;
  v.clock.fluff = 3; // dry again after the spin, nobody is spun twice in a row
  g.fx('sting', 'spin', v.i, by);
  const o = g.seat(by);
  if (o) o.stats.ducks++;
  v.stats.ducked++;
}

/** In the sea, on the wrong way, behind the arch or stuck at a tree for three seconds: the Mayor's crane puts the car back. */
function lost(g, q, c, dt) {
  const p = q.body, a = at(p), rest = ahead(p, c[0]), road = route(a);
  const moved = q.last ? hypot(p.x - q.last.x, p.z - q.last.z) : 9;
  if (!q.last || moved > 2.5) q.last = { x: p.x, z: p.z, t: g.time };
  const wrong = abs(beside(p, a)) > 11 || floor(p.x, p.z) < 0.2 || rest < -0.02 || cos(p.yaw - road.yaw) < -0.35, stuck = g.time - q.last.t > LOST && g.time > 4;
  c[4] = wrong ? c[4] + dt : max(0, c[4] - dt * 2);
  if (c[4] < LOST && !stuck) return;
  c[4] = 0;
  const spot = rest < 0 ? arch(c[0]) - 0.07 : a, lane = [2, -2, 0].find((l) => { const s = route(spot, l); return !g.people.some((o) => o !== q && far(s, o) < 5); }) ?? 2, s = route(spot, lane);
  g.place(q.i, s.x, s.z, s.yaw);
  q.last = q.road = null;
  c[3] = 1.2;
  g.pace(q.i, 1.28, 'boost');
}
