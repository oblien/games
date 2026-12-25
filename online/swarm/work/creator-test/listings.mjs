// Every game folder is one listing. onvo.<variant>.json adds another listing built from the same source into dist-<variant>.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./games/', import.meta.url));

/** @returns {{id:string, folder:string, variant:string, dir:string, manifestPath:string, manifest:any, dist:string}[]} */
export function listings() {
  const rows = [];
  for (const entry of readdirSync(root, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const dir = join(root, entry.name);
    if (!entry.isDirectory() || !existsSync(join(dir, 'onvo.json'))) continue;
    for (const file of readdirSync(dir).filter((f) => /^onvo(\.[a-z0-9-]+)?\.json$/.test(f)).sort()) {
      const variant = file === 'onvo.json' ? '' : file.slice(5, -5);
      const manifestPath = join(dir, file);
      rows.push({
        id: variant ? entry.name + '-' + variant : entry.name,
        folder: entry.name,
        variant,
        dir,
        manifestPath,
        manifest: JSON.parse(readFileSync(manifestPath, 'utf8')),
        dist: variant ? 'dist-' + variant : 'dist',
      });
    }
  }
  return rows;
}
export function listing(id) {
  const row = listings().find((x) => x.id === id);
  if (!row) throw Error('Unknown game ' + id);
  return row;
}

/** The built files in upload order: index.html or game.js first. */
export function builtFiles({ dir, dist }) {
  const site = join(dir, dist, 'site');
  if (!existsSync(join(site, 'index.html'))) return [{ path: 'game.js', file: join(dir, dist, 'game.js') }];
  return readdirSync(site, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => join(e.parentPath, e.name))
    .map((file) => ({ file, path: file.slice(site.length + 1).split('\\').join('/') }))
    .sort((a, b) => (b.path === 'index.html') - (a.path === 'index.html') || (a.path < b.path ? -1 : 1));
}
