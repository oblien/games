// Every trap alone: does a rider who does the right thing get through, and does one who does nothing get caught?
const G = '/home/games/online/games/tramontane/src/sim/';
const { Track } = await import(G + 'track.js'), { Obstacles } = await import(G + 'obstacles.js'), { TRAILS } = await import(G + 'trails.js'), { createTraps, TYPES, TRAPS } = await import(G + 'traps.js'), { createRide } = await import(G + 'ride.js'), { createDriver } = await import(G + 'driver.js');
const only = process.argv[2] ? process.argv[2].split(',') : TYPES;
const track = new Track(TRAILS[0]), rows = [];
for (const type of only) {
  const R = { blind: [0, 0, 0], able: [0, 0, 0] };
  for (const how of ['blind', 'able']) for (let k = 0; k < 24; k++) {
    const obstacles = new Obstacles(), traps = createTraps({ track, obstacles }), ride = createRide({ track, obstacles, traps, bot: true });
    const s = [45, 120, 205, 260, 330, 420][k % 6];
    traps.set([[100 + k, TYPES.indexOf(type), s * 10, [-12, 0, 12][k % 3], 0, 0]]);
    const driver = createDriver({ skill: how === 'blind' ? 'rookie' : 'pro', seed: 5 + k * 13 });
    ride.place(Math.max(track.depart, s - 32), [-0.9, 0.2, 0.9][(k >> 1) % 3], 10);
    const none = { list: [] }; let t = 1000 * k * 0.77, t0 = t, crash = 0, touch = 0; driver.start();
    while (ride.bike.s < s + 30 && t - t0 < 12000 && !crash) { t += 1000 / 30; ride.step(1 / 30, driver.think(ride, how === 'blind' ? none : traps, t), t); for (const e of ride.events()) { if (e.type === 'chute') crash = 1; if (e.trap && e.type !== 'chute') touch = 1; } }
    traps.set([]); R[how][0] += crash; R[how][1] += (t - t0) / 1000; R[how][2]++;
  }
  rows.push([type, 'nobody reacts: crash ' + Math.round(R.blind[0] / 24 * 100) + '%', (R.blind[1] / 24).toFixed(2) + ' s', '| pro reads it: crash ' + Math.round(R.able[0] / 24 * 100) + '%', (R.able[1] / 24).toFixed(2) + ' s'].join('  '));
}
console.log(rows.join('\n'));
