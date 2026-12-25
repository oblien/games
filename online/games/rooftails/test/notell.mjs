// The No-Tell Rule, measured in real pixels (docs/DESIGN.md 3.9): a locked cat looks exactly like the piece of furniture it copies.
//   node test/notell.mjs [world ...]      default: every playable world. Needs a browser slot, about a minute per world.
// The clock stands still, a picture is taken, an innocent is swapped for a hider with the same kind, colour and place, and a second
// picture is taken. Near and far version, dry and dripping. Not one pixel may differ.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { openLab } from '../../../testkit/lab.mjs';
import { buildGame } from '../build.mjs';

const dir = resolve(import.meta.dirname, '..'), folder = join(dir, '.dev/pictures'), worlds = process.argv.slice(2).length ? process.argv.slice(2) : ['market', 'village'];
mkdirSync(folder, { recursive: true });
await buildGame({ dev: 'notell', view: 'real', worlds, options: { world: worlds[0], role: 'patrol', script: false }, quiet: true });
const lab = await openLab({ game: join(dir, '.dev/notell'), players: 1, room: false, draw: 'first', view: 'desktop', seconds: 170, label: 'rooftails no-tell' });
let failed = 0;
try {
  const p = lab.host;
  await p.until(() => window.__dev?.view, null, { timeout: 60000 });
  // The draw gate of the testkit does not know multi draw calls.
  await p.eval(() => {
    const e = window.__dev.view.gfx.renderer.getContext().getExtension('WEBGL_multi_draw'), draw = e?.multiDrawElementsWEBGL.bind(e);
    let first = 6;
    if (e) e.multiDrawElementsWEBGL = (...a) => (window.__qaDraw || first-- > 0) && draw(...a);
  });
  await p.until(() => window.__dev.ready, null, { timeout: 100000 });
  for (const world of worlds) {
    await p.eval((w) => window.__dev.set({ world: w, role: 'patrol', script: false }), world);
    await p.until(() => (window.__dev.view.run(0.1), window.__dev.view.props.round === window.__dev.feed.round), null, { timeout: 90000 });
    const spots = await p.eval(() => {
      // Innocents that can be seen from 2.6 m and from 15 m, all different kinds
      const { round } = window.__dev.feed, found = [], kinds = new Set();
      for (const metres of [2.6, 15]) for (const q of round.props) {
        if (found.filter((f) => f.metres === metres).length >= 2 || kinds.has(q.kind) || q.hook) continue;
        for (let a = 0; a < 6.28; a += 0.4) {
          const x = q.x + Math.sin(a) * metres, z = q.z + Math.cos(a) * metres, floor = round.space.floor(x, z, q.y + 1.5), ty = q.y + 0.25;
          if (!floor || Math.abs(floor.y - q.y) > 1.6) continue;
          const dx = x - q.x, dy = floor.y + 0.8 - ty, dz = z - q.z, l = Math.hypot(dx, dy, dz), hit = round.space.ray(q.x, ty, q.z, dx / l, dy / l, dz / l, l + 2.4, { radius: 0.1, skip: q.id });
          if (hit.kind !== 'none') continue;
          kinds.add(q.kind);
          found.push({ metres, id: q.id, kind: q.kind, x, z, y: floor.y, yaw: (a * 180) / Math.PI, pitch: (Math.atan2(ty - floor.y - 0.8, metres) * 180) / Math.PI });
          break;
        }
      }
      return found;
    });
    assert.ok(spots.some((s) => s.metres > 9) && spots.some((s) => s.metres < 9), 'found ' + JSON.stringify(spots));
    for (const [i, s] of spots.entries()) {
      const wet = i % 2 === 1, name = join(folder, 'notell-' + world + '-' + i), read = async (file) => (await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true }));
      await p.eval(([spot, drip]) => {
        const d = window.__dev;
        d.freeze = false;
        d.set({ role: 'patrol' });
        d.set({ x: spot.x, z: spot.z, y: spot.y, yaw: spot.yaw, pitch: spot.pitch });
        d.view.run(0.4);
        if (drip) d.frame().drips.set(spot.id, d.frame().time + 3000);
        d.view.run(0);
        d.freeze = true;
      }, [s, wet]);
      if (!i) await p.shot(name + '-warm.png', { frames: 3 });
      await p.shot(name + '-a.png', { frames: 3 });
      const slot = await p.eval(([spot, drip]) => {
        const d = window.__dev, { time, drips } = d.frame();
        d.freeze = false;
        d.set({ twin: spot.id });
        d.view.run(0);
        const cat = d.frame().movers.find((m) => Math.hypot(m.x - spot.x, m.z - spot.z) >= 0 && m.id > 40);
        if (drip) {
          drips.delete(spot.id);
          d.frame().drips.set(1000 + cat.id, time + 3000);
          d.view.run(0);
        }
        d.freeze = true;
        const { poses } = d.view.props;
        return { gone: !poses[spot.id].on, cat: poses[420 + cat.id].on, same: poses[420 + cat.id].kind === spot.kind };
      }, [s, wet]);
      assert.deepEqual(slot, { gone: true, cat: true, same: true }, 'the swap did not happen');
      await p.shot(name + '-b.png', { frames: 3 });
      const a = await read(name + '-a.png'), b = await read(name + '-b.png');
      let differ = 0, most = 0;
      for (let k = 0; k < a.data.length; k++) {
        const d = Math.abs(a.data[k] - b.data[k]);
        if (d) differ++;
        if (d > most) most = d;
      }
      // A picture of nothing would also be equal: it must have contrast.
      const { channels } = await sharp(name + '-a.png').stats();
      assert.ok(channels[1].stdev > 8, 'empty picture');
      console.log((differ ? 'NOT EQUAL ' : 'equal     ') + world + ' ' + s.metres + ' m kind ' + s.kind + (wet ? ' wet' : ' dry') + (differ ? ': ' + differ + ' values, up to ' + most : ''));
      if (differ) failed++;
    }
  }
  assert.deepEqual(p.errors, []);
} finally {
  await lab.close();
}
assert.equal(failed, 0, failed + ' pictures give a hider away');
console.log('No-Tell: a locked cat cannot be told from furniture');
