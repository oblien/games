// CORE. The six big moves, one per villager. Numbers in BIG (data/villagers.js), start with big(), the rest happens in the steps here.
import { BODY } from '../data/rules.js';
import { BIG, VILLAGERS } from '../data/villagers.js';
import { BEAST_OF_BURDEN, clearLoad, count, free, knock, mode, putDown, spawnItem, spill } from './acts.js';
import { hitBeast, newDog } from './beasts.js';
import { WHO } from './ground.js';
import { homeOf } from './score.js';

const r2 = (v) => Math.round(v * 100) / 100;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const nearest = (list, p, range, ok = () => true) => {
  let best = null, d0 = range;
  for (const o of list) {
    const d = dist(o, p);
    if (d < d0 && o !== p && ok(o)) (d0 = d), (best = o);
  }
  return best;
};

/** @type {Record<string, (g:any, b:any) => boolean>} false: no target, nothing happens and nothing is spent */
const START = {
  /** Homes in on the nearest rival, or a wolf when no rival is around. Houses stop it. */
  slipper(g, b) {
    const N = BIG.slipper, rival = nearest(g.m.bodies, b, N.range, (o) => !g.sameSide(o, b) && o.mode !== 'lifted' && g.now >= o.safeAt), wolf = rival ? null : nearest(g.m.beasts, b, N.range, (w) => w.kind === 'wolf' || w.kind === 'grey');
    const to = rival ?? wolf;
    if (to) b.yaw = Math.atan2(to.x - b.x, to.z - b.z);
    spawnItem(g, 'slipper', b.x + Math.sin(b.yaw) * 0.5, b.z + Math.cos(b.yaw) * 0.5, { up: 1.3, vx: Math.sin(b.yaw) * N.speed, vz: Math.cos(b.yaw) * N.speed, by: b.id, prey: rival ? rival.id : wolf ? BEAST_OF_BURDEN + wolf.id : -1, until: g.now + N.lifeMs, yaw: b.yaw });
    mode(g, b, 'throw', 260);
    return true;
  },
  /** Up you go: a rival, else Bato, else a mate who wants to fly */
  lift(g, b) {
    const N = BIG.lift, ok = (o) => o.mode !== 'lifted' && o.mode !== 'float' && o.mode !== 'air' && o.load !== 'body';
    const rival = nearest(g.m.bodies, b, N.reach, (o) => !g.sameSide(o, b) && ok(o) && g.now >= o.safeAt), ram = rival ? null : nearest(g.m.animals, b, N.reach + 0.5, (a) => a.kind === 'bato' && !a.held && a.mode !== 'carried' && a.mode !== 'air');
    const mate = rival || ram ? null : nearest(g.m.bodies, b, N.reach, (o) => ok(o) && free(o));
    const who = rival ?? ram ?? mate;
    if (!who) return false;
    putDown(g, b, true);
    if (ram) Object.assign(ram, { mode: 'carried', by: b.id, vx: 0, vz: 0, vy: 0, fold: -1, last: b.id, lastAt: g.now });
    else {
      spill(g, who);
      mode(g, who, 'lifted', 9000);
      who.work = { k: 'lifted', id: b.id, n: 0, at: g.now };
      Object.assign(who, { vx: 0, vz: 0, vy: 0, next: null });
    }
    Object.assign(b, { load: 'body', n: 1, ids: [ram ? BEAST_OF_BURDEN + ram.id : who.id], keep: 0 });
    b.liftAt = g.now;
    return true;
  },
  dash(g, b) {
    mode(g, b, 'dash', BIG.dash.ms);
    return true;
  },
  /** Šarko drives the eight nearest sheep home */
  dog(g, b) {
    const N = BIG.dog, p = homeOf(g, b);
    const herd = g.m.animals.filter((a) => a.kind !== 'bato' && !a.held && !['carried', 'lost', 'drag', 'air', 'sleep', 'float', 'tug', 'hop'].includes(a.mode) && a.fold !== p && dist(a, b) < N.range).sort((a, c) => dist(a, b) - dist(c, b)).slice(0, N.sheep);
    if (!herd.length) return false;
    for (const a of herd) Object.assign(a, { mode: 'follow', dog: b.id, goal: p, goalUntil: g.now + N.ms, until: g.now + 500 });
    newDog(g, b, p);
    mode(g, b, 'wave', 420);
    return true;
  },
  salt(g, b) {
    throwSalt(g, b);
    mode(g, b, 'throw', 260);
    return true;
  },
  gusle(g, b) {
    mode(g, b, 'play', BIG.gusle.windMs + 900);
    b.work = { k: 'gusle', at: g.now, n: 0 };
    return true;
  },
};
/** A salt block flies where b looks. Every sheep within 9 m wants it for 5 s after it has landed. */
export function throwSalt(g, b) {
  const N = BIG.salt, t = 0.7, v = N.far / t;
  return spawnItem(g, 'salt', b.x + Math.sin(b.yaw) * 0.4, b.z + Math.cos(b.yaw) * 0.4, { up: 1.5, vx: Math.sin(b.yaw) * v, vz: Math.cos(b.yaw) * v, vy: BODY.gravity * t * 0.5 - 1.5 / t, by: b.id, until: g.now + t * 1000 + N.ms });
}

/** The BIG button */
export function big(g, b) {
  if (g.now < b.bigAt) return;
  const { id, cooldownMs } = VILLAGERS[b.v].big;
  if (!START[id](g, b)) return;
  b.bigAt = g.now + cooldownMs;
  count(b, 'bigs');
  g.emit('big', { b: b.id, id, x: r2(b.x), z: r2(b.z), yaw: r2(b.yaw) });
}
/** Somebody in Petar's arms taps: three times and Petar loses his grip. */
export function breakFree(g, b) {
  const by = g.m.bodies.find((o) => o.load === 'body' && o.ids[0] === b.id);
  if (!b.work || !by || g.now - b.work.at < 150) return;
  if (++b.work.n < BIG.lift.taps) return;
  spill(g, by);
  mode(g, by, 'stumble', 600);
  g.emit('stumble', { t: by.id, x: r2(by.x), z: r2(by.z) });
}
/** Once per step: whoever is carried stays on the shoulders, musicians play. */
export function stepBig(g, dt, thrown) {
  const { m, now } = g;
  for (const b of m.bodies) {
    if (b.load === 'body') {
      const id = b.ids[0], who = id === undefined ? null : id >= BEAST_OF_BURDEN ? g.animal(id - BEAST_OF_BURDEN) : g.body(id);
      if (!who || (id >= BEAST_OF_BURDEN ? who.mode !== 'carried' : who.mode !== 'lifted')) {
        clearLoad(b);
        continue;
      }
      Object.assign(who, { x: b.x, z: b.z, up: 1.35, yaw: b.yaw + 1.57, vx: b.vx, vz: b.vz });
      if (id < BEAST_OF_BURDEN && (!who.seat || who.nap) && g.rng.chance(dt * (who.level === 'champion' ? 2.2 : 1.1))) breakFree(g, who);
      if (b.load === 'body' && now - (b.liftAt ?? (b.liftAt = now)) > BIG.lift.holdMs && free(b)) thrown(g, b);
    } else if (b.mode === 'lifted' && !m.bodies.some((o) => o.load === 'body' && o.ids[0] === b.id)) Object.assign(b, { mode: 'air', vx: 0, vz: 0, vy: 0, until: now, work: null, prog: 0 });
    if (b.work?.k === 'gusle' && b.mode === 'play') {
      if (b.work.n || now - b.work.at < BIG.gusle.windMs) continue;
      b.work.n = 1;
      for (const t of m.bodies) {
        if (g.sameSide(t, b) || t === b || dist(t, b) > BIG.gusle.range || now < t.safeAt || ['air', 'down', 'lifted', 'float', 'slide', 'tug', 'dash', 'play'].includes(t.mode)) continue;
        mode(g, t, 'dance', BIG.gusle.ms);
        t.safeAt = 0;
      }
      for (const w of m.beasts) if ((w.kind === 'wolf' || w.kind === 'grey') && dist(w, b) < BIG.gusle.range + 1) Object.assign(w, { mode: 'flinch', until: now + (w.kind === 'grey' ? 1500 : BIG.gusle.ms) });
    }
  }
}
/** The slipper turns towards its prey. @returns {boolean} true while it flies */
export function flySlipper(g, i, dt) {
  const N = BIG.slipper, { now } = g, by = g.body(i.by), beast = i.prey >= BEAST_OF_BURDEN, prey = i.prey < 0 ? null : beast ? g.m.beasts.find((w) => w.id === i.prey - BEAST_OF_BURDEN) : g.body(i.prey);
  let yaw = Math.atan2(i.vx, i.vz);
  if (prey) {
    const d = Math.atan2(Math.sin(Math.atan2(prey.x - i.x, prey.z - i.z) - yaw), Math.cos(Math.atan2(prey.x - i.x, prey.z - i.z) - yaw));
    yaw += Math.max(-N.turn * dt, Math.min(N.turn * dt, d));
  }
  i.vx = Math.sin(yaw) * N.speed;
  i.vz = Math.cos(yaw) * N.speed;
  i.x += i.vx * dt;
  i.z += i.vz * dt;
  i.yaw += dt * 20;
  const miss = now >= i.until || g.ground.push(i, 0.25, WHO.air, g.moving);
  let target = null;
  for (const t of g.m.bodies) if (t !== by && t.mode !== 'lifted' && !(by && g.sameSide(t, by)) && Math.hypot(t.x - i.x, t.z - i.z) < 0.8) target = t;
  if (target && knock(g, target, i.vx, i.vz, { by, why: 'slipper', far: 2, downMs: BIG.slipper.downMs, big: true })) {
    count(target, 'slippers');
    g.emit('slipper', { b: i.by, t: target.id });
  } else if (beast && prey && Math.hypot(prey.x - i.x, prey.z - i.z) < 0.9) {
    hitBeast(g, by, prey, 'slipper');
    g.emit('slipper', { b: i.by, t: null });
  } else if (miss) g.emit('slipper', { b: i.by, t: null });
  else return true;
  // It drops and Baba gets it back later.
  Object.assign(i, { kind: 'slipper', prey: -2, vx: i.vx * -0.12, vz: i.vz * -0.12, vy: 2, until: now + 1800 });
  return false;
}
