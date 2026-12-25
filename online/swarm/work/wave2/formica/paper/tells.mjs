// Can one theft be seen? Share of the hall that a player at a random walkable place can see, and distance from each crack to the nearest lane.
import { field, STATIONS, CRACKS, PILLARS } from './hall.mjs';
const S = Math.sqrt, D = (a, b, c, d) => S((a - c) ** 2 + (b - d) ** 2);
const sees = (ax, az, bx, bz) => PILLARS.every(([x, z, r]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz + 1e-6))); return D(x, z, ax + dx * t, az + dz * t) >= r; });
const pts = []; for (let x = -12; x <= 12; x += 0.8) for (let z = -8; z <= 8; z += 0.8) if (field(x, z) > 0.4) pts.push([x, z]);
let n = 0, v = 0, near = 0; for (const a of pts) for (const b of pts) { n++; if (sees(...a, ...b)) { v++; if (D(...a, ...b) < 9) near++; } }
console.log('walkable points', pts.length, 'area', (pts.length * 0.64).toFixed(0), '| visible pairs', Math.round((100 * v) / n) + '%', '| visible and closer than 9:', Math.round((100 * near) / n) + '%');
const lanes = [['pantry', 'queen'], ['pantry', 'nursery'], ['queen', 'nursery'], ['queen', 'garden'], ['garden', 'nursery'], ['garden', 'pantry']];
for (const c of CRACKS) { let m = 99; for (const [a, b] of lanes) { const [ax, az] = STATIONS[a], [bx, bz] = STATIONS[b], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((c[0] - ax) * dx + (c[1] - az) * dz) / (dx * dx + dz * dz))); m = Math.min(m, D(c[0], c[1], ax + dx * t, az + dz * t)); } console.log('crack', c.join(','), 'field', field(...c).toFixed(2), 'to the nearest lane', m.toFixed(1), 'to the pantry', D(...c, ...STATIONS.pantry).toFixed(1), 's of walking', (D(...c, ...STATIONS.pantry) / 2.2).toFixed(1)); }
