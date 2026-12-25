// People, straw, buildings, sheep, pranks and effects. Owner: package "actors". SKELETON: the original drawers with the new state.
import { De, Se, cn, ee } from './engine/core.js';
import { Jr, Yi } from './engine/camera.js';
import { Wd } from './engine/units.js';
import { ca, du } from './engine/towers.js';
import { y4 } from './engine/effects.js';
import { SASHES, VILLAGES } from '../sim/data.js';

/** Seconds an effect lives. Kinds of the original drawer y4 */
const LIFE = { order: 0.58, start: 0.8, hit: 0.18, fall: 1.1, build: 0.95, upgrade: 1.1, sell: 0.9, alert: 1.1, hurt: 0.4, boom: 0.72, ring: 0.8, swing: 0.18, revive: 0.9 };
/** Travelling pictures of the original: { kind, from, to, t, life } */
const BURST = { falcon: 0.45, coin: 0.7, heal: 0.7, frost: 1.6, vanish: 0.6 };

export function createCast({ reduced }) {
  const forts = new du();
  let effects = [], bursts = [];
  return {
    reset() {
      effects = [];
      bursts = [];
    },
    /** @param {object[]} list battle.take() */
    events(list, battle) {
      for (const e of list) {
        if (LIFE[e.kind]) effects.push({ kind: e.kind, x: e.x, y: e.y, value: e.value, start: battle.time, life: LIFE[e.kind], unit: e.kind === 'fall' ? null : undefined });
        if (BURST[e.kind]) bursts.push({ kind: e.kind, from: { x: e.x, y: e.y }, to: { x: e.tx ?? e.x, y: e.ty ?? e.y }, t: battle.time, life: BURST[e.kind] });
      }
      if (effects.length > 90) effects.splice(0, effects.length - 90);
    },
    /** @param {import('./board.js').Frame} f */
    draw(f) {
      const { a, v, ink, battle: b, clock } = f;
      for (const base of b.bases) if (base) forts.post(a, b, base, reduced);
      for (const e of b.enemies) Wd(a, ink, b, e, reduced, 0, f.place(e), clock);
      for (const u of b.friends) Wd(a, ink, b, u, reduced, 0, f.place(u), clock);
      for (const s of b.sheep) sheep(f, s);
      for (const x of b.actors) {
        const at = a.at(f.place(x));
        v.put('actor-' + x.kind, De(at[0], at[1], at[2], a.direction(x.faceX, x.faceY)), (g) => g.round(0, 16, 0, 16, 14, 20, 12884301, ee));
      }
      for (const p of b.purses) v.put('gold', De(...a.at(p, 8), v.time * 3, Math.PI / 2), (g) => g.cone(0, -1, 0, 7, 2, 7, 16761686, Se, 12));
      names(f);
      effects = effects.filter((e) => b.time - e.start < e.life);
      bursts = bursts.filter((e) => b.time - e.t < e.life);
      y4(a, ink, { time: clock, shots: b.shots, bursts, flash: b.sides[f.side].flash, field: b.field, bases: b.bases }, effects, reduced);
    },
  };
}
function sheep(f, s) {
  const { a, v } = f, p = f.place(s), [x, y, z] = a.at(p, s.state === 'carried' ? 44 : s.state === 'air' ? 40 : 0);
  if (!v.visible(x, y, z, 40)) return;
  v.contact(x, y, z, 11, 0.8, 0.5);
  v.put(s.golden ? 'ram-gold' : 'sheep', De(x, y, z, a.direction(s.faceX, 0), 0, 0, 0.8), (g) => {
    g.oval(0, 13, 0, 9, 8, 13, s.golden ? 16761686 : 16051682, ee, 9);
    g.oval(0, 17, 13, 4, 4.4, 5, 3289650, ee, 7);
    for (const [q, r] of [[-4, -7], [4, -7], [-4, 7], [4, 7]]) g.rod([q, 0, r], [q, 8, r], 1.5, 3289650, cn, 1.2);
  });
}
function names(f) {
  const { a, ink, battle: b } = f, c = ink.c;
  for (const s of b.slots) {
    if (s.unit.hp <= 0) continue;
    const p = a.screen(f.place(s.unit), 78);
    c.save();
    c.translate(p.x, p.y);
    Yi(c, 'M-5 0H5L3 8H-3Z', VILLAGES[s.side].color, Jr, 1.4);
    c.fillStyle = SASHES[s.place];
    c.fillRect(-4, 1, 8, 2.4);
    c.restore();
  }
}
export { ca };
