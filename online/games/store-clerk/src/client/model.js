// The world as this screen shows it. Views read it and never touch net.js or the rules. Filled by client/client.js (real game) or dev/demo.js (puppet show).
//
// model.clerks, npcs, items, carts, bigs   Map id -> row, positions already smoothed, fields as in protocol.js
// model.racks, tills, pallets, spills      arrays, fields as in protocol.js
// model.on('timber', (data, late) => {})   facts at the moment they become visible. late: ms, skip sounds and particles above 400
// The rows are reused: read them every frame, never keep or change them.
import { createInterpolator } from '../../../../shared/interp.js';
import { decodeFrame } from '../protocol.js';
import { MAP_IDS } from '../data/maps.js';
import { getLayout } from '../sim/layout.js';
import { freshRound } from '../sim/state.js';
import { BOTS } from '../data/shift.js';

export function createModel() {
  const smooth = {
    clerks: createInterpolator({ yaw: 'angle', work: 'linear', wind: 'linear' }), npcs: createInterpolator({ yaw: 'angle' }), items: createInterpolator({ r: 'angle' }),
    carts: createInterpolator({ yaw: 'angle' }), bigs: createInterpolator({ yaw: 'angle', lean: 'linear' }), racks: createInterpolator({ tilt: 'linear' }), tills: createInterpolator({ s: 'linear' }),
  };
  const handlers = new Map(), waiting = [], frames = [];
  let serial = [];
  const model = {
    /** Shown time in ms: the past on a guest. Compare round.closesAt and job.until with `clock`, not with this */
    time: 0,
    /** Host time now in ms */
    clock: 0,
    ready: false,
    map: 'break-room',
    /** @type {import('../sim/layout.js').Layout} */
    layout: getLayout('break-room'),
    clerks: new Map(), npcs: new Map(), items: new Map(), carts: new Map(), bigs: new Map(),
    racks: [], tills: [], pallets: [], spills: [], point: null, env: { gate: true, dark: false, deck: 0, bus: 0 }, cash: [0, 0], slips: [0, 0],
    /** Slow facts, see protocol.js Round, Job and shared/lobby.js view */
    round: freshRound(), jobs: [], lobby: null, looks: {}, values: {},
    /** My clerk id (seat index), -1 while watching. me: my row in clerks, already moved to where I predict it */
    meId: -1, me: null,
    /** For client/ only: my newest row exactly as the host sent it, and its host time */
    fresh: null, freshAt: 0,
    /** Newest raw row of a thing, not smoothed: raw('items', id) */
    raw: (kind, id) => smooth[kind].latest(id),
    /** What my buttons would do, see client/hands.js */
    hands: { kind: 'none', k: 0, i: -1, x: 0, y: 0, z: 0, wind: 0, lift: 0, ring: null, shoveCd: 0, slapCd: 0, mash: false, scan: null },
    /** Who is who. id -> { name, color, bot, seat, team, apron, hat }. Filled from the player list and lobby */
    people: new Map(),
    name: (id) => model.people.get(id)?.name ?? 'Somebody',
    color: (id) => model.people.get(id)?.color ?? '#FF6F5E',

    /** @param {string} text frame from encodeFrame */
    feed(text, { time, reset = false }) {
      const f = decodeFrame(text);
      if (!f) return;
      if (reset) for (const s of Object.values(smooth)) s.reset();
      if (frames.length && f.map !== frames.at(-1).f.map) for (const s of Object.values(smooth)) s.reset();
      const rows = (list) => list.map((r) => [r.id ?? r.i, r]);
      f.tills.forEach((t, i) => {
        const was = serial[i] ?? { n: t.n, s: t.n };
        serial[i] = { n: t.n, s: was.s + ((t.n - was.n + 8) & 7) };
        t.s = serial[i].s + Math.min(0.999, t.p);
      });
      for (const k of Object.keys(smooth)) smooth[k].push(time, rows(f[k]));
      frames.push({ time, f });
      if (frames.length > 24) frames.shift();
    },
    /** @param {object} s net.shared, whole or in parts */
    share(s) {
      for (const k of ['round', 'jobs', 'lobby', 'looks', 'values']) if (s?.[k] !== undefined) model[k] = s[k];
    },
    /** @param {{index:number, id:string, name:string, color:string, isBot?:boolean}[]} players */
    setPeople(players, meIndex) {
      model.meId = meIndex ?? -1;
      model.people.clear();
      for (const p of players) {
        const seat = model.lobby?.seats?.[p.id];
        model.people.set(p.index, { name: p.isBot ? BOTS.names[p.index % BOTS.names.length] : p.name, color: seat?.color ?? p.color, bot: !!p.isBot, seat: p.id, team: Number(seat?.team ?? 0) || 0, apron: seat?.pick ?? 'stocker', hat: model.looks?.[p.id] ?? 0 });
      }
    },
    /** A fact from the host. It waits until the picture has reached its time. now: play it at once (my own predicted action) */
    event(name, data, time, now = false) {
      waiting.push({ name, data, time: now ? -1 : time });
      if (waiting.length > 400) waiting.shift();
    },
    /** @returns {() => void} name '*' gets everything as (data, late, name) */
    on(name, fn) {
      if (!handlers.has(name)) handlers.set(name, new Set());
      handlers.get(name).add(fn);
      return () => handlers.get(name).delete(fn);
    },
    /** Once per rendered frame, before the views. clock: host time, delay: how far in the past others are shown, both ms */
    tick(clock, delay) {
      model.clock = clock;
      model.time = clock - delay;
      if (!frames.length) return;
      let k = frames.length - 1;
      while (k > 0 && frames[k].time > model.time) k--;
      const f = frames[k].f, map = MAP_IDS[f.map] ?? 'break-room';
      if (map !== model.map) {
        model.map = map;
        model.layout = getLayout(map);
      }
      for (const name of ['clerks', 'npcs', 'items', 'carts', 'bigs']) model[name] = smooth[name].sample(model.time);
      model.racks = [...smooth.racks.sample(model.time).values()];
      model.tills = [...smooth.tills.sample(model.time).values()];
      for (const t of model.tills) t.p = t.s - Math.floor(t.s);
      // Team and apron never travel in a frame. The shared rules (sim/target.js, sim/feet.js) want them on the row.
      for (const [id, c] of model.clerks) {
        const p = model.people.get(id);
        (c.team = p?.team ?? 0), (c.apron = p?.apron ?? 'stocker');
      }
      Object.assign(model, { pallets: f.pallets, spills: f.spills, point: f.point, env: f.env, cash: f.cash, slips: f.slips });
      // Others are shown a little in the past. What I hold and what happened to me comes from the newest frame.
      model.me = model.clerks.get(model.meId) ?? null;
      const fresh = model.me && smooth.clerks.latest(model.meId);
      if (fresh) for (const k of ['st', 'act', 'hold', 'fx', 'f', 'work']) model.me[k] = fresh[k];
      model.fresh = fresh || null;
      model.freshAt = frames.at(-1).time;
      model.ready = true;
    },
    /** After tick and after my own prediction: tell the listeners what has just become visible. */
    flush() {
      for (let i = 0; i < waiting.length; ) {
        const e = waiting[i];
        if (e.time > model.time) {
          i++;
          continue;
        }
        waiting.splice(i, 1);
        const late = e.time < 0 ? 0 : model.time - e.time;
        for (const fn of handlers.get(e.name) ?? []) fn(e.data, late);
        for (const fn of handlers.get('*') ?? []) fn(e.data, late, e.name);
      }
    },
  };
  return model;
}
