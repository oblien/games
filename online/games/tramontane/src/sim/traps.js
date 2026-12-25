// The twelve traps: what they are, how the ground and the obstacles change, and how to survive them.
// Pure simulation. Pictures belong to src/world/props.js, which draws the same rows.
//
// A trap travels as a row: [id, type index, s in dm, lane in dm, owner slot, run]. Everything else follows from the row and the clock,
// so all pages see the same cow at the same place without a single message.
import { hash, clamp } from './noise.js';

/** Order is the wire format: append only. */
export const TYPES = ['log', 'hay', 'ramp', 'mud', 'planks', 'trampoline', 'wind', 'cow', 'swing', 'rope', 'boulder', 'herd'];
const TAU = Math.PI * 2;
const cycle = (time, period, phase) => (time / 1000 / period + phase) % 1;
const phaseOf = (row, k = 0) => hash(row[0], k, 77);
export const typeOf = (row) => TYPES[row[1]];
export const sOf = (row) => row[2] / 10;
export const laneOf = (row) => row[3] / 10;

/**
 * name, what to do in one word (sign and pin), hint for the builder, big: only for the last-placed rider, full: covers the whole width,
 * long: metres along the trail, gap: metres to the next trap behind it, lanes: what left / middle / right mean on the card.
 * act: 'jump' | 'duck' | 'side' | 'time' is what a rider has to do. kills: throws you off by itself. helper: only dangerous together with something else.
 * safe(row, half, time) -> { lat } the side to pass at that moment, { jump: seconds of charge } or { duck: true }.
 */
export const TRAPS = {
  log: { name: 'Log', verb: 'HOP', tip: 'A short hop clears it. Nasty right after a landing.', act: 'jump', full: true, kills: true, long: 0.4, gap: 18, h: 0.45, safe: () => ({ jump: 0.28 }) },
  hay: { name: 'Hay wall', verb: 'GAP', tip: 'One gap. You choose the side.', act: 'side', full: true, kills: true, long: 0.7, gap: 18, h: 0.8, hole: 1.5, lanes: 'gap', safe: (row) => ({ lat: laneOf(row) }) },
  ramp: { name: 'Kicker', verb: 'FLY', tip: 'Throws riders into whatever you put behind it.', act: 'side', helper: true, long: 3.2, gap: 12, wide: 1.7, h: 0.75, safe: (row, half) => ({ lat: away(row, half, 1.35) }) },
  mud: { name: 'Mud', verb: 'SLIDE', tip: 'Slow, slippery, and all over the face.', act: 'side', helper: true, long: 5, gap: 12, wide: 2.6, safe: (row, half) => ({ lat: away(row, half, 1.75) }) },
  planks: { name: 'Turbo planks', verb: 'FAST', tip: 'Far too fast for the next turn.', act: 'side', helper: true, long: 4, gap: 12, wide: 1.6, safe: (row, half) => ({ lat: away(row, half, 1.3) }) },
  trampoline: { name: 'Trampoline', verb: 'BOING', tip: 'Two metres straight up.', act: 'side', helper: true, long: 1.6, gap: 14, r: 0.85, kick: 6.5, safe: (row, half) => ({ lat: away(row, half, 1.35) }) },
  wind: { name: 'Wind machine', verb: 'GRIP', tip: 'Harmless on the ground. Put it behind a jump.', act: 'side', helper: true, long: 12, gap: 12, push: 5.5, lanes: 'from', safe: (row) => ({ lat: laneOf(row) > 0 ? 0.7 : -0.7 }) },
  cow: { name: 'Cow', verb: 'COW', tip: 'She walks. Slowly. Always into the way.', act: 'time', kills: true, long: 1.6, gap: 12, r: 0.55, h: 1.45, swing: 1.3, period: 5, safe: (row, half, time) => ({ lat: opposite(row, half, time, 1.3) }) },
  swing: { name: 'Swinging log', verb: 'TIMING', tip: 'Sweeps the whole trail every three seconds.', act: 'time', kills: true, long: 0.8, gap: 14, r: 0.36, h: 1.7, swing: 1.75, period: 3.2, safe: (row, half, time) => ({ lat: opposite(row, half, time, 1.35) }) },
  rope: { name: 'Low rope', verb: 'DUCK', tip: 'Hold jump to duck. Whoever lets go too early flies.', act: 'duck', full: true, kills: true, long: 0.3, gap: 16, safe: () => ({ duck: true }) },
  boulder: { name: 'Boulder', verb: 'LISTEN', tip: 'Rolls across every five seconds. You hear it first.', act: 'time', big: true, kills: true, long: 1.6, gap: 16, r: 0.72, h: 1.5, period: 5, safe: (row, half, time) => ({ lat: opposite(row, half, time, 1.4) }) },
  herd: { name: 'Herd', verb: 'GOOD LUCK', tip: 'Three cows with three opinions.', act: 'time', big: true, kills: true, long: 6, gap: 18, r: 0.55, h: 1.45, swing: 1.45, period: 4.4, safe: (row, half, time) => ({ lat: opposite(row, half, time, 1.3) }) },
};
/** the free side next to something `space` metres half wide */
const away = (row, half, space) => clamp(laneOf(row) > 0.05 || (laneOf(row) > -0.05 && hash(row[0], 5) < 0.5) ? laneOf(row) - space : laneOf(row) + space, 0.35 - half, half - 0.35);
const opposite = (row, half, time, space) => {
  const lat = moverLat(row, time);
  return clamp(lat > 0 ? lat - space : lat + space, 0.3 - half, half - 0.3);
};
/** Where a moving trap is across the trail at a time in host ms. k: which cow of the herd. The view uses the same function. */
export function moverLat(row, time, k = 0) {
  const type = typeOf(row), T = TRAPS[type], c = cycle(time, T.period, phaseOf(row, k));
  if (type === 'boulder') return (hash(row[0], 3) < 0.5 ? -1 : 1) * (c < 0.36 ? -4.5 + (c / 0.36) * 9 : 99);
  if (type === 'cow' || type === 'herd') {
    // walks, stands and thinks for a moment at each side, walks back
    const u = c * 2 % 1, walk = clamp((u - 0.12) / 0.76, 0, 1), e = walk * walk * (3 - 2 * walk);
    return T.swing * (c < 0.5 ? -1 + 2 * e : 1 - 2 * e);
  }
  return T.swing * Math.sin(c * TAU);
}
export const herdS = (row, k) => sOf(row) + (k - 1) * 2.6;

/**
 * Puts rows into the world and answers what they do to one bike. One instance per world (all bikes of a page share it).
 *   set(rows) builds and removes only what changed · update(time) moves cows and logs · touch(bike, memory, time) after every bike step
 */
export function createTraps({ track, obstacles }) {
  /** @type {Map<number, {row:number[], type:string, def:object, s:number, lane:number, half:number, solid:object[], bumps:object[]}>} */
  const live = new Map();
  let list = [];
  const solid = (t, s, lat, o) => {
    const p = track.point(s, lat), v = { x: p.x, z: p.z, y: p.y, sol: p.y, matiere: 'bois', ...o, trap: t.row[0] };
    t.solid.push(v);
    obstacles.add(v);
    return v;
  };
  function build(row) {
    const type = typeOf(row), def = TRAPS[type], s = sOf(row), lane = laneOf(row), half = track.a(track.demi, s);
    const t = { row, type, def, s, lane, half, solid: [], bumps: [] };
    if (type === 'log') for (let lat = -half - 0.4; lat <= half + 0.4; lat += 0.3) solid(t, s, lat, { r: 0.17, h: def.h });
    if (type === 'hay') for (let lat = -half - 0.5; lat <= half + 0.5; lat += 0.42) if (Math.abs(lat - lane) > def.hole / 2 + 0.2) solid(t, s, lat, { r: 0.34, h: def.h, matiere: 'mousse' });
    if (type === 'ramp') {
      const p = track.point(s, lane), b = { genre: 3, x: p.x, z: p.z, dx: -Math.sin(p.h), dz: -Math.cos(p.h), long: def.long, large: def.wide, haut: def.h, rmax: 1.9 };
      t.bumps.push(b);
      track.addBump(b);
    }
    if (type === 'cow' || type === 'swing' || type === 'boulder') solid(t, s, 0, { moves: true, r: def.r, h: def.h, matiere: type === 'cow' ? 'mousse' : type === 'boulder' ? 'roche' : 'bois' });
    if (type === 'herd') for (const k of [0, 1, 2]) solid(t, herdS(row, k), 0, { moves: true, r: def.r, h: def.h, matiere: 'mousse', k });
    return t;
  }
  function drop(t) {
    t.solid.forEach((o) => obstacles.remove(o));
    t.bumps.forEach((b) => track.removeBump(b));
  }
  const spot = {};
  return {
    get list() {
      return list;
    },
    byId: (id) => live.get(id),
    set(rows) {
      const ids = new Set(rows.map((r) => r[0]));
      for (const [id, t] of live) if (!ids.has(id)) (drop(t), live.delete(id));
      for (const r of rows) if (!live.has(r[0])) live.set(r[0], build(r));
      list = [...live.values()].sort((a, b) => a.s - b.s);
    },
    update(time) {
      for (const t of list)
        for (const o of t.solid)
          if (o.moves) {
            track.point(t.type === 'herd' ? herdS(t.row, o.k) : t.s, moverLat(t.row, time, o.k ?? 0), spot);
            ((o.x = spot.x), (o.z = spot.z), (o.y = o.sol = spot.y));
          }
    },
    /** Zone for the next step, or null. The last trap that touched the bike is kept in memory for the question "whose fault was it?" */
    zone(bike, memory) {
      let zone = null;
      for (const t of list) {
        const d = bike.s - t.s, D = t.def;
        if (d < -8 || d > 8 || Math.abs(d) > D.long / 2 + 0.4) continue;
        const side = Math.abs(bike.lat - t.lane), low = bike.sol > 0;
        if (t.type === 'mud' && low && side < D.wide / 2) zone = { grip: 0.42, roll: 0.45 };
        else if (t.type === 'planks' && low && side < D.wide / 2) zone = { push: 15, top: 17.5 };
        else if (t.type === 'wind') zone = { wind: t.lane > 0 ? -D.push : D.push };
        else if (t.type === 'ramp' && side < D.wide / 2) memory.touch = { id: t.row[0], at: memory.time };
        if (zone && (t.type !== 'wind' || !low)) memory.touch = { id: t.row[0], at: memory.time };
      }
      return zone;
    },
    /** Things that happen when a line is crossed. Returns a trap event or null: { type: 'bounce'|'duck'|'caught', trap } */
    cross(bike, before, memory) {
      if (bike.chute) return null;
      for (const t of list) {
        if (t.type === 'rope' && before < t.s && bike.s >= t.s && bike.s - before < 3) {
          const high = bike.y - track.a(track.y, t.s);
          if (high > 0.95) continue;
          if (bike.pousse > 0.22) return { type: 'duck', trap: t.row[0] };
          memory.touch = { id: t.row[0], at: memory.time };
          bike.vx *= 0.35;
          bike.vz *= 0.35;
          bike.tomberDe('corde', { frontal: true });
          return { type: 'caught', trap: t.row[0] };
        }
        if (t.type === 'trampoline' && Math.abs(bike.s - t.s) < t.def.r && Math.abs(bike.lat - t.lane) < t.def.r && bike.sol > 0 && memory.time - (memory.bounce ?? -9e9) > 900) {
          memory.bounce = memory.time;
          memory.touch = { id: t.row[0], at: memory.time };
          bike.kick(t.def.kick);
          return { type: 'bounce', trap: t.row[0] };
        }
      }
      return null;
    },
  };
}
