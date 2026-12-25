// node lens.mjs jobs.json|'{...}'   quick pictures without the ONVO player: one plain page, nothing is drawn except the pictures asked for.
// { size:[960,540], quality:'high', phone:false, seconds:150, jobs:[{ set, play, before, run, cam:{x,y,z,yaw,pitch,fov}, frames:[0,0.1,..], out, eval, look, crop:[x,y,w,h], hold }] }
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { drawGate, withBrowser } from '/home/games/online/testkit/browser.mjs';
const need = createRequire('/home/games/online/games/rooftails/build.mjs'), { build } = need('/home/games/node_modules/esbuild'), sharp = need('/home/games/node_modules/sharp');
const W = '/tmp/claude-0/s/473610495019/scratchpad/work/rooftails/mk/', OUT = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/rooftails/', GAME = '/home/games/online/games/rooftails/';
const arg = process.argv[2], o = JSON.parse(existsSync(arg) ? readFileSync(arg, 'utf8') : arg), t0 = Date.now(), lap = (...n) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...n);
const worlds = [...new Set(o.jobs.map((j) => j.set?.world).filter(Boolean))];
if (!worlds.length) worlds.push('greybox');
const first = o.jobs[0].set ?? {}, SRC = (o.src ?? GAME) + 'src/';
writeFileSync(W + 'lens/entry.js', `import { createFeed } from ${JSON.stringify(SRC + 'dev/feed.js')};
import { createView } from ${JSON.stringify(SRC + 'view/index.js')};
${worlds.map((w) => `import ${w} from ${JSON.stringify(SRC + 'worlds/' + w + '/index.js')};`).join('\n')}
const worlds = { ${worlds.join(', ')} }, idle = { move: { x: 0, y: 0, mag: 0 }, look: { dx: 0, dy: 0 }, taunt: -1, say: -1 };
const feed = createFeed({ worlds, world: ${JSON.stringify(worlds[0])}, role: ${JSON.stringify(first.role ?? 'patrol')}, phase: ${JSON.stringify(first.phase ?? 'hunt')}, seed: ${first.seed ?? 1}, script: false });
const d = window.D = { feed, cam: null, patch: null, last: null, controls: { ...idle } };
const view = d.view = createView(document.getElementById('root'), { worlds, playable: ${JSON.stringify(worlds)}, defaultWorld: ${JSON.stringify(worlds[0])}, onProgress() {}, onReady() { d.ready = true; } });
view.hold = true;
view.gfx.warmup = async () => {};
view.start((dt) => { const f = d.last = feed.update(dt, d.controls, { portrait: view.portrait }); if (d.cam) Object.assign(f.camera, d.cam); d.patch?.(f); return f; });
`);
await build({ entryPoints: [W + 'lens/entry.js'], bundle: true, outfile: W + 'lens/page.js', format: 'iife', logLevel: 'error', alias: { three: '/home/games/node_modules/three' }, nodePaths: ['/home/games/node_modules'], target: 'es2022' });
lap('built');
await withBrowser(async (browser) => {
  lap('browser');
  const [w, h] = o.size ?? [960, 540], page = await browser.newPage({ viewport: { width: w, height: h }, ...(o.phone ? { hasTouch: true, isMobile: true } : {}) }), errors = [], logs = [];
  page.on('pageerror', (e) => errors.push(String(e.stack ?? e).slice(0, 900)));
  page.on('console', (m) => { if (!/ReadPixels|GPU stall/.test(m.text())) logs.push(m.type() + ': ' + m.text().slice(0, 900)); });
  await page.addInitScript(drawGate, false);
  await page.setContent('<!doctype html><style>html,body,#root{margin:0;height:100%;background:#000;overflow:hidden}</style><div id="root"></div>');
  await page.addScriptTag({ path: W + 'lens/page.js' });
  await page.evaluate(() => { const v = D.view, gl = v.gfx.renderer.getContext(), e = gl.getExtension('WEBGL_multi_draw'); if (e) { const f = e.multiDrawElementsWEBGL.bind(e); e.multiDrawElementsWEBGL = (...a) => window.__qaDraw && f(...a); } });
  if (o.quality !== undefined) await page.evaluate((q) => D.view.quality.set(q), o.quality);
  let round = '';
  for (const j of o.jobs) {
    if (j.quality !== undefined) await page.evaluate((q) => D.view.quality.set(q), j.quality);
    await page.evaluate((j) => { D.cam = null; D.patch = j.patch ? eval('(f)=>{' + j.patch + '}') : null; if (j.set) D.feed.set(j.set); if (j.cam) D.cam = { ...j.cam, yaw: (j.cam.yaw ?? 0) * Math.PI / 180, pitch: (j.cam.pitch ?? 0) * Math.PI / 180, fov: j.cam.fov ?? 50, zoom: 0, boom: 2 }; Object.assign(D.controls, { move: { x: 0, y: 0, mag: 0 }, run: false, mainHeld: false, main: false, jump: false }, j.controls); }, j);
    const key = await page.evaluate(async () => { for (;;) { D.view.run(0.02, 50); if (D.view.props.round && D.view.props.round === D.feed.round) return D.view.props.round.key; await new Promise((r) => setTimeout(r)); } });
    if (key !== round) { round = key; lap('round ' + key); }
    const pictures = [], stats = [];
    for (const [n, wait] of (j.frames ?? [j.run ?? 0.3]).entries()) {
      const r = await page.evaluate(([j, n, wait]) => {
        const v = D.view, t = performance.now();
        if (j.look && !n) v.relook(j.look);
        if (!n) { v.run(j.before ?? 0.5); if (j.do) eval(j.do); if (j.play !== undefined) for (const e of [j.play].flat()) D.feed.play(e); }
        if (wait) v.run(wait, 60);
        const text = j.eval ? JSON.stringify(eval(j.eval)) : '', s0 = performance.now();
        if (!j.out) return { text };
        window.__qaDraw = true;
        v.run(0);
        const u = v.canvas.toDataURL('image/jpeg', 0.92);
        window.__qaDraw = false;
        const s = v.stats(), m = v.gfx.renderer.info.memory;
        return { text, u, s: { ms: Math.round(performance.now() - s0), sim: Math.round(s0 - t), calls: s.calls, tri: s.triangles, prog: s.programs, geo: m.geometries, tex: m.textures, cats: v.cats.solid.used, q: s.quality, px: v.canvas.width + 'x' + v.canvas.height } };
      }, [j, n, wait]);
      if (r.text) console.log((j.out ?? '') + ' ' + r.text);
      if (r.u) { let b = Buffer.from(r.u.split(',')[1], 'base64'); if (j.crop) b = await sharp(b).extract({ left: j.crop[0], top: j.crop[1], width: j.crop[2], height: j.crop[3] }).toBuffer(); pictures.push(b); stats.push(r.s); }
    }
    if (j.out) {
      if (pictures.length === 1) writeFileSync(OUT + j.out + '.jpg', pictures[0]);
      else {
        const cols = j.cols ?? Math.ceil(Math.sqrt(pictures.length)), cw = j.cell?.[0] ?? 480, ch = j.cell?.[1] ?? 270, rows = Math.ceil(pictures.length / cols), tiles = await Promise.all(pictures.map((p) => sharp(p).resize(cw, ch, { fit: 'cover' }).toBuffer()));
        await sharp({ create: { width: cols * cw, height: rows * ch, channels: 3, background: '#000' } }).composite(tiles.map((input, i) => ({ input, left: (i % cols) * cw, top: Math.floor(i / cols) * ch }))).jpeg({ quality: 90 }).toFile(OUT + j.out + '.jpg');
      }
      lap(j.out, JSON.stringify(stats.at(-1)));
    }
  }
  if (errors.length) console.log('ERRORS\n' + [...new Set(errors)].slice(0, 6).join('\n'));
  const bad = [...new Set(logs)].filter((l) => /warn|error|shader|THREE|GL_/i.test(l));
  if (bad.length) console.log('LOGS\n' + bad.slice(0, 10).join('\n').slice(0, 4000));
}, { seconds: o.seconds ?? 150, label: 'rooftails market' });
lap('closed');
