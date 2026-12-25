// A scripted View without network or rules, so that world, cast and ui can work before the core is finished. Never imported by main.js.
//
//   const feed = createFakeFeed({ view: 'freeze', portrait: false }); const V = feed.update(1 / 60);
//
// view  play     5 s loop: lob by a friend, ring, my perfect bicycle kick, goal, joy
//       freeze   the same, but the street stops at the contact: picks 0.2 to 1.7 s, reveal 1.85, result 2.15 (role=kicker|mate|defender)
//       poses    a line-up: states=header,volley,dive ... every body in one state at time t (keeper states work too), for the cast package
//       bike     THE BIKE rides, somebody leaps from the saddle
//       bubbles  everybody talks: say, bubble, street and trick events
//       crowd    8 kids on the L pitch
import { KIDS, MODS, STRIKE, fieldFor } from '../data.js';
import { emptyView } from '../contract/view.js';
import { KEEPER_STATES, KID_STATES } from '../protocol.js';
import { createSpace } from '../view/space.js';
import { at, plan } from '../sim/flight.js';
import { chances } from '../sim/strike.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
export function createFakeFeed({ view = 'play', portrait = false, size = view === 'crowd' ? 'L' : 'S', place = 'park', dusk = 0, states = 'idle', role = 'kicker', side = 0 } = {}) {
  const space = createSpace({ side, portrait }), field = fieldFor(size, place), V = emptyView(space, field, { size, place, twist: 'none', mods: { ...MODS } }), s = side ? -1 : 1;
  Object.assign(V, { screen: 'play', phase: 'live', dusk, side, clock: 97, score: [3, 2] });
  let time = 0, done = new Set(), old = new Map();
  const lob = plan({ id: 1, t0: 200, p: [-2 * s, 0.3, -4.6 * s], v: [3.05 * s, 9.5, 2.75 * s], kind: 'lob', by: 1, q: 0 }, field), hit = chances(lob, 0)[0];
  const contact = hit.contact / 1000, goalAt = contact + 0.42, shot = plan({ id: 2, t0: hit.contact, p: [hit.x, hit.y, hit.z], v: [(field.halfLen - Math.abs(hit.x)) / 0.42 * s, 0.6, (1.1 * s - hit.z) / 0.42], kind: 'bicycle', by: 0, q: 3 }, field);
  const once = (key, when, name, data) => { if (time >= when && !done.has(key)) { done.add(key); V.events.push({ name, t: V.now, ...data, ...(Number.isFinite(data?.x) ? space.toWorld(data) : {}) }); } };
  const kid = (slot, x, z, yaw, st = 'move', t = 0, more = {}) => {
    const p = space.toWorld({ x, z }), was = old.get(slot) ?? p, team = more.side ?? slot % 2, d = V.dt || 1 / 60;
    const k = { slot, id: 'seat-' + slot, name: ['Mia', 'Leo', 'Zoë', 'Tilda', 'Rafa', 'Juno', 'Max', 'Oskar'][slot], color: '#fff', side: team, mine: team === side, me: slot === 0, bot: slot > 2, away: false, kid: slot, alt: false, party: KIDS[slot].party, wheels: false, style: 120 * slot, ...p, yaw: space.yaw(yaw), vx: (p.x - was.x) / d, vz: (p.z - was.z) / d, speed: 0, st, t, contact: STRIKE[st]?.wind ?? 0, q: 3, hold: 0, cool: 0, has: false, ...more };
    k.speed = Math.hypot(k.vx, k.vz);
    old.set(slot, p);
    return k;
  };
  const keeper = (n, st = 'ready', t = time, more = {}) => ({ slot: 8 + n, side: n, mine: n === side, who: n ? 'kevin2' : 'kevin', ...space.toWorld({ x: (n ? 1 : -1) * (field.halfLen - 0.35), z: 0 }), yaw: space.yaw(n ? Math.PI : 0), st, t, dir: 0, h: 0, has: false, ...more });
  const ball = (p, t, more = {}) => { const o = at(p, t); return { ...space.toWorld(o), y: o.y, vx: space.x(o.vx, o.vz), vy: o.vy, vz: space.z(o.vx, o.vz), r: 0.19, ax: time * 5, ay: time * 3, st: 'air', own: 15, by: p.launch.by, kind: p.launch.kind, q: p.launch.q, heat: 1, age: t, ...more }; };

  function play(frozen) {
    const show = frozen ? Math.min(time, contact) : time, after = time - contact, leap = show - (contact - 0.3), end = view === 'freeze' ? contact + 2.15 : contact;
    const live = view === 'freeze' && time > end ? contact + (time - end) : show; // after the freeze the shot flies
    const runs = clamp(show, 0, contact - 0.3), mx = lerp(hit.x - 4 * s, hit.x - 0.25 * s, runs / (contact - 0.3)), mz = lerp(hit.z + 2 * s, hit.z, runs / (contact - 0.3)), joy = live > goalAt;
    const me = joy ? ['joy', live - goalAt] : live > contact + 0.45 ? ['getup', live - contact - 0.45] : live > contact ? ['land', live - contact] : leap > 0 ? [time > contact && frozen ? 'hang' : 'bicycle', leap] : ['move', 0];
    V.kids = [
      kid(0, mx, mz, leap > 0 ? (side ? 0 : Math.PI) : -0.5 + (side ? Math.PI : 0), me[0], me[1], { side, q: 3, contact: 0.3 }),
      kid(2, (-2 + show * 0.8) * s, (-4.6 + show * 0.5) * s, side ? Math.PI : 0, show < 0.45 ? 'lob' : joy ? 'joy' : 'move', show < 0.45 ? show : live - goalAt, { side }),
      kid(1, (4.6 - show * 0.9) * s, (0.5 + Math.sin(show * 2)) * s, side ? 0 : Math.PI, joy ? 'grief' : 'move', live - goalAt, { side: 1 - side }),
      kid(3, (7.4 - show * 0.4) * s, 2.6 * s, side ? 0 : Math.PI, 'move', 0, { side: 1 - side }),
    ];
    V.me = V.kids[0];
    const dive = live - contact - 0.12;
    V.keepers = [keeper(side), keeper(1 - side, dive > 0 ? (dive > 0.9 ? 'down' : 'dive') : 'ready', dive > 0 ? dive : time, { dir: 1 })];
    V.ball = live < contact ? ball(lob, show - 0.2) : view === 'freeze' && time < end ? ball(lob, contact - 0.2, { st: 'boot' }) : ball(shot, live - contact);
    const left = hit.press / 1000 - show, p = space.toWorld(hit);
    V.ring = left > -0.3 && live < contact ? { ...p, sx: space.x(-2 * s, -4.6 * s), sz: space.z(-2 * s, -4.6 * s), left, land: left + 0.3, grow: clamp(left * 1.5, 0, 2.4), gold: Math.abs(left) < 0.06, kind: 'bicycle', mine: true, hidden: false } : null;
    V.slow = view === 'freeze' && after > 0 && time < end ? 0 : 1;
    V.freeze = view === 'freeze' && after >= 0 && time < end + 0.6 ? freeze(after) : null;
    once('lob', 0.2, 'ball', { i: 2, by: 2, kind: 'lob', q: 0, x: -2 * s, y: 0.3, z: -4.6 * s });
    once('press', contact - 0.3, 'press', { button: 'kick', mine: true });
    once('leap', contact - 0.3, 'leap', { kind: 'bicycle', q: 3, mine: true });
    if (view === 'freeze') { once('freeze', contact, 'freeze', { id: 1, by: 0, side, gold: true, x: hit.x, z: hit.z, mine: true }); once('say1', contact + 0.5, 'bubble', { i: 2, b: 3 }); once('reveal', contact + 1.85, 'reveal', { id: 1, pick: 1, dive: 0, how: 'goal' }); }
    once('hit', end, 'ball', { i: 0, by: 0, kind: 'bicycle', q: 3, x: hit.x, y: hit.y, z: hit.z, mine: true });
    once('land', end + 0.25, 'touchdown', { i: 0, x: hit.x, z: hit.z, mine: true });
    once('goal', end + 0.42, 'goal', { side, by: 0, assist: 2, k: 'bicycle', pts: 3, value: 3, score: [6, 2], x: field.halfLen * s, y: 0.9, z: 1.1 * s, mine: true });
    once('net', end + 0.46, 'bounce', { kind: 'net', x: (field.halfLen + 1) * s, y: 0.9, z: 1.1 * s, power: 20 });
    if (time > end + 0.42) V.score = side ? [3, 5] : [6, 2];
  }
  function freeze(t) {
    const spots = [[-1, -1.2, 0.6], [1, 1.2, 0.6], [0, 0, 1.7]];
    return { id: 1, by: 0, side, role, gold: true, t, open: 0.2, close: 1.7, reveal: 1.85, result: 2.15, options: spots.map(([dir, z, y], o) => ({ o, dir: portrait || dir === 0 ? dir : dir * 1, ...space.toWorld({ x: field.halfLen * s, z: z * s }), y })), my: t > 1.1 ? 1 : null, votes: role === 'defender' ? (t > 0.8 ? { 1: 0 } : {}) : {}, outcome: t >= 1.85 ? { pick: 1, dive: 0, how: 'goal' } : null };
  }
  const scripts = {
    play: () => play(false), freeze: () => play(true),
    poses() {
      const list = states.split(',');
      V.kids = []; V.keepers = [];
      list.forEach((name, i) => {
        const [st, x] = [name, (i - (list.length - 1) / 2) * 2.1];
        if (KEEPER_STATES.includes(st) && !KID_STATES.includes(st)) V.keepers.push({ ...keeper(i % 2, st, time, { dir: 1 }), ...space.toWorld({ x, z: 0 }), yaw: space.yaw(portrait ? Math.PI : Math.PI / 2) });
        else V.kids.push(kid(i, x, 0, 0.5, st, time, { side: i % 2 }));
      });
      V.me = V.kids[0] ?? null; V.ball = null; V.ring = null;
    },
    bike() {
      const a = time * 1.6, r = 4.5, x = Math.cos(a) * r, z = Math.sin(a) * r;
      V.kids = [kid(0, x, z, a + Math.PI / 2, time % 4 > 3 ? 'wheelie' : 'ride', time), kid(1, 2, -3, 2, 'move'), kid(2, -5, 3, 0.4, 'crash', time % 1.4), kid(3, 0, 5, -1.5, 'move')];
      V.me = V.kids[0];
      V.bike = { ...space.toWorld({ x, z }), yaw: space.yaw(a + Math.PI / 2), lean: 0.3, pop: time % 4 > 3 ? 0.5 : 0, by: 0, roll: time * 22 };
      V.keepers = [keeper(0), keeper(1, 'scared')];
      V.ball = ball(lob, (time % 1.5) + 0.1);
    },
    bubbles() {
      scripts.crowd();
      if (Math.floor(time / 1.2) !== Math.floor((time - V.dt) / 1.2) || time === V.dt) { const n = Math.floor(time / 1.2); V.events.push({ name: 'bubble', t: V.now, i: n % 8, b: n % 8 }, { name: 'trick', t: V.now, i: (n + 3) % 8, k: ['nutmeg', 'lob', 'spoil', 'sombrero'][n % 4], n: 60 }); if (n % 2) V.events.push({ name: 'street', t: V.now, who: 'mum', line: 'dinner' }); }
    },
    crowd() {
      V.kids = Array.from({ length: 8 }, (_, i) => { const a = time * 0.5 + i * 0.8, r = 4 + (i % 3) * 3; return kid(i, Math.cos(a) * r, Math.sin(a) * r * 0.6, Math.atan2(Math.cos(a) * 0.6, -Math.sin(a)), 'move', time, { side: i % 2 }); });
      V.me = V.kids[0]; V.keepers = [keeper(0), keeper(1, 'bored')]; V.ball = ball(lob, (time % 1.6) + 0.1); V.ring = null;
    },
  };
  const length = view === 'freeze' ? contact + 5.5 : view === 'play' ? contact + 3.5 : 1e9;
  return {
    get view() { return V; }, contact,
    /** Same shape as presenter.update(). */
    update(dt) {
      time += dt; V.now += dt * 1000; V.dt = dt; V.events = [];
      if (time > length) { time = 0; done = new Set(); old = new Map(); V.score = [3, 2]; }
      V.clock = Math.max(0, V.clock - dt);
      (scripts[view] ?? scripts.play)();
      return V;
    },
  };
}
