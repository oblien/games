// Splash War: two teams, three fountains, one bridge. Stand at a fountain to turn it. All three at once is a FLOOD.
import { FOUNTAINS } from '../core/sites.js';
import { river } from '../rules/island.js';
import { far, sides, ranking, board, prey, shop, trick, mood, clamp, angle, NONE } from './tools.js';

const { abs, hypot, max, min } = Math;
const REACH = 3.2, ALONE = 2.5, PAIR = 1.6, GOAL = 150;
const PODS = [[-3.5, 9.5], [17.5, 0.8], [2.2, 1.8], [18.8, 9.2], [-19, 10], [34, 1]];
/** Where a thrown duck gets wet: the creek north and south of the bridge. */
const SPOTS = [-9, -5, -1.5, 11, 14, 17].map((z) => ({ x: river(z), z }));

const inside = (q, f) => q.here && !q.st.out && q.st.form === 'traveller' && q.st.holder === NONE && abs(q.body.y - f.y) < 2.7 && far(q, f) < REACH;
const wet = (g, x, z) => abs(z - 5) > 1.9 && g.ground(x, z, 1) < -0.3;

/** @type {import('../core/types.js').EventDef} */
export default {
  id: 'splashwar',
  camera: { distance: 7.5, pitch: 0.42, fov: 58 },

  setup(g) {
    const team = sides(g), nth = [0, 0, 0];
    g.doc.starts = g.doc.who.map((i) => {
      const t = team[i] ?? 1, k = nth[t]++, west = t === 1;
      return { x: west ? -17 - (k % 2) * 1.6 : 32 + (k % 2) * 1.6, z: 2.4 + k * 1.9, yaw: west ? Math.PI / 2 : -Math.PI / 2 };
    });
    g.doc.clear = [...FOUNTAINS.map((f) => [f.x, f.z, 5]), [8, 5, 12]];
    // f: [entity id, team, progress, team that turns it]. flood: team that owns all three.
    g.e.f = FOUNTAINS.map((f) => [g.spawn('fountain', { x: f.x, y: f.y, z: f.z }).id, 0, 0, 0]);
    Object.assign(g.e, { s: [0, 0], beat: 1, flood: 0, floods: [0, 0] });
    g.nums.push(0, 0, 0, 0);
  },
  start(g) {
    g.pods(PODS);
    g.ents('pod').forEach((e, k) => (e.side = k < 4 ? 0 : k - 3));
  },
  step(g, dt) {
    const { e } = g;
    let busy = 0;
    e.f.forEach((f, k) => {
      const place = FOUNTAINS[k], ent = g.ent(f[0]), here = g.people.filter((q) => inside(q, place)), n = [0, 0, 0];
      for (const q of here) n[q.st.team]++;
      const t = n[1] && n[2] ? 0 : n[1] ? 1 : n[2] ? 2 : 0;
      if (t && f[1] !== t) {
        if (f[3] !== t) (f[2] = 0), (f[3] = t);
        f[2] += dt / (n[t] > 1 ? PAIR : ALONE);
        ent.owner = here.find((q) => q.st.team === t).i;
        if (f[2] >= 1) {
          Object.assign(f, { 1: t, 2: 0, 3: 0 });
          for (const q of here) g.score(q.i, 5, 'fountain');
          g.fx('team', t, 5, 'fountain');
          g.fx('sting', 'turn', t, k);
        }
      } else if (!n[1] || !n[2]) f[2] = max(0, f[2] - dt * 0.6);
      if (n[1] && n[2]) busy |= 1 << k;
      if (!f[2]) (f[3] = 0), (ent.owner = NONE);
      ent.state = f[1];
      ent.value = clamp(f[2] * 255, 0, 255);
    });
    g.nums[3] = busy;

    const flood = e.f.every((f) => f[1] && f[1] === e.f[0][1]) ? e.f[0][1] : 0;
    if (flood && flood !== e.flood) {
      g.fx('sting', 'flood', flood);
      e.floods[flood - 1]++;
    }
    e.flood = flood;
    if ((e.beat -= dt) <= 0) {
      e.beat += 1;
      for (const t of [1, 2]) {
        const own = e.f.filter((f) => f[1] === t).length;
        e.s[t - 1] += (own === 3 ? 6 : own) * (g.golden ? 2 : 1);
      }
      // Whoever guards a fountain works for the team.
      for (const [k, f] of e.f.entries()) for (const q of g.people) if (f[1] && q.st.team === f[1] && inside(q, FOUNTAINS[k]) && ++q.guard >= 3) (q.guard = 0), g.score(q.i, 1, 'guard');
    }
    for (const q of g.people) q.guard ??= 0;
    // The side that is far behind gets its own pods back sooner.
    const behind = e.s[0] - e.s[1] > 25 ? 2 : e.s[1] - e.s[0] > 25 ? 1 : 0;
    for (const p of g.ents('pod')) p.back = p.side && p.side === behind ? 5 : 9;
    Object.assign(g.nums, { 0: e.s[0], 1: e.s[1], 2: flood });
    if (max(...e.s) >= GOAL) g.endIn(900);
  },
  ducked(g, q, by) {
    if (by && by.st.team !== q.st.team) g.score(by.i, 2, 'duck');
  },
  /** A rival in the creek is worth three. */
  landed(g, q, x, z, by) {
    const h = g.seat(by);
    if (!h || h.st.team === q.st.team || !(q.body.wet || wet(g, x, z))) return;
    g.score(by, 3, 'creek');
    g.e.s[h.st.team - 1] += g.golden ? 6 : 3;
    g.fx('team', h.st.team, 3, 'creek');
    if (g.rnd.chance(0.5)) g.mayor(g.rnd.chance(0.6) ? 1 : 13, g.rnd.chance(0.6) ? q.i : by);
  },

  think(g, q, dt) {
    const m = g.mind(q.i), p = q.body, k = mood(g, q, dt);
    if (q.st.form === 'duck') {
      const v = m.foe();
      if (v && far(q, v) < 9) m.flee(v.body.x, v.body.z, { dry: true });
      else m.wander(p.x, p.z, 4, { dry: true });
      return m.want;
    }
    if (q.st.carry) return carry(g, q, m);
    // A ducked rival at arm's length is an invitation, for the cheeky ones.
    const greed = { sleepy: 0.15, cheerful: 0.4, feisty: 0.75 }[g.mood] ?? 0.4;
    if (m.eager === undefined || m.often(5)) m.eager = m.rnd() < greed;
    const duck = m.eager && g.people.find((o) => o.st.team !== q.st.team && o.st.form === 'duck' && o.st.holder === NONE && far(q, o) < 5 && !(o.freed > g.now - 6000));
    if (duck) {
      m.go(duck.body.x, duck.body.z, { stop: 1.2 });
      if (far(q, duck) < 1.7) m.grab();
      return m.want;
    }
    if (m.goal === undefined || m.often(1.5)) m.goal = choose(g, q, m);
    const f = FOUNTAINS[m.goal], here = far(q, f) < 2.4, foe = prey(g, q, 17);
    if (!here && shop(g, q, 5, { dry: true })) void 0;
    else if (here) {
      if (m.goal === 1) m.wander(f.x, f.z, 1.6, { pace: 0.6 * k, inside: (x, z) => abs(z - 5) < 1.55 });
      else m.wander(f.x, f.z, 2.3, { pace: 0.7 * k });
    } else walk(m, q, f.x, f.z, k);
    if (foe) {
      m.shoot(foe);
      trick(g, q, foe);
      if (here && m.often(2.2) && p.grounded) m.want.jump = true;
    }
    return m.want;
  },

  result(g) {
    const { s } = g.e, best = s[0] === s[1] ? 0 : s[0] > s[1] ? 1 : 2;
    const rows = ranking(g).sort((a, b) => (g.seat(b.i).st.team === best) - (g.seat(a.i).st.team === best) || b.points - a.points);
    for (const r of rows) r.place = !best || g.seat(r.i).st.team === best ? 1 : 2;
    const teams = [1, 2].map((team) => ({ team, points: s[team - 1] })).sort((a, b) => b.points - a.points);
    return { rows, teams, note: best ? undefined : 'draw' };
  },

  hud(v) {
    const { me, nums } = v, mine = me?.st.team ?? 1, f = v.ents.filter((e) => e.kind === 'fountain').sort((a, b) => a.x - b.x), flood = nums[2] ?? 0;
    const at = me && f.findIndex((e) => far(me, e) < REACH && abs(me.y - e.y) < 2.7), here = f[at], duck = me?.st.form === 'duck', blocked = here && (nums[3] >> at) & 1;
    const lost = f.filter((e) => e.state !== mine), next = me && [...lost].sort((a, b) => far(me, a) - far(me, b))[0];
    let goal = 'Hold all three!';
    if (duck) goal = me.st.holder !== NONE ? 'Uh-oh. Hold your breath!' : 'Quack! Dry off, then run';
    else if (me?.st.carry) goal = 'Throw the duck in the creek!';
    else if (blocked) goal = 'Soak them out of here!';
    else if (here && here.state !== mine) goal = 'Stay! It is turning';
    else if (flood && flood !== mine) goal = 'Break the flood! Take one';
    else if (lost.length) goal = lost.length === 3 ? 'Take a fountain!' : 'Take the next fountain!';
    return {
      goal,
      teams: [1, 2].map((team) => ({ team, score: nums[team - 1] ?? 0, max: GOAL })),
      list: board(v),
      banner: flood ? { text: flood === mine ? 'FLOOD! Double points!' : 'They flood us!', tone: flood === mine ? 'good' : 'bad' } : null,
      marks: f.map((e, k) => ({ id: 'f' + k, x: e.x, y: e.y + 3.4, z: e.z, icon: 'drop', color: ['#d8d2c0', '#ffa51f', '#1c8fe3'][e.state] ?? '#d8d2c0', label: e === next && !duck ? FOUNTAINS[k].name : undefined, always: e === next && !here })),
      bars: here && here.state !== mine && !duck ? [{ key: 'turn', label: blocked ? 'Blocked!' : 'Turning', value: blocked ? 0 : here.value, max: 255, tone: blocked ? 'bad' : 'good' }] : [],
      edge: flood ? (flood === mine ? 'gold' : 'danger') : null,
    };
  },
};

/* ------------------------------------------------------------- the Locals */

const bank = (p) => (p.x < river(p.z) ? -1 : 1);
const onDeck = (p) => abs(p.z - 5) < 1.9 && p.x > 1 && p.x < 18.6 && p.y > 0.6;
/** Over the bridge, not through the water. Whoever is wet already swims to the nearest side. */
function walk(m, q, x, z, pace = 1) {
  const p = q.body;
  if (p.wet) return m.go(river(p.z) + bank(p) * 8, p.z, { pace: 1 });
  if (onDeck(p)) return m.go(x, clamp(z, 4, 6), { pace, stop: 0.8 });
  if (bank(p) !== bank({ x, z }) || onDeck({ x, z, y: 2 })) {
    const gate = bank(p) < 0 ? 0.4 : 19.2;
    if (hypot(p.x - gate, p.z - 5) > 1.4) return m.go(gate, 5, { pace, dry: true, stop: 0.3 });
  }
  return m.go(x, z, { pace, dry: !onDeck({ x, z, y: 2 }), stop: 0.8 });
}
/** The fountain that needs this Local most: near, not ours, not crowded with friends. */
function choose(g, q, m) {
  const t = q.st.team;
  let best = 1, least = 1e9;
  FOUNTAINS.forEach((f, k) => {
    const own = g.e.f[k][1] === t, turning = own && g.e.f[k][2] > 0.05;
    const mates = g.people.filter((o) => o !== q && o.st.team === t && (o.local >= 0 ? g.mind(o.i).goal === k : far(o, f) < 5)).length;
    const foes = g.people.filter((o) => o.st.team !== t && far(o, f) < 7).length;
    const cost = far(q, f) + mates * 15 + (own && !turning ? (foes ? 8 : 30) : 0) - (m.goal === k ? 5 : 0) - (g.e.flood && g.e.flood !== t ? foes * -4 : 0) + m.rnd() * 5;
    if (cost < least) (least = cost), (best = k);
  });
  return best;
}
/** Two seconds to find some water. */
function carry(g, q, m) {
  const p = q.body, s = SPOTS.reduce((a, b) => (hypot(a.x - p.x, a.z - p.z) < hypot(b.x - p.x, b.z - p.z) ? a : b)), d = hypot(s.x - p.x, s.z - p.z);
  m.want.aim = angle(p, s);
  if (d > 9.4) m.go(s.x, s.z, { dry: true });
  else if (d > 5 || d < 3) (m.want.yaw = m.want.aim), m.grab();
  else m.go(p.x - (s.x - p.x), p.z - (s.z - p.z), { dry: true });
  return m.want;
}
