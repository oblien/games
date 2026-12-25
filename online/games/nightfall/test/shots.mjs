// Screenshots of ready made situations, several per browser slot: node test/shots.mjs walk,crowd,blackout [--view phone,desktop] [--lab hud] [--side lurker] [--map trench] [--out dir]
// Scenes: dev/scenes.js. Prints draw calls and triangles of every picture. Owner: the integrator, everybody uses it.
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openLab } from '../../../testkit/lab.mjs';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2);
const flag = (name, other) => (args.includes('--' + name) ? args[args.indexOf('--' + name) + 1] : other);
const scenes = (args[0]?.startsWith('--') ? 'walk' : (args[0] ?? 'walk')).split(','), views = flag('view', 'phone').split(','), lab = flag('lab');
const out = flag('out', join(dir, 'test/out')), options = { side: flag('side', 'crew'), map: flag('map', 'reef') };

const room = await openLab({ game: lab ? join(dir, 'dist-lab', lab.replaceAll(',', '-')) : dir, players: views.length, view: views, room: false, draw: 'first', seconds: Number(flag('seconds', 115)), label: 'undertow shots' });
try {
  await Promise.all(room.players.map((p) => p.until(() => window.__qa?.ready, null, { timeout: 40000 })));
  for (const scene of scenes)
    for (const [i, p] of room.players.entries()) {
      if (scene !== 'title') await p.eval(([name, o]) => window.__qa.scene(name, o), [scene, options]);
      await p.page.waitForTimeout(Number(flag('wait', scene === 'kill' ? 700 : 1500)));
      const file = await p.shot(join(out, scene + '-' + views[i] + '.jpg')), s = await p.stats();
      console.log(scene, views[i], s.draws + ' draws', Math.round(s.triangles / 1000) + 'k triangles', file);
    }
  for (const p of room.players) if (p.errors.length) console.log('ERRORS', p.errors.slice(0, 6).join('\n'));
} finally {
  await room.close();
}
