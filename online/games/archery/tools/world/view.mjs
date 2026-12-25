// Pictures of a place without the game around it: node tools/world/view.mjs <shots.mjs> [--out folder] [--phone] [--tier 0|1|2] [--check] [--seconds 80]
// shots.mjs exports default [{ name, map, at: [x, y, z], to: [x, y, z], fov?, cut?, state?, size?, time?, frames? }]. state: extra fields of the ViewState (stands, movers, zones, events ...).
// --check draws the solids of the map data as red wires on top. Prints draw calls, triangles and programs of every picture.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { withBrowser } from '../../../../testkit/browser.mjs';
import { library } from '../../../../shared/build.mjs';

const G = path.resolve(import.meta.dirname, '../..'), args = process.argv.slice(2), opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d), phone = args.includes('--phone');
const out = path.resolve(opt('out', '.')), shots = (await import(pathToFileURL(path.resolve(args[0])))).default, esbuild = createRequire(import.meta.url)('esbuild');
fs.mkdirSync(out, { recursive: true });

const files = {};
for (const name of fs.readdirSync(G + '/art/files')) Object.assign(files, (await import(G + '/art/files/' + name)).default(library));
const page = `
import * as THREE from 'three';
import { createAssets } from ${JSON.stringify(path.resolve(G, '../../shared/assets.js'))};
import { createView } from ${JSON.stringify(G + '/src/view/index.js')};
import { getMap } from ${JSON.stringify(G + '/src/data/maps.js')};
let view, wires;
const seconds = () => performance.now() / 1000;
window.open3d = async (tier) => { view = createView(document.getElementById('stage'), { assets: createAssets({ base: './assets/' }) }); if (tier !== null) view.handlers.graphics({ resolution: ['low', 'balanced', 'high'][tier] }); };
window.picture = async (s) => {
  const map = getMap(s.map), box = document.getElementById('stage');
  box.style.width = s.size[0] + 'px'; box.style.height = s.size[1] + 'px'; view.resize();
  const state = { map, cut: 0, host: 5000, time: 5000, n: 1, ready: true, mode: 'heist', status: {}, rules: { teams: true }, mods: {}, me: null, body: { x: s.at[0], y: 0, z: s.at[2] }, look: { yaw: 0, pitch: 0 }, archers: [], arrows: [], loose: [], movers: [], zones: [],
    stands: map.stands.map((p, team) => ({ team, x: p.x, z: p.z, open: false, hats: [] })), pickups: [...map.pies.map((p, i) => ({ id: i, k: 'pie', x: p.x, z: p.z, on: 1 })), ...map.crates.map((p, i) => ({ id: 10 + i, k: 'crate', x: p.x, z: p.z, on: 1 }))],
    board: [], events: [], lobby: null, ...s.state, free: s };
  const t0 = seconds();
  view.render(state, 0.016);
  for (let i = 0; i < 900 && view.place !== s.map; i++) await new Promise((r) => setTimeout(r, 40));
  const built = seconds() - t0;
  console.info('@ ' + s.map + ' ready');
  if (s.check) { wires?.removeFromParent(); wires = new THREE.Group(); const m = new THREE.LineBasicMaterial({ color: '#ff0040', depthTest: true });
    for (const w of map.solids) { const g = w.type === 'box' ? new THREE.BoxGeometry(w.x1 - w.x0, w.h, w.z1 - w.z0) : new THREE.CylinderGeometry(w.r, w.r, w.h, 20), l = new THREE.LineSegments(new THREE.EdgesGeometry(g), m); l.position.set(w.type === 'box' ? (w.x0 + w.x1) / 2 : w.x, w.h / 2, w.type === 'box' ? (w.z0 + w.z1) / 2 : w.z); wires.add(l); }
    view.scene.add(wires); }
  const steps = s.frames ?? 1, dt = (s.time ?? 0.5) / steps;
  let url = '';
  for (let i = 0; i < steps; i++) { state.host += dt * 1000; state.time = state.host; if (i) state.events = []; view.render(state, dt); if (i === steps - 1) url = view.canvas.toDataURL('image/jpeg', 0.9); else await new Promise((r) => setTimeout(r)); }
  return { url, stats: view.stats(), built: Math.round(built * 100) / 100, all: Math.round((seconds() - t0) * 10) / 10 };
};`;
const stub = {
  actors: `export const createActors = () => ({ ready: Promise.resolve(), update() {}, head: () => false, bow: () => false, dispose() {} });`,
  fx: `export const createEffects = () => ({ update() {}, burst(...a) { (window.bursts ??= []).push(a[0]); }, dispose() {} });`,
  camera: `export const createCamera = ({ camera }) => ({ eye: {}, shake() {}, punch() {}, update({ free: f }) { camera.position.set(...f.at); camera.fov = f.fov ?? 74; camera.lookAt(...f.to); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); } });`,
};
const made = await esbuild.build({
  stdin: { contents: page, resolveDir: G, loader: 'js' }, bundle: true, write: false, format: 'iife', target: 'es2022', logLevel: 'error',
  plugins: [{ name: 'stubs', setup(b) {
    b.onResolve({ filter: /^\.\/(actors\/index|fx\/index|camera)\.js$/ }, (a) => (a.importer.endsWith('/src/view/index.js') ? { path: a.path.match(/actors|fx|camera/)[0], namespace: 'stub' } : null));
    b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: stub[a.path] }));
  } }],
});
const code = made.outputFiles[0].text;
await withBrowser(async (browser) => {
  const context = await browser.newContext(phone ? { viewport: { width: 420, height: 920 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1.5 } : { viewport: { width: 1400, height: 800 } }), tab = await context.newPage();
  tab.on('pageerror', (e) => console.log('PAGE ERROR', String(e.stack).slice(0, 900)));
  const begin = Date.now(), note = (text) => console.log(((Date.now() - begin) / 1000).toFixed(1).padStart(5) + ' s ' + text);
  tab.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning' || m.text().startsWith('@')) && !/GPU stall|parallel_shader/.test(m.text())) note(m.type() + ': ' + m.text().slice(0, 1200)); });
  await tab.addInitScript(() => { window.__QA__ = true; });
  await tab.route('**/*', (r) => {
    const p = decodeURIComponent(new URL(r.request().url()).pathname).slice(1);
    if (!p) return r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:0;background:#cfe6f5"><div id="stage" style="position:relative"></div><script src="app.js"></script>' });
    if (p === 'app.js') return r.fulfill({ contentType: 'text/javascript', body: code });
    const f = files[p] ? (path.isAbsolute(files[p]) ? files[p] : G + '/' + files[p]) : G + '/art/export/' + p.replace(/^assets\//, '');
    return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' });
  });
  await tab.goto('http://archery.test/');
  await tab.evaluate((t) => window.open3d(t), opt('tier', null));
  for (const s of shots) {
    const got = await tab.evaluate((v) => window.picture(v), { size: phone ? [420, 920] : [960, 540], check: args.includes('--check'), ...s });
    fs.writeFileSync(path.join(out, s.name + '.jpg'), Buffer.from(got.url.split(',')[1], 'base64'));
    note(s.name.padEnd(18) + ' ' + JSON.stringify(got.stats) + ' map ready after ' + got.built + ' s, picture ' + got.all + ' s');
  }
}, { seconds: Number(opt('seconds', 85)), label: 'archery view' });
