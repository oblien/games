import { readFileSync } from 'node:fs';
const G = '/home/games/online/games/tramontane/src/sim/';
const { Track } = await import(G + 'track.js'), { Bike } = await import(G + 'bike.js'), { Obstacles } = await import(G + 'obstacles.js');
const { TRAILS } = await import(G + 'trails.js');
const cpu = (f) => { const a = process.cpuUsage(); f(); const b = process.cpuUsage(a); return (b.user + b.system) / 1000; };
for (const id of ['cedar', 'canyon']) {
  let track; const tb = cpu(() => { track = new Track(TRAILS.find((t) => t.id === id)); });
  for (const tick of [1 / 240, 1 / 120, 1 / 60]) {
    const q = new Bike(track, new Obstacles(), 'verte', tick); q.poser(track.depart, 2.5);
    let t = 0, end = 0;
    const c = cpu(() => { for (let i = 0; i < 60 * 60 && !end; i++) { t = i / 60; q.avancer(1 / 60, { tourner: Math.sin(t * 1.3) * 0.3, pedale: 1, frein: 0, elan: false, sprint: false }); if (q.s >= track.arrivee) end = t; } });
    const ev = {}; for (const e of q.vider()) ev[e.type] = (ev[e.type] ?? 0) + 1;
    console.log(id, 'build', tb.toFixed(0), 'ms cpu | tick 1/' + Math.round(1 / tick), 'finish', end.toFixed(2), 's |', (c / t).toFixed(2), 'ms cpu per bike second', JSON.stringify(ev));
  }
}
