const G = '/home/games/online/games/mosslight/mosslight/';
const I = await import(G + 'island.js');
const C = await import(G + 'county.js');
const S = await import(G + 'sky.js');
const D = await import(G + 'drive.js');
const L = await import(G + 'dragon-lands.js');
const F = await import(G + 'dragon-flight.js');
const { floor, terrain, deck, closeProps, blocked, spawn, step, empty, valid, scenery } = I;
const { hypot, sin, cos, PI, max, min, abs } = Math;
const id = (i) => (i + 10).toString(16).padStart(2, '0').repeat(10);

// 1. worst-case checkpoint today
const blocks = Array.from({ length: 330 }, (_, i) => [-(100 + (i % 95)), -(100 + (i % 90)), i % 7, 3]);
const full = {
  blocks, picked: I.shards.map((_, i) => i), lights: [0, 1, 2], fish: [999, 999, 999], ducks: [id(0), id(1), id(2)],
  rings: S.rings.map((_, i) => i), chests: [0, 1, 2], popped: S.balloons.map((_, i) => i), beat: 4, songs: 9999, rounds: 9999, loops: 9999,
  night: true, sigils: [0, 1, 2, 3, 4, 5],
  wounds: Array.from({ length: 8 }, (_, i) => [id(i), [80, 1766640000000], [60, 1766640000000], [0, 1766640000000]]),
  burns: Array.from({ length: 16 }, (_, i) => [300 + i, 1766640000000]),
  parked: Array.from({ length: 8 }, (_, i) => [id(i), i % 3, -1234, 110, -2560, -314, -1]),
  fed: [0, 1, 2, 3, 4, 5, 6, 7], stamps: [0, 1, 2, 3, 4, 5, 6, 7], targets: [0, 1, 2, 3, 4], tricks: [0, 1, 2],
  tags: Array.from({ length: 8 }, (_, i) => [id(i), 999]),
  fleet: D.garage.map((c, i) => ({ ...c, driver: i < 4 ? id(i) : null, rider: i < 4 ? id(i + 4) : null })),
};
const bytes = (o) => Buffer.byteLength(JSON.stringify(o));
console.log('checkpoint worst total', bytes(full), 'blocks', bytes(blocks), 'rest', bytes(full) - bytes(blocks), 'empty', bytes(empty()));
const packedBlocks = 330 * 4; console.log('blocks if packed 4 chars each', packedBlocks);

// 2. flat clear sites
function site(x, z, r) {
  let lo = 1e9, hi = -1e9, wet = 0, n = 0, props = new Set(), slope = 0, road = 0;
  for (let a = 0; a < 24; a++) for (let q = 0; q <= 6; q++) {
    const d = (r * q) / 6, u = x + sin(a * PI / 12) * d, v = z + cos(a * PI / 12) * d, h = floor(u, v);
    lo = min(lo, h); hi = max(hi, h); n++; if (h < 0.05) wet++; if (hypot(u, v) > 65 && z > -195 && C.asphalt(u, v)) road++;
    slope = max(slope, abs(floor(u + 0.5, v) - h) * 2, abs(floor(u, v + 0.5) - h) * 2);
  }
  for (const [a, b, pr] of scenery) if (hypot(a - x, b - z) < r + pr) props.add(a + ',' + b);
  return { x: +x.toFixed(1), z: +z.toFixed(1), r, lo: +lo.toFixed(2), hi: +hi.toFixed(2), slope: +slope.toFixed(2), wet: +(wet / n).toFixed(2), road: +(road / n).toFixed(2), props: props.size };
}
console.log('named sites');
for (const [n, x, z, r] of [['splash plaza', 101, 38, 14], ['splash plaza', 101, 38, 18], ['meadow green', 0, 4, 12], ['meadow S', 1, 18, 9], ['mill yard', -4, -2, 6], ['boat yard', 20, 5, 5], ['roost shelf', 0, -249, 14], ['roost wide', 0, -252, 40]]) console.log(n, JSON.stringify(site(x, z, r)));
const found = [];
for (let x = -190; x <= 190; x += 4) for (let z = -190; z <= 190; z += 4) {
  const s = site(x, z, 20); if (s.wet || s.road || s.props > 9) continue; found.push({ ...s, cost: (s.hi - s.lo) + s.slope * 3 + s.props * 0.5 });
}
found.sort((a, b) => a.cost - b.cost); console.log('best r=20 fields', found.length); found.slice(0, 8).forEach((s) => console.log(JSON.stringify(s)));

// 3. laps by car
for (const [car, label, inner] of [[1, 'outer', false], [3, 'inner', true]]) {
  const p = spawn(); D.seatPlayer(p, D.garage[car], car); const data = empty(); let t = 0, turned = 0, last = Math.atan2(p.x, p.z), top = 0;
  while (t < 200 && abs(turned) < 2 * PI) { D.drive(p, 1 / 60, 1, 0, false, data, [], true); const a = Math.atan2(p.x, p.z); turned += Math.atan2(sin(a - last), cos(a - last)); last = a; top = max(top, abs(p.speed)); t += 1 / 60; }
  console.log('lap', label, 'sec', t.toFixed(1), 'turned', turned.toFixed(2), 'top m/s', top.toFixed(1));
}
let len = 0; for (let i = 0; i < 2000; i++) { const a = C.route(i * PI / 1000), b = C.route((i + 1) * PI / 1000); len += hypot(a.x - b.x, a.z - b.z); } console.log('outer loop m', len.toFixed(0));

// 4. rings
let rl = 0; for (let i = 0; i < S.rings.length; i++) { const a = S.rings[i], b = S.rings[(i + 1) % S.rings.length]; rl += hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
console.log('ring loop m', rl.toFixed(0), 'cruise 12.5 =>', (rl / 12.5).toFixed(1), 's; with dash duty', (rl / (12.5 + (24 - 12.5) * 0.84 / 2.4)).toFixed(1));

// 5. boss water: largest open circle in the channel
const wet = [];
for (let a = 0; a < 360; a += 5) for (let r = 56; r <= 72; r += 1) { const x = sin(a * PI / 180) * r, z = cos(a * PI / 180) * r; let R = 0; grow: for (R = 1; R < 24; R += 0.5) for (let k = 0; k < 24; k++) { const u = x + sin(k * PI / 12) * R, v = z + cos(k * PI / 12) * R; if (floor(u, v) > -0.4) break grow; } wet.push({ a, r, x: +x.toFixed(0), z: +z.toFixed(0), R }); }
wet.sort((a, b) => b.R - a.R); console.log('boss water', JSON.stringify(wet.slice(0, 10)));
for (const [n, x, z] of [['under Sunspire', 51, -7], ['under Chime', 2, -53], ['under Bluff', -23, 48]]) console.log(n, floor(x, z).toFixed(2));

// 6. shore standing room around the best boss spot, and foot/flight times
const b = wet[0]; let shore = 0; for (let k = 0; k < 72; k++) for (const R of [14, 18, 22, 26]) { const u = b.x + sin(k * PI / 36) * R, v = b.z + cos(k * PI / 36) * R; if (floor(u, v) > 0.05) shore++; } console.log('dry samples within 14-26 m of boss', shore, 'of 288');
const walker = (dx, dz, sec) => { const p = spawn(); const d = empty(); for (let i = 0; i < sec * 60; i++) step(p, dx, dz, 1 / 60, false, false, d); return p; };
const w = walker(0, -1, 3); console.log('3 s walk north from spawn', w.x.toFixed(1), w.z.toFixed(1));
{ const p = spawn(); step(p, 0, 0, 1 / 60, true, false, empty()); let h = 0, t = 0; const y0 = floor(p.x, p.z); while (!p.grounded && t < 5) { step(p, 0, 0, 1 / 60, false, false, empty()); h = max(h, p.y - y0); t += 1 / 60; } console.log('jump apex m', h.toFixed(2), 'air s', t.toFixed(2)); }
