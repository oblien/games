// A host without a network and without waiting: staged moments of the game as Views, for pictures and for building the look alone.
// It uses the real snapshot format, the real viewer and the real simulation, so what works here works in a room.
//
// const show = createPuppet('winter');  show.frame(1 / 60) -> View   show.scenes   show.match (change anything you like)
import { ANIMAL_MODES, BEAST_MODES, BODY_MODES, packSnapshot } from '../protocol.js';
import { BLUEPRINTS } from '../data/blueprints.js';
import { SEASONS } from '../data/seasons.js';
import { createViewer } from '../net/client.js';
import { bind, startMatch, step } from '../sim/sim.js';
import { lamb, newAnimal, newBeast, newItem, newMatch, share } from '../sim/state.js';

const FRIENDS = [['s1', 'Nina', 0, 2], ['s2', 'Marko', 1, 1], ['s3', 'Iva', 2, 3], ['s4', 'Luka', 0, 0], ['s5', 'Ana', 1, 4], ['s6', 'Vuk', 2, 5]];

/** A year with six people, jumped to a moment of a season. freeze: nothing moves by itself (rows and poses to look at) */
function year(season, at, { houses = 3, map = 'kuci', size = 2 } = {}) {
  const m = newMatch({ seed: 11, rng: 11, houses, map }), g = bind(m, { time: 1e5 });
  startMatch(g, { people: FRIENDS.map(([seat, name, house, v]) => ({ seat, name, house: house % houses, v, hat: 0 })), size, level: 'neighbour', opts: { length: 'year' } });
  while (!(m.kind === 'season' && m.season === season)) g.next();
  m.t0 = Math.round(g.now - at);
  m.t1 = m.t0 + SEASONS[season].ms;
  m.homes.forEach((h, i) => Object.assign(h, { fire: season === 3 ? 6 - i : 0, pile: 3 + i, stack: season > 1 ? 9 + i * 4 : 2, larder: season > 0 ? 2 + i : 0, rack: season === 1 ? 2 : 0, built: season > 1 ? [BLUEPRINTS[i].id, ...(season > 2 ? [BLUEPRINTS[3 + i].id] : [])] : [], site: season > 0 ? { id: BLUEPRINTS[(season - 1) * 3 + i].id, wood: 1, stone: 1, blows: 2 } : null }));
  if (season > 0) for (let i = 0; i < 6; i++) m.animals.push(Object.assign(lamb(i), { x: -6 + i * 2, z: -5 }));
  return g;
}
const load = (b, kind, n) => Object.assign(b, { load: kind, n });
const place = (m, list, x, z, gap, perRow) => list.map((o, i) => Object.assign(o, { x: x + ((i % perRow) - (perRow - 1) / 2) * gap, z: z + Math.floor(i / perRow) * gap }));

/** name -> { g, still } */
const SCENES = {
  yard() {
    const g = year(0, 5000);
    Object.assign(g.m, { kind: 'yard', t1: 0 });
    g.m.bodies.slice(0, 6).forEach((b, i) => Object.assign(b, g.ground.ring(i, 6)));
    return { g };
  },
  spring: () => ({ g: year(0, 12000) }),
  flood: () => ({ g: year(0, 52000) }),
  summer: () => ({ g: year(1, 12000) }),
  dusk: () => ({ g: year(1, 72000) }),
  autumn: () => ({ g: year(2, 10000) }),
  storm: () => ({ g: year(2, 57000) }),
  winter: () => ({ g: year(3, 20000) }),
  dawn: () => ({ g: year(3, 67000) }),
  lake: () => ({ g: year(1, 12000, { map: 'durmitor' }) }),
  /** every villager in every mode, twelve at a time: ?page=0,1,2 */
  modes(page = 0) {
    const g = year(1, 12000, { size: 4 }), { m } = g;
    m.bodies.forEach((b, i) => Object.assign(b, { mode: BODY_MODES[(page * 12 + i) % BODY_MODES.length], v: i % 6, house: i % 3, prog: 0.5, yaw: 0 }));
    place(m, m.bodies, 0, 0, 2.2, 6);
    return { g, still: true };
  },
  loads() {
    const g = year(2, 10000, { size: 4 }), { m } = g, kinds = [['hay', 5], ['hay', 2], ['log', 3], ['stone', 2], ['milk', 3], ['wheel', 1], ['torch', 1], ['snowball', 1], ['ewe', 1], ['lamb', 2], ['zvonko', 1], ['hay', 7]];
    m.bodies.forEach((b, i) => {
      load(b, ...kinds[i % kinds.length]);
      Object.assign(b, { v: i % 6, yaw: i % 2 ? 0.8 : 3.6 });
      if (['ewe', 'lamb', 'zvonko'].includes(b.load)) for (const a of m.animals.filter((x) => x.kind === b.load && x.mode !== 'carried').slice(0, b.n)) Object.assign(a, { mode: 'carried', by: b.id });
    });
    place(m, m.bodies, 0, 0, 2.4, 6);
    for (const a of m.animals) if (a.mode === 'carried') Object.assign(a, { x: m.bodies[a.by].x, z: m.bodies[a.by].z, up: 1.3 });
    return { g, still: true };
  },
  animals() {
    const g = year(0, 12000), { m } = g;
    m.animals = [...Array(16)].map((_, i) => newAnimal({ id: i, kind: ['ewe', 'ewe', 'lamb', 'zvonko', 'bato'][i % 5], name: 'Pega', mode: ANIMAL_MODES[i % 15], collar: i % 4, full: i % 3 === 0, shorn: i === 6 }));
    place(m, m.animals, 0, 0, 1.9, 6);
    m.bodies.forEach((b) => Object.assign(b, { x: -26 }));
    return { g, still: true };
  },
  beasts() {
    const g = year(3, 20000), { m } = g;
    m.beasts = [...Array(12)].map((_, i) => newBeast({ id: i, kind: ['wolf', 'wolf', 'grey', 'bear', 'dog'][i % 5], mode: BEAST_MODES[i % BEAST_MODES.length], hp: 8 }));
    place(m, m.beasts, 0, 0, 2.6, 5);
    m.bodies.forEach((b) => Object.assign(b, { x: -26 }));
    return { g, still: true };
  },
  items() {
    const g = year(2, 10000), { m } = g;
    m.items = [...Array(27)].map((_, i) => newItem({ id: i + 1, kind: ['hay', 'log', 'stone', 'wheel', 'salt', 'slipper', 'snowball', 'torch', 'hat'][i % 9], yaw: i, up: i > 17 ? 1 : 0 }));
    place(m, m.items, 0, -1, 1.3, 9);
    return { g, still: true };
  },
};
export const SCENE_NAMES = Object.keys(SCENES);

/** @param {string} name one of SCENE_NAMES @param {{page?:number}} [o] */
export function createPuppet(name = 'spring', o = {}) {
  const { g, still } = (SCENES[name] ?? SCENES.spring)(o.page), viewer = createViewer(), { view } = viewer, events = [];
  let time = g.now, sent = -1e9;
  g.emit = (event, data) => events.push([event, data]);
  viewer.shared(JSON.parse(JSON.stringify({ lobby: { phase: 'play' }, ...share(g.m) })));
  view.myId = 0;
  function send() {
    sent = time;
    viewer.push(time, packSnapshot(g.m));
    viewer.shared(JSON.parse(JSON.stringify({ lobby: { phase: 'play' }, ...share(g.m) })));
  }
  send();
  return {
    match: g.m, g, view, scenes: SCENE_NAMES,
    /** Events since the last call, [name, data] */
    events: () => events.splice(0),
    /** @returns {import('../net/client.js').View} */
    frame(dt = 1 / 60) {
      for (let left = dt; left > 1e-4; left -= 1 / 30) {
        time += Math.min(left, 1 / 30) * 1000;
        if (still) g.now = time;
        else step(g, Math.min(left, 1 / 30), time);
      }
      if (time - sent > 66) send();
      viewer.sample(time - 80, time, dt);
      view.me = view.bodies.get(view.myId) ?? null;
      viewer.look();
      return view;
    },
  };
}
