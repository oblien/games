const G = '/home/games/online/games/mosslight/mosslight/';
const I = await import(G + 'island.js'), D = await import(G + 'drive.js'), F = await import(G + 'dragon-flight.js'), L = await import(G + 'dragon-lands.js'), W = await import(G + 'dragon-world.js');
const ok = (d) => I.valid(d) && D.countyValid(d);
const e = I.empty(), hex = 'ffffffffffffffffff01';
for (const id of ['bot-3', 'seat0001', hex]) {
  const fleet = D.garage.map((c, i) => ({ ...c, driver: i === 0 ? id : (c.driver ?? null), rider: c.rider ?? null }));
  console.log(id.padEnd(21), 'tags', ok({ ...e, tags: [[id, 3]] }), '| wounds', ok({ ...e, wounds: [[id, [80, Date.now()], null, null]] }), '| fleet', ok({ ...e, fleet }), '| parked', ok({ ...e, parked: [[id, 2, -1219, 133, -1021, -314, -1]] }), '| ducks', ok({ ...e, ducks: [id, 0, 0] }), '| board allowed', !!D.driveAction(e, { kind: 'board', id: 0 }, { ...I.spawn(), x: D.garage[0].x + 1.5, z: D.garage[0].z, y: I.terrain(D.garage[0].x + 1.5, D.garage[0].z) }, id, [id], () => null));
}
console.log('net.js wrapper read as a world:', ok({ net: 1, time: 5, app: e, roster: [] }), '-> main.js would show an empty island');
const mk = (dragon, z) => { const p = { ...I.spawn(), x: L.dragons[dragon].x, y: 11, z: -249, dragon }; F.saddle(p); for (let i = 0; i < 90; i++) F.dragonStep(p, 0, 0, 1 / 60, 1, e); Object.assign(p, { x: 0, z, yaw: 0 }); return p; };
const a = mk(0, -262), b = mk(1, -285); const h = F.breath(e, a, 0, 0.02, [{ id: 'boss', q: b }]); console.log('breath() with a free-form id ->', JSON.stringify(h)?.slice(0, 190));
