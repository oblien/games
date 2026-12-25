// What my buttons would do: a bracket around the thing in reach, a frame around the shelf, the ring where a throw lands with the flight drawn in dots.
import { HOLD, TARGET } from '../../protocol.js';
import { TUNE } from '../../data/tune.js';
import { massOf, thing } from '../../data/goods.js';
import { MARK } from './decals.js';

const YELLOW = '#ffd84a', GREEN = '#7ef05a', PINK = '#ff7ab8', WHITE = '#ffffff', G = TUNE.throw.gravity, HAND = 1.25;
/** Kinds that need no picture: they have no place in the world or another display */
const SILENT = new Set(['none', 'drop', 'scan', 'letgo', 'mash', 'out']);
export const toneOf = (kind) => (kind === 'place' || kind === 'give' ? GREEN : kind === 'wrong' ? PINK : kind === 'sorry' ? PINK : kind === 'lift' ? WHITE : YELLOW);

/**
 * Speed and time of a throw over d metres to height y1, the same law as sim/items.js throwSpeed (light things fly flat, heavy ones in a lob)
 * and as sim/verbs.js for people. Tested against both. @param {{vh:number, vy:number, time:number}} out
 */
export function flight(d, k, y1, out) {
  if (k === HOLD.CLERK || k === HOLD.NPC) {
    const time = TUNE.throw.flight * Math.max(0.85, Math.min(1.35, Math.sqrt(d / 4.5)));
    (out.time = time), (out.vh = d / time), (out.vy = (G * time * time * 0.5 - HAND) / time);
    return out;
  }
  const w = Math.max(0, Math.min(1, (massOf(k) - 0.3) / 0.85));
  let slope = TUNE.throw.flatLight + (TUNE.throw.flatHeavy - TUNE.throw.flatLight) * w;
  if (HAND + slope * d - y1 < 0.35) slope = (y1 - HAND + 0.35) / d;
  const vh = d * Math.sqrt(G / 2 / (HAND + slope * d - y1));
  (out.vh = vh), (out.vy = slope * vh), (out.time = d / vh);
  return out;
}

export function createAim({ model }) {
  const F = { vh: 0, vy: 0, time: 1 };
  let key = '', age = 0, snapped = 0, was = false, ringAge = 0;
  const size = (t) => {
    const s = thing(t)?.size;
    return s ? Math.max(0.42, Math.min(0.95, Math.max(s[0], s[1], s[2]) * 1.25 + 0.14)) : 0.6;
  };
  return {
    update(dt, time, { stickers, floor }) {
      const h = model.hands, me = model.me;
      if (!me || model.meId < 0 || h.quiet) return;
      if (h.ring) return ring(h, me, dt, time, stickers, floor);
      was = false, (ringAge = 0);
      if (SILENT.has(h.kind) || !(h.k > 0 || h.kind === 'fix')) return void (key = '');
      const now = h.kind + h.k + ':' + h.i;
      if (now !== key) (key = now), (age = 0);
      age += dt;
      const tone = toneOf(h.kind), grow = 1 + 0.45 * Math.exp(-age * 16), beat = 1 + Math.sin(time * 7) * 0.035, seen = Math.min(1, age * 12);
      const bracket = (x, y, z, s) => stickers.put('aim', x, y, z, s * grow * beat, seen, 0, 1, 1, 0, 0, tone);
      const chevron = (x, y, z, s = 0.34) => stickers.put('here', x, y + Math.abs(Math.sin(time * 5)) * 0.13, z, s * Math.min(1, age * 9), seen, 0, 1, 1, 0, 0, tone);
      const around = (x, z, w, d) => floor.put(MARK.FRAME, x, 0.034, z, (w / 2 + 0.12) * (grow * 0.5 + 0.5), (d / 2 + 0.12) * (grow * 0.5 + 0.5), 0, tone, 0.95 * seen, 0.045);
      const feet = (x, z, r) => floor.put(MARK.RING, x, 0.04, z, r * grow * beat, r * grow * beat, 0, tone, 0.95 * seen, 0.03);
      if (h.k === TARGET.SLOT) {
        const spot = model.layout.racks[h.i];
        if (h.kind === 'take') bracket(h.x, h.y + 0.2, h.z, size((model.racks[h.i]?.slots[0] ?? 1) - 1) * 0.95);
        else if (spot) around(spot.x, spot.z, spot.w, spot.d), chevron(h.kind === 'heave' ? h.x : spot.x, h.kind === 'heave' ? 1.1 : 1.95, h.kind === 'heave' ? h.z : spot.z, 0.42);
      } else if (h.k === TARGET.ITEM) {
        const it = model.items.get(h.i);
        if (it) bracket(it.x, it.y + (thing(it.t)?.size[1] ?? 0.3) * 0.5, it.z, size(it.t));
      } else if (h.k === TARGET.PALLET) {
        const s = model.layout.pallets[h.i];
        if (h.kind === 'take') bracket(h.x, h.y + 0.25, h.z, 0.84);
        else if (s) around(s.x, s.z, 1, 1), chevron(s.x, h.y + 0.75, s.z);
      } else if (h.k === TARGET.CLERK || h.k === TARGET.NPC) {
        const who = h.k === TARGET.CLERK ? model.clerks.get(h.i) : model.npcs.get(h.i);
        if (who) {
          feet(who.x, who.z, 0.5);
          if (h.kind === 'take') bracket(who.x, 1.35, who.z, 0.8);
          else if (h.kind !== 'lift') chevron(who.x, 2.05, who.z);
          if (h.lift > 0.02) floor.put(MARK.PIE, who.x, 0.045, who.z, 0.74, 0.74, 0, YELLOW, 0.95, Math.min(1, h.lift));
        }
      } else if (h.k === TARGET.TILL || h.k === TARGET.BELT || h.k === TARGET.VAN) chevron(h.x, h.y + 0.8, h.z, 0.42);
      else {
        // cart, big object, something to fix
        bracket(h.x, h.y, h.z, h.kind === 'hop' ? 0.95 : 0.72);
        if (h.kind !== 'cart') feet(h.x, h.z, 0.55);
      }
    },
  };
  /** The landing spot of a throw and the way there. Green when it will go into something useful. */
  function ring(h, me, dt, time, stickers, floor) {
    const r = h.ring, ok = !!r.ok, tone = ok ? GREEN : '#fff3c4';
    if (ok && !was) snapped = 1;
    (was = ok), (snapped *= Math.exp(-9 * dt)), (ringAge += dt);
    const s = (ok ? 0.52 : 0.42 + (h.wind ?? 0) * 0.12) * (1 + snapped * 0.7) * (1 + Math.sin(time * 9) * 0.04) * Math.min(1, ringAge * 10), high = Math.max(0, r.y || 0);
    floor.put(MARK.RING, r.x, 0.045, r.z, s, s, 0, tone, 0.98, ok ? 0.055 : 0.035);
    floor.put(MARK.GLOW, r.x, 0.04, r.z, s * 1.25, s * 1.25, 0, tone, ok ? 0.6 : 0.3);
    if (!ok) floor.put(MARK.DOT, r.x, 0.046, r.z, 0.07, 0.07, 0, tone, 0.95);
    const k = me.hold?.k ?? 0, dx = r.x - me.x, dz = r.z - me.z, d = Math.max(0.6, Math.hypot(dx, dz)), f = flight(d, k, high, F), n = 12, shift = (time * 1.7) % 1;
    for (let i = 0; i < n; i++) {
      const u = (i + shift) / n;
      if (u < 0.07) continue;
      const t = u * f.time, y = HAND + f.vy * t - 0.5 * G * t * t, fade = Math.min(1, (1 - u) * 6, (u - 0.05) * 9);
      stickers.put('dot', me.x + (dx / d) * f.vh * t, Math.max(0.05, y), me.z + (dz / d) * f.vh * t, 0.105 + 0.07 * u, fade, 0, 1, 1, 0, 0, tone);
    }
    const snap = r.snap;
    if (!ok || !snap) return;
    if (snap.k === TARGET.SLOT && model.layout.racks[snap.i]) {
      const spot = model.layout.racks[snap.i];
      floor.put(MARK.FRAME, spot.x, 0.034, spot.z, spot.w / 2 + 0.14 + snapped * 0.2, spot.d / 2 + 0.14 + snapped * 0.2, 0, GREEN, 0.95, 0.05);
      stickers.put('here', spot.x, 1.95 + Math.abs(Math.sin(time * 5)) * 0.13, spot.z, 0.42, 1, 0, 1, 1, 0, 0, GREEN);
    } else stickers.put('here', r.x, high + (snap.k === TARGET.CLERK || snap.k === TARGET.NPC ? 0.95 : 0.7) + Math.abs(Math.sin(time * 5)) * 0.13, r.z, 0.4, 1, 0, 1, 1, 0, 0, GREEN);
  }
}
