// Furnishes a world. Same layout + seed + open zones = the same furniture on every device, no network traffic.
import { createRng, hash } from '../../../../shared/rng.js';
import { DEG, cm, milli, rotate, wrap } from './math.js';
import { COLORS, KIND, KINDS } from './tables.js';
import { createSpace } from './space.js';
import { sceneOf } from './vignettes.js';

/** Which zones a round opens: neighbours of a random start, so the open part always hangs together */
export function openZones(layout, count, seed) {
  const rng = createRng(hash(seed, 'zones')), n = layout.zones.length;
  if (count >= n) return layout.zones.map(() => true);
  const touch = (a, b) => {
    const [p, q] = [layout.zones[a].rect, layout.zones[b].rect];
    const gapX = Math.max(p[0], q[0]) - Math.min(p[2], q[2]), gapZ = Math.max(p[1], q[1]) - Math.min(p[3], q[3]);
    return gapX < 2.6 && gapZ < 2.6 && !(gapX > -2 && gapZ > -2);
  };
  const chosen = [rng.int(0, n - 1)];
  while (chosen.length < count) {
    const next = layout.zones.map((_, i) => i).filter((i) => !chosen.includes(i) && chosen.some((c) => touch(c, i)));
    if (!next.length) break;
    chosen.push(rng.pick(next));
  }
  return layout.zones.map((_, i) => chosen.includes(i));
}

/**
 * @param {import('./types.js').Layout} layout
 * @param {number} seed
 * @param {boolean[]} [open]
 * @returns {{props: import('./types.js').Prop[], space: import('./space.js').Space, dropped: {place:number, v:string, kind:string, why:string, x:number, z:number}[]}}
 *   space already contains every prop. dropped lists pieces that did not fit, the world checker shows them
 */
export function dress(layout, seed, open = layout.zones.map(() => true)) {
  const space = createSpace(layout, open);
  /** @type {import('./types.js').Prop[]} */
  const props = [];
  const dropped = [];
  const add = (kind, color, x, y, z, yaw, on, hook) => {
    const id = props.length;
    props.push({ id, kind, color, x, y, z, yaw, zone: space.zoneAt(x, z), on, hook });
    space.put(id, kind, x, y, z, yaw);
    return id;
  };
  /** Try the wanted pose, then small shifts. */
  const place = (kind, x, y, z, yaw, hook) => {
    for (const [dx, dz] of [[0, 0], [0.06, 0], [-0.06, 0], [0, 0.06], [0, -0.06], [0.1, 0.1], [-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1]]) {
      const px = cm(x + dx), pz = cm(z + dz), fit = space.fits(kind, px, y, pz, yaw, { hook });
      if (fit.ok) return { x: px, z: pz };
      place.why = fit.why;
      if (hook) break;
    }
    return null;
  };

  layout.places.forEach((spot, index) => {
    const scene = sceneOf(layout, spot.v);
    if (!scene) throw Error('Unknown vignette ' + spot.v);
    const rng = createRng(hash(layout.id, seed, index)), base = spot.y ?? space.floor(spot.x, spot.z)?.y ?? 0, turn = spot.yaw * DEG;
    const ids = [], tint = {};
    scene.pieces.forEach(([id, px, pz, deg, opt = {}], n) => {
      const kind = KIND[id], color = rng.chance(0.8) ? (tint[id] ??= rng.int(0, COLORS - 1)) : rng.int(0, COLORS - 1);
      const skip = opt.opt && rng.chance(0.25), jx = rng.range(-0.03, 0.03), jz = rng.range(-0.03, 0.03), ja = rng.range(-4, 4) * DEG;
      if (skip || (opt.on !== undefined && ids[opt.on] === undefined)) return;
      const small = opt.on !== undefined || opt.y !== undefined ? 0.4 : 1, [dx, dz] = rotate(px + jx * small, pz + (opt.hook ? 0 : jz * small), turn);
      const under = opt.on === undefined ? null : props[ids[opt.on]];
      const y = milli(under ? under.y + KINDS[under.kind].h : opt.y !== undefined ? base + opt.y : (space.floor(spot.x + dx, spot.z + dz, base + 0.4)?.y ?? base));
      const yaw = milli(wrap(turn + deg * DEG + (opt.hook ? 0 : kind.round ? rng.range(-3, 3) : ja)));
      const at = place(kind.index, spot.x + dx, y, spot.z + dz, yaw, !!opt.hook);
      if (at) ids[n] = add(kind.index, color, at.x, y, at.z, yaw, under ? under.id : -1, !!opt.hook);
      else dropped.push({ place: index, v: spot.v, kind: id, why: place.why, x: cm(spot.x + dx), z: cm(spot.z + dz) });
    });
  });
  const rng = createRng(hash(layout.id, seed, 'singles'));
  layout.singles.forEach((s, n) => {
    const kind = KIND[s.kind];
    if (!kind) throw Error('Unknown kind ' + s.kind);
    const y = milli(s.y ?? space.floor(s.x, s.z)?.y ?? 0), yaw = milli(wrap(s.yaw * DEG + rng.range(-4, 4) * DEG)), at = place(kind.index, s.x, y, s.z, yaw, !!s.hook);
    if (at) add(kind.index, rng.int(0, COLORS - 1), at.x, y, at.z, yaw, -1, !!s.hook);
    else dropped.push({ place: -1 - n, v: 'single', kind: s.kind, why: place.why, x: s.x, z: s.z });
  });

  // A lone television is a trap for whoever copies it: rare kinds become the most common kind of their class.
  const count = (k) => props.reduce((n, p) => n + (p.kind === k && open[p.zone] ? 1 : 0), 0);
  for (const k of KINDS) {
    const copies = count(k.index);
    if (!copies || copies >= 3) continue;
    const others = KINDS.filter((q) => q.cls === k.cls && q !== k && q.id !== 'wanderer').map((q) => [q, count(q.index)]).filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1] || a[0].index - b[0].index);
    for (const p of props) {
      if (p.kind !== k.index || !open[p.zone] || props.some((q) => q.on === p.id)) continue;
      const swap = others.find(([q]) => space.fits(q.index, p.x, p.y, p.z, p.yaw, { skip: p.id, hook: p.hook }).ok);
      if (!swap) continue;
      p.kind = swap[0].index;
      space.put(p.id, p.kind, p.x, p.y, p.z, p.yaw);
    }
  }
  return { props, space, dropped };
}

/** Everything that follows from world, seed and open zones. key changes exactly when the furniture changes. */
export function buildRound(world, seed, open) {
  const { props, space } = dress(world.layout, seed, open);
  return { key: world.id + ':' + seed + ':' + open.map(Number).join(''), world, open, seed, props, space };
}
