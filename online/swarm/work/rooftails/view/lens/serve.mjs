// One idle Chromium for all pictures of the view package. It asks for a machine-wide slot only while it works, and ends by itself.
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { drawGate, flags } from '/home/games/online/testkit/browser.mjs';
import { acquire } from '/home/games/online/testkit/slots.mjs';
const need = createRequire('/home/games/online/games/rooftails/build.mjs'), { build } = need('/home/games/node_modules/esbuild'), sharp = need('/home/games/node_modules/sharp'), { chromium } = need('/home/games/node_modules/playwright');
const L = import.meta.dirname + '/', BOX = L + 'box/', OUT = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/rooftails/', S = '/home/games/online/games/rooftails/src/';
rmSync(BOX, { recursive: true, force: true });
mkdirSync(BOX, { recursive: true });
let browser, page, errors = [], logs = [], idle = Date.now();
const entry = (worlds) => `import { createFeed } from ${JSON.stringify(S + 'dev/feed.js')};
import { createView } from ${JSON.stringify(S + 'view/index.js')};
${worlds.map((w) => `import ${w} from ${JSON.stringify(S + 'worlds/' + w + '/index.js')};`).join('\n')}
const raw = { ${worlds.join(', ')} }, idle = { move: { x: 0, y: 0, mag: 0 }, look: { dx: 0, dy: 0 }, taunt: -1, say: -1 }, worlds = {};
async function kitOf(w) {
  const t = await (await fetch('kit-' + w + '.json')).json(), b = await (await fetch('kit-' + w + '.bin')).arrayBuffer();
  const mesh = (r) => { let o = r.at; const take = (T, n) => { const a = new T(b, o, n); o += Math.ceil((n * T.BYTES_PER_ELEMENT) / 4) * 4; return a; }, pos = take(Float32Array, r.n * 3), index = take(Uint32Array, r.i), nb = take(Int8Array, r.n * 3), color = take(Uint8Array, r.n * 3), finish = take(Uint8Array, r.n), normal = Float32Array.from(nb, (v) => v / 127); return { pos, normal, color, finish, index, triangles: r.t, min: r.min, max: r.max }; };
  return { prop: (k, c, d) => mesh(t.props[k + c + d]), fixture: (...a) => mesh(t.fixtures[a.join()]), scene: () => t.scene.map((c) => ({ ...c, mesh: mesh(c.mesh) })), moving: () => t.moving.map((c) => ({ ...c, mesh: mesh(c.mesh) })), shutter: (layout, s) => mesh(t.shutters[layout.shutters.indexOf(s)]) };
}
window.boot = async (o) => {
  for (const w in raw) worlds[w] = { ...raw[w], kit: await kitOf(w) };
  const feed = createFeed({ worlds, world: o.world, role: o.role ?? 'patrol', phase: o.phase ?? 'hunt', seed: 1, script: false }), d = window.D = { feed, cam: null, patch: null, last: null, controls: { ...idle } };
  const view = d.view = createView(document.getElementById('root'), { worlds, playable: Object.keys(raw), defaultWorld: o.world, onProgress() {}, onReady() { d.ready = true; } });
  view.hold = true;
  view.budget = 1e9;
  view.gfx.warmup = async () => {};
  view.start((dt) => { const f = d.last = feed.update(dt, d.controls, { portrait: view.portrait }); if (d.cam) Object.assign(f.camera, d.cam); d.patch?.(f); return f; });
  const gl = view.gfx.renderer.getContext(), e = gl.getExtension('WEBGL_multi_draw');
  if (e) { const f = e.multiDrawElementsWEBGL.bind(e); e.multiDrawElementsWEBGL = (...a) => window.__qaDraw && f(...a); }
};
`;
async function load(o, lap) {
  const worlds = o.worlds ?? ['market'], [w, h] = o.size ?? [800, 450];
  writeFileSync(L + 'entry.js', entry(worlds));
  await build({ entryPoints: [L + 'entry.js'], bundle: true, outfile: L + 'page.js', format: 'iife', logLevel: 'error', alias: { three: '/home/games/node_modules/three' }, nodePaths: ['/home/games/node_modules'], target: 'es2022' });
  lap('built');
  browser ??= await chromium.launch({ args: flags });
  await page?.context().close().catch(() => {});
  const context = await browser.newContext({ viewport: { width: w, height: h }, ...(o.phone ? { hasTouch: true, isMobile: true } : {}) });
  page = await context.newPage();
  page.setDefaultTimeout(240000);
  [errors, logs] = [[], []];
  page.on('pageerror', (e) => errors.push(String(e.stack ?? e).slice(0, 900)));
  page.on('console', (m) => { if (!/ReadPixels|GPU stall/.test(m.text())) logs.push(m.type() + ': ' + m.text().slice(0, 1500)); });
  await context.route('http://lens.local/**', (r) => { const p = new URL(r.request().url()).pathname; if (p === '/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><style>html,body,#root{margin:0;height:100%;background:#000;overflow:hidden}</style><div id="root"></div><script src="page.js"></script>' }); const f = L + p.slice(1); return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }) : r.fulfill({ status: 404 }); });
  await page.addInitScript(drawGate, false);
  await page.goto('http://lens.local/');
  lap('page');
  await page.evaluate((q) => window.boot(q), { world: worlds[0], ...o.boot });
  if (o.quality !== undefined) await page.evaluate((q) => D.view.quality.set(q), o.quality);
  lap('view');
}
async function jobs(o, lap, say) {
  if (o.resize) await page.setViewportSize({ width: o.resize[0], height: o.resize[1] });
  for (const j of o.jobs) {
    if (j.quality !== undefined) await page.evaluate((q) => D.view.quality.set(q), j.quality);
    await page.evaluate((j) => { D.cam = null; D.patch = j.patch ? eval('(f)=>{' + j.patch + '}') : null; if (j.set) D.feed.set(j.set); if (j.cam) D.cam = { ...j.cam, yaw: (j.cam.yaw ?? 0) * Math.PI / 180, pitch: (j.cam.pitch ?? 0) * Math.PI / 180, fov: j.cam.fov ?? 50, zoom: 0, boom: 2 }; Object.assign(D.controls, { move: { x: 0, y: 0, mag: 0 }, run: false, mainHeld: false, main: false, jump: false }, j.controls); }, j);
    await page.evaluate(async () => { for (;;) { D.view.run(0.02, 50); if (D.view.props.round && D.view.props.round === D.feed.round) return; await new Promise((r) => setTimeout(r)); } });
    const pictures = [];
    let stat = null;
    for (const [n, wait] of (j.frames ?? [j.run ?? 0.2]).entries()) {
      const r = await page.evaluate(([j, n, wait]) => {
        const v = D.view, t = performance.now();
        if (j.look && !n) v.relook(j.look);
        if (!n) { v.run(j.before ?? 0.4, 20); if (j.do) eval(j.do); if (j.play !== undefined) for (const e of [j.play].flat()) D.feed.play(e); }
        if (wait) v.run(wait, 40);
        const text = j.eval ? JSON.stringify(eval(j.eval)) : '', s0 = performance.now();
        if (!j.out) return { text, sim: Math.round(s0 - t) };
        window.__qaDraw = true;
        v.run(0);
        const u = v.canvas.toDataURL('image/jpeg', 0.92);
        window.__qaDraw = false;
        const s = v.stats(), m = v.gfx.renderer.info.memory;
        return { text, u, s: { ms: Math.round(performance.now() - s0), sim: Math.round(s0 - t), calls: s.calls, tri: s.triangles, prog: s.programs, geo: m.geometries, tex: m.textures, cats: v.cats.solid.used, q: s.quality, px: v.canvas.width + 'x' + v.canvas.height } };
      }, [j, n, wait]);
      if (r.text) say((j.out ?? '') + ' ' + r.text);
      if (r.u) { let b = Buffer.from(r.u.split(',')[1], 'base64'); if (j.crop) b = await sharp(b).extract({ left: j.crop[0], top: j.crop[1], width: j.crop[2], height: j.crop[3] }).toBuffer(); pictures.push(b); stat = r.s; }
    }
    if (!j.out) continue;
    if (pictures.length === 1) writeFileSync(OUT + j.out + '.jpg', pictures[0]);
    else {
      const cols = j.cols ?? Math.ceil(Math.sqrt(pictures.length)), cw = j.cell?.[0] ?? 480, ch = j.cell?.[1] ?? 270, tiles = await Promise.all(pictures.map((p) => sharp(p).resize(cw, ch, { fit: 'cover' }).toBuffer()));
      await sharp({ create: { width: cols * cw, height: Math.ceil(pictures.length / cols) * ch, channels: 3, background: '#000' } }).composite(tiles.map((input, i) => ({ input, left: (i % cols) * cw, top: Math.floor(i / cols) * ch }))).jpeg({ quality: 90 }).toFile(OUT + j.out + '.jpg');
    }
    lap(j.out + ' ' + JSON.stringify(stat));
  }
}
console.log('ready');
for (;;) {
  const next = readdirSync(BOX).filter((f) => f.endsWith('.ask')).sort()[0];
  if (!next) {
    if (Date.now() - idle > 25 * 60000) break;
    await new Promise((r) => setTimeout(r, 300));
    continue;
  }
  const o = JSON.parse(readFileSync(BOX + next, 'utf8')), t0 = Date.now(), text = [], say = (s) => { text.push(s); writeFileSync(BOX + next.replace('.ask', '.log'), text.join('\n') + '\n'); }, lap = (s) => say(((Date.now() - t0) / 1000).toFixed(1) + 's ' + s);
  rmSync(BOX + next);
  if (o.quit) { say('bye'); writeFileSync(BOX + next.replace('.ask', '.done'), ''); break; }
  const release = await acquire('rooftails view');
  lap('slot');
  try {
    if (o.load || !page) await load(o.load ?? {}, lap);
    if (o.jobs) await jobs(o, lap, say);
    if (o.script) say(JSON.stringify(await page.evaluate(o.script)));
  } catch (e) { say('FAILED ' + String(e.stack ?? e).slice(0, 1500)); }
  release();
  if (errors.length) say('ERRORS\n' + [...new Set(errors.splice(0))].slice(0, 6).join('\n'));
  const bad = [...new Set(logs.splice(0))].filter((l) => /warn|error|shader|THREE|GL_/i.test(l));
  if (bad.length) say('LOGS\n' + bad.slice(0, 10).join('\n').slice(0, 5000));
  idle = Date.now();
  lap('done');
  writeFileSync(BOX + next.replace('.ask', '.done'), '');
}
await browser?.close();
process.exit(0);
