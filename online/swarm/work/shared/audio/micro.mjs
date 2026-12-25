import { readdirSync, readFileSync } from 'node:fs';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
function tree(root) { const kids = {}; for (const p of readdirSync('/proc')) if (/^\d+$/.test(p)) try { const s = readFileSync(`/proc/${p}/stat`, 'utf8'); const pp = s.slice(s.lastIndexOf(')') + 2).split(' ')[1]; (kids[pp] ??= []).push(p); } catch {} const out = []; const walk = (p) => { for (const k of kids[p] || []) { out.push(k); walk(k); } }; walk(String(root)); return out; }
function cpu() { let t = 0; for (const p of tree(process.pid)) try { if (!readFileSync(`/proc/${p}/cmdline`, 'utf8').includes('--type=renderer')) continue; const s = readFileSync(`/proc/${p}/stat`, 'utf8'); const f = s.slice(s.lastIndexOf(')') + 2).split(' '); t += (+f[11] + +f[12]) / 100; } catch {} return t; }
const tests = {
  source: '', 'conv 0.4 s': 'conv:0.4', 'conv 1.0 s': 'conv:1', 'conv 1.7 s': 'conv:1.7', 'conv 2.8 s': 'conv:2.8', 'conv 1.7 mono': 'conv1:1.7', '20 mono src+gain': 'voices:20:1:0', '20 stereo src+gain': 'voices:20:2:0', '20 mono src+biquad+gain': 'voices:20:1:1', '20 stereo src+biquad+gain': 'voices:20:2:1', '20 mono + stereopan': 'voices:20:1:2', compressor: 'comp', 'fdn native': 'fdn',
};
await withBrowser(async (browser) => {
  const page = await browser.newPage();
  await page.setContent('<!doctype html><title>t</title>');
  for (const [name, spec] of Object.entries(tests)) {
    const a = cpu();
    await page.evaluate(async (spec) => {
      const sr = 48000, T = 20, c = new OfflineAudioContext(2, sr * T, sr);
      const noise = (n, ch) => { const b = c.createBuffer(ch, n, sr); for (let k = 0; k < ch; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = Math.random() - 0.5; } return b; };
      const src = c.createBufferSource(); src.buffer = noise(sr, 2); src.loop = true; src.start();
      const [kind, x, y, z] = spec.split(':');
      let last = src;
      if (kind === 'conv' || kind === 'conv1') { const v = c.createConvolver(); v.normalize = false; v.buffer = noise(Math.round(sr * x), kind === 'conv' ? 2 : 1); src.connect(v); last = v; }
      if (kind === 'comp') { const v = c.createDynamicsCompressor(); src.connect(v); last = v; }
      if (kind === 'voices') { const sum = c.createGain(); const buf = noise(sr, +y); for (let i = 0; i < +x; i++) { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = 0.9 + Math.random() * 0.2; const g = c.createGain(); g.gain.value = 0.05; if (z === '1') { const f = c.createBiquadFilter(); f.frequency.value = 2000; s.connect(f); f.connect(g); } else s.connect(g); if (z === '2') { const p = c.createStereoPanner(); p.pan.value = 0.3; g.connect(p); p.connect(sum); } else g.connect(sum); s.start(); } last = sum; }
      if (kind === 'fdn') { const sum = c.createGain(); for (let i = 0; i < 6; i++) { const d = c.createDelay(0.2); d.delayTime.value = 0.03 + i * 0.0071; const f = c.createBiquadFilter(); f.frequency.value = 3000; const g = c.createGain(); g.gain.value = 0.7; src.connect(d); d.connect(f); f.connect(g); g.connect(d); g.connect(sum); } last = sum; }
      last.connect(c.destination);
      await c.startRendering();
    }, spec);
    console.log(name.padEnd(28), (((cpu() - a) / 20) * 100).toFixed(1) + '% of a core');
  }
}, { seconds: 55 });
