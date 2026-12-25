// Optional local preview without a room. The upload is always dist/game.js or dist/site.
// One-file games write dist/solo.html. Games with files are served from this computer until Ctrl+C.
import { readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { preview, previewFiles } from 'onvo/preview';
import { builtFiles, listing } from './listings.mjs';

const entry = listing(process.argv[2] ?? basename(process.cwd()));
const { manifest, dir, dist } = entry;
if (manifest.min_players > 1) throw Error('This game needs a multiplayer room');
const image = 'data:image/jpeg;base64,' + (await readFile(join(dir, dist, 'cover.jpg'))).toString('base64');
const files = builtFiles(entry);
if (files[0].path === 'game.js')
  await writeFile(join(dir, dist, 'solo.html'), await preview(manifest, await readFile(files[0].file, 'utf8'), image));
else {
  const data = await Promise.all(files.map(async ({ path, file }) => ({ path, data: new Blob([await readFile(file)]) })));
  const { url, close } = await previewFiles(manifest, data, image);
  console.log(manifest.title + ' is ready at ' + url + '\nPress Ctrl+C to stop.');
  process.once('SIGINT', () => close().then(() => process.exit(0)));
}
