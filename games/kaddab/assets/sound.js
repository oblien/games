// All sounds are made here with code. Only the voices are recordings: real animals and people, see CREDITS.md.
import { TIMES } from './voices.js';
const FOLDER = new URL('../voices/', import.meta.url).href;
const N = (f) => 440 * 2 ** ((f - 69) / 12);

// The songs of the places: notes of the scale (−1 is a rest), two bars of eight, and what the drum does (d deep, t high).
const HIJAZ = { // D, E flat, F sharp, G, A, B flat, C. The beat is maqsum: dum tek – tek dum – tek –
  beat: 0.215, swing: 0.03, scale: [50, 51, 54, 55, 57, 58, 60, 62, 63, 66, 67, 69], drum: 'dt td t ',
  tunes: [[7, 6, 5, 4, 3, 4, 5, -1, 4, 3, 2, 3, 4, -1, -1, -1], [4, -1, 5, 4, 3, 2, 3, -1, 2, 1, 2, 1, 0, -1, -1, -1], [7, 8, 9, -1, 8, 7, 6, 7, 5, 6, 5, 4, 3, -1, 4, -1], [0, -1, 4, -1, 3, 2, 1, 2, 0, -1, -1, 0, 4, 3, 2, -1]],
};
const SONGS = {
  bar: HIJAZ,
  majlis: { // Bayati: the second note lies between two keys of a piano. The beat is the one of the Gulf: dum – – dum – – tek –
    beat: 0.168, swing: 0, scale: [50, 51.5, 53, 55, 57, 58, 60, 62, 63.5, 65, 67, 69], drum: 'd  d  t ', claps: '  x  x    x  x    x  x    x x xx',
    tunes: [[3, -1, 4, 3, -1, 2, 1, -1, 2, -1, 3, 2, -1, 1, 0, -1], [0, -1, 0, 3, -1, 3, 4, -1, 5, 4, 3, 4, -1, 3, 3, -1], [7, -1, 7, 6, -1, 5, 4, -1, 5, -1, 4, 3, -1, 2, 3, -1], [4, -1, 3, 2, -1, 3, 1, -1, 0, -1, 1, 2, 1, -1, 0, -1], [7, 8, 7, 6, -1, 7, 4, -1, 5, 6, 5, 4, -1, 3, 3, -1]],
  },
};

export class Sound {
  constructor() {
    this.on = true; // the switch in the game
    this.allowed = true; // ONVO's own switch
    this.music = true;
    this.town = 'bar'; // the place, for the song
    ((this.files = {}), (this.clips = {}), (this.said = {}), (this.mouth = {})); // the voices
  }
  // Takes a moment, so it happens while nobody plays.
  build() {
    if (!this.ctx) {
      const C = window.AudioContext ?? window.webkitAudioContext;
      if (!C) return;
      const c = (this.ctx = new C());
      this.out = c.createGain();
      const soft = c.createDynamicsCompressor();
      (soft.threshold.value = -16, soft.ratio.value = 5);
      this.out.connect(soft).connect(c.destination);
      this.fx = c.createGain();
      this.fx.gain.value = 0.85;
      this.fx.connect(this.out);
      this.band = c.createGain();
      this.band.gain.value = 0.2;
      this.band.connect(this.out);
      const n = (this.noiseData = c.createBuffer(1, c.sampleRate, c.sampleRate)), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.#volume();
      this.#play();
      for (const id in this.files) this.bring(id).catch(() => {});
    }
  }
  // Browsers allow sound only after the first tap.
  wake() {
    this.build();
    if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
  }
  #volume() {
    if (!this.ctx) return;
    this.out.gain.setTargetAtTime(this.on && this.allowed && !document.hidden ? 0.8 : 0, this.ctx.currentTime, 0.05);
  }
  set(on) {
    ((this.on = on), this.#volume());
  }
  allow(on) {
    ((this.allowed = on), this.#volume());
  }
  hidden() {
    this.#volume();
  }
  get ready() {
    return this.ctx?.state === 'running' && this.on && this.allowed;
  }

  /* ---- Building blocks ---- */

  // A tone that glides through `notes` (in Hz) during `time`.
  #tone(notes, time, { type = 'sine', gain = 0.2, at = 0, attack = 0.008, to = this.fx, curve = 'exponential', shake = 0, shakeSpeed = 6, filter } = {}) {
    if (!this.ready) return;
    const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(notes[0], t);
    notes.slice(1).forEach((f, i) => o.frequency[curve === 'linear' ? 'linearRampToValueAtTime' : 'exponentialRampToValueAtTime'](Math.max(1, f), t + (time * (i + 1)) / (notes.length - 1)));
    if (shake) {
      const l = c.createOscillator(), lg = c.createGain();
      (l.frequency.value = shakeSpeed, lg.gain.value = shake);
      l.connect(lg).connect(o.frequency);
      (l.start(t), l.stop(t + time + 0.05));
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + time);
    let last = o;
    if (filter) {
      const f = c.createBiquadFilter();
      Object.assign(f, { type: filter.type ?? 'lowpass' });
      (f.frequency.value = filter.f, f.Q.value = filter.q ?? 1);
      last = o.connect(f);
    }
    last.connect(g).connect(to);
    (o.start(t), o.stop(t + time + 0.05));
  }
  #noise(time, { f = [1000], q = 1, type = 'bandpass', gain = 0.3, at = 0, attack = 0.004 } = {}) {
    if (!this.ready) return;
    const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    (s.buffer = this.noiseData, s.loop = true, b.type = type, b.Q.value = q);
    b.frequency.setValueAtTime(f[0], t);
    f.slice(1).forEach((x, i) => b.frequency.exponentialRampToValueAtTime(x, t + (time * (i + 1)) / (f.length - 1)));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + time);
    s.connect(b).connect(g).connect(this.fx);
    (s.start(t, Math.random()), s.stop(t + time + 0.05));
  }
  /* ---- Voices ---- */

  // Every person has one file with all their noises, one after the other. voices.js knows where each one is.
  // The file comes early, and it is unpacked as soon as the browser allows sound.
  async bring(id) {
    this.files[id] ??= fetch(`${FOLDER}${id}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(Error(`${id}: ${r.status}`))))
      .catch((e) => (delete this.files[id], Promise.reject(e)));
    const file = await this.files[id];
    if (this.ctx && !this.clips[id]) this.clips[id] = await new Promise((ok, no) => this.ctx.decodeAudioData(file.slice(0), ok, no));
  }
  // what: 'laugh', 'liar', 'scared' or 'say'. side: -1 is left, 1 is right. It answers how many seconds it takes.
  say(id, what, loud = 1, side = 0) {
    const all = TIMES[id]?.[what], clip = this.clips[id];
    if (!all) return 0.5;
    // Never the same one twice in a row, and always a little higher or lower.
    let i = Math.floor(Math.random() * all.length);
    if (i === this.said[id + what]) i = (i + 1) % all.length;
    this.said[id + what] = i;
    const [at, long] = all[i], speed = 0.96 + Math.random() * 0.08;
    if (!clip) this.bring(id).catch(() => {});
    else if (this.ready) {
      const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), pan = c.createStereoPanner?.();
      ((s.buffer = clip), (s.playbackRate.value = speed), (g.gain.value = loud));
      // One mouth, one noise.
      this.mouth[id]?.gain.setTargetAtTime(0, c.currentTime, 0.015);
      this.mouth[id] = g;
      if (pan) ((pan.pan.value = side), s.connect(g).connect(pan).connect(this.fx));
      else s.connect(g).connect(this.fx);
      s.start(c.currentTime, Math.max(0, at - 0.004), long + 0.06);
    }
    return long / speed;
  }

  /* ---- Cards and table ---- */

  toss(k = 1) {
    for (let i = 0; i < Math.min(5, k); i++) this.#noise(0.11, { f: [3800, 1500], q: 1.1, gain: 0.2, at: i * 0.085 });
  }
  slide(speed = 1) {
    this.#noise(0.5 / speed, { f: [900, 2100, 1300], q: 1.6, gain: 0.1, attack: 0.12 });
  }
  shuffle(seconds = 1.9) {
    for (let t = 0; t < seconds; t += 0.036) this.#noise(0.045, { f: [2500 + Math.random() * 2500], q: 1.4, gain: 0.1, at: t + Math.random() * 0.01 });
  }
  sweep(k = 5) {
    for (let i = 0; i < Math.min(16, 4 + k); i++) this.#noise(0.09, { f: [3000 + Math.random() * 1800, 1500], gain: 0.13, at: i * 0.034 });
  }
  slam(power = 1) {
    this.#tone([150, 42], 0.3, { gain: 0.65 * power });
    this.#noise(0.13, { f: [700, 180], type: 'lowpass', gain: 0.55 * power });
    this.clink(0.35);
  }
  slap(power = 1) {
    this.#noise(0.075, { f: [2100, 850], q: 0.7, gain: 0.5 * power, attack: 0.001 });
    this.#tone([300, 120], 0.07, { gain: 0.2 * power, type: 'triangle' });
  }
  tap(power = 1) {
    (this.#tone([210, 110], 0.08, { gain: 0.22 * power }), this.#noise(0.04, { f: [1300], gain: 0.13 * power }));
  }
  knock() {
    (this.#tone([330, 170], 0.075, { gain: 0.32, type: 'triangle' }), this.#noise(0.03, { f: [900], gain: 0.16 }));
  }
  clink(gain = 1) {
    for (const [f, at] of [[2730, 0], [3910, 0.02], [5230, 0.035]]) this.#tone([f, f * 0.995], 0.5, { gain: 0.06 * gain, at, attack: 0.002 });
  }
  drum(seconds = 1.2) {
    for (let t = 0; t < seconds; t += 0.052) {
      const k = t / seconds;
      this.#noise(0.05, { f: [330 + k * 320], q: 1.3, gain: 0.1 + k * 0.2, at: t });
      if (Math.round(t / 0.052) % 2) this.#tone([145, 92], 0.05, { gain: 0.1 + k * 0.12, at: t });
    }
  }
  reveal(good, i = 0) {
    if (good) (this.#tone([N(76 + i * 2)], 0.22, { type: 'triangle', gain: 0.24 }), this.#tone([N(83 + i * 2)], 0.3, { type: 'triangle', gain: 0.2, at: 0.07 }));
    else (this.#tone([196, 185], 0.2, { type: 'sawtooth', gain: 0.17, filter: { f: 1300 } }), this.#tone([139, 98], 0.42, { type: 'sawtooth', gain: 0.22, at: 0.14, filter: { f: 1100 } }));
  }

  /* ---- Jokes ---- */

  pop(p = 1) {
    this.#tone([320 * p, 980 * p], 0.085, { gain: 0.26 });
  }
  boing(p = 1) {
    this.#tone([170 * p, 420 * p, 230 * p, 330 * p, 260 * p], 0.55, { type: 'triangle', gain: 0.3, shake: 38, shakeSpeed: 19 });
  }
  grow(k = 0.5) {
    this.#tone([240, 340 + k * 900], 0.33, { type: 'triangle', gain: 0.22, shake: 13, shakeSpeed: 24 });
  }
  fall(seconds = 0.5) {
    this.#tone([1500, 260], seconds, { gain: 0.2, attack: 0.02 });
  }
  whoosh(p = 1) {
    this.#noise(0.34, { f: [420 * p, 2300 * p, 700 * p], q: 1.3, gain: 0.34, attack: 0.1 });
  }
  bonk() {
    (this.#tone([720, 380], 0.2, { type: 'triangle', gain: 0.42 }), this.#tone([1130, 600], 0.13, { gain: 0.2 }));
  }
  honk(p = 1) {
    for (const f of [233, 294]) this.#tone([f * p * 1.03, f * p, f * p * 0.93], 0.25, { type: 'sawtooth', gain: 0.17, attack: 0.012, filter: { f: 1900, q: 3 } });
  }
  squeak(p = 1) {
    this.#tone([900 * p, 1900 * p, 1300 * p], 0.12, { gain: 0.2 });
  }
  kettle(seconds = 1.6) {
    this.#tone([700, 1500, 2350], seconds, { gain: 0.13, attack: seconds * 0.4, shake: 40, shakeSpeed: 30 });
    this.#noise(seconds, { f: [2000, 5200], q: 0.8, gain: 0.16, attack: seconds * 0.5 });
  }
  deflate(seconds = 1.3) {
    this.#tone([520, 390, 560, 330, 450, 190], seconds, { type: 'sawtooth', gain: 0.17, shake: 95, shakeSpeed: 31, filter: { f: 1500, q: 2 } });
    this.#noise(seconds, { f: [1700, 700], gain: 0.13 });
  }
  thunder() {
    this.#noise(0.95, { f: [420, 65], type: 'lowpass', q: 0.8, gain: 0.95, attack: 0.012 });
    this.#noise(0.08, { f: [5200, 1200], gain: 0.36 });
  }
  creak() {
    this.#tone([190, 260, 210, 330, 250], 0.75, { type: 'sawtooth', gain: 0.09, shake: 28, shakeSpeed: 47, filter: { type: 'bandpass', f: 900, q: 5 } });
  }
  fly(seconds = 1) {
    this.#tone([210, 262, 196, 247, 220], seconds, { type: 'sawtooth', gain: 0.055, attack: 0.1, shake: 13, shakeSpeed: 27, filter: { f: 1500 } });
  }
  choir(seconds = 2.2) {
    [60, 64, 67, 72, 76].forEach((n, i) => (this.#tone([N(n)], seconds, { type: 'triangle', gain: 0.07, attack: 0.35, at: i * 0.05, shake: 3, shakeSpeed: 5 }), this.#tone([N(n) * 1.004], seconds, { gain: 0.05, attack: 0.4, at: i * 0.05 })));
    [84, 88, 91, 96].forEach((n, i) => this.#tone([N(n)], 0.7, { gain: 0.06, at: 0.2 + i * 0.09 }));
  }
  cool() {
    [[52, 0], [55, 0.11], [57, 0.22]].forEach(([n, at]) => this.#tone([N(n)], 0.34, { type: 'sawtooth', gain: 0.17, at, filter: { f: 950, q: 4 } }));
  }
  tada() {
    for (const n of [67, 71, 74]) this.#tone([N(n)], 0.13, { type: 'sawtooth', gain: 0.09, filter: { f: 2500 } });
    for (const n of [67, 72, 76, 79]) this.#tone([N(n)], 0.75, { type: 'sawtooth', gain: 0.09, at: 0.16, filter: { f: 2700 }, shake: 4 });
    this.#noise(0.6, { f: [6500], q: 0.5, gain: 0.13, at: 0.16 });
  }
  fanfare() {
    [[67, 0, 0.14], [67, 0.15, 0.1], [67, 0.27, 0.1], [72, 0.4, 0.3], [70, 0.72, 0.16], [72, 0.9, 0.14], [75, 1.06, 0.14], [79, 1.22, 0.75]].forEach(([n, at, time]) => [0, -5, 4].forEach((d, i) => this.#tone([N(n + d)], time + 0.06, { type: 'sawtooth', gain: i ? 0.055 : 0.13, at, filter: { f: 2500 } })));
    // Zaghroota!
    for (let k = 0; k < 2; k++) this.#tone([1250, 1330, 1290], 1.15, { type: 'triangle', gain: 0.12, at: 1.5 + k * 1.25, attack: 0.06, shake: 190, shakeSpeed: 17 });
  }
  sip() {
    this.#noise(0.42, { f: [1500, 3300], q: 4, gain: 0.05, at: 0.95, attack: 0.2 });
  }
  /* ---- The revolver ---- */

  // The gun comes up from the table, and the hammer goes back: two clicks.
  cock() {
    this.#noise(0.12, { f: [1800, 900], q: 1.2, gain: 0.25 });
    for (const [at, f] of [[0.34, 2600], [0.44, 3400]]) (this.#noise(0.035, { f: [f, f * 0.6], q: 1.6, gain: 1.1, at, attack: 0.001 }), this.#tone([f * 0.5, f * 0.3], 0.05, { at, gain: 0.24, type: 'square' }));
  }
  // Nothing happened.
  empty() {
    this.#noise(0.03, { f: [3200, 1400], q: 1.2, gain: 1.6, attack: 0.001 });
    this.#tone([1500, 700], 0.07, { gain: 0.45, type: 'square' });
    this.#noise(0.05, { f: [5200], q: 6, gain: 0.12, at: 0.03 });
  }
  // blood: the head bursts, wet and heavy. Without: birds sing round the head.
  bang(blood = false) {
    this.#noise(0.09, { f: [2800, 300], type: 'lowpass', q: 0.5, gain: 1.5, attack: 0.001 });
    this.#noise(0.7, { f: [900, 90], type: 'lowpass', q: 0.4, gain: 0.9, attack: 0.001, at: 0.01 });
    this.#tone([190, 34], 0.42, { gain: 1.0 });
    if (blood) return this.splat();
    // and the birds round the head
    for (let i = 0; i < 7; i++) this.#tone([2100 + (i % 3) * 420, 2700 + (i % 2) * 300, 2000], 0.1, { gain: 0.045, at: 1.15 + i * 0.17 });
  }
  // Something wet flies apart and falls on the table.
  splat() {
    this.#noise(0.16, { f: [1500, 240], type: 'lowpass', q: 3.5, gain: 1.5, at: 0.05, attack: 0.002 });
    this.#noise(0.3, { f: [620, 150], q: 2.2, gain: 1.3, at: 0.07, attack: 0.004 });
    this.#tone([240, 60], 0.16, { gain: 0.5, at: 0.05 });
    // what comes down: each one a small wet slap
    for (let i = 0; i < 11; i++) { const at = 0.3 + 0.055 * i + Math.random() * 0.07, f = 420 + Math.random() * 900; (this.#noise(0.05, { f: [f * 1.7, f * 0.5], q: 4, gain: 0.55 * (1 - i * 0.055), at, attack: 0.001 }), this.#tone([f * 0.5, f * 0.22], 0.05, { gain: 0.1, at })); }
    // and then it drips
    for (let i = 0; i < 6; i++) { const at = 1.15 + i * 0.24 + Math.random() * 0.1; (this.#tone([560 + Math.random() * 260, 1250], 0.05, { gain: 0.07, at }), this.#noise(0.025, { f: [2600], q: 5, gain: 0.1, at })); }
  }
  // The body falls on the table.
  thud() {
    (this.#tone([110, 38], 0.24, { gain: 0.95 }), this.#noise(0.14, { f: [420, 110], type: 'lowpass', q: 0.8, gain: 0.95, attack: 0.002 }), this.#noise(0.16, { f: [900, 260], q: 3, gain: 0.5, at: 0.03 }));
  }
  // One beat of a heart. hard: 0 to 1.
  heart(hard = 0.5) {
    (this.#tone([78, 42], 0.14, { gain: 0.5 + 0.4 * hard }), this.#tone([64, 38], 0.16, { gain: 0.3 + 0.35 * hard, at: 0.17 }));
  }
  // Quieter while somebody holds the gun.
  hush(yes) {
    if (this.ctx) this.band.gain.setTargetAtTime(yes ? 0.03 : 0.2, this.ctx.currentTime, 0.25);
  }
  turn() {
    (this.#tone([N(72)], 0.16, { type: 'triangle', gain: 0.2 }), this.#tone([N(79)], 0.32, { type: 'triangle', gain: 0.2, at: 0.1 }));
  }
  click() {
    this.#tone([620, 760], 0.045, { gain: 0.1, type: 'triangle' });
  }
  pick(up) {
    this.#noise(0.05, { f: [up ? 3300 : 2100], q: 2, gain: 0.13 });
  }

  /* ---- Music: an oud and a drum, quietly. The majlis has a Gulf song of its own, with clapping ---- */

  // One string of the oud, made once for every note and then only played.
  #string(note) {
    this.strings ??= new Map();
    if (this.strings.has(note)) return this.strings.get(note);
    const c = this.ctx, rate = c.sampleRate, size = Math.floor(rate / N(note)), b = c.createBuffer(1, Math.floor(rate * 1.1), rate), d = b.getChannelData(0), ring = new Float32Array(size);
    for (let i = 0; i < size; i++) ring[i] = (Math.random() * 2 - 1) * (i < size * 0.5 ? 1 : 0.35);
    for (let i = 0; i < d.length; i++) {
      const k = i % size, v = (ring[k] + ring[(k + 1) % size]) * 0.4975;
      ((d[i] = ring[k] * Math.min(1, (d.length - i) / 3000)), (ring[k] = v));
    }
    this.strings.set(note, b);
    return b;
  }
  #play() {
    let song, tune, step = 0, bar = 0, next = this.ctx.currentTime + 0.5;
    setInterval(() => {
      const c = this.ctx;
      if (!this.ready || !this.music || document.hidden) return void (next = c.currentTime + 0.2);
      if (song !== (SONGS[this.town] ?? SONGS.bar)) ((song = SONGS[this.town] ?? SONGS.bar), (tune = song.tunes[0]), (step = bar = 0), (next = Math.max(next, c.currentTime + 0.4)));
      if (next < c.currentTime) next = c.currentTime + 0.05;
      while (next < c.currentTime + 0.35) {
        const { scale, beat } = song, n = tune[step], swing = step % 2 ? song.swing : 0;
        if (n >= 0) this.#pluck(scale[n], next + swing, 0.75);
        if (step % 8 === 0) this.#pluck(scale[0] - 12, next, 0.6);
        const hit = song.drum[step % 8], hands = song.claps?.[(bar % 2) * 16 + step];
        if (hit !== ' ' && bar % 8 > 1) this.#tabla(hit === 'd', next);
        if (hands === 'x' && bar % 8 > 3) this.#clap(next);
        next += beat;
        if (++step === 16) ((step = 0), bar++, (tune = song.tunes[Math.floor(Math.random() * song.tunes.length)]));
      }
    }, 120);
  }
  // Four people clap, never quite together.
  #clap(t) {
    const c = this.ctx;
    for (let i = 0; i < 4; i++) {
      const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), at = t + i * 0.006 + Math.random() * 0.007;
      ((s.buffer = this.noiseData), (b.type = 'bandpass'), (b.frequency.value = 1050 + i * 330), (b.Q.value = 1.6));
      g.gain.setValueAtTime(0.34, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.075);
      s.connect(b).connect(g).connect(this.band);
      (s.start(at, Math.random() * 0.8), s.stop(at + 0.09));
    }
  }
  #pluck(note, t, gain) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain();
    s.buffer = this.#string(note);
    g.gain.value = gain;
    s.connect(g).connect(this.band);
    s.start(t);
  }
  #tabla(deep, t) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), time = deep ? 0.2 : 0.06;
    o.frequency.setValueAtTime(deep ? 145 : 520, t);
    o.frequency.exponentialRampToValueAtTime(deep ? 68 : 390, t + time);
    g.gain.setValueAtTime(deep ? 0.75 : 0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + time);
    o.connect(g).connect(this.band);
    (o.start(t), o.stop(t + time + 0.02));
  }
}
