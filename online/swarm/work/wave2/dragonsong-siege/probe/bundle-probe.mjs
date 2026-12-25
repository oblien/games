// Feasibility probe: can the captured ES modules be bundled into one iife with the entry body wrapped in an async start()?
// Reads the library as data, writes nothing outside this folder, runs none of the game's code.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire('/home/games/package.json');
const { build } = require('esbuild');
const assets = process.argv[2], mode = process.argv[3] ?? 'arena';
const ENTRY = 'index-C08LgS1x.js';
const stub = mode === 'arena' ? /(daimac|huyenco|daohoa|daohoaPlain|huyencoPlain|bench|hordeChiefs|steppeChiefs|world-Bs7TzUNt|world-BSvaqmNH|index-CGs-_U_m)-?[\w-]*\.js$/ : /bench-[\w-]*\.js$/;
const count = { url: 0, stubbed: [] };
const out = await build({
  stdin: { contents: `import { start } from ${JSON.stringify(path.join(assets, ENTRY))};\nexport function mount(root, game) { start({ root, game }); return {}; }`, resolveDir: '/home/games', loader: 'js' },
  bundle: true, write: false, format: 'iife', globalName: 'OnvoGame', platform: 'browser', target: 'es2022', minify: true, legalComments: 'none', charset: 'utf8', metafile: true, logLevel: 'silent', outdir: 'out',
  define: process.argv[4] === 'define' ? { location: '__dsLocation', 'window.location': '__dsLocation', 'globalThis.location': '__dsLocation', history: '__dsHistory', 'window.history': '__dsHistory', 'globalThis.__QALN_MAP': '"hoason"' } : {},
  plugins: [{ name: 'captured', setup(b) {
    b.onResolve({ filter: /.*/ }, (a) => (a.kind === 'dynamic-import' || a.kind === 'import-statement') && stub.test(a.path) ? (count.stubbed.push(a.path), { path: a.path, namespace: 'stub' }) : undefined);
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const buildWorld = null; export default null;', loader: 'js' }));
    b.onLoad({ filter: /assets\/[^/]+\.js$/ }, (a) => {
      let s = fs.readFileSync(a.path, 'utf8');
      s = s.replace(/new URL\(\s*(["'`])([^"'`]+)\1\s*,\s*import\.meta\.url\s*\)/g, (_, q, f) => (count.url++, `new URL("./assets/${f}", document.baseURI)`));
      if (path.basename(a.path).startsWith('lakeMetal')) s = s.replace(/await\s+b\(\)\s*\.then\(C\)\s*\.catch\(\(\)\s*=>\s*null\)/, 'null');
      if (path.basename(a.path) === ENTRY) {
        const re = /import\s*(?:[\w*${},\s]+?from\s*)?["']\.\/[^"']+["'];?/y;
        let i = s.search(/import\s*[{*"'\w]/); const first = i;
        for (;;) { re.lastIndex = i; if (!re.exec(s)) break; i = re.lastIndex; while (/[\s;]/.test(s[i])) i++; }
        s = s.slice(first, i) + s.slice(0, first) + '\nexport async function start(__env){\n' + s.slice(i) + '\n}\n';
      }
      return { contents: s, loader: 'js' };
    });
  } }],
}).catch((e) => e);
if (out.errors?.length) { console.log('ERRORS', out.errors.length); for (const e of out.errors.slice(0, 12)) console.log('-', e.text, path.basename(e.location?.file ?? ''), e.location?.line, (e.location?.lineText ?? '').slice(Math.max(0, (e.location?.column ?? 0) - 40), (e.location?.column ?? 0) + 60)); }
if (out.outputFiles) {
  const code = out.outputFiles[0].text;
  console.log(mode, 'bundle MB', (Buffer.byteLength(code) / 1e6).toFixed(2), 'inputs', Object.keys(out.metafile.inputs).length, 'asset urls', count.url, 'stubbed', new Set(count.stubbed).size);
  console.log('forbidden words left:', [...new Set(code.match(/\b(?:WebSocket|RTCPeerConnection|MediaRecorder|createPlatform)\b|\/v3\/play\/|wss?:\/\//gi) ?? [])].join(' '));
  console.log('location left:', (code.match(/\blocation\b/g) ?? []).length, [...new Set(code.match(/.{0,30}\blocation\b.{0,18}/g) ?? [])].slice(0, 12).join(' ## '), '| shim uses:', (code.match(/__dsLocation/g) ?? []).length, 'history shim:', (code.match(/__dsHistory/g) ?? []).length);
  console.log('warnings', out.warnings.length, out.warnings.slice(0, 5).map((w) => w.text).join(' | '));
  const per = Object.entries(Object.values(out.metafile.outputs)[0].inputs).map(([f, v]) => [path.basename(f), v.bytesInOutput]).sort((a, b) => b[1] - a[1]);
  for (const [f, n] of per.slice(0, 30)) console.log('  ', (n / 1e6).toFixed(3), f);
  fs.writeFileSync(path.join(import.meta.dirname, 'bundle-' + mode + '.js'), code);
}
