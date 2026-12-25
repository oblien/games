/**
 * music-engine.js - generated songs that sound arranged, not beeped.
 *
 * Three layers, each usable alone:
 *   instrumentKernel  pure DSP. Renders single notes of ~45 instruments (plucked strings, mallets, ensembles, reeds, drums).
 *   Composer          pure data in, notes out: chords, voice leading, melodies, grooves, fills, humanised timing. Runs in Node.
 *   createSongPlayer  schedules those notes on the audio clock and reacts to `intensity` while playing.
 * Games use it through `audio.music` from audio.js. Song format and presets: docs/audio.md
 */

// ------------------------------------------------------------------ instrument DSP

/**
 * Note renderer. One self-contained function, because it also runs inside a blob worker.
 * @param {ReturnType<typeof import('./audio-library.js').synthKernel>} dsp
 * @returns {{render: (spec: object, midi: number, sampleRate: number, seed: number) =>
 *   {channels: Float32Array[], sampleRate: number, loop: boolean, hz: number}}}
 */
export function instrumentKernel(dsp) {
  const TAU = Math.PI * 2;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const tables = new Map();

  /** In-place inverse FFT, power-of-two size. */
  function ifft(re, im) {
    const n = re.length;
    let t = tables.get(n);
    if (!t) {
      t = [new Float64Array(n / 2), new Float64Array(n / 2)];
      for (let i = 0; i < n / 2; i++) {
        t[0][i] = Math.cos((TAU * i) / n);
        t[1][i] = Math.sin((TAU * i) / n);
      }
      tables.set(n, t);
    }
    const [cos, sin] = t;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        let x = re[i];
        re[i] = re[j];
        re[j] = x;
        x = im[i];
        im[i] = im[j];
        im[j] = x;
      }
    }
    for (let size = 2; size <= n; size <<= 1) {
      const half = size >> 1, stride = n / size;
      for (let i = 0; i < n; i += size) for (let k = 0, w = 0; k < half; k++, w += stride) {
        const a = i + k, b = a + half, c = cos[w], s = sin[w];
        const x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c;
        re[b] = re[a] - x;
        im[b] = im[a] - y;
        re[a] += x;
        im[a] += y;
      }
    }
  }

  /**
   * Ensembles, reeds and voices: draw the spectrum, give it random phases, transform back. The result loops perfectly.
   * `spread` in cents smears every partial like many players would. Without it the partials are exact lines.
   * `voices` lists [cents, level, Hz offset]: two reeds a few Hz apart give the beating of an accordion.
   */
  function ensemble(p, f0, sr, rnd) {
    const n = p.size || 65536, half = n >> 1, bin = sr / n, smear = p.spread > 0;
    const base = smear ? f0 : Math.max(4, Math.round(f0 / bin)) * bin;
    const amp = new Float32Array(half + 1), top = Math.min(sr * 0.46, p.top || 11000);
    const core = p.core ?? 0.4; // a steady line inside the smear keeps every note equally strong
    for (const [cents, level, beat = 0] of p.voices || [[0, 1]]) {
      const f = base * 2 ** (cents / 1200) + beat;
      for (let h = 1; h < 200; h++) {
        const fh = f * h;
        if (fh > top) break;
        let a = level * (p.harmonics ? p.harmonics[h - 1] || 0 : h ** -(p.slope ?? 1) * (h % 2 ? 1 : p.even ?? 1));
        if (p.formants) {
          let shape = p.floor ?? 0.08;
          for (const [fc, w, g] of p.formants) shape += g * Math.exp(-(((fh - fc) / w) ** 2));
          a *= shape;
        }
        if (!a) continue;
        a *= Math.min(1, (top - fh) / (top * 0.25));
        const mid = fh / bin;
        if (smear) {
          const s = Math.max(0.7, ((2 ** (p.spread / 1200) - 1) * f * h ** (p.grow ?? 1)) / bin / 2);
          const g = (a * Math.sqrt(1 - core * core)) / Math.sqrt(s);
          for (let b = Math.max(1, Math.floor(mid - 3 * s)), end = Math.min(half - 1, mid + 3 * s); b <= end; b++) amp[b] += g * Math.exp(-(((b - mid) / s) ** 2));
          amp[Math.round(mid)] += a * core;
        } else amp[Math.round(mid)] += a;
      }
    }
    if (p.air) {
      const [fc, w, g] = p.air, scale = g * Math.sqrt(bin / 40);
      for (let b = 1; b < half; b++) amp[b] += scale * Math.exp(-(((b * bin - fc) / w) ** 2));
    }
    const re = new Float64Array(n), im = new Float64Array(n), wide = p.width ?? 0;
    for (let b = 1; b < half; b++) {
      const a = amp[b];
      if (a < 1e-7) continue;
      const x = rnd() * TAU, y = x + (wide ? (rnd() * 2 - 1) * Math.PI * wide : 0);
      const lr = a * Math.cos(x), li = a * Math.sin(x), rr = wide ? a * Math.cos(y) : 0, ri = wide ? a * Math.sin(y) : 0;
      re[b] = lr - ri; // two real signals in one transform: left in the real part, right in the imaginary part
      im[b] = li + rr;
      re[n - b] = lr + ri;
      im[n - b] = rr - li;
    }
    ifft(re, im);
    return { channels: wide ? [Float32Array.from(re), Float32Array.from(im)] : [Float32Array.from(re)], loop: true, hz: base };
  }

  function tail(out, sr, seconds) {
    const m = Math.min(out.length, Math.round(sr * seconds));
    for (let i = 0; i < m; i++) out[out.length - 1 - i] *= i / m;
    for (let i = 0; i < 16; i++) out[i] *= i / 16;
  }

  function click(out, sr, rnd, level, freq, seconds) {
    const n = Math.min(out.length, Math.round(sr * seconds * 3)), c = new Float32Array(n);
    for (let i = 0; i < n; i++) c[i] = (rnd() * 2 - 1) * Math.exp((-3 * i) / (sr * seconds));
    dsp.filter(c, 'bp', freq, 0.8, sr);
    for (let i = 0; i < n; i++) out[i] += c[i] * level;
  }

  /** Guitars, harps, lutes, basses. */
  function string(p, f0, sr, rnd) {
    const decay = clamp(p.decay * (261.6 / f0) ** (p.fall ?? 0.55), 0.12, 7);
    const out = new Float32Array(Math.ceil(sr * Math.min(decay * 0.72, p.length ?? 2.6)));
    const strings = p.courses || 1;
    for (let c = 0; c < strings; c++) {
      const tmp = new Float32Array(out.length);
      dsp.pluck(tmp, f0 * 2 ** (((c - (strings - 1) / 2) * (p.detune ?? 6)) / 1200), sr, rnd, decay, p.bright ?? 0.5, p.pick ?? 0.2, p.damp);
      const late = Math.round(c * sr * (0.004 + rnd() * 0.006));
      for (let i = late; i < out.length; i++) out[i] += tmp[i - late];
    }
    for (const [f, g, q] of p.body || []) dsp.peak(out, f, g, q, sr);
    if (p.lowpass) dsp.filter(out, 'lp', p.lowpass, 0.6, sr);
    if (p.highpass) dsp.filter(out, 'hp', p.highpass, 0.7, sr);
    if (p.drive) dsp.drive(out, p.drive);
    if (p.noise) {
      let peak = 0;
      for (let i = 0; i < Math.min(out.length, 4000); i++) peak = Math.max(peak, Math.abs(out[i]));
      click(out, sr, rnd, peak * p.noise, p.noiseAt ?? 1900, 0.008);
    }
    tail(out, sr, Math.min(0.25, decay * 0.25));
    return { channels: [out], loop: false, hz: f0 };
  }

  /** Marimba, vibraphone, bells, music box, steel pan. */
  function mallet(p, f0, sr, rnd) {
    const decay = clamp(p.decay * (261.6 / f0) ** (p.fall ?? 0.5), 0.08, 6);
    const longest = Math.max(...p.modes.map((m) => m[2]));
    const out = new Float32Array(Math.ceil(sr * Math.min(p.length ?? 3.2, decay * longest * 0.8)));
    dsp.modal(out, f0, p.modes, decay, sr, rnd, p.spreadModes ?? 0.0006);
    if (p.noise) click(out, sr, rnd, p.noise, p.noiseAt ?? 900, 0.006);
    if (p.lowpass) dsp.filter(out, 'lp', p.lowpass, 0.6, sr);
    if (p.drive) dsp.drive(out, p.drive);
    tail(out, sr, 0.12);
    return { channels: [out], loop: false, hz: f0 };
  }

  /** Soft upright piano: stretched partials, two strings per note, felt hammer. */
  function piano(p, f0, sr, rnd) {
    const decay = clamp(3.6 * (261.6 / f0) ** 0.75, 0.5, 9), stiff = 0.00035 * (f0 / 261.6) ** 0.8, modes = [];
    for (let n = 1; n < 18 && f0 * n < 7500; n++) {
      const level = (Math.abs(Math.sin(n * Math.PI * 0.13)) / n ** (p.slope ?? 1.25)) * Math.exp(-(f0 * n) / (p.soft ?? 2600));
      const ratio = n * Math.sqrt(1 + stiff * n * n), ring = 1 / (1 + 0.32 * (n - 1));
      modes.push([ratio * 0.99985, level * 0.6, ring], [ratio * 1.00025, level * 0.4, ring * 0.6], [ratio, level * 0.5, ring * 0.18]);
    }
    const out = new Float32Array(Math.ceil(sr * Math.min(3.4, decay * 0.7)));
    dsp.modal(out, f0, modes, decay, sr, rnd, 0.00005);
    click(out, sr, rnd, p.noise ?? 0.12, 420, 0.012);
    tail(out, sr, 0.3);
    return { channels: [out], loop: false, hz: f0 };
  }

  /** Electric piano: a bell-like tine over a round fundamental. */
  function tine(p, f0, sr, rnd) {
    const decay = clamp(p.decay * (261.6 / f0) ** 0.45, 0.6, 5), out = new Float32Array(Math.ceil(sr * Math.min(3.2, decay * 0.75)));
    const w = (TAU * f0) / sr, b = p.bark ?? 1.1, start = rnd() * 0.2;
    for (let i = 0; i < out.length; i++) {
      const t = i / sr, a = 0.75 * Math.exp((-6.9 * t) / decay) + 0.25 * Math.exp((-6.9 * t) / (decay * 0.25));
      const index = b * (0.25 + 0.75 * Math.exp(-t * 5.5));
      out[i] = a * Math.sin(w * i + index * Math.sin(w * i + start)) + (p.tine ?? 0.09) * Math.exp(-t * 16) * Math.sin(w * 13.97 * i) * (f0 < 700 ? 1 : 0.4);
    }
    dsp.filter(out, 'lp', 5200, 0.6, sr);
    tail(out, sr, 0.3);
    return { channels: [out], loop: false, hz: f0 };
  }

  /** Any sound recipe as an instrument. Layer frequencies are multiples of the note. */
  function recipe(p, f0, sr, seed) {
    const scale = (v) => (Array.isArray(v) ? v.map((x, i) => (Array.isArray(x) ? [x[0], x[1] * f0] : i < 2 ? x * f0 : x)) : v * f0);
    const layers = p.layers.map((l) => ({ jitter: 0, ...l, freq: l.fixed ? l.freq : scale(l.freq ?? 1) }));
    const r = dsp.render({ ...p, layers, level: -18 }, sr, seed);
    return { channels: r.channels, loop: r.loop, hz: f0 };
  }

  function render(p, midi, sampleRate, seed) {
    const sr = p.rate || sampleRate || 44100, rnd = dsp.random(seed * 977 + midi * 31 + 7), f0 = 440 * 2 ** ((midi - 69) / 12);
    if (p.type === 'drum') {
      const r = dsp.render({ ...p.recipe, level: -18 }, sr, seed);
      return { ...r, hz: f0 };
    }
    const make = { ensemble, string, mallet, piano, tine }[p.type];
    if (!make && p.type !== 'recipe') throw Error('Unknown instrument type ' + p.type);
    const r = make ? make(p, f0, sr, rnd) : recipe(p, f0, sr, seed * 31 + midi);
    if (midi < 58) dsp.presence(r.channels, sr, r.loop, 9);
    if (make) dsp.normalise(r.channels, sr, -18, r.loop);
    return { ...r, sampleRate: sr };
  }
  return { render };
}

// ------------------------------------------------------------------ instruments

/**
 * Playable instruments. DSP parameters plus how notes behave:
 * `env` [attack, release] in seconds, `tone` [dark Hz, bright Hz] follows velocity, `swell` seconds the filter needs to open,
 * `vib` [Hz, cents, delay], `cut` true stops the note at its written end instead of letting it ring,
 * `seat` 0..1 places the voices of a chord from left to right (cheaper than `width`, which makes every note stereo).
 */
export const instruments = {
  // plucked
  nylon: { type: 'string', bright: 0.4, pick: 0.24, decay: 2.3, body: [[115, 4, 1.4], [230, 3, 1.8], [420, 2, 1.5]], lowpass: 5200, noise: 0.12, cut: true, env: [0, 0.12], tone: [1500, 6500] },
  steel: { type: 'string', bright: 0.62, pick: 0.16, decay: 3, body: [[120, 3, 1.4], [240, 2, 2]], lowpass: 7500, noise: 0.14, cut: true, env: [0, 0.12], tone: [1800, 8000] },
  uke: { type: 'string', bright: 0.46, pick: 0.3, decay: 1.1, body: [[310, 5, 1.4], [620, 3, 1.8]], lowpass: 6000, highpass: 160, noise: 0.14, cut: true, env: [0, 0.08], tone: [1900, 7000] },
  tambura: { type: 'string', bright: 0.68, pick: 0.13, decay: 1.3, courses: 2, detune: 7, body: [[430, 5, 1.3], [950, 3, 1.6]], lowpass: 7000, highpass: 170, noise: 0.2, cut: true, env: [0, 0.07], tone: [2000, 7500] },
  lute: { type: 'string', bright: 0.46, pick: 0.2, decay: 1.9, courses: 2, detune: 4, body: [[190, 4, 1.4], [380, 3, 1.6]], lowpass: 5600, noise: 0.14, cut: true, env: [0, 0.14], tone: [1600, 6500] },
  harp: { type: 'string', bright: 0.34, pick: 0.42, decay: 3, body: [[260, 2, 1]], lowpass: 5000, env: [0, 0.4], tone: [1500, 6000] },
  koto: { type: 'string', bright: 0.62, pick: 0.1, decay: 2, body: [[350, 3, 1.3], [800, 3, 1.6]], lowpass: 6500, highpass: 150, noise: 0.22, env: [0, 0.3], tone: [1700, 7000] },
  pizz: { type: 'string', bright: 0.3, pick: 0.34, decay: 0.42, fall: 0.35, body: [[290, 5, 1.2], [560, 3, 1.5]], lowpass: 3800, noise: 0.18, noiseAt: 700, env: [0, 0.1], tone: [1300, 4500] },
  dulcimer: { type: 'string', bright: 0.7, pick: 0.1, decay: 1.9, courses: 3, detune: 5, body: [[500, 3, 1.2]], lowpass: 7500, highpass: 200, noise: 0.25, env: [0, 0.3], tone: [2000, 8000] },
  bass: { type: 'string', bright: 0.3, pick: 0.24, decay: 1.5, fall: 0.4, body: [[90, 3, 1], [700, 3, 1.2]], lowpass: 2600, drive: 0.6, noise: 0.08, noiseAt: 800, cut: true, env: [0, 0.07], tone: [700, 2600], rate: 32000 },
  upright: { type: 'string', bright: 0.2, pick: 0.3, decay: 0.95, fall: 0.35, body: [[75, 3, 1], [190, 4, 1.2], [650, 4, 1.4]], lowpass: 1900, noise: 0.14, noiseAt: 600, cut: true, env: [0, 0.1], tone: [600, 1900], rate: 32000 },
  slap: { type: 'string', bright: 0.6, pick: 0.09, decay: 1, fall: 0.4, body: [[85, 5, 1], [1700, 5, 1.2]], lowpass: 5200, drive: 1, noise: 0.35, noiseAt: 2200, cut: true, env: [0, 0.05], tone: [900, 4800], rate: 32000 },
  // struck
  marimba: { type: 'mallet', modes: [[1, 1, 1], [3.93, 0.26, 0.22], [9.4, 0.06, 0.08]], decay: 0.95, fall: 0.6, noise: 0.25, noiseAt: 700, env: [0, 0.3], tone: [1600, 7000] },
  vibes: { type: 'mallet', modes: [[1, 1, 1], [1.0015, 0.5, 0.9], [4, 0.2, 0.35], [10.1, 0.03, 0.08]], decay: 3, noise: 0.08, env: [0, 0.5], tone: [1600, 6500] },
  xylo: { type: 'mallet', modes: [[1, 1, 1], [3, 0.35, 0.4], [6.1, 0.14, 0.18]], decay: 0.34, noise: 0.35, noiseAt: 1500, env: [0, 0.2], tone: [2200, 8000] },
  glock: { type: 'mallet', modes: [[1, 1, 1], [2.756, 0.28, 0.45], [5.404, 0.08, 0.2]], decay: 1.9, noise: 0.05, noiseAt: 3000, env: [0, 0.4], tone: [2500, 8000] },
  celesta: { type: 'mallet', modes: [[1, 1, 1], [2.001, 0.22, 0.6], [3.98, 0.1, 0.25]], decay: 1.7, noise: 0.06, noiseAt: 1200, env: [0, 0.3], tone: [2000, 7000] },
  kalimba: { type: 'mallet', modes: [[1, 1, 1], [2.02, 0.08, 0.5], [5.8, 0.14, 0.12], [8.9, 0.04, 0.06]], decay: 1.25, noise: 0.3, noiseAt: 500, env: [0, 0.3], tone: [1600, 6500] },
  musicbox: { type: 'mallet', modes: [[1, 1, 1], [1.002, 0.4, 0.8], [3.01, 0.16, 0.5], [6.3, 0.08, 0.2]], decay: 1.8, noise: 0.1, noiseAt: 2600, env: [0, 0.4], tone: [2400, 8000] },
  steelpan: { type: 'mallet', modes: [[1, 1, 1], [1.004, 0.4, 0.8], [2.003, 0.6, 0.75], [2.996, 0.3, 0.5], [4.02, 0.12, 0.35], [5.9, 0.06, 0.2]], decay: 1.15, fall: 0.35, noise: 0.1, noiseAt: 1200, env: [0, 0.2], tone: [1700, 7000] },
  timpani: { type: 'mallet', modes: [[1, 1, 1], [1.5, 0.55, 0.75], [1.98, 0.4, 0.6], [2.44, 0.25, 0.45], [0.86, 0.25, 0.25]], decay: 1.1, fall: 0.2, noise: 0.5, noiseAt: 260, env: [0, 0.4], rate: 32000 },
  piano: { type: 'piano', env: [0, 0.25], cut: true, tone: [900, 5200] },
  rhodes: { type: 'tine', decay: 2.8, env: [0, 0.18], cut: true, tone: [900, 4800] },
  // ensembles and winds (looped)
  pad: { type: 'ensemble', slope: 1.75, spread: 34, width: 0.9, voices: [[0, 1], [1200, 0.18]], top: 6000, rate: 24000, env: [0.5, 1.1], tone: [700, 2600] },
  strings: { type: 'ensemble', slope: 1.05, spread: 26, seat: 0.7, top: 9500, rate: 24000, formants: [[320, 180, 0.5], [900, 500, 0.5], [2600, 900, 0.32]], floor: 0.35, env: [0.22, 0.5], tone: [1300, 5200] },
  spiccato: { type: 'ensemble', slope: 1, spread: 16, seat: 0.45, top: 9500, rate: 24000, formants: [[320, 180, 0.5], [900, 500, 0.6], [2600, 900, 0.45]], floor: 0.35, core: 0.8, env: [0.012, 0.09], tone: [1500, 6000], sustain: [0.25, 0.16] },
  choir: { type: 'ensemble', slope: 0.9, spread: 24, seat: 0.8, top: 6500, rate: 24000, formants: [[620, 200, 1], [1060, 220, 0.55], [2700, 420, 0.12]], floor: 0.05, air: [2600, 1200, 0.01], env: [0.35, 0.8], tone: [1400, 4500] },
  glass: { type: 'ensemble', harmonics: [1, 0.12, 0.4, 0, 0.16, 0, 0, 0.08, 0, 0.04], spread: 9, width: 1, top: 8000, rate: 24000, env: [0.6, 1.4], tone: [1500, 5000] },
  organ: { type: 'ensemble', harmonics: [1, 0.8, 0.35, 0.5, 0, 0.22, 0, 0.2], voices: [[-1200, 0.5], [0, 1]], width: 0, top: 6000, env: [0.02, 0.08], tone: [2000, 5000] },
  accordion: { type: 'ensemble', harmonics: [1, 0.72, 0.62, 0.5, 0.4, 0.3, 0.24, 0.19, 0.14, 0.11, 0.08, 0.06, 0.045, 0.03], voices: [[0, 1, -1], [0, 0.72, 2.4], [-1200, 0.3]], top: 7500, env: [0.035, 0.07], tone: [1500, 4600] },
  squeezebox: { type: 'ensemble', harmonics: [1, 0.7, 0.5, 0.36, 0.26, 0.18, 0.12, 0.08, 0.05], voices: [[0, 1, -1], [0, 0.6, 1.7]], top: 5000, env: [0.025, 0.06], tone: [1200, 3400] },
  clarinet: { type: 'ensemble', harmonics: [1, 0.06, 0.62, 0.08, 0.34, 0.08, 0.17, 0.06, 0.08, 0.04, 0.04], air: [1600, 900, 0.004], top: 7000, env: [0.03, 0.08], tone: [1400, 4200], vib: [5.2, 9, 0.3] },
  flute: { type: 'ensemble', harmonics: [1, 0.42, 0.16, 0.06, 0.03], air: [2100, 1300, 0.012], top: 6500, env: [0.05, 0.1], tone: [1600, 4200], vib: [5, 14, 0.25] },
  recorder: { type: 'ensemble', harmonics: [1, 0.1, 0.28, 0.05, 0.08, 0.02], air: [2600, 1500, 0.01], top: 6500, env: [0.025, 0.07], tone: [1700, 4600], vib: [5.4, 10, 0.3] },
  whistle: { type: 'ensemble', harmonics: [1, 0.05, 0.015], air: [2400, 1200, 0.012], top: 6000, env: [0.04, 0.08], tone: [2500, 5000], vib: [5.8, 22, 0.15] },
  fiddle: { type: 'ensemble', slope: 1, voices: [[-3, 1], [4, 0.6]], formants: [[290, 90, 0.6], [480, 160, 0.7], [1100, 450, 0.55], [2700, 800, 0.35]], floor: 0.3, air: [3000, 1500, 0.004], top: 8000, env: [0.05, 0.1], tone: [1600, 4800], vib: [5.8, 16, 0.2] },
  brass: { type: 'ensemble', harmonics: [1, 0.95, 0.86, 0.72, 0.58, 0.46, 0.36, 0.27, 0.2, 0.15, 0.11, 0.08, 0.06, 0.04], spread: 7, voices: [[-4, 1], [6, 0.66]], core: 0.75, seat: 0.4, top: 7500, rate: 32000, env: [0.035, 0.13], tone: [700, 3600], swell: 0.07 },
  horns: { type: 'ensemble', harmonics: [1, 0.85, 0.6, 0.4, 0.26, 0.16, 0.1, 0.06, 0.035, 0.02], spread: 9, voices: [[-4, 1], [5.7, 0.7]], core: 0.7, seat: 0.5, top: 5000, rate: 24000, env: [0.06, 0.2], tone: [550, 2300], swell: 0.13 },
  tuba: { type: 'ensemble', harmonics: [1, 0.85, 0.6, 0.38, 0.22, 0.12, 0.06, 0.03], spread: 3, core: 0.9, top: 2600, rate: 24000, env: [0.03, 0.08], tone: [420, 1300], swell: 0.05 },
  drone: { type: 'ensemble', harmonics: [1, 0.6, 0.7, 0.45, 0.5, 0.3, 0.32, 0.2, 0.2, 0.12, 0.1, 0.06], voices: [[0, 1], [5, 0.6]], spread: 2, top: 5000, rate: 24000, env: [0.3, 0.5], tone: [900, 2600] },
  // synths
  synthbass: { type: 'recipe', layers: [{ wave: 'saw', freq: 1, unison: [2, 7], hold: 0.7, decay: 0.5, lowpass: [[0, 1900], [0.14, 620], [1, 320]], q: 1.1 }, { wave: 'square', freq: 0.5, hold: 0.7, decay: 0.5, lowpass: 420, volume: 0.5 }], drive: 0.8, cut: true, env: [0, 0.05], tone: [600, 2600], rate: 32000 },
  sub: { type: 'recipe', layers: [{ wave: [1, 0.28, 0.14, 0.05], freq: 1, attack: 0.008, hold: 1.3, decay: 0.7, bend: [2, 0.03] }], drive: 0.7, cut: true, env: [0, 0.09], rate: 24000 },
  lead: { type: 'ensemble', slope: 1, voices: [[-8, 1], [0, 1], [9, 1]], spread: 2.5, width: 0.6, top: 8000, rate: 32000, env: [0.012, 0.12], tone: [1100, 3800], vib: [5.4, 13, 0.25] },
  softlead: { type: 'ensemble', harmonics: [1, 0.3, 0.34, 0.12, 0.14, 0.05, 0.06], voices: [[-4, 1], [5, 0.8]], spread: 2, width: 0.4, top: 6000, rate: 32000, env: [0.02, 0.14], tone: [1200, 3600], vib: [5.2, 14, 0.25] },
  stab: { type: 'recipe', layers: [{ wave: 'saw', freq: 1, unison: [4, 10], width: 0.8, hold: 0.12, decay: 0.45, lowpass: [[0, 900], [0.02, 3600], [0.4, 700]] }], cut: true, env: [0, 0.1], tone: [1400, 5000], rate: 32000 },
  clav: { type: 'string', bright: 0.85, pick: 0.07, decay: 0.9, fall: 0.4, body: [[900, 4, 1.2]], lowpass: 5200, highpass: 180, drive: 0.7, cut: true, env: [0, 0.035], tone: [1300, 5200] },
  chip: { type: 'ensemble', harmonics: [1, 0, 0.33, 0, 0.2, 0, 0.143, 0, 0.11, 0, 0.09, 0, 0.075, 0, 0.06], top: 9000, env: [0.002, 0.03], tone: [3500, 7000], sustain: [0.12, 0.55], vib: [6, 14, 0.25] },
  chipthin: { type: 'ensemble', harmonics: [0.9, 1, 0.75, 0.5, 0.23, 0, 0.13, 0.17, 0.12, 0, 0.09, 0.08], top: 9000, env: [0.002, 0.03], tone: [3000, 6500], sustain: [0.08, 0.35] },
  chipbass: { type: 'ensemble', harmonics: [1, 0, 0.16, 0, 0.07, 0, 0.04, 0, 0.03], top: 6000, env: [0.002, 0.03], rate: 32000 },
};

/** Drum kit lanes: `vol` dB, `pan`, recipe. Two takes of each are rendered and alternated. */
export const drums = {
  kick: { vol: 0, pan: 0, recipe: { layers: [{ freq: [[0, 170], [0.025, 92], [0.11, 53]], decay: 0.3 }, { wave: 'noise', lowpass: 3400, decay: 0.009, volume: 0.35 }], drive: 0.6 } },
  softkick: { vol: 0, pan: 0, recipe: { layers: [{ freq: [[0, 120], [0.03, 74], [0.12, 50]], attack: 0.003, decay: 0.26 }, { wave: 'noise', lowpass: 900, decay: 0.014, volume: 0.3 }], drive: 0.4 } },
  deepkick: { vol: 0, pan: 0, recipe: { layers: [{ freq: [[0, 150], [0.03, 66], [0.2, 45]], decay: 0.55 }, { wave: 'noise', lowpass: 2600, decay: 0.008, volume: 0.25 }], drive: 0.9 } },
  snare: { vol: -2, pan: 0.04, recipe: { layers: [{ wave: 'modal', modes: 'drum', freq: 196, decay: 0.13, volume: 0.8 }, { wave: 'noise', bandpass: 2300, q: 0.45, decay: 0.17, volume: 0.65 }, { wave: 'noise', highpass: 4200, lowpass: 9000, decay: 0.09, volume: 0.18 }] } },
  tightsnare: { vol: -2, pan: 0.04, recipe: { layers: [{ wave: 'modal', modes: 'drum', freq: 235, decay: 0.08, volume: 0.8 }, { wave: 'noise', bandpass: 2600, q: 0.5, decay: 0.1, volume: 0.7 }] } },
  bigsnare: { vol: -2, pan: 0, recipe: { reverb: [0.9, 0.35, 0.3], layers: [{ wave: 'modal', modes: 'drum', freq: 180, decay: 0.16 }, { wave: 'noise', bandpass: 2000, q: 0.45, decay: 0.2, volume: 0.7 }] } },
  march: { vol: -4, pan: 0.1, recipe: { layers: [{ wave: 'modal', modes: 'drum', freq: 220, decay: 0.07, volume: 0.6 }, { wave: 'noise', bandpass: 2800, q: 0.5, decay: 0.11, volume: 0.7, tremolo: [95, 0.4] }] } },
  brush: { vol: -7, pan: 0.1, recipe: { layers: [{ wave: 'noise', bandpass: [2600, 3400], q: 0.5, attack: 0.022, decay: 0.16 }, { wave: 'modal', modes: 'drum', freq: 200, decay: 0.06, volume: 0.25 }] } },
  clap: { vol: -4, pan: -0.06, recipe: { layers: [{ wave: 'noise', bandpass: 1500, q: 0.9, decay: 0.014, repeat: [3, 0.011] }, { at: 0.033, wave: 'noise', bandpass: 1650, q: 0.7, decay: 0.15, volume: 0.7, width: 0.5 }] } },
  snap: { vol: -8, pan: 0.12, recipe: { reverb: [0.5, 0.25], layers: [{ wave: 'noise', bandpass: 2300, q: 2, decay: 0.05 }, { wave: 'modal', modes: 'wood', freq: 1500, decay: 0.03, volume: 0.6 }] } },
  rim: { vol: -8, pan: 0.15, recipe: { layers: [{ wave: 'modal', modes: 'wood', freq: 1650, decay: 0.035 }, { wave: 'modal', modes: 'wood', freq: 480, decay: 0.05, volume: 0.6 }] } },
  hat: { vol: -13, pan: 0.22, recipe: { layers: [{ wave: 'metal', freq: 430, highpass: 6200, lowpass: 11500, decay: 0.05 }, { wave: 'noise', highpass: 7000, lowpass: 12000, decay: 0.035, volume: 0.35 }] } },
  openhat: { vol: -14, pan: 0.22, recipe: { layers: [{ wave: 'metal', freq: 430, highpass: 5600, lowpass: 11000, attack: 0.003, decay: 0.3 }, { wave: 'noise', highpass: 6500, lowpass: 11500, decay: 0.22, volume: 0.3 }] } },
  ride: { vol: -15, pan: 0.3, recipe: { layers: [{ wave: 'metal', freq: 520, bandpass: 6200, q: 0.7, decay: 0.7, volume: 0.7 }, { wave: 'modal', modes: 'metal', freq: 2900, decay: 0.35, volume: 0.12 }, { wave: 'noise', highpass: 6000, lowpass: 10500, decay: 0.03, volume: 0.3 }] } },
  crash: { vol: -13, pan: -0.25, recipe: { layers: [{ wave: 'metal', freq: 380, highpass: 3200, lowpass: 10500, attack: 0.004, decay: 1.7, width: 0.6 }, { wave: 'noise', bandpass: 6000, q: 0.5, attack: 0.004, decay: 1.2, volume: 0.6, width: 0.9 }] } },
  shaker: { vol: -14, pan: -0.28, recipe: { layers: [{ wave: 'noise', bandpass: 6300, q: 0.9, attack: 0.016, decay: 0.05 }] } },
  tamb: { vol: -13, pan: 0.32, recipe: { layers: [{ wave: 'modal', modes: 'metal', freq: 4300, decay: 0.12, volume: 0.35 }, { wave: 'noise', highpass: 6000, lowpass: 11500, attack: 0.004, decay: 0.08, volume: 0.6 }] } },
  cabasa: { vol: -14, pan: 0.35, recipe: { layers: [{ wave: 'noise', bandpass: 5200, q: 1.2, attack: 0.03, decay: 0.045, tremolo: [90, 0.6] }] } },
  tomhi: { vol: -5, pan: 0.2, recipe: { layers: [{ freq: [[0, 230], [0.05, 175], [0.3, 160]], decay: 0.32 }, { wave: 'noise', bandpass: 1200, q: 0.6, decay: 0.03, volume: 0.4 }] } },
  tomlo: { vol: -4, pan: -0.2, recipe: { layers: [{ freq: [[0, 150], [0.06, 108], [0.4, 98]], decay: 0.42 }, { wave: 'noise', bandpass: 900, q: 0.6, decay: 0.035, volume: 0.4 }] } },
  taiko: { vol: 0, pan: -0.08, recipe: { reverb: [1.1, 0.16, 0.5], drive: 0.7, layers: [{ freq: [[0, 128], [0.05, 74], [0.5, 60]], decay: 0.75 }, { wave: 'modal', modes: 'drum', freq: 84, decay: 0.3, volume: 0.35 }, { wave: 'noise', lowpass: 1300, decay: 0.03, volume: 0.6 }] } },
  taikohi: { vol: -5, pan: 0.22, recipe: { reverb: [0.9, 0.16, 0.5], drive: 0.5, layers: [{ freq: [[0, 235], [0.04, 158], [0.4, 140]], decay: 0.36 }, { wave: 'noise', bandpass: 1500, q: 0.6, decay: 0.022, volume: 0.7 }] } },
  frame: { vol: -2, pan: -0.05, recipe: { layers: [{ freq: [[0, 150], [0.04, 96], [0.3, 82]], decay: 0.4 }, { wave: 'modal', modes: 'drum', freq: 98, decay: 0.2, volume: 0.35 }, { wave: 'noise', bandpass: 700, q: 0.6, decay: 0.03, volume: 0.4 }] } },
  frametap: { vol: -8, pan: 0.1, recipe: { layers: [{ wave: 'modal', modes: 'drum', freq: 310, decay: 0.07 }, { wave: 'noise', bandpass: 2400, q: 0.7, decay: 0.03, volume: 0.6 }] } },
  dum: { vol: -1, pan: -0.06, recipe: { drive: 0.4, layers: [{ freq: [[0, 175], [0.03, 112], [0.25, 98]], decay: 0.34 }, { wave: 'noise', lowpass: 1500, decay: 0.012, volume: 0.35 }] } },
  tek: { vol: -7, pan: 0.16, recipe: { layers: [{ wave: 'modal', modes: 'drum', freq: 720, decay: 0.07 }, { wave: 'noise', bandpass: 3000, q: 0.8, decay: 0.03, volume: 0.9 }] } },
  ka: { vol: -10, pan: 0.26, recipe: { layers: [{ wave: 'modal', modes: 'drum', freq: 610, decay: 0.05 }, { wave: 'noise', bandpass: 2400, q: 0.9, decay: 0.025, volume: 0.8 }] } },
  conga: { vol: -5, pan: -0.22, recipe: { layers: [{ freq: [[0, 235], [0.02, 212], [0.3, 206]], decay: 0.26 }, { wave: 'modal', modes: 'drum', freq: 212, decay: 0.12, volume: 0.3 }, { wave: 'noise', bandpass: 1500, q: 0.8, decay: 0.012, volume: 0.4 }] } },
  congahi: { vol: -7, pan: 0.2, recipe: { layers: [{ freq: [[0, 370], [0.02, 330], [0.3, 322]], decay: 0.17 }, { wave: 'noise', bandpass: 2100, q: 0.8, decay: 0.014, volume: 0.6 }] } },
  woodblock: { vol: -10, pan: 0.3, recipe: { layers: [{ wave: 'modal', modes: [[1, 1, 1], [2.4, 0.3, 0.5]], freq: 980, decay: 0.07 }] } },
  woodlow: { vol: -10, pan: -0.3, recipe: { layers: [{ wave: 'modal', modes: [[1, 1, 1], [2.4, 0.3, 0.5]], freq: 690, decay: 0.08 }] } },
  clave: { vol: -10, pan: 0.28, recipe: { layers: [{ wave: 'modal', modes: [[1, 1, 1], [2.7, 0.15, 0.4]], freq: 2050, decay: 0.07 }] } },
  cowbell: { vol: -13, pan: 0.18, recipe: { layers: [{ wave: 'square', freq: 562, decay: 0.16, bandpass: 1300, q: 0.9 }, { wave: 'square', freq: 845, decay: 0.13, bandpass: 1500, q: 0.9, volume: 0.8 }] } },
  agogohi: { vol: -13, pan: 0.3, recipe: { layers: [{ wave: 'modal', modes: [[1, 1, 1], [2.31, 0.4, 0.5], [3.9, 0.2, 0.3]], freq: 1175, decay: 0.22 }] } },
  agogolo: { vol: -13, pan: 0.3, recipe: { layers: [{ wave: 'modal', modes: [[1, 1, 1], [2.31, 0.4, 0.5], [3.9, 0.2, 0.3]], freq: 880, decay: 0.24 }] } },
  triangle: { vol: -18, pan: 0.36, recipe: { layers: [{ wave: 'modal', modes: 'metal', freq: 3900, decay: 1, volume: 0.6 }] } },
  chipkick: { vol: 0, pan: 0, recipe: { layers: [{ wave: 'tri', freq: [[0, 330], [0.05, 90], [0.12, 50]], decay: 0.16 }] } },
  chipsnare: { vol: -4, pan: 0, recipe: { layers: [{ wave: 'chip', freq: [9000, 5000], decay: 0.12, lowpass: 7000 }, { wave: 'tri', freq: [260, 150], decay: 0.07, volume: 0.7 }] } },
  chiphat: { vol: -14, pan: 0.15, recipe: { layers: [{ wave: 'chip', freq: 21000, highpass: 5500, lowpass: 11000, decay: 0.03 }] } },
};

// ------------------------------------------------------------------ theory

export const scales = {
  major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], mixolydian: [0, 2, 4, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11], harmonic: [0, 2, 3, 5, 7, 8, 11], hijaz: [0, 1, 4, 5, 7, 8, 10], phrygian: [0, 1, 3, 5, 7, 8, 10],
};
// semitones from the tonic to the tonic of the major key with the same notes
const RELATIVE = { major: 0, minor: 3, dorian: 10, mixolydian: 5, lydian: 7, harmonic: 3, hijaz: 8, phrygian: 8 };
const PITCH = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QUALITY = {
  '': [0, 4, 7], m: [0, 3, 7], 5: [0, 7], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 69: [0, 4, 7, 9, 14], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14],
  7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], mmaj7: [0, 3, 7, 11], 9: [0, 4, 7, 10, 14], maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14],
  m11: [0, 3, 7, 10, 14, 17], 13: [0, 4, 7, 10, 14, 21], 'maj7#11': [0, 4, 7, 11, 18], '7b9': [0, 4, 7, 10, 13], '7#9': [0, 4, 7, 10, 15], '7b13': [0, 4, 7, 10, 20],
  sus2: [0, 2, 7], sus4: [0, 5, 7], '7sus4': [0, 5, 7, 10], '9sus4': [0, 5, 7, 10, 14], dim: [0, 3, 6], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10], aug: [0, 4, 8], '7#5': [0, 4, 8, 10],
};

/** 'Dm9', 'F#m7b5', 'C/E' ... -> pitch classes. */
export function parseChord(text) {
  const m = /^([A-G])(#|b)?([^/]*)(?:\/([A-G])(#|b)?)?$/.exec(text);
  if (!m || !QUALITY[m[3]]) throw Error('Unknown chord "' + text + '"');
  const shift = (s) => (s === '#' ? 1 : s === 'b' ? -1 : 0);
  const root = (PITCH[m[1]] + shift(m[2]) + 12) % 12;
  return { name: text, root, tones: QUALITY[m[3]], bass: m[4] ? (PITCH[m[4]] + shift(m[5]) + 12) % 12 : root };
}

/** Choose a voicing near the previous one, so chords flow instead of jumping. */
export function voiceChord(chord, count, lo, hi, previous) {
  const weight = (t) => (t === 3 || t === 4 || t === 5 || t === 2 ? 0 : t === 10 || t === 11 || t === 9 ? 1 : t > 12 ? 2 : t === 6 || t === 8 ? 2.5 : t === 7 ? 3 : 4);
  const ranked = [...chord.tones].sort((a, b) => weight(a) - weight(b));
  const chosen = chord.tones.length <= count ? [...chord.tones] : ranked.slice(0, count);
  const pcs = [...new Set(chosen.map((t) => (chord.root + t) % 12))].sort((a, b) => a - b);
  const middle = (lo + hi) / 2;
  let best = null, cost = Infinity;
  for (let start = lo; start <= hi; start++) {
    const at = pcs.indexOf(start % 12);
    if (at < 0) continue;
    const close = [start];
    for (let i = 1; i < count; i++) {
      let next = close[i - 1] + 1;
      while (next % 12 !== pcs[(at + i) % pcs.length]) next++;
      close.push(next);
    }
    const shapes = [close];
    if (count > 3) { // drop the second voice from the top for an open sound
      const open = [...close];
      open[count - 2] -= 12;
      shapes.push(open.sort((a, b) => a - b));
    }
    for (const v of shapes) {
      if (v[0] < lo || v[count - 1] > hi) continue;
      let c = Math.abs(v.reduce((a, b) => a + b, 0) / count - middle) * 0.35;
      if (previous && previous.length === count) for (let i = 0; i < count; i++) c += Math.abs(v[i] - previous[i]);
      for (let i = 1; i < count; i++) {
        const gap = v[i] - v[i - 1];
        if (gap === 1) c += i === count - 1 ? 7 : 2.5;
        if (gap < 4 && v[i - 1] < 50) c += 5;
      }
      if (c < cost) {
        cost = c;
        best = v;
      }
    }
  }
  return best || pcs.map((p) => lo + ((p - lo) % 12 + 12) % 12).sort((a, b) => a - b);
}

/** "5 . [3 4] - | ..." -> timed tokens. Every token of a bar has the same length, brackets split one token. */
export function parsePattern(text) {
  const events = [], bars = text.split('|').map((b) => b.trim()).filter(Boolean);
  let last = null;
  bars.forEach((bar, index) => {
    const tokens = bar.match(/\[[^\]]*\]|\S+/g) || [];
    tokens.forEach((token, i) => {
      const inner = token[0] === '[' ? token.slice(1, -1).trim().split(/\s+/) : [token];
      inner.forEach((t, j) => {
        const len = 1 / tokens.length / inner.length, at = index + (i + j / inner.length) / tokens.length;
        if (t === '.') last = null;
        else if (t === '-') last && (last.len += len);
        else events.push((last = { at, len, token: t }));
      });
    });
  });
  return { bars: bars.length, events };
}

function parseLane(text) {
  const bars = text.replace(/ /g, '').split('|').filter(Boolean), events = [];
  bars.forEach((bar, index) => [...bar].forEach((c, i) => {
    const vel = c === 'x' ? 0.72 : c === 'X' ? 0.95 : c >= '1' && c <= '9' ? +c / 9.5 : 0;
    if (vel) events.push({ at: index + i / bar.length, vel });
  }));
  return { bars: bars.length, events };
}

const memo = new Map();
const cached = (kind, text, make) => {
  const key = kind + text;
  let v = memo.get(key);
  if (!v) memo.set(key, (v = make(text)));
  return v;
};

// ------------------------------------------------------------------ composer

/**
 * Turns a song description into notes, one bar at a time. Pure: same seed, same notes.
 * @param {object} song
 * @param {number} [seed]
 */
export function createComposer(song, seed = 1) {
  const steps = song.steps ?? 16, beat = song.beat ?? 4, swing = song.swing ?? 0.5, unit = song.swingUnit ?? 1;
  const scale = scales[song.scale || 'major'], tonic = parseChord(song.key).root, form = song.form.trim().split(/\s+/);
  const accents = song.accents || (steps === 16 ? [1, 0, 0, 0, 0.6, 0, 0, 0, 0.8, 0, 0, 0, 0.6, 0, 0, 0] : null);
  let x = (seed * 48271) % 2147483647 || 1;
  const rnd = () => ((x = (x * 48271) % 2147483647) - 1) / 2147483646;
  const bell = () => (rnd() + rnd() + rnd() - 1.5) / 1.5; // roughly normal, -1..1
  const voicings = new Map(), sections = new Map();
  let place = 0, bar = 0, count = 0;

  /** 'A2' uses the entry 'A2', or else 'A', or else the entry for all sections. */
  const find = (table, name) => {
    if (table === undefined || typeof table === 'string' || Array.isArray(table)) return table;
    return table[name] ?? table[name[0]] ?? table['*'];
  };
  const byHeat = (value, heat) => {
    if (!Array.isArray(value)) return value;
    let out = value[0][1];
    for (const [from, pattern] of value) if (heat >= from) out = pattern;
    return out;
  };
  function section(name) {
    let s = sections.get(name);
    if (!s) {
      const chords = [];
      const text = find(song.chords, name).split('|').map((b) => b.trim()).filter(Boolean);
      text.forEach((b, i) => {
        const list = b.split(/\s+/);
        list.forEach((c, j) => chords.push({ at: i + j / list.length, len: 1 / list.length, chord: cached('c', c, parseChord) }));
      });
      sections.set(name, (s = { bars: text.length, chords }));
    }
    return s;
  }
  function chordAt(s, at) {
    let found = s.chords[0];
    for (const c of s.chords) if (c.at <= at + 1e-6) found = c;
    return found.chord;
  }
  function warp(frac) {
    if (swing === 0.5) return frac;
    const p = (frac * steps) / (2 * unit), pair = Math.floor(p + 1e-9), r = p - pair;
    return ((pair + (r < 0.5 ? r * 2 * swing : swing + (r - 0.5) * 2 * (1 - swing))) * 2 * unit) / steps;
  }
  const degree = (n, octave) => 12 * (octave + 1) + tonic + 12 * Math.floor(n / 7) + scale[((n % 7) + 7) % 7];

  function next(heat = 0.5, tempo = 1) {
    const name = form[place], s = section(name), following = section(form[(place + 1) % form.length]);
    const seconds = (steps * 60) / (song.bpm * beat * tempo * (1 + (song.push ?? 0) * heat)), notes = [];
    const accent = (frac) => {
      if (!accents) return 0;
      const i = Math.round(frac * steps);
      return Math.abs(i - frac * steps) < 0.02 ? accents[((i % accents.length) + accents.length) % accents.length] : 0;
    };
    const put = (track, at, len, midi, vel, extra) => {
      const frac = at - Math.floor(at), human = track.human ?? 1;
      const t = warp(frac) * seconds + ((track.feel ?? 0) + bell() * 5.5 * human) / 1000 + (extra?.late ?? 0);
      const v = clamp01(vel * (track.vel ?? 0.8) * (0.84 + 0.16 * accent(frac)) * (0.88 + 0.16 * heat) * (1 + bell() * 0.09 * human));
      notes.push({ track, t: Math.max(0, t), dur: len * seconds, midi, vel: v, lane: extra?.lane, seat: extra?.seat ?? 0 });
    };

    for (const track of song.tracks) {
      if (track.on && heat < track.on[0] - 0.12) continue;
      if (track.off && heat > track.off[1] + 0.05) continue;
      if (track.notes || track.copy) melody(track, name, s, heat, put);
      else if (track.comp) comping(track, name, s, heat, put);
      else if (track.bass) bassline(track, name, s, following, heat, put);
      else if (track.beat) beats(track, name, s, heat, put);
    }
    notes.sort((a, b) => a.t - b.t);
    const out = { section: name, bar, index: count++, seconds, notes };
    if (++bar >= s.bars) {
      bar = 0;
      place = (place + 1) % form.length;
    }
    return out;
  }

  function melody(track, name, s, heat, put) {
    const source = track.copy ? song.tracks.find((t) => t.id === track.copy) : track;
    const text = byHeat(find(source.notes, name), heat);
    if (!text) return;
    const p = cached('p', text, parsePattern), here = bar % p.bars, octave = track.oct ?? source.oct ?? 5;
    for (const e of p.events) {
      if (Math.floor(e.at + 1e-9) !== here) continue;
      const m = /^(~?)([#b]?)([1-9])([',]*)([!?*]*)$/.exec(e.token);
      if (!m) throw Error('Bad note "' + e.token + '" in ' + song.name);
      const ups = m[4].split("'").length - 1, downs = m[4].split(',').length - 1;
      const n = +m[3] - 1 + 7 * (ups - downs) + (track.shift ?? 0);
      const midi = degree(n, octave) + (m[2] === '#' ? 1 : m[2] ? -1 : 0);
      const vel = m[5].includes('!') ? 1.15 : m[5].includes('?') ? 0.6 : 0.95 + bell() * 0.04;
      const len = e.len * (track.legato ?? 0.92);
      if (m[1]) put(track, e.at, 0.05 * e.len, degree(n + 1, octave), vel * 0.6, { late: -0.055 });
      if (m[5].includes('*')) {
        const times = Math.max(2, Math.round((e.len * steps) / (track.roll ?? 0.5)));
        for (let i = 0; i < times; i++) put(track, e.at + (e.len * i) / times, len / times, midi, vel * (i ? 0.66 : 1));
      } else put(track, e.at, len, midi, vel);
    }
  }

  function comping(track, name, s, heat, put) {
    const text = byHeat(find(track.comp, name), heat);
    if (!text) return;
    const p = cached('p', text, parsePattern), here = bar % p.bars, [lo, hi] = track.range || [55, 76], voices = track.voices ?? 4;
    const roll = track.strum ?? 0;
    for (const e of p.events) {
      if (Math.floor(e.at + 1e-9) !== here) continue;
      const frac = e.at - here, chord = chordAt(s, bar + frac);
      let v = voicings.get(track);
      if (!v || v.chord !== chord) voicings.set(track, (v = { chord, notes: voiceChord(chord, voices, lo, hi, v?.notes) }));
      const len = e.len * (track.legato ?? 0.9);
      for (const part of e.token.split('+')) {
        const vel = /[XDU!]/.test(part) ? 1.12 : /\?/.test(part) ? 0.6 : 0.88, c = part.replace(/[!?]/g, '');
        if (c === 'b') {
          let root = lo - 12 + ((chord.bass - lo) % 12 + 12) % 12;
          if (root < 36) root += 12;
          put(track, e.at, len, root, vel);
        } else if (/^\d$/.test(c)) {
          const i = +c - 1;
          put(track, e.at, len, v.notes[i % voices] + 12 * Math.floor(i / voices), vel, { seat: seatOf(i % voices, voices) });
        } else {
          const up = c === 'u' || c === 'U', list = up ? [...v.notes].reverse().slice(0, Math.max(3, voices - 1)) : v.notes;
          list.forEach((midi, i) => put(track, e.at, len, midi, (vel * (up ? 0.8 : 1) * (1 - 0.05 * i)) / Math.sqrt(voices / 2.4), { late: i * roll * (0.8 + rnd() * 0.4), seat: seatOf(up ? voices - 1 - i : i, voices) }));
        }
      }
    }
  }

  function bassline(track, name, s, following, heat, put) {
    const text = byHeat(find(track.bass, name), heat);
    if (!text) return;
    const p = cached('p', text, parsePattern), here = bar % p.bars, lo = track.lo ?? 28;
    const low = (pc) => lo + ((pc - lo) % 12 + 12) % 12;
    for (const e of p.events) {
      if (Math.floor(e.at + 1e-9) !== here) continue;
      const frac = e.at - here, chord = chordAt(s, bar + frac), root = low(chord.bass);
      const m = /^([1-9a])([',]*)([!?]*)$/.exec(e.token);
      if (!m) throw Error('Bad bass token "' + e.token + '" in ' + song.name);
      const tone = (list, other) => chord.tones.find((t) => list.includes(t)) ?? other;
      let midi;
      if (m[1] === 'a') { // lean into the next chord
        const end = bar + frac + e.len, target = low((end >= s.bars - 1e-6 ? chordAt(following, 0) : chordAt(s, end)).bass);
        midi = target === root ? root + tone([6, 7, 8], 7) - 12 : target > root ? target - 1 : target + (rnd() < 0.5 ? 1 : 2);
        if (midi < lo - 5) midi += 12;
      } else midi = root + { 1: 0, 2: 2, 3: tone([3, 4, 2, 5], 4), 4: 5, 5: tone([6, 7, 8], 7), 6: 9, 7: tone([9, 10, 11], 10), 8: 12, 9: 14 }[m[1]];
      midi += 12 * (m[2].split("'").length - 1) - 12 * (m[2].split(',').length - 1);
      while (midi < lo - 2) midi += 12;
      put(track, e.at, e.len * (track.legato ?? 0.86), midi, m[3].includes('!') ? 1.12 : m[3].includes('?') ? 0.55 : 0.95);
    }
  }

  function beats(track, name, s, heat, put) {
    const base = byHeat(find(track.beat, name), heat) || {};
    const last = bar === s.bars - 1, fills = track.fill && last && heat >= (track.fillFrom ?? 0.35) ? track.fill : null;
    const lanes = fills ? { ...base, ...fills[(rnd() * fills.length) | 0] } : base;
    for (const [lane, text] of Object.entries(lanes)) {
      if (!text) continue;
      const p = cached('l', text, parseLane), here = bar % p.bars;
      for (const e of p.events) if (Math.floor(e.at + 1e-9) === here) put(track, e.at, 0.05, 60, e.vel * 1.15, { lane, late: lane === 'hat' || lane === 'shaker' ? -0.002 : 0 });
    }
    if (track.crash && bar === 0 && heat > 0.55 && count) put(track, bar, 0.1, 60, 0.5 + heat * 0.25, { lane: track.crash });
  }

  return { next, get key() { return (tonic + RELATIVE[song.scale || 'major']) % 12; }, form, section };
}

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** -1 left, 0 centre, 1 right. Neighbouring voices sit apart. */
const seatOf = (i, n) => (n < 2 ? 0 : n === 2 ? (i ? 1 : -1) : [-1, 1, 0, -0.5, 0.5][i % 5]);
const decibel = (v) => 10 ** (v / 20);

/** 0..1 loudness of a track at an intensity. */
function presence(track, heat) {
  let g = 1;
  if (track.on) g *= clamp01((heat - track.on[0]) / Math.max(0.001, track.on[1] - track.on[0]));
  if (track.off) g *= 1 - clamp01((heat - track.off[0]) / Math.max(0.001, track.off[1] - track.off[0]));
  return g * g * (3 - 2 * g);
}

// ------------------------------------------------------------------ player

/**
 * Plays one song into `out`. Created by audio.js, which also provides the renderer.
 * @param {object} o
 * @param {BaseAudioContext} o.ctx
 * @param {object} o.song
 * @param {AudioNode} o.out
 * @param {(kind: string, args: any[], priority: number) => Promise<object>} o.render
 * @param {(result: object) => AudioBuffer} o.toBuffer
 * @param {boolean} [o.lite] Weak device: thinner chords and a shorter hall.
 */
export function createSongPlayer({ ctx, song, out, render, toBuffer, seed = 1 + ((Math.random() * 1e6) | 0), volume = 1, intensity = 0.5, tempo = 1, offline = false, lite = false }) {
  if (lite) song = { ...song, tracks: song.tracks.map((t) => (t.voices > 3 && instruments[t.inst]?.type === 'ensemble' ? { ...t, voices: 3 } : t)) };
  let heat = intensity, pace = tempo, timer = 0, barTime = 0, stopped = false, started = false, fadeFrom = 0, fadeTime = 0, slack = 0, last = 0;
  const composer = createComposer(song, seed), queue = [], samples = new Map(), playing = new Set();
  const step = 60 / (song.bpm * (song.beat ?? 4));
  const node = (value, to) => {
    const g = ctx.createGain();
    g.gain.value = value;
    if (to) g.connect(to);
    return g;
  };
  // quiet arrangements get a little make-up level, so a calm lobby is calm and not silent
  const lift = () => decibel((song.calm ?? 0) * Math.max(0, 1 - heat / 0.5)), makeup = node(lift(), out);
  const main = node(0, makeup), level = volume * decibel(song.gain ?? 0);

  // one shared hall and one tempo-synced echo
  let hall = null, echo = null;
  const jobs = [];
  if (song.tracks.some((t) => t.verb)) {
    hall = node(1);
    const convolver = ctx.createConvolver(), wet = node(1, main);
    convolver.normalize = false;
    convolver.connect(wet);
    const room = { seconds: 1.7, damp: 0.6, early: 0.3, delay: 0.018, size: 1.5, ...song.room };
    if (lite) room.seconds = Math.min(0.9, room.seconds);
    jobs.push(render('impulse', [room, ctx.sampleRate, 23], 60).then((r) => {
      convolver.buffer = toBuffer(r);
      hall.connect(convolver);
    }));
  }
  if (song.tracks.some((t) => t.echo)) {
    echo = node(1);
    const time = step * (song.echo ?? 3), left = ctx.createDelay(2), right = ctx.createDelay(2), back = node(0.42), dark = ctx.createBiquadFilter();
    left.delayTime.value = right.delayTime.value = Math.min(1.9, time);
    dark.type = 'lowpass';
    dark.frequency.value = 2600;
    dark.Q.value = 0.4;
    echo.connect(dark);
    dark.connect(left);
    left.connect(right);
    right.connect(back);
    back.connect(dark);
    for (const [tap, pan] of [[left, -0.65], [right, 0.65]]) {
      const p = panner(pan);
      tap.connect(p);
      p.connect(main);
      if (hall) p.connect(node(0.25, hall));
    }
  }
  function panner(value) {
    if (!ctx.createStereoPanner) return node(1);
    const p = ctx.createStereoPanner();
    p.pan.value = value;
    return p;
  }

  const strips = new Map();
  for (const track of song.tracks) {
    const input = node(decibel(track.vol ?? 0) * presence(track, heat)), pan = panner(track.pan ?? 0);
    input.connect(pan);
    pan.connect(main);
    if (track.verb) pan.connect(node(track.verb, hall));
    if (track.echo) pan.connect(node(track.echo, echo));
    const strip = { input, pan, lanes: new Map(), seats: new Map(), wobble: null, take: 0 };
    if (track.wobble) { // slow stereo motion, e.g. electric piano or vibraphone motor
      const lfo = ctx.createOscillator(), depth = node(track.wobble[1], pan.pan || input.gain);
      lfo.frequency.value = track.wobble[0];
      lfo.connect(depth);
      lfo.start();
      strip.wobble = lfo;
    }
    strips.set(track, strip);
  }

  // which notes does the song need? Rehearse it silently and order a sample for each
  const needs = new Set(), loads = [];
  const nameOf = (track, lane) => (lane ? 'drum:' + lane : track.inst);
  const rootOf = (spec, midi) => {
    const grid = spec.grid ?? 4;
    return Math.round(midi / grid) * grid;
  };
  function want(track, lane, midi, soon) {
    const name = nameOf(track, lane), spec = lane ? { type: 'drum', recipe: { ...drums[lane]?.recipe } } : instruments[track.inst];
    if (!spec || (lane && !drums[lane])) throw Error('Unknown instrument "' + (lane || track.inst) + '" in ' + song.name);
    const takes = lane ? 2 : 1, root = lane ? 60 : rootOf(spec, midi);
    for (let take = 0; take < takes; take++) {
      const id = name + ':' + root + ':' + take;
      if (needs.has(id)) continue;
      needs.add(id);
      const { layers, env, tone, vib, swell, sustain, cut, vol, pan, seat, ...rest } = spec;
      // drums at the device's own rate: played untransposed they are copied, not resampled
      loads.push(render('note', [layers ? { ...rest, layers } : rest, root, spec.type === 'drum' ? ctx.sampleRate : 44100, take + 1], soon ? 40 : 10).then((r) => {
        if (stopped) return;
        if (!samples.has(name)) samples.set(name, []);
        samples.get(name).push({ root, take, hz: r.hz, loop: r.loop, buffer: toBuffer(r) });
      }).catch(() => {})); // one missing sample does not stop the band
    }
  }
  const total = composer.form.reduce((sum, name) => sum + composer.section(name).bars, 0);
  let since = performance.now();
  async function rehearse(level, bars, soon) {
    const trial = createComposer(song, seed);
    for (let i = 0; i < bars && !stopped; i++) {
      for (const n of trial.next(level).notes) want(n.track, n.lane, n.midi, soon);
      if (offline || performance.now() - since < 3) continue;
      await new Promise((resolve) => setTimeout(resolve, 0)); // a whole song takes 10 to 50 ms, no frame should wait for that
      since = performance.now();
    }
  }
  const ready = rehearse(heat, Math.min(8, total), true).then(async () => {
    const opening = [...jobs, ...loads];
    const rest = (async () => {
      for (const level of [heat, 1, 0.5, 0]) await rehearse(level, total, false);
    })();
    if (offline) await rest;
    else rest.catch(fail);
    await Promise.all(offline ? [...opening, ...loads] : opening);
  });
  /** A mistake in a later part of a hand-written song: say so once and leave quietly. */
  function fail(error) {
    if (stopped) return;
    console.warn('[audio] the song "' + song.name + '" stopped: ' + (error?.message || error));
    stop(0.5);
  }

  const frame = 1 / ctx.sampleRate;
  function strike(n, time) {
    time = Math.ceil(time / frame) * frame;
    const strip = strips.get(n.track), list = samples.get(nameOf(n.track, n.lane));
    if (!list?.length) return;
    let s = null;
    if (n.lane) {
      strip.take++;
      s = list[strip.take % list.length];
    } else for (const c of list) if (!s || Math.abs(c.root - n.midi) < Math.abs(s.root - n.midi)) s = c;
    const inst = n.lane ? null : instruments[n.track.inst], src = ctx.createBufferSource(), amp = ctx.createGain();
    src.buffer = s.buffer;
    src.loop = s.loop;
    const rate = n.lane ? 1 : (440 * 2 ** ((n.midi - 69) / 12 + (Math.random() - 0.5) * 0.005)) / s.hz;
    src.playbackRate.value = rate;
    const loud = 0.15 * n.vel + 0.85 * n.vel * n.vel; // velocity curve
    let head = src;
    if (inst?.tone) {
      const f = ctx.createBiquadFilter(), [dark, light] = inst.tone, open = Math.min(ctx.sampleRate * 0.45, dark * (light / dark) ** (0.2 + 0.8 * n.vel) * (0.8 + 0.35 * heat));
      f.type = 'lowpass';
      f.Q.value = 0.4;
      if (inst.swell) {
        f.frequency.setValueAtTime(open * 0.3, time);
        f.frequency.setTargetAtTime(open, time, inst.swell * 0.5);
      } else f.frequency.value = open;
      src.connect(f);
      head = f;
    }
    head.connect(amp);
    amp.connect(n.lane ? laneInput(strip, n.lane, n.track) : inst.seat && n.seat ? seatInput(strip, n.seat * inst.seat) : strip.input);
    let end;
    if (s.loop) {
      const [attack, release] = inst.env, full = time + attack, off = Math.max(full + 0.005, time + n.dur);
      let held = loud;
      amp.gain.setValueAtTime(0, time);
      amp.gain.linearRampToValueAtTime(loud, full);
      if (inst.sustain) {
        const [fall, rest] = inst.sustain;
        held = loud * (rest + (1 - rest) * Math.exp((full - off) / fall));
        amp.gain.setTargetAtTime(loud * rest, full, fall);
      }
      end = off + release * 1.5;
      letGo(amp.gain, held, off, end);
      src.start(time, Math.random() * s.buffer.duration * 0.95);
    } else {
      amp.gain.setValueAtTime(loud, time);
      end = time + s.buffer.duration / rate;
      if (inst?.cut && time + n.dur < end) {
        end = Math.min(end, time + n.dur + inst.env[1] * 1.5);
        letGo(amp.gain, loud, time + n.dur, end);
      }
      src.start(time);
    }
    if (inst?.vib && n.dur > inst.vib[2]) {
      const [hz, cents, wait] = inst.vib, lfo = ctx.createOscillator(), depth = ctx.createGain();
      lfo.frequency.value = hz * (0.94 + Math.random() * 0.12);
      depth.gain.setValueAtTime(0, time + wait * 0.6);
      depth.gain.linearRampToValueAtTime(rate * (2 ** (cents / 1200) - 1), time + wait * 0.6 + 0.35);
      lfo.connect(depth);
      depth.connect(src.playbackRate);
      lfo.start(time);
      lfo.stop(end);
    }
    src.stop(end + 0.01);
    playing.add(src);
    src.onended = () => {
      playing.delete(src);
      amp.disconnect();
      if (head !== src) head.disconnect();
    };
  }
  /** Release to -52 dB at an exact time, so a voice costs nothing longer than it is heard. */
  function letGo(gain, from, at, end) {
    gain.setValueAtTime(from, at);
    gain.exponentialRampToValueAtTime(from * 0.0025 + 1e-6, end);
  }
  function seatInput(strip, place) {
    const key = Math.round(place * 20) / 20;
    let p = strip.seats.get(key);
    if (!p) {
      p = panner(key);
      p.connect(strip.input);
      strip.seats.set(key, p);
    }
    return p;
  }
  function laneInput(strip, lane, track) {
    let g = strip.lanes.get(lane);
    if (!g) {
      g = node(decibel(drums[lane].vol + (track.mix?.[lane] ?? 0)));
      const p = panner(drums[lane].pan);
      g.connect(p);
      p.connect(strip.input);
      strip.lanes.set(lane, g);
    }
    return g;
  }

  function compose() {
    const b = composer.next(heat, pace);
    for (const n of b.notes) queue.push([barTime + n.t, n]);
    queue.sort((a, c) => a[0] - c[0]);
    barTime += b.seconds;
  }
  function pump() {
    if (stopped || !started || ctx.state === 'suspended') return;
    const now = ctx.currentTime;
    slack = Math.max(slack * 0.995, Math.min(1.2, (now - last) * 1.5)); // after a long frame, write further ahead for a while
    last = now;
    const ahead = globalThis.document?.hidden ? 1.7 : 0.35 + slack;
    if (barTime < now - 0.25) { // the page was frozen: carry on from here instead of racing through the gap
      queue.length = 0;
      barTime = now + 0.05;
    }
    try {
      while (barTime < now + ahead + 0.2) compose();
    } catch (error) {
      return fail(error);
    }
    while (queue.length && queue[0][0] < now + ahead) {
      const [time, n] = queue.shift();
      if (time > now - 0.03) strike(n, Math.max(time, now + 0.003));
    }
  }

  return {
    ready,
    key: composer.key,
    get bytes() {
      let sum = 0;
      for (const list of samples.values()) for (const { buffer: b } of list) sum += b.length * b.numberOfChannels * 4;
      return sum;
    },
    start(fade = 0.5) {
      if (stopped || started) return;
      started = true;
      const now = (last = fadeFrom = ctx.currentTime);
      fadeTime = Math.max(0.02, fade);
      barTime = now + 0.08;
      main.gain.setValueAtTime(0, now);
      main.gain.linearRampToValueAtTime(level, now + fadeTime);
      if (!offline) {
        pump();
        timer = setInterval(pump, 60);
      }
    },
    /** Offline rendering: write every note up to `seconds`. */
    fill(seconds) {
      while (barTime < seconds) compose();
      while (queue.length && queue[0][0] < seconds) {
        const [time, n] = queue.shift();
        strike(n, Math.max(time, ctx.currentTime));
      }
    },
    intensity(value) {
      if (Math.abs(value - heat) < 0.001) return; // games call this every frame
      heat = value;
      makeup.gain.setTargetAtTime(lift(), ctx.currentTime, 0.45);
      for (const [track, strip] of strips) strip.input.gain.setTargetAtTime(decibel(track.vol ?? 0) * presence(track, heat), ctx.currentTime, 0.45);
    },
    tempo(value) {
      pace = value;
    },
    stop,
  };
  /** Fade out, then release everything. */
  function stop(fade = 1) {
    if (stopped) return;
    stopped = true;
    clearInterval(timer);
    const now = ctx.currentTime;
    main.gain.cancelScheduledValues(now);
    main.gain.setValueAtTime(started ? level * clamp01((now - fadeFrom) / fadeTime) : 0, now);
    main.gain.linearRampToValueAtTime(0, now + Math.max(0.02, fade));
    const end = () => {
      for (const src of playing) {
        try {
          src.stop();
        } catch {}
      }
      for (const strip of strips.values()) strip.wobble?.stop();
      main.disconnect();
      makeup.disconnect();
      samples.clear();
    };
    if (offline) return;
    fade > 0 ? setTimeout(end, fade * 1000 + 120) : end();
  }
}

// ------------------------------------------------------------------ songs

/**
 * Preset songs. Plain data: copy one, change it and pass it to `options.music`.
 * Tracks enter and leave with `on: [from, full]` and `off: [from, gone]` on the intensity scale.
 */
export const songs = {
  sunny: {
    name: 'Sunny Arcade', mood: 'bright, bouncy, carefree', bpm: 116, key: 'C', scale: 'major', swing: 0.56, push: 0.05, echo: 3, room: { seconds: 1.1, damp: 0.75 },
    chords: {
      A: 'C | G/B | Am7 | F | C | G/B | F | G7sus4 G7',
      B: 'F | G | Em7 | Am7 | Dm7 | G7 | C | C7',
      C: 'Am7 | Em7 | F | C | Dm7 | Am7 | Bb | G7sus4 G7',
    },
    form: 'A A2 B A2 C A A2 B',
    tracks: [
      { id: 'lead', inst: 'marimba', vol: 6.5, pan: 0.08, verb: 0.16, echo: 0.1, oct: 5, vel: 0.86, notes: {
        A: "5 . 3 5 . 6 5 . | 5 . 2 5 . 6 5 . | 1' . 7 6 . 5 3 . | 4 . 4 6 . 5 4 3 | 5 . 3 5 . 6 5 . | 5 . 2 5 . 6 7 . | 1' . 1' 6 . 5 4 . | 5 - - - . . . .",
        A2: "5 . 3 5 . 6 5 . | 5 . 2 5 . 6 5 . | 1' . 7 6 . 5 3 . | 4 . 4 6 . 5 4 3 | 5 . [3 4] 5 . 6 5 . | 5 . 2 5 . 6 7 . | 1' . 1' 6 . 5 4 . | 5 - 4 3 2 - . .",
        B: "6 - - 1' - - 6 - | 7 - - 2' - - 7 - | 7 - 5 - 3 - 5 - | 6 - - - . . 5 6 | 4 . 4 6 . 1' 6 . | 5 . 7 2' . 4' 2' . | 3' - 1' - 5 - 1' - | b7 - - - . . . .",
        C: ". . 1' . 7 . 6 . | . . 7 . 5 . 3 . | . . 6 . 5 . 4 . | 3 - 5 - - - . . | . . 4' . 3' . 2' . | . . 3' . 1' . 6 . | . . 2' . b7 . 4 . | 5 . 5 . 5 6 7 .",
      } },
      { copy: 'lead', inst: 'glock', shift: 7, vol: -2.5, pan: -0.2, verb: 0.3, on: [0.45, 0.7] },
      { copy: 'lead', inst: 'whistle', vol: -5, pan: 0.2, verb: 0.3, legato: 0.8, on: [0.75, 0.9] },
      { inst: 'harp', vol: -3, pan: -0.3, verb: 0.25, off: [0.45, 0.7], voices: 4, range: [55, 76], comp: '1 . 2 . 3 . 4 . | 1 . 3 . 4 . 3 2' },
      { inst: 'uke', vol: -1, pan: -0.22, verb: 0.1, on: [0.12, 0.35], voices: 4, range: [60, 78], strum: 0.013, legato: 0.75, comp: [[0, 'D . D u . u D .'], [0.5, 'D . D u . u D [. u] | D . D u . u [D u] u']] },
      { inst: 'pad', vol: -12, verb: 0.2, voices: 4, range: [55, 74], legato: 1, comp: 'x - - -' },
      { inst: 'bass', vol: 3, on: [0.15, 0.35], lo: 28, bass: { '*': '1 - . 1 5 - . a', B: '1 . 1 . 5 . 8 5' } },
      { inst: 'brass', vol: -0.5, pan: 0.15, verb: 0.2, on: [0.75, 0.95], voices: 3, range: [60, 77], legato: 0.5, comp: { '*': '. . . x . . x . | . . . x . . . .', B: 'x - - . x - - .' } },
      { vol: 6, verb: 0.05, crash: 'crash', fill: [{ snare: '........4.5.6778', clap: '' }, { tomhi: '........7.7.....', tomlo: '............7.77', clap: '....7...........' }], beat: [
        [0, { shaker: '4.3.5.3.4.3.5.3.' }],
        [0.28, { softkick: '8.......7.......', rim: '....6.......6...', shaker: '4353535343535353' }],
        [0.5, { kick: '8.....5.8.......', clap: '....7.......7...', shaker: '4353535343535353', hat: '..5...5...5...5.' }],
        [0.78, { kick: '8...6...8...6.5.', clap: '....7.......7...', snare: '....5.......5..3', shaker: '4353535343535353', hat: '6.5.6.5.6.5.6.5.', tamb: '....5.......5...', conga: '..5..4.5..5.4.65' }],
      ] },
    ],
  },

  reef: {
    name: 'Reef Mystery', mood: 'deep, glittering, curious', bpm: 80, key: 'D', scale: 'minor', echo: 3, push: 0.08, room: { seconds: 2.6, damp: 0.6, delay: 0.03, size: 2 },
    chords: {
      A: 'Dm9 | Dm9 | Bbmaj7#11 | Bbmaj7#11 | Gm9 | Gm9 | A7sus4 | A7b9',
      B: 'Fmaj9 | C/E | Ebmaj7#11 | Dm9 | Fmaj9 | C/E | Gm9 | A7sus4',
    },
    form: 'A A2 B A2 B2',
    tracks: [
      { id: 'lead', inst: 'vibes', vol: 6, pan: 0.12, verb: 0.35, echo: 0.3, oct: 4, vel: 0.78, feel: 8, wobble: [4.6, 0.25], notes: {
        A: ". . 5 - - - 4 5 | 2' - - - 1' - - - | . . 5 - - - 4 5 | 3' - 2' - - - - - | . . 4 - - - 3 4 | 1' - 7 - 6 - - - | 5 - - - 4 - 2 - | #7 - - - 5 - . .",
        A2: ". . 5 - - - 4 5 | 2' - - - 1' - 5 - | . . 5 - - - 4 5 | 3' - 2' - - - 5 - | . . 4 - - - 3 4 | 1' - 2' - 3' - - - | 2' - - - 1' - 7 - | #7 - - - - - . .",
        B: "3' - - 2' 1' - 7 - | 7 - 5 - 2' - - - | 4' - - 3' 1' - 5 - | 4 - 5 - - - - - | 5 - - 7 1' - 2' - | 3' - 2' - 7 - - - | 6 - 1' - 5 - 4 - | 5 - - - . . . .",
      } },
      { inst: 'glass', vol: -15, verb: 0.4, voices: 4, range: [57, 77], legato: 1.05, comp: 'x - - -' },
      { inst: 'pad', vol: -13.5, verb: 0.2, voices: 3, range: [45, 62], legato: 1.05, comp: 'x - - -' },
      { inst: 'kalimba', vol: -0.5, pan: -0.35, verb: 0.3, echo: 0.35, on: [0.1, 0.3], voices: 5, range: [62, 84], vel: 0.66, comp: { '*': '1 . 3 . 2 . 4 . 3 . 5 . 4 . 2 . | . 3 . 5 . 4 . 2 1 . 3 . 5 . . .', B: '1 3 5 . 4 2 . 3 5 . 4 . 3 . 2 .' } },
      { inst: 'choir', vol: -11, verb: 0.45, on: [0.45, 0.75], voices: 4, range: [57, 76], legato: 1, comp: 'x - - -' },
      { inst: 'sub', vol: 3, on: [0.05, 0.25], lo: 29, bass: [[0, '1 - - - - - . .'], [0.5, '1 - - 1 - - 5 -'], [0.8, '1 . 1 1 . 1 5 .']] },
      { inst: 'spiccato', vol: -0.5, pan: 0.25, verb: 0.2, on: [0.68, 0.9], voices: 3, range: [57, 72], legato: 0.6, comp: '1 1 2 1 3 1 2 1 1 1 2 1 3 2 1 2' },
      { vol: -0.5, verb: 0.35, fill: [{ taikohi: '........4.5.6.78' }, { frame: '7.....4.6.4.6.66' }], beat: [
        [0, { frame: '6...............', shaker: '................|............2.3.' }],
        [0.3, { frame: '7.....4.5.......', shaker: '..3...4...3...4.', triangle: '........4.......|................' }],
        [0.6, { frame: '7.....4.6.....4.', softkick: '7.......6.......', shaker: '3.4.3.4.3.4.3.43', rim: '....5.......5...' }],
        [0.82, { taiko: '8.....5.7..5..5.', softkick: '7...6...7...6...', shaker: '4353435343534353', rim: '....6.......6..3', taikohi: '..4.....4.....4.' }],
      ] },
    ],
  },

  nightmarket: {
    name: 'Neon Night Market', mood: 'late, warm, stylish', bpm: 88, key: 'A', scale: 'minor', swing: 0.59, echo: 3, push: 0.04, room: { seconds: 1.4, damp: 0.7 },
    chords: {
      A: 'Fmaj9 | E7#9 | Am9 | Gm9 C13 | Fmaj9 | E7#9 | Am9 | Am9',
      B: 'Dm9 | G13 | Cmaj9 | Fmaj9 | Dm9 | E7sus4 E7b9 | Am9 | Am9',
    },
    form: 'A A2 B A B2',
    tracks: [
      { id: 'lead', inst: 'koto', vol: 7, pan: 0.15, verb: 0.2, echo: 0.24, oct: 4, vel: 0.82, feel: 10, on: [0.02, 0.1], notes: {
        A: '~5 . . 4 3 . 1 . | . . 7, . 1 . 3 4 | 5 - - - . 4 5 7 | 5 - 4 3 4 - - - | ~5 . . 4 3 . 1 . | . . 7, . 1 . 3 4 | 3 - 1 - 7, - 1 - | . . . . . . . .',
        A2: "~5 . . 4 3 . 1 . | . . 7, . 1 . 3 4 | 5 - - - . 4 5 7 | 1' - 7 5 4 - - - | ~5 . . [4 5] 3 . 1 . | . . 7, . 1 . 3 4 | 3 - 1 - 7, - 1 - | . . . . 1 3 4 [5 7]",
        B: "1' . 7 1' . 7 5 . | 5 . 4 5 . 7 5 4 | 3 - - 4 5 - 7 - | 5 - - - 3 - 1 - | 1' . 7 1' . 3' 1' . | 1' - 5 - #7 - - - | 1' - - - . 5 7 1' | 5 - - - . . . .",
      } },
      { copy: 'lead', inst: 'softlead', vol: -10, pan: -0.15, verb: 0.25, echo: 0.2, legato: 0.85, on: [0.62, 0.8] },
      { inst: 'rhodes', vol: 3, pan: -0.12, verb: 0.16, voices: 4, range: [53, 74], strum: 0.012, legato: 0.95, feel: 12, wobble: [3.4, 0.3], comp: { '*': 'x - - . . x - . | x - - . . . x?', A: 'x - - . . x - . | x - . x - . . .' } },
      { inst: 'pad', vol: -13, verb: 0.25, voices: 4, range: [55, 74], legato: 1, comp: 'x - - -' },
      { inst: 'synthbass', vol: 2.5, on: [0.12, 0.3], lo: 28, feel: 6, bass: { '*': [[0, '1 - - . . . 5 .'], [0.35, '1 - . 1 . . 5 [. a] | 1 - . . 1 . 7 a']], B: '1 - . 1 . 5 . 8 | 1 - . 1 . 5 7 a' } },
      { inst: 'clav', vol: -0.5, pan: 0.32, verb: 0.1, on: [0.6, 0.8], voices: 3, range: [60, 76], legato: 0.4, comp: '. . . x . . x . . x . . x . . x?' },
      { vol: 7.5, verb: 0.08, crash: 'crash', fill: [{ tightsnare: '....8..3.4.67.78' }, { softkick: '8.....3.5.7..6.7', snap: '....6...6...6.6.' }], beat: [
        [0, { snap: '....5.......5...', hat: '4...4...4...4...' }],
        [0.25, { softkick: '8.....3.5.7.....', snap: '....6.......6...', hat: '6.4.6.4.6.4.6.42' }],
        [0.5, { deepkick: '8.....3.5.7.....|8..4..3.5.7...4.', tightsnare: '....8.......8...|....8..2....8.2.', snap: '....5.......5...', hat: '6.4.6.4.6.4.6.42' }],
        [0.8, { deepkick: '8..5..3.5.7..4..', tightsnare: '....8..2.2..8.23', clap: '....6.......6...', hat: '6354635463546354', openhat: '..............5.', shaker: '3.4.3.4.3.4.3.4.', congahi: '..5....5..5..5..' }],
      ] },
    ],
  },

  village: {
    name: 'Village Oro', mood: 'folk dance in seven, warm and proud', bpm: 252, steps: 14, beat: 2, key: 'D', scale: 'hijaz', push: 0.12, echo: 4, room: { seconds: 1, damp: 0.7, early: 0.6 }, accents: [1, 0, 0.3, 0, 0.3, 0, 0.8, 0, 0.3, 0, 0.8, 0, 0.3, 0],
    chords: {
      A: 'D | Cm | D | D | Gm | Cm | D | D',
      B: 'Gm | F | Eb | D | Gm | F | Cm | D',
      C: 'D | D | Cm | D | D | Eb | Cm | D',
    },
    form: 'A A2 B B2 A C A2 B',
    tracks: [
      { id: 'lead', inst: 'accordion', vol: 1.5, pan: 0.1, verb: 0.16, oct: 4, legato: 0.86, vel: 0.82, notes: {
        A: '5 - [5 4] 3 4 5 - | 6 - [5 4] 5 4 3 2 | 3 - [4 3] 2 3 4 3 | 1 - - 1 - 5, - | ~4 - [4 5] 6 - 5 4 | 5 - [4 3] 4 - 2 - | 3 [4 3] 2 1 2 3 2 | 1 - - 1 - . .',
        A2: "5 - [5 4] 3 4 5 - | 6 - [5 4] 5 4 3 2 | 3 - [4 3] 2 3 4 3 | 1 - - 5 - 1' - | ~4 - [4 5] 6 - 5 4 | 5 - [4 3] 4 - 2 - | 3 [4 3] 2 1 2 3 2 | 1 - - 1 - 1 -",
        B: "1' - [7 1'] 2' - 1' 7 | 1' 7 [6 5] 6 - 5 - | 7 - [6 5] 4 5 6 5 | 5 - - 5 - 5 - | 1' - [7 1'] 2' - 1' 7 | 1' 7 [6 5] 6 - 5 - | 4 [5 4] 3 2 3 [4 3] 2 | 1 - - 1 - 1 -",
        C: "1 [2 3] 4 5 - [6 5] 4 | 5 - - [4 5] [4 3] 4 - | [2 3] [4 5] 6 5 - 4 - | [3 4] [3 2] 3 1 - - - | [5 6] [5 4] 5 1' - 7 6 | 7 [6 5] 4 5 - 6 - | 4 [5 4] 3 2 3 [4 3] 2 | 1 - - 1 - . .",
      } },
      { copy: 'lead', inst: 'clarinet', shift: -2, vol: -7, pan: -0.25, verb: 0.2, legato: 0.8, on: [0.4, 0.6] },
      { copy: 'lead', inst: 'fiddle', shift: 7, vol: -7.5, pan: 0.35, verb: 0.25, on: [0.8, 0.95] },
      { inst: 'tambura', vol: 1.5, pan: -0.32, verb: 0.12, voices: 4, range: [55, 74], strum: 0.008, legato: 0.6, comp: [[0, 'x . x x . x .'], [0.45, '. x x . x . [x x]'], [0.75, '. x [x x] . x . [x x]']] },
      { inst: 'squeezebox', vol: -1.5, pan: 0.2, verb: 0.12, on: [0.3, 0.5], voices: 3, range: [57, 72], legato: 0.4, comp: '. x x . x . x' },
      { inst: 'upright', vol: 3, lo: 31, on: [0.05, 0.2], legato: 0.7, bass: [[0, '1 - - 5 - 1 -'], [0.6, '1 - . 5 . 8 a']] },
      { inst: 'horns', vol: -1.5, pan: 0.1, verb: 0.2, on: [0.72, 0.9], voices: 3, range: [50, 66], legato: 0.45, comp: '. x x . x . x' },
      { vol: 1, verb: 0.1, fill: [{ tek: '....6.4.6.5.66' }, { dum: '8...6.7...7.7.', tek: '..5...5.5...55' }], fillFrom: 0.25, beat: [
        [0, { frame: '7.....5...5...', tamb: '..3.3...3...3.' }],
        [0.25, { dum: '8.....7...7...', tek: '....6...5...5.', ka: '..4..3......3.' }],
        [0.6, { dum: '8.....7...7...', tek: '..5.6...6...6.', ka: '.3...3.3.3.3.3', tamb: '..4.5...5...5.', clap: '......6...6...' }],
        [0.82, { taiko: '8.....7...7...', dum: '8..5..7...7..5', tek: '..5.6.4.6.4.6.', ka: '.3.3.3.3.3.3.3', tamb: '4.4.6.4.6.4.6.', clap: '6.....7...7...' }],
      ] },
    ],
  },

  battle: {
    name: 'Banner and Blade', mood: 'heroic, driving, big', bpm: 138, key: 'D', scale: 'minor', push: 0.05, gain: -1, calm: 6, room: { seconds: 2.4, damp: 0.6, size: 2, delay: 0.028 },
    chords: {
      A: 'Dm | Dm | Bb | C | Dm | Dm | Bb C | Dm',
      B: 'F | C | Gm | Dm | Bb | F | Eb | A',
    },
    form: 'A A2 B A2 B2',
    tracks: [
      { id: 'lead', inst: 'horns', vol: -0.5, pan: -0.12, verb: 0.35, oct: 4, vel: 0.84, legato: 0.95, on: [0.18, 0.4], notes: {
        A: "1 - - 1 5 - - - | 4 - 3 - 2 - 1 - | 3 - - 4 6 - - - | 5 - 4 - 3 - 2 - | 1 - - 1 5 - - - | 1' - 7 - 5 - - - | 6 - 5 - 4 - 2 - | 1 - - - - - . .",
        A2: "1 - - 1 5 - - - | 4 - 3 - 2 - 1 - | 3 - - 4 6 - - - | 5 - 6 - 7 - 5 - | 1' - - 1' 5 - - - | 1' - 7 - 5 - - - | 6 - 5 - 4 - 2 - | 1 - - - - - . .",
        B: "5 - - - 3' - - - | 2' - 1' - 7 - - - | 1' - - - 4 - 6 - | 5 - - - - - 4 5 | 6 - - - 1' - 3' - | 5' - - - 3' - - - | 4' - 3' - b2' - 1' - | #7 - - - 5 - . .",
      } },
      { copy: 'lead', inst: 'strings', shift: 7, vol: -8, pan: 0.2, verb: 0.35, on: [0.5, 0.7] },
      { copy: 'lead', inst: 'brass', vol: -8.5, pan: 0.1, verb: 0.25, on: [0.78, 0.92] },
      { inst: 'spiccato', vol: -3, pan: 0.22, verb: 0.22, voices: 4, range: [55, 74], legato: 0.7, vel: 0.74, comp: [[0, '1 . 2 . 3 . 2 .'], [0.35, '1! 2 3 1! 2 3 1! 2 1! 2 3 1! 2 3 4! 3']] },
      { inst: 'spiccato', vol: -5.5, pan: -0.25, verb: 0.2, on: [0.4, 0.6], voices: 3, range: [43, 60], legato: 0.7, comp: '1! 1 1 1! 1 1 1! 1 1! 1 1 1! 1 1 1! 1' },
      { inst: 'choir', vol: -9.5, verb: 0.45, on: [0.55, 0.8], voices: 4, range: [57, 76], legato: 1, comp: 'x - - -' },
      { inst: 'strings', vol: -10, verb: 0.35, off: [0.55, 0.8], voices: 4, range: [52, 72], legato: 1.02, comp: 'x - - -' },
      { inst: 'tuba', vol: 1.5, verb: 0.15, on: [0.3, 0.5], lo: 29, legato: 0.75, bass: [[0, '1 - - - 1 - - -'], [0.6, '1 - . 1 - . 1 - | 1 - . 1 - . 5 a']] },
      { inst: 'timpani', vol: -0.5, verb: 0.3, on: [0.35, 0.6], lo: 38, bass: '1 . . . . . . . | 1 . . . . . 5, 5,' },
      { vol: 0.5, verb: 0.22, crash: 'crash', fill: [{ march: '6.6.6.6.66667777' }, { taiko: '8..7..7.8.7.8.88', taikohi: '..5..5..5.5.6666' }], beat: [
        [0, { taiko: '7.......5.......', frametap: '................' }],
        [0.3, { taiko: '8.....6.7.......', taikohi: '....5.....5..5..', frametap: '..4...4...4...4.' }],
        [0.55, { taiko: '8..6..6.8..6..5.', taikohi: '..5..5.4..5..5.5', march: '....5.......5.33' }],
        [0.8, { taiko: '8..7..7.8..7..7.', taikohi: '.55.55.5.55.5555', march: '6.337.336.337.36', kick: '7...7...7...7...', hat: '..5...5...5...5.' }],
      ] },
    ],
  },

  tournament: {
    name: 'Tournament Day', mood: 'medieval fair, cheerful and brisk', bpm: 98, steps: 12, beat: 6, key: 'D', scale: 'dorian', push: 0.08, room: { seconds: 1.5, damp: 0.65, early: 0.5 }, accents: [1, 0, 0.2, 0, 0.35, 0, 0.8, 0, 0.2, 0, 0.35, 0],
    chords: {
      A: 'Dm | C | Dm | Am | Dm | C | Am | Dm',
      B: 'F | C | Dm | Am | F | C | G Am | Dm',
      C: 'Dm | Dm | G | Dm | F | C | Am | Dm',
    },
    form: 'A A2 B B2 A C B',
    tracks: [
      { id: 'lead', inst: 'recorder', vol: 1.5, pan: 0.1, verb: 0.25, oct: 5, legato: 0.82, vel: 0.8, notes: {
        A: "1 - 2 3 - 4 | 5 - 4 3 - 2 | 1 - 3 5 - 3 | 2 - - 5, - - | 1 - 2 3 - 4 | 5 - 7 5 - 4 | 3 2 1 2 - 7, | 1 - - 1 - .",
        A2: "1 - 2 3 [4 3] 2 | 5 - 4 3 - 2 | 1 - 3 5 [6 5] 3 | 2 - - 5, - - | 1 - 2 3 - 4 | 5 - 7 5 - 4 | 3 2 1 2 - 7, | 1 - - 1 - 1",
        B: "5 - 5 1' - 7 | 7 - 5 4 - - | 1' - 7 6 - 5 | 5 - - 2 - - | 3 - 4 5 - 4 | 3 - 2 1 - 2 | 4 - 6 5 - 2 | 1 - - 1 - .",
        C: "1 1 1 5 - 4 | 3 4 5 1 - - | 4 4 4 1' - 7 | 6 7 6 5 - - | 5 6 5 3 - 1 | 5 4 3 2 - 3 | 5 - 3 2 - 7, | 1 - - 1 - .",
      } },
      { copy: 'lead', inst: 'fiddle', shift: -2, vol: -7.5, pan: -0.28, verb: 0.22, on: [0.45, 0.65] },
      { copy: 'lead', inst: 'dulcimer', vol: -4, pan: 0.3, verb: 0.2, on: [0.25, 0.45] },
      { inst: 'lute', vol: 0, pan: -0.2, verb: 0.18, voices: 4, range: [50, 71], strum: 0.02, comp: { '*': '1 . 2 3 . 2 | 1 . 3 4 . 3', B: 'x . 2 3 4 2 | x . 3 4 . 2' } },
      { inst: 'drone', vol: -9.5, pan: 0, verb: 0.2, on: [0.3, 0.55], oct: 3, legato: 1, notes: '1 - - - - - | - - - - - - | - - - - - - | - - - - - -' },
      { inst: 'upright', vol: 3.5, on: [0.15, 0.35], lo: 33, legato: 0.8, bass: '1 - . 5 - . | 1 - . 1 - a' },
      { inst: 'brass', vol: -4.5, pan: 0.15, verb: 0.3, on: [0.72, 0.9], voices: 3, range: [57, 74], legato: 0.55, comp: { '*': 'x . x x - . | . . . x . x', B: 'x - - x - -' } },
      { vol: 1.5, verb: 0.18, crash: 'tamb', fillFrom: 0.25, fill: [{ march: '6.6.6.66666.' }, { frame: '7...6.7.6.6.', frametap: '..5.5...5.55' }], beat: [
        [0, { frame: '7.....5...3.', tamb: '......3.....' }],
        [0.3, { frame: '8...4.6...4.', frametap: '..4.....4...', tamb: '..3...5...3.' }],
        [0.6, { frame: '8...5.7...5.', frametap: '..5.5...5.55', tamb: '4.3.4.5.3.4.', clap: '......5.....' }],
        [0.82, { taiko: '7.....6.....', frame: '8...5.7...5.', march: '6.445.6.4455', tamb: '4.4.5.6.4.5.', clap: '......6.....' }],
      ] },
    ],
  },

  lounge: {
    name: 'Aisle Seven Bossa', mood: 'easy supermarket bossa with a wink', bpm: 136, steps: 8, beat: 2, key: 'F', scale: 'major', push: 0.06, echo: 3, room: { seconds: 1, damp: 0.75 }, accents: [1, 0.1, 0.5, 0.2, 0.7, 0.1, 0.5, 0.3],
    chords: {
      A: 'Fmaj9 | Fmaj9 | G13 | G13 | Gm9 | C13 | Am7 D7b9 | Gm9 C7b9',
      B: 'Bbmaj9 | Bbmaj9 | Am7 | D7b9 | Gm9 | C13 | Fmaj9 | Cm9 F13',
    },
    form: 'A A2 B A2 B2',
    tracks: [
      { id: 'lead', inst: 'flute', vol: 2.5, pan: 0.14, verb: 0.2, echo: 0.1, oct: 4, vel: 0.78, feel: 14, legato: 0.94, notes: {
        A: '. 5 - 3 - 2 3 - | 5 - - - . . . . | . 6 - 3 - 2 3 - | #4 - - - - . . . | . 4 - 2 - 1 2 - | 3 - - 2 - - 7, - | . 5 - 3 #1 - b7, - | 2 - 4 - b6 - 5 -',
        A2: ". 5 - 3 - 2 3 - | 5 - - 6 5 - . . | . 6 - 3 - 2 3 - | #4 - - - - 3 2 - | . 4 - 2 - 1 2 - | 3 - - 2 - - 7, - | . 5 - 3 #1 - b7, - | 2 - 4 - b2' - 1' -",
        B: "6 - - 5 - - 6 - | 7 - - 6 - - 4 - | 5 - - 3 - - 2 3 | #1 - - - - - b7 - | 6 - - 4 - - 2 4 | 3' - - 2' - - 7 - | 5 - - - - - . . | . 2' - 1' b7 - 6 -",
      } },
      { copy: 'lead', inst: 'vibes', vol: -4, pan: -0.2, verb: 0.25, on: [0.4, 0.65] },
      { inst: 'nylon', vol: 3, pan: -0.18, verb: 0.12, voices: 4, range: [52, 71], strum: 0.006, legato: 0.75, comp: 'x . x . . x . x? | . . x . x? . x .' },
      { inst: 'rhodes', vol: 1.5, pan: 0.24, verb: 0.18, on: [0.3, 0.5], voices: 4, range: [57, 76], legato: 0.9, wobble: [3, 0.25], comp: '. . . x - - . . | x - . . . . x? .' },
      { inst: 'strings', vol: -11, verb: 0.3, on: [0.6, 0.8], voices: 4, range: [60, 79], legato: 1, comp: 'x - - - - - - -' },
      { inst: 'upright', vol: 2.5, lo: 29, legato: 0.85, feel: 4, bass: [[0, '1 - - 5 5 - - 1'], [0.6, '1 - - 5 5 - 7 a']] },
      { vol: 6.5, verb: 0.12, fill: [{ tomhi: '....5.6.', tomlo: '.......6' }, { rim: 'x..xx.xx' }], fillFrom: 0.45, beat: [
        [0, { shaker: '43534353', rim: '5..5..5.|..5..5..' }],
        [0.3, { softkick: '5..34..3', shaker: '43534353', rim: '6..6..6.|..6..6..' }],
        [0.6, { softkick: '6..45..4', brush: '3.4.3.4.', shaker: '43534353', rim: '7..7..7.|..7..7..', triangle: '..4...4.' }],
        [0.82, { softkick: '7..56..5', shaker: '54645464', rim: '7..7..7.|..7..7..', hat: '4.5.4.5.', conga: '..5...6.', congahi: '.4..5...', cabasa: '3.4.3.4.', agogohi: '5....5..', agogolo: '..5.....' }],
      ] },
    ],
  },

  street: {
    name: 'Five-a-side Funk', mood: 'street football, cheeky and tight', bpm: 104, key: 'E', scale: 'dorian', swing: 0.56, push: 0.05, calm: 6, echo: 3, room: { seconds: 0.8, damp: 0.7, early: 0.8 },
    chords: {
      A: 'Em9 | A13 | Em9 | A13',
      B: 'Cmaj9 | Bm7 | Am9 | B7#9',
      C: 'Em7 | Em7 | A9 | A9',
    },
    form: 'A A2 B A2 C C2 B A',
    tracks: [
      { id: 'lead', inst: 'brass', vol: 5.5, pan: 0.1, verb: 0.16, oct: 4, vel: 0.84, legato: 0.8, on: [0.3, 0.5], notes: {
        A: '5 . 5 7 . 5 4 . 3 . 1 . . . . . | . . 6 . 6 5 . 4 5 . 4 . 2 . . . | 5 . 5 7 . 5 4 . 3 . 1 . 3 . 4 . | 5 - - . 4 - . 6, . 1 . . . . . .',
        A2: "5 . 5 7 . 5 4 . 3 . 1 . . . . . | . . 6 . 6 5 . 4 5 . 4 . 2 . . . | 5 . 5 7 . 1' 7 . 5 . 4 . 3 . 4 . | 5 - - . 4 - . 6, . 1 . . . 1! . 1!",
        B: "7 - - 5 - - 3 - 4 - 5 - - - . . | 4 - - 2 - - 7, - 2 - 4 - - - . . | 5 - - 3 - - 1 - 3 - 4 - - - . . | #7, - 2 - 4 - 7 - 5 - - - . . . .",
        C: '1 . . 1 . . . . . . . . . . . . | . . . . . . . . 1 . 3 . 4 . 5 . | 6 . . 6 . . . . . . . . . . . . | . . . . . . . . 5 . 4 . 3 . 1 .',
      } },
      { copy: 'lead', inst: 'flute', shift: 7, vol: -1.5, pan: -0.2, verb: 0.2, legato: 0.7, on: [0.72, 0.88] },
      { inst: 'clav', vol: -0.5, pan: -0.3, verb: 0.08, voices: 3, range: [59, 76], legato: 0.45, comp: { '*': '. . x . . x . x? . . x . x? . x .', C: 'x . x? x . x? x . . x x? . x . x? x' } },
      { inst: 'rhodes', vol: 4, pan: 0.22, verb: 0.14, voices: 4, range: [55, 74], legato: 0.8, comp: { '*': 'x - - . . . x - . . . . . . . .', B: 'x - - - - - . x - - - - . . . .' } },
      { inst: 'slap', vol: -2, on: [0.05, 0.2], oct: 2, legato: 0.75, notes: {
        A: "1! . . 1 . . 5, 7, . 1 . . 7, . 5, 7, | 4,! . . 4, . . 1 3 . 4 . 3 1 . 7, . | 1! . . 1 . . 5, 7, . 1' . 7 5 . 4 3 | 4,! . . 4, . 6, 1 . 3 . 4 . #4 . 5 .",
        B: "b6,! . . b6, . b6, . . b6, . 1 . 3 . 1 . | 5,! . . 5, . 5, . . 5, . 7, . 2 . 7, . | 4,! . . 4, . 4, . . 4, . 1 . 3 . 1 . | 5,! . 5, . 5, . 7, . 2 . 4 . 5 . 7 .",
        C: "1! . . . . . 1 . . 3 . 4 . . . . | 1! . . . . . 1 . 7, . 5, . 7, . . . | 4,! . . . . . 4, . . 6, . 1 . . . . | 4,! . . . . . 4, . 3 . 4 . #4 . 5 .",
      } },
      { inst: 'stab', vol: -1, pan: 0.05, verb: 0.2, on: [0.7, 0.9], voices: 4, range: [57, 76], legato: 0.4, comp: '. . . . . . . . . . . x . . x! . | . . . . . . . . . . x . . x! . .' },
      { vol: 8, verb: 0.07, crash: 'crash', fill: [{ tightsnare: '....8..3..665678' }, { tightsnare: '....8...8.8.8878', kick: '8.8.....7.7.....' }], beat: [
        [0, { rim: '....6.......6...', hat: '6.4.6.4.6.4.6.4.', cabasa: '..3...3...3...3.' }],
        [0.25, { kick: '8..4..5...6.....', tightsnare: '....7..2.2..7..2', hat: '6353635363536353' }],
        [0.5, { kick: '8..4..5...6..4..', tightsnare: '....8..2.2.28..2', hat: '6353635363536353', cowbell: '5...5...5...5...', congahi: '..5....5..5..5..' }],
        [0.8, { kick: '8..5..6...7..5.4', tightsnare: '....8..3.3.38..3', clap: '....6.......6...', hat: '6454645464546454', openhat: '......5.......5.', cowbell: '6..5..5.6..5..5.', agogohi: '6..6....6.6.....', agogolo: '.....6.......66.', tamb: '3535353535353535' }],
      ] },
    ],
  },

  island: {
    name: 'Treasure Island', mood: 'sun, sand and a silly plan', bpm: 104, key: 'G', scale: 'major', swing: 0.54, push: 0.06, echo: 3, room: { seconds: 1, damp: 0.8 },
    chords: {
      A: 'G | Em7 | Am7 | D7 | G | C | D7 | G',
      B: 'C | G | Am7 | Em7 | C | G | A7 | D7',
    },
    form: 'A A2 B A2 B2 A',
    tracks: [
      { id: 'lead', inst: 'steelpan', vol: 7.5, pan: 0.1, verb: 0.2, echo: 0.1, oct: 4, vel: 0.84, notes: {
        A: "5 . 5 3 . 5 . 6 | 5 . 3 . 1 . . . | 6 . 6 4 . 6 . 7 | 6 . 4 . 2 . . . | 5 . 5 1' . 7 . 1' | 6 . 6 1' . 6 . 5 | 4 . 4 6 . 5 . 2 | 1 . 3 . 1 . . .",
        A2: "5 . 5 3 . 5 . 6 | 5 . 3 . 1 . [5 6] [5 3] | 6 . 6 4 . 6 . 7 | 6 . 4 . 2 . [4 5] 6 | 5 . 5 1' . 7 . 1' | 6 . 6 1' . 6 . 5 | 4 . 4 6 . 5 . 2 | 1 . 3 . 1 . . .",
        B: "1' - - 1' - 7 6 - | 5 - - 5 - 3 1 - | 6 - - 6 - 5 4 - | 5 - - - 3 - - - | 1' - - 1' - 7 6 - | 5 - - 5 - 6 7 - | 1' - 7 - 6 - #4 - | 2' - - - . . . .",
      } },
      { copy: 'lead', inst: 'marimba', shift: -2, vol: -1, pan: -0.25, verb: 0.15, on: [0.45, 0.65] },
      { copy: 'lead', inst: 'whistle', shift: 7, vol: -4.5, pan: 0.25, verb: 0.3, legato: 0.75, on: [0.78, 0.92] },
      { inst: 'nylon', vol: 5, pan: -0.28, verb: 0.14, voices: 4, range: [55, 74], strum: 0.01, legato: 0.6, comp: { '*': '. . x . . . x . | . . x . . x x .', B: 'x . x x . x x .' } },
      { inst: 'uke', vol: 1, pan: 0.3, verb: 0.1, on: [0.35, 0.55], voices: 4, range: [62, 80], strum: 0.012, legato: 0.5, comp: '. D . u . D . u' },
      { inst: 'pad', vol: -12.5, verb: 0.2, voices: 4, range: [55, 74], legato: 1, comp: 'x - - -' },
      { inst: 'bass', vol: 5, lo: 28, on: [0.08, 0.28], legato: 0.7, bass: { '*': '1 . . 5 . . 1 . | 1 . . 5 . 5 8 a', B: '1 . . 1 . . 5 .' } },
      { inst: 'brass', vol: 0.5, pan: 0.1, verb: 0.2, on: [0.75, 0.92], voices: 3, range: [60, 77], legato: 0.5, comp: '. . . x . x . . | . . . x . . x .' },
      { vol: 6.5, verb: 0.08, crash: 'crash', fill: [{ tomhi: '........7.77....', tomlo: '............7.77', rim: '....6...........' }, { congahi: '..5.6.5.6.6.6666' }], beat: [
        [0, { shaker: '4.3.5.3.4.3.5.3.', conga: '......5.......6.' }],
        [0.25, { softkick: '8.....6.8.......', shaker: '4353535343535353', conga: '..5...5...5...66', rim: '...6..6.....6...' }],
        [0.55, { kick: '8..5..6.8..5....', rim: '...6..6...6.6...', shaker: '4353535343535353', conga: '..5..5.5..5..566', congahi: '4..4...4....4...', hat: '..5...5...5...5.' }],
        [0.8, { kick: '8...7...8...7...', snare: '...5..5....5..5.', shaker: '5464546454645464', conga: '..6..5.6..6..566', congahi: '5..5..5.5...5.5.', openhat: '..5...5...5...5.', cowbell: '6..5..5.6.5.5...', tamb: '....5.......5...' }],
      ] },
    ],
  },

  chaos: {
    name: 'Comedic Chaos', mood: 'tiptoe, trip, run', bpm: 150, key: 'C', scale: 'harmonic', push: 0.12, echo: 2, room: { seconds: 0.9, damp: 0.7, early: 0.7 },
    chords: {
      A: 'Cm | G7 | Cm | G7 | Cm | Fm | D7 G7 | Cm',
      B: 'Eb | Bb7 | Eb | Eb | Ab | Eb | D7 | G7',
      C: 'Cm | Cm | Fm | Fm | Cm | Cm | G7 | G7',
    },
    form: 'A A2 B A2 C A B2',
    tracks: [
      { id: 'lead', inst: 'clarinet', vol: 6.5, pan: 0.12, verb: 0.16, oct: 4, vel: 0.82, legato: 0.55, notes: {
        A: "1 . 3 . 5 . #4 5 | . 6 5 4 . 2 7, . | 1 . 3 . 5 . #4 5 | 7 . 5 . 2' . . . | 1' . 7 b7 6 . 5 . | 4 . 6 . 1' . 6 . | #4 . 1' . 5 . 7 . | 1' . . 5 1 . . .",
        A2: "1 . 3 . 5 . #4 5 | . 6 5 4 . 2 7, . | 1 . 3 . 5 . #4 5 | 7 . 5 . 2' . [7 1'] 2' | 1' [7 b7] 6 . 5 . #4 5 | 4 . 6 . 1' . 6 . | #4 [5 6] 1' . 5 [6 7] 2' . | 1' . . 5 1 . . .",
        B: "3 . 5 . b7 . 5 . | 4 . 6 . 2' . b7 . | 3' . . 2' 1' . b7 . | 5 . . . . . . . | 1' . 1' 6 . 3 . 6 | b7 . b7 5 . 3 . 5 | 1' . #6 . #4 . 2 . | 5 . 5 . [5 6] [7 1'] 2' .",
        C: "1 . . . . . [7, 1] 2 | 1 . . . 3 . . . | 4 . . . . . [3 4] 5 | 4 . . . 6 . . . | [5 #4] [5 6] 5 . . . . . | [5 #4] [5 6] 5 . 3 . 1 . | 7, . 2 . 4 . 6 . | 5 . 4 . 2 . 7, .",
      } },
      { copy: 'lead', inst: 'xylo', shift: 7, vol: -2.5, pan: -0.2, verb: 0.15, on: [0.35, 0.55] },
      { copy: 'lead', inst: 'pizz', vol: -3, pan: -0.1, verb: 0.15 },
      { copy: 'lead', inst: 'brass', shift: -7, vol: -2, pan: 0.2, verb: 0.15, legato: 0.5, on: [0.78, 0.92] },
      { inst: 'pizz', vol: 3, pan: 0.28, verb: 0.14, voices: 3, range: [55, 71], comp: { '*': '. . x . . . x .', C: '1 . 2 . 3 . 2 .' } },
      { inst: 'squeezebox', vol: 1.5, pan: -0.3, verb: 0.12, on: [0.5, 0.7], voices: 3, range: [58, 74], legato: 0.35, comp: '. . x . . . x .' },
      { inst: 'tuba', vol: 6.5, verb: 0.08, on: [0.15, 0.35], lo: 29, legato: 0.5, bass: { '*': '1 . . . 5, . . . | 1 . . . 5, . 1 a', C: '1 . . . . . . .' } },
      { inst: 'bass', vol: 2, off: [0.2, 0.4], lo: 33, legato: 0.4, bass: '1 . . . 5 . . .' },
      { vol: 5.5, verb: 0.1, crash: 'crash', fillFrom: 0.2, fill: [{ woodblock: '6.6.6.6.6666....', woodlow: '............6666' }, { march: '5555666677778888' }, { tomhi: '8...8...........', tomlo: '........8...8.8.', kick: '' }], beat: [
        [0, { woodblock: '....5.......5...', woodlow: '5.......5.......' }],
        [0.3, { softkick: '7.......7.......', brush: '....6.......6...', woodblock: '..4...4...4...45', triangle: '4...............|................' }],
        [0.6, { kick: '7.......7.....5.', march: '..3.7.3...3.7.33', woodblock: '..5...5...5..55.', woodlow: '5...5...5...5...', hat: '..5...5...5...5.' }],
        [0.82, { kick: '8...6...8...6...', march: '3.4.7.4.3.4.7.44', woodblock: '5.5.5.555.5.5555', cowbell: '......6.......6.', hat: '5.6.5.6.5.6.5.6.', tamb: '..5...5...5...5.' }],
      ] },
    ],
  },

  cozy: {
    name: 'Kettle On', mood: 'soft lobby, warm light', bpm: 76, key: 'G', scale: 'major', swing: 0.57, echo: 3, push: 0.05, room: { seconds: 1.6, damp: 0.75 },
    chords: {
      A: 'Gmaj9 | Em9 | Cmaj9 | D9sus4 | Gmaj9 | Bm7 | Cmaj9 | Am9 D13',
      B: 'Cmaj9 | D13 | Bm7 | Em9 | Am9 | D9sus4 | Gmaj9 | Gmaj9',
    },
    form: 'A A2 B A B2',
    tracks: [
      { id: 'lead', inst: 'piano', vol: 7.5, pan: 0.05, verb: 0.24, echo: 0.1, oct: 5, vel: 0.72, feel: 10, legato: 1, notes: {
        A: '5, - - 3, 2, - - - | . . 1 2 3 - 5 - | 3 - - 2 1 - - - | . . 1 2 5, - - - | 5 - - 3 2 - - - | . . 3 5 7 - 5 - | 6 - - 5 3 - 2 - | 1 - 3 - 3 - - -',
        A2: "5 - - 3 2 - - - | . . 1 2 3 - 5 - | 3 - - 2 1 - [2 1] - | . . 1 2 5, - - - | 5 - - 3 2 - - - | . . 3 5 7 - 1' - | 6 - - 5 3 - 2 - | 1 - 3 - 3 - - -",
        B: '5 - 6 - 7 - - - | 6 - 5 - 3 - - - | 5 - 7, - 2 - - - | 1 - 2 - 7, - - - | 3 - 2 - 1 - 3 - | 2 - - - 1 - 2 - | 7, - - - - - 5, - | 1 - - - . . . .',
      } },
      { copy: 'lead', inst: 'celesta', shift: 7, vol: -0.5, pan: -0.25, verb: 0.35, on: [0.45, 0.7] },
      { inst: 'rhodes', vol: 4, pan: -0.15, verb: 0.2, voices: 4, range: [52, 72], strum: 0.016, legato: 1, feel: 8, wobble: [2.8, 0.25], comp: 'x - - - - - x? - | x - - - . . . .' },
      { inst: 'pad', vol: -14, verb: 0.3, voices: 4, range: [55, 74], legato: 1.05, comp: 'x - - -' },
      { inst: 'kalimba', vol: 4.5, pan: 0.32, verb: 0.25, echo: 0.25, on: [0.25, 0.5], voices: 4, range: [67, 86], vel: 0.6, comp: '. . 1 . 3 . 2 . | . 4 . 3 . . 2 .' },
      { inst: 'upright', vol: 5.5, lo: 28, on: [0.1, 0.3], legato: 0.95, bass: '1 - - . . . 5 - | 1 - - - . . . a' },
      { vol: 5, verb: 0.12, fillFrom: 0.5, fill: [{ brush: '....6..3.4.56.55' }], beat: [
        [0.15, { softkick: '6...............', shaker: '..2...2...2...2.' }],
        [0.35, { softkick: '7.....3.5.......', rim: '....5.......5...', shaker: '3.2.4.2.3.2.4.2.', }],
        [0.65, { softkick: '7.....4.5.6.....', brush: '....7.......7...', hat: '5.3.5.3.5.3.5.32', shaker: '3.2.4.2.3.2.4.2.', snap: '....4.......4...' }],
      ] },
    ],
  },

  pixel: {
    name: 'Pixel Sprint', mood: 'retro console action', bpm: 150, key: 'A', scale: 'minor', push: 0.06, echo: 3, room: { seconds: 0.6, damp: 0.6 },
    chords: {
      A: 'Am | F | C | G | Am | F | Dm | E7',
      B: 'F | G | Am | Am | F | G | C | E7',
    },
    form: 'A A2 B A2 B2',
    tracks: [
      { id: 'lead', inst: 'chip', vol: 5.5, pan: 0.06, verb: 0.08, echo: 0.2, oct: 4, vel: 0.8, legato: 0.85, human: 0.3, notes: {
        A: "1 . 5 . 4 3 . 5 | 1' - 7 . 5 . 3 . | 5 . 7 . 5 3 . 5 | 4 - 2 . 7, . 2 . | 1 . 5 . 4 3 . 5 | 1' - 7 . 5 . 6 . | 4 . 6 . 1' . 6 . | #7 - 5 . 2 . #7, .",
        A2: "1 [. 1] 5 . 4 3 . 5 | 1' - 7 . 5 . [3 5] 7 | 5 . 7 . 5 3 . 5 | 4 - 2 . 7, . [2 4] 5 | 1 [. 1] 5 . 4 3 . 5 | 1' - 7 . 5 . 6 . | 4 . 6 . 1' . 6 . | #7 - 5 . 2' . #7 .",
        B: "6 - - 1' - - 3' - | 2' - - 7 - - 2' - | 3' - 2' - 1' - 5 - | 1' - - - . . . . | 6 - - 1' - - 3' - | 4' - - 2' - - 7 - | 5' - 3' - 7 - 5 - | #7 - - 2' - - #7 -",
      } },
      { copy: 'lead', inst: 'chipthin', shift: -2, vol: -0.5, pan: -0.3, echo: 0.1, legato: 0.6, human: 0.3, on: [0.6, 0.8] },
      { inst: 'chipthin', vol: 1, pan: 0.3, echo: 0.12, voices: 3, range: [62, 78], legato: 0.7, human: 0.2, vel: 0.66, comp: [[0, '1 . 2 . 3 . 2 .'], [0.3, '1 2 3 1 2 3 1 2 1 2 3 1 2 3 2 3']] },
      { inst: 'pad', vol: -12.5, verb: 0.2, off: [0.6, 0.85], voices: 4, range: [55, 74], legato: 1, comp: 'x - - -' },
      { inst: 'chipbass', vol: 2, lo: 33, on: [0.05, 0.2], legato: 0.6, human: 0.3, bass: [[0, '1 . . . 1 . 5 .'], [0.35, '1 . 1 8 . 1 5 a'], [0.75, '1 1 8 1 1 8 5 a']] },
      { vol: 3.5, human: 0.4, crash: 'crash', fill: [{ chipsnare: '....8...6.6.7788' }, { chipsnare: '8..8..8.8.8.8888', chipkick: '' }], beat: [
        [0, { chiphat: '5...4...5...4...' }],
        [0.25, { chipkick: '8.......8.......', chipsnare: '....7.......7...', chiphat: '5.4.5.4.5.4.5.4.' }],
        [0.55, { chipkick: '8.....6.8..5....', chipsnare: '....8.......8..3', chiphat: '6454645464546454' }],
        [0.82, { chipkick: '8...8...8...8.6.', kick: '7...7...7...7...', chipsnare: '....8..4....8.44', chiphat: '6565656565656565', openhat: '..4...4...4...4.' }],
      ] },
    ],
  },

  turbo: {
    name: 'Turbo Horizon', mood: 'race into the sunset', bpm: 128, key: 'E', scale: 'minor', push: 0.06, calm: 6, echo: 3, room: { seconds: 1.7, damp: 0.55 },
    chords: {
      A: 'Em | C | G | D | Em | C | Am | B7sus4 B7',
      B: 'Cmaj7 | D | Em | G/B | Cmaj7 | D | Bm7 | Bm7',
    },
    form: 'A A2 B A2 B2',
    tracks: [
      { id: 'lead', inst: 'lead', vol: -3.5, pan: 0.05, verb: 0.24, echo: 0.24, oct: 4, vel: 0.8, legato: 0.95, on: [0.25, 0.45], notes: {
        A: "5 - - - 3 - 4 5 | 5 - - 3 1 - - - | 7 - - - 5 - 4 3 | 4 - - 2 - - 4 - | 5 - - - 3 - 4 5 | 1' - - 7 5 - - - | 1' - 7 - 4 - 3 - | 1' - - - #7 - - -",
        A2: "5 - - 3 5 - 4 5 | 5 - - 3 1 - - - | 7 - - 5 7 - 1' 7 | 4 - - 2 - - 4 - | 5 - - 3 5 - 4 5 | 1' - - 7 5 - - - | 1' - 7 - 4 - 3 - | 1' - - - #7 - - -",
        B: "5 - 5 1' - 7 5 - | 4 - 4 2' - 1' 7 - | 5 - - 1' - - 3' - | 2' - - 7 - - - - | 5 - 5 1' - 7 5 - | 4 - 4 2' - 4' 2' - | 5' - - - 4' - 2' - | 7 - - - . . . .",
      } },
      { inst: 'stab', vol: -2.5, pan: -0.2, verb: 0.2, echo: 0.22, voices: 4, range: [57, 76], legato: 0.4, vel: 0.7, comp: [[0, '1 . 2 . 3 . 2 .'], [0.35, '1 . 2 3 . 2 4 . 1 . 2 3 . 4 3 2']] },
      { inst: 'pad', vol: -12.5, verb: 0.3, voices: 4, range: [55, 74], legato: 1, comp: 'x - - -' },
      { inst: 'choir', vol: -9.5, verb: 0.4, on: [0.7, 0.9], voices: 4, range: [59, 78], legato: 1, comp: 'x - - -' },
      { inst: 'synthbass', vol: 1.5, lo: 28, legato: 0.75, bass: [[0, '1 . . . 1 . . .'], [0.2, '1 1 1 1 1 1 8 1'], [0.7, '1 [1 1] 8 1 1 [1 1] 8 [5 a]']] },
      { vol: 5.5, verb: 0.1, crash: 'crash', fill: [{ bigsnare: '....8.....8.8.88' }, { tomhi: '........8.88....', tomlo: '............8.88', bigsnare: '....8...........' }], beat: [
        [0, { hat: '..4...4...4...4.' }],
        [0.2, { kick: '8.......8.......', hat: '..5...5...5...5.' }],
        [0.45, { kick: '8...8...8...8...', bigsnare: '....8.......8...', hat: '5.6.5.6.5.6.5.6.' }],
        [0.8, { kick: '8...8...8...8..5', bigsnare: '....8.......8...', clap: '....5.......5...', hat: '6455645564556455', openhat: '..5...5...5...5.', tamb: '4.5.4.5.4.5.4.5.' }],
      ] },
    ],
  },

  haunted: {
    name: 'Candle in the Attic', mood: 'creepy waltz, never quite safe', bpm: 100, steps: 12, beat: 4, key: 'C', scale: 'harmonic', push: 0.1, echo: 4, room: { seconds: 2.8, damp: 0.5, size: 2, delay: 0.03 }, accents: [1, 0, 0.1, 0, 0.5, 0, 0.1, 0, 0.5, 0, 0.1, 0],
    chords: {
      A: 'Cm | Cm | Ab | G7 | Cm | Fm | Dm7b5 G7 | Cm',
      B: 'Ab | Eb | Fm | Cm | Db | Ab | Dm7b5 | G7',
    },
    form: 'A A2 B A B2',
    tracks: [
      { id: 'lead', inst: 'musicbox', vol: 7.5, pan: 0.12, verb: 0.35, echo: 0.2, oct: 5, vel: 0.72, notes: {
        A: "5 - - 3 - 1 | 2 - 3 5 - - | 6 - - 5 - 3 | 2 - - 7, - - | 5 - - 1' - 7 | 6 - 4 1 - - | 4 6 4 5 4 2 | 1 - - - - -",
        B: "1' - - 6 - 3 | 5 - - b7 - 5 | 6 - 5 4 - - | 3 - 2 1 - - | b2 - - 4 - 6 | 1' - - 6 - - | 4 - 6 1' - 6 | 7 - - 5 - 2",
      } },
      { copy: 'lead', inst: 'fiddle', shift: -7, vol: -9, pan: -0.25, verb: 0.4, legato: 1, on: [0.5, 0.7] },
      { inst: 'celesta', vol: 3.5, pan: -0.3, verb: 0.35, echo: 0.2, voices: 3, range: [60, 79], vel: 0.6, comp: '. . 1 . 2 . | . . 2 . 3 .' },
      { inst: 'choir', vol: -11.5, verb: 0.5, on: [0.35, 0.6], voices: 4, range: [55, 74], legato: 1.05, comp: 'x - -' },
      { inst: 'strings', vol: -12.5, verb: 0.35, voices: 3, range: [46, 63], legato: 1.02, comp: 'x - -' },
      { inst: 'pizz', vol: 3.5, pan: 0.25, verb: 0.25, on: [0.15, 0.35], voices: 3, range: [55, 70], comp: '. x x' },
      { inst: 'upright', vol: 6.5, lo: 31, on: [0.1, 0.3], bass: '1 - - | 5 - -' },
      { inst: 'spiccato', vol: -3.5, pan: 0.2, verb: 0.25, on: [0.65, 0.85], voices: 3, range: [55, 72], legato: 0.6, comp: '1 1 2 1 3 1 2 1 3 2 1 2' },
      { vol: -0.5, verb: 0.3, fill: [{ taikohi: '......5.6.77' }], fillFrom: 0.6, beat: [
        [0.3, { frame: '6...........|5.......3...', triangle: '........3...|............' }],
        [0.55, { taiko: '6...........|5.......4...', brush: '....4...4...', frametap: '....3...3..2' }],
        [0.82, { taiko: '8.....5.....|7.....5.5.5.', taikohi: '....5...5..5', brush: '....5...5...', hat: '4.3.4.3.4.3.' }],
      ] },
    ],
  },
};
