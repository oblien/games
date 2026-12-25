import { createSim, loadMap } from '/home/games/online/games/store-clerk/src/sim/state.js';
import { MAP_IDS } from '/home/games/online/games/store-clerk/src/data/maps.js';
import { navOf, canStand } from '/home/games/online/games/store-clerk/src/life/nav.js';
const S = createSim(1);
for (const id of MAP_IDS) {
  loadMap(S, id); navOf(S);
  const out = S.layout.pallets.map((p) => {
    let best = 9;
    for (let x = p.x - 3; x <= p.x + 3; x += 0.1) for (let z = p.z - 3; z <= p.z + 3; z += 0.1) {
      if (!canStand(S, { x, z })) continue;
      if (S.layout.solids.some((s) => Math.hypot(x - Math.max(s.x0, Math.min(s.x1, x)), z - Math.max(s.z0, Math.min(s.z1, z))) < 0.32)) continue;
      const g = Math.hypot(Math.max(0, Math.abs(x - p.x) - (p.w ?? 1) / 2), Math.max(0, Math.abs(z - p.z) - (p.d ?? 1) / 2));
      if (g < best) best = g;
    }
    return `${p.i}@${p.x},${p.z} ${p.w ?? ''}x${p.d ?? ''} t${p.team} gap ${best.toFixed(2)}`;
  });
  console.log(id, S.layout.teams, out.join(' | '));
}
