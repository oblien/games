// Optional local artifact only. The upload is always dist/game.js.
import { readFile, writeFile } from 'node:fs/promises';
import { preview } from 'onvo/preview';

const manifest = JSON.parse(await readFile('onvo.game.json', 'utf8'));
if (manifest.min_players > 1) throw Error('This game needs a multiplayer room');
const source = await readFile('dist/game.js', 'utf8');
const image = 'data:image/jpeg;base64,' + (await readFile('dist/cover.jpg')).toString('base64');
await writeFile('dist/solo.html', await preview(manifest, source, image));
