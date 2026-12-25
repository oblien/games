let ops = {}, on = false; const surfaces = [];
const ctx = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : (...a) => { if (on) ops[k] = (ops[k] ?? 0) + 1; if (/Gradient/.test(k)) return { addColorStop() {} }; if (k === 'measureText') return { width: 60 }; }, set: (o, k, v) => ((o[k] = v), true) });
const canvas = () => { const c = { width: 300, height: 150, getContext: () => (c._ ??= ctx()), toDataURL: () => '' }; surfaces.push(c); return c; };
globalThis.document = { createElement: canvas, hidden: false }; globalThis.Path2D = class {}; globalThis.Image = class { decode() { return Promise.resolve(); } };
const m = await import('./scene.bundle.mjs'); const { layout } = m;
const main = canvas(); const stage = m.scene(main); await stage.ready;
const mem = () => surfaces.reduce((a, c) => a + c.width * c.height * 4, 0) / 1048576;
const sea = surfaces.reduce((a, c) => (c.width * c.height > a.width * a.height ? c : a)); console.log('baked map canvas', sea.width + 'x' + sea.height, (sea.width * sea.height * 4 / 1048576).toFixed(1) + ' MiB', '| offscreen surfaces after boot', surfaces.length, mem().toFixed(1) + ' MiB');
const ids = Array.from({ length: 8 }, (_, i) => 'seat000' + i); const sim = m.conductor({ random: () => 0, stamp: () => 't' });
sim.update({ host: ids[0], players: ids, reserved: ids }); sim.command(ids[0], ['t', 'begin']); sim.tick(3);
ids.forEach((id, i) => sim.command(id, ['t', 'walk', 0.3, 0.4, i + 1])); sim.tick(0.05);
for (let i = 0; i < 8; i++) for (let p = -1; p < 10; p++) for (const b of [false, true]) m.sprite(i, p, b);
for (const [label, w, h, dpr] of [['desktop 1920x1080', 1920, 1080, 1], ['desktop 984x622', 984, 622, 1], ['phone 390x844@3', 390, 844, 3], ['phone 844x390@3', 844, 390, 3]]) {
  Object.assign(globalThis, { innerWidth: w, innerHeight: h, devicePixelRatio: dpr }); const s = sim.snapshot(ids[1]); s.intro = 0; stage.receive(s);
  let t = 100; stage.paint(s, t, 0.016, 64, 0); ops = {}; on = true; for (let i = 0; i < 60; i++) stage.paint(s, (t += 0.0167), 0.0167, 64, 0); on = false;
  const f = Object.fromEntries(Object.entries(ops).map(([k, v]) => [k, +(v / 60).toFixed(1)])); const u = Math.max(w / 246, h / 210, Math.min(w / 82, Math.max(3.9, h / 99)));
  console.log(label, '| framebuffer', main.width + 'x' + main.height, '| view', (w / u).toFixed(0) + 'x' + (h / u).toFixed(0), 'units | device px/unit', (u * main.width / w).toFixed(2), 'vs baked 5 | drawImage', f.drawImage, 'fill', f.fill, 'stroke', f.stroke, 'fillRect', f.fillRect ?? 0, 'total ops', Object.values(f).reduce((a, b) => a + b, 0).toFixed(0));
}
for (let i = 0; i < 8; i++) for (let p = -1; p < 10; p++) for (const b of [false, true]) m.sprite(i, p, b); console.log('all actor sprites cached:', mem().toFixed(1) + ' MiB total surfaces');
