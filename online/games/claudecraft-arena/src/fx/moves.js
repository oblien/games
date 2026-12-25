// The picture of every button of every class. One entry per ability, with the moments it can have:
//
//   use(k, m)        the button was accepted: wind-up, take-off, muzzle flash
//   blow(k, m)       the moment of the blow, `windup` seconds after the press or when the host says so (whichever comes first, once)
//   shot             name of a projectile in SHOTS
//   hit(k, m)        it reached a body
//   cast(k, m)       a Big One begins, m.time seconds long    casting(k, m, dt) every frame while it runs    done(k, m) it worked
//   ult(k, m)        the ultimate starts       aura(k, m, dt) every frame while it lasts
//
// m is one reused object: { by, to, what, u, foe, x, y, z, yaw, dx, dz, p, step, time }. p is the strength (friends 60%). u and foe are units or null.
import * as THREE from 'three';
import { ABILITIES } from '../data/abilities.js';
import { CLASS_LIGHT, linear, PARTY, R } from './colors.js';
import { CHEST, FEET, ICE, STONE, UP, WEAPON } from './kit.js';
import { B, G, H, N, P } from './recipes.js';

const rad = Math.PI / 180, TAU = Math.PI * 2, rnd = Math.random, between = (a, b) => a + (b - a) * rnd(), spread = (e) => (rnd() * 2 - 1) * e;
const dir = new THREE.Vector3(), from = new THREE.Vector3(), to = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
const GOLD = linear('#ffb938', 1), EMBER = linear('#ff7a2e'), FROST = ICE;
/** Direction along the floor (and a bit up) as a unit vector */
const aim = (m, up = 0) => dir.set(m.dx, up, m.dz).normalize();
/** Adds up time and says how many particles are due: due(state, 'motes', 20, dt) */
export function due(store, key, rate, dt) {
  const v = (store[key] ?? 0) + rate * dt, n = Math.floor(v);
  store[key] = v - n;
  return n;
}

// ---------------------------------------------------------------- pieces that several moves share

/** The arc of a melee weapon in front of a body. side 1: from right to left, -1 back, 0: from above */
function swing(k, m, look, { side = 1, r0 = 1, r1 = 2.4, tilt = 0.25, life = 0.26, from: a0 = -12, to: a1 = 192, bright = 1, delay = 0, ramp = -1, high = 0.55, follow = true, p = m.p, grow = 0.1, squash = 0.92, sweep = 0.38 } = {}) {
  const u = m.u, tall = u ? k.tall(u) : 2, y = (follow ? 0 : m.y) + tall * high, anchor = follow && u ? FEET + m.by : 0, x = follow && u ? 0 : m.x, z = follow && u ? 0 : m.z;
  k.axes(m.yaw);
  if (side) {
    // Plane: right hand and ahead, leaning over so the camera behind sees a wide sickle
    v1.copy(k.right);
    v2.copy(k.ahead);
    v1.y += tilt * side;
    v2.y -= 0.12;
    const s = side > 0 ? 1 : -1;
    k.ribbons.slash(look, life, x + m.dx * 0.25, y, z + m.dz * 0.25, v1, v2, r0, r1, (s > 0 ? a0 : a1) * rad, (s > 0 ? a1 : a0) * rad, { anchor, alpha: p, bright, delay, ramp, grow, squash, sweep });
  } else {
    v1.copy(k.up);
    v2.copy(k.ahead);
    k.ribbons.slash(look, life, x + m.dx * 0.35, y, z + m.dz * 0.35, v1, v2, r0, r1, -40 * rad, 118 * rad, { anchor, alpha: p, bright, delay, ramp, grow, sweep });
  }
}
/** Light gathers at the weapon during a wind-up */
function charge(k, m, ramp, seconds, size = 1) {
  k.sprites.burst(N.mote, 10 * m.p, 0, 0, 0, { anchor: WEAPON + m.by, ramp: R[ramp], k: size, life: Math.max(0.5, seconds / 0.45), alpha: m.p });
  k.sprites.put(N.glow, 0, 0, 0, 0, 0, 0, 0.75 * size, WEAPON + m.by, 0, R[ramp], Math.max(0.6, seconds / 0.4), m.p);
}
/** A flash in the hand that throws */
function muzzle(k, m, ramp, size = 1) {
  const h = k.at(m.by, 'hand', from);
  k.impact(h.x + m.dx * 0.35, h.y, h.z + m.dz * 0.35, R[ramp], { k: 0.62 * size, p: m.p, sparks: 4, dir: aim(m, 0.15), star: N.spike });
}
/** Particles fly along a line, for things that are there at once */
function streaks(k, ax, ay, az, bx, by, bz, ramp, count, p, recipe = N.line) {
  dir.set(bx - ax, by - ay, bz - az);
  const long = dir.length() || 1;
  dir.multiplyScalar(1 / long);
  for (let i = 0; i < count * p; i++) {
    const t = rnd(), v = between(4, 9);
    k.sprites.put(recipe, ax + (bx - ax) * t + spread(0.18), ay + (by - ay) * t + spread(0.18), az + (bz - az) * t + spread(0.18), dir.x * v, dir.y * v, dir.z * v, 1, 0, t * 0.06, R[ramp], 1, p);
  }
}
const chest = (k, slot, out) => k.at(slot, 'chest', out);

/** Lightning from the sky to a point */
export function skyBolt(k, x, z, p = 1, w = 0.26, count = 2, tall = 15, ramp = R.storm) {
  for (let i = 0; i < count; i++) k.ribbons.bolt(B.bolt, 0.26 + i * 0.07, x + spread(3), tall, z + spread(3), x, 0.05, z, w * (1 - i * 0.3), { alpha: p, jag: 0.12, arms: 4, delay: i * 0.05, grow: 0.03, ramp });
  k.shells.put(H.core, x, 0, z, { ramp, alpha: p * 0.55, k: 0.7, life: 0.55 });
}
/** Lightning between two bodies */
export function chainBolt(k, a, b, ramp = R.storm, w = 0.15, p = 1, life = 0.34) {
  chest(k, a, from);
  chest(k, b, to);
  k.ribbons.bolt(B.bolt, life, from.x, from.y, from.z, to.x, to.y, to.z, w, { alpha: p, arc: 0.35, jag: 0.13, arms: 3, ramp, grow: 0.05 });
  k.ribbons.bolt(B.boltThin, life * 0.8, from.x, from.y, from.z, to.x, to.y, to.z, w * 0.5, { alpha: p, arc: 0.6, jag: 0.22, arms: 2, ramp, delay: 0.04 });
  k.impact(to.x, to.y, to.z, ramp, { k: 0.95, p, sparks: 8, star: N.spike });
  k.sprites.burst(N.arc, 3, to.x, to.y, to.z, { ramp, alpha: p });
}
/** Fire that lies on the floor for a moment */
export function floorFire(k, x, z, r, count, p) {
  for (let i = 0; i < count * k.density; i++) {
    const a = rnd() * TAU, d = Math.sqrt(rnd()) * r, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
    k.sprites.put(N.flame, px, k.floor(px, pz) + 0.3, pz, 0, between(0.7, 1.7), 0, between(0.8, 1.3), 0, rnd() * 0.12, -1, 1.1, p);
  }
}

// ---------------------------------------------------------------- the moves

const STRIKE_SIDE = [1, 1, -1, 0];
export const MOVES = {
  // -------------------------------- Warrior: ember, stone and iron
  'warrior.strike': {
    use(k, m) {
      const side = STRIKE_SIDE[m.step] ?? 1, last = m.step === 3;
      swing(k, m, B.ember, { side, r0: 1.05, r1: last ? 2.75 : 2.5, life: last ? 0.32 : 0.27, tilt: side * 0.22, delay: 0.07 });
      swing(k, m, B.steel, { side, r0: 1.7, r1: last ? 2.6 : 2.36, life: last ? 0.28 : 0.23, tilt: side * 0.22, delay: 0.08, bright: 1.15 });
    },
    hit(k, m) {
      const last = m.step === 3;
      k.impact(m.x, m.y, m.z, R.ember, { k: last ? 1.15 : 0.8, p: m.p, sparks: last ? 14 : 8, dir: aim(m, 0.5), ring: last });
      if (last) k.dust(m.x, m.z, 6, 0.7, m.p);
    },
  },
  'warrior.mark': {
    use(k, m) {
      charge(k, m, 'ember', 0.16, 0.8);
      swing(k, m, B.ember, { side: 0, r0: 0.9, r1: 2.7, life: 0.3, delay: 0.1 });
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.ember, { k: 1.1, p: m.p, sparks: 12, dir: aim(m, 0.7), star: N.spike, ring: true });
      k.sprites.burst(N.splinter, 9 * m.p, m.x, m.y, m.z, { dir: aim(m, 0.6), ramp: R.steel, alpha: m.p });
      const near = k.towards(m.x, m.y, m.z, 0.7);
      k.sprites.put(N.broken, near.x, near.y + 0.1, near.z, 0, 0.2, 0, 1, 0, 0, -1, 1, m.p);
    },
  },
  'warrior.smash': {
    use(k, m) {
      charge(k, m, 'ember', 0.35, 1.25);
      swing(k, m, B.ember, { side: 0, r0: 0.9, r1: 3, life: 0.3, delay: 0.24, bright: 1.1 });
    },
    blow(k, m) {
      const { x, z, dx, dz, yaw, p } = m, reach = ABILITIES['warrior.smash'].range, half = (ABILITIES['warrior.smash'].cone * rad) / 2, rgb = k.ground(STONE);
      k.decal(G.crackHot, x + dx * 2, z + dz * 2, 2.1, { rot: yaw, alpha: p });
      k.decal(G.crackHot, x + dx * 4.7, z + dz * 4.7, 2.7, { rot: yaw + 2, delay: 0.08, alpha: p });
      // The floor stands up in rows that run away from the axe
      for (let row = 0; row < 7; row++) {
        const d = 1.2 + row * 0.95, count = [1, 2, 2, 3, 3, 4, 4][row], wait = (d / reach) * 0.17;
        for (let i = 0; i < count; i++) {
          const a = yaw + (count > 1 ? (i / (count - 1) - 0.5) * 2 * half * 0.86 : 0) + spread(0.07), px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
          k.solids.erupt('spike', 'rock', rgb, px, k.floor(px, pz) - 0.06, pz, between(0.55, 0.95) + (row < 2 ? 0.35 : row * 0.05), between(0.9, 1.35), { yaw: a, tilt: between(0.3, 0.6), delay: wait, life: between(0.7, 1.05), glow: 0.9 });
          if (i % 2 === 0) k.puffs.burst(P.dustRing, 2 * p, px, 0.2, pz, { k: 0.75, delay: wait, rgb: k.ground(), alpha: p });
        }
      }
      // Two waves that only run through the cone
      k.axes(yaw);
      for (let i = 0; i < 2; i++) k.ribbons.slash(i ? B.ember : B.steel, 0.34, x, 0.14 + i * 0.05, z, k.right, k.ahead, 0.5, 1.75, (90 - 31) * rad, (90 + 31) * rad, { grow: 3, wide: 1.3, sweep: 0.12, delay: i * 0.06, alpha: p, bright: 1.1 });
      k.impact(x + dx * 1.7, 0.35, z + dz * 1.7, R.ember, { k: 1.5, p, sparks: 18, dir: aim(m, 0.9), star: N.shock });
      k.rubble(x + dx * 2.6, z + dz * 2.6, 9, 1.1, p, { x: dx * 0.6, z: dz * 0.6 }, 0.5);
      k.sprites.burst(N.ember, 12 * p, x + dx * 3, 0.3, z + dz * 3, { k: 1.4 });
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.ember, { k: 1.25, p: m.p, sparks: 10, dir: UP, star: N.spike, ring: true });
    },
  },
  'warrior.big': {
    use(k, m) {
      k.dust(m.x, m.z, 10, 1, m.p);
      k.wave(m.x, m.z, 3, R.ember, { p: m.p, life: 0.35 });
    },
    /** The orc is a storm: two axe discs, a wall of wind, sparks and a ring of dust */
    casting(k, m, dt, s) {
      const { u, p, x, z } = m, spin = (s.spin = (s.spin ?? 0) + dt * 15), y = u.y + k.tall(u) * 0.5;
      s.blades ??= [null, null];
      for (let i = 0; i < 2; i++) {
        let t = s.blades[i];
        if (!t?.on || !t.open) t = s.blades[i] = k.ribbons.trail(i ? B.steel : B.ember, 0.19, { alpha: p * (i ? 0.75 : 1) });
        const a = spin + i * Math.PI, c = Math.cos(a), n = Math.sin(a), h = y + Math.sin(a * 0.5 + i) * 0.22;
        t.add(x + c * 1.5, h, z + n * 1.5, x + c * 4.5, h + 0.12, z + n * 4.5);
      }
      if (due(s, 'wall', 6, dt)) k.shells.put(H.twister, 0, 0.02, 0, { anchor: FEET + m.by, alpha: p });
      for (let i = due(s, 'dust', 26 * k.density, dt); i > 0; i--) {
        const a = rnd() * TAU, d = between(3.4, 4.8);
        k.puffs.put(P.step, x + Math.cos(a) * d, 0.15, z + Math.sin(a) * d, -Math.sin(a) * 5, 0.5, Math.cos(a) * 5, 2, 0, 0, 1, k.ground(), p);
      }
      for (let i = due(s, 'spark', 34 * p, dt); i > 0; i--) {
        const a = spin + spread(0.5) + (i % 2) * Math.PI;
        k.sprites.put(N.spark, x + Math.cos(a) * 4.3, y, z + Math.sin(a) * 4.3, -Math.sin(a) * 8, between(0, 3), Math.cos(a) * 8, 1.2, 0, 0, R.ember, 1, p);
      }
      if (due(s, 'gust', 3, dt)) k.wave(x, z, 5, R.ember, { p: p * 0.7, life: 0.4, from: 2.2, w: 0.3 });
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.ember, { k: 1, p: m.p, sparks: 9, dir: aim(m, 0.4) });
      k.sprites.put(N.slash, m.x, m.y, m.z, 0, 0, 0, 1, 0, 0, R.ember, 1, m.p);
    },
  },
  'warrior.dash': {
    trail: { ramp: 'ember', edge: 'impact', wide: 0.8, dust: 30, lines: 40 },
    use(k, m) {
      k.dust(m.x, m.z, 9, 1, m.p);
      k.impact(m.x, 0.3, m.z, R.ember, { k: 0.9, p: m.p, sparks: 8, dir: aim(m, 0.4), star: N.shock });
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.ember, { k: 1.45, p: m.p, sparks: 16, dir: aim(m, 0.4), star: N.shock, ring: true });
      k.wave(m.x, m.z, 2.6, R.ember, { p: m.p, wall: 0.5 });
      k.dust(m.x, m.z, 10, 1, m.p);
    },
  },
  'warrior.hush': {
    use(k, m) {
      swing(k, m, B.ember, { side: 1, r0: 0.5, r1: 1.5, life: 0.2, tilt: 0.1, high: 0.7 });
    },
    hit(k, m) {
      const near = k.towards(m.x, m.y + 0.35, m.z, 0.8);
      k.sprites.put(N.fist, near.x, near.y, near.z, 0, 0, 0, 1.1, 0, 0, R.ember, 1, m.p);
      k.impact(m.x, m.y + 0.35, m.z, R.ember, { k: 0.9, p: m.p, sparks: 7, dir: aim(m, 0.2), star: N.shock });
    },
  },
  'warrior.ult': {
    ult(k, m) {
      k.decal(G.crackHot, m.x, m.z, 3.6, { life: 5 });
      k.rubble(m.x, m.z, 12, 1.2, 1, null, 0.9);
      k.puffs.burst(P.fire, 10, m.x, 0.4, m.z, { k: 1.2 });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU;
        k.solids.erupt('spike', 'rock', k.ground(STONE), m.x + Math.sin(a) * 2.1, -0.05, m.z + Math.cos(a) * 2.1, 1.05, 1.2, { yaw: a, tilt: 0.55, life: 1.5, glow: 1 });
      }
    },
    aura(k, m, dt, s) {
      for (let i = due(s, 'flame', 15 * m.p * k.density, dt); i > 0; i--) k.sprites.put(N.flame, spread(0.42), between(0.15, 1.5), spread(0.42), 0, between(1, 2.2), 0, 0.9, FEET + m.by, 0, R.ember, 1, m.p);
      for (let i = due(s, 'ember', 9 * m.p, dt); i > 0; i--) k.sprites.put(N.ember, spread(0.5), between(0.6, 2), spread(0.5), spread(1), between(1.2, 2.6), spread(1), 1.2, FEET + m.by, 0, -1, 1, m.p);
      if (due(s, 'steam', 5, dt)) k.puffs.put(P.smoke, spread(0.2), k.tall(m.u) * 0.95, spread(0.2), spread(0.5), 1.4, spread(0.5), 0.55, FEET + m.by, 0, 0.8, REDSTEAM, 0.8 * m.p);
      if (due(s, 'beat', 1.6, dt)) k.wave(m.x, m.z, 1.9, R.ember, { p: m.p * 0.8, life: 0.45, from: 0.5, w: 0.35 });
    },
  },

  // -------------------------------- Shaman: teal lightning, wind and clouds
  'shaman.strike': {
    shot: 'bolt',
    use(k, m) {
      muzzle(k, m, 'storm', 0.9);
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.storm, { k: 0.85, p: m.p, sparks: 7, dir: aim(m, 0.3), star: N.spike });
      k.sprites.burst(N.arc, 2, m.x, m.y, m.z, { alpha: m.p });
    },
  },
  'shaman.mark': {
    shot: 'jolt',
    use(k, m) {
      charge(k, m, 'storm', 0.13, 0.9);
      muzzle(k, m, 'storm', 1.3);
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.storm, { k: 1.25, p: m.p, sparks: 12, dir: UP, star: N.spike, ring: true });
      k.ribbons.helix(B.tail, 0.42, 0, 0.1, 0, 0.7, 0.45, 2, 2.4, 0.09, { anchor: FEET + m.to, ramp: R.storm, alpha: m.p });
      k.ribbons.helix(B.tail, 0.42, 0, 0.1, 0, 0.7, 0.45, 2, 2.4, 0.09, { anchor: FEET + m.to, ramp: R.storm, alpha: m.p, phase: 3 });
      k.sprites.burst(N.zap, 5 * m.p, m.x, m.y, m.z, { alpha: m.p });
    },
  },
  'shaman.smash': {
    use(k, m) {
      charge(k, m, 'storm', 0.25, 1.4);
      k.sprites.burst(N.mote, 14 * m.p, 0, 1, 0, { anchor: FEET + m.by, ramp: R.storm, k: 1.8, alpha: m.p });
    },
    blow(k, m) {
      const { x, z, p } = m, r = ABILITIES['shaman.smash'].range;
      skyBolt(k, x, z, p, 0.32, 2);
      k.shells.put(H.storm, x, 0, z, { alpha: p, k: r / 6 });
      k.wave(x, z, r, R.storm, { p, life: 0.42, wall: 0.7, w: 0.5 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + spread(0.25), d = r * between(0.75, 1.02);
        k.ribbons.bolt(B.boltThin, 0.3 + rnd() * 0.12, x, 0.18, z, x + Math.sin(a) * d, 0.12, z + Math.cos(a) * d, 0.11, { alpha: p, jag: 0.17, arms: 2, delay: rnd() * 0.05, arc: 0.2 });
      }
      k.decal(G.burn, x, z, 2.9, { alpha: p });
      k.decal(G.nature, x, z, r, { life: 0.7, alpha: p * 0.55 });
      k.impact(x, 0.9, z, R.storm, { k: 1.7, p, sparks: 20, dir: UP, star: N.shock });
      k.dust(x, z, 9, 1.3, p, 1.5);
      k.sprites.burst(N.zap, 8 * p, x, 1, z, { k: 1.6, r: 2, alpha: p });
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.storm, { k: 1.15, p: m.p, sparks: 8, dir: UP, star: N.spike });
      k.sprites.burst(N.arc, 3, m.x, m.y, m.z, { alpha: m.p, k: 1.3 });
    },
  },
  'shaman.big': {
    cast(k, m) {
      k.decal(G.nature, m.x, m.z, 1.75, { life: m.time + 0.3, alpha: m.p * 0.9 });
    },
    casting(k, m, dt, s) {
      const top = k.tall(m.u) + 0.75, grow = Math.min(1, m.u.actT / Math.max(0.3, m.time));
      if (due(s, 'cloud', 7 * k.density + 2, dt)) k.puffs.put(P.storm, spread(0.55), top + spread(0.12), spread(0.55), 0, 0, 0, 0.55 + grow * 0.45, FEET + m.by, 0, 0.8, undefined, m.p);
      if (due(s, 'crack', 7 + grow * 12, dt)) {
        const a = rnd() * TAU, h = k.at(m.by, 'hand', from);
        k.ribbons.bolt(B.boltThin, 0.16, m.x + Math.cos(a) * 0.6, top, m.z + Math.sin(a) * 0.6, h.x + spread(0.3), h.y + spread(0.3), h.z + spread(0.3), 0.05 + grow * 0.04, { alpha: m.p, arms: 1, jag: 0.3 });
      }
      for (let i = due(s, 'mote', 22 * m.p, dt); i > 0; i--) k.sprites.burst(N.mote, 1, 0, top, 0, { anchor: FEET + m.by, ramp: R.storm, k: 1.2, alpha: m.p });
      const h = k.at(m.by, 'hand', from);
      k.sprites.live(60, h.x, h.y, h.z, 0.45 + grow * 0.5, R.storm, { soft: true, add: 1, alpha: 0.5 * m.p });
    },
    done(k, m) {
      muzzle(k, m, 'storm', 1.8);
      k.wave(m.x, m.z, 2.2, R.storm, { p: m.p, life: 0.3 });
    },
    // The bolts themselves run from body to body, see links in events.js
    hit(k, m) {
      k.sprites.burst(N.zap, 5 * m.p, m.x, m.y, m.z, { alpha: m.p, k: 1.2 });
      k.decal(G.burn, m.x, m.z, 1, { alpha: m.p, life: 1.4 });
    },
  },
  'shaman.dash': {
    trail: { ramp: 'wind', edge: 'storm', wide: 0.65, dust: 8, lines: 26 },
    use(k, m) {
      k.shells.put(H.dome, m.x, 0, m.z, { ramp: R.wind, k: 2.3, kh: 1.6, alpha: m.p * 0.9 });
      k.wave(m.x, m.z, 2.8, R.wind, { p: m.p, wall: 0.7, look: B.wall });
      k.sprites.burst(N.gust, 9 * m.p, m.x, 0.6, m.z, { alpha: m.p });
      k.ribbons.helix(B.wind, 0.5, m.x, 0, m.z, 0.5, 1.5, 2.6, 1.6, 0.2, { alpha: m.p, ramp: R.wind });
      k.dust(m.x, m.z, 9, 0.9, m.p, 1.3);
    },
    land(k, m) {
      k.wave(m.x, m.z, 1.8, R.wind, { p: m.p });
      k.dust(m.x, m.z, 7, 0.8, m.p);
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.wind, { k: 0.9, p: m.p, sparks: 5, dir: aim(m, 0.3) });
    },
  },
  'shaman.hush': {
    shot: 'gust',
    use(k, m) {
      const h = k.at(m.by, 'hand', from), d = m.foe ? Math.min(14, Math.hypot(m.foe.x - m.x, m.foe.z - m.z)) : 7;
      k.shells.put(H.gust, h.x, h.y, h.z, { ax: m.dx, ay: 0.02, az: m.dz, h: d, r1: 1.25, r0: 0.25, alpha: m.p });
      muzzle(k, m, 'wind', 1);
    },
    hit(k, m) {
      k.sprites.burst(N.gust, 10 * m.p, m.x, m.y + 0.2, m.z, { alpha: m.p });
      k.impact(m.x, m.y + 0.2, m.z, R.wind, { k: 1.1, p: m.p, sparks: 6, dir: aim(m, 0.2), ring: true });
    },
  },
  'shaman.ult': {
    ult(k, m) {
      skyBolt(k, m.x, m.z, 1, 0.42, 3, 18);
      k.shells.put(H.storm, m.x, 0, m.z, { k: 0.8 });
      k.decal(G.nature, m.x, m.z, 4, { life: 1.6 });
      k.puffs.burst(P.storm, 14, m.x, 4.4, m.z, { k: 1.7, r: 1.6 });
    },
    aura(k, m, dt, s) {
      const top = k.tall(m.u) + 1.5;
      if (due(s, 'cloud', 10 * k.density + 3, dt)) k.puffs.put(P.storm, spread(1.15), top + spread(0.25), spread(1.15), 0, 0, 0, 1.05, FEET + m.by, 0, 1, undefined, m.p);
      if (due(s, 'crack', 7, dt)) {
        const a = rnd() * TAU, b = a + spread(2);
        k.ribbons.bolt(B.boltThin, 0.2, m.x + Math.cos(a) * 1.1, m.u.y + top, m.z + Math.sin(a) * 1.1, m.x + Math.cos(b) * 0.7, m.u.y + between(0, 1.4), m.z + Math.sin(b) * 0.7, 0.07, { alpha: m.p, arms: 2, jag: 0.24 });
      }
      for (let i = due(s, 'wind', 9 * m.p, dt); i > 0; i--) k.sprites.put(N.gust, spread(0.9), between(-0.4, 0.3), spread(0.9), spread(2), 0.4, spread(2), 0.8, FEET + m.by, 0, -1, 1, m.p * 0.8);
      if (due(s, 'ring', 1.5, dt)) k.wave(m.x, m.z, 2.2, R.storm, { p: m.p * 0.7, life: 0.5, w: 0.3 });
    },
    /** One bolt of Thunderhead */
    hit(k, m) {
      const u = m.u;
      if (u) {
        k.ribbons.bolt(B.bolt, 0.3, u.x + spread(0.6), u.y + k.tall(u) + 1.4, u.z + spread(0.6), m.x, m.y, m.z, 0.2, { alpha: m.p, arc: 0.6, jag: 0.13, arms: 3 });
        k.ribbons.bolt(B.boltThin, 0.22, u.x, u.y + k.tall(u) + 1.4, u.z, m.x, m.y - 0.8, m.z, 0.09, { alpha: m.p, arc: 0.9, jag: 0.2, arms: 2 });
      }
      k.impact(m.x, m.y, m.z, R.storm, { k: 1.1, p: m.p, sparks: 9, star: N.spike });
      k.decal(G.burn, m.x, m.z, 0.9, { alpha: m.p, life: 1.2 });
    },
  },

  // -------------------------------- Rogue: violet steel, acid and smoke
  'rogue.strike': {
    use(k, m) {
      const side = m.odd ? 1 : -1;
      swing(k, m, B.violet, { side, r0: 1.05, r1: 1.85, life: 0.2, tilt: side * 0.5, from: 15, to: 165, delay: 0.03 });
      swing(k, m, B.steel, { side, r0: 1.45, r1: 1.75, life: 0.17, tilt: side * 0.5, from: 15, to: 165, delay: 0.04, p: m.p * 0.7 });
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.violet, { k: 0.62, p: m.p, sparks: 5, dir: aim(m, 0.4), star: N.spike });
      k.sprites.put(N.cut, m.x, m.y, m.z, 0, 0, 0, 0.6, 0, 0, R.violet, 1, m.p);
    },
  },
  'rogue.mark': {
    use(k, m) {
      swing(k, m, B.acid, { side: 1, r0: 0.8, r1: 2, life: 0.26, tilt: 0.6, from: 5, to: 175 });
      swing(k, m, B.violet, { side: -1, r0: 0.8, r1: 1.9, life: 0.26, tilt: -0.6, from: 5, to: 175, delay: 0.06 });
    },
    hit(k, m) {
      k.sprites.burst(N.drop, 13 * m.p, m.x, m.y, m.z, { dir: aim(m, 0.7), alpha: m.p });
      k.impact(m.x, m.y, m.z, R.acid, { k: 1, p: m.p, sparks: 4, dir: aim(m, 0.4), star: N.spike, ring: true });
      k.sprites.put(N.claw, m.x, m.y, m.z, 0, 0, 0, 1.1, 0, 0, R.acid, 1, m.p);
      k.puffs.burst(P.poison, 5, m.x, m.y - 0.3, m.z, { k: 0.7, alpha: m.p });
    },
  },
  'rogue.smash': {
    use(k, m) {
      charge(k, m, 'violet', 0.2, 1.1);
      k.puffs.burst(P.shadow, 4, m.x, 0.3, m.z, { k: 0.6, alpha: m.p });
    },
    blow(k, m) {
      const t = m.foe, a = k.at(m.by, 'chest', from), ax = a.x, ay = a.y, az = a.z, far = t ? Math.hypot(t.x - m.x, t.z - m.z) + 1.5 : 3.6;
      // Two blades go through
      k.axes(m.yaw);
      for (const s of [-1, 1]) k.ribbons.beam(B.tail, 0.3, ax + k.right.x * 0.3 * s, ay - 0.1, az + k.right.z * 0.3 * s, m.x + m.dx * far - k.right.x * 0.35 * s, ay + 0.15 * s, m.z + m.dz * far - k.right.z * 0.35 * s, 0.17, { w1: 0.05, ramp: R.violet, alpha: m.p, bright: 1.2, fadeTop: 0.4 });
      streaks(k, ax, ay, az, m.x + m.dx * far, ay, m.z + m.dz * far, 'violet', 14, m.p, N.dart);
    },
    hit(k, m) {
      const near = k.towards(m.x, m.y, m.z, 0.7);
      k.sprites.put(N.cut, near.x, near.y, near.z, 0, 0, 0, 1.35, 0, 0, R.violet, 1.3, m.p);
      k.sprites.put(N.cut, near.x, near.y, near.z, 0, 0, 0, 1.15, 0, 0.05, R.acid, 1.3, m.p);
      k.impact(m.x, m.y, m.z, R.violet, { k: 1.45, p: m.p, sparks: 14, dir: aim(m, 0.3), star: N.spike, ring: true });
      k.puffs.burst(P.shadow, 7, m.x, m.y - 0.3, m.z, { k: 0.8, alpha: m.p });
      k.sprites.burst(N.dart, 9 * m.p, m.x, m.y, m.z, { ramp: R.violet, alpha: m.p });
    },
  },
  'rogue.big': {
    cast(k, m) {
      k.decal(G.shadow, m.x, m.z, 1.5, { life: m.time + 0.2, alpha: m.p });
    },
    /** Fingers in somebody else's pocket: coins start to rise, violet threads pull at them */
    casting(k, m, dt, s) {
      if (!m.foe) return;
      if (due(s, 'thread', 9, dt)) {
        const a = k.at(m.by, 'hand', from), ax = a.x, ay = a.y, az = a.z, b = k.at(m.to, 'chest', to);
        k.ribbons.bolt(B.tail, 0.25, b.x, b.y - 0.2, b.z, ax, ay, az, 0.07, { ramp: R.violet, alpha: m.p, arms: 0, jag: 0.35, arc: spread(0.5) });
      }
      for (let i = due(s, 'coin', 14 * m.p, dt); i > 0; i--) k.sprites.put(N.coin, spread(0.5), between(0.5, 1.4), spread(0.5), spread(0.6), between(1.6, 3), spread(0.6), 1, FEET + m.to, 0, -1, 0.9, m.p);
      for (let i = due(s, 'wisp', 12 * m.p, dt); i > 0; i--) k.sprites.put(N.wisp, spread(0.5), between(0.1, 0.8), spread(0.5), 0, 1, 0, 0.8, FEET + m.by, 0, R.violet, 1, m.p);
    },
    done(k, m) {
      swing(k, m, B.violet, { side: 1, r0: 0.7, r1: 2, life: 0.26 });
      k.puffs.burst(P.shadow, 6, m.x, 0.6, m.z, { k: 0.8, alpha: m.p });
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.violet, { k: 1.2, p: m.p, sparks: 8, dir: UP, star: N.spike });
      k.sprites.burst(N.coin, 10 * m.p, m.x, m.y, m.z, { alpha: m.p });
      k.sprites.put(N.sigil, m.x, m.y, m.z, 0, 0, 0, 1, 0, 0, R.violet, 1, m.p);
    },
  },
  'rogue.dash': {
    blink: true,
    use(k, m) {
      k.puffs.burst(P.shadow, 9, m.x, 0.7, m.z, { k: 1.05, alpha: m.p });
      k.sprites.burst(N.wisp, 9 * m.p, m.x, 0.2, m.z, { ramp: R.violet, alpha: m.p, k: 1.2 });
      k.wave(m.x, m.z, 1.6, R.violet, { p: m.p, life: 0.3 });
    },
    land(k, m) {
      k.puffs.burst(P.shadow, 8, m.x, 0.7, m.z, { k: 0.95, alpha: m.p });
      k.sprites.burst(N.wisp, 7 * m.p, m.x, 0.2, m.z, { ramp: R.violet, alpha: m.p });
      k.impact(m.x, 1, m.z, R.violet, { k: 0.95, p: m.p, sparks: 6, star: N.spike });
      k.sprites.put(N.sigil, m.x, 1, m.z, m.dx, 0, m.dz, 0.8, 0, 0, R.violet, 1, m.p * 0.7);
    },
    link: { ramp: 'violet', look: B.tail, wide: 0.5 },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.violet, { k: 0.9, p: m.p, sparks: 6 });
    },
  },
  'rogue.hush': {
    use(k, m) {
      swing(k, m, B.violet, { side: 1, r0: 0.7, r1: 1.75, life: 0.24, tilt: 0.5, high: 0.4 });
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.violet, { k: 1.05, p: m.p, sparks: 9, dir: aim(m, 0.5), star: N.shock, ring: true });
    },
  },
  'rogue.ult': {
    ult(k, m) {
      k.puffs.burst(P.shadow, 22, m.x, 0.5, m.z, { k: 1.7, speed: 1.7 });
      k.decal(G.shadow, m.x, m.z, 4.2, { life: 1.8 });
      k.shells.put(H.dome, m.x, 0, m.z, { ramp: R.shadow, k: 7, kh: 4, life: 1.6 });
      k.sprites.put(N.sigil, m.x, 1.4, m.z, 0, 0, 0, 1.6, 0, 0, R.violet, 1.4, 1);
    },
    aura(k, m, dt, s) {
      for (let i = due(s, 'wisp', 13 * m.p * k.density, dt); i > 0; i--) k.sprites.put(N.wisp, spread(0.45), between(0.05, 0.9), spread(0.45), 0, 1.1, 0, 1, FEET + m.by, 0, -1, 1, 0.8);
      if (due(s, 'smoke', 6, dt)) k.puffs.put(P.shadow, spread(0.3), 0.25, spread(0.3), -m.u.vx * 0.2, 0.4, -m.u.vz * 0.2, 0.7, FEET + m.by, 0, 0.9, undefined, 0.6);
      // Eyes: amber, never the yellow of the Hush ring
      const h = k.at(m.by, 'head', from);
      k.axes(m.u.yaw);
      for (const side of [-1, 1]) {
        const x = h.x + k.right.x * 0.09 * side + k.ahead.x * 0.2, z = h.z + k.right.z * 0.09 * side + k.ahead.z * 0.2;
        k.sprites.live(12, x, h.y, z, 0.24, R.coin, { add: 0.9, bright: 1.5, cool: 0 });
        k.sprites.live(60, x, h.y, z, 0.3, R.ember, { add: 1, soft: true, alpha: 0.5 });
      }
    },
  },

  // -------------------------------- Mage: ice, dragon fire, confetti
  'mage.strike': {
    shot: 'icebolt',
    use(k, m) {
      muzzle(k, m, m.step === 3 ? 'fire' : 'frost', 0.9);
    },
    hit(k, m) {
      if (m.step === 3 || m.how === 'splash') {
        k.impact(m.x, m.y, m.z, R.fire, { k: 1.05, p: m.p, sparks: 9, star: N.sun });
        k.puffs.burst(P.fire, 4, m.x, m.y - 0.2, m.z, { k: 0.75, alpha: m.p });
      } else {
        k.impact(m.x, m.y, m.z, R.frost, { k: 0.85, p: m.p, sparks: 3, dir: aim(m, 0.3), star: N.hex });
        k.sprites.burst(N.shard, 6 * m.p, m.x, m.y, m.z, { alpha: m.p });
      }
    },
  },
  'mage.mark': {
    shot: 'lance',
    use(k, m) {
      charge(k, m, 'frost', 0.13, 0.9);
      muzzle(k, m, 'frost', 1.4);
      k.puffs.burst(P.frost, 4, m.x, 0.8, m.z, { k: 0.6, alpha: m.p });
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.frost, { k: 1.25, p: m.p, sparks: 6, dir: aim(m, 0.3), star: N.hex, ring: true });
      k.sprites.burst(N.shard, 14 * m.p, m.x, m.y, m.z, { alpha: m.p });
      k.crystals(m.x, m.y, m.z, 5, 0.75, m.p);
      k.sprites.burst(N.flake, 8 * m.p, m.x, m.y, m.z, { alpha: m.p });
      k.puffs.burst(P.frost, 6, m.x, 0.4, m.z, { alpha: m.p });
    },
  },
  'mage.smash': {
    use(k, m) {
      const h = k.at(m.by, 'head', from);
      k.sprites.burst(N.mote, 12 * m.p, 0, h.y - m.y, 0, { anchor: FEET + m.by, ramp: R.fire, k: 1.2, alpha: m.p });
      k.sprites.put(N.glow, 0, h.y - m.y, 0, 0, 0, 0, 0.9, FEET + m.by, 0, R.fire, 0.6, m.p);
    },
    blow(k, m) {
      const { x, z, dx, dz, yaw, p } = m, h = k.at(m.by, 'head', from).y - 0.1, half = (ABILITIES['mage.smash'].cone * rad) / 2;
      k.shells.put(H.cone, x + dx * 0.3, h, z + dz * 0.3, { ax: dx, ay: 0.02, az: dz, alpha: p, life: 1.15 });
      k.shells.put(H.cone, x + dx * 0.3, h, z + dz * 0.3, { ax: dx, ay: -0.02, az: dz, alpha: p, delay: 0.07, r1: 2.2, h: 7.2, bright: 1.15 });
      for (let wave = 0; wave < 5; wave++) for (let i = 0; i < 6; i++) {
        const a = yaw + ((i + rnd()) / 6 - 0.5) * 2 * half, v = between(10.5, 15.5);
        k.puffs.put(P.breath, x + dx * 0.5, h + spread(0.1), z + dz * 0.5, Math.sin(a) * v, between(-0.6, 1.2), Math.cos(a) * v, 1, 0, wave * 0.055, 1, undefined, p);
      }
      for (let i = 0; i < 30 * k.density * p; i++) {
        const a = yaw + spread(half), d = between(1.2, 7), px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
        k.sprites.put(N.flame, px, 0.3, pz, Math.sin(a) * 1.5, between(1, 2.2), Math.cos(a) * 1.5, between(1, 1.7), 0, (d / 7) * 0.22, -1, 1.15, p);
      }
      k.sprites.burst(N.ember, 26 * p, x + dx * 3.5, 0.8, z + dz * 3.5, { k: 1.7, ramp: R.fire });
      k.decal(G.scorch, x + dx * 2.6, z + dz * 2.6, 1.7, { alpha: p });
      k.decal(G.scorch, x + dx * 5.2, z + dz * 5.2, 2.7, { alpha: p, delay: 0.1 });
      k.impact(x + dx * 0.6, h, z + dz * 0.6, R.fire, { k: 1.3, p, sparks: 10, dir: aim(m, 0.1), star: N.sun });
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.fire, { k: 1.2, p: m.p, sparks: 10, star: N.sun });
      k.puffs.burst(P.fire, 5, m.x, m.y - 0.3, m.z, { k: 0.9, alpha: m.p });
    },
  },
  'mage.big': {
    cast(k, m) {
      k.decal(G.arcane, m.x, m.z, 1.85, { life: m.time + 0.3, ramp: R.cluck, alpha: m.p });
    },
    casting(k, m, dt, s) {
      const h = k.at(m.by, 'hand', from), hx = h.x, hy = h.y + 0.35, hz = h.z, grow = Math.min(1, m.u.actT / Math.max(0.3, m.time));
      for (let i = due(s, 'mote', 26 * m.p, dt); i > 0; i--) k.sprites.burst(N.mote, 1, 0, hy - m.u.y, 0, { anchor: FEET + m.by, ramp: R.cluck, k: 1.3, alpha: m.p });
      for (let i = due(s, 'feather', 8 * m.p, dt); i > 0; i--) orbit(k, m, R.cluck, between(0.7, 1), between(0.2, 1.4), 0.9);
      k.sprites.live(53, hx, hy, hz, 0.3 + grow * 0.45, R.cluck, { rot: k.now * 7, add: 0.6, alpha: m.p });
      k.sprites.live(60, hx, hy, hz, 0.6 + grow * 0.7, R.cluck, { soft: true, add: 1, alpha: 0.6 * m.p });
    },
    done(k, m) {
      muzzle(k, m, 'cluck', 1.6);
      if (!m.foe) return;
      const a = k.at(m.by, 'hand', from), ax = a.x, ay = a.y, az = a.z, b = k.at(m.to, 'chest', to);
      k.ribbons.beam(B.tail, 0.34, b.x, b.y, b.z, ax, ay, az, 0.42, { w1: 0.12, ramp: R.cluck, alpha: m.p, bright: 1.2, fadeTop: 0.2 });
      k.ribbons.helix(B.tail, 0.4, b.x, 0.1, b.z, 0.9, 0.3, 2.2, 2.5, 0.12, { ramp: R.cluck, alpha: m.p });
      streaks(k, ax, ay, az, b.x, b.y, b.z, 'cluck', 16, m.p, N.geo);
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.cluck, { k: 1, p: m.p, sparks: 6 });
    },
  },
  'mage.dash': {
    blink: true,
    use(k, m) {
      popConfetti(k, m.x, 0.7, m.z, m.p);
    },
    land(k, m) {
      popConfetti(k, m.x, 0.7, m.z, m.p);
      k.sprites.burst(N.glint, 10 * m.p, m.x, 0.8, m.z, { ramp: R.white, k: 1.5, alpha: m.p });
    },
    link: { ramp: 'cluck', look: B.tail, wide: 0.16 },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.cluck, { k: 0.8, p: m.p, sparks: 6 });
    },
  },
  'mage.hush': {
    /** Rings of quiet run along a line to the target */
    use(k, m) {
      const a = k.at(m.by, 'head', from), ax = a.x, ay = a.y, az = a.z;
      if (m.foe) k.at(m.to, 'head', to);
      else to.set(ax + m.dx * 9, ay, az + m.dz * 9);
      dir.subVectors(to, a).normalize();
      for (let i = 0; i < 6; i++) {
        const t = (i + 0.6) / 6.4;
        k.ribbons.ring(B.ring, 0.3, ax + (to.x - ax) * t, ay + (to.y - ay) * t, az + (to.z - az) * t, 0.12 + t * 0.1, 0.4 + t * 0.55, 0.13, { ramp: i % 2 ? R.frost : R.arcane, alpha: m.p, delay: i * 0.022, nx: dir.x, ny: dir.y, nz: dir.z });
      }
      streaks(k, ax, ay, az, to.x, to.y, to.z, 'arcane', 12, m.p);
      muzzle(k, m, 'arcane', 0.9);
    },
    hit(k, m) {
      k.impact(m.x, m.y + 0.4, m.z, R.arcane, { k: 1.05, p: m.p, sparks: 5, star: N.hex, ring: true });
      k.sprites.burst(N.rune, 4 * m.p, m.x, m.y + 0.4, m.z, { alpha: m.p });
    },
  },
  'mage.ult': {
    ult(k, m) {
      k.decal(G.arcane, m.x, m.z, 4.2, { life: 5.2, ramp: R.fire });
      k.puffs.burst(P.fire, 12, m.x, 0.5, m.z, { k: 1.4 });
      k.sprites.burst(N.rune, 14, m.x, 2, m.z, { k: 2, ramp: R.fire });
    },
    aura(k, m, dt, s) {
      const top = k.tall(m.u) + 1.1;
      for (let i = due(s, 'ember', 16 * m.p, dt); i > 0; i--) orbit(k, m, R.fire, between(0.9, 1.3), between(-0.6, 1.5), 0.7);
      for (let i = due(s, 'rune', 5 * m.p, dt); i > 0; i--) k.sprites.put(N.rune, spread(1), between(0, 1.6), spread(1), 0, 0.8, 0, 1.2, FEET + m.by, 0, R.fire, 1, m.p);
      k.sprites.live(60, m.x, m.u.y + top, m.z, 0.95, R.fire, { soft: true, add: 1, alpha: 0.6 * m.p });
      k.sprites.live(15, m.x, m.u.y + top, m.z, 0.42 + Math.sin(k.now * 9) * 0.05, R.fire, { add: 0.5, rot: k.now * 1.5, alpha: m.p });
      for (let i = due(s, 'flame', 9 * k.density, dt); i > 0; i--) k.sprites.put(N.flame, spread(0.2), top - 0.1, spread(0.2), 0, 1.4, 0, 0.8, FEET + m.by, 0, -1, 1, m.p);
    },
    /** A meteor arrives */
    blow(k, m) {
      const { x, z, p } = m, r = ABILITIES['mage.ult'].radius;
      k.shells.put(H.blast, x, 0, z, { k: r * 0.95, kh: 3.2, alpha: p });
      k.shells.put(H.pillar, x, 0, z, { ramp: R.fire, k: 1.1, kh: 0.7, alpha: p, life: 0.7 });
      k.wave(x, z, r * 1.15, R.fire, { p, wall: 1.3, w: 0.8, life: 0.5 });
      k.decal(G.crackHot, x, z, r * 0.95, { life: 4.5, alpha: p });
      k.decal(G.scorch, x, z, r * 0.8, { life: 4, alpha: p });
      k.impact(x, 0.8, z, R.fire, { k: 3, p, sparks: 26, dir: UP, star: N.shock });
      k.puffs.burst(P.fire, 14, x, 0.4, z, { k: 1.7, speed: 1.6, alpha: p });
      k.puffs.burst(P.black, 7, x, 0.8, z, { k: 1.5, delay: 0.12, alpha: p * 0.8 });
      k.dust(x, z, 14, 1.5, p, 1.6);
      k.rubble(x, z, 14, 1.35, p, null, 1);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + spread(0.2), d = r * between(0.55, 0.8);
        k.solids.erupt('spike', 'rock', k.ground(STONE), x + Math.sin(a) * d, -0.08, z + Math.cos(a) * d, between(0.5, 1), 1.1, { yaw: a, tilt: 0.7, life: 1.3, glow: 1 });
      }
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.fire, { k: 1.3, p: m.p, sparks: 8, star: N.sun });
    },
  },

  // -------------------------------- Paladin: warm gold, sun and steel
  'paladin.strike': {
    use(k, m) {
      const side = STRIKE_SIDE[m.step] ?? 1, last = m.step === 3, wrath = m.u && m.ult;
      swing(k, m, B.holy, { side: last ? 1 : side, r0: 0.95, r1: (last ? 2.75 : 2.45) * (wrath ? 1.25 : 1), life: 0.3, tilt: (last ? 0.05 : 0.75) * side, delay: 0.1 });
      if (last) swing(k, m, B.holy, { side: 0, r0: 0.95, r1: 2.6, life: 0.3, delay: 0.14 });
      else swing(k, m, B.steel, { side, r0: 1.6, r1: 2.3, life: 0.24, tilt: 0.75 * side, delay: 0.11 });
    },
    hit(k, m) {
      const last = m.step === 3;
      k.impact(m.x, m.y, m.z, R.holy, { k: last ? 1.2 : 0.85, p: m.p, sparks: last ? 12 : 7, dir: aim(m, 0.4), star: last ? N.sun : N.star, ring: last });
      if (last) {
        const near = k.towards(m.x, m.y, m.z, 0.7);
        k.sprites.put(N.cross, near.x, near.y, near.z, 0, 0, 0, 1, 0, 0, -1, 1, m.p);
      }
      if (m.ult) k.wave(m.x, m.z, 5, R.holy, { p: m.p, wall: 0.5, life: 0.36 });
    },
  },
  'paladin.mark': {
    shot: 'verdict',
    use(k, m) {
      charge(k, m, 'holy', 0.13, 1);
      muzzle(k, m, 'holy', 1.3);
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.holy, { k: 1.2, p: m.p, sparks: 9, star: N.sun, ring: true });
      const near = k.towards(m.x, m.y + 0.3, m.z, 0.7);
      k.sprites.put(N.sunrays, near.x, near.y, near.z, 0, 0, 0, 1.15, 0, 0, -1, 1.1, m.p);
      k.shells.put(H.core, m.x, 0, m.z, { ramp: R.holy, k: 0.8, kh: 0.5, alpha: m.p });
      k.decal(G.holy, m.x, m.z, 1.4, { life: 0.8, alpha: m.p });
    },
  },
  'paladin.smash': {
    use(k, m) {
      charge(k, m, 'holy', 0.4, 1.5);
      k.actors.hammer(m.by, m.yaw, ABILITIES['paladin.smash'].windup, m.p);
    },
    blow(k, m) {
      const x = m.x + m.dx * 2.75, z = m.z + m.dz * 2.75, { p } = m;
      k.decal(G.holy, x, z, 2.7, { life: 1.1, alpha: p });
      k.decal(G.crackHot, x, z, 1.9, { life: 2.6, alpha: p, ramp: R.holy });
      k.wave(x, z, 3.9, R.holy, { p, wall: 1.1, w: 0.65 });
      k.impact(x, 0.5, z, R.holy, { k: 2.1, p, sparks: 20, dir: UP, star: N.sun });
      k.shells.put(H.pillar, x, 0, z, { alpha: p, k: 0.95, kh: 0.7, life: 0.7 });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU + spread(0.15);
        k.ribbons.beam(B.beam, 0.34, x + Math.sin(a) * 0.6, 0.25, z + Math.cos(a) * 0.6, x + Math.sin(a) * 3.8, 0.5, z + Math.cos(a) * 3.8, 0.2, { w1: 0.03, alpha: p, fadeTop: 0 });
      }
      k.puffs.burst(P.gold, 9, x, 0.3, z, { k: 1.2, alpha: p });
      k.dust(x, z, 9, 1.2, p, 1.3);
      k.rubble(x, z, 8, 1, p);
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.holy, { k: 1.4, p: m.p, sparks: 9, star: N.sun, ring: true });
    },
  },
  'paladin.big': {
    cast(k, m) {
      k.decal(G.holy, m.x, m.z, 1.9, { life: m.time + 0.3, alpha: m.p });
    },
    casting(k, m, dt, s) {
      const top = k.tall(m.u) + 0.45, grow = Math.min(1, m.u.actT / Math.max(0.3, m.time));
      for (let i = due(s, 'mote', 26 * m.p, dt); i > 0; i--) k.sprites.burst(N.mote, 1, 0, top, 0, { anchor: FEET + m.by, ramp: R.holy, k: 1.3, alpha: m.p });
      for (let i = due(s, 'rise', 14 * m.p, dt); i > 0; i--) k.sprites.put(N.glint, spread(1), between(0, 0.6), spread(1), 0, between(1.2, 2.6), 0, 1, FEET + m.by, 0, -1, 1, m.p);
      k.sprites.live(66, m.x, m.u.y + top, m.z, 0.35 + grow * 0.45, R.holy, { rot: k.now * 1.6, add: 0.5, alpha: m.p });
      k.sprites.live(60, m.x, m.u.y + top, m.z, 0.7 + grow * 0.9, R.holy, { soft: true, add: 1, alpha: 0.65 * m.p });
      if (due(s, 'shaft', 2.6, dt)) k.shells.put(H.core, 0, 0, 0, { anchor: FEET + m.by, ramp: R.holy, alpha: 0.4 * m.p, k: 1 + grow, kh: 0.8, life: 1.2 });
    },
    done(k, m) {
      k.impact(m.x, m.y + k.tall(m.u) * 0.9, m.z, R.holy, { k: 1.5, p: m.p, sparks: 8, star: N.sun });
      k.wave(m.x, m.z, 2.4, R.holy, { p: m.p, life: 0.35 });
    },
    heal(k, m) {
      const { x, z, p } = m;
      k.shells.put(H.pillar, x, 0, z, { alpha: p, k: 1.1 });
      k.shells.put(H.core, x, 0, z, { ramp: R.holy, alpha: p, life: 1.5 });
      k.decal(G.holy, x, z, 2.1, { life: 1.3, alpha: p });
      k.wave(x, z, 2.6, R.holy, { p, life: 0.5, wall: 0.5 });
      k.sprites.burst(N.plus, 12 * p, 0, 0.3, 0, { anchor: FEET + m.to, k: 1.4, ramp: R.heal, alpha: p });
      k.sprites.burst(N.glint, 16 * p, 0, 1.2, 0, { anchor: FEET + m.to, k: 1.7, alpha: p });
      k.ribbons.helix(B.holy, 0.75, 0, 0.05, 0, 1.1, 0.7, 2.5, 1.7, 0.16, { anchor: FEET + m.to, alpha: p });
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.holy, { k: 0.9, p: m.p, sparks: 6 });
    },
  },
  'paladin.dash': {
    trail: { ramp: 'holy', edge: 'white', wide: 0.7, dust: 26, lines: 34 },
    use(k, m) {
      k.dust(m.x, m.z, 9, 0.9, m.p);
      k.impact(m.x, 0.5, m.z, R.holy, { k: 0.9, p: m.p, sparks: 8, dir: aim(m, 0.4), star: N.sun });
      k.sprites.put(N.crest, m.dx * 0.9, 1.3, m.dz * 0.9, 0, 0, 0, 1, FEET + m.by, 0, -1, 1.3, m.p * 0.85);
    },
    hit(k, m) {
      k.impact(m.x, m.y, m.z, R.holy, { k: 1.35, p: m.p, sparks: 12, dir: aim(m, 0.4), star: N.sun, ring: true });
      k.sprites.put(N.crest, m.x, m.y, m.z, 0, 0, 0, 1.2, 0, 0, -1, 1, m.p);
      k.dust(m.x, m.z, 8, 0.9, m.p);
    },
  },
  'paladin.hush': {
    shot: 'shield',
    use(k, m) {
      swing(k, m, B.holy, { side: -1, r0: 0.6, r1: 1.5, life: 0.22, tilt: 0.1, high: 0.62 });
    },
    hit(k, m) {
      k.impact(m.x, m.y + 0.3, m.z, R.holy, { k: 1.15, p: m.p, sparks: 11, dir: aim(m, 0.4), star: N.star, ring: true });
    },
  },
  'paladin.ult': {
    ult(k, m) {
      k.decal(G.holy, m.x, m.z, 4.3, { life: 2.2 });
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU;
        k.ribbons.beam(B.beam, 0.7, m.x, 1.3, m.z, m.x + Math.sin(a) * 5, 3.4, m.z + Math.cos(a) * 5, 0.12, { w1: 0.7, delay: 0.05 });
      }
      k.sprites.burst(N.glint, 26, m.x, 1.4, m.z, { k: 2.2 });
      k.sprites.put(N.sunrays, m.x, 1.7, m.z, 0, 0, 0, 2.2, 0, 0, -1, 1.4, 1);
    },
    aura(k, m, dt, s) {
      const w = k.at(m.by, 'weapon', from), wx = w.x, wy = w.y, wz = w.z;
      k.sprites.live(60, wx, wy, wz, 1.25, R.holy, { soft: true, add: 1, alpha: 0.75 * m.p });
      k.sprites.live(14, wx, wy, wz, 0.62, R.holy, { add: 0.7, rot: k.now * 1.4, alpha: 0.9 * m.p });
      const h = k.at(m.by, 'head', from), near = k.towards(h.x, h.y + 0.05, h.z, -0.35);
      k.sprites.live(66, near.x, near.y, near.z, 0.72, R.holy, { add: 0.5, rot: k.now * 0.7, alpha: 0.85 * m.p });
      for (let i = due(s, 'glint', 15 * m.p, dt); i > 0; i--) k.sprites.put(N.glint, spread(0.7), between(0.1, 1.8), spread(0.7), 0, between(0.8, 2), 0, 1.2, FEET + m.by, 0, -1, 1, m.p);
      if (due(s, 'ring', 1.4, dt)) k.wave(m.x, m.z, 2, R.holy, { p: m.p * 0.8, life: 0.5, w: 0.35 });
    },
  },
};
const REDSTEAM = linear('#c2543a'), ORBIT = { ...N.feather, swirl: 4.2, r: [0, 0], v: [0, 0], g: -0.4, drag: 0.5, turb: 0.05, add: 0.35, life: [0.7, 1.1], shape: 'sphere' };

/** One feather or spark that circles a body */
function orbit(k, m, ramp, r, y, size) {
  const a = rnd() * TAU;
  k.sprites.put(ORBIT, Math.cos(a) * r, y, Math.sin(a) * r, 0, 0.6, 0, size, FEET + m.by, 0, ramp, 1, m.p);
}

/** Pop: a party cannon */
export function popConfetti(k, x, y, z, p, count = 34, size = 1) {
  const each = Math.ceil((count * p) / PARTY.length);
  for (const ramp of PARTY) k.sprites.burst(N.confetti, each, x, y, z, { ramp: R[ramp], k: size, alpha: 0.5 + 0.5 * p });
  k.puffs.burst(P.white, 7, x, y, z, { k: 0.9 * size, alpha: p });
  k.impact(x, y, z, R.cluck, { k: 1.15 * size, p, sparks: 6, star: N.sun, ring: true, second: R.frost });
}

// ---------------------------------------------------------------- things that fly from one body to another. head() is drawn every frame

const q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
/** s: { x, y, z, dx, dy, dz (direction), t seconds since the start, e 0..1, p, acc } */
export const SHOTS = {
  bolt: {
    trail: { look: B.tail, ramp: 'storm', w: 0.16, life: 0.13 }, arc: 0.12,
    head(k, s, dt) {
      k.sprites.live(60, s.x, s.y, s.z, 0.52, R.storm, { soft: true, add: 1, alpha: 0.75 * s.p });
      k.sprites.live(23, s.x, s.y, s.z, 0.36, R.storm, { rot: s.t * 23, add: 0.6, bright: 1.2, alpha: s.p, cool: 0 });
      if (due(s.acc, 'crackle', 26, dt)) k.ribbons.bolt(B.boltThin, 0.12, s.x, s.y, s.z, s.x - s.dx * 1.5, s.y + spread(0.35), s.z - s.dz * 1.5, 0.05, { alpha: s.p, arms: 1, jag: 0.3 });
    },
  },
  jolt: {
    trail: { look: B.tail, ramp: 'storm', w: 0.3, life: 0.2 }, arc: 0.2,
    head(k, s, dt) {
      k.sprites.live(60, s.x, s.y, s.z, 0.95, R.storm, { soft: true, add: 1, alpha: 0.85 * s.p });
      k.sprites.live(14, s.x, s.y, s.z, 0.6, R.storm, { rot: s.t * 19, add: 0.5, bright: 1.2, alpha: s.p, cool: 0 });
      if (due(s.acc, 'crackle', 40, dt)) k.ribbons.bolt(B.boltThin, 0.14, s.x + spread(0.4), s.y + spread(0.5), s.z + spread(0.4), s.x - s.dx * 1.9, s.y + spread(0.5), s.z - s.dz * 1.9, 0.07, { alpha: s.p, arms: 2, jag: 0.3 });
      for (let i = due(s.acc, 'arc', 24 * s.p, dt); i > 0; i--) k.sprites.burst(N.arc, 1, s.x, s.y, s.z, { alpha: s.p });
    },
  },
  icebolt: {
    trail: { look: B.tail, ramp: 'frost', w: 0.13, life: 0.16 }, arc: 0.15,
    head(k, s, dt) {
      if (s.fire) {
        k.sprites.live(60, s.x, s.y, s.z, 1.05, R.fire, { soft: true, add: 1, alpha: 0.8 * s.p });
        k.sprites.live(15, s.x, s.y, s.z, 0.44, R.fire, { rot: s.t * 11, add: 0.4, bright: 1.2, alpha: s.p, cool: 0 });
        for (let i = due(s.acc, 'flame', 60 * s.p, dt); i > 0; i--) k.sprites.put(N.flame, s.x + spread(0.12), s.y + spread(0.12), s.z + spread(0.12), 0, 0.8, 0, 0.8, 0, 0, -1, 0.8, s.p);
        return;
      }
      q.setFromUnitVectors(Y, v1.set(s.dx, s.dy, s.dz));
      k.solids.live('crystal', 'ice', FROST, s.x - s.dx * 0.45, s.y - s.dy * 0.45, s.z - s.dz * 0.45, q, 0.75, 0.95, 0.75, 0.6);
      k.sprites.live(60, s.x, s.y, s.z, 0.55, R.frost, { soft: true, add: 1, alpha: 0.6 * s.p });
      for (let i = due(s.acc, 'flake', 26 * s.p, dt); i > 0; i--) k.sprites.put(N.flake, s.x + spread(0.12), s.y + spread(0.12), s.z + spread(0.12), 0, 0, 0, 0.8, 0, 0, -1, 0.6, s.p);
    },
  },
  lance: {
    trail: { look: B.tail, ramp: 'frost', w: 0.36, life: 0.24 }, arc: 0.1,
    head(k, s, dt) {
      q.setFromUnitVectors(Y, v1.set(s.dx, s.dy, s.dz)).multiply(q2.setFromAxisAngle(Y, s.t * 16));
      k.solids.live('crystal', 'ice', FROST, s.x - s.dx * 1.5, s.y - s.dy * 1.5, s.z - s.dz * 1.5, q, 1.5, 2.5, 1.5, 0.8);
      k.sprites.live(60, s.x, s.y, s.z, 1.05, R.frost, { soft: true, add: 1, alpha: 0.8 * s.p });
      k.sprites.live(22, s.x, s.y, s.z, 0.5, R.frost, { rot: s.t * 14, add: 0.6, alpha: s.p, cool: 0 });
      for (let i = due(s.acc, 'flake', 70 * s.p, dt); i > 0; i--) k.sprites.put(N.flake, s.x + spread(0.25), s.y + spread(0.25), s.z + spread(0.25), 0, 0, 0, 1, 0, 0, -1, 0.7, s.p);
      if (due(s.acc, 'mist', 26 * k.density, dt)) k.puffs.put(P.frost, s.x, s.y, s.z, 0, 0, 0, 0.5, 0, 0, 0.7, undefined, s.p);
    },
  },
  gust: {
    trail: { look: B.tail, ramp: 'wind', w: 0.4, life: 0.16 }, arc: 0,
    head(k, s, dt) {
      k.sprites.live(53, s.x, s.y, s.z, 0.75, R.wind, { rot: -s.t * 24, add: 0.4, alpha: 0.9 * s.p, cool: 0 });
      for (let i = due(s.acc, 'gust', 60 * s.p, dt); i > 0; i--) k.sprites.put(N.gust, s.x + spread(0.3), s.y + spread(0.3), s.z + spread(0.3), spread(1), 0.3, spread(1), 0.7, 0, 0, -1, 0.8, s.p);
    },
  },
  verdict: {
    trail: { look: B.tail, ramp: 'holy', w: 0.3, life: 0.2 }, arc: 0.35,
    head(k, s, dt) {
      k.sprites.live(60, s.x, s.y, s.z, 1.05, R.holy, { soft: true, add: 1, alpha: 0.8 * s.p });
      k.sprites.live(66, s.x, s.y, s.z, 0.6, R.holy, { rot: s.t * 9, add: 0.45, bright: 1.15, alpha: s.p, cool: 0 });
      k.sprites.live(15, s.x, s.y, s.z, 0.3, R.holy, { rot: -s.t * 9, add: 0.4, bright: 1.2, alpha: s.p, cool: 0 });
      for (let i = due(s.acc, 'glint', 40 * s.p, dt); i > 0; i--) k.sprites.put(N.glint, s.x + spread(0.2), s.y + spread(0.2), s.z + spread(0.2), 0, 0, 0, 1, 0, 0, -1, 0.7, s.p);
    },
  },
  shield: {
    trail: { look: B.tail, ramp: 'holy', w: 0.34, life: 0.18 }, arc: 0.25,
    head(k, s, dt) {
      k.solids.live('shield', 'metal', GOLD, s.x, s.y, s.z, q.setFromEuler(TILT.set(0.35, s.t * 24, 0.12)), 1.35, 1.35, 1.35, 0.7);
      k.sprites.live(60, s.x, s.y, s.z, 0.85, R.holy, { soft: true, add: 1, alpha: 0.6 * s.p });
      k.sprites.live(52, s.x, s.y, s.z, 0.72, R.holy, { mode: 4, nx: 0.12, ny: 1, nz: 0.2, rot: s.t * 20, add: 0.5, alpha: 0.8 * s.p, cool: 0 });
      for (let i = due(s.acc, 'spark', 40 * s.p, dt); i > 0; i--) k.sprites.put(N.spark, s.x, s.y, s.z, spread(3) - s.dx * 2, spread(2), spread(3) - s.dz * 2, 0.8, 0, 0, R.holy, 0.7, s.p);
    },
  },
};
const TILT = new THREE.Euler();
/** Projectiles of abilities that have no picture of their own */
export const SHOT_OF = Object.fromEntries(Object.entries(MOVES).filter(([, m]) => m.shot).map(([id, m]) => [id, m.shot]));
export { EMBER, GOLD, CLASS_LIGHT, chest, CHEST };
