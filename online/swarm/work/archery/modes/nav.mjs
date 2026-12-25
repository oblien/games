import { navOf, findPath, straight } from '/home/games/online/games/archery/src/bots/nav.js';
import { getMap } from '/home/games/online/games/archery/src/data/maps.js';
for (const id of ['sunCourt','fountainSquare','aqueduct']) {
  const map = getMap(id), t0 = performance.now(), nav = navOf(map), t1 = performance.now();
  const count = [0,0,0,0,0]; nav.kind.forEach(k => count[k]++);
  console.log(id, nav.w, nav.h, 'build ms', (t1-t0).toFixed(1), 'cells', count.join(' '), 'exits', nav.exits.length);
  if (process.argv[2]) for (let z = 0; z < nav.h; z++) console.log([...nav.kind.slice(z*nav.w, (z+1)*nav.w)].map(k => '#.-|o'[k]).join(''));
  const pts = [...map.spawns.flat(), ...map.crates, ...map.pies, ...map.stands, map.centre];
  let n = 0, fail = 0, t = performance.now();
  for (const a of pts) for (const b of pts) { if (a === b) continue; n++; const p = findPath(nav, a.x, 0, a.z, b.x, 0, b.z); if (!p) { fail++; console.log('no path', a, b); } }
  const ms = (performance.now() - t) / n; const c0 = process.cpuUsage(); for (const a of pts) for (const b of pts) if (a !== b) findPath(nav, a.x, 0, a.z, b.x, 0, b.z); const c1 = process.cpuUsage(c0); console.log('cpu ms each', (c1.user + c1.system) / 1000 / n);
  console.log('paths', n, 'fail', fail, 'ms each', ms.toFixed(3));
  if (map.hill) console.log('to the keep', JSON.stringify(findPath(nav, 3, 0, 22, 32, 4, 22)), 'down', JSON.stringify(findPath(nav, 32, 4, 22, 3, 0, 22)));
  console.log(JSON.stringify(findPath(nav, map.spawns[0][0].x, 0, map.spawns[0][0].z, map.spawns[1][0].x, 0, map.spawns[1][0].z)));
}
