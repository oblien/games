// Proposed pull rule of "Picnic War" with a small table to judge the starting numbers. New code, nothing from the captured game.
// Run: node tug.mjs
export const PULL = { top: 4.6, friction: 0.6, drag: 0.8, strainSeconds: 0.055, strainHeave: 0.03, strainMax: 0.25, relax: 0.15, beat: 1.1, hold: 0.45 };
export const HEAVE = { none: 1, late: 1.2, good: 1.8, perfect: 2.5 };

/**
 * One step for one food and every colony that pulls it.
 * food: { w, tension: 0..1, strain }. pullers: [{ S strength, x, z unit direction, k heave factor right now, fresh: a heave started in this step }]
 */
export function pull(food, pullers, dt) {
  let fx = 0, fz = 0, bx = 0, bz = 0, sum = 0, fresh = 0;
  for (const p of pullers) {
    fx += p.x * p.S * p.k; fz += p.z * p.S * p.k;
    bx += p.x * p.S; bz += p.z * p.S;
    sum += p.S;
    if (p.fresh) fresh += p.S;
  }
  const force = Math.hypot(fx, fz), spare = force - PULL.friction * food.w;
  const speed = spare > 0 ? (PULL.top * spare) / (spare + PULL.drag * food.w) : 0;
  const waste = sum ? 1 - Math.hypot(bx, bz) / sum : 0; // 0: all pull the same way. 1: dead even
  food.strain = Math.min(PULL.strainMax, (food.strain ?? 0) + ((PULL.strainSeconds * sum * dt + PULL.strainHeave * fresh) * waste) / food.w);
  const add = Math.min(food.strain, PULL.strainMax * dt); // never faster than 4 s from calm to torn
  food.strain -= add;
  food.tension = Math.max(0, food.tension + add - (waste < 0.05 ? PULL.relax * dt : 0));
  return { x: force ? (fx / force) * speed : 0, z: force ? (fz / force) * speed : 0, snapped: food.tension >= 1 };
}

if (process.argv[1] === import.meta.filename) {
  const run = (w, sides, max = 40) => {
    const food = { w, tension: 0 }, dt = 1 / 30;
    let x = 0, z = 0, t = 0, last = -1;
    while (t < max) {
      const beat = Math.floor(t / PULL.beat + 1e-9), start = beat !== last, on = t - beat * PULL.beat < PULL.hold;
      last = beat;
      const v = pull(food, sides.map(([S, dir, h]) => {
        const a = (dir * Math.PI) / 180, allies = sides.filter((o) => o[2] !== 'none' && o[1] !== dir && Math.abs(o[1] - dir) < 60).length + sides.filter((o) => o[2] !== 'none' && o[1] === dir).length - 1;
        return { S, x: Math.cos(a), z: Math.sin(a), k: on && h !== 'none' ? HEAVE[h] * (1 + 0.25 * Math.max(0, allies)) : 1, fresh: start && h !== 'none' };
      }), dt);
      x += v.x * dt; z += v.z * dt; t += dt;
      if (v.snapped) return `torn after ${t.toFixed(1)} s, ${Math.hypot(x, z).toFixed(1)} m gained by the stronger side`;
    }
    return `not torn, ${(Math.hypot(x, z) / max).toFixed(2)} m/s`;
  };
  const rows = [
    ['crumb w3, alone S 11', 3, [[11, 0, 'none']]], ['crumb, alone, good heaves', 3, [[11, 0, 'good']]],
    ['berry w8, alone S 11', 8, [[11, 0, 'none']]], ['berry, alone, good heaves', 8, [[11, 0, 'good']]],
    ['cookie w14, alone S 11', 14, [[11, 0, 'none']]], ['cookie, alone, good heaves', 14, [[11, 0, 'good']]],
    ['sandwich w22, alone S 11', 22, [[11, 0, 'none']]], ['sandwich, alone, good heaves', 22, [[11, 0, 'good']]], ['sandwich, two allies, good heaves', 22, [[11, -10, 'good'], [11, 10, 'good']]],
    ['berry, 11 v 11, no heaves', 8, [[11, 0, 'none'], [11, 180, 'none']]], ['berry, 11 good v 11 none', 8, [[11, 0, 'good'], [11, 180, 'none']]],
    ['berry, 11 good v 11 good', 8, [[11, 0, 'good'], [11, 180, 'good']]], ['berry, 11 perfect v 11 good', 8, [[11, 0, 'perfect'], [11, 180, 'good']]],
    ['berry, 11 perfect v 15 good', 8, [[11, 0, 'perfect'], [15, 180, 'good']]], ['berry, 15 good v 11 good', 8, [[15, 0, 'good'], [11, 180, 'good']]],
    ['cookie, 11 good v 11 good', 14, [[11, 0, 'good'], [11, 180, 'good']]], ['cookie, three nests at 120 deg, good', 14, [[11, 0, 'good'], [11, 120, 'good'], [11, 240, 'good']]],
    ['cake, 2 players S 30, opposite', 45, [[30, 0, 'good'], [30, 180, 'good']]], ['cake, 4 players S 30, all home', 90, [0, 90, 180, 270].map((d) => [30, d, 'good'])],
    ['cake, 4 players, three gang up', 90, [[30, 0, 'good'], [30, 0, 'good'], [30, 0, 'good'], [30, 180, 'good']]],
    ['cake, 8 players S 24, all home', 72, Array.from({ length: 8 }, (_, i) => [24, i * 45, 'good'])], ['cake, 12 players S 18, all home', 54, Array.from({ length: 12 }, (_, i) => [18, i * 30, 'good'])],
  ];
  for (const [name, w, sides] of rows) console.log(name.padEnd(40), run(w, sides));
}
