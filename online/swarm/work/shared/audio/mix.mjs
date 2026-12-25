// node mix.mjs song[:heat,heat] ...  loudness of the whole mix at several intensities
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { bundle, unpack, wav } from './render.mjs';
import { stats } from './analyse.mjs';
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
const code = await bundle(), file = 'stems/mix.json', all = existsSync(file) ? JSON.parse(readFileSync(file)) : {};
await withBrowser(async (browser) => {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('  [error]', e.message));
  await page.setContent('<!doctype html><title>t</title>');
  await page.addScriptTag({ content: code });
  for (const job of process.argv.slice(2)) {
    const [name, list = '0.1,0.5,1'] = job.split(':'), heats = list.split(',').map(Number);
    const rs = await page.evaluate(async ({ name, heats }) => Promise.all(heats.map(async (heat) => { const b = await window.kit.renderOffline((audio) => audio.music.play(name, { intensity: heat, seed: 7, fade: 0.01 }), { seconds: 20, options: { space: 'none', volume: 1 } }); return { ...window.level(b), pcm: window.pack(b) }; })), { name, heats });
    const line = [];
    rs.forEach((r, i) => { const pcm = unpack(r.pcm), st = stats(pcm); wav(`wav/${name}-${heats[i]}.wav`, pcm); (all[name] ??= {})[heats[i]] = { mean: r.mean, max: r.max, peak: r.peak, bad: r.bad, centroid: Math.round(st.centroid), hi: +st.hi.toFixed(3), harsh: +st.harsh.toFixed(3) }; line.push(`${heats[i]}: ${r.mean} LUFS max ${r.max} peak ${r.peak} cent ${st.centroid.toFixed(0)} harsh ${st.harsh.toFixed(3)}${r.bad || st.nan ? ' BAD' : ''}`); });
    writeFileSync(file, JSON.stringify(all));
    console.log(name.padEnd(12), line.join(' | '));
  }
}, { seconds: 58 });
