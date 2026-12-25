// World -> wire rows. Runs 15 times per second on the host and is decoded there too, so keep it cheap.
import { MAX, packSnapshot, toAge, toSoon } from '../protocol.js';

/** @param {import('../sim/index.js').World} world @param {object[]} cues the last cues, newest at the end */
export function packWorld(world, cues) {
  const now = world.now;
  return packSnapshot({
    scene: (world.run?.scene ?? 0) % 32,
    heroes: world.heroes.filter((h) => h.on).map((h) => ({
      slot: h.slot, x: h.x, y: h.y, a: h.a, act: h.act, age: toAge(now, h.at, 16), hp: h.hp > 0 ? Math.max(1, h.hp) : 0, stamina: h.stamina, rally: h.rally, q: h.q, safe: h.safeUntil > now, fast: false, slow: false, shield: false,
      beats: h.beats, aid: h.aid * 31,
    })),
    foes: world.foes.map((f) => ({ id: f.id, kind: f.kind, x: f.x, y: f.y, a: f.a, hp: Math.ceil((f.hp / f.hpMax) * 15), state: f.state, soon: toSoon(now, f.until) })),
    shots: world.shots.map((s) => ({ ...s, age: toAge(now, s.at, 16), span: (s.until - s.at) / 16 })),
    zones: world.zones.map((z) => ({ ...z, age: toAge(now, z.at, 32), span: (z.until - z.at) / 32 })),
    things: world.things.map((t) => ({ ...t, v: t.v * 63 })),
    kolos: world.kolos,
    boss: bossRow(world),
    ring: world.ring && { x: world.ring.x, y: world.ring.y, r: world.ring.r, hot: world.ring.hot },
    bar: world.bar, dawn: world.dawn,
    cues: cues.slice(-MAX.cues),
  });
}
function bossRow(world) {
  const foe = world.boss && world.foes.find((f) => f.id === world.boss);
  return foe ? { id: foe.id, hp: (foe.hp / foe.hpMax) * 1023, phase: foe.memo.phase ?? 0, guard: foe.memo.guard ?? 0 } : null;
}
