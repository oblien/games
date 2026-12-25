// Where everything around the lawn stands. Pure and the same on every device: the painter draws shadows and beds for it,
// scenery.js the models. d is always the distance from the fence in metres.
import { insideArena } from './paint.js';
import { themeOf } from './themes.js';

const cache = new WeakMap();
/** Size of the ground a model needs, metres. */
const ROOM = { oak: 2.3, pine: 1.7, blossom: 2.1, dead: 1.6, bush: 1, flowers: 0.8, rock: 1.1, house: 5, bench: 1.4, lamp: 0.7, umbrella: 1.9, pool: 5, dog: 1.2, trampoline: 1.8, fountain: 3, slide: 2.6, cart: 1.6, green: 4.2, sunflower: 0.7, crops: 5.4, tractor: 2.4, crow: 1, hayroll: 1.4, igloo: 2.6, crystal: 1.2, sled: 1.2, basalt: 1.8, vent: 2.6, mushroom: 0.7, wash: 2.2, grill: 0.9 };
/** What may stand between the camera and the lawn. */
const LOW = new Set(['bush', 'flowers', 'rock', 'crystal', 'mushroom', 'sled', 'sunflower', 'dog', 'grill']);
const SHADOW = { oak: 2.1, blossom: 2, pine: 1.5, dead: 0.9, bush: 0.9, rock: 1, umbrella: 1.6, dog: 0.9, trampoline: 1.6, slide: 1.6, cart: 1.2, tractor: 1.8, hayroll: 1.1, igloo: 2.3, crystal: 0.9, basalt: 1.5, bench: 1, lamp: 0.3, crow: 0.4, house: 4.4, fountain: 2.4, sled: 0.8, mushroom: 0.5, grill: 0.5, sunflower: 0.3, wash: 0.7 };

const RECIPES = {
  yard: { few: [['house', 5, 13, 17], ['pool', 1, 6, 8], ['trampoline', 1, 4, 6], ['umbrella', 2, 3, 6], ['wash', 1, 5, 8], ['dog', 2, 1.8, 3], ['grill', 2, 1.6, 3]], many: [['oak', 30, 3.4, 22], ['bush', 34, 1.4, 12], ['flowers', 44, 1, 9]] },
  park: { few: [['fountain', 1, 7, 9], ['slide', 1, 6, 9], ['bench', 9, 1.6, 2.4], ['lamp', 9, 1.8, 2.4], ['umbrella', 2, 5, 9]], many: [['oak', 24, 4.5, 22], ['blossom', 16, 4, 16], ['bush', 24, 3.6, 14], ['flowers', 40, 1, 9]] },
  golf: { few: [['green', 4, 6.5, 12], ['cart', 3, 2.4, 5], ['umbrella', 2, 3, 6], ['bench', 3, 1.6, 2.4]], many: [['oak', 22, 4, 22], ['pine', 10, 8, 22], ['bush', 24, 1.6, 12], ['flowers', 34, 1, 9]] },
  farm: { few: [['crops', 7, 6.5, 14], ['tractor', 1, 3, 5], ['crow', 2, 3, 5], ['hayroll', 9, 2, 12], ['house', 1, 15, 17]], many: [['sunflower', 54, 1, 3.4], ['oak', 18, 5, 22], ['bush', 16, 1.6, 12], ['flowers', 18, 1, 6]] },
  frost: { few: [['igloo', 2, 5, 9], ['sled', 3, 1.8, 4], ['lamp', 4, 1.6, 2.4], ['house', 2, 14, 17]], many: [['pine', 44, 3, 23], ['crystal', 16, 1.4, 10], ['bush', 20, 1.4, 12], ['rock', 10, 2, 12]] },
  volcano: { few: [['vent', 6, 4.5, 12]], many: [['basalt', 22, 3, 20], ['dead', 14, 3, 16], ['rock', 26, 1.5, 14], ['crystal', 26, 1.4, 12], ['bush', 10, 1.4, 8]] },
};

function dice(text) {
  let s = 2166136261;
  for (const c of text) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * @param {import('../../sim/arenas.js').Arena} a
 * @returns {{items:{model:string, x:number, z:number, turn:number, size:number, k:number}[], marks:object[], hero:{x:number, z:number, size:number}, hills:object[], reach:number}}
 */
export function planScenery(a) {
  if (cache.has(a)) return cache.get(a);
  const T = themeOf(a), r = dice(a.key + a.theme), inside = insideArena(a), items = [], marks = [], X = a.w / 2, Z = a.h / 2, recipe = RECIPES[a.theme] ?? RECIPES.yard;
  const big = Math.sqrt((a.w + a.h) / 132); // recipes are written for 76 x 56 m
  /** A free place at an angle, d metres outside of the fence. */
  const spot = (t, d) => {
    const s = Math.sin(t), c = Math.cos(t);
    let far = Math.min(X, Z) * 0.9;
    while (far < 200 && inside(s * far, c * far) > -d) far += 0.4;
    return { x: s * far, z: c * far };
  };
  const place = (model, near, far, tries = 14, sector = null) => {
    for (let n = 0; n < tries; n++) {
      const t = sector ? sector[0] + r() * (sector[1] - sector[0]) : r() * Math.PI * 2, d = near + r() ** 1.25 * (far - near), p = spot(t, d), room = ROOM[model] ?? 1;
      if (p.z > Z * 0.62 && !LOW.has(model) && !(inside(p.x, p.z) < -15)) continue; // the camera is there
      if (inside(p.x, p.z) > -room * 0.72 - 0.35) continue;
      if (items.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < (room + (ROOM[o.model] ?? 1)) * 0.86)) continue;
      const face = ['house', 'bench', 'slide', 'igloo', 'dog', 'umbrella', 'crow'].includes(model);
      const it = { model, x: p.x, z: p.z, turn: face ? Math.atan2(-p.x, -p.z) * (model === 'house' ? 0.35 : 1) + (r() - 0.5) * 0.3 : r() * 6.28, size: 0.84 + r() * 0.36, k: Math.floor(r() * 1000) };
      items.push(it);
      return it;
    }
    return null;
  };
  for (const [model, n, near, far] of recipe.few) for (let k = 0; k < n; k++) place(model, near, far, 40, model === 'house' ? [Math.PI * 0.62, Math.PI * 1.38] : null);
  for (const [model, n, near, far] of recipe.many) for (let k = 0; k < Math.round(n * big); k++) place(model, near, far);

  for (const o of items) {
    const s = SHADOW[o.model];
    if (s) marks.push({ kind: 'shadow', x: o.x - 0.3 * s, z: o.z - 0.12 * s, rx: s * o.size, rz: s * o.size * 0.8, k: 0.62, soft: 1.1 });
    if (o.model === 'flowers') marks.push({ kind: 'spot', x: o.x, z: o.z, rx: 0.95 * o.size, rz: 0.75 * o.size, color: T.soil, soft: 0.35, k: 0.55, wobble: 0.1 });
    else if (o.model === 'pool') {
      marks.push({ kind: 'spot', x: o.x, z: o.z, rx: 4.4, rz: 3.1, color: '#f4ead2', soft: 0.2 }, { kind: 'spot', x: o.x, z: o.z, rx: 3.6, rz: 2.35, color: '#2fb4e8', soft: 0.2 }, { kind: 'spot', x: o.x + 0.2, z: o.z + 0.35, rx: 2.9, rz: 1.7, color: '#57cdf5', soft: 0.9 });
    } else if (o.model === 'green') {
      marks.push({ kind: 'spot', x: o.x, z: o.z, rx: 4.3, rz: 3.2, color: '#5fae3f', soft: 0.4, wobble: 0.2 }, { kind: 'spot', x: o.x, z: o.z, rx: 3.5, rz: 2.5, color: '#b0ea72', soft: 0.3, wobble: 0.2 }, { kind: 'spot', x: o.x + 4.6, z: o.z + 1, rx: 1.7, rz: 1.1, color: T.sand, soft: 0.3 });
    } else if (o.model === 'crops') marks.push({ kind: 'rows', x: o.x, z: o.z, rx: 4.6, rz: 3.1, turn: (o.k % 2) * 0.2 - 0.1, color: '#9a6a3c' });
    else if (o.model === 'vent') marks.push({ kind: 'spot', x: o.x, z: o.z, rx: 2.5 * o.size, rz: 1.8 * o.size, color: '#2c1c20', soft: 0.5, wobble: 0.3 }, { kind: 'spot', x: o.x, z: o.z, rx: 1.9 * o.size, rz: 1.25 * o.size, color: '#ff7a1e', soft: 0.3, wobble: 0.2, glow: 1 });
    else if (o.model === 'igloo') marks.push({ kind: 'spot', x: o.x, z: o.z, rx: 3.2, rz: 2.8, color: '#cfe4f2', soft: 0.8 });
    else if (o.model === 'fountain') marks.push({ kind: 'spot', x: o.x, z: o.z, rx: 3.8, rz: 3.8, color: T.path, soft: 0.3, grain: 0.08 });
    else if (o.model === 'house') marks.push({ kind: 'patch', x: o.x + Math.sin(o.turn) * 5, z: o.z + Math.cos(o.turn) * 5, rx: 0.75, rz: 3.4, turn: o.turn, color: T.path, soft: 0.3, grain: 0.1 });
    else if (o.model === 'bench') marks.push({ kind: 'patch', x: o.x, z: o.z, rx: 1.3, rz: 0.8, turn: o.turn, color: T.path, soft: 0.3, grain: 0.1 });
  }
  // A path from the fence to the hero, so the eye finds it.
  const reach = Math.max(X, Z * 1.2), hero = { x: a.w * 0.1, z: -Z - 27 - a.h * 0.05, size: 1 };
  for (let k = 0; k < 11; k++) marks.unshift({ kind: 'spot', x: hero.x + Math.sin(k * 0.6) * 1.6, z: -Z - 1.5 - k * 2.3, rx: 1.35, rz: 1.75, color: T.path, soft: 0.5, grain: 0.08 });
  items.forEach((o, i) => { if (Math.abs(o.x - hero.x) < 2.8 + (ROOM[o.model] ?? 1) * 0.5 && o.z < -Z && o.model !== 'house') items[i] = null; });
  const hills = [];
  for (let k = 0; k < 15; k++) {
    const t = Math.PI * (0.42 + (k / 14) * 1.16) + (r() - 0.5) * 0.1, far = reach + 62 + (k % 2) * 34 + r() * 14, w = 26 + r() * 20;
    hills.push({ x: Math.sin(t) * far, z: Math.cos(t) * far, rx: w, rz: w * 0.7, h: 7 + r() * 9 + (k % 2) * 7, back: k % 2 });
  }
  const plan = { items: items.filter(Boolean), marks, hero, hills, reach };
  cache.set(a, plan);
  return plan;
}
