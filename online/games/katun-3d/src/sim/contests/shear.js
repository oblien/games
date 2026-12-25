// Shear Derby. One giant ewe per house, and she does not like it. Hold USE beside her, run after her, do not shear the neighbours' one.
import { contest } from '../../data/contests.js';
import { ANIMALS } from '../../data/rules.js';
import { free } from '../acts.js';
import { newAnimal } from '../state.js';
import { face, go, push, still, tap } from '../bots/steer.js';

const RULE = contest('shear'), REACH = 2.5, FAR = 5.4, BOLT = 7.2;
/** Held milliseconds a house needs. The same for a pair and for three. */
const need = (g, h) => (RULE.needMs * Math.max(1, g.m.bodies.filter((b) => b.house === h && !b.temp).length)) / 2;
/** Fractions of a twelfth live in the handle: shared facts only change when a tuft falls */
const memory = (g, c) => {
  if (g.shears?.seg !== g.m.seg) g.shears = { seg: g.m.seg, cut: c.data.ewes.map((e) => ((12 - e.wool) / 12) * need(g, e.h)), to: [], beat: [] };
  return g.shears;
};

export const shear = {
  id: 'shear',
  enter(g, c) {
    const { floor } = g.ground.map, { m } = g, used = new Set(), ewes = [];
    for (let h = 0; h < m.houses; h++) {
      const all = m.animals.filter((a) => a.kind === 'ewe' && !used.has(a.id) && a.mode !== 'lost'), own = all.filter((a) => a.fold >= 0 && m.homes[a.fold].house === h);
      const a = own.find((x) => !x.shorn) ?? own[0] ?? all.find((x) => x.collar === h + 1) ?? all.find((x) => x.fold < 0) ?? all[0];
      if (!a) continue;
      used.add(a.id);
      const w = (h / m.houses) * 6.283 + 0.6, r = m.houses > 1 ? 2.9 : 0;
      ewes.push({ h, a: a.id, wool: 12, bx: Math.round(a.x * 10) / 10, bz: Math.round(a.z * 10) / 10 });
      Object.assign(a, { x: floor.x + Math.sin(w) * r, z: floor.z + Math.cos(w) * r, yaw: w + 1.6, held: true, mode: 'stare', by: null, up: 0, full: false });
      m.bodies.filter((b) => b.house === h).forEach((b, i, own2) => {
        const s = w + (i - (own2.length - 1) / 2) * 0.55;
        Object.assign(b, { x: floor.x + Math.sin(s) * (r + 2.5), z: floor.z + Math.cos(s) * (r + 2.5), yaw: s + Math.PI });
      });
    }
    c.data = { ewes };
    c.run = {};
    g.shears = null;
  },
  go() {},
  step(g, c, dt) {
    const mem = memory(g, c), { floor } = g.ground.map;
    c.data.ewes.forEach((e, i) => {
      const a = g.animal(e.a);
      if (!a) return;
      a.held = true;
      const beat = Math.floor((g.now - c.t0 + i * 260) / RULE.boltMs);
      if (e.wool > 0 && beat !== mem.beat[i]) {
        if (mem.beat[i] !== undefined) {
          // A hop of about three metres, away from the shearers, never off the floor
          let best = null, score = -1e9;
          for (let k = 0; k < 7; k++) {
            const w = g.rng() * 6.283, r = g.rng.range(2.3, 3.5), x = a.x + Math.sin(w) * r, z = a.z + Math.cos(w) * r;
            if (Math.hypot(x - floor.x, z - floor.z) > FAR) continue;
            const s = Math.min(...g.m.bodies.map((b) => Math.hypot(b.x - x, b.z - z))) - c.data.ewes.reduce((n, o) => n + (o !== e && Math.hypot(g.animal(o.a).x - x, g.animal(o.a).z - z) < 2.2 ? 3 : 0), 0);
            if (s > score) {
              score = s;
              best = { x, z };
            }
          }
          mem.to[i] = best;
          if (best) g.emit('contest', { what: 'bolt', h: e.h, a: e.a });
        }
        mem.beat[i] = beat;
      }
      const to = mem.to[i];
      if (to) {
        const dx = to.x - a.x, dz = to.z - a.z, d = Math.hypot(dx, dz), v = BOLT * dt;
        a.mode = 'flee';
        a.yaw = Math.atan2(dx, dz);
        a.x += d > v ? (dx / d) * v : dx;
        a.z += d > v ? (dz / d) * v : dz;
        if (d <= v) mem.to[i] = null;
      } else a.mode = e.wool > 0 ? 'stare' : 'graze';
      if (e.wool <= 0) return;
      for (const b of g.m.bodies) {
        if (b.house !== e.h || !(b.input.hold & 1) || !(free(b) || b.mode === 'shear') || Math.hypot(a.x - b.x, a.z - b.z) > REACH) continue;
        b.mode = 'shear';
        b.until = g.now + 120;
        b.yaw = Math.atan2(a.x - b.x, a.z - b.z);
        b.vx = b.vz = 0;
        b.prog = 1 - e.wool / 12;
        mem.cut[i] += dt * 1000;
        mem.by ??= {};
        mem.by[b.id] = (mem.by[b.id] ?? 0) + dt;
      }
      const wool = Math.max(0, 12 - Math.floor((mem.cut[i] / need(g, e.h)) * 12 + 1e-6));
      if (wool !== e.wool) {
        c.data.ewes = c.data.ewes.map((o) => (o === e ? { ...e, wool } : o));
        if (!wool) {
          g.emit('contest', { what: 'bare', h: e.h });
          c.done = true;
        }
      }
    });
  },
  press: (g, c, b, verb) => verb === 'use',
  score(g, c) {
    const cut = g.shears?.seg === g.m.seg ? g.shears.cut : [];
    return g.m.houseList.slice(0, g.m.houses).map((_, h) => {
      const i = c.data.ewes.findIndex((e) => e.h === h);
      return i < 0 ? 0 : Math.min(1, (cut[i] ?? 0) / need(g, h) || (12 - c.data.ewes[i].wool) / 12);
    });
  },
  hero: (g, c, h) => g.m.bodies.filter((b) => b.house === h).sort((a, b) => (g.shears?.by?.[b.id] ?? 0) - (g.shears?.by?.[a.id] ?? 0))[0],
  exit(g, c) {
    for (const e of c.data.ewes) {
      const a = g.animal(e.a);
      if (!a) continue;
      const fresh = newAnimal({ until: g.now + 1500 });
      Object.assign(a, { x: e.bx, z: e.bz, up: 0, vx: 0, vz: 0, mode: 'graze', until: fresh.until, held: false, fold: g.ground.foldAt(e.bx, e.bz), foldAt: g.now, shorn: a.shorn || e.wool <= 3 });
    }
    g.shears = null;
  },
  bot(g, c, b, mind, L) {
    const e = c.data.ewes.find((o) => o.h === b.house), a = e && g.animal(e.a);
    if (!a) return still(b);
    const d = Math.hypot(a.x - b.x, a.z - b.z);
    // A rival in the way of the shears
    const r = g.now >= b.shoveAt && g.now > (mind.ringAt ?? 0) && g.m.bodies.find((o) => o.house !== b.house && o.mode === 'shear' && g.now > o.safeAt && Math.hypot(o.x - b.x, o.z - b.z) < 2.2);
    if (r) {
      if (!face(b, r.x, r.z, 0.93)) return;
      mind.ringAt = g.now + 2600;
      if (g.rng.chance(L.shove * 0.6)) return void tap(g, b, 'shove', 300);
    }
    if (d > REACH - 0.35) {
      // It takes a moment to notice that she is gone
      if (!mind.gone) mind.gone = g.now + 160 + L.react * 0.7;
      if (g.now >= mind.gone) push(b, a.x, a.z, L.speed);
      else still(b);
      return;
    }
    mind.gone = 0;
    still(b, 1);
  },
};
export { go, ANIMALS };
