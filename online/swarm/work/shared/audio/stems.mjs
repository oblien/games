import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { bundle } from './render.mjs';
const code = await bundle();
const names = process.argv.slice(2);
await withBrowser(async (browser) => {
  const page = await browser.newPage();
  page.on('console', (m) => console.log('  [page]', m.type(), m.text()));
  page.on('pageerror', (e) => console.log('  [error]', e.message));
  await page.setContent('<!doctype html><title>t</title>');
  await page.addScriptTag({ content: code });
  for (const name of names) {
    const rows = await page.evaluate(async (name) => {
      const song = window.kit.songs[name], out = [];
      const run = async (s, heat, seconds) => window.level(await window.kit.renderOffline((audio) => { audio.music.define('x', s); audio.music.play('x', { intensity: heat, seed: 7, fade: 0.01 }); }, { seconds, options: { space: 'none', volume: 1 } }));
      await Promise.all(song.tracks.map(async (t, i) => { out[i] = [t.id || t.inst || 'drums', t.vol ?? 0, await run(window.solo(song, i), 1, 14)]; }));
      return out;
    }, name);
    console.log(name);
    for (const [id, vol, l] of rows) console.log('  ', String(id).padEnd(12), 'vol', String(vol).padStart(4), ' mean', String(l.mean).padStart(6), ' max', String(l.max).padStart(6), ' peak', l.peak, l.bad ? 'BAD' : '');
  }
}, { seconds: 58 });
