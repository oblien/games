// Builds a game into dist/ in one of ONVO's two formats, and refuses anything the platform would reject.
//
// import { build, library } from '../../shared/build.mjs';
// await build({ dir: import.meta.dirname, format: 'html', entry: 'src/main.js', files: { 'assets/castle.glb': library('archery/assets/castle.glb'), 'assets/': 'art/export/' } });
//
// html:   dist/site/index.html + game.js + files. Anything with real assets.
// script: dist/game.js only. Imported images become data URLs. No fonts, audio files, workers or wasm at run time.
import { build as esbuild } from 'esbuild';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, openSync, readSync, closeSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const online = resolve(fileURLToPath(new URL('..', import.meta.url)));
const MB = 1024 * 1024;
// The same words the platform's own check refuses, so a leftover network client is found before an upload.
const forbidden = /\b(?:WebSocket|RTCPeerConnection|MediaRecorder|createPlatform|ONVO_ACCESS_TOKEN|ONVO_ENDPOINT)\b|\/v3\/play\/|wss?:\/\//gi;
const harmless = /^https?:\/\/(?:www\.w3\.org|(?:www\.)?threejs\.org|github\.com|jcgt\.org|en\.wikipedia\.org|game\.invalid|localhost|example\.|schemas\.|ns\.adobe|www\.khronos\.org|stackoverflow\.com|developer\.mozilla\.org|creativecommons\.org)/i;

function local() {
  try {
    return JSON.parse(readFileSync(join(online, 'testkit/local.json'), 'utf8'));
  } catch {
    return {};
  }
}
function pointer(file) {
  const fd = openSync(file, 'r'), head = Buffer.alloc(40);
  readSync(fd, head, 0, 40, 0);
  closeSync(fd);
  return head.toString().startsWith('version https://git-lfs');
}
/** A file or folder of the captured offline library (games/<path>), also in a sparse checkout. */
export function library(path) {
  const roots = [process.env.GAMES_LIBRARY, join(online, '../games'), local().library].filter(Boolean);
  for (const root of roots) {
    const file = join(root, path);
    if (existsSync(file) && (statSync(file).isDirectory() || !pointer(file))) return file;
  }
  throw Error('Library file not found: games/' + path + '. Check out the full library or set GAMES_LIBRARY');
}
/** Licence texts of every npm package that ended up in the bundle. They have to travel with it. */
function notices(metafile, dir) {
  const found = new Map();
  for (const input of Object.keys(metafile.inputs)) {
    const match = /^(.*node_modules\/((?:@[^/]+\/)?[^/]+))\//.exec(input);
    if (!match || found.has(match[2])) continue;
    const root = resolve(dir, match[1]);
    const file = existsSync(root) && readdirSync(root).find((f) => /^(licen[cs]e|copying)(\.(md|txt))?$/i.test(f));
    const { version, license } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    found.set(match[2], match[2] + ' ' + version + ' (' + (license ?? 'see below') + ')\n' + (file ? readFileSync(join(root, file), 'utf8').trim() : ''));
  }
  return found.size ? '/*!\nBundled libraries\n\n' + [...found.values()].join('\n\n').replaceAll('*/', '* /') + '\n*/\n' : '';
}
const walk = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name));
const human = (n) => (n > MB ? (n / MB).toFixed(2) + ' MB' : (n / 1024).toFixed(1) + ' KB');

/**
 * @param {{dir:string, format:'html'|'script', entry?:string, css?:string|null, files?:Record<string,string>, html?:string, background?:string,
 *   define?:Record<string,string>, alias?:Record<string,string>, external?:string[], maxMB?:number, variant?:string, manifest?:string, cover?:string, out?:string, quiet?:boolean}} options
 *   files: package path -> source path. A key ending in "/" copies a folder. Sources are relative to dir or absolute (library(...)).
 *   html: source of a custom index.html with <!--game--> where the script goes. variant: a second listing from the same source. Reads onvo.<variant>.json and art/cover-<variant>.jpg, builds into dist-<variant>, sets __VARIANT__.
 */
export async function build(options) {
  const { dir, format, entry = 'src/main.js', css = existsSync(join(options.dir, 'src/style.css')) ? 'src/style.css' : null, files = {}, background = '#0b0f14', define = {}, alias, external, maxMB = 60, variant, quiet } = options;
  if (!['html', 'script'].includes(format)) throw Error('format must be html or script');
  const name = options.manifest ?? (variant ? 'onvo.' + variant + '.json' : 'onvo.json');
  const manifest = JSON.parse(readFileSync(join(dir, name), 'utf8'));
  const dist = join(dir, options.out ?? (variant ? 'dist-' + variant : 'dist'));
  const problems = [], notes = [];
  if (!/^[a-z0-9_-]{1,64}$/.test(manifest.game ?? '')) problems.push(name + ': "game" must be a lowercase id');
  for (const key of ['title', 'description', 'category']) if (!manifest[key]) problems.push(name + ': "' + key + '" is missing');
  if (!(manifest.capacity >= 1 && manifest.capacity <= 16)) problems.push(name + ': capacity must be 1 to 16');
  if (manifest.online !== true) problems.push(name + ': online must be true');

  const result = await esbuild({
    absWorkingDir: dir,
    entryPoints: [entry],
    bundle: true,
    write: false,
    format: 'iife',
    globalName: 'OnvoGame',
    platform: 'browser',
    target: 'es2022',
    minify: !process.env.ONVO_DEBUG, // ONVO_DEBUG=1 keeps names readable for stack traces
    legalComments: 'none',
    charset: 'utf8',
    outdir: 'out',
    metafile: true,
    logLevel: 'warning',
    nodePaths: [resolve(online, '../node_modules')],
    loader: { '.glsl': 'text', '.vert': 'text', '.frag': 'text', '.txt': 'text', '.css': 'text', '.svg': 'dataurl', '.png': 'dataurl', '.jpg': 'dataurl', '.webp': 'dataurl', '.glb': 'binary', '.bin': 'binary' },
    define: { 'process.env.NODE_ENV': '"production"', __FORMAT__: JSON.stringify(format), __VARIANT__: JSON.stringify(variant ?? ''), ...define },
    alias,
    external,
  });
  let code = result.outputFiles[0].text;
  const styles = css ? (await esbuild({ absWorkingDir: dir, entryPoints: [css], bundle: true, write: false, minify: true, outdir: 'out', external: ['*.woff2', '*.png', '*.webp', '*.jpg'], logLevel: 'warning' })).outputFiles[0].text : '';
  if (!/\bmount\b/.test(code)) problems.push('The entry must export function mount(root, game)');
  const banned = [...new Set(code.match(forbidden) ?? [])];
  if (banned.length) problems.push('Forbidden in a game bundle: ' + banned.join(', '));
  const paths = code.match(/["'`](?:\/home\/|\/tmp\/|\/root\/|[A-Z]:\\\\)[^"'`]{0,60}/g);
  if (paths) problems.push('Machine paths in the bundle: ' + [...new Set(paths)].slice(0, 3).join(', '));
  if (/\beval\(|new Function\(/.test(code)) notes.push('eval/new Function found. It fails in the player if it runs');
  const links = [...new Set((code.match(/https?:\/\/[^\s"'`)\\<>]+/g) ?? []).filter((u) => !harmless.test(u)))];
  if (links.length) notes.push('External URLs never load in the player: ' + links.slice(0, 6).join(' '));

  code = notices(result.metafile, dir) + code;
  mkdirSync(dist, { recursive: true });
  const site = join(dist, 'site'), marker = join(dist, '.built'), script = join(dist, 'game.js');
  if (existsSync(site)) {
    if (!existsSync(marker)) throw Error(site + ' was not made by this builder. Look at it and move it away first');
    rmSync(site, { recursive: true });
  }
  writeFileSync(marker, format + '\n');
  if (format === 'script') {
    if (Object.keys(files).length) problems.push('The script format has no files. Import small images or use html');
    if (styles) code += '\nOnvoGame.css=' + JSON.stringify(styles) + ';(function(m){OnvoGame={...OnvoGame,mount:function(r,g){var s=document.createElement("style");s.textContent=OnvoGame.css;document.head.append(s);return m(r,g)}}})(OnvoGame.mount);';
    writeFileSync(script, code);
  } else {
    if (existsSync(script)) rmSync(script);
    mkdirSync(site, { recursive: true });
    const wanted = new Map();
    for (const [to, from] of Object.entries(files)) {
      const source = resolve(dir, from);
      if (to.endsWith('/')) for (const file of walk(source)) wanted.set(to + relative(source, file).split('\\').join('/'), file);
      else wanted.set(to, source);
    }
    for (const [to, from] of wanted) {
      if (/^\/|\.\.|\\/.test(to)) throw Error('Bad package path ' + to);
      if (!existsSync(from)) {
        problems.push('Missing file ' + from);
        continue;
      }
      mkdirSync(dirname(join(site, to)), { recursive: true });
      copyFileSync(from, join(site, to));
    }
    writeFileSync(join(site, 'game.js'), code);
    if (styles) writeFileSync(join(site, 'style.css'), styles);
    const page =
      options.html !== undefined
        ? readFileSync(resolve(dir, options.html), 'utf8')
        : '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>' +
          manifest.title.replace(/[<&]/g, '') + '</title><style>html,body{margin:0;height:100%;overflow:hidden;background:' + background + '}</style>' + (styles ? '<link rel="stylesheet" href="style.css">' : '') + '</head><body><!--game--></body></html>';
    if (!page.includes('<!--game-->')) problems.push('index.html needs <!--game--> where the script goes');
    writeFileSync(join(site, 'index.html'), page.replace('<!--game-->', '<script src="game.js"></script>'));
  }
  const output = format === 'script' ? [script] : walk(site);
  const sizes = output.map((f) => [format === 'script' ? 'game.js' : relative(site, f), statSync(f).size]).sort((a, b) => b[1] - a[1]);
  const total = sizes.reduce((s, r) => s + r[1], 0);
  if (output.length > 256) problems.push(output.length + ' files. ONVO accepts 256');
  if (total > maxMB * MB) problems.push('Package is ' + human(total) + ', limit here is ' + maxMB + ' MB');
  else if (total > 25 * MB) notes.push('Package is ' + human(total) + '. Archives are not compressed, aim for less than 25 MB');

  const cover = join(dir, options.cover ?? (variant ? 'art/cover-' + variant + '.jpg' : 'art/cover.jpg'));
  if (existsSync(cover)) {
    const info = await sharp(cover).metadata();
    if (info.format !== 'jpeg') problems.push('cover must be a JPEG');
    if (statSync(cover).size > 6 * MB) problems.push('cover is over 6 MB');
    if (Math.abs(info.width / info.height - 16 / 9) > 0.02) notes.push('cover is ' + info.width + 'x' + info.height + ', expected 16:9');
    copyFileSync(cover, join(dist, 'cover.jpg'));
  } else notes.push('No cover yet (' + relative(dir, cover) + ', 1600x900 JPEG of real gameplay)');
  writeFileSync(join(dist, 'meta.json'), JSON.stringify({ format, total, files: sizes }));

  if (!quiet) {
    console.log(manifest.game + ' ' + format + ': ' + output.length + ' files, ' + human(total) + ', largest ' + sizes.slice(0, 4).map(([n, s]) => n + ' ' + human(s)).join(', '));
    for (const n of notes) console.log('  note: ' + n);
  }
  if (problems.length) throw Error('Build problems:\n  - ' + problems.join('\n  - '));
  return { dist, format, total, files: sizes, notes, metafile: result.metafile };
}
