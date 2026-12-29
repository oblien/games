// The platform's standalone player exposes openRoom even when no service
// exists. Let the game show local room instructions in the offline HTML.
import { readFile, writeFile } from 'node:fs/promises';
import { preview } from 'onvo/preview';

const manifest = JSON.parse(await readFile('onvo.game.json', 'utf8'));
const source = await readFile('dist/game.js', 'utf8');
const image = 'data:image/jpeg;base64,' + (await readFile('dist/cover.jpg')).toString('base64');
const html = await preview(manifest, 'globalThis.__mosslightPreview=true;' + source, image);
await writeFile('dist/solo.html', html);
