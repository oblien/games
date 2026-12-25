import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { bundle } from './render.mjs';
const code = await bundle();
await withBrowser(async (browser) => {
  const page = await browser.newPage();
  page.on('console', (m) => console.log('  [page]', m.type(), m.text()));
  await page.setContent('<!doctype html><title>t</title>');
  await page.addScriptTag({ content: code });
  console.log(await page.evaluate(async () => {
    const out = [];
    for (const amp of [0.02, 0.1, 0.25, 0.5, 0.8, 1.5]) {
      const x = new Float32Array(88200); for (let i = 0; i < x.length; i++) x[i] = amp * Math.sin(i * 2 * Math.PI * 440 / 44100);
      const b = new AudioBuffer({ length: x.length, sampleRate: 44100, numberOfChannels: 1 }); b.copyToChannel(x, 0);
      const r = await window.kit.renderOffline((audio) => { audio.define('t', { data: b, vary: [0, 0], bus: 'ui' }); audio.play('t'); }, { seconds: 2, options: { space: 'none', volume: 1 } });
      const c = r.getChannelData(0); let p = 0, first = 0; for (let i = 44100; i < 80000; i++) p = Math.max(p, Math.abs(c[i])); for (let i = 0; i < 4000; i++) first = Math.max(first, Math.abs(c[i]));
      out.push(`${amp} -> steady ${p.toFixed(4)} (${(20 * Math.log10(p / amp)).toFixed(2)} dB), attack peak ${first.toFixed(3)}`);
    }
    return out.join('\n');
  }));
}, { seconds: 40 });
