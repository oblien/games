import { synthKernel } from '/home/games/online/shared/audio-library.js';
import { instrumentKernel, instruments, drums } from '/home/games/online/shared/music-engine.js';
import { sheet } from './sheet.mjs';
import { stats } from './analyse.mjs';
const dsp = synthKernel(), kit = instrumentKernel(dsp);
const [what = 'pitched', filter] = process.argv.slice(2);
const items = [];
let total = 0;
const names = Object.keys(what === 'drums' ? drums : instruments).filter((n) => !filter || filter.split(',').includes(n));
for (const name of names) {
  if (what === 'drums') { const t = performance.now(); const r = kit.render({ type: 'drum', recipe: drums[name].recipe }, 60, 44100, 1); const ms = performance.now() - t; total += ms; const s = stats(r); console.log(name.padEnd(12), s.dur.toFixed(2) + 's', 'pk', s.peak.toFixed(2), 'loud', s.loud.toFixed(1), 'cent', s.centroid.toFixed(0), 'harsh', s.harsh.toFixed(2), 'hi', s.hi.toFixed(2), ms.toFixed(0) + 'ms'); items.push({ label: name, pcm: r, seconds: Math.min(1, s.dur) }); continue; }
  const low = ['bass', 'upright', 'slap', 'sub', 'synthbass', 'tuba', 'chipbass', 'timpani'].includes(name), roots = low ? [28, 36, 44] : [52, 64, 76], parts = [];
  let line = '';
  for (const m of roots) { const t = performance.now(); const r = kit.render(instruments[name], m, 44100, 1); const ms = performance.now() - t; total += ms; const s = stats(r); line += `  ${m}: ${s.dur.toFixed(1)}s pk ${s.peak.toFixed(2)} cent ${s.centroid.toFixed(0)} harsh ${s.harsh.toFixed(2)} ${ms.toFixed(0)}ms${s.nan ? ' NaN' : ''}${r.loop && s.seam > s.step * 1.05 ? ' SEAM' : ''}`; const n = Math.round(r.sampleRate * 0.9), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = (r.channels[0][r.loop ? i % r.channels[0].length : i] || 0) * (i > n - 2000 ? (n - i) / 2000 : 1) * (r.loop && i < 1500 ? i / 1500 : 1); parts.push(x); }
  const sr = instruments[name].rate || 44100, all = new Float32Array(parts.length * parts[0].length); parts.forEach((p, i) => all.set(p, i * p.length));
  console.log(name.padEnd(11), line);
  items.push({ label: name, pcm: { channels: [all], sampleRate: sr } });
}
console.log('total', total.toFixed(0) + 'ms');
await sheet(`wav/${what}.png`, items, { cols: 8, w: 240, h: 180 });
