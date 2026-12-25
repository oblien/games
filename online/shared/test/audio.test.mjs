// node --test online/shared/test/audio.test.mjs     No browser. See docs/audio.md
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { createAudio, soundNames, spaces } from '../audio.js';
import { library, groups, aliases, renderRecipe, synthKernel } from '../audio-library.js';
import { instrumentKernel, instruments, drums, songs, parseChord, voiceChord, parsePattern, createComposer } from '../music-engine.js';

const sounds = Object.entries(library).flatMap(([group, set]) => Object.entries(set).map(([name, recipe]) => ({ name, group, recipe: { ...groups[group], ...recipe } })));
const plain = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const until = async (check, ms = 8000) => {
  for (const end = performance.now() + ms; performance.now() < end; await wait(5)) if (check()) return;
  assert.fail('timed out: ' + check);
};

// ---------------------------------------------------------------- a WebAudio stand-in that records what it is told

class Param {
  constructor(value = 0) {
    this.value = value;
    this.calls = [];
  }
  setValueAtTime(v, t) { this.value = v; this.calls.push(['set', v, t]); }
  linearRampToValueAtTime(v, t) { this.value = v; this.calls.push(['line', v, t]); }
  exponentialRampToValueAtTime(v, t) { this.value = v; this.calls.push(['curve', v, t]); }
  setTargetAtTime(v, t, c) { this.value = v; this.calls.push(['target', v, t, c]); }
  cancelScheduledValues() {}
}
class FakeNode {
  constructor(kind) {
    this.kind = kind;
    this.to = new Set();
    for (const p of ['gain', 'frequency', 'Q', 'pan', 'playbackRate', 'delayTime', 'threshold', 'knee', 'ratio', 'attack', 'release', 'detune']) this[p] = new Param(p === 'gain' || p === 'playbackRate' ? 1 : 0);
  }
  connect(node) { this.to.add(node); }
  disconnect() { this.to.clear(); }
  start(t, offset) { this.started = t; this.offset = offset; FakeContext.started.push(this); }
  stop(t) { this.stopped = t; }
}
class FakeContext {
  static started = [];
  constructor() {
    this.state = 'running';
    this.sampleRate = 48000;
    this.destination = new FakeNode('destination');
    this.t0 = performance.now();
  }
  get currentTime() { return (performance.now() - this.t0) / 1000; }
  createBuffer(channels, length, rate) {
    const data = Array.from({ length: channels }, () => new Float32Array(length));
    return { numberOfChannels: channels, length, sampleRate: rate, duration: length / rate, getChannelData: (i) => data[i], copyToChannel: (d, i) => data[i].set(d) };
  }
  decodeAudioData(bytes, done, fail) { // the old callback form, like Safari before 14.1
    if (!bytes.byteLength) return void setTimeout(() => fail(Error('empty')), 1);
    setTimeout(() => done(this.createBuffer(1, bytes.byteLength, 1000)), 1);
  }
  suspend() { this.state = 'suspended'; return Promise.resolve(); }
  resume() { this.state = 'running'; return Promise.resolve(); }
}
for (const kind of ['Gain', 'BufferSource', 'BiquadFilter', 'StereoPanner', 'Convolver', 'WaveShaper', 'DynamicsCompressor', 'Delay', 'Oscillator']) FakeContext.prototype['create' + kind] = () => new FakeNode(kind);

const beep = { freq: 440, decay: 0.02, level: -20, variants: 1 };
const open = [];
afterEach(() => { for (const audio of open.splice(0)) audio.dispose(); }); // a running song would keep Node alive
async function rig(options = {}) {
  const context = new FakeContext();
  FakeContext.started = [];
  const audio = createAudio({ context, space: 'none', sounds: { beep: { ...beep, gap: 0, max: 99 }, ...options.sounds }, ...Object.fromEntries(Object.entries(options).filter(([k]) => k !== 'sounds')) });
  open.push(audio);
  await audio.settled();
  return { audio, context, started: FakeContext.started };
}

// ---------------------------------------------------------------- Node

test('without WebAudio every call is a harmless no-op', async () => {
  const audio = createAudio({ sounds: { hit: './assets/hit.mp3', bad: 'thereIsNoSuchSound' }, music: { lobby: 'cozy' }, preload: ['ui'] });
  const h = audio.play('coin', { pos: { x: 1, y: 2, z: 3 } });
  assert.equal(h.playing, false);
  h.set({ volume: 0.5 }).fade(0, 1).stop();
  audio.listener({ x: 0, y: 0, z: 0, yaw: 1 });
  audio.music.play('lobby', { intensity: 0.3 });
  audio.music.intensity(1);
  audio.music.stop();
  audio.duck();
  audio.muffle(1);
  audio.space('cave');
  audio.volume('music', 0.4);
  assert.equal(audio.volume('music'), 0.4);
  assert.equal(audio.enabled(false), false);
  assert.equal(audio.enabled(true), true);
  assert.equal(await audio.unlock(), false);
  await audio.preload('ui', ['coin']);
  await audio.settled();
  assert.equal(audio.stats().state, 'closed');
  audio.dispose();
  audio.dispose();
  assert.equal(audio.play('coin').playing, false);
});

// ---------------------------------------------------------------- synthesis

test('the DSP code runs on its own, as text, also after minification', async () => {
  const { build } = await import('esbuild');
  const bundled = await build({
    stdin: { contents: "import { synthKernel } from './audio-library.js'; import { instrumentKernel } from './music-engine.js'; globalThis.code = [String(synthKernel), String(instrumentKernel)];", resolveDir: new URL('..', import.meta.url).pathname },
    bundle: true, minify: true, format: 'iife', write: false, target: 'es2022',
  });
  const box = vm.createContext({});
  vm.runInContext(bundled.outputFiles[0].text, box);
  for (const [a, b] of [[String(synthKernel), String(instrumentKernel)], box.code]) {
    const worker = vm.createContext({}); // nothing but the language itself, like a fresh worker
    vm.runInContext(`dsp=(${a})();band=(${b})(dsp)`, worker);
    const coin = vm.runInContext(`dsp.render(${JSON.stringify(library.collect.coin)}, 22050, 1)`, worker);
    assert.ok(coin.channels[0].length > 1000);
    const note = vm.runInContext(`band.render(${JSON.stringify(instruments.nylon)}, 60, 22050, 1)`, worker);
    assert.ok(note.channels[0].some((v) => Math.abs(v) > 0.05));
    const hall = vm.runInContext('dsp.impulse({ seconds: 0.3 }, 22050, 1)', worker);
    assert.equal(hall.channels.length, 2);
  }
});

test('the library covers the promised sounds and all names resolve', () => {
  assert.ok(sounds.length >= 150, sounds.length + ' sounds');
  assert.equal(new Set(sounds.map((s) => plain(s.name))).size, sounds.length, 'duplicate names');
  const known = new Set([...sounds.map((s) => plain(s.name)), ...Object.keys(aliases).map(plain)]);
  for (const target of Object.values(aliases)) assert.ok(sounds.some((s) => plain(s.name) === plain(target)), 'alias to missing ' + target);
  const promised = `tap confirm back error tick ready countdown go whistle goalHorn win lose draw coin pickup powerUp levelUp jump land stepGrass stepStone stepWood
    stepMetal stepWater dash whoosh swordSwing swordHit parry bowDraw arrowRelease arrowHit explosionSmall explosionBig laser pop splash engineLoop mowerLoop cloth
    castFire castIce castLightning castHeal castShield hit crit death revive crowdCheer crowdOoh tauntWhistle honk alarm heartbeat door crateBreak glass pageTurn
    stamp typewriter bubble windLoop rainLoop`.split(/\s+/);
  for (const name of promised) assert.ok(known.has(plain(name)), 'missing ' + name);
  for (const name of 'tap pick ready start open close tick go toast announce win emote warn'.split(' ')) assert.ok(known.has(name), 'stage.js wants ' + name); // see docs/stage.md
  assert.deepEqual(Object.keys(soundNames()), Object.keys(library));
  for (const s of sounds) assert.ok(s.recipe.level < -8 && s.recipe.level > -40, s.name + ' level');
});

test('every sound renders clean: finite, below full scale, no clicks, loops without a seam', () => {
  const dsp = synthKernel();
  for (const { name, recipe } of sounds) {
    const { channels, sampleRate, loop } = renderRecipe(recipe, { sampleRate: 22050 });
    let peak = 0, step = 0;
    for (const c of channels) {
      for (let i = 0; i < c.length; i++) {
        const v = Math.abs(c[i]);
        if (!(v <= 1)) assert.fail(`${name}: sample ${i} is ${c[i]}`);
        peak = Math.max(peak, v);
        if (i) step = Math.max(step, Math.abs(c[i] - c[i - 1]));
      }
      if (loop) assert.ok(Math.abs(c[0] - c[c.length - 1]) <= step * 1.05, name + ': seam');
      else assert.ok(Math.abs(c[0]) < 0.01 && Math.abs(c[c.length - 1]) < 0.004, name + ': edge');
    }
    assert.ok(peak > 0.005 && peak < 0.97, name + ': peak ' + peak);
    assert.equal(loop, !!recipe.loop, name + ': loop');
    const off = dsp.loudness(channels, sampleRate, loop) - recipe.level;
    assert.ok(Math.abs(off) < 2.5, `${name}: ${off.toFixed(1)} dB off its level`);
  }
});

test('low thumps keep their weight on a phone speaker', () => {
  const dsp = synthKernel();
  for (const name of ['heartbeat', 'land', 'punch', 'kick', 'cannon', 'explosionBig', 'stamp']) {
    const { recipe } = sounds.find((s) => s.name === name), out = renderRecipe(recipe);
    const small = out.channels.map((c) => dsp.filter(c.slice(), 'hp', 450, 0.7, out.sampleRate));
    const lost = dsp.loudness(out.channels, out.sampleRate) - dsp.loudness(small, out.sampleRate);
    assert.ok(lost < 13, `${name} loses ${lost.toFixed(1)} dB`);
  }
});

test('instruments are in tune', () => {
  const band = instrumentKernel(synthKernel());
  for (const [name, spec] of Object.entries(instruments)) for (const midi of [45, 60]) {
    const { channels: [x], sampleRate, hz } = band.render(spec, midi, 44100, 1), n = Math.min(x.length, sampleRate >> 1);
    const power = (f) => { // Goertzel
      const c = 2 * Math.cos((2 * Math.PI * f) / sampleRate), w = (2 * Math.PI) / n;
      let a = 0, b = 0;
      for (let i = 0; i < n; i++) {
        const next = x[i] * (0.5 - 0.5 * Math.cos(w * i)) + c * a - b;
        b = a;
        a = next;
      }
      return a * a + b * b - c * a * b;
    };
    const around = (h) => [-30, 0, 30].map((cents) => power(hz * h * 2 ** (cents / 1200)));
    const [flat, right, sharp] = around(1).map((v, i) => v + around(2)[i] + around(3)[i]);
    assert.ok(right >= Math.max(flat, sharp) * 0.8, `${name} at ${midi}: ${[flat, right, sharp].map((v) => v.toFixed(1))}`);
    assert.ok(Math.abs(1200 * Math.log2(hz / (440 * 2 ** ((midi - 69) / 12)))) < 10, name + ' base pitch');
  }
});

// ---------------------------------------------------------------- music

test('chords are read and voiced smoothly', () => {
  assert.deepEqual(parseChord('F#m7b5').tones, [0, 3, 6, 10]);
  assert.equal(parseChord('C/E').bass, 4);
  assert.equal(parseChord('Bbmaj7#11').root, 10);
  assert.throws(() => parseChord('H7'));
  let last;
  for (const name of ['Dm9', 'G13', 'Cmaj9', 'A7b9']) {
    const chord = parseChord(name), v = voiceChord(chord, 4, 52, 72, last);
    assert.equal(v.length, 4);
    assert.ok(v.every((m) => m >= 50 && m <= 72), name + ' ' + v);
    assert.ok(v.some((m) => [3, 4].includes((m - chord.root + 120) % 12)), name + ' lost its third');
    if (last) assert.ok(v.reduce((a, m, i) => a + Math.abs(m - last[i]), 0) <= 12, name + ' jumps');
    last = v;
  }
  assert.deepEqual(parsePattern('1 - [2 3] . | 4').events.map((e) => [e.at, e.len, e.token]), [[0, 0.5, '1'], [0.5, 0.125, '2'], [0.625, 0.125, '3'], [1, 1, '4']]);
});

test('every song plays through at every intensity', () => {
  assert.ok(Object.keys(songs).length >= 10);
  for (const [id, song] of Object.entries(songs)) {
    assert.ok(song.name && song.mood, id);
    const steps = song.steps ?? 16;
    for (const track of song.tracks) for (const [, lanes] of Array.isArray(track.beat) ? track.beat : []) for (const [lane, text] of Object.entries(lanes)) {
      assert.ok(drums[lane], `${id}: unknown drum ${lane}`);
      for (const bar of text.split('|')) assert.ok(steps % bar.replace(/ /g, '').length === 0 || bar.length % steps === 0, `${id} ${lane}: "${bar}" does not fit ${steps} steps`);
    }
    const count = {};
    for (const heat of [0, 0.5, 1]) {
      const c = createComposer(song, 3);
      let bars = 0, notes = 0, seconds = 0;
      for (const part of c.form) bars += c.section(part).bars;
      for (let i = 0; i < bars; i++) {
        const b = c.next(heat);
        seconds += b.seconds;
        for (const n of b.notes) {
          notes++;
          assert.ok(n.t >= 0 && n.t < b.seconds + 0.1 && n.dur > 0 && n.vel >= 0 && n.vel <= 1, `${id}: bad note`);
          assert.ok(n.lane ? drums[n.lane] : instruments[n.track.inst], `${id}: ${n.lane || n.track.inst}`);
          assert.ok(n.midi >= 24 && n.midi <= 108, `${id} ${n.track.inst}: note ${n.midi}`);
        }
      }
      assert.ok(seconds > 40, `${id} repeats after ${seconds.toFixed(0)} s`);
      count[heat] = notes / seconds;
    }
    assert.ok(count[1] > count[0] * 1.5, `${id}: intensity adds little (${count[0].toFixed(1)} -> ${count[1].toFixed(1)} notes/s)`);
    assert.ok(count[0] > 0.5, `${id}: silent when calm`);
  }
});

test('the composer is repeatable, and human', () => {
  const run = (seed) => { const c = createComposer(songs.lounge, seed); return [c.next(0.7), c.next(0.7)].map((b) => b.notes.map((n) => [n.t, n.midi, n.vel])); };
  assert.deepEqual(run(5), run(5));
  assert.notDeepEqual(run(5), run(6));
  const pads = createComposer(songs.battle, 1).next(1).notes.filter((n) => n.lane === 'taiko');
  assert.ok(pads.some((n) => Math.abs(n.t * 1000 - Math.round(n.t * 1000)) > 0.01));
});

// ---------------------------------------------------------------- mixer

test('plays, repeats and stops on a real-looking context', async () => {
  const { audio, started } = await rig();
  const h = audio.play('beep', { rate: 2, vary: false });
  assert.equal(h.playing, true);
  assert.equal(started.at(-1).playbackRate.value, 2);
  h.set({ rate: 0.5 }).stop();
  assert.equal(h.playing, false);
  assert.equal(audio.play('Be-ep').name, 'beep', 'case and dashes do not matter');
  assert.equal(audio.play('beep', { detune: 1200, vary: false }).playing, true);
  assert.equal(started.at(-1).playbackRate.value, 2);
  audio.dispose();
  assert.equal(audio.play('beep').playing, false);
});

test('a burst of one sound is thinned out, many sounds give way by priority', async () => {
  const { audio } = await rig({ voices: 6, sounds: { rapid: { ...beep, gap: 0.05, max: 3 }, low: { ...beep, decay: 2, gap: 0, max: 99, priority: 2 }, high: { ...beep, gap: 0, max: 99, priority: 9 } } });
  const burst = Array.from({ length: 50 }, () => audio.play('rapid')).filter((h) => h.playing);
  assert.equal(burst.length, 1);
  const spread = Array.from({ length: 6 }, (_, i) => audio.play('rapid', { delay: 0.06 * (i + 1) }));
  assert.ok(spread.filter((h) => h.playing).length <= 3, 'no more than `max` copies');
  const low = Array.from({ length: 20 }, () => audio.play('low'));
  assert.ok(low.filter((h) => h.playing).length <= 6);
  assert.equal(audio.play('high').playing, true, 'important sounds always get a slot');
  assert.ok(low.filter((h) => h.playing).length <= 5);
  audio.dispose();
});

test('distance, direction and range', async () => {
  const { audio, started } = await rig({ spatial: { near: 5, far: 50 } });
  const chain = (src) => { const [cut] = src.to, [gain] = cut.to, [dist] = gain.to, [pan] = dist.to; return { cut: cut.frequency.value, level: dist.gain.value, pan: pan.pan.value }; };
  const at = (pos) => { audio.play('beep', { pos, vary: false }); return chain(started.at(-1)); };
  audio.listener({ x: 0, y: 0, z: 0, yaw: 0 });
  const near = at({ x: 2, z: 0 }), right = at([20, 0, 0]), left = at({ x: -20 }), far = at({ x: 0, z: -40 });
  assert.equal(near.level, 1);
  assert.ok(right.level < near.level && far.level < right.level && far.level > 0);
  assert.ok(right.pan > 0.6 && left.pan < -0.6 && Math.abs(far.pan) < 0.01);
  assert.ok(far.cut < right.cut, 'distance dulls');
  assert.equal(audio.play('beep', { pos: { x: 60 } }).playing, false, 'out of range costs nothing');
  await wait(40);
  audio.listener({ yaw: Math.PI / 2 }); // looking along -X now, so -Z is on the right
  assert.ok(at({ z: -20 }).pan > 0.6);
  const car = { x: 0, y: 0, z: -4 }, loop = audio.play('beep', { follow: car, loop: true }), src = started.at(-1);
  car.x = -40;
  await wait(40);
  audio.listener({ x: 0, y: 0, z: 0, yaw: 0 });
  assert.ok(chain(src).pan < -0.7 && chain(src).level < 0.3, 'follows a moving object');
  loop.stop();
  audio.dispose();
});

test('the sound switch mutes, sleeps and comes back', async () => {
  const { audio, context } = await rig();
  audio.enabled(false);
  assert.equal(audio.play('beep').playing, false);
  await wait(220);
  assert.equal(context.state, 'suspended');
  audio.enabled(true);
  await wait(5);
  assert.equal(context.state, 'running');
  assert.equal(audio.play('beep').playing, true);
  audio.dispose();
});

test('files: data URLs, bytes, variants and a fallback', async () => {
  const log = console.warn;
  console.warn = () => {};
  try {
    const url = 'data:audio/mp3;base64,' + Buffer.from('x'.repeat(300)).toString('base64');
    const { audio, started } = await rig({ sounds: { a: url, b: new Uint8Array(500), c: [url, new ArrayBuffer(200)], d: { url: './missing.mp3', fallback: 'coin' }, e: './missing.mp3', f: { url, volume: 0.5, bus: 'ui' } } });
    audio.play('a');
    assert.equal(started.at(-1).buffer.length, 300);
    audio.play('b');
    assert.equal(started.at(-1).buffer.length, 500);
    const seen = new Set();
    for (let i = 0; i < 6; i++) { audio.play('c'); seen.add(started.at(-1).buffer.length); await wait(45); }
    assert.deepEqual([...seen].sort(), [200, 300], 'variants alternate');
    assert.equal(audio.play('d').playing, true, 'falls back to a ready sound');
    assert.equal(audio.play('e').playing, false);
    assert.equal(audio.play('f', { vary: false }).playing, true);
    assert.equal([...started.at(-1).to][0].gain.value, 0.5);
    audio.dispose();
  } finally {
    console.warn = log;
  }
});

test('music schedules ahead on the audio clock, follows intensity, and sets the key of melodic effects', async () => {
  const tiny = { name: 'T', mood: 'test', bpm: 240, key: 'D', scale: 'major', room: { seconds: 0.1 }, chords: { A: 'D | A' }, form: 'A', tracks: [
    { inst: 'marimba', vol: 0, notes: { A: '1 2 3 4 | 5 4 3 2' } }, { inst: 'kalimba', on: [0.5, 0.8], comp: '1 2 3 4' }, { beat: [[0, { woodblock: '9...9...9...9...' }]] }] };
  const { audio, started, context } = await rig({ music: { tiny } });
  audio.music.play('tiny', { intensity: 0.2 });
  await audio.music.ready;
  await until(() => started.length > 8);
  const times = started.map((n) => n.started);
  assert.ok(times.every((t) => t >= 0 && t < context.currentTime + 0.5));
  assert.equal(audio.music.key, 2);
  assert.equal(audio.music.name, 'tiny');
  audio.define('ding', { ...beep, tonal: true });
  await audio.settled();
  audio.play('ding', { vary: false });
  assert.ok(Math.abs(started.at(-1).playbackRate.value - 2 ** (2 / 12)) < 1e-6, 'two semitones up in D');
  const calm = started.length;
  audio.music.intensity(1);
  await until(() => started.length > calm + 16 && started.slice(calm).some((n) => n.buffer.length !== started[calm].buffer.length));
  audio.music.play('tiny');
  audio.music.stop(0);
  await wait(200);
  const end = started.length;
  await wait(200);
  assert.equal(started.length, end, 'silent after stop');
  audio.dispose();
});

test('no platform clients, no eval, no stray network in the module text', () => {
  for (const file of ['audio.js', 'audio-library.js', 'music-engine.js']) {
    const text = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /https?:\/\/|localStorage|sessionStorage|\beval\(|new Function|WebSocket|RTCPeer/);
  }
  assert.ok(spaces.arena && spaces.none === null);
});
