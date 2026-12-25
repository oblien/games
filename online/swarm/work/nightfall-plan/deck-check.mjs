import { getDeck } from '/home/games/online/games/nightfall/src/sim/deck.js';
for (const id of ['reef', 'trench']) {
  const deck = getDeck(id);
  console.log(id, 'rooms', deck.rooms.length, 'halls', deck.halls.length, 'doors', deck.doors.length, 'openings', deck.openings.length, 'walls', deck.walls.length, 'duos', deck.duos.length, 'hatches', deck.hatches.filter(Boolean).length);
  const wings = Object.keys(deck.map.wings);
  const states = [[], ...wings.map((w) => [w]), ...wings.flatMap((a, i) => wings.slice(i + 1).map((b) => [a, b]))];
  for (const wet of states) {
    const t0 = performance.now();
    const plan = deck.plan(wet);
    let worst = 0, bad = [], sum = 0, n = 0;
    const points = [...deck.stations, ...deck.valves, ...deck.breakers, ...deck.pods, ...deck.hatches, deck.button, ...deck.spawns, ...deck.duos.flatMap((d) => [d.a, d.b])].filter((p) => p.room === undefined || plan.roomDry(p.room));
    for (const p of points) {
      if (!plan.clear(p.x, p.y, 0.36)) bad.push([p.key ?? p.kind ?? 'point', p.room !== undefined ? deck.rooms[p.room].id : '', p.x, p.y]);
      const d = plan.distance(deck.button.x, deck.button.y, p.x, p.y);
      if (!Number.isFinite(d)) bad.push(['unreachable', p.x, p.y]);
      worst = Math.max(worst, d); sum += d; n++;
    }
    console.log(' ', wet.join('+') || 'dry', 'rooms', plan.dryRooms.length, 'points', n, 'mean', (sum / n).toFixed(1), 'worst', worst.toFixed(1), 'bad', JSON.stringify(bad), (performance.now() - t0).toFixed(0) + ' ms');
  }
  const plan = deck.plan([]);
  // Random walk: never leaves the lab, never gets stuck in a wall
  let x = deck.spawns[0].x, y = deck.spawns[0].y, s = 7, stuck = 0;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  let a = 0;
  const seen = new Set();
  for (let i = 0; i < 60000; i++) {
    if (i % 25 === 0) a = rnd() * 6.283;
    const q = plan.slide(x, y, x + Math.cos(a) * 0.15, y + Math.sin(a) * 0.15, 0.36, {});
    if (!plan.clear(q.x, q.y, 0.33)) stuck++;
    x = q.x; y = q.y; seen.add(deck.roomAt(x, y));
  }
  console.log('  random walk: not clear', stuck, 'rooms visited', seen.size);
  const t1 = performance.now(); let pts = 0;
  for (let i = 0; i < 2000; i++) pts = plan.vision(30, 16.5, 6.5, null).n;
  console.log('  vision', ((performance.now() - t1) / 2000).toFixed(3), 'ms', pts, 'points');
  const t2 = performance.now();
  for (let i = 0; i < 500; i++) plan.route(5, 5, 50, 35);
  console.log('  route', ((performance.now() - t2) / 500).toFixed(3), 'ms');
}
