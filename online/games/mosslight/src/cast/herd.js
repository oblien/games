// Animals on four legs, drawn with a pen from instanced parts: sheep, the sheepdog, companions.
//
// THE RULE OF COUNTING SHEEP: a person in a sheep costume and a real sheep go through put() with nothing but a place, a direction and a hop.
// The walk is made from the way the place moves, so there is nothing that could tell them apart: no tag, no colour, no effect, no other order.
import { Sculpt } from './geo.js';
import { foxParts, emberParts, sculptDuck } from './wardrobe.js';
import { clamp, damp, wrap } from './pose.js';

const { sin, cos, abs, max, min, hypot, floor, PI } = Math;

const WOOL = '#fff6e6', FACE = '#51404e';
export const sheepParts = {
  body() {
    const s = new Sculpt();
    s.ball(0, 0, 0.02, 0.34, 0.29, 0.44, WOOL, { seg: 14, rows: 9 });
    for (let i = 0; i < 24; i++) {
      const a = i * 2.39996, y = 1 - ((i + 0.5) / 24) * 1.75, r = Math.sqrt(max(0, 1 - y * y));
      s.ball(cos(a) * r * 0.3, y * 0.25, 0.02 + sin(a) * r * 0.42, 0.155, 0.145, 0.155, WOOL, { seg: 8, top: '#ffffff' });
    }
    return s.ball(0, 0.02, 0.52, 0.07, 0.075, 0.075, '#ffffff', { seg: 7 });
  },
  head() {
    const s = new Sculpt();
    s.ball(0, -0.03, -0.12, 0.125, 0.15, 0.185, FACE, { seg: 12, rows: 9, rot: [0.35, 0, 0], top: '#6a5565' }).ball(0, -0.1, -0.25, 0.085, 0.075, 0.075, '#6a5565', { seg: 9 });
    for (const [x, y, z, r] of [[0, 0.13, -0.03, 0.12], [-0.09, 0.1, -0.01, 0.09], [0.09, 0.1, -0.01, 0.09], [0, 0.12, -0.13, 0.075]]) s.ball(x, y, z, r, r * 0.85, r, WOOL, { seg: 8, top: '#ffffff' });
    return s.both((k) => s.ball(k * 0.185, 0.02, -0.04, 0.1, 0.038, 0.055, FACE, { seg: 8, rot: [0, 0, k * -0.4] }).ball(k * 0.085, 0.02, -0.225, 0.042, 0.05, 0.03, '#ffffff', { seg: 8, gloss: 1 }).ball(k * 0.088, 0.016, -0.248, 0.02, 0.026, 0.014, '#1c1420', { seg: 6, gloss: 1 }));
  },
  leg: () => new Sculpt().rope([[0, 0, 0], [0, -0.23, 0]], [0.06, 0.045], FACE, { seg: 7 }).ball(0, -0.265, -0.01, 0.054, 0.035, 0.062, '#2c212b', { seg: 7 }),
};
export const dogParts = {
  body: () => new Sculpt().ball(0, 0, 0, 0.21, 0.215, 0.4, '#2f2a38', { seg: 14, top: '#4a4356' }).ball(0, -0.05, -0.24, 0.17, 0.2, 0.18, '#ffffff', { seg: 10 }).hoop(0, 0.08, -0.31, 0.17, 0.045, '#ffffff', { seg: 14, sides: 6, tint: 1, rot: [0.9, 0, 0] }).ball(0, -0.1, -0.46, 0.045, 0.045, 0.045, '#ffd479', { seg: 8, gloss: 1 }).ball(0, 0.03, 0.3, 0.18, 0.18, 0.18, '#2f2a38', { seg: 9 }),
  head: () => {
    const s = new Sculpt().ball(0, 0, 0, 0.23, 0.21, 0.21, '#2f2a38', { seg: 14, top: '#4a4356' }).ball(0, -0.05, -0.18, 0.115, 0.095, 0.16, '#ffffff', { seg: 10 }).ball(0, 0.1, -0.13, 0.05, 0.12, 0.09, '#ffffff', { seg: 8 }).ball(0, 0.0, -0.335, 0.05, 0.04, 0.035, '#1c1420', { seg: 8, gloss: 1 });
    s.ball(0.02, -0.13, -0.24, 0.04, 0.075, 0.025, '#ff7d86', { seg: 7, rot: [0.5, 0, 0] });
    return s.both((k) => s.ball(k * 0.17, 0.17, 0.04, 0.075, 0.13, 0.05, '#2f2a38', { seg: 8, rot: [0, 0, k * -0.5] }).ball(k * 0.225, 0.2, -0.02, 0.05, 0.06, 0.05, '#4a4356', { seg: 7 }).ball(k * 0.1, 0.05, -0.18, 0.04, 0.052, 0.03, '#ffffff', { seg: 8, gloss: 1 }).ball(k * 0.098, 0.047, -0.205, 0.022, 0.03, 0.015, '#1c1420', { seg: 6 }));
  },
  leg: () => new Sculpt().rope([[0, 0, 0], [0, -0.26, 0]], [0.065, 0.05], '#2f2a38', { seg: 7 }).ball(0, -0.3, -0.02, 0.065, 0.045, 0.085, '#ffffff', { seg: 7 }),
  tail: () => new Sculpt().rope([[0, 0, 0], [0, 0.12, 0.16], [0, 0.32, 0.22]], [0.05, 0.085, 0.07], '#2f2a38', { seg: 8 }).ball(0, 0.39, 0.22, 0.065, 0.085, 0.065, '#ffffff', { seg: 8 }),
};

export function defineHerd(pools) {
  const small = (f) => () => f().build({ reach: 0.12, ao: 0.5 });
  for (const [k, f] of Object.entries(sheepParts)) pools.define('sheep.' + k, small(f), { max: k === 'leg' ? 160 : 40 });
  for (const [k, f] of Object.entries(dogParts)) pools.define('dog.' + k, small(f), { max: k === 'leg' ? 32 : 8 });
  for (const [k, f] of Object.entries(foxParts)) pools.define('fox.' + k, small(f), { max: k === 'leg' ? 32 : 8 });
  for (const [k, f] of Object.entries(emberParts)) pools.define('ember.' + k, small(f), { max: k === 'leg' || k === 'wing' ? 32 : 8 });
  pools.define('duckling', () => sculptDuck('yellow', { ring: false }).build({ reach: 0.12 }), { max: 24 });
}

/** @param {{pen:any, ground:any}} ctx */
export function createHerd({ pen, ground }) {
  const memory = new Map();
  let stamp = 0;
  function walker(key, x, y, z, yaw, dt) {
    let m = memory.get(key);
    if (!m || hypot(x - m.x, z - m.z) > 4) memory.set(key, (m = { x, z, y, yaw, walk: 0, v: 0, head: 0, still: 0, turn: 0 }));
    const d = hypot(x - m.x, z - m.z), v = d / max(dt, 1e-3);
    m.v += (min(v, 12) - m.v) * damp(14, dt);
    m.walk += d;
    m.turn += (clamp(wrap(yaw - m.yaw) / max(dt, 1e-3), -5, 5) - m.turn) * damp(8, dt);
    m.yaw += wrap(yaw - m.yaw) * damp(18, dt);
    m.still = m.v < 0.25 ? m.still + dt : 0;
    Object.assign(m, { x, y, z, stamp });
    return m;
  }
  const hash = (n) => ((n * 2654435761) >>> 0) / 4294967296;
  const herd = {
    begin: () => stamp++,
    end() {
      for (const [k, m] of memory) if (m.stamp !== stamp) memory.delete(k);
    },
    get size() { return memory.size; },
    /**
     * A sheep. The same for real and fake ones.
     * @param {string|number} key keeps the walk of this animal together @param {number} seed 0..255 small differences in size and wool
     * @param {number} hop metres above the ground @param {boolean} [charge] head down, about to butt
     */
    sheep(key, x, y, z, yaw, hop, t, dt, seed = 0, charge = false, size = 1) {
      const m = walker(key, x, y, z, yaw, dt), h = hash(seed + 11), s = (0.94 + h * 0.14) * size, run = clamp((m.v - 2.2) / 2.5), k = clamp(m.v / 1.1), f = m.walk * (5.6 - run * 2.3), air = clamp(hop * 6);
      // Grazes when it stands, looks up and chews from time to time.
      const chew = sin(t * 0.55 + h * 40) > 0.35 ? 0 : 1, low = charge ? 0.75 : m.still > 0.5 && hop < 0.02 ? chew : 0;
      m.head += (low - m.head) * damp(5, dt);
      const bob = abs(sin(f)) * (0.02 + 0.07 * run) * k, tint = h > 0.86 ? '#ffe9cf' : h > 0.7 ? '#f3ece4' : '#ffffff';
      ground.put(x, y - hop + 0.04, z, 0.62 * s * (1 - min(0.4, hop * 0.3)), '#1d2a33', 0.5 / (1 + hop), 0);
      pen.at(x, y, z, m.yaw, s).move(0, 0.29 + bob, 0);
      pen.push().move(0, 0.24, 0).turn(-0.05 * sin(f * 2) * k * (1 + run * 3) + air * 0.18, 0, 0.05 * sin(f) * k).put('sheep.body', tint);
      pen.push().move(0, 0.1, -0.42).turn(-m.head * 0.95 + 0.06 * sin(f * 2) * k + (m.head > 0.5 ? 0.06 * sin(t * 9 + h * 9) : 0) + air * 0.3, clamp(m.turn * 0.2, -0.6, 0.6) + (low ? 0 : 0.25 * sin(t * 0.8 + h * 20) * (1 - k)), 0).put('sheep.head', tint).pop().pop();
      for (let i = 0; i < 4; i++) {
        const front = i < 2, side = i % 2 ? 1 : -1, w = run > 0.5 ? sin(f * 1.6 + (front ? 0 : 2.4) + side * 0.3) : sin(f + (front === side > 0 ? 0 : PI));
        pen.push().move(side * 0.16, 0.02, front ? -0.24 : 0.27).turn(w * 0.62 * k * (1 - air) + air * (front ? 0.9 : -0.9), 0, 0).put('sheep.leg').pop();
      }
      return m;
    },
    /** Dog, fox kit, dragonling, lamb: the same four-legged walk in other clothes. */
    beast(kind, key, x, y, z, yaw, t, dt, { size = 1, color = '#ffffff', hop = 0, sit = 0, bark = 0, wings = 0 } = {}) {
      if (kind === 'lamb') return herd.lamb(key, x, y, z, yaw, t, dt, size, hop);
      const dog = kind === 'dog', tall = dog ? 0.34 : 0.18, long = dog ? 0.25 : 0.14, wide = dog ? 0.13 : 0.075, neck = dog ? [0.24, -0.36] : [0.17, -0.2];
      const m = walker(key, x, y, z, yaw, dt), k = clamp(m.v / 1.5), run = clamp((m.v - 2.5) / 3), f = m.walk * (dog ? 3.1 : 5.2), hopY = hop + (run > 0.3 ? abs(sin(f)) * 0.12 * run * (dog ? 1.4 : 1) : 0), rest = m.still > 1.2 ? 1 : 0;
      m.sit = (m.sit ?? 0) + ((sit || rest) - (m.sit ?? 0)) * damp(6, dt);
      ground.put(x, y + 0.04, z, (dog ? 0.62 : 0.34) * size, '#1d2a33', 0.45, 0);
      pen.at(x, y, z, m.yaw, size).move(0, tall + hopY + abs(sin(f * 2)) * 0.02 * k - m.sit * tall * 0.18, 0);
      pen.push().turn(m.sit * 0.62 + sin(f * 2) * 0.12 * run, 0, 0.04 * sin(f) * k).put(kind + '.body', color);
      pen.push().move(0, neck[0], neck[1]).turn(-m.sit * 0.62 + 0.08 * sin(t * 3) + bark * 0.4, 0.35 * sin(t * 1.1) * (1 - k) - m.turn * 0.1, 0.18 * sin(t * 0.7) * (1 - k)).put(kind + '.head', color).pop();
      pen.push().move(0, 0.05, dog ? 0.36 : 0.2).turn(0.1, 0.65 * sin(t * (k > 0.3 ? 15 : 9)), 0).put(kind + '.tail', color).pop();
      if (kind === 'ember') for (const side of [-1, 1]) pen.push().move(side * 0.1, 0.1, 0.02).turn(0, side < 0 ? PI : 0, 0.35 + (wings || run ? 0.7 * sin(t * 24) : 0.1 * sin(t * 3))).put('ember.wing').pop();
      pen.pop();
      for (let i = 0; i < 4; i++) {
        const front = i < 2, side = i % 2 ? 1 : -1, w = run > 0.4 ? sin(f * 2 + (front ? 0 : 2.6) + side * 0.25) : sin(f * 2 + (front === side > 0 ? 0 : PI));
        pen.push().move(side * wide, front ? -0.04 + m.sit * 0.1 : -0.04 - m.sit * tall * 0.25, front ? -long : long).turn(w * (0.6 + run * 0.4) * k + (front ? 0 : m.sit * 1.1), 0, 0).put(kind + '.leg').pop();
      }
      return m;
    },
    lamb(key, x, y, z, yaw, t, dt, size, hop) {
      return herd.sheep(key, x, y + hop, z, yaw, hop, t, dt, 3, false, size);
    },
    /** A duckling that waddles behind or ahead of somebody. */
    duckling(key, x, y, z, yaw, t, dt, size = 0.5) {
      const m = walker(key, x, y, z, yaw, dt), k = clamp(m.v / 1.2), s = sin(m.walk * 9 / size * 0.5);
      ground.put(x, y + 0.03, z, 0.36 * size, '#1d2a33', 0.45, 0);
      pen.at(x, y + abs(s) * 0.07 * k * size, z, m.yaw, size).turn(0, 0.12 * s * k, 0.28 * s * k).put('duckling');
      return m;
    },
    forget: () => memory.clear(),
  };
  return herd;
}
export { floor };
