// node build.mjs --dev people      Owned by people.
// Besides everything of harness.js:
//   __demo.gallery('clerks')   every pose side by side, frozen at the interesting moment. Pages: clerks, more, shoppers, others, hats, aprons
//   __demo.portraits()         photos for cards, locker and awards
//   __demo.crowd('main-street', 8, 24)   the worst case for the budget
import { ACT, CS, FX, HOLD, NS, TWO_BOXES } from '../protocol.js';
import { THING } from '../data/goods.js';
import { APRONS, CLERK_COLORS, HATS, NPC } from '../data/people.js';
import { mountDemo } from './harness.js';
import { createPeopleView } from '../view/people/index.js';
import { createFx } from '../view/fx/index.js';

const G = Math.PI / 4;
const c = (o) => ({ clerk: true, ...o }), n = (kind, o) => ({ kind, ...o });
const PAGES = {
  clerks: [
    c({}), c({ v: 4.2, yaw: G + 0.9 }), c({ v: 4.4, stop: 0.12, yaw: G + 0.9 }), c({ hold: { k: 0, a: 0 }, v: 3.4, yaw: G + 0.7 }), c({ hold: { k: THING.BOX, a: 4 }, v: 2.6, yaw: G + 0.7 }), c({ hold: { k: THING.BOX, a: 1 + TWO_BOXES }, yaw: G + 0.6 }), c({ hold: { k: 8, a: 0 }, yaw: G + 0.5 }),
    c({ hold: { k: HOLD.CLERK, a: 8 }, yaw: G }), c({ st: CS.CARRIED, age: 1.2, ride: 7 }), c({ hold: { k: THING.MOP, a: 0 }, act: ACT.MOP, work: 0.5, yaw: G + 0.8 }), c({ hold: { k: 0, a: 0 }, wind: 1, yaw: G + 0.8 }), c({ hold: { k: THING.BOX, a: 2 }, wind: 1, yaw: G + 0.8 }), c({ act: ACT.THROW, actAge: 0.12, yaw: G + 0.9 }), c({ act: ACT.CATCH, actAge: 0.14, yaw: G + 0.4 }),
    c({ act: ACT.PLACE, actAge: 0.15, yaw: G + 1 }), c({ act: ACT.SHOVE, actAge: 0.16, yaw: G + 1.1 }), c({ act: ACT.SLAP, actAge: 0.16, yaw: G + 0.8 }), c({ st: CS.STUMBLE, age: 0.25, yaw: G + 0.8 }), c({ st: CS.SLIP, age: 0.11, yaw: G + 1.2 }), c({ st: CS.SLIP, age: 0.34, yaw: G + 1.2 }), c({ st: CS.SLIP, age: 1.5, yaw: G + 1.2 }),
  ],
  more: [
    c({ st: CS.FLY, age: 0.55, y: 1.3, yaw: G + 1.4 }), c({ st: CS.FLY, age: 0.32, y: 1.0, yaw: G + 0.5 }), c({ st: CS.WALK, was: CS.DOWN, age: 0.12, yaw: G + 0.6 }), c({ act: ACT.SCAN, actAge: 0.14, yaw: G + 0.2 }), c({ act: ACT.SORRY, actAge: 0.3, yaw: G + 0.9 }), c({ act: ACT.POINT, actAge: 0.4, yaw: G + 0.8 }), c({ act: ACT.DANCE, actAge: 1.12 }),
    c({ act: ACT.CHEER, actAge: 0.6 }), c({ act: ACT.SCRATCH, actAge: 0.5 }), c({ act: ACT.WAVE, actAge: 0.5 }), c({ act: ACT.FIVE, actAge: 0.2, yaw: G + 0.8 }), c({ act: ACT.SNEEZE, actAge: 0.4, yaw: G + 0.6 }), c({ act: ACT.SNEEZE, actAge: 0.6, yaw: G + 0.6 }), c({ st: CS.NAP, age: 2 }),
    c({ fx: FX.HEN }), c({ fx: FX.HEN, v: 4, yaw: G + 0.9 }), c({ fx: FX.HEN, act: ACT.DANCE, actAge: 1.3 }), c({ work: 0.6, yaw: G + 1 }), c({ st: CS.TUG, age: 1, yaw: G + 1.2 }), c({ fx: FX.MASK }), c({ fx: FX.GOLD | FX.JITTER }),
  ],
  shoppers: [
    n(0, { mood: 7, bag: 3 }), n(0, { mood: 4, bag: 1, v: 1.6, yaw: G + 0.6 }), n(0, { mood: 2, bag: 5, want: 4 }), n(0, { mood: 0, want: 3, ask: true, st: NS.WAIT }), n(1, { mood: 6, v: 3.4, bag: 2, yaw: G + 0.8, want: 5 }), n(2, { mood: 6, bag: 2, v: 1.4, yaw: G + 0.4 }), n(3, { mood: 6, v: 1.2, yaw: G + 0.9 }),
    n(4, { mood: 3, bag: 2, st: NS.QUEUE }), n(11, { mood: 7, bag: 1 }), n(0, { mood: 7, st: NS.HAPPY, age: 0.4, bag: 7 }), n(0, { mood: 0, st: NS.STORM, v: 3, age: 1, yaw: G + 0.8 }), n(0, { mood: 0, st: NS.RAGE, age: 1 }), n(0, { mood: 6, st: NS.LAUGH, age: 0.7, yaw: G + 0.7 }), n(0, { mood: 3, st: NS.PAY, age: 1.7, bag: 2 }),
    n(0, { st: NS.FIGHT, mood: 1, age: 1, yaw: G + 1.5 }), n(1, { st: NS.FIGHT, mood: 1, age: 1, yaw: G - 1.6 }), n(2, { st: NS.DOWN, mood: 3, age: 1.1, yaw: G + 1.3 }), n(0, { mood: 5, want: 1, bag: 1 }), n(0, { mood: 2, want: 9, ask: true, st: NS.QUEUE }), n(0, { mood: 5, st: NS.POINT, yaw: G + 0.7 }), n(4, { mood: 6, want: 7, bag: 2 }),
  ],
  others: [
    n(NPC.BOSS, {}), n(NPC.BOSS, { v: 1.8, yaw: G + 0.8 }), n(NPC.BOSS, { st: NS.POINT, age: 0.25, yaw: G + 0.7 }), n(NPC.BOSS, { st: NS.POINT, age: 1, yaw: G + 0.8 }), n(NPC.BOSS, { st: NS.DOWN, age: 1.4, yaw: G + 1.2 }), n(NPC.INSPECTOR, { yaw: G + 0.3 }),
    n(NPC.THIEF, { v: 2.4, yaw: G + 0.8 }), n(NPC.THIEF, { v: 0 }), n(NPC.THIEF, { st: NS.STORM, v: 5, age: 1, yaw: G + 0.9 }), n(NPC.THIEF, { st: NS.DOWN, age: 1, yaw: G + 1.2 }), n(NPC.GOLDEN, { mood: 7, bag: 1 }), c({ hold: { k: HOLD.NPC, a: 13 }, yaw: G }),
    n(NPC.GOAT, { yaw: G + 0.7 }), n(NPC.GOAT, { st: NS.CARRIED, age: 1, ride: 11 }), n(NPC.GOAT, { st: NS.EAT, age: 1, yaw: G + 1 }), n(NPC.RACCOON, { yaw: G + 0.5 }), n(NPC.RACCOON, { v: 4, yaw: G + 1 }), n(NPC.GOOSE, { yaw: G + 0.6 }), n(NPC.GOOSE, { v: 3.4, yaw: G + 0.9 }),
  ],
  hats: HATS.map((_, i) => c({ hat: i, yaw: G + 0.25 })),
  aprons: APRONS.map((a, i) => c({ apron: a.id, hat: 0, yaw: G + (i % 2 ? 0.2 : -0.1) })),
};

export const mount = (root, game) => {
  const app = mountDemo(root, game, { people: createPeopleView, fx: createFx }, { map: 'corner-shop', clerks: 6 });
  const D = window.__demo;
  let floor = null, still = null;
  D.gallery = (page = 'clerks', { wide = 7, zoom, seconds = 2.6 } = {}) => {
    if (!still) D.open({ map: 'corner-shop', clerks: 2, busy: false });
    const { scene3, demo } = D, { model } = demo, { THREE, scene } = scene3, cells = PAGES[page], X = 60, Z = 60, dx = page === 'hats' || page === 'aprons' ? 1.15 : 1.5, dy = page === 'others' ? 2.7 : 2.3;
    if (!floor) {
      floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#f3e6cf', roughness: 0.9 }));
      floor.rotation.x = -Math.PI / 2, floor.position.set(X, 0, Z), floor.receiveShadow = true;
      scene.add(floor);
    }
    const rows = Math.ceil(cells.length / wide), spot = cells.map((_, i) => { const a = ((i % wide) - (wide - 1) / 2) * dx * 0.7071, b = (Math.floor(i / wide) - (rows - 1) / 2) * dy * 0.7071; return [X + a + b, Z - a + b]; });
    const clerks = new Map(), npcs = new Map(), empty = new Map();
    let t = 0;
    cells.forEach((o, i) => {
      const row = { id: i, x: 0, y: 0, z: 0, yaw: o.yaw ?? G + 0.35, st: 0, act: 0, hold: null, wind: 0, work: 0, fx: o.fx ?? 0, f: 0, kind: o.kind ?? 0, mood: o.mood ?? 5, want: o.want ?? 0, ask: !!o.ask, bag: o.bag ?? 0 };
      (o.clerk ? clerks : npcs).set(i, row);
    });
    const place = () => cells.forEach((o, i) => {
      const r = (o.clerk ? clerks : npcs).get(i), left = seconds - t, v = o.v ?? 0, [x, z] = spot[o.ride ?? i], run = o.stop ? Math.max(0, left - o.stop) : left;
      Object.assign(r, { x: x - Math.sin(r.yaw) * v * run, z: z - Math.cos(r.yaw) * v * run, y: o.y ?? 0 });
      const on = o.st !== undefined && left <= (o.age ?? 9);
      r.st = on ? o.st : (o.was ?? 0);
      r.act = o.act && left <= (o.actAge ?? 9) ? o.act : 0;
      r.hold = o.hold ?? null, r.wind = o.wind ?? 0, r.work = o.work ?? 0;
    });
    demo.update = () => {
      Object.assign(model, { clerks, npcs, items: empty, carts: empty, bigs: empty, racks: [], tills: [], pallets: [], spills: [], point: null, meId: page === 'clerks' ? 0 : -1, me: clerks.get(0) ?? null, ready: true });
      model.people.clear();
      cells.forEach((o, i) => o.clerk && model.people.set(i, { name: 'P' + i, color: CLERK_COLORS[(o.color ?? i) % 8], bot: false, team: i % 2, apron: o.apron ?? APRONS[i % 8].id, hat: o.hat ?? 0 }));
      place();
      model.flush();
    };
    const view = D.parts[1], step = (still ??= view.update.bind(view));
    // the whole time at once, then a still picture: slow computers show the same moment as fast ones
    for (; t < seconds; t = Math.min(seconds, t + 1 / 60)) {
      demo.update(1 / 60), step(1 / 60);
      if (t + 1 / 60 >= seconds) { t = seconds; demo.update(0), step(1 / 60); break; }
    }
    view.update = () => step(0);
    scene3.setBounds({ w: 300, d: 300 });
    D.look(X, Z, zoom ?? 13 / Math.max(wide * dx * 0.62 + 1, (rows * dy) * 0.72 + 1.2));
    scene3.target.set(X, 0, Z), scene3.snap();
  };
  const open = D.open;
  D.open = (o) => ((still = null), open(o));
  D.portraits = () => {
    const box = document.createElement('div'), view = D.parts[1];
    box.style.cssText = 'position:absolute;inset:0;z-index:50;background:#4fc3ff;display:flex;flex-wrap:wrap;gap:4px;align-content:flex-start;padding:8px;overflow:hidden';
    for (let i = 0; i < 24; i++) {
      const img = new Image(), size = i < 8 ? 192 : 128;
      img.src = view.portrait({ apron: APRONS[i % 8].id, color: CLERK_COLORS[i % 8], hat: i % 16, pose: ['stand', 'cheer', 'point', 'sad'][i % 4], bust: i >= 16 }, size);
      img.style.cssText = `width:${size * 0.72}px;height:${size * 0.72}px;border-radius:18px;background:#ffffff55`;
      box.append(img);
    }
    root.append(box);
  };
  D.crowd = (map = 'main-street', clerks = 8, people = 24) => {
    D.open({ map, clerks, busy: true });
    const { S } = D.demo, spots = S.layout.racks.flatMap((r) => r.stands);
    for (let i = S.npcs.length; i < people; i++) S.npcs.push({ id: 30 + i, kind: i % 5, ...spots[(i * 7) % spots.length], y: 0, yaw: 0, vx: 0, vz: 0, st: 0, stT: 0, mood: i % 8, want: 1 + (i % 11), ask: false, bag: i % 7 });
  };
  return app;
};
