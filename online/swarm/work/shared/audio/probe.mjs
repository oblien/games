import { readFileSync, writeFileSync } from 'node:fs';
import { createAudio } from '/home/games/online/shared/audio.js';
const src = readFileSync('/home/games/online/shared/test/audio.test.mjs', 'utf8'), from = src.indexOf('class Param'), to = src.indexOf('const beep =');
// the same stand-in as the tests, but strict like a real AudioParam
const code = src.slice(from, to).replace("this.value = value;\n    this.calls = [];", "this._v = value;\n    this.calls = [];").replace('class Param {', "const ok = (v) => { if (!Number.isFinite(v)) throw new TypeError('The provided float value is non-finite.'); return v; };\nclass Param {\n  get value() { return this._v; }\n  set value(v) { this._v = ok(v); }").replace("this.calls.push(['target', v, t, c]);", "ok(t); ok(c); this.calls.push(['target', v, t, c]);");
writeFileSync('strict-ctx.mjs', code + '\nexport { FakeContext, FakeNode };\n');
const { FakeContext } = await import('./strict-ctx.mjs');
const beep = { freq: 440, decay: 0.05, level: -20, variants: 1, gap: 0, max: 99 };
const make = async (o = {}) => { const audio = createAudio({ context: new FakeContext(), space: 'none', ...o, sounds: { beep, ...o.sounds } }); await audio.settled(); return audio; };
const tries = {
  'volume NaN': (a) => a.play('beep', { volume: NaN }), 'rate NaN': (a) => a.play('beep', { rate: NaN }), 'detune undefined*2': (a) => a.play('beep', { detune: undefined * 2 }), 'pan NaN': (a) => a.play('beep', { pan: NaN }),
  'pos NaN': (a) => a.play('beep', { pos: { x: NaN, y: 0, z: 1 } }), 'pos infinite': (a) => a.play('beep', { pos: [Infinity, 0, 0] }), 'delay NaN': (a) => a.play('beep', { delay: NaN }), 'fadeIn NaN': (a) => a.play('beep', { fadeIn: NaN }),
  'set volume NaN': (a) => a.play('beep', { loop: true }).set({ volume: NaN }), 'set rate NaN': (a) => a.play('beep', { loop: true }).set({ rate: NaN }), 'set pos NaN': (a) => a.play('beep', { loop: true, pos: [1, 1, 1] }).set({ pos: [NaN, 0, 0] }), 'fade NaN': (a) => a.play('beep', { loop: true }).fade(NaN), 'stop NaN': (a) => a.play('beep', { loop: true }).stop(NaN),
  'follow NaN': async (a) => { const p = { x: 1, y: 0, z: 0 }; a.play('beep', { loop: true, follow: p }); p.x = NaN; await new Promise((r) => setTimeout(r, 40)); a.listener({ x: 0, y: 0, z: 0, yaw: 0 }); },
  'listener NaN': async (a) => { a.play('beep', { loop: true, pos: [1, 0, 0] }); await new Promise((r) => setTimeout(r, 40)); a.listener({ x: NaN, y: 0, z: 0, yaw: NaN }); },
  'intensity NaN': async (a) => { a.music.play('cozy'); a.music.intensity(NaN); }, 'tempo NaN': (a) => a.music.tempo(NaN), 'duck NaN': (a) => a.duck(NaN, NaN), 'muffle NaN': (a) => a.muffle(NaN), 'volume bus NaN': (a) => a.volume('music', NaN),
  'def vary false': async (a) => { a.define('v', { ...beep, vary: false }); await a.settled(); return a.play('v'); }, 'def vary 0': async (a) => { a.define('v', { ...beep, vary: 0 }); await a.settled(); return a.play('v'); }, 'def volume string': async (a) => { a.define('v', { ...beep, volume: '0.5' }); await a.settled(); return a.play('v'); },
  'names as variants': async (a) => { a.define('v', ['coin', 'hit']); await a.settled(); return a.play('v'); },
  'use + volume 0.5': async (a) => { a.define('v', { use: 'coin', volume: 0.5, vary: [0, 0] }); await a.settled(); a.play('v'); return 'gain ' + [...FakeContext.started.at(-1).to][0].gain.value; },
  'stop unknown name': (a) => { const h = a.play('beep', { loop: true }); a.stop('nope'); return h.playing ? 'others keep playing' : 'STOPPED EVERYTHING'; },
  'file loop offset': async (a) => { a.define('f', { data: new Uint8Array(4000), loop: true }); await a.settled(); a.play('f'); return 'starts at ' + FakeContext.started.at(-1).offset; },
  'one-shot looped offset': (a) => { a.play('beep', { loop: true }); return 'starts at ' + FakeContext.started.at(-1).offset; },
  'pos = mesh': async (a) => { const m = { isObject3D: true, position: { x: 30, y: 0, z: 0 }, matrixWorld: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 30, 0, 0, 1] } }; a.play('beep', { pos: m }); const g = [...[...[...FakeContext.started.at(-1).to][0].to][0].to].find((n) => n.kind === 'Gain'); return 'distance gain ' + g.gain.value.toFixed(3); },
  'null name': (a) => a.play(null), 'undefined name': (a) => a.play(undefined), 'play options null': (a) => a.play('beep', null), 'music play undefined': (a) => a.music.play(undefined), 'preload nothing': (a) => a.preload(undefined), 'preload null': (a) => a.preload(null),
};
const warn = console.warn; console.warn = (...x) => (last = x.join(' ')); let last = '';
for (const [name, run] of Object.entries(tries)) {
  FakeContext.started = []; last = '';
  const a = await make();
  try { const r = await run(a); console.log('ok   ', name.padEnd(24), typeof r === 'string' ? r : r?.playing === undefined ? '' : 'playing=' + r.playing, last && '| ' + last.slice(0, 90)); } catch (e) { console.log('CRASH', name.padEnd(24), e.message.slice(0, 100)); }
  a.dispose();
}
process.exit(0);
