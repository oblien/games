// Trees for every place, grown by the original's woodland code: five kinds, a full and a light version each.
import path from 'node:path';
import { Soup, onSheet, tidy, write } from './geo.mjs';

const KINDS = ['oak', 'maple0', 'maple1', 'birch0', 'fir0'];
export default async function ({ X, THREE, out }) {
  const soup = new Soup();
  for (const [i, kind] of KINDS.entries()) for (const low of [false, true]) {
    X.comfort.coarse = !low; // the middle one of the original's three densities
    const mesh = X.batch();
    X.grow(mesh, { x: 0, z: 0, s: 1, kind, far: low }, X.makeRng(1597 + i * 1523));
    const key = 'tree' + i + (low ? '.low' : '.near');
    soup.add(key, mesh.build(), null, { uv: (u, v) => onSheet('wood', u, v) });
    if (low) await tidy(soup, key, (c, size) => (size < 0.05 ? { drop: true } : null));
  }
  X.comfort.coarse = false;
  const report = await write(soup, path.join(out, 'kit.glb'), { tiled: () => false, flex: () => true, error: () => 0, flat: () => false, noUv: () => false, grid: () => 0.004, fine: () => false });
  for (const [k, , b, v] of report) console.log('  ' + k.padEnd(16), b, 'triangles', v, 'vertices');
}
