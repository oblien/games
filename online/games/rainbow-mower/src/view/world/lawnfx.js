// Effects on the lawn itself: rings that bend and light up the grass, the Rent Day wave, the last metres of the own ring.
import * as THREE from 'three';
import { LAWN, GOLD } from '../../content.js';

const WHITE = new THREE.Color('#ffffff'), glow = (hex, k = 0.45) => new THREE.Color(hex).lerp(WHITE, k);
const TINT = LAWN.map((c) => glow(c.tip)), GOLDEN = glow(GOLD.tip, 0.2), FIRE = new THREE.Color('#ffb04a'), LEAF = new THREE.Color('#9cf06a'), HONEY = new THREE.Color('#fff0a0');

/** @param {import('../index.js').Stage3D} stage @param {Record<string,{value:any}>} own uniforms of the lawn */
export function createLawnFx(stage, own) {
  const rings = own.uRings.value, live = rings.map(() => ({ age: 9, life: 1, speed: 14, power: 0 })), gap = own.uGap.value, on = own.uGapOn.value, tint = new THREE.Color();
  function ring(x, z, reach, { speed = 14, power = 1, color = WHITE } = {}) {
    const k = live.reduce((best, r, i) => (r.age / r.life > live[best].age / live[best].life ? i : best), 0);
    rings[k].set(x, z, 0.2, power);
    own.uRingTint.value[k].copy(color);
    Object.assign(live[k], { age: 0, life: reach / speed, speed, power });
  }
  let rent = -1;
  /** Colour of a mower's land: in Neighbour Feud the colour of the team. */
  const colorOf = (f, slot) => TINT[(f.mowers[slot]?.value ?? 1) - 1] ?? WHITE;
  return {
    arena() {
      rent = own.uRent.value = -1;
      on.w = 0;
      live.forEach((r, i) => ((r.age = 9), (rings[i].w = 0)));
    },
    frame(f) {
      live.forEach((r, i) => {
        if (r.age >= r.life) return void (rings[i].w = 0);
        r.age += f.dt;
        rings[i].z = r.age * r.speed;
        rings[i].w = r.power * Math.max(0, 1 - r.age / r.life);
      });
      if (rent >= 0) (rent += f.dt * 26), rent > 95 && (rent = -1);
      own.uRent.value = rent;
      // Almost closed: dashes run from the saw to the place where the ring starts.
      const g = f.gap, m = g && f.mowers[g.slot];
      if (m) {
        gap.set(m.x + Math.sin(m.yaw) * 1.35, m.z + Math.cos(m.yaw) * 1.35, g.x, g.z);
        tint.copy(colorOf(f, g.slot)).lerp(HONEY, 0.35);
        on.set(tint.r, tint.g, tint.b, on.w);
      }
      on.w += ((m ? 1 : 0) - on.w) * Math.min(1, f.dt * 9);
      if (on.w < 0.02 && !m) on.w = 0;
    },
    event(e, f) {
      const m = f.mowers[e.slot];
      if (e.type === 'loop') ring(e.x, e.z, 3 + Math.sqrt(e.count * 0.25) * 1.2, { power: Math.min(1, 0.35 + e.count / 500), color: colorOf(f, e.slot) });
      else if (e.type === 'blast') ring(e.x, e.z, e.r + 5, { speed: 22, power: 1.2, color: FIRE });
      else if (e.type === 'overgrow') ring(e.x, e.z, e.r + 2, { speed: 12, power: 0.8, color: LEAF });
      else if (e.type === 'gold' && e.state === 1) ring(e.x, e.z, 11, { speed: 13, power: 1, color: GOLDEN });
      else if (e.type === 'pick' && m) ring(m.x, m.z, 5.5, { speed: 11, power: 0.65, color: HONEY });
      else if (e.type === 'frenzy' && e.on && m) ring(m.x, m.z, 10, { speed: 15, power: 0.9, color: HONEY });
      else if (e.type === 'gate') ring(f.arena.props.find((p) => p.kind === 'gate' && p.bed === e.bed)?.x ?? 0, f.arena.props.find((p) => p.kind === 'gate' && p.bed === e.bed)?.z ?? 0, 24, { speed: 15, power: 1, color: HONEY });
      else if (e.type === 'sweep') ring(0, 0, f.arena.w * 0.7, { speed: 26, power: 1, color: TINT[[2, 5][e.team] ?? 0] });
      else if (e.type === 'rent') rent = 0;
    },
    dispose() {},
  };
}
