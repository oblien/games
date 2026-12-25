// node balance.mjs measure song...   -> stems/<song>.json
// node balance.mjs apply             -> rewrites vol: values in music-engine.js from the measurements
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { bundle } from './render.mjs';
const [mode, ...names] = process.argv.slice(2);
const FILE = '/home/games/online/shared/music-engine.js';
if (mode === 'measure') {
  const code = await bundle();
  await withBrowser(async (browser) => {
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.log('  [error]', e.message));
    await page.setContent('<!doctype html><title>t</title>');
    await page.addScriptTag({ content: code });
    for (const name of names) {
      const rows = await page.evaluate(async (name) => {
        const song = window.kit.songs[name], out = [];
        const run = async (s, heat, seconds) => window.level(await window.kit.renderOffline((audio) => { audio.music.define('x', s); audio.music.play('x', { intensity: heat, seed: 7, fade: 0.01 }); }, { seconds, options: { space: 'none', volume: 1 } }));
        const queue = song.tracks.map((t, i) => [t, i]);
        const lane = async () => { while (queue.length) { const [t, i] = queue.shift(); out[i] = { id: t.id || t.inst || 'drums', inst: t.inst, copy: t.copy, kind: t.beat ? 'beat' : t.bass ? 'bass' : t.comp ? 'comp' : 'notes', vol: t.vol ?? 0, ...(await run(window.solo(song, i), 1, 16)) }; } };
        await Promise.all([lane(), lane(), lane()]);
        return out;
      }, name);
      writeFileSync(`stems/${name}.json`, JSON.stringify(rows));
      console.log(name, rows.map((r) => `${r.id} ${r.vol}/${r.mean}/${r.max}${r.bad ? ' BAD' : ''}`).join(', '));
    }
  }, { seconds: 58 });
}
export const effective = (r) => Math.max(r.mean, r.max - 9);
const DRUMS = { battle: -22.5, turbo: -23.5, street: -24, village: -24.5, pixel: -24.5, reef: -27, haunted: -28, lounge: -27.5, cozy: -28.5 };
export function target(r, seen, name) {
  if (r.kind === 'beat') return DRUMS[name] ?? -25;
  if (r.id === 'lead') return -24;
  if (r.kind === 'bass') return seen.bass++ ? -31.5 : -26.5;
  if (r.copy) return -33;
  if (['pad', 'glass'].includes(r.inst)) return -34;
  if (['choir', 'strings', 'drone'].includes(r.inst)) return -32.5;
  if (['kalimba', 'harp', 'celesta', 'koto', 'chipthin', 'timpani'].includes(r.inst)) return -33;
  if (['brass', 'horns', 'stab'].includes(r.inst)) return -31.5;
  if (['clav', 'squeezebox'].includes(r.inst)) return -33.5;
  return seen.comp++ ? -31.5 : -29.5;
}
if (mode === 'apply' || mode === 'plan') {
  let src = readFileSync(FILE, 'utf8');
  const start = src.indexOf('export const songs = {');
  let head = src.slice(0, start), body = src.slice(start);
  for (const name of (names.length ? names : [...body.matchAll(/^  (\w+): \{$/gm)].map((m) => m[1]))) {
    if (!existsSync(`stems/${name}.json`)) { console.log(name, 'not measured'); continue; }
    const rows = JSON.parse(readFileSync(`stems/${name}.json`)), seen = { bass: 0, comp: 0 };
    const a = body.indexOf(`\n  ${name}: {\n`) + 1, b = body.indexOf('\n  },\n', a);
    let part = body.slice(a, b), at = part.indexOf('tracks: ['), log = [];
    rows.forEach((r) => {
      const next = Math.round((r.vol + target(r, seen, name) - effective(r)) * 2) / 2;
      const m = /vol: (-?[\d.]+)/g; m.lastIndex = at;
      const hit = m.exec(part);
      if (!hit || +hit[1] !== r.vol) throw Error(`${name} ${r.id}: found ${hit?.[0]} but measured with ${r.vol}`);
      part = part.slice(0, hit.index) + 'vol: ' + next + part.slice(hit.index + hit[0].length);
      at = hit.index + 5;
      log.push(`${r.id} ${r.vol} > ${next}`);
    });
    body = body.slice(0, a) + part + body.slice(b);
    console.log(name.padEnd(12), log.join(', '));
  }
  if (mode === 'apply') writeFileSync(FILE, head + body);
}
