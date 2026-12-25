// Every sound and song name the games ask for: does it exist? Static, reads sources only.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { library, aliases } from '/home/games/online/shared/audio-library.js';
import { songs } from '/home/games/online/shared/music-engine.js';
const plain = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const known = new Set([...Object.values(library).flatMap((s) => Object.keys(s)), ...Object.keys(aliases)].map(plain)), tunes = new Set(Object.keys(songs).map(plain));
const root = '/home/games/online/games', walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (/^(node_modules|dist.*|\.git|art|docs|test)$/.test(e.name) ? [] : e.isDirectory() ? walk(join(d, e.name)) : /\.m?js$/.test(e.name) ? [join(d, e.name)] : []));
for (const game of readdirSync(root)) {
  if (!statSync(join(root, game)).isDirectory()) continue;
  const files = walk(join(root, game)), text = files.map((f) => [f, readFileSync(f, 'utf8')]);
  const uses = text.filter(([, t]) => /shared\/audio\.js/.test(t));
  if (!uses.length) { console.log(game.padEnd(20), 'does not import audio.js'); continue; }
  const all = text.map(([, t]) => t).join('\n');
  const own = new Set([...all.matchAll(/['"]?([\w-]+)['"]?\s*:/g)].map((m) => plain(m[1])));
  const bad = new Set(), song = new Set();
  for (const [, n] of all.matchAll(/\buse:\s*['"]([\w -]+)['"]/g)) if (!known.has(plain(n))) bad.add('use:' + n);
  for (const [, n] of all.matchAll(/audio\.(?:play|stop|preload)\(\s*['"]([\w -]+)['"]/g)) if (!known.has(plain(n)) && !own.has(plain(n))) bad.add('play:' + n);
  for (const [, n] of all.matchAll(/music\.play\(\s*['"]([\w -]+)['"]/g)) if (!tunes.has(plain(n)) && !own.has(plain(n))) song.add(n);
  const volumeUse = [...all.matchAll(/\{[^{}]*\buse:[^{}]*\}/g)].filter((m) => /\bvolume:/.test(m[0])).map((m) => m[0].slice(0, 90));
  const recipeVolume = [...all.matchAll(/\{\s*level:\s*-?\d+[^{}[\]]*\bvolume:[^{}]*/g)].length;
  const odd = [...new Set([...all.matchAll(/audio\??\.(\w+)\s*(?:\?\.)?\(/g)].map((m) => m[1]))].filter((k) => !['play', 'stop', 'define', 'preload', 'unlock', 'enabled', 'listener', 'volume', 'duck', 'muffle', 'space', 'dispose', 'settled', 'stats'].includes(k));
  console.log(game.padEnd(20), uses.length, 'importers | unknown sounds:', [...bad].join(' ') || '-', '| unknown songs:', [...song].join(' ') || '-', volumeUse.length ? '| volume with use: ' + volumeUse.length + ' ' + volumeUse[0] : '', odd.length ? '| other calls: ' + odd.join(' ') : '');
}
