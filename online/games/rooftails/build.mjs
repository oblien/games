// node build.mjs                    the game            -> dist/
// node build.mjs --variant=village  the second listing  -> dist-village/   same code, starts in the village. Manifest onvo.village.json
// The workshop build (buildGame({ dev })) goes to .dev/<name>/ and is only used by tools/shot.mjs. It is never published.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { build } from '../../shared/build.mjs';

const dir = import.meta.dirname;
const flag = (name) => process.argv.find((a) => a.startsWith('--' + name + '='))?.slice(name.length + 3);
/** One copy of three.js for the game and the shared library */
const alias = { three: resolve(dir, '../../../node_modules/three') };
/** Everything in art/package/ travels as assets/ in both listings */
const files = existsSync(join(dir, 'art/package')) ? { 'assets/': 'art/package/' } : {};

/**
 * @param {{variant?:string, quiet?:boolean, dev?:string, view?:'plain'|'real', ui?:boolean, sound?:boolean, worlds?:string[], options?:object}} o
 *   dev = name of the workshop build. view, ui, sound and worlds say which packages it contains, options goes to src/dev/feed.js
 */
export async function buildGame({ variant = '', quiet = false, dev = '', view = 'real', ui = false, sound = false, worlds = ['greybox'], options = {} } = {}) {
  const common = { dir, format: 'html', files, alias, background: variant === 'village' ? '#0e222c' : '#120a18', quiet };
  if (dev) {
    if (!/^[a-z0-9-]+$/.test(dev)) throw Error('Workshop name: small letters, digits, dashes');
    const out = '.dev/' + dev, at = (file) => JSON.stringify('../../src/' + file);
    mkdirSync(join(dir, out), { recursive: true });
    writeFileSync(join(dir, out, 'onvo.json'), JSON.stringify({ game: 'rooftails-dev', title: 'Rooftails workshop', category: 'party', description: 'Workshop build', online: true, guests: true, pointer_lock: true, capacity: 12, min_players: 1, player: { layout: 'immersive', orientation: 'any' } }));
    writeFileSync(
      join(dir, out, 'entry.js'),
      [
        `import { workshop } from ${at('dev/main.js')};`,
        `import { createView } from ${at(view === 'plain' ? 'dev/plain.js' : 'view/index.js')};`,
        ui && `import { createUI } from ${at('ui/index.js')};`,
        sound && `import { createSound } from ${at('audio/index.js')};`,
        ...worlds.map((w) => `import ${w} from ${at('worlds/' + w + '/index.js')};`),
        `export const mount = workshop({ createView, ${ui ? 'createUI, ' : ''}${sound ? 'createSound, ' : ''}worlds: { ${worlds.join(', ')} }, options: ${JSON.stringify(options)} });`,
      ].filter(Boolean).join('\n') + '\n',
    );
    return build({ ...common, entry: out + '/entry.js', manifest: out + '/onvo.json', out: out + '/dist' });
  }
  return build({ ...common, entry: 'src/main.js', variant: variant || undefined });
}
if (import.meta.main) await buildGame({ variant: flag('variant') ?? '' });
