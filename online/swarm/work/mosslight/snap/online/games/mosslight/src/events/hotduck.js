// Hot Duck: a golden duck sits on somebody's head. Touch a friend to pass it on. Bang.
// The complete example of an event: read this one first. g.e holds plain JSON and entity ids, so it survives a change of host.
import { SITES } from '../core/sites.js';
import { LOCK, NOBODY } from '../core/protocol.js';
import { near } from './tools.js';

const PAD = SITES.lily, TOUCH = 2, SWELL = 4;
const inside = (r) => (x, z) => Math.hypot(x - PAD.x, z - PAD.z) < r;

/** @type {import('../core/types.js').EventDef} */
export default {
  id: 'hotduck',
  camera: { distance: 12, pitch: 0.78, fov: 52 },
  pranks: ['honey', 'horn', 'swap'],

  setup(g) {
    const n = g.all.length;
    g.doc.starts = near.circle(PAD, n, 6.5, g.rnd() * 6);
    g.doc.clear = [[PAD.x, PAD.z, PAD.r + 3]];
    Object.assign(g.e, { ducks: [], order: [] });
    g.nums[0] = n;
    for (const q of g.all) g.lock(q.i, LOCK.fire | LOCK.fly);
  },
  start(g) {
    g.pods(near.circle(PAD, 4, 8).map((p) => [p.x, p.z]));
    newDucks(g);
  },
  step(g, dt) {
    const alive = g.people;
    g.nums[0] = alive.length;
    for (const d of [...g.e.ducks]) {
      const q = g.seat(d.i), ent = g.ent(d.id);
      d.fuse -= dt;
      d.wait = Math.max(0, d.wait - dt);
      ent.state = d.fuse < SWELL ? 1 : 0;
      ent.value = d.fuse < SWELL ? Math.min(255, (1 - d.fuse / SWELL) * 255) : 0;
      if (!q || q.st.out || !q.here) {
        d.i = g.rnd.pick(alive)?.i ?? d.i;
        ent.owner = d.i;
        continue;
      }
      g.pace(d.i, alive.length <= 3 ? 1.25 : 1.15);
      if (d.fuse <= 0) {
        bang(g, d);
        continue;
      }
      const v = g.near(q.body.x, q.body.z, TOUCH).find((o) => o !== q && !(o.i === d.from && d.wait > 0) && Math.abs(o.body.y - q.body.y) < 1.9 && !g.e.ducks.some((x) => x.i === o.i));
      if (v && d.lock <= 0) {
        g.pace(d.i);
        Object.assign(d, { from: d.i, i: v.i, wait: 0.8, lock: 0.25 });
        ent.owner = v.i;
        g.fx('sting', 'pass');
      }
      d.lock = Math.max(0, d.lock - dt);
    }
    // Out means heckler: swim around, hop on, quack. Survivors next to you get slow for a moment.
    for (const h of g.all) {
      if (!h.st.out || h.st.form !== 'heckler') continue;
      h.quack = Math.max(0, (h.quack ?? 0) - dt);
      if (h.local >= 0 && !h.quack && g.near(h.body.x, h.body.z, 3.5).length) quack(g, h);
    }
    for (const q of alive) if (q.slow > 0 && (q.slow -= dt) <= 0) g.pace(q.i, 1, 'quack');
    if (alive.length <= 1) g.endIn(1200);
  },
  /** Hecklers quack with the big button: net.act('event', { quack: true }). */
  action(g, i, data) {
    const q = g.seat(i);
    if (data?.quack && q?.st.form === 'heckler' && !q.quack) quack(g, q);
  },
  leave: (g, q) => !q.st.out && g.e.order.push(q.i),

  think(g, q) {
    const m = g.mind(q.i), mine = g.e.ducks.find((d) => d.i === q.i);
    if (mine) {
      const v = m.foe((o) => o.i !== mine.from || mine.wait <= 0);
      if (v) m.go(v.body.x, v.body.z, { stop: 0.2, inside: inside(PAD.r - 0.4) });
      if (q.st.prank && m.often(2)) m.prank();
    } else {
      const d = g.e.ducks.map((x) => g.seat(x.i)).sort((a, b) => m.dist(a) - m.dist(b))[0];
      if (d && m.dist(d) < 7) {
        // Run along the rim instead of into the corner.
        const a = Math.atan2(q.body.x - PAD.x, PAD.z - q.body.z), side = Math.sin(a - Math.atan2(d.body.x - PAD.x, PAD.z - d.body.z)) >= 0 ? 1 : -1;
        const to = a + side * 0.7;
        m.go(PAD.x + Math.sin(to) * (PAD.r - 2.2), PAD.z - Math.cos(to) * (PAD.r - 2.2), { inside: inside(PAD.r - 0.6) });
        if (q.st.prank && m.dist(d) < 5 && m.often(1.2)) m.prank();
      } else m.wander(PAD.x, PAD.z, PAD.r - 2, { inside: inside(PAD.r - 0.8) });
    }
    return m.want;
  },
  result(g) {
    // Survivors first, then in reverse order of leaving.
    const last = g.people.map((q) => q.i), order = [...last, ...[...g.e.order].reverse().filter((i) => !last.includes(i))];
    return { rows: order.map((i, k) => ({ i, points: order.length - k, place: last.length > 1 && k < last.length ? 1 : k + 1 })) };
  },
  hud(v) {
    const mine = v.ents.find((e) => e.kind === 'hotduck' && e.owner === v.me?.i), out = v.me?.st.out;
    const foe = mine && v.actors.filter((a) => !a.me && !a.st.out && a.seen).sort((a, b) => dist(a, v.me) - dist(b, v.me))[0];
    return {
      goal: out ? 'You are out. Annoy them!' : mine ? 'Touch somebody!' : 'Run!',
      list: v.actors.filter((a) => a.st.form !== 'watch').sort((a, b) => a.st.out - b.st.out).map((a) => ({ i: a.i, score: a.st.out ? 'out' : '', dead: a.st.out })),
      banner: null,
      edge: mine ? 'danger' : null,
      marks: foe ? [{ id: 'foe', x: foe.x, y: foe.y + 2.4, z: foe.z, icon: 'arrow', color: foe.color, label: foe.name }] : [],
      main: out ? { label: 'Quack', icon: 'duck', send: { quack: true } } : null,
    };
  },
};

const dist = (a, b) => (b ? Math.hypot(a.x - b.x, a.z - b.z) : 0);
function newDucks(g) {
  const want = g.people.length >= 6 ? 2 : 1, free = g.rnd.shuffle(g.people.filter((q) => !g.e.ducks.some((d) => d.i === q.i)));
  while (g.e.ducks.length < want && free.length) {
    const q = free.pop();
    const ent = g.spawn('hotduck', { x: q.body.x, y: q.body.y + 2.2, z: q.body.z, owner: q.i });
    g.e.ducks.push({ i: q.i, id: ent.id, fuse: g.rnd.range(12, 20), from: NOBODY, wait: 0, lock: 0.6 });
  }
}
function bang(g, d) {
  const q = g.seat(d.i), { x, z, y } = q.body;
  g.e.ducks.splice(g.e.ducks.indexOf(d), 1);
  g.remove(g.ent(d.id));
  g.pace(q.i);
  g.fx('bang', q.i, +x.toFixed(1), +z.toFixed(1));
  for (const o of g.near(x, z, 3)) {
    const dx = o.body.x - x, dz = o.body.z - z, l = Math.hypot(dx, dz) || 1;
    if (o !== q) g.push(o.i, (dx / l) * 9, 4, (dz / l) * 9, q.i);
  }
  g.e.order.push(q.i);
  g.out(q.i);
  g.form(q.i, 'heckler', { drops: 0, safe: true });
  g.lock(q.i, LOCK.fire | LOCK.fly | LOCK.grab);
  g.push(q.i, Math.sin(d.fuse * 9) * 6 + (x - PAD.x) * 0.8, 10 - Math.min(4, y), (z - PAD.z) * 0.8, NOBODY);
  if (g.people.length > 1) newDucks(g);
}
function quack(g, h) {
  h.quack = 5;
  g.fx('emote', h.i, 8);
  for (const o of g.near(h.body.x, h.body.z, 4)) {
    g.pace(o.i, 0.7, 'quack');
    o.slow = 0.7;
  }
}
