// Where the ONVO platform source lives. testkit/local.json (git-ignored) or ONVO_REPO override the sibling checkout.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url));
let local = {};
try {
  local = JSON.parse(readFileSync(here + 'local.json', 'utf8'));
} catch {}
export const onvoRepo = resolve(process.env.ONVO_REPO || local.onvo || here + '../../../onvo-new');
export const blenderPath = process.env.BLENDER || local.blender || 'blender';
export const online = resolve(here, '..');
export const gameDir = (id) => (id.includes('/') ? resolve(id) : resolve(online, 'games', id));
/**
 * Folder, manifest and build output of a game id, a folder path, or a second listing: findGame('rooftails', 'village') is findGame('rooftails-village').
 * @returns {{dir: string, variant: string, manifest: string, dist: string}}
 */
export function findGame(id, variant = '') {
  let dir = gameDir(id);
  if (!variant && !id.includes('/') && !existsSync(dir)) {
    const parts = id.split('-');
    for (let n = parts.length - 1; n > 0 && !variant; n--)
      if (existsSync(resolve(gameDir(parts.slice(0, n).join('-')), 'onvo.' + parts.slice(n).join('-') + '.json'))) [dir, variant] = [gameDir(parts.slice(0, n).join('-')), parts.slice(n).join('-')];
  }
  return { dir, variant, manifest: resolve(dir, variant ? 'onvo.' + variant + '.json' : 'onvo.json'), dist: resolve(dir, variant ? 'dist-' + variant : 'dist') };
}
export function requireOnvo() {
  if (!existsSync(onvoRepo + '/packages/onvo/dist/player-host.js'))
    throw Error('Set ONVO_REPO to an ONVO checkout with a built SDK (npm run build -w onvo). Tried ' + onvoRepo);
  return onvoRepo;
}
