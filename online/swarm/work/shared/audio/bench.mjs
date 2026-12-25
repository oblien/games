import { readdirSync, readFileSync } from 'node:fs';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { bundle } from './render.mjs';
const code = await bundle();
function tree(root) { const kids = {}; for (const p of readdirSync('/proc')) if (/^\d+$/.test(p)) try { const s = readFileSync(`/proc/${p}/stat`, 'utf8'); const pp = s.slice(s.lastIndexOf(')') + 2).split(' ')[1]; (kids[pp] ??= []).push(p); } catch {} const out = []; const walk = (p) => { for (const k of kids[p] || []) { out.push(k); walk(k); } }; walk(String(root)); return out; }
function cpu() { const m = {}; for (const p of tree(process.pid)) { let list = []; try { if (readFileSync(`/proc/${p}/cmdline`, 'utf8').includes('--type=renderer')) { const s = readFileSync(`/proc/${p}/stat`, 'utf8'); const f = s.slice(s.lastIndexOf(')') + 2).split(' '); m.TOTAL = (m.TOTAL || 0) + (+f[11] + +f[12]) / 100; } } catch {} try { if (!readFileSync(`/proc/${p}/cmdline`, 'utf8').includes('--type=renderer')) continue; list = readdirSync(`/proc/${p}/task`); } catch {} for (const t of list) try { const s = readFileSync(`/proc/${p}/task/${t}/stat`, 'utf8'); const name = s.slice(s.indexOf('(') + 1, s.lastIndexOf(')')); const f = s.slice(s.lastIndexOf(')') + 2).split(' '); m[name] = (m[name] || 0) + (+f[11] + +f[12]) / 100; } catch {} } return m; }
await withBrowser(async (browser) => {
  const page = await browser.newPage();
  page.on('console', (m) => console.log(m.text()));
  await page.setContent('<!doctype html><title>t</title>');
  await page.addScriptTag({ content: code });
  const jobs = process.argv.slice(2);
  for (const job of jobs) {
    const [song, heat, variant = 'full'] = job.split(':');
    // prepare first, then measure only the rendering
    const a = cpu();
    await page.evaluate(async ({ song, heat, variant }) => {
      const strip = { full: (t) => t, noverb: (t) => ({ ...t, verb: 0 }), noecho: (t) => ({ ...t, echo: 0 }), dry: (t) => ({ ...t, verb: 0, echo: 0 }), nobeat: (t) => t, notone: (t) => t };
      let s = window.kit.songs[song];
      s = { ...s, tracks: s.tracks.map(strip[variant] || ((t) => t)) };
      if (variant === 'nobeat') s.tracks = s.tracks.filter((t) => !t.beat);
      if (variant === 'onlybeat') s.tracks = s.tracks.filter((t) => t.beat);
      const inst = window.kit.instruments; const saved = {};
      if (variant === 'notone') for (const k in inst) { saved[k] = inst[k].tone; delete inst[k].tone; }
      if (variant === 'novib') for (const k in inst) { saved[k] = inst[k].vib; delete inst[k].vib; }
      await window.kit.renderOffline((audio) => { audio.music.define('x', s); audio.music.play('x', { intensity: heat, seed: 7, fade: 0.02 }); }, { seconds: 10, options: { space: 'none', quality: variant === 'lite' ? 'low' : 'high' } });
      for (const k in saved) if (saved[k]) inst[k][variant === 'novib' ? 'vib' : 'tone'] = saved[k];
    }, { song, heat: +heat, variant });
    const b = cpu();
    const rows = Object.keys(b).map((k) => [k, b[k] - (a[k] || 0)]).filter((r) => r[1] > 0.05).sort((x, y) => y[1] - x[1]);
    const audio = rows.find((r) => r[0] === 'TOTAL')[1] - rows.filter((r) => /ThreadPool|chrome-headless|CrRenderer|DedicatedW|Compositor/.test(r[0])).reduce((x, r) => x + r[1], 0); console.log(job.padEnd(24), rows.map(([k, v]) => `${k} ${v.toFixed(2)}s`).join(', '), ' => audio', ((audio / 10) * 100).toFixed(1) + '% of a core');
  }
}, { seconds: 58 });
