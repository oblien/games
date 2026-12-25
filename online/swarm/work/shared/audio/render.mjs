// node render.mjs <what...>  what: song:heat[:solo] | mix | bus ; writes wav files and prints statistics
import { build } from 'esbuild';
import { writeFileSync, mkdirSync } from 'node:fs';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { stats } from './analyse.mjs';
import { synthKernel } from '/home/games/online/shared/audio-library.js';
const dsp = synthKernel();
const S = '/tmp/claude-0/s/473610495019/scratchpad/work/shared/audio';
mkdirSync(S + '/wav', { recursive: true });
export async function bundle() { const r = await build({ entryPoints: [S + '/page.js'], bundle: true, format: 'iife', write: false, nodePaths: ['/home/games/node_modules'], logLevel: 'error' }); return r.outputFiles[0].text; }
export function unpack(p) { return { sampleRate: p.sr, channels: p.ch.map((b) => { const u = Buffer.from(b, 'base64'); return new Float32Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)); }) }; }
export function wav(path, { sampleRate, channels }) { const n = channels[0].length, c = channels.length, b = Buffer.alloc(44 + n * c * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * c * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(c, 22); b.writeUInt32LE(sampleRate, 24); b.writeUInt32LE(sampleRate * c * 2, 28); b.writeUInt16LE(c * 2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * c * 2, 40); for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(channels[j][i] * 32767))), 44 + (i * c + j) * 2); writeFileSync(path, b); }
if (process.argv[1].endsWith('render.mjs')) {
  const code = await bundle();
  const jobs = process.argv.slice(2);
  await withBrowser(async (browser) => {
    const page = await browser.newPage();
    page.on('console', (m) => console.log('  [page]', m.type(), m.text()));
    page.on('pageerror', (e) => console.log('  [error]', e.message));
    await page.setContent('<!doctype html><title>t</title>');
    await page.addScriptTag({ content: code });
    for (const job of jobs) {
      const [song, heat = '0.5', seconds = '20', solo] = job.split(':');
      const r = await page.evaluate(async ({ song, heat, seconds, solo }) => {
        const t0 = performance.now();
        const { renderOffline, songs } = window.kit;
        let s = songs[song];
        if (solo !== undefined) s = { ...s, tracks: s.tracks.filter((t, i) => String(i) === solo || t.id === 'lead' && s.tracks.some((q, j) => String(j) === solo && q.copy)).map((t, i, all) => all.length > 1 && t.id === 'lead' && all.some((q) => q.copy) ? { ...t, vol: -200 } : t) };
        let ready = 0;
        const buffer = await renderOffline(async (audio) => { audio.music.define('x', { ...s }); audio.music.play('x', { intensity: heat, seed: 7, fade: 0.02 }); await audio.settled(); ready = performance.now() - t0; }, { seconds, options: { space: 'none', volume: 1 } });
        const t1 = performance.now();
        return { ready, total: t1 - t0, pcm: window.pack(buffer) };
      }, { song, heat: +heat, seconds: +seconds, solo });
      const pcm = unpack(r.pcm);
      const st = stats(pcm);
      wav(`${S}/wav/${song}-${heat}${solo !== undefined ? '-' + solo : ''}.wav`, pcm);
      console.log(job.padEnd(24), 'prepare', r.ready.toFixed(0) + 'ms', 'render', (r.total - r.ready).toFixed(0) + 'ms', 'peak', st.peak.toFixed(2), 'LUFS', dsp.loudness(pcm.channels, pcm.sampleRate, true).toFixed(1), 'max', dsp.loudness(pcm.channels, pcm.sampleRate).toFixed(1), 'cent', st.centroid.toFixed(0), 'hi', st.hi.toFixed(3), 'harsh', st.harsh.toFixed(3), st.nan ? 'NaN!' : '');
    }
  }, { seconds: 55 });
}
