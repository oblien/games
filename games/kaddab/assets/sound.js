// All sounds are made here with code. There is no audio file.
const N = (f) => 440 * 2 ** ((f - 69) / 12);

export class Sound {
  constructor() {
    this.on = true; // the switch in the game
    this.allowed = true; // ONVO's own switch
    this.music = true;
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
  // A silly voice: a buzzing throat behind two filters that form the vowel.
  #voice(pitch, time, { at = 0, gain = 0.3, vowel = 'a', glide = [1, 1], breath = 0 } = {}) {
    if (!this.ready) return;
    const c = this.ctx, t = c.currentTime + at, [f1, f2] = { a: [820, 1250], e: [480, 1900], i: [320, 2300], o: [470, 880], u: [340, 760] }[vowel],
      o = c.createOscillator(), g = c.createGain(), size = pitch ** 0.35;
    o.type = 'sawtooth';
    const base = 165 * pitch;
    glide.forEach((x, i) => (i ? o.frequency.linearRampToValueAtTime(base * x, t + (time * i) / (glide.length - 1)) : o.frequency.setValueAtTime(base * x, t)));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
    g.gain.setValueAtTime(gain, t + time * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + time);
    for (const [f, q, v] of [[f1 * size, 6, 1], [f2 * size, 9, 0.6], [2900 * size, 9, 0.18]]) {
      const b = c.createBiquadFilter(), v2 = c.createGain();
      (b.type = 'bandpass', b.frequency.value = f, b.Q.value = q, v2.gain.value = v * 2.2);
      o.connect(b).connect(v2).connect(g);
    }
    g.connect(this.fx);
    (o.start(t), o.stop(t + time + 0.05));
    if (breath) this.#noise(time * 0.5, { f: [1500 * size], q: 0.8, gain: breath, at });
  }

  /* ---- People ---- */

  laugh(voice = 1, seconds = 1.5, loud = 1) {
    const step = 0.165, count = Math.floor(seconds / step);
    for (let i = 0; i < count; i++) {
      const k = i % 7, up = 1.75 - k * 0.09 + (i > count / 2 ? 0.12 : 0) + Math.random() * 0.06;
      this.#voice(voice * up, 0.13, { at: i * step + Math.random() * 0.012, gain: 0.3 * loud, vowel: 'a', glide: [1.12, 0.92], breath: 0.05 });
    }
  }
  cry(voice = 1, seconds = 1.5) {
    let at = 0;
    while (at < seconds - 0.2) {
      const time = 0.36 + Math.random() * 0.12;
      this.#voice(voice * 1.75, time, { at, gain: 0.22, vowel: 'u', glide: [0.8, 1.25, 1.1, 0.75] });
      at += time;
      this.#noise(0.09, { f: [2600, 3600], gain: 0.05, at });
      at += 0.12;
    }
  }
  shout(voice = 1) {
    this.#voice(voice * 1.55, 0.26, { vowel: 'a', gain: 0.46, glide: [0.9, 1.3, 1.2] });
    this.#voice(voice * 1.9, 0.52, { vowel: 'a', gain: 0.5, glide: [1.1, 1.25, 0.85], at: 0.2 });
  }
  mumble(voice = 1, n = 2) {
    for (let i = 0; i <= n; i++) this.#voice(voice * (1.3 + Math.random() * 0.5), 0.09 + Math.random() * 0.05, { vowel: 'aeiou'[Math.floor(Math.random() * 5)], gain: 0.13, at: i * 0.115 });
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
  splat() {
    (this.#noise(0.2, { f: [900, 240], type: 'lowpass', q: 3, gain: 0.6 }), this.#tone([260, 70], 0.16, { gain: 0.32 }));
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
  bray() {
    for (let i = 0; i < 3; i++) (this.#voice(2.9, 0.17, { at: i * 0.38, vowel: 'i', gain: 0.32, glide: [1, 1.35] }), this.#voice(1.2, 0.2, { at: i * 0.38 + 0.18, vowel: 'a', gain: 0.4, glide: [1.1, 0.8] }));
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
  meow(p = 1) {
    this.#voice(3.6 * p, 0.4, { vowel: 'e', gain: 0.26, glide: [0.85, 1.25, 1.1, 0.75] });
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
  bang() {
    this.#noise(0.09, { f: [2800, 300], type: 'lowpass', q: 0.5, gain: 1.5, attack: 0.001 });
    this.#noise(0.7, { f: [900, 90], type: 'lowpass', q: 0.4, gain: 0.9, attack: 0.001, at: 0.01 });
    this.#tone([190, 34], 0.42, { gain: 1.0 });
    // and the birds round the head
    for (let i = 0; i < 7; i++) this.#tone([2100 + (i % 3) * 420, 2700 + (i % 2) * 300, 2000], 0.1, { gain: 0.045, at: 1.15 + i * 0.17 });
  }
  // One beat of a heart. hard: 0 to 1.
  heart(hard = 0.5) {
    (this.#tone([78, 42], 0.14, { gain: 0.5 + 0.4 * hard }), this.#tone([64, 38], 0.16, { gain: 0.3 + 0.35 * hard, at: 0.17 }));
  }
  // What comes out of an animal that shouts, laughs or gets a fright.
  creature(kind, p = 1, loud = 1) {
    if (kind === 'meow') return this.#voice(3.4 * p, 0.42, { vowel: 'e', gain: 0.26 * loud, glide: [0.85, 1.3, 1.1, 0.7] });
    if (kind === 'moo') return this.#voice(0.62 * p, 0.85, { vowel: 'u', gain: 0.6 * loud, glide: [0.85, 1.05, 1.0, 0.8] });
    if (kind === 'bray') return void [0, 1, 2].forEach((i) => (this.#voice(2.5 * p, 0.15, { vowel: 'i', gain: 0.24 * loud, at: i * 0.32, glide: [0.9, 1.2] }), this.#voice(1.15 * p, 0.17, { vowel: 'a', gain: 0.32 * loud, at: i * 0.32 + 0.15, glide: [1.1, 0.8] })));
    if (kind === 'woof') return void [0, 0.19].forEach((at) => (this.#voice(1.25 * p, 0.13, { vowel: 'a', gain: 0.6 * loud, at, glide: [1.35, 0.75] }), this.#noise(0.08, { f: [900, 500], gain: 0.2 * loud, at })));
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

  /* ---- Music: an oud and a tabla, quietly ---- */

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
    // Hijaz: D, E flat, F sharp, G, A, B flat, C.
    const scale = [50, 51, 54, 55, 57, 58, 60, 62, 63, 66, 67, 69],
      tunes = [[7, 6, 5, 4, 3, 4, 5, -1, 4, 3, 2, 3, 4, -1, -1, -1], [4, -1, 5, 4, 3, 2, 3, -1, 2, 1, 2, 1, 0, -1, -1, -1], [7, 8, 9, -1, 8, 7, 6, 7, 5, 6, 5, 4, 3, -1, 4, -1], [0, -1, 4, -1, 3, 2, 1, 2, 0, -1, -1, 0, 4, 3, 2, -1]];
    let tune = tunes[0], step = 0, bar = 0, next = this.ctx.currentTime + 0.5;
    const beat = 0.215;
    setInterval(() => {
      const c = this.ctx;
      if (!this.ready || !this.music || document.hidden) return void (next = c.currentTime + 0.2);
      if (next < c.currentTime) next = c.currentTime + 0.05;
      while (next < c.currentTime + 0.35) {
        const n = tune[step], swing = step % 2 ? 0.03 : 0;
        if (n >= 0) this.#pluck(scale[n], next + swing, 0.75);
        if (step % 8 === 0) this.#pluck(scale[0] - 12, next, 0.6);
        // Maqsum: dum tek – tek dum – tek –
        const hit = ['d', 't', '', 't', 'd', '', 't', ''][step % 8];
        if (hit && bar % 8 > 1) this.#tabla(hit === 'd', next);
        next += beat;
        if (++step === 16) ((step = 0), bar++, (tune = tunes[Math.floor(Math.random() * tunes.length)]));
      }
    }, 120);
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
