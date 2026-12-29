// The platform's standalone player exposes openRoom even when no service
// exists. Let the game show local room instructions in the offline HTML.
import { readFile, writeFile } from 'node:fs/promises';

const manifest = JSON.parse(await readFile('onvo.game.json', 'utf8'));
const source = await readFile('dist/game.js', 'utf8');
const image = 'data:image/jpeg;base64,' + (await readFile('dist/cover.jpg')).toString('base64');
const bundle = 'globalThis.__mosslightPreview=true;' + source;
let player;
try {
  player = await import('onvo/preview');
} catch (error) {
  if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
}
let html;
if (player) {
  html = await player.preview(manifest, bundle, image);
  if (process.argv.includes('--export-player')) {
    await writeFile('dist/solo-player.html', await player.preview(manifest, '', ''));
  }
} else {
  // The standalone source export includes this game's rendered offline
  // shell. Keep its player intact. Only replace the inert configuration
  // document, escaping '<' exactly as the regular preview builder does.
  const shell = await readFile('wifi/solo-player.html', 'utf8').catch(() => {
    throw Error('Install the workspace onvo/preview package or use the standalone source export');
  });
  const tag = '<script type="application/json" id="onvo-config">';
  const start = shell.indexOf(tag) + tag.length,
    end = shell.indexOf('</script>', start);
  if (start < tag.length || end < 0) throw Error('Missing local preview configuration');
  const data = JSON.parse(shell.slice(start, end));
  if (!data.solo || data.game.game !== manifest.game) throw Error('Wrong offline player');
  for (const key of Object.keys(data.game)) {
    if (Object.hasOwn(manifest, key)) data.game[key] = manifest[key];
  }
  data.game.images = [image];
  data.bundle = bundle;
  html = shell.slice(0, start) + JSON.stringify(data).replace(/</g, '\\u003c') + shell.slice(end);
}
await writeFile('dist/solo.html', html);
