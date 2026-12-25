// CORE. What the screen draws: smooth motion of everything, the own villager moved at once, targets and clocks.
// createViewer turns shared facts and snapshots into a View. createClient feeds it from the network and predicts the own villager.
// dev/puppet.js feeds the same viewer without a network, so scenery, figures and interface can be built and photographed alone.
import { createInterpolator, createSelf } from '../../../../shared/interp.js';
import { SHOVE } from '../data/rules.js';
import { BLUEPRINTS } from '../data/blueprints.js';
import { elements, timetable } from '../data/seasons.js';
import { packInput, readSnapshot } from '../protocol.js';
import { createGround, movingSolids } from '../sim/ground.js';
import { moveBody, PREDICTED } from '../sim/move.js';
import { aimUse, paysAt } from '../sim/aim.js';

/**
 * One rendered frame. The object and its maps are reused: copy what you keep.
 * @typedef {object} View
 * @property {number} time simulation ms that is drawn now (a little in the past) @property {number} now newest simulation ms, for clocks and cooldowns
 * @property {number} dt seconds since the last frame @property {boolean} ready false until the first snapshot
 * @property {import('../protocol.js').Shared} shared @property {import('../protocol.js').MatchInfo} match same as shared.match
 * @property {number} t ms since this segment started, at `now` @property {number} left seconds until it ends, Infinity without a clock
 * @property {any} el elements() at `time`: flood, wave, gust, rain, storm, snow, night ... @property {{at:number,id:string}[]} cues timetable of the season
 * @property {import('../sim/ground.js').Ground} ground
 * @property {Map<number, import('../protocol.js').BodyRow & {info: import('../protocol.js').BodyInfo}>} bodies
 * @property {Map<number, import('../protocol.js').AnimalRow & {info: {kind:string,name:string,shorn?:boolean}}>} animals
 * @property {Map<number, import('../protocol.js').BeastRow>} beasts @property {Map<number, import('../protocol.js').ItemRow>} items
 * @property {Uint8Array|null} mown cells @property {number} mownRev changes when mown changed
 * @property {any} me own row in `bodies` (predicted) or null @property {number} myId -1 when watching
 * @property {import('../sim/aim.js').Aim|null} aim what USE would do @property {any} pays where the own load earns something
 */
export function createViewer() {
  const smooth = { yaw: 'angle', up: 'linear', prog: 'linear' };
  const kinds = { bodies: createInterpolator(smooth, { snap: 5 }), animals: createInterpolator(smooth, { snap: 5 }), beasts: createInterpolator(smooth, { snap: 5 }), items: createInterpolator(smooth, { snap: 4 }) };
  let ground = createGround('kuci'), table = '', aimed = 0;
  /** @type {View} */
  const view = { time: 0, now: 0, dt: 0, ready: false, shared: {}, match: null, t: 0, left: Infinity, el: elements(0, 0), cues: [], ground, bodies: new Map(), animals: new Map(), beasts: new Map(), items: new Map(), mown: null, mownRev: 0, me: null, myId: -1, aim: null, pays: null };
  const rows = (list) => list.map((r) => [r.id, r]);
  const scene = { ground, season: 0, kind: 'yard', now: 0, bodies: [], animals: [], items: [], homes: [], nodes: null, caravan: null };
  const viewer = {
    view,
    /** @returns decoded snapshot or null */
    push(time, text, reset = false) {
      const snap = readSnapshot(text);
      if (!snap) return null;
      if (reset) for (const k of Object.values(kinds)) k.reset();
      for (const k of Object.keys(kinds)) kinds[k].push(time, rows(snap[k]));
      if (snap.mown ? !view.mown || snap.mown.some((v, i) => v !== view.mown[i]) : view.mown) {
        view.mown = snap.mown;
        view.mownRev++;
      }
      view.ready = true;
      return snap;
    },
    shared(shared) {
      view.shared = shared;
      view.match = shared.match ?? null;
      if (view.match && view.match.map !== ground.map.id) view.ground = scene.ground = ground = createGround(view.match.map);
      const m = view.match, key = m ? m.season + m.mods.join() : '';
      if (m && key !== table) {
        table = key;
        view.cues = timetable(m.season, m.mods);
      }
    },
    /** @param {number} time what to draw @param {number} now newest host time @param {number} dt seconds */
    sample(time, now, dt) {
      const { shared, match } = view;
      view.time = time;
      view.now = now;
      view.dt = dt;
      for (const k of Object.keys(kinds)) view[k] = kinds[k].sample(time);
      for (const info of shared.bodies ?? []) {
        const row = view.bodies.get(info.id);
        if (row) row.info = info;
      }
      for (const info of shared.animals ?? []) {
        const row = view.animals.get(info.id);
        if (row) row.info = info;
      }
      // Rows without facts yet (they travel on another channel) wait for them.
      for (const k of ['bodies', 'animals']) for (const [id, row] of view[k]) if (!row.info) view[k].delete(id);
      if (match) {
        view.t = Math.max(0, now - match.t0);
        view.left = match.t1 ? Math.max(0, (match.t1 - now) / 1000) : Infinity;
        elements(match.season, match.kind === 'season' ? Math.max(0, time - match.t0) : 0, match.mods, view.el);
      }
      return view;
    },
    /** Gates, holes and buildings as the simulation sees them */
    moving(out = {}) {
      const homes = view.shared.homes ?? [], c = view.shared.caravan;
      out.time = view.now;
      out.gates = homes.map((h) => h.open || h.dark);
      out.holes = homes.flatMap((h) => h.holes);
      out.extra = movingSolids(ground, homes, !!c && view.now >= c.from && view.now < c.to, (id) => BLUEPRINTS.find((b) => b.id === id)?.season ?? 1);
      return out;
    },
    /** Ten times per second: what would USE do, where does the load pay */
    look() {
      if (!view.me || !view.match || view.now - aimed < 100) return;
      aimed = view.now;
      Object.assign(scene, { season: view.match.season, kind: view.match.kind, now: view.now, bodies: [...view.bodies.values()], animals: [...view.animals.values()].map((a) => Object.assign(a, { kind: a.info.kind })), items: [...view.items.values()], homes: view.shared.homes ?? [], nodes: view.shared.nodes, caravan: view.shared.caravan });
      const me = Object.assign(Object.create(view.me), { house: view.me.info.house, home: view.me.info.home, v: view.me.info.v });
      view.aim = aimUse(scene, me);
      view.pays = paysAt(scene, me);
    },
  };
  return viewer;
}

/**
 * @param {() => ReturnType<typeof import('../../../../shared/net.js').createNet>} net getter, the network calls back before createNet returns
 */
export function createClient(net) {
  const viewer = createViewer(), { view } = viewer, self = createSelf({ ignore: 0.1, snap: 3.5, gain: 0.22 });
  const own = { x: 0, z: 0, up: 0, yaw: 0, vx: 0, vz: 0, vy: 0, mode: 'go', until: 0, load: 'none', n: 0, v: 0 }, stick = { x: 0, z: 0 }, world = { ground: view.ground, moving: {}, el: {} };
  let hosted = false, id = -1, shoveAt = 0, ox = 0, oz = 0, shownX = 0, shownZ = 0, lastFollow = true;
  /** `following`: the host decides where I am (knocked down, carried, working). Otherwise I move myself. */
  let following = true;

  function host(row, time) {
    const now = net().time();
    if (!PREDICTED.has(row.mode)) {
      following = true;
      return;
    }
    if (following) {
      following = false;
      Object.assign(own, { x: row.x, z: row.z, up: row.up, yaw: row.yaw, vx: 0, vz: 0, vy: 0, mode: row.mode });
      self.reset();
    }
    own.load = row.load;
    own.n = row.n;
    // My own lunge started before the host knew about it.
    if (!(own.mode === 'lunge' && now < own.until) && own.mode !== 'slide') own.mode = row.mode === 'lunge' ? 'go' : row.mode;
    const fix = self.correct(row, now, net().rtt + Math.max(0, now - time));
    own.x += fix.x;
    own.z += fix.z;
    ox -= fix.x;
    oz -= fix.z;
  }

  return {
    view,
    /** Callbacks for createNet */
    onSnapshot(text, { time, reset }) {
      if (reset) {
        following = true;
        self.reset();
      }
      const snap = viewer.push(time, text, reset), row = snap?.bodies.find((b) => b.id === id);
      if (row) host(row, time);
    },
    onShared(shared) {
      viewer.shared(shared);
      const seat = net()?.me?.id, info = shared.bodies?.find((b) => b.seat === seat);
      if ((info?.id ?? -1) !== id) {
        id = info?.id ?? -1;
        following = true;
      }
      if (info) own.v = info.v;
      hosted = true;
    },
    /** Call every frame with the stick in world directions (x east, z south, length up to 1) and the held buttons */
    control(x, z, hold = 0) {
      stick.x = x;
      stick.z = z;
      net().sendInput(packInput(x, z, hold));
    },
    /** One-shot verb: use, shove, shout, big. The own lunge starts at once. @returns {boolean} false: not possible now, the button shakes */
    press(verb) {
      const now = net().time();
      if (verb === 'shove' && !own.n) {
        if (now < shoveAt || following) return false;
        shoveAt = now + SHOVE.cooldownMs;
        own.mode = 'lunge';
        own.until = now + SHOVE.lungeMs;
      }
      net().press(verb, { at: Math.round(now - net().delay) });
      return true;
    },
    /** @returns {View} */
    frame(dt) {
      const n = net(), now = n.time();
      viewer.sample(now - n.delay, n.hostTime(), dt);
      view.myId = id;
      const row = view.bodies.get(id);
      view.me = row ?? null;
      if (row && hosted) {
        if (!following) {
          world.ground = view.ground;
          viewer.moving(world.moving);
          elements(view.match.season, view.match.kind === 'season' ? view.t : 0, view.match.mods, world.el);
          for (let left = Math.min(dt, 0.1); left > 1e-4; left -= 1 / 60) moveBody(own, stick, Math.min(left, 1 / 60), now, world);
          self.record(now, own);
          if (own.mode === 'down') following = true;
          Object.assign(row, { x: own.x, z: own.z, up: own.up, yaw: own.yaw, load: own.load, n: own.n });
          if (own.mode === 'lunge' || own.mode === 'slide') row.mode = own.mode;
        }
        // Corrections and hand-overs between prediction and host never jump: the difference melts away.
        if (following !== lastFollow) {
          ox += shownX - row.x - ox;
          oz += shownZ - row.z - oz;
          lastFollow = following;
        }
        if (Math.hypot(ox, oz) > 3.5) ox = oz = 0;
        const k = Math.exp(-11 * dt);
        ox *= k;
        oz *= k;
        row.x += ox;
        row.z += oz;
        shownX = row.x;
        shownZ = row.z;
      }
      viewer.look();
      return view;
    },
    /** Seconds until the next shove, for the button */
    get shoveIn() {
      return Math.max(0, (shoveAt - net().time()) / 1000);
    },
  };
}
