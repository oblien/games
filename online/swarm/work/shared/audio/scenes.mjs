import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { bundle, unpack, wav } from './render.mjs';
import { stats, spectrumStats } from './analyse.mjs';
import { synthKernel } from '/home/games/online/shared/audio-library.js';
const dsp = synthKernel(), code = await bundle(), only = process.argv.slice(2);
const scenes = {
  overload: `async (a) => { a.music.play('battle', { intensity: 1, fade: 0.01 }); const n = ['explosionBig','explosionSmall','cannon','slam','crit','goalHorn','swordHit','crowdCheer','kickHard','win']; for (let i = 0; i < 40; i++) a.play(n[i % n.length], { delay: 0.5 + i * 0.09, pan: Math.sin(i) }); }`,
  single: `async (a) => { a.play('explosionBig', { vary: false }); }`,
  pan: `async (a) => { a.listener({ x: 0, y: 0, z: 0, yaw: 0 }); await a.preload('hit'); a.define('ref', { freq: 500, decay: 0.3, level: -15, variants: 1 }); await a.settled(); a.play('ref', { pos: { x: 12 }, vary: false }); a.play('ref', { pos: { x: -12 }, vary: false, delay: 1 }); a.play('hit', { pos: { z: -60 }, vary: false, delay: 2 }); a.play('hit', { pos: { x: 1 }, vary: false, delay: 3 }); }`,
  duck: `async (a) => { a.music.play('turbo', { intensity: 0.6, fade: 0.01 }); a.duck(0.7, 1.2, 2); }`,
  muffle: `async (a) => { a.music.play('turbo', { intensity: 0.6, fade: 0.01 }); a.context.suspend(2).then(() => { a.muffle(1, 0.1); a.context.resume(); }); }`,
  cave: `async (a) => { a.space('cave'); await a.preload('hit'); await a.settled(); a.play('hit', { vary: false }); }`,
  none: `async (a) => { a.space('none'); await a.preload('hit'); a.play('hit', { vary: false }); }`,
  arena: `async (a) => { a.space('arena'); await a.preload('hit'); await a.settled(); a.play('hit', { vary: false }); }`,
};
await withBrowser(async (browser) => {
  const page = await browser.newPage();
  page.on('console', (m) => console.log('  [page]', m.type(), m.text()));
  page.on('pageerror', (e) => console.log('  [error]', e.message));
  await page.setContent('<!doctype html><title>t</title>');
  await page.addScriptTag({ content: code });
  for (const [name, scene] of Object.entries(scenes)) {
    if (only.length && !only.includes(name)) continue;
    const pcm = unpack(await page.evaluate(async (scene) => window.pack(await window.kit.renderOffline((0, eval)('(' + scene + ')'), { seconds: 5 })), scene));
    wav(`wav/scene-${name}.wav`, pcm);
    const [L, R] = pcm.channels, sr = pcm.sampleRate, s = stats(pcm);
    const win = (c, a, b) => { let p = 0; for (let i = Math.round(a * sr); i < Math.round(b * sr); i++) p += c[i] * c[i]; return 10 * Math.log10(p / ((b - a) * sr) + 1e-12); };
    const out = [`peak ${s.peak.toFixed(3)} nan ${s.nan} LUFS ${dsp.loudness(pcm.channels, sr, true).toFixed(1)} max ${dsp.loudness(pcm.channels, sr).toFixed(1)}`];
    if (name === 'pan') for (const t of [0, 1, 2, 3]) out.push(`t${t}: L ${win(L, t, t + 0.4).toFixed(1)} R ${win(R, t, t + 0.4).toFixed(1)}`);
    if (name === 'duck') out.push('before ' + win(L, 1, 2).toFixed(1) + ' during ' + win(L, 2.2, 3.1).toFixed(1) + ' after ' + win(L, 4.2, 5).toFixed(1));
    if (name === 'muffle') out.push('centroid ' + spectrumStats(L.slice(sr, 2 * sr), sr).centroid.toFixed(0) + ' -> ' + spectrumStats(L.slice(Math.round(2.3 * sr), 4 * sr), sr).centroid.toFixed(0));
    if (['cave', 'none', 'arena'].includes(name)) out.push('levels at 0/0.3/0.6/1.0/1.5 s: ' + [0, 0.3, 0.6, 1, 1.5].map((t) => win(L, t, t + 0.1).toFixed(0)).join(' '));
    console.log(name.padEnd(9), out.join(' | '));
  }
}, { seconds: 58 });
