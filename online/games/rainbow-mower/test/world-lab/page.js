// Demo page for everything in src/view: made-up matches without rules or network. Run it with test/world-lab/run.mjs.
import * as THREE from 'three';
import { createView } from '../../src/view/index.js';
import { buildArena, homesFor, setProp, collide, cellsOf, distAt } from '../../src/sim/arenas.js';
import { Lawn, paintHomes, GOLDEN, NEVER } from '../../src/sim/lawn.js';
import { SAW, TURF } from '../../src/tune.js';
import { LAWN, MOWERS } from '../../src/content.js';

window.__QA__ = true;
const settings = { shake: true, motion: true, patterns: false, left: false };
const view = createView(document.body, { settings });
let f = null, worldId = 0, seed = 1;
const random = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296);

function mower(slot, home, value, team) {
  const color = team === undefined ? slot : [2, 5][team];
  return {
    slot, value, mine: slot === 0, x: home.x, y: 0, z: home.z, yaw: home.yaw, v: 7, turn: 0, width: 2.6 + (slot % 3) * 0.5, bales: (slot * 5) % 13, pack: '99a9c9d99a99b'.slice(0, (slot * 5) % 13),
    clip: 0.5, room: 14, combo: 0.4, cool: 1, charges: 1, item: 0, offerA: 0, offerB: 0, offerT: 0, rope: 0, coins: 100, flags: 0, cutting: true,
    info: { seat: slot ? null : 'me', name: 'P' + slot, color, team: team ?? 0, look: [slot, slot % 6, 0, 0, 0, 0, 0], bot: '', level: [0, 0, 0, 0, 0], cards: [], revenge: -1 },
    goal: null, away: 0,
  };
}
/** Let everybody mow for some seconds, 10 steps per second. */
function mowFor(seconds) {
  const { arena, lawn, mowers } = f, garden = f.mode === 'garden';
  for (let n = 0; n < seconds * 10; n++) {
    f.t += 0.1;
    for (const m of mowers) {
      if (!m) continue;
      if (!m.goal || Math.hypot(m.goal.x - m.x, m.goal.z - m.z) < 2 || m.away++ > 40) {
        m.away = 0;
        const r = 5 + random() * 13, a = random() * 6.28;
        m.goal = { x: Math.max(-arena.w / 2 + 2, Math.min(arena.w / 2 - 2, m.x + Math.cos(a) * r)), z: Math.max(-arena.h / 2 + 2, Math.min(arena.h / 2 - 2, m.z + Math.sin(a) * r)) };
      }
      const from = { x: m.x, z: m.z, yaw: m.yaw }, want = Math.atan2(m.goal.x - m.x, m.goal.z - m.z), d = Math.atan2(Math.sin(want - m.yaw), Math.cos(want - m.yaw));
      m.yaw += Math.sign(d) * Math.min(Math.abs(d), 0.32);
      const p = { x: m.x + Math.sin(m.yaw) * 0.72, z: m.z + Math.cos(m.yaw) * 0.72 };
      collide(arena, p, 0.7);
      m.x = p.x;
      m.z = p.z;
      lawn.sweep(from, m, m.width, SAW.depth, SAW.ahead, (i) => {
        if (garden) { if (!lawn.own[i] && arena.grass[i] === 1) lawn.set(i, 1, f.t); else if (!lawn.own[i]) { lawn.hp[i] = Math.max(0.05, lawn.hp[i] - 0.02); lawn.hit[i] = f.t; } }
        else if (lawn.own[i] !== m.value && !(lawn.home[i] && lawn.home[i] !== m.value)) lawn.set(i, m.value, f.t);
      });
      if (!garden && random() < 0.004) disc(m.x, m.z, 3 + random() * 4, m.value);
    }
  }
}
function disc(x, z, r, value, at = f.t) {
  for (const i of cellsOf(f.arena, { x, z, rx: r, rz: r, oval: true })) if (f.lawn.own[i] !== value && !(f.lawn.home[i] && f.lawn.home[i] !== value)) f.lawn.set(i, value, at);
}

window.lab = {
  THREE, view, settings, LAWN,
  get frame() { return f; },
  /** Build a world and let it run. */
  open({ arena = 'acre', size = 'xl', mode = 'rumble', count = 8, seconds = 45, t, len = 180, screen = 'play', me = 0, bare = false, empty = false } = {}) {
    seed = 77;
    const a = buildArena(arena, size), lawn = new Lawn(a), slots = Array.from({ length: count }, (_, i) => ({ team: mode === 'feud' ? i % 2 : undefined }));
    const homes = homesFor(a, slots);
    f = {
      time: 10, dt: 0.016, link: 'solo', screen, mode, worldId: ++worldId, arena: a, lawn, t: 0, left: len, me, view: me, mowers: Array(8).fill(null), movers: [], loose: [], share: Array(10).fill(0), order: [], events: [], cuts: [], gap: null, startsIn: 0, lobby: {},
      shared: { world: { id: worldId, mode, arena, size, t0: 0, len, homes: [] }, gold: null, props: '', bubbles: '', slots: [], mode: null },
    };
    slots.forEach((s, i) => (f.mowers[i] = mower(i, homes[i], mode === 'feud' ? [3, 6][s.team] : i + 1, s.team)));
    f.shared.world.homes = homes.map((h, i) => [h.x, h.z, f.mowers[i].value]);
    if (mode === 'rumble' || mode === 'feud') paintHomes(lawn, homes.map((h, i) => ({ ...h, value: f.mowers[i].value })), TURF.home);
    if (!empty) mowFor(seconds);
    if (t !== undefined) { // as if the match was already this old
      const shift = t - f.t;
      for (let i = 0; i < lawn.N; i++) { if (lawn.at[i] > NEVER) lawn.at[i] += shift; if (lawn.hit[i] > NEVER) lawn.hit[i] += shift; }
      f.t = t;
    }
    f.left = Math.max(0, len - f.t);
    f.order = f.mowers.filter(Boolean).map((m) => m.slot);
    if (bare) f.mowers.fill(null);
    return { mowable: a.mowable, props: a.props.length };
  },
  /** Draw n frames. */
  step(n = 1, dt = 0.033) {
    const { renderer } = view.gfx ?? {};
    for (let k = 0; k < n; k++) {
      f.dt = dt;
      f.time += dt;
      f.t += dt;
      f.left = Math.max(0, f.left - dt);
      f.startsIn = Math.max(0, f.startsIn - dt);
      renderer?.info.reset();
      view.frame(f);
    }
    return lab.stats();
  },
  /** Only the logic of n frames, one picture at the end. */
  skip(seconds, dt = 0.05) { const r = window.__noDraw; window.__noDraw = true; lab.step(Math.round(seconds / dt), dt); window.__noDraw = r; return lab.step(1, 0.016); },
  event(e) { view.event(e, f); },
  prop(index, solid) { setProp(f.arena, index, solid); view.event({ type: 'prop', index, solid: solid ? 1 : 0, by: 0 }, f); },
  disc, mowFor, GOLDEN, cellsOf, distAt, MOWERS,
  stats() { const i = view.gfx.renderer.info; return { calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures, programs: i.programs.length }; },
};
