/**
 * audio-library.js - the synthesiser behind `audio.define()` and more than a hundred ready-made sounds.
 *
 * Everything here is plain data plus one pure function, so it works in Node, in a worker and on the main thread.
 * Games normally never import this file: `createAudio()` from audio.js already knows every recipe by name.
 * The recipe format is documented in docs/audio.md.
 */

/**
 * The complete DSP code as ONE self-contained function. audio.js stringifies it into a blob worker, so it must
 * never reference anything outside its own body.
 * @returns {{render: Function, impulse: Function, loudness: Function, hz: Function, random: Function, filter: Function,
 *   normalise: Function, modal: Function, pluck: Function, noise: Function, reverb: Function}}
 */
export function synthKernel() {
  const TAU = Math.PI * 2;
  const K = 16; // samples per control block
  const SEMITONES = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const WAVES = ['sine', 'tri', 'saw', 'square', 'pulse', 'table'];
  // Struck materials: [frequency ratio, level, ring time relative to `decay`]
  const MATERIALS = {
    bar: [[1, 1, 1], [2.756, 0.5, 0.5], [5.404, 0.25, 0.25], [8.933, 0.12, 0.12]],
    marimba: [[1, 1, 1], [3.93, 0.28, 0.22], [9.2, 0.09, 0.08]],
    wood: [[1, 1, 1], [1.58, 0.55, 0.7], [2.57, 0.6, 0.5], [3.9, 0.35, 0.35], [5.7, 0.22, 0.22]],
    stone: [[1, 1, 1], [1.83, 0.8, 0.8], [2.91, 0.6, 0.6], [4.37, 0.5, 0.5], [6.1, 0.3, 0.35]],
    glass: [[1, 1, 1], [2.32, 0.6, 0.8], [4.25, 0.45, 0.55], [6.63, 0.3, 0.4], [9.38, 0.15, 0.25]],
    bell: [[0.5, 0.35, 1.3], [1, 1, 1], [1.19, 0.6, 0.8], [1.5, 0.35, 0.6], [2, 0.7, 0.55], [2.53, 0.3, 0.4], [3.01, 0.3, 0.3], [4.1, 0.2, 0.2]],
    metal: [[1, 1, 1], [1.41, 0.8, 0.9], [1.87, 0.7, 0.8], [2.43, 0.7, 0.7], [3.11, 0.55, 0.6], [3.92, 0.5, 0.5], [5.07, 0.4, 0.4], [6.61, 0.25, 0.3]],
    blade: [[1, 0.7, 1], [1.53, 0.8, 0.95], [2.32, 1, 0.9], [2.94, 0.8, 0.75], [3.87, 0.75, 0.65], [5.02, 0.5, 0.5], [6.4, 0.35, 0.4]],
    drum: [[1, 1, 1], [1.594, 0.6, 0.7], [2.136, 0.45, 0.55], [2.653, 0.3, 0.4], [3.156, 0.2, 0.3]],
  };
  // Vocal tract resonances: [Hz, level, q]
  const VOWELS = {
    a: [[800, 1, 7], [1200, 0.6, 8], [2850, 0.16, 12]],
    e: [[480, 1, 7], [1850, 0.4, 10], [2600, 0.18, 12]],
    i: [[300, 1, 7], [2250, 0.3, 12], [3000, 0.16, 12]],
    o: [[470, 1, 7], [830, 0.5, 8], [2700, 0.07, 12]],
    u: [[330, 1, 6], [720, 0.28, 8], [2500, 0.03, 12]],
  };

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  /** Hz from a number or a note name such as 'C4', 'F#3', 'Bb5'. */
  function hz(v) {
    if (typeof v === 'number') return v;
    const m = /^([a-g])(#|b)?(-?\d)$/i.exec(v);
    if (!m) throw Error('Unknown note: ' + v);
    const semi = SEMITONES[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] ? -1 : 0);
    return 440 * 2 ** ((semi + (+m[3] + 1) * 12 - 69) / 12);
  }

  /** Seeded xorshift random in [0, 1). */
  function random(seed) {
    let x = (Math.imul((seed | 0) + 1, 2654435761) >>> 0) || 1;
    const next = () => {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      return (x >>> 0) / 4294967296;
    };
    for (let i = 0; i < 12; i++) next();
    return next;
  }

  /** One value per control block. A number, [from, to, seconds] or [[time, value], ...]. */
  function control(spec, count, dt, span, log, scale) {
    const out = new Float32Array(count);
    if (!Array.isArray(spec)) return out.fill(hz(spec) * scale);
    const pts = Array.isArray(spec[0])
      ? spec.map((p) => [p[0], hz(p[1])])
      : [[0, hz(spec[0])], [spec[2] ?? span, hz(spec[1])]];
    if (pts.length === 1) return out.fill(pts[0][1] * scale);
    for (let k = 0, i = 0; k < count; k++) {
      const t = k * dt;
      while (i < pts.length - 2 && t > pts[i + 1][0]) i++;
      const a = pts[i], b = pts[i + 1];
      const x = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0]), 0, 1) : 1;
      if (log) {
        const lo = Math.max(a[1], 1e-4);
        out[k] = lo * (Math.max(b[1], 1e-4) / lo) ** x * scale;
      } else out[k] = (a[1] + (b[1] - a[1]) * x) * scale;
    }
    return out;
  }

  /** White, pink or brown noise. With `period` the noise repeats exactly, for seamless loops. */
  function noise(n, kind, rnd, period) {
    const out = new Float32Array(n);
    if (period) {
      const src = new Float32Array(period);
      for (let i = 0; i < period; i++) src[i] = rnd() * 2 - 1;
      for (let i = 0; i < n; i++) out[i] = src[i % period];
    } else for (let i = 0; i < n; i++) out[i] = rnd() * 2 - 1;
    if (kind === 'pink') {
      let a = 0, b = 0, c = 0, d = 0, e = 0;
      for (let i = 0; i < n; i++) {
        const w = out[i];
        a = 0.99765 * a + w * 0.099046;
        b = 0.963 * b + w * 0.2965164;
        c = 0.57 * c + w * 1.0526913;
        d = a + b + c + w * 0.1848;
        out[i] = d * 0.22;
        e = d;
      }
      void e;
    } else if (kind === 'brown') {
      let a = 0;
      for (let i = 0; i < n; i++) {
        a = 0.99 * a + out[i] * 0.09;
        out[i] = a * 1.6;
      }
    }
    return out;
  }

  /** Random clicks, `f` per second. */
  function dust(n, f, sr, rnd, period) {
    const out = new Float32Array(n);
    const len = period || n;
    for (let i = 0; i < len; i++) if (rnd() * sr < f[Math.min(f.length - 1, (i / K) | 0)]) out[i] = (rnd() * 2 - 1) * (0.4 + rnd() * 0.6);
    if (period) for (let i = period; i < n; i++) out[i] = out[i - period];
    return out;
  }

  /** Sample-and-hold noise like an old console, clocked at `f` Hz. */
  function chipNoise(n, f, sr, rnd, period) {
    const out = new Float32Array(n);
    let p = 1, v = 0;
    const len = period || n;
    for (let i = 0; i < len; i++) {
      p += f[Math.min(f.length - 1, (i / K) | 0)] / sr;
      if (p >= 1) {
        p -= Math.floor(p);
        v = rnd() > 0.5 ? 1 : -1;
      }
      out[i] = v;
    }
    if (period) for (let i = period; i < n; i++) out[i] = out[i - period];
    return out;
  }

  function blep(p, d) {
    if (p < d) {
      p /= d;
      return p + p - p * p - 1;
    }
    if (p > 1 - d) {
      p = (p - 1) / d;
      return p * p + p + p + 1;
    }
    return 0;
  }

  /** A single-cycle table from a list of harmonic levels. */
  function harmonicTable(list, top, sr) {
    const size = 2048, t = new Float32Array(size + 1);
    let peak = 0;
    for (let h = 0; h < list.length; h++) {
      if (!list[h] || top * (h + 1) > sr * 0.45) continue;
      const w = (TAU * (h + 1)) / size;
      for (let i = 0; i < size; i++) t[i] += Math.sin(w * i) * list[h];
    }
    for (let i = 0; i < size; i++) peak = Math.max(peak, Math.abs(t[i]));
    for (let i = 0; i < size; i++) t[i] /= peak || 1;
    t[size] = t[0];
    return t;
  }

  /** Band-limited oscillator with optional phase modulation. Adds into `out`. */
  function tone(out, kind, f, mul, sr, phase, ratio, index, pw, table, level) {
    const n = out.length, wave = WAVES.indexOf(kind);
    let p = phase, m = 0;
    for (let i = 0, k = 0; i < n; k++) {
      let inc = (f[k] * mul) / sr;
      const step = ((f[k + 1] * mul) / sr - inc) / K;
      let idx = index ? index[k] : 0;
      const di = index ? (index[k + 1] - idx) / K : 0;
      const end = Math.min(n, i + K);
      for (; i < end; i++) {
        let s;
        if (wave === 0) s = Math.sin(TAU * p + (index ? idx * Math.sin(TAU * m) : 0));
        else {
          let q = p;
          if (index) {
            q += (idx * Math.sin(TAU * m)) / TAU;
            q -= Math.floor(q);
          }
          if (wave === 1) s = 4 * Math.abs(q - 0.5) - 1;
          else if (wave === 2) s = 1 - 2 * q + blep(q, inc);
          else if (wave === 5) {
            const x = q * 2048, j = x | 0;
            s = table[j] + (table[j + 1] - table[j]) * (x - j);
          } else {
            let r = q + 1 - pw;
            if (r >= 1) r -= 1;
            s = (q < pw ? 1 : -1) - blep(q, inc) + blep(r, inc) - (2 * pw - 1);
            s *= 0.8;
          }
        }
        out[i] += s * level;
        p += inc;
        if (p >= 1) p -= Math.floor(p);
        if (index) {
          m += inc * ratio;
          if (m >= 1) m -= Math.floor(m);
          idx += di;
        }
        inc += step;
      }
    }
  }

  /** Six clashing squares, the classic recipe for cymbals and metal sheets. */
  function clash(out, f, sr, rnd, period) {
    const ratios = [1, 1.4827, 1.8003, 2.546, 2.6303, 3.8967];
    for (const r of ratios) {
      let freq = f * r;
      if (period) freq = (Math.max(1, Math.round((freq * period) / sr)) * sr) / period;
      const inc = freq / sr;
      let p = rnd();
      for (let i = 0; i < out.length; i++) {
        out[i] += ((p < 0.5 ? 1 : -1) - blep(p, inc) + blep(p < 0.5 ? p + 0.5 : p - 0.5, inc)) * 0.17;
        p += inc;
        if (p >= 1) p -= 1;
      }
    }
  }

  /** Struck resonator: a sum of ringing modes. */
  function modal(out, f, modes, decay, sr, rnd, spread) {
    for (const [ratio, level, ring] of modes) {
      const freq = f * ratio * (1 + (rnd() * 2 - 1) * spread);
      if (freq > sr * 0.45) continue;
      const w = (TAU * freq) / sr;
      const r = Math.exp(-6.91 / Math.max(0.002, decay * ring) / sr);
      const g = level * (1 + (rnd() * 2 - 1) * 0.3);
      const c = 2 * r * Math.cos(w), d = r * r;
      let y1 = 0, y2 = (-g * Math.sin(w)) / r;
      for (let i = 0; i < out.length; i++) {
        const y = c * y1 - d * y2;
        y2 = y1;
        y1 = y;
        out[i] += y;
      }
    }
  }

  /** Karplus-Strong string. `bright` 0..1 is the pick, `pick` its position, `decay` the ring time. */
  function pluck(out, f, sr, rnd, decay, bright, pick, damp) {
    const w = (TAU * f) / sr;
    const d = damp ?? 0.5 - 0.42 * bright;
    // phase delay of the damping filter at the fundamental, so the string stays in tune
    const lag = Math.atan2(d * Math.sin(w), 1 - d + d * Math.cos(w)) / w;
    const total = sr / f - lag;
    let size = Math.floor(total - 0.1);
    const frac = total - size;
    const c = (1 - frac) / (1 + frac);
    const loss = Math.sqrt((1 - d) ** 2 + d * d + 2 * d * (1 - d) * Math.cos(w));
    const g = Math.min(0.99999, 10 ** ((-3 * (sr / f)) / (decay * sr)) / loss);
    size = Math.max(2, size);
    const line = new Float32Array(size), burst = new Float32Array(size);
    const soft = 0.12 + 0.88 * bright;
    let lp = 0, mean = 0;
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < size; i++) {
      if (!pass) burst[i] = rnd() * 2 - 1;
      lp += (burst[i] - lp) * soft;
      if (pass) burst[i] = lp;
    }
    const gap = Math.max(1, Math.round(size * pick));
    for (let i = 0; i < size; i++) {
      line[i] = burst[i] - burst[(i - gap + size) % size];
      mean += line[i] / size;
    }
    for (let i = 0; i < size; i++) line[i] -= mean;
    let at = 0, last = 0, ax = 0, ay = 0;
    for (let i = 0; i < out.length; i++) {
      const x = line[at];
      const y = ((1 - d) * x + d * last) * g;
      last = x;
      const z = c * y + ax - c * ay;
      ax = y;
      ay = z;
      line[at] = z;
      if (++at >= size) at = 0;
      out[i] += x;
    }
  }

  /** State-variable filter in place. type: 'lp' | 'hp' | 'bp'. `cut` is a control curve or a number. */
  function filter(buf, type, cut, q, sr) {
    const curve = typeof cut !== 'number', k = 1 / Math.max(0.3, q);
    let s1 = 0, s2 = 0, a1 = 0, a2 = 0, a3 = 0, was = -1;
    for (let i = 0, b = 0; i < buf.length; b++) {
      const fc = curve ? cut[Math.min(b, cut.length - 1)] : cut;
      if (fc !== was) {
        const g = Math.tan(Math.PI * clamp(fc / sr, 0.0002, 0.47));
        a1 = 1 / (1 + g * (g + k));
        a2 = g * a1;
        a3 = g * a2;
        was = fc;
      }
      const end = Math.min(buf.length, i + K);
      if (type === 'lp') for (; i < end; i++) {
        const v3 = buf[i] - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3;
        s1 = 2 * v1 - s1;
        s2 = 2 * v2 - s2;
        buf[i] = v2;
      } else if (type === 'bp') for (; i < end; i++) {
        const v3 = buf[i] - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3;
        s1 = 2 * v1 - s1;
        s2 = 2 * v2 - s2;
        buf[i] = v1 * k;
      } else for (; i < end; i++) {
        const v0 = buf[i], v3 = v0 - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3;
        s1 = 2 * v1 - s1;
        s2 = 2 * v2 - s2;
        buf[i] = v0 - k * v1 - v2;
      }
    }
    return buf;
  }

  /** Bell-shaped equaliser in place. */
  function peak(buf, f, gainDb, q, sr) {
    const A = 10 ** (gainDb / 40), k = 1 / (q * A), g = Math.tan(Math.PI * clamp(f / sr, 0.0002, 0.47));
    const a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2, m = k * (A * A - 1);
    let s1 = 0, s2 = 0;
    for (let i = 0; i < buf.length; i++) {
      const v0 = buf[i], v3 = v0 - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3;
      s1 = 2 * v1 - s1;
      s2 = 2 * v2 - s2;
      buf[i] = v0 + m * v1;
    }
    return buf;
  }

  function vowel(buf, name, size, sr) {
    const out = new Float32Array(buf.length);
    for (const [f, level, q] of VOWELS[name] || VOWELS.a) {
      const band = filter(buf.slice(), 'bp', f * size, q, sr);
      for (let i = 0; i < out.length; i++) out[i] += band[i] * level;
    }
    return out;
  }

  function drive(buf, amount) {
    const g = 1 + amount, norm = 1 / Math.tanh(g);
    for (let i = 0; i < buf.length; i++) buf[i] = Math.tanh(buf[i] * g) * norm;
  }

  function crush(buf, bits, rate, sr) {
    const levels = 2 ** (bits - 1), inc = Math.min(1, rate / sr);
    let p = 1, held = 0;
    for (let i = 0; i < buf.length; i++) {
      p += inc;
      if (p >= 1) {
        p -= 1;
        held = Math.round(buf[i] * levels) / levels;
      }
      buf[i] = held;
    }
  }

  /** Slow random curve around 0 (-1..1), periodic when `lock` snaps its partials. */
  function drift(count, dt, rate, rnd, lock) {
    const out = new Float32Array(count);
    for (let j = 0; j < 4; j++) {
      const f = lock(rate * (0.5 + j * 0.45 + rnd() * 0.3)), p = rnd() * TAU, g = 0.45 / (1 + j * 0.35);
      for (let k = 0; k < count; k++) out[k] += Math.sin(TAU * f * k * dt + p) * g;
    }
    return out;
  }

  /** Render one trigger of one layer. */
  function voice(l, ev, sr, rnd, period, warm) {
    const kind = l.wave ?? 'sine';
    const ringing = kind === 'modal' || kind === 'pluck';
    const noisy = kind === 'noise' || kind === 'pink' || kind === 'brown' || kind === 'chip' || kind === 'dust' || kind === 'metal';
    const attack = Math.max(0, l.attack ?? 0.001);
    const hold = (l.hold ?? 0) + (ev.hold ?? 0);
    const decay = Math.max(0.004, l.decay ?? (ringing ? 0.5 : 0.2));
    const span = attack + hold + decay;
    const n = period ? period + warm : Math.max(2 * K, Math.ceil(span * sr));
    const count = Math.ceil(n / K) + 2, dt = K / sr;
    const lock = period ? (f) => (Math.max(1, Math.round((f * period) / sr)) * sr) / period : (f) => f;
    const jitter = l.jitter ?? (ev.note !== undefined ? 0.001 : 0.012); // written notes stay in tune, noises may wander
    const shift = (ev.freq ?? 1) * (1 + (rnd() * 2 - 1) * jitter);

    let freq = ev.note ?? l.freq ?? 440;
    if (period && Array.isArray(freq)) freq = Array.isArray(freq[0]) ? freq[0][1] : freq[0];
    const f = control(freq, count, dt, span, true, shift);
    if (l.bend) for (let k = 0; k < count; k++) f[k] *= 2 ** ((l.bend[0] / 12) * Math.max(0, 1 - (k * dt) / l.bend[1]) ** 2);
    if (l.vibrato) {
      const rate = lock(l.vibrato[0]), wait = l.vibrato[2] ?? 0, start = rnd() * TAU * (period ? 1 : 0.2);
      for (let k = 0; k < count; k++) {
        const t = k * dt;
        const amount = wait ? clamp((t - wait) / 0.15, 0, 1) : 1;
        f[k] *= 2 ** ((l.vibrato[1] / 12) * amount * Math.sin(TAU * rate * t + start));
      }
    }

    // a loop must hold a whole number of cycles, counted with the vibrato included
    let centre = f[0];
    if (period) {
      centre = 0;
      for (let k = 0; k < period / K; k++) centre += (f[k] * K) / period;
    }

    const uni = Array.isArray(l.unison) ? l.unison[0] : l.unison ?? 1;
    const cents = Array.isArray(l.unison) ? l.unison[1] : 12;
    const width = l.scatter ? 0 : l.width ?? 0;
    const two = width > 0 && (uni > 1 || (noisy && kind !== 'metal'));
    let a = new Float32Array(n), b = two ? new Float32Array(n) : null;

    if (noisy) {
      const make = () => {
        if (kind === 'chip') return chipNoise(n, f, sr, rnd, period);
        if (kind === 'dust') return dust(n, f, sr, rnd, period);
        if (kind === 'metal') {
          const out = new Float32Array(n);
          clash(out, f[0], sr, rnd, period);
          return out;
        }
        return noise(n, kind, rnd, period);
      };
      a = make();
      if (two) {
        const other = make(), c = Math.cos((width * Math.PI) / 4), s = Math.sin((width * Math.PI) / 4);
        b = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          const x = a[i], y = other[i];
          a[i] = c * x + s * y;
          b[i] = c * x - s * y;
        }
      }
    } else if (kind === 'modal') {
      const modes = Array.isArray(l.modes) ? l.modes : MATERIALS[l.modes || 'bar'];
      if (!modes) throw Error('Unknown material: ' + l.modes);
      modal(a, f[0], modes, decay, sr, rnd, l.spread ?? 0.012);
    } else if (kind === 'pluck') {
      pluck(a, f[0], sr, rnd, decay, l.bright ?? 0.5, l.pick ?? 0.18, l.damp);
    } else {
      const table = Array.isArray(kind) ? harmonicTable(kind, f[0], sr) : null;
      const name = table ? 'table' : kind;
      if (!WAVES.includes(name)) throw Error('Unknown wave: ' + kind);
      const index = l.fm ? control(l.fm[1], count, dt, span, true, 1) : null;
      const tmp = two ? new Float32Array(n) : a;
      for (let u = 0; u < uni; u++) {
        const x = uni > 1 ? (2 * u) / (uni - 1) - 1 : 0;
        let mul = 2 ** (((x + (uni > 1 ? (rnd() - 0.5) * 0.3 : 0)) * cents) / 1200);
        let ratio = l.fm ? l.fm[0] : 1;
        if (period) {
          const base = lock(centre * mul);
          ratio = lock(centre * mul * ratio) / base;
          mul = base / centre;
        }
        const phase = uni > 1 || period ? rnd() : kind === 'tri' ? 0.25 : kind === 'saw' ? 0.5 : 0;
        if (two) tmp.fill(0);
        tone(tmp, name, f, mul, sr, phase, ratio, index, l.duty ?? (kind === 'pulse' ? 0.25 : 0.5), table, 1 / Math.sqrt(uni));
        if (two) {
          const angle = ((x * width + 1) * Math.PI) / 4, gl = Math.cos(angle) * 1.414, gr = Math.sin(angle) * 1.414;
          for (let i = 0; i < n; i++) {
            a[i] += tmp[i] * gl;
            b[i] += tmp[i] * gr;
          }
        }
      }
    }

    const wander = l.wander ? drift(count, dt, l.wander[0], rnd, lock) : null;
    const cutoff = (spec) => {
      const c = control(period && Array.isArray(spec) && !Array.isArray(spec[0]) ? spec[0] : spec, count, dt, span, true, l.track ? shift : 1);
      if (wander) for (let k = 0; k < count; k++) c[k] *= 2 ** (wander[k] * l.wander[1]);
      return c;
    };
    const q = l.q ?? 0.71;
    for (const buf of two ? [a, b] : [a]) {
      if (l.vowel) buf.set(vowel(buf, l.vowel, l.throat ? l.throat * (0.9 + rnd() * 0.2) : 1, sr));
      if (l.bandpass) filter(buf, 'bp', cutoff(l.bandpass), l.q ?? 1.5, sr);
      if (l.highpass) filter(buf, 'hp', cutoff(l.highpass), 0.71, sr);
      if (l.lowpass) {
        const c = cutoff(l.lowpass);
        filter(buf, 'lp', c, q, sr);
        if (l.steep) filter(buf, 'lp', c, 0.71, sr);
      }
      if (l.drive) drive(buf, l.drive);
      if (l.crush) crush(buf, l.crush[0], l.crush[1], sr);
    }

    // amplitude: attack, hold, decay (or flat for loops) x volume curve x tremolo
    const amp = control(l.volume ?? 1, count, dt, span, false, ev.vel);
    const curve = l.curve ?? 5.5, floor = Math.exp(-curve);
    const trem = l.tremolo ? [lock(l.tremolo[0]), l.tremolo[1], rnd() * TAU] : null;
    const gust = l.gust ? drift(count, dt, l.gust[0], rnd, lock) : null;
    for (let k = 0; k < count; k++) {
      const t = k * dt;
      let e = 1;
      if (!period) {
        if (t < attack) e = attack > 0.03 ? Math.sin((t / attack) * Math.PI * 0.5) ** 2 : t / attack;
        else if (ringing) e = clamp((span - t) / 0.02, 0, 1);
        else if (t > attack + hold) {
          const x = (t - attack - hold) / decay;
          e = x >= 1 ? 0 : (Math.exp(-curve * x) - floor) / (1 - floor);
        }
        if (k === 0) e = 0;
      }
      if (trem) e *= 1 - trem[1] * (0.5 + 0.5 * Math.sin(TAU * trem[0] * t + trem[2]));
      if (gust) e *= Math.max(0, 1 + gust[k] * l.gust[1]);
      amp[k] *= e;
    }
    for (const buf of two ? [a, b] : [a]) for (let i = 0, k = 0; i < n; k++) {
      let g = amp[k];
      const dg = (amp[k + 1] - g) / K, end = Math.min(n, i + K);
      for (; i < end; i++) {
        buf[i] *= g;
        g += dg;
      }
    }
    return [a, b];
  }

  /** When does each layer sound? Returns the list of triggers. */
  function triggers(l, rnd) {
    let list = [];
    const at = l.at ?? 0;
    const names = typeof l.notes === 'string' ? l.notes.trim().split(/\s+/) : l.notes;
    if (l.scatter) {
      const [count, over, spread = 0.4, skew = 1] = l.scatter;
      for (let i = 0; i < count; i++) list.push({
        t: at + over * rnd() ** skew,
        note: names ? names[(rnd() * names.length) | 0] : undefined,
        freq: names ? 1 : 2 ** ((rnd() * 2 - 1) * spread),
        vel: 0.3 + 0.7 * rnd(),
        pan: (rnd() * 2 - 1) * (l.width ?? 0.5),
      });
    } else if (names) {
      const step = l.step ?? 0.1;
      let last = [];
      names.forEach((token, i) => {
        if (token === '.') last = [];
        else if (token === '-') for (const ev of last) ev.hold += step;
        else {
          const chord = String(token).split('+');
          last = chord.map((note) => ({ t: at + i * step, note: +note || note, vel: 1 / Math.sqrt(chord.length), hold: 0 }));
          list.push(...last);
        }
      });
    } else list.push({ t: at, vel: 1 });
    if (l.repeat) {
      const [times, gap, fade = 1, freq = 1] = l.repeat;
      const base = list;
      list = [];
      for (let i = 0; i < times; i++) for (const ev of base) list.push({ ...ev, t: ev.t + i * gap, vel: ev.vel * fade ** i, freq: (ev.freq ?? 1) * freq ** i });
    }
    return list;
  }

  function mix(L, R, v, at, gain, pan, wrap) {
    const [a, b] = v, n = L.length;
    if (!R) {
      if (wrap) for (let i = 0; i < a.length; i++) L[(at + i) % n] += a[i] * gain;
      else for (let i = 0, end = Math.min(a.length, n - at); i < end; i++) L[at + i] += a[i] * gain;
      return;
    }
    const x = ((clamp(pan, -1, 1) + 1) * Math.PI) / 4, gl = Math.cos(x) * 1.414 * gain, gr = Math.sin(x) * 1.414 * gain, c = b || a;
    const end = wrap ? a.length : Math.min(a.length, n - at);
    for (let i = 0; i < end; i++) {
      const j = wrap ? (at + i) % n : at + i;
      L[j] += a[i] * gl;
      R[j] += c[i] * gr;
    }
  }

  /** Eight-line feedback delay network. Returns only the wet signal. */
  function reverb(L, R, sr, seconds, damp) {
    const n = L.length, s = sr / 44100;
    const outL = new Float32Array(n), outR = new Float32Array(n);
    const lens = [1009, 1187, 1319, 1481, 1669, 1877, 2111, 2341].map((v) => Math.round(v * s * (0.6 + 0.4 * clamp(seconds, 0.3, 1.6))));
    const lines = lens.map((v) => new Float32Array(v)), at = lens.map(() => 0), low = new Float64Array(8);
    const g = lens.map((v) => 10 ** ((-3 * v) / (seconds * sr)));
    const c = clamp(1 - damp, 0.05, 1), y = new Float64Array(8);
    const ap = [225, 341, 441, 556].map((v) => new Float32Array(Math.round(v * s))), ai = [0, 0, 0, 0];
    for (let i = 0; i < n; i++) {
      let x = (L[i] + R[i]) * 0.5;
      for (let j = 0; j < 4; j++) { // smear the input so transients do not rattle
        const line = ap[j], d = line[ai[j]], v = x + d * 0.6;
        line[ai[j]] = v;
        x = d - v * 0.6;
        if (++ai[j] >= line.length) ai[j] = 0;
      }
      let sum = 0;
      for (let j = 0; j < 8; j++) {
        low[j] += (lines[j][at[j]] - low[j]) * c;
        y[j] = low[j] * g[j];
        sum += y[j];
      }
      sum *= 0.25;
      for (let j = 0; j < 8; j++) {
        lines[j][at[j]] = x + y[j] - sum;
        if (++at[j] >= lens[j]) at[j] = 0;
      }
      outL[i] = (y[0] - y[1] + y[2] - y[3] + y[4] * 0.5 + y[6] * 0.5) * 0.35;
      outR[i] = (y[5] - y[4] + y[7] - y[6] + y[1] * 0.5 + y[3] * 0.5) * 0.35;
    }
    return [outL, outR];
  }

  function echo(buf, sr, time, feedback) {
    const n = buf.length, d = Math.round(time * sr), out = new Float32Array(n);
    let low = 0;
    for (let i = d; i < n; i++) {
      low += (buf[i - d] + out[i - d] * feedback - low) * 0.55;
      out[i] = low;
    }
    return out;
  }

  /** Perceived loudness in dB (K-weighted, loudest 100 ms, or the mean for loops). */
  function loudness(channels, sr, mean) {
    const shelf = (() => {
      const k = Math.tan((Math.PI * 1681.97) / sr), vh = 10 ** (3.99984 / 20), vb = vh ** 0.4996667, a0 = 1 + k / 0.70717 + k * k;
      return [(vh + (vb * k) / 0.70717 + k * k) / a0, (2 * (k * k - vh)) / a0, (vh - (vb * k) / 0.70717 + k * k) / a0, (2 * (k * k - 1)) / a0, (1 - k / 0.70717 + k * k) / a0];
    })();
    const high = (() => {
      const k = Math.tan((Math.PI * 38.135) / sr), a0 = 1 + k / 0.50033 + k * k;
      return [1, -2, 1, (2 * (k * k - 1)) / a0, (1 - k / 0.50033 + k * k) / a0];
    })();
    const hop = Math.round(sr * 0.025), n = channels[0].length, bins = new Float64Array(Math.ceil(n / hop));
    for (const data of channels) {
      let a1 = 0, a2 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < n; i++) {
        const x = data[i];
        const u = shelf[0] * x + a1;
        a1 = shelf[1] * x - shelf[3] * u + a2;
        a2 = shelf[2] * x - shelf[4] * u;
        const v = u + b1;
        b1 = -2 * u - high[3] * v + b2;
        b2 = u - high[4] * v;
        bins[(i / hop) | 0] += v * v;
      }
    }
    let best = 0, sum = 0;
    for (let i = 0; i < bins.length; i++) {
      sum += bins[i];
      best = Math.max(best, bins[i] + (bins[i + 1] || 0) + (bins[i + 2] || 0) + (bins[i + 3] || 0));
    }
    const power = mean ? sum / n : best / (hop * 4);
    const solo = channels.length === 1 ? 2 : 1; // a mono file plays on both speakers
    return -0.691 + 10 * Math.log10(power * solo + 1e-12);
  }

  /** Scale to a loudness target. Peaks that would clip are rounded off instead. */
  function normalise(channels, sr, level, mean) {
    const gain = 10 ** ((level - loudness(channels, sr, mean)) / 20);
    let top = 0;
    for (const c of channels) for (let i = 0; i < c.length; i++) {
      const v = (c[i] *= gain);
      if (v > top) top = v;
      else if (-v > top) top = -v;
    }
    if (top > 0.92) {
      const knee = 0.6, room = 0.36;
      for (const c of channels) for (let i = 0; i < c.length; i++) {
        const v = c[i], m = v < 0 ? -v : v;
        if (m > knee) c[i] = (v < 0 ? -1 : 1) * (knee + room * Math.tanh((m - knee) / room));
      }
    }
    return channels;
  }

  /**
   * Phone speakers play almost nothing below 400 Hz. Derive harmonics from the low end, which the ear completes to the
   * missing bass, and add just enough that a small speaker loses no more than `drop` dB. Leaves other sounds alone.
   */
  function presence(channels, sr, loop, drop) {
    const small = (c) => filter(c.slice(), 'hp', 450, 0.71, sr);
    const want = loudness(channels, sr, loop) - drop, have = loudness(channels.map(small), sr, loop);
    if (have > want - 0.7) return channels;
    const made = channels.map((c) => {
      const n = c.length, x = new Float32Array(loop ? n * 2 : n);
      x.set(c);
      if (loop) x.set(c, n);
      filter(x, 'lp', 260, 0.71, sr);
      let top = 1e-6;
      for (let i = 0; i < x.length; i++) top = Math.max(top, x[i], -x[i]);
      for (let i = 0; i < x.length; i++) x[i] = Math.tanh((x[i] / top) * 3 + 0.35) - 0.3364;
      filter(x, 'hp', 330, 0.71, sr);
      filter(x, 'lp', 1500, 0.71, sr);
      return loop ? x.slice(n) : x;
    });
    const extra = loudness(made.map(small), sr, loop);
    const g = Math.sqrt((10 ** (want / 10) - 10 ** (have / 10)) / 10 ** (extra / 10));
    channels.forEach((c, j) => {
      for (let i = 0; i < c.length; i++) c[i] += made[j][i] * g;
    });
    return channels;
  }

  /**
   * Render a recipe to PCM in small steps: a generator that yields between pieces of work and returns
   * { channels, sampleRate, loop }. The main-thread fallback spreads the steps over several frames.
   */
  function* steps(recipe, sampleRate, seed) {
    const sr = recipe.rate || sampleRate || 44100;
    const layers = recipe.layers || [recipe];
    const rnd = random((seed ?? 1) * 7919 + 17);
    const loop = recipe.loop ? Math.round((recipe.loop * sr) / K) * K : 0;
    const warm = loop ? Math.ceil(Math.min(loop, 0.75 * sr) / K) * K : 0;
    const plan = [];
    let length = loop, stereo = !!recipe.reverb;
    for (const l of layers) {
      const bed = loop && !l.scatter && !l.notes && !l.repeat && !l.hit;
      for (const ev of triggers(l, rnd)) {
        plan.push([l, ev, bed]);
        const span = (l.attack ?? 0.001) + (l.hold ?? 0) + (ev.hold ?? 0) + (l.decay ?? (l.wave === 'modal' || l.wave === 'pluck' ? 0.5 : 0.2));
        if (!loop) length = Math.max(length, Math.ceil((ev.t + span + 0.002) * sr));
      }
      if (l.width || l.pan || l.scatter) stereo = true;
    }
    if (!loop) {
      if (recipe.echo) length += Math.ceil(sr * recipe.echo[0] * Math.min(12, 1 + Math.log(0.004) / Math.log(clamp(recipe.echo[1], 0.05, 0.9))));
      if (recipe.reverb) length += Math.ceil(sr * recipe.reverb[0] * 0.9);
      length = Math.min(length, sr * 12);
    }
    let L = new Float32Array(length), R = stereo ? new Float32Array(length) : null;
    for (const [l, ev, bed] of plan) {
      let v = voice(l, ev, sr, rnd, bed ? loop : 0, warm);
      if (bed) v = v.map((c) => c && c.subarray(warm, warm + loop));
      mix(L, R, v, Math.round(ev.t * sr) % (loop || Infinity), 1, (l.pan ?? 0) + (ev.pan ?? 0), !!loop);
      yield;
    }

    // recipe-level effects. A loop is processed twice in a row and the settled half is kept
    const fx = recipe.layers ? recipe : {};
    const busy = fx.lowpass || fx.highpass || fx.bandpass || fx.drive || fx.crush || recipe.echo || recipe.reverb;
    if (busy) {
      const twice = (c) => {
        if (!c || !loop) return c;
        const d = new Float32Array(loop * 2);
        d.set(c);
        d.set(c, loop);
        return d;
      };
      L = twice(L);
      R = twice(R);
      const all = () => (R ? [L, R] : [L]);
      const count = Math.ceil(L.length / K) + 2, dt = K / sr, span = L.length / sr;
      const curve = (spec) => control(spec, count, dt, span, true, 1);
      for (const c of all()) {
        if (fx.drive) drive(c, fx.drive);
        if (fx.crush) crush(c, fx.crush[0], fx.crush[1], sr);
        if (fx.bandpass) filter(c, 'bp', curve(fx.bandpass), fx.q ?? 1.5, sr);
        if (fx.highpass) filter(c, 'hp', curve(fx.highpass), 0.71, sr);
        if (fx.lowpass) filter(c, 'lp', curve(fx.lowpass), fx.q ?? 0.71, sr);
      }
      if (recipe.echo) for (const c of all()) {
        const wet = echo(c, sr, recipe.echo[0], clamp(recipe.echo[1], 0, 0.9)), g = recipe.echo[2] ?? 0.4;
        for (let i = 0; i < c.length; i++) c[i] += wet[i] * g;
      }
      if (recipe.reverb) {
        const [seconds, amount = 0.2, damp = 0.35] = recipe.reverb;
        const wet = reverb(L, R, sr, seconds, damp);
        yield;
        all().forEach((c, j) => {
          for (let i = 0; i < c.length; i++) c[i] += wet[j][i] * amount;
        });
      }
      if (loop) {
        L = L.slice(loop);
        R = R && R.slice(loop);
      }
    }

    let channels = R ? [L, R] : [L];
    for (const c of channels) { // remove DC and rumble below hearing
      if (loop) {
        let sum = 0;
        for (let i = 0; i < c.length; i++) sum += c[i];
        sum /= c.length;
        for (let i = 0; i < c.length; i++) c[i] -= sum;
      } else {
        const r = 1 - (TAU * 18) / sr;
        let x1 = 0, y1 = 0;
        for (let i = 0; i < c.length; i++) {
          const x = c[i];
          y1 = x - x1 + r * y1;
          x1 = x;
          c[i] = y1;
        }
      }
    }
    yield;
    if (recipe.carry !== false) presence(channels, sr, !!loop, recipe.carry ?? (loop ? 10 : 8.5));
    yield;
    normalise(channels, sr, recipe.level ?? -16, !!loop);
    if (!loop) channels = trim(channels, sr);
    return { channels, sampleRate: sr, loop: !!loop };
  }

  /** The same in one go. */
  function render(recipe, sampleRate, seed) {
    const work = steps(recipe, sampleRate, seed);
    let r;
    do r = work.next();
    while (!r.done);
    return r.value;
  }

  /** Cut the silent tail and guarantee a click-free start and end. */
  function trim(channels, sr) {
    const n = channels[0].length;
    let last = 0;
    for (const c of channels) for (let i = n - 1; i > last; i--) if (c[i] > 0.0005 || c[i] < -0.0005) {
      last = i;
      break;
    }
    const size = Math.min(n, Math.max(64, last + Math.round(sr * 0.004)));
    const fade = Math.min(size >> 1, Math.round(sr * 0.006));
    return channels.map((c) => {
      const out = c.slice(0, size);
      for (let i = 0; i < fade; i++) out[size - 1 - i] *= i / fade;
      for (let i = 0; i < 12; i++) out[i] *= i / 12;
      return out;
    });
  }

  /** Stereo impulse response for a ConvolverNode. */
  function impulse(o, sr, seed) {
    const rnd = random(seed ?? 5);
    const { seconds = 1.2, damp = 0.5, delay = 0.012, early = 0.5, size = 1, low = 1 } = o;
    // the last fifth of the decay is below hearing in a mix but would cost as much as the rest
    const n = Math.ceil(sr * (delay + seconds * 0.8)), start = Math.round(delay * sr), fade = Math.round(sr * seconds * 0.12);
    const out = [0, 1].map(() => {
      const c = new Float32Array(n);
      const cut = [0.03, 0.22], s = [0, 0];
      const k = [6.91 / (seconds * low), 6.91 / seconds, 6.91 / (seconds * (1 - damp * 0.8))].map((v) => v / sr);
      for (let i = start; i < n; i++) {
        const t = i - start, w = rnd() * 2 - 1;
        s[0] += (w - s[0]) * cut[0];
        s[1] += (w - s[1]) * cut[1];
        const swell = Math.min(1, t / (sr * 0.012 * size));
        c[i] = (s[0] * 2.4 * Math.exp(-k[0] * t) + (s[1] - s[0]) * 1.1 * Math.exp(-k[1] * t) + (w - s[1]) * 0.5 * Math.exp(-k[2] * t)) * swell;
      }
      for (let j = 0; j < 9; j++) { // first reflections
        const i = Math.round(sr * size * (0.004 + 0.052 * ((j + rnd() * 0.8) / 9)));
        if (i < n - 2) {
          const g = (early * (rnd() > 0.5 ? 1 : -1) * 2.2) / (1 + j * 0.55);
          c[i] += g * 0.5;
          c[i + 1] += g;
          c[i + 2] += g * 0.5;
        }
      }
      return c;
    });
    let power = 0;
    for (const c of out) for (let i = 0; i < n; i++) power += c[i] * c[i];
    const g = 1 / Math.sqrt(power / 2 + 1e-9);
    for (const c of out) for (let i = 0; i < n; i++) c[i] *= g * (i > n - fade ? (n - i) / fade : 1);
    return { channels: out, sampleRate: sr };
  }

  return { render, steps, impulse, loudness, normalise, presence, hz, random, filter, peak, modal, pluck, noise, reverb, tone, drive, trim, MATERIALS };
}

let kernel;
/**
 * Render a recipe to PCM on the calling thread. Works in Node, handy for tests.
 * @param {object} recipe
 * @param {{sampleRate?: number, seed?: number}} [options]
 * @returns {{channels: Float32Array[], sampleRate: number, loop: boolean}}
 */
export function renderRecipe(recipe, { sampleRate = 44100, seed = 1 } = {}) {
  kernel ??= synthKernel();
  return kernel.render(recipe, sampleRate, seed);
}

/** Playback defaults per group. A recipe can override every field. */
export const groups = {
  ui: { bus: 'ui', priority: 7, max: 4, gap: 0.03, variants: 1, vary: [20, 0.08] },
  match: { bus: 'ui', priority: 9, max: 2, gap: 0.1, variants: 1, vary: [0, 0] },
  collect: { bus: 'sfx', priority: 6, max: 5, gap: 0.03, variants: 2, vary: [25, 0.12] },
  move: { bus: 'sfx', priority: 4, max: 4, gap: 0.05, variants: 3, vary: [120, 0.15] },
  steps: { bus: 'sfx', priority: 1, max: 4, gap: 0.07, variants: 4, vary: [130, 0.25] },
  combat: { bus: 'sfx', priority: 6, max: 5, gap: 0.04, variants: 3, vary: [120, 0.12] },
  magic: { bus: 'sfx', priority: 6, max: 4, gap: 0.05, variants: 2, vary: [60, 0.1] },
  ball: { bus: 'sfx', priority: 7, max: 4, gap: 0.05, variants: 3, vary: [120, 0.15] },
  crowd: { bus: 'ambience', priority: 5, max: 2, gap: 0.3, variants: 1, vary: [90, 0.1], rate: 22050 },
  props: { bus: 'sfx', priority: 5, max: 4, gap: 0.05, variants: 2, vary: [90, 0.12] },
  comic: { bus: 'sfx', priority: 5, max: 4, gap: 0.05, variants: 2, vary: [90, 0.1] },
  loops: { bus: 'ambience', priority: 5, max: 8, gap: 0, variants: 1, vary: [0, 0] },
};

/** Every ready-made sound, by group. Use the inner names: `audio.play('coin')`. */
export const library = {
  ui: {
    tap: { level: -27, layers: [{ freq: [1180, 760, 0.025], decay: 0.05 }, { wave: 'noise', bandpass: 3600, q: 1, decay: 0.012, volume: 0.3 }] },
    hover: { level: -37, freq: [1500, 1320, 0.02], decay: 0.03 },
    confirm: { tonal: true, level: -22, reverb: [0.6, 0.16], layers: [{ notes: 'C5 G5', step: 0.07, fm: [2, [1.3, 0.05, 0.16]], decay: 0.34 }, { notes: 'C6 G6', step: 0.07, decay: 0.16, volume: 0.14 }] },
    back: { tonal: true, level: -25, notes: 'G5 C5', step: 0.065, fm: [1, [0.9, 0.05, 0.12]], decay: 0.2, lowpass: 2600 },
    error: { level: -21, layers: [{ wave: 'square', notes: 'Eb3 . D3', step: 0.065, hold: 0.045, decay: 0.08, lowpass: 950 }, { notes: 'Eb4 . D4', step: 0.065, hold: 0.04, decay: 0.07, volume: 0.35 }] },
    tick: { level: -29, wave: 'modal', modes: 'wood', freq: 1750, decay: 0.05 },
    tock: { level: -29, wave: 'modal', modes: 'wood', freq: 1280, decay: 0.06 },
    toggle: { level: -27, layers: [{ freq: [620, 940, 0.03], decay: 0.07 }, { wave: 'modal', modes: 'wood', freq: 1400, decay: 0.03, volume: 0.4 }] },
    open: { tonal: true, level: -25, layers: [{ wave: 'noise', bandpass: [700, 2600], q: 0.9, attack: 0.06, decay: 0.14, volume: 0.4, width: 0.6 }, { notes: 'G4 D5', step: 0.05, fm: [1, [0.7, 0.05, 0.1]], decay: 0.26, volume: 0.7 }] },
    close: { tonal: true, level: -26, layers: [{ wave: 'noise', bandpass: [2400, 600], q: 0.9, attack: 0.03, decay: 0.14, volume: 0.4, width: 0.6 }, { notes: 'D5 G4', step: 0.05, fm: [1, [0.7, 0.05, 0.1]], decay: 0.2, volume: 0.7 }] },
    message: { tonal: true, level: -23, layers: [{ freq: [480, 720, 0.04], decay: 0.07, volume: 0.6 }, { at: 0.05, notes: 'E5 A5', step: 0.06, fm: [2, [0.8, 0.05, 0.1]], decay: 0.24 }] },
    notify: { tonal: true, level: -21, reverb: [0.8, 0.18], layers: [{ notes: 'G5 E5 C6', step: 0.09, fm: [3.5, [0.9, 0.05, 0.25]], decay: 0.5 }, { notes: 'G4 E4 C5', step: 0.09, decay: 0.3, volume: 0.4 }] },
    join: { tonal: true, level: -21, reverb: [0.6, 0.12], layers: [{ wave: 'modal', modes: 'marimba', notes: 'G4 C5 E5', step: 0.075, decay: 0.45 }, { wave: 'noise', lowpass: 1400, decay: 0.015, volume: 0.25 }] },
    leave: { tonal: true, level: -24, reverb: [0.6, 0.12], wave: 'modal', modes: 'marimba', notes: 'E5 C5 G4', step: 0.08, decay: 0.4 },
    ready: { tonal: true, level: -19, reverb: [0.9, 0.18], layers: [{ notes: 'C5 E5 G5', step: 0.06, fm: [2, [1.2, 0.05, 0.2]], decay: 0.3 }, { at: 0.17, notes: 'C6+G6', fm: [1, [0.6, 0.02, 0.4]], decay: 0.7, volume: 0.4, unison: [2, 6], width: 0.6 }, { wave: 'noise', at: 0.15, bandpass: [2500, 6500], q: 0.8, attack: 0.05, decay: 0.3, volume: 0.05, width: 0.8 }] },
    pick: { tonal: true, level: -25, layers: [{ notes: 'E5', fm: [2, [1, 0.03, 0.1]], decay: 0.16 }, { wave: 'modal', modes: 'wood', freq: 1300, decay: 0.03, volume: 0.4 }] },
    announce: { tonal: true, level: -18, reverb: [1.2, 0.22], duck: [0.3, 0.8], layers: [{ wave: 'saw', notes: 'G4+C5', unison: [2, 9], width: 0.6, attack: 0.03, hold: 0.1, decay: 0.5, lowpass: [[0, 500], [0.08, 2400], [0.6, 700]] }, { notes: 'G5 C6', step: 0.09, fm: [2, [1, 0.04, 0.2]], decay: 0.5, volume: 0.6 }, { freq: [130, 60, 0.06], decay: 0.16, volume: 0.6 }] },
    warn: { tonal: true, level: -20, layers: [{ wave: [1, 0.25, 0.3, 0.08, 0.1], notes: 'A4 . A4', step: 0.075, attack: 0.004, hold: 0.05, decay: 0.09, lowpass: 2600 }, { notes: 'E5 . E5', step: 0.075, attack: 0.004, hold: 0.05, decay: 0.09, volume: 0.4 }] },
    emote: { tonal: true, level: -23, layers: [{ freq: [420, 1050, 0.05], decay: 0.08 }, { at: 0.05, notes: 'G5 E6', step: 0.05, fm: [1.5, [0.8, 0.03, 0.12]], decay: 0.2, volume: 0.5 }] },
    keyTap: { level: -31, variants: 3, vary: [150, 0.2], layers: [{ wave: 'modal', modes: 'wood', freq: 900, decay: 0.03 }, { wave: 'noise', bandpass: 2600, q: 0.8, decay: 0.012, volume: 0.6 }] },
  },

  match: {
    countdown: { tonal: true, level: -17, reverb: [0.7, 0.14], layers: [{ wave: 'modal', modes: 'marimba', freq: 'G4', decay: 0.55 }, { freq: 'G5', fm: [1, [0.8, 0.02, 0.2]], decay: 0.3, volume: 0.35 }, { freq: [150, 70, 0.05], decay: 0.12, volume: 0.6 }] },
    go: { tonal: true, level: -13, reverb: [1.3, 0.2], duck: [0.35, 0.5], layers: [{ wave: 'saw', notes: 'C4+G4+C5+E5+G5', unison: [2, 9], width: 0.6, attack: 0.006, hold: 0.14, decay: 0.55, lowpass: [[0, 1200], [0.04, 4200], [0.6, 900]] }, { notes: 'C6+E6', fm: [2, [1, 0.03, 0.3]], decay: 0.6, volume: 0.35 }, { wave: 'noise', highpass: 3500, decay: 0.4, volume: 0.13, width: 0.8 }, { freq: [180, 55, 0.08], decay: 0.25, volume: 0.9 }] },
    whistle: { level: -18, reverb: [0.9, 0.16], layers: [{ freq: 2320, attack: 0.012, hold: 0.2, decay: 0.08, curve: 3, vibrato: [42, 0.55], tremolo: [42, 0.55] }, { freq: 2710, attack: 0.012, hold: 0.2, decay: 0.07, curve: 3, vibrato: [42, 0.5], tremolo: [42, 0.5], volume: 0.5 }, { wave: 'noise', bandpass: 2600, q: 5, attack: 0.01, hold: 0.2, decay: 0.06, volume: 0.35 }] },
    whistleLong: { level: -18, reverb: [1, 0.16], layers: [{ freq: 2320, attack: 0.015, hold: 0.8, decay: 0.12, curve: 3, vibrato: [40, 0.55], tremolo: [40, 0.55] }, { freq: 2710, attack: 0.015, hold: 0.8, decay: 0.1, curve: 3, vibrato: [40, 0.5], tremolo: [40, 0.5], volume: 0.5 }, { wave: 'noise', bandpass: 2600, q: 5, attack: 0.01, hold: 0.8, decay: 0.08, volume: 0.35 }] },
    whistleEnd: { level: -18, reverb: [1, 0.16], duck: [0.4, 1.5], layers: [{ freq: 2320, attack: 0.012, hold: 0.13, decay: 0.07, curve: 3, vibrato: [42, 0.55], tremolo: [42, 0.55], repeat: [2, 0.3] }, { freq: 2710, attack: 0.012, hold: 0.13, decay: 0.07, curve: 3, vibrato: [42, 0.5], tremolo: [42, 0.5], volume: 0.5, repeat: [2, 0.3] }, { at: 0.6, freq: 2320, attack: 0.012, hold: 0.75, decay: 0.12, curve: 3, vibrato: [42, 0.55], tremolo: [42, 0.55] }, { at: 0.6, freq: 2710, attack: 0.012, hold: 0.75, decay: 0.12, curve: 3, vibrato: [42, 0.5], tremolo: [42, 0.5], volume: 0.5 }] },
    goalHorn: { level: -12, reverb: [2.2, 0.26], duck: [0.65, 2], layers: [{ wave: 'saw', notes: 'Bb2+F3+Bb3+D4', unison: [3, 13], width: 0.7, attack: 0.05, hold: 1.4, decay: 0.6, curve: 3.5, lowpass: [[0, 500], [0.12, 2500], [1.4, 2100], [2, 600]], drive: 0.8 }, { freq: 'Bb1', attack: 0.05, hold: 1.4, decay: 0.5, volume: 0.45 }, { wave: 'noise', bandpass: 1700, q: 0.6, attack: 0.06, hold: 1.3, decay: 0.5, volume: 0.06, width: 0.8 }] },
    warHorn: { level: -13, reverb: [2.6, 0.32], duck: [0.5, 1.8], layers: [{ wave: 'saw', notes: 'D3 - A3 - - -', step: 0.3, attack: 0.09, hold: 0.14, decay: 0.4, curve: 3, unison: [2, 7], width: 0.4, lowpass: [[0, 350], [0.15, 1500], [1.6, 700]], vibrato: [4.6, 0.12, 0.3] }, { wave: [1, 0.6, 0.3, 0.1], notes: 'D2 - A2 - - -', step: 0.3, attack: 0.08, hold: 0.14, decay: 0.4, volume: 0.6 }] },
    win: { tonal: true, level: -14, reverb: [1.7, 0.22], duck: [0.75, 2.4], layers: [
      { wave: 'saw', notes: 'G4 . G4 G4 C5 - E5 - G5 - - - - -', step: 0.105, attack: 0.014, hold: 0.03, decay: 0.2, unison: [2, 9], width: 0.4, lowpass: [[0, 900], [0.05, 3400], [0.7, 1500]] },
      { wave: 'saw', notes: 'E4 . E4 E4 A4 - A4 - C5 - - - - -', step: 0.105, attack: 0.014, hold: 0.03, decay: 0.2, volume: 0.6, lowpass: [[0, 800], [0.05, 2600], [0.7, 1200]] },
      { wave: 'tri', notes: 'C3 . C3 . A2 - F2 G2 C3 - - - - -', step: 0.105, attack: 0.005, hold: 0.05, decay: 0.22, volume: 0.8 },
      { at: 0.84, wave: 'saw', notes: 'C4+E4+G4+C5+E5', attack: 0.03, hold: 0.5, decay: 0.9, unison: [2, 11], width: 0.8, lowpass: [2600, 700], volume: 0.55 },
      { at: 0.9, notes: 'C6 E6 G6 C7 E7 G7', step: 0.05, fm: [3.5, [0.7, 0.02, 0.3]], decay: 0.6, volume: 0.2, width: 0.6 },
      { at: 0.84, wave: 'metal', freq: 420, highpass: 5200, decay: 1.1, volume: 0.09 }, { freq: [160, 60, 0.07], decay: 0.24, repeat: [3, 0.42], volume: 0.7 }] },
    lose: { tonal: true, level: -17, reverb: [1.8, 0.26], duck: [0.75, 2.2], layers: [
      { wave: [1, 0.06, 0.32, 0.04, 0.12, 0.02, 0.05], notes: 'G4 - F4 - Eb4 - D4 - C4 - - - -', step: 0.15, attack: 0.03, hold: 0.05, decay: 0.26, vibrato: [5, 0.16, 0.18], lowpass: 2200 },
      { wave: 'tri', notes: 'Eb4 - D4 - C4 - B3 - G3 - - - -', step: 0.15, attack: 0.03, hold: 0.05, decay: 0.26, volume: 0.5 },
      { wave: 'tri', notes: 'C3 - Bb2 - Ab2 - G2 - C2 - - - -', step: 0.15, attack: 0.01, hold: 0.05, decay: 0.3, volume: 0.8 },
      { at: 1.2, wave: 'saw', notes: 'C3+Eb3+G3', attack: 0.12, hold: 0.3, decay: 0.9, lowpass: 900, unison: [2, 9], width: 0.6, volume: 0.35 }] },
    draw: { tonal: true, level: -17, reverb: [1.4, 0.22], duck: [0.6, 1.6], layers: [
      { notes: 'G4 - A4 - G4 - - -', step: 0.16, fm: [2, [0.9, 0.1, 0.25]], attack: 0.004, hold: 0.05, decay: 0.45 },
      { wave: 'tri', notes: 'C4+E4 - C4+F4 - B3+D4 - - -', step: 0.16, attack: 0.02, hold: 0.06, decay: 0.4, volume: 0.55 },
      { wave: 'tri', notes: 'C3 - F2 - G2 - - -', step: 0.16, hold: 0.06, decay: 0.4, volume: 0.8 }] },
    roundStart: { tonal: true, level: -14, reverb: [1.6, 0.22], duck: [0.4, 0.8], layers: [{ wave: 'modal', modes: 'drum', freq: 82, decay: 0.7, repeat: [2, 0.18, 1.25] }, { wave: 'noise', lowpass: 900, decay: 0.05, volume: 0.5, repeat: [2, 0.18, 1.2] }, { at: 0.18, wave: 'saw', notes: 'C3+G3+C4', attack: 0.02, hold: 0.2, decay: 0.6, lowpass: [[0, 500], [0.06, 1900], [0.8, 500]], unison: [2, 8], width: 0.5, volume: 0.6 }] },
    roundEnd: { level: -14, reverb: [2.4, 0.2], duck: [0.5, 1.4], layers: [{ wave: 'modal', modes: 'bell', freq: 440, decay: 2.2 }, { wave: 'modal', modes: 'bell', freq: 442, decay: 1.8, at: 0.24, volume: 0.8 }, { wave: 'modal', modes: 'bell', freq: 440, decay: 2.4, at: 0.48 }, { wave: 'noise', bandpass: 2500, decay: 0.02, repeat: [3, 0.24], volume: 0.3 }] },
    fanfare: { tonal: true, level: -14, reverb: [1.8, 0.26], duck: [0.6, 1.8], layers: [
      { wave: 'saw', notes: 'C4 . G4 . C5 - G4 C5 E5 - - - -', step: 0.12, attack: 0.016, hold: 0.04, decay: 0.2, unison: [2, 8], width: 0.4, lowpass: [[0, 800], [0.06, 3200], [0.6, 1300]] },
      { wave: 'saw', notes: 'E3 . E4 . G4 - E4 G4 C5 - - - -', step: 0.12, attack: 0.016, hold: 0.04, decay: 0.2, volume: 0.6, lowpass: [[0, 700], [0.06, 2400], [0.6, 1000]] },
      { wave: 'modal', modes: 'drum', notes: 'C2 . G1 . C2 . . G1 C2', step: 0.12, decay: 0.5, volume: 0.8 }] },
    tada: { tonal: true, level: -15, reverb: [1.4, 0.2], duck: [0.5, 1], layers: [{ wave: 'saw', notes: 'G3+D4+G4+B4', attack: 0.01, hold: 0.05, decay: 0.12, lowpass: [[0, 900], [0.05, 3600]], unison: [2, 10], width: 0.5 }, { at: 0.17, wave: 'saw', notes: 'C4+G4+C5+E5+G5', attack: 0.012, hold: 0.45, decay: 0.5, lowpass: [[0, 900], [0.05, 3800], [0.9, 1400]], unison: [2, 10], width: 0.6 }, { at: 0.17, wave: 'metal', freq: 430, highpass: 5000, decay: 0.8, volume: 0.09 }, { freq: [150, 60, 0.06], decay: 0.2, repeat: [2, 0.17], volume: 0.7 }] },
    drumroll: { level: -17, reverb: [0.7, 0.12], duck: [0.4, 1.4], layers: [{ wave: 'noise', bandpass: 2100, q: 0.6, decay: 0.055, repeat: [30, 0.042, 1.05], volume: 0.22, jitter: 0.1 }, { wave: 'modal', modes: 'drum', freq: 190, decay: 0.08, repeat: [30, 0.042, 1.05], volume: 0.2, jitter: 0.04 }, { at: 1.3, wave: 'metal', freq: 410, highpass: 4600, decay: 0.9, volume: 0.35 }, { at: 1.3, freq: [150, 55, 0.06], decay: 0.25, volume: 1 }] },
  },

  collect: {
    coin: { tonal: true, level: -21, layers: [{ notes: 'E6 A6 - - -', step: 0.062, fm: [3, [0.7, 0.03, 0.12]], hold: 0.01, decay: 0.16 }, { wave: 'modal', modes: 'glass', notes: '. A6', step: 0.062, decay: 0.5, volume: 0.25 }] },
    coins: { tonal: true, level: -21, layers: [{ wave: 'modal', modes: 'glass', notes: 'E6 G6 A6 C7 D7', scatter: [9, 0.38, 0, 1], decay: 0.3, volume: 0.6 }, { wave: 'modal', modes: 'metal', freq: 3300, scatter: [8, 0.36, 0.3, 1], decay: 0.12, volume: 0.25 }] },
    pickup: { tonal: true, level: -22, layers: [{ wave: 'tri', freq: [420, 980, 0.07], decay: 0.12, lowpass: 3000 }, { at: 0.055, notes: 'C6', decay: 0.24, volume: 0.4 }] },
    gem: { tonal: true, level: -20, reverb: [1, 0.22], wave: 'modal', modes: 'glass', notes: 'C6 E6 G6 C7', step: 0.045, decay: 0.7 },
    powerUp: { tonal: true, level: -17, echo: [0.1, 0.3, 0.2], duck: [0.25, 0.6], layers: [{ wave: 'pulse', notes: 'C4 E4 G4 C5 E5 G5 C6', step: 0.05, hold: 0.02, decay: 0.09, duty: 0.3, lowpass: 3400, volume: 0.6 }, { notes: 'C5 E5 G5 C6 E6 G6 C7', step: 0.05, decay: 0.12, volume: 0.35 }, { wave: 'noise', bandpass: [500, 5200, 0.4], q: 1.2, attack: 0.3, decay: 0.22, volume: 0.22, width: 0.8 }, { at: 0.35, notes: 'C5+G5+C6+E6', fm: [1, [0.8, 0.05, 0.4]], decay: 0.7, volume: 0.6, unison: [2, 7], width: 0.6 }] },
    powerDown: { tonal: true, level: -19, layers: [{ wave: 'pulse', notes: 'C6 G5 E5 C5 G4 E4 C4', step: 0.055, hold: 0.02, decay: 0.1, duty: 0.3, lowpass: [3000, 900] }, { wave: 'noise', bandpass: [2600, 300, 0.45], q: 1, attack: 0.02, decay: 0.45, volume: 0.2 }] },
    levelUp: { tonal: true, level: -15, reverb: [1.5, 0.24], duck: [0.45, 1.2], layers: [
      { notes: 'C5 E5 G5 C6 . G5 C6 E6', step: 0.075, fm: [2, [1.2, 0.05, 0.22]], decay: 0.4 },
      { wave: 'saw', notes: 'C4+E4+G4 - - - . - F4+A4 C4+G4+C5', step: 0.075, attack: 0.012, hold: 0.05, decay: 0.35, unison: [2, 9], width: 0.7, lowpass: [[0, 700], [0.06, 2600], [0.6, 900]], volume: 0.7 },
      { at: 0.5, notes: 'C7 D7 E7 G7 A7', scatter: [14, 0.7, 0, 1.2], decay: 0.24, volume: 0.09, width: 0.9 },
      { wave: 'tri', notes: 'C3 - - - . - F2 C3', step: 0.075, hold: 0.05, decay: 0.3, volume: 0.8 }] },
    unlock: { tonal: true, level: -17, reverb: [1.3, 0.24], layers: [{ wave: 'modal', modes: 'metal', freq: 1300, decay: 0.05, volume: 0.6, repeat: [2, 0.07] }, { at: 0.14, notes: 'G5 C6 E6 G6', step: 0.055, fm: [3.5, [0.8, 0.03, 0.3]], decay: 0.7 }, { at: 0.14, wave: 'saw', notes: 'C4+G4+E5', attack: 0.05, hold: 0.2, decay: 0.7, lowpass: 1800, unison: [2, 9], width: 0.7, volume: 0.5 }] },
    sparkle: { tonal: true, level: -25, reverb: [1.1, 0.3], notes: 'C7 D7 E7 G7 A7 C8', scatter: [16, 0.7, 0, 1], fm: [1.5, [0.4, 0.02, 0.1]], decay: 0.26, width: 0.9 },
    heart: { tonal: true, level: -21, reverb: [0.9, 0.2], layers: [{ notes: 'E5 G5 C6', step: 0.075, attack: 0.01, decay: 0.42, fm: [1, [0.6, 0.05, 0.25]] }, { notes: 'C5+E5', at: 0.1, attack: 0.06, hold: 0.1, decay: 0.5, volume: 0.35, unison: [2, 8], width: 0.7 }] },
    cash: { level: -18, layers: [{ wave: 'noise', bandpass: 2400, q: 0.8, decay: 0.03, volume: 0.6 }, { wave: 'modal', modes: 'metal', freq: 720, decay: 0.09, volume: 0.5 }, { at: 0.09, wave: 'modal', modes: 'bell', freq: 2093, decay: 0.9 }, { at: 0.09, wave: 'modal', modes: 'glass', freq: 3136, decay: 0.6, volume: 0.35 }, { at: 0.1, wave: 'modal', modes: 'metal', freq: 3600, scatter: [7, 0.3, 0.3, 1.2], decay: 0.1, volume: 0.18 }] },
    chest: { tonal: true, level: -17, reverb: [1.2, 0.24], layers: [{ wave: 'saw', freq: [[0, 42], [0.2, 66], [0.35, 58]], bandpass: [900, 1500], q: 4, attack: 0.03, hold: 0.24, decay: 0.08, volume: 0.35 }, { wave: 'modal', modes: 'wood', freq: 130, at: 0.32, decay: 0.12, volume: 0.6 }, { at: 0.38, notes: 'C5 E5 G5 B5 C6 E6', step: 0.05, fm: [2, [1, 0.05, 0.3]], decay: 0.7 }, { at: 0.4, notes: 'C7 E7 G7 A7', scatter: [10, 0.6, 0], decay: 0.25, volume: 0.1, width: 0.8 }] },
  },

  move: {
    jump: { level: -22, layers: [{ wave: 'tri', freq: [250, 580, 0.11], attack: 0.004, decay: 0.16, lowpass: 2400 }, { wave: 'noise', bandpass: [900, 2200], q: 0.8, attack: 0.01, decay: 0.09, volume: 0.22 }] },
    doubleJump: { level: -21, layers: [{ wave: 'tri', freq: [380, 940, 0.1], attack: 0.004, decay: 0.16, lowpass: 3200 }, { freq: [760, 1880, 0.1], decay: 0.13, volume: 0.25 }, { wave: 'noise', bandpass: [1200, 4200], q: 0.9, attack: 0.02, decay: 0.12, volume: 0.25 }] },
    land: { level: -22, layers: [{ freq: [150, 52, 0.06], decay: 0.14 }, { wave: 'noise', lowpass: 1400, decay: 0.05, volume: 0.45 }] },
    landHeavy: { level: -15, duck: [0.15, 0.2], layers: [{ freq: [125, 36, 0.12], decay: 0.34 }, { wave: 'noise', lowpass: [2400, 300], decay: 0.16, volume: 0.6, drive: 1 }, { wave: 'modal', modes: 'stone', freq: 520, scatter: [9, 0.3, 0.7, 1.5], decay: 0.04, volume: 0.22 }] },
    dash: { level: -19, layers: [{ wave: 'noise', bandpass: [[0, 480], [0.06, 2700], [0.3, 650]], q: 1.1, attack: 0.025, decay: 0.27, width: 0.7 }, { freq: [230, 85], attack: 0.01, decay: 0.2, volume: 0.35 }] },
    slide: { level: -25, wave: 'noise', bandpass: [1900, 1100], q: 0.7, attack: 0.03, hold: 0.22, decay: 0.18, wander: [9, 0.6], tremolo: [33, 0.35] },
    whoosh: { level: -22, wave: 'noise', bandpass: [[0, 350], [0.11, 1800], [0.32, 420]], q: 1.2, attack: 0.1, decay: 0.22, width: 0.5 },
    whooshBig: { level: -17, layers: [{ wave: 'pink', bandpass: [[0, 150], [0.24, 1250], [0.7, 200]], q: 1, attack: 0.22, decay: 0.48, width: 0.8 }, { wave: 'brown', lowpass: [[0, 90], [0.24, 320], [0.7, 80]], attack: 0.2, decay: 0.45, volume: 0.8 }] },
    cloth: { level: -31, layers: [{ wave: 'noise', bandpass: 1900, q: 0.6, attack: 0.02, decay: 0.15, tremolo: [27, 0.8] }, { wave: 'noise', at: 0.07, bandpass: 3000, q: 0.7, attack: 0.02, decay: 0.1, volume: 0.5 }] },
    roll: { level: -22, layers: [{ freq: [130, 60, 0.05], decay: 0.1, repeat: [3, 0.11, 0.75] }, { wave: 'noise', bandpass: 1300, q: 0.6, attack: 0.03, hold: 0.12, decay: 0.2, tremolo: [18, 0.7], volume: 0.5 }] },
    swim: { level: -23, layers: [{ wave: 'noise', bandpass: [[0, 400], [0.12, 1300], [0.4, 450]], q: 0.8, attack: 0.09, decay: 0.32, width: 0.5 }, { freq: [320, 720, 0.05], scatter: [6, 0.3, 0.6], decay: 0.06, volume: 0.25 }] },
    climb: { level: -25, layers: [{ wave: 'modal', modes: 'wood', freq: 320, decay: 0.05 }, { wave: 'noise', at: 0.02, bandpass: 1500, q: 0.7, attack: 0.02, decay: 0.09, volume: 0.6 }] },
  },

  steps: {
    stepGrass: { level: -29, layers: [{ wave: 'noise', bandpass: [2500, 1500], q: 0.7, attack: 0.008, decay: 0.07 }, { wave: 'noise', at: 0.035, bandpass: 3400, q: 0.7, attack: 0.008, decay: 0.06, volume: 0.45 }, { wave: 'brown', lowpass: 300, decay: 0.05, volume: 0.7 }] },
    stepStone: { level: -28, layers: [{ wave: 'modal', modes: 'stone', freq: 560, decay: 0.03 }, { wave: 'noise', at: 0.004, highpass: 2200, decay: 0.016, volume: 0.25 }, { freq: [150, 85], decay: 0.045, volume: 0.6 }] },
    stepWood: { level: -27, layers: [{ wave: 'modal', modes: 'wood', freq: 195, decay: 0.09 }, { wave: 'noise', lowpass: 1500, decay: 0.02, volume: 0.35 }] },
    stepMetal: { level: -27, layers: [{ wave: 'modal', modes: 'metal', freq: 390, decay: 0.26, volume: 0.5 }, { wave: 'noise', highpass: 2200, decay: 0.014, volume: 0.25 }, { freq: [160, 90], decay: 0.05, volume: 0.7 }] },
    stepWater: { level: -26, layers: [{ wave: 'noise', bandpass: [1700, 650], q: 0.8, attack: 0.01, decay: 0.14 }, { freq: [480, 950, 0.035], scatter: [4, 0.12, 0.6], decay: 0.05, volume: 0.4 }] },
    stepSand: { level: -30, layers: [{ wave: 'noise', bandpass: 1200, q: 0.5, attack: 0.02, decay: 0.09 }, { wave: 'dust', freq: 2600, bandpass: 3000, q: 0.7, attack: 0.01, decay: 0.08, volume: 1.5 }] },
    stepSnow: { level: -28, layers: [{ wave: 'dust', freq: 1400, bandpass: [1900, 1200], q: 0.8, attack: 0.02, decay: 0.13, volume: 2 }, { wave: 'noise', bandpass: 900, q: 0.8, attack: 0.02, decay: 0.09, tremolo: [75, 0.7], volume: 0.5 }] },
  },

  combat: {
    swordSwing: { level: -21, layers: [{ wave: 'noise', bandpass: [[0, 850], [0.07, 3300], [0.25, 1200]], q: 2.2, attack: 0.055, decay: 0.19 }, { wave: 'modal', modes: 'blade', freq: 1700, decay: 0.24, volume: 0.05 }] },
    swordHit: { level: -15, layers: [{ wave: 'noise', highpass: 1300, lowpass: 7000, decay: 0.035, volume: 0.6 }, { freq: [210, 58, 0.07], decay: 0.14, volume: 1.2 }, { wave: 'modal', modes: 'blade', freq: 930, decay: 0.24, volume: 0.22 }, { wave: 'noise', bandpass: 850, q: 0.8, decay: 0.09, volume: 0.6 }] },
    parry: { level: -15, reverb: [1.1, 0.18], duck: [0.2, 0.3], layers: [{ wave: 'modal', modes: 'blade', freq: 1080, decay: 0.95, volume: 0.6 }, { wave: 'modal', modes: 'metal', freq: 1900, decay: 0.4, volume: 0.25 }, { wave: 'noise', highpass: 3000, lowpass: 9000, decay: 0.03, volume: 0.7 }, { freq: [280, 110, 0.05], decay: 0.09, volume: 0.9 }] },
    block: { level: -15, layers: [{ wave: 'modal', modes: 'wood', freq: 150, decay: 0.18 }, { wave: 'noise', lowpass: 1900, decay: 0.04, volume: 0.6 }, { wave: 'modal', modes: 'metal', freq: 520, decay: 0.18, volume: 0.2 }, { freq: [125, 58, 0.05], decay: 0.13 }] },
    bowDraw: { level: -28, layers: [{ wave: 'saw', freq: [[0, 34], [0.35, 72], [0.6, 60]], bandpass: [700, 1500], q: 4, attack: 0.12, hold: 0.36, decay: 0.14, vibrato: [7, 1.6] }, { wave: 'dust', freq: [90, 320], bandpass: [1100, 2100], q: 2, attack: 0.12, hold: 0.36, decay: 0.14, volume: 1.4 }] },
    arrowRelease: { level: -18, layers: [{ wave: 'pluck', freq: 104, bright: 0.75, decay: 0.16, volume: 0.9 }, { wave: 'noise', bandpass: [3000, 900, 0.16], q: 1.2, attack: 0.006, decay: 0.17, volume: 0.45 }, { freq: [200, 78, 0.05], decay: 0.08, volume: 0.8 }] },
    arrowFly: { level: -27, wave: 'noise', bandpass: [[0, 1300], [0.15, 2500], [0.42, 850]], q: 3.2, attack: 0.14, decay: 0.28 },
    arrowHit: { level: -17, layers: [{ wave: 'modal', modes: 'wood', freq: 235, decay: 0.1 }, { wave: 'noise', lowpass: 3400, decay: 0.018, volume: 0.7 }, { wave: 'tri', at: 0.012, freq: 96, tremolo: [29, 0.95], decay: 0.3, volume: 0.3 }] },
    hit: { level: -15, variants: 4, drive: 1.2, layers: [{ freq: [190, 56, 0.06], decay: 0.14 }, { wave: 'noise', lowpass: [4200, 700, 0.05], decay: 0.075, volume: 0.75 }] },
    punch: { level: -15, variants: 4, drive: 1, layers: [{ freq: [150, 48, 0.05], decay: 0.13 }, { wave: 'noise', bandpass: 1050, q: 0.8, decay: 0.055, volume: 1.2 }, { wave: 'noise', highpass: 2600, lowpass: 7000, decay: 0.012, volume: 0.3 }] },
    crit: { level: -12, reverb: [0.8, 0.12], duck: [0.3, 0.35], drive: 0.8, layers: [{ freq: [[0, 210], [0.07, 62], [0.4, 32]], decay: 0.42, volume: 1.1 }, { wave: 'noise', lowpass: [6500, 900, 0.07], decay: 0.12, volume: 0.8 }, { wave: 'modal', modes: 'blade', freq: 1450, decay: 0.5, volume: 0.13 }, { at: 0.03, wave: 'noise', bandpass: [5200, 1500], q: 1, decay: 0.22, volume: 0.2, width: 0.8 }] },
    hurt: { level: -18, layers: [{ wave: 'tri', freq: [360, 165, 0.16], decay: 0.19, lowpass: 1300, volume: 0.7 }, { freq: [160, 60, 0.05], decay: 0.12 }, { wave: 'noise', lowpass: 1800, decay: 0.05, volume: 0.35 }] },
    death: { level: -16, reverb: [1.3, 0.22], duck: [0.3, 0.8], layers: [{ wave: 'tri', freq: [[0, 494], [0.45, 146], [0.95, 58]], vibrato: [8, 0.5], attack: 0.005, decay: 0.95, curve: 3.2, lowpass: [2400, 260] }, { wave: 'noise', bandpass: [2000, 180], q: 0.7, attack: 0.02, decay: 0.7, volume: 0.3, width: 0.7 }, { freq: [140, 40, 0.1], decay: 0.3, volume: 0.9 }] },
    revive: { tonal: true, level: -17, reverb: [1.6, 0.28], duck: [0.3, 1], layers: [{ wave: 'saw', notes: 'C4+G4+C5', attack: 0.5, hold: 0.1, decay: 0.6, lowpass: [300, 2800, 0.6], unison: [2, 9], width: 0.8, volume: 0.5 }, { at: 0.2, notes: 'C5 E5 G5 C6 E6 G6', step: 0.07, fm: [2, [0.9, 0.05, 0.25]], decay: 0.5, volume: 0.7 }, { at: 0.35, notes: 'C7 E7 G7', scatter: [12, 0.6, 0], decay: 0.22, volume: 0.08, width: 0.9 }] },
    explosionSmall: { level: -12, priority: 8, duck: [0.3, 0.4], reverb: [0.9, 0.12], drive: 0.8, layers: [{ wave: 'noise', lowpass: [[0, 6000], [0.07, 1500], [0.5, 170]], decay: 0.58, curve: 4.5, width: 0.5 }, { freq: [[0, 160], [0.08, 60], [0.45, 34]], decay: 0.45, volume: 1.2 }, { wave: 'dust', freq: [900, 60], bandpass: 1900, q: 0.7, at: 0.05, decay: 0.55, volume: 1.2, width: 0.7 }] },
    explosionBig: { level: -9.5, priority: 10, max: 3, duck: [0.6, 1.2], reverb: [2.6, 0.24], drive: 0.8, layers: [{ wave: 'noise', highpass: 900, decay: 0.05, volume: 0.6 }, { wave: 'pink', lowpass: [[0, 7000], [0.1, 1900], [0.6, 480], [1.9, 90]], attack: 0.004, decay: 1.9, curve: 4.5, volume: 1.5, width: 0.7 }, { freq: [[0, 130], [0.12, 54], [1.3, 25]], decay: 1.3, volume: 1.4 }, { at: 0.18, wave: 'modal', modes: 'stone', freq: 430, scatter: [18, 1.1, 0.9, 1.4], decay: 0.05, volume: 0.18, width: 0.9 }, { at: 0.1, wave: 'dust', freq: [900, 40], bandpass: [2400, 900], q: 0.7, decay: 1.3, volume: 0.9, width: 0.9 }] },
    cannon: { level: -11, priority: 8, duck: [0.35, 0.5], reverb: [1.8, 0.18], drive: 1, layers: [{ freq: [[0, 180], [0.06, 62], [0.6, 34]], decay: 0.55, volume: 1.4 }, { wave: 'noise', lowpass: [[0, 4200], [0.06, 900], [0.5, 180]], decay: 0.45 }] },
    shot: { level: -14, reverb: [0.7, 0.12], drive: 1.4, layers: [{ wave: 'noise', lowpass: [9000, 900, 0.07], decay: 0.13 }, { freq: [190, 52, 0.05], decay: 0.12, volume: 1.1 }] },
    laser: { level: -20, layers: [{ wave: 'saw', freq: [1800, 260, 0.13], unison: [2, 12], decay: 0.17, lowpass: 4600 }, { wave: 'square', freq: [900, 130, 0.13], decay: 0.16, lowpass: 2600, volume: 0.45 }] },
    zap: { level: -18, layers: [{ wave: 'saw', freq: [[0, 2400], [0.05, 300], [0.12, 900], [0.25, 110]], fm: [1.41, [5, 0.5]], decay: 0.26, lowpass: 5200 }, { wave: 'noise', highpass: 2600, lowpass: 8000, tremolo: [70, 1], decay: 0.18, volume: 0.35 }] },
    shieldBreak: { level: -14, reverb: [1.1, 0.2], duck: [0.2, 0.4], layers: [{ wave: 'modal', modes: 'glass', freq: 1250, scatter: [16, 0.32, 0.9, 1.6], decay: 0.4, volume: 0.35, width: 0.8 }, { wave: 'saw', freq: [900, 110, 0.35], decay: 0.4, lowpass: 2400, unison: [2, 14], width: 0.5, volume: 0.6 }, { wave: 'noise', bandpass: [4200, 900], q: 0.7, decay: 0.2, volume: 0.6 }] },
    stun: { level: -20, layers: [{ notes: 'E6 C6 D6 B5', step: 0.13, vibrato: [11, 0.9], attack: 0.02, hold: 0.04, decay: 0.16, volume: 0.6 }, { wave: 'modal', modes: 'wood', freq: 420, decay: 0.09 }] },
    slam: { level: -11, priority: 8, duck: [0.4, 0.5], drive: 1, reverb: [1.1, 0.12], layers: [{ freq: [[0, 170], [0.08, 50], [0.6, 28]], decay: 0.6, volume: 1.4 }, { wave: 'noise', lowpass: [3600, 260], decay: 0.28, volume: 0.8 }, { at: 0.05, wave: 'modal', modes: 'stone', freq: 420, scatter: [16, 0.5, 0.8, 1.5], decay: 0.05, volume: 0.3, width: 0.8 }] },
  },

  magic: {
    castFire: { level: -15, reverb: [0.9, 0.14], layers: [{ wave: 'noise', bandpass: [[0, 260], [0.14, 1500], [0.7, 380]], q: 0.7, attack: 0.07, decay: 0.65, curve: 4, width: 0.6 }, { wave: 'brown', lowpass: [700, 160], attack: 0.03, decay: 0.6, volume: 1, tremolo: [15, 0.5] }, { wave: 'dust', freq: [260, 70], bandpass: 2300, q: 0.9, at: 0.05, attack: 0.04, decay: 0.7, volume: 1.4, width: 0.8 }] },
    castIce: { level: -18, reverb: [1.5, 0.26], layers: [{ wave: 'modal', modes: 'glass', notes: 'E6 G6 B6 D7 E7 F#7', scatter: [14, 0.45, 0, 1.3], decay: 0.55, volume: 0.35, width: 0.9 }, { wave: 'noise', bandpass: [6500, 2300], q: 1.4, attack: 0.05, decay: 0.55, volume: 0.35, width: 0.8 }, { wave: 'tri', freq: [1480, 740, 0.4], attack: 0.04, decay: 0.5, volume: 0.2, vibrato: [13, 0.35], lowpass: 3000 }] },
    castLightning: { level: -14, reverb: [1.4, 0.18], duck: [0.25, 0.4], layers: [{ wave: 'noise', highpass: 700, lowpass: [9000, 1800], decay: 0.24, volume: 0.9, gust: [38, 1.6], width: 0.6 }, { wave: 'saw', freq: [[0, 2600], [0.03, 240], [0.07, 1500], [0.13, 160], [0.2, 700], [0.35, 70]], fm: [1.37, [6, 0.6]], decay: 0.36, lowpass: 4200, volume: 0.5 }, { wave: 'brown', lowpass: [500, 110], at: 0.04, attack: 0.02, decay: 0.85, volume: 1.5, width: 0.5 }] },
    castHeal: { tonal: true, level: -19, reverb: [1.8, 0.32], layers: [{ notes: 'C5 E5 G5 B5 C6 E6', step: 0.085, attack: 0.02, decay: 0.55, fm: [1, [0.7, 0.05, 0.3]] }, { wave: 'saw', notes: 'C4+G4+E5', attack: 0.25, hold: 0.15, decay: 0.7, lowpass: 1500, unison: [2, 10], width: 0.8, volume: 0.35 }, { at: 0.2, notes: 'G7 A7 C8', scatter: [9, 0.6, 0], decay: 0.2, volume: 0.05, width: 0.9 }] },
    castShield: { tonal: true, level: -17, reverb: [1.2, 0.2], layers: [{ wave: 'saw', notes: 'C3+G3+C4', attack: 0.14, hold: 0.12, decay: 0.5, lowpass: [[0, 250], [0.2, 2000], [0.8, 500]], unison: [2, 12], width: 0.7, tremolo: [16, 0.4] }, { at: 0.13, wave: 'modal', modes: 'glass', freq: 'G5', decay: 0.8, volume: 0.45 }, { wave: 'noise', bandpass: [400, 2600, 0.2], q: 1.3, attack: 0.14, decay: 0.3, volume: 0.3, width: 0.7 }] },
    castDark: { level: -16, reverb: [1.8, 0.28], layers: [{ wave: 'saw', freq: [110, 52, 0.7], unison: [3, 28], width: 0.8, attack: 0.1, decay: 0.8, lowpass: [1400, 200], drive: 1 }, { wave: 'noise', bandpass: [[0, 2200], [0.5, 320], [0.9, 160]], q: 2.4, attack: 0.2, decay: 0.7, volume: 0.6, width: 0.7 }, { wave: 'saw', freq: [92, 74], vowel: 'o', throat: 0.8, attack: 0.15, decay: 0.7, volume: 0.5, vibrato: [6, 0.5] }] },
    freeze: { level: -17, reverb: [1, 0.2], layers: [{ wave: 'dust', freq: [2600, 200], bandpass: 4200, q: 0.8, decay: 0.45, volume: 2, width: 0.8 }, { wave: 'modal', modes: 'glass', freq: 2100, scatter: [12, 0.3, 0.6, 0.8], decay: 0.3, volume: 0.3, width: 0.8 }, { freq: [900, 300, 0.25], decay: 0.3, volume: 0.3 }] },
    teleport: { level: -17, reverb: [1.2, 0.24], layers: [{ freq: [[0, 220], [0.22, 1760], [0.4, 520]], fm: [2.01, [3, 0.2]], attack: 0.05, decay: 0.42, volume: 0.6, vibrato: [24, 0.4] }, { wave: 'noise', bandpass: [[0, 600], [0.2, 4800], [0.45, 900]], q: 1.6, attack: 0.18, decay: 0.3, width: 0.9, volume: 0.6 }, { at: 0.2, freq: [160, 60, 0.08], decay: 0.2, volume: 0.6 }] },
    spell: { tonal: true, level: -19, reverb: [1.2, 0.24], layers: [{ notes: 'G5 D6 G6', step: 0.045, fm: [1.5, [1.6, 0.05, 0.2]], decay: 0.4 }, { wave: 'noise', bandpass: [900, 3800, 0.2], q: 1.4, attack: 0.08, decay: 0.24, volume: 0.35, width: 0.8 }] },
    chargeUp: { level: -19, layers: [{ wave: 'saw', freq: [90, 420, 1], attack: 0.5, hold: 0.45, decay: 0.12, lowpass: [400, 3800, 1], unison: [2, 14], width: 0.7, tremolo: [18, 0.35] }, { wave: 'noise', bandpass: [500, 5200, 1], q: 2, attack: 0.8, hold: 0.15, decay: 0.12, volume: 0.35, width: 0.8 }] },
  },

  ball: {
    kick: { level: -15, layers: [{ freq: [180, 62, 0.05], decay: 0.12 }, { wave: 'noise', bandpass: 1250, q: 0.8, decay: 0.035, volume: 0.8 }, { wave: 'noise', highpass: 3200, lowpass: 8000, decay: 0.01, volume: 0.25 }] },
    kickHard: { level: -12, duck: [0.15, 0.2], drive: 1, layers: [{ freq: [[0, 230], [0.05, 66], [0.25, 42]], decay: 0.24, volume: 1.2 }, { wave: 'noise', bandpass: 1500, q: 0.7, decay: 0.05, volume: 1 }, { at: 0.02, wave: 'noise', bandpass: [2600, 700], q: 1, attack: 0.02, decay: 0.24, volume: 0.25 }] },
    bounce: { level: -21, layers: [{ wave: 'tri', freq: [235, 150, 0.04], decay: 0.11, lowpass: 1500 }, { wave: 'noise', bandpass: 1500, q: 0.7, decay: 0.018, volume: 0.5 }] },
    net: { level: -21, layers: [{ wave: 'noise', bandpass: [4300, 2200], q: 0.8, attack: 0.03, decay: 0.3, tremolo: [29, 0.6], width: 0.5 }, { freq: [120, 70], decay: 0.1, volume: 0.5 }] },
    post: { level: -15, reverb: [0.9, 0.14], layers: [{ wave: 'modal', modes: [[1, 1, 1], [2.76, 0.8, 0.7], [5.4, 0.45, 0.45], [8.93, 0.2, 0.25]], freq: 395, decay: 0.9 }, { wave: 'noise', lowpass: 3000, decay: 0.015, volume: 0.6 }, { freq: [190, 90, 0.04], decay: 0.08, volume: 0.8 }] },
    bat: { level: -15, layers: [{ wave: 'modal', modes: 'wood', freq: 430, decay: 0.09 }, { wave: 'noise', bandpass: 2400, q: 0.7, decay: 0.014, volume: 0.7 }, { freq: [210, 95, 0.04], decay: 0.07, volume: 0.7 }] },
  },

  crowd: {
    crowdCheer: { level: -16, layers: [
      { wave: 'saw', freq: [[0, 200], [0.35, 330], [1.8, 240]], scatter: [10, 0.45, 0.5], vowel: 'a', throat: 1.05, vibrato: [5.3, 0.45], attack: 0.16, hold: 0.7, decay: 1.1, curve: 3, width: 0.9, volume: 0.5 },
      { wave: 'saw', freq: [[0, 330], [0.3, 480], [1.8, 380]], scatter: [7, 0.5, 0.35], vowel: 'e', throat: 1.15, vibrato: [6, 0.5], attack: 0.16, hold: 0.6, decay: 1, curve: 3, width: 0.9, volume: 0.32 },
      { wave: 'pink', bandpass: [[0, 600], [0.4, 1250], [2.4, 750]], q: 0.6, attack: 0.25, hold: 0.8, decay: 1.4, curve: 3, width: 0.9, volume: 1.1, gust: [3, 0.3] },
      { wave: 'noise', bandpass: 1500, q: 1.1, scatter: [90, 2.3, 0.5], decay: 0.022, width: 0.9, volume: 0.35 }] },
    crowdOoh: { level: -18, layers: [
      { wave: 'saw', freq: [[0, 230], [0.22, 285], [1.3, 160]], scatter: [12, 0.18, 0.45], vowel: 'o', vibrato: [5, 0.25], attack: 0.12, hold: 0.3, decay: 0.9, curve: 3, width: 0.9 },
      { wave: 'saw', freq: [[0, 380], [0.22, 460], [1.3, 260]], scatter: [6, 0.2, 0.3], vowel: 'u', throat: 1.15, attack: 0.12, hold: 0.3, decay: 0.8, curve: 3, width: 0.9, volume: 0.5 },
      { wave: 'pink', bandpass: [700, 420], q: 0.7, attack: 0.15, hold: 0.3, decay: 0.9, width: 0.9, volume: 0.6 }] },
    crowdBoo: { level: -18, layers: [
      { wave: 'saw', freq: [[0, 150], [0.3, 170], [1.6, 120]], scatter: [14, 0.35, 0.45], vowel: 'u', throat: 0.95, attack: 0.18, hold: 0.7, decay: 0.8, curve: 3, width: 0.9 },
      { wave: 'pink', bandpass: 420, q: 0.7, attack: 0.25, hold: 0.7, decay: 0.8, width: 0.9, volume: 0.6 }] },
    applause: { level: -19, layers: [{ wave: 'noise', bandpass: 1350, q: 1, scatter: [230, 2.3, 0.6, 0.85], decay: 0.024, width: 0.95 }, { wave: 'pink', bandpass: 1500, q: 0.7, attack: 0.3, hold: 1.2, decay: 0.9, width: 0.9, volume: 0.22, gust: [7, 0.4] }] },
  },

  props: {
    door: { level: -21, reverb: [0.6, 0.12], layers: [{ wave: 'modal', modes: 'metal', freq: 850, decay: 0.05, volume: 0.6 }, { wave: 'saw', freq: [[0, 36], [0.2, 62], [0.55, 44]], bandpass: [850, 1400], q: 5, at: 0.05, attack: 0.06, hold: 0.34, decay: 0.14, volume: 0.6, vibrato: [5, 2] }, { wave: 'noise', bandpass: 500, q: 0.7, at: 0.05, attack: 0.1, decay: 0.4, volume: 0.3 }] },
    doorClose: { level: -17, reverb: [0.7, 0.14], layers: [{ freq: [140, 52, 0.06], decay: 0.18 }, { wave: 'modal', modes: 'wood', freq: 118, decay: 0.16, volume: 0.8 }, { wave: 'noise', lowpass: 1500, decay: 0.05, volume: 0.6 }, { at: 0.05, wave: 'modal', modes: 'metal', freq: 900, decay: 0.05, volume: 0.35 }] },
    crateBreak: { level: -14, layers: [{ wave: 'noise', bandpass: 1300, q: 0.6, decay: 0.09, volume: 1 }, { wave: 'modal', modes: 'wood', freq: 260, scatter: [15, 0.36, 1, 1.8], decay: 0.1, volume: 0.6, width: 0.7 }, { freq: [150, 52, 0.06], decay: 0.16, volume: 1 }, { at: 0.02, wave: 'dust', freq: [700, 100], bandpass: 2600, q: 0.8, decay: 0.35, volume: 1.2, width: 0.7 }] },
    glass: { level: -16, reverb: [0.7, 0.14], layers: [{ wave: 'noise', highpass: 2400, lowpass: 9000, decay: 0.05, volume: 0.6 }, { wave: 'modal', modes: 'glass', freq: 1500, scatter: [22, 0.6, 1.1, 1.9], decay: 0.26, volume: 0.32, width: 0.85 }, { wave: 'dust', freq: [900, 60], bandpass: 5200, q: 0.8, at: 0.04, decay: 0.5, volume: 0.9, width: 0.9 }] },
    pageTurn: { level: -26, layers: [{ wave: 'noise', bandpass: [[0, 1300], [0.12, 3800], [0.3, 1800]], q: 0.7, attack: 0.09, decay: 0.2, tremolo: [34, 0.6] }, { wave: 'noise', at: 0.23, bandpass: 2300, q: 0.7, decay: 0.05, volume: 0.5 }] },
    stamp: { level: -16, layers: [{ freq: [135, 58, 0.05], decay: 0.13 }, { wave: 'modal', modes: 'wood', freq: 300, decay: 0.06, volume: 0.6 }, { wave: 'noise', lowpass: 2600, decay: 0.025, volume: 0.5 }] },
    typewriter: { level: -22, variants: 4, layers: [{ wave: 'modal', modes: 'metal', freq: 1150, decay: 0.045, volume: 0.45 }, { wave: 'noise', bandpass: 2900, q: 0.8, decay: 0.014, volume: 0.8 }, { wave: 'modal', modes: 'wood', freq: 420, decay: 0.04, volume: 0.6 }] },
    bell: { level: -18, wave: 'modal', modes: 'bell', freq: 1568, decay: 1.4 },
    bigBell: { level: -14, reverb: [2.4, 0.22], layers: [{ wave: 'modal', modes: 'bell', freq: 262, decay: 3.6 }, { wave: 'noise', bandpass: 1500, q: 0.8, decay: 0.02, volume: 0.4 }] },
    gong: { level: -14, reverb: [2.4, 0.2], duck: [0.4, 1.4], layers: [{ wave: 'modal', modes: [[1, 1, 1], [1.52, 0.7, 0.9], [2.03, 0.8, 0.8], [2.6, 0.6, 0.7], [3.27, 0.6, 0.6], [4.1, 0.5, 0.45], [5.2, 0.4, 0.3], [6.4, 0.3, 0.25]], freq: 98, decay: 3.2 }, { wave: 'metal', freq: 170, bandpass: [[0, 600], [0.35, 1700], [2, 700]], q: 0.7, attack: 0.25, decay: 1.8, volume: 0.35 }, { freq: [110, 62, 0.1], decay: 0.3, volume: 0.8 }] },
    scan: { level: -23, vary: [0, 0], layers: [{ wave: [1, 0.2, 0.3, 0.05, 0.1], freq: 1245, attack: 0.003, hold: 0.07, decay: 0.03, curve: 3 }] },
    hammer: { level: -17, layers: [{ wave: 'modal', modes: 'metal', freq: 1250, decay: 0.14, volume: 0.35 }, { wave: 'modal', modes: 'wood', freq: 260, decay: 0.07 }, { wave: 'noise', bandpass: 2600, q: 0.8, decay: 0.012, volume: 0.6 }] },
    build: { tonal: true, level: -17, layers: [{ wave: 'modal', modes: 'wood', freq: 210, decay: 0.1, repeat: [3, 0.09, 1.1, 1.12] }, { wave: 'noise', lowpass: 2400, decay: 0.025, repeat: [3, 0.09, 1.1], volume: 0.5 }, { at: 0.24, notes: 'G5+C6', fm: [2, [0.9, 0.05, 0.2]], decay: 0.4, volume: 0.45 }] },
    upgrade: { tonal: true, level: -18, reverb: [0.9, 0.18], layers: [{ wave: 'modal', modes: 'metal', freq: 900, decay: 0.12, volume: 0.3, repeat: [2, 0.1, 1.1, 1.2] }, { at: 0.12, notes: 'C5 G5 C6', step: 0.06, fm: [2, [1, 0.05, 0.2]], decay: 0.42 }, { at: 0.1, wave: 'noise', bandpass: [800, 4600, 0.3], q: 1.3, attack: 0.2, decay: 0.2, volume: 0.2, width: 0.8 }] },
    grassCut: { level: -24, wave: 'noise', bandpass: [[0, 2000], [0.05, 4400], [0.16, 2400]], q: 0.8, attack: 0.015, decay: 0.15, tremolo: [48, 0.7], width: 0.4 },
    fuse: { level: -25, wave: 'noise', highpass: 2600, lowpass: 7500, attack: 0.03, hold: 0.7, decay: 0.15, gust: [28, 0.9] },
    alarm: { level: -19, gap: 0.3, wave: [1, 0.3, 0.45, 0.1, 0.18], notes: 'A5 - E5 - A5 - E5 -', step: 0.12, attack: 0.006, hold: 0.06, decay: 0.05, curve: 3, lowpass: 3600 },
    heartbeat: { level: -17, vary: [15, 0.05], gap: 0.25, layers: [{ freq: [76, 42, 0.07], attack: 0.006, decay: 0.16 }, { at: 0.2, freq: [64, 38, 0.07], attack: 0.006, decay: 0.18, volume: 0.65 }, { wave: 'noise', lowpass: 240, decay: 0.06, volume: 0.8, repeat: [2, 0.2, 0.6] }] },
    camera: { level: -23, layers: [{ wave: 'noise', bandpass: 3200, q: 0.8, decay: 0.022, repeat: [2, 0.075, 0.8] }, { wave: 'modal', modes: 'metal', freq: 1600, decay: 0.03, repeat: [2, 0.075, 0.8], volume: 0.5 }] },
    crunch: { level: -21, layers: [{ wave: 'dust', freq: [2200, 500], bandpass: 1700, q: 0.7, decay: 0.12, volume: 2, repeat: [2, 0.13, 0.7] }, { wave: 'noise', bandpass: 900, q: 0.7, decay: 0.04, repeat: [2, 0.13, 0.7], volume: 0.5 }] },
    gulp: { level: -20, layers: [{ freq: [190, 420, 0.07], decay: 0.1, repeat: [2, 0.17, 0.8, 0.9] }, { wave: 'noise', lowpass: 700, decay: 0.05, volume: 0.3, repeat: [2, 0.17] }] },
    lever: { level: -19, layers: [{ wave: 'modal', modes: 'metal', freq: 640, decay: 0.09, volume: 0.6, repeat: [2, 0.12, 1.2, 0.85] }, { wave: 'noise', bandpass: 1800, q: 0.8, decay: 0.02, repeat: [2, 0.12, 1.2] }, { at: 0.12, freq: [140, 65, 0.05], decay: 0.1 }] },
  },

  comic: {
    pop: { level: -21, layers: [{ freq: [380, 980, 0.035], decay: 0.06 }, { wave: 'noise', bandpass: 1900, q: 0.8, decay: 0.012, volume: 0.5 }] },
    boing: { level: -18, layers: [{ wave: [1, 0.35, 0.2, 0.1], freq: [[0, 150], [0.07, 330], [0.6, 215]], vibrato: [17, 2.2], decay: 0.62, curve: 4 }, { wave: 'modal', modes: 'metal', freq: 480, decay: 0.12, volume: 0.12 }] },
    honk: { level: -16, gap: 0.12, layers: [{ wave: 'saw', freq: 349, attack: 0.012, hold: 0.16, decay: 0.07, curve: 3, bandpass: 900, q: 0.8, drive: 1.5 }, { wave: 'saw', freq: 440, attack: 0.012, hold: 0.16, decay: 0.07, curve: 3, bandpass: 1100, q: 0.8, drive: 1.5, volume: 0.8 }] },
    clownHorn: { level: -16, gap: 0.15, layers: [{ wave: 'saw', notes: 'A4 . D4', step: 0.11, bend: [-3, 0.05], attack: 0.01, hold: 0.09, decay: 0.09, curve: 3, bandpass: 1150, q: 1.6, drive: 2 }] },
    squeak: { level: -22, layers: [{ freq: [[0, 1100], [0.05, 1750], [0.13, 1300]], fm: [2, 0.8], attack: 0.01, hold: 0.05, decay: 0.08, volume: 0.8 }, { at: 0.17, freq: [[0, 1500], [0.06, 1150]], fm: [2, 0.8], attack: 0.01, decay: 0.09, volume: 0.5 }] },
    quack: { level: -18, layers: [{ wave: 'saw', freq: [[0, 330], [0.05, 390], [0.2, 250]], vowel: 'a', throat: 1.25, attack: 0.015, hold: 0.08, decay: 0.1, curve: 3, drive: 2 }] },
    slideUp: { level: -19, layers: [{ freq: [330, 1320, 0.42], attack: 0.03, hold: 0.34, decay: 0.1, vibrato: [7, 0.25] }, { wave: 'noise', bandpass: [330, 1320, 0.42], q: 8, attack: 0.03, hold: 0.34, decay: 0.08, volume: 0.3 }] },
    slideDown: { level: -19, layers: [{ freq: [1320, 260, 0.6], attack: 0.03, hold: 0.5, decay: 0.12, vibrato: [7, 0.25] }, { wave: 'noise', bandpass: [1320, 260, 0.6], q: 8, attack: 0.03, hold: 0.5, decay: 0.1, volume: 0.3 }] },
    splat: { level: -17, layers: [{ wave: 'noise', lowpass: [2600, 400], decay: 0.12, volume: 0.9 }, { freq: [260, 90, 0.08], decay: 0.12, volume: 0.8 }, { freq: [300, 700, 0.04], scatter: [8, 0.2, 0.7, 1.4], decay: 0.05, volume: 0.35 }] },
    splash: { level: -17, layers: [{ wave: 'noise', bandpass: [[0, 2600], [0.1, 1500], [0.6, 600]], q: 0.6, attack: 0.008, decay: 0.6, width: 0.6 }, { freq: [420, 1000, 0.045], scatter: [16, 0.6, 0.8, 1.3], decay: 0.06, volume: 0.35, width: 0.8 }, { freq: [130, 55, 0.07], decay: 0.2, volume: 0.9 }] },
    bubble: { level: -23, layers: [{ freq: [360, 860, 0.05], decay: 0.07 }, { at: 0.07, freq: [480, 1150, 0.045], decay: 0.06, volume: 0.6 }] },
    tauntWhistle: { tonal: true, level: -19, reverb: [0.7, 0.14], layers: [{ notes: 'G5 E5 A5 - G5 E5 -', step: 0.15, bend: [-0.8, 0.05], attack: 0.025, hold: 0.05, decay: 0.07, curve: 3, vibrato: [6, 0.16, 0.12], fm: [1, 0.12] }, { wave: 'noise', notes: '. .', attack: 0.02, hold: 1, decay: 0.05, volume: 0 }] },
    sadTrombone: { level: -16, reverb: [1, 0.16], layers: [{ wave: 'saw', notes: 'Bb3 - A3 - Ab3 -', step: 0.17, bend: [-0.7, 0.06], attack: 0.03, hold: 0.06, decay: 0.1, lowpass: [[0, 350], [0.09, 1300], [0.4, 700]], q: 1.4 }, { at: 1.02, wave: 'saw', freq: [[0, 196], [0.5, 192], [1.3, 175]], attack: 0.03, hold: 0.75, decay: 0.5, vibrato: [5.6, 0.7, 0.15], lowpass: [[0, 350], [0.1, 1300], [1.2, 450]], q: 1.4 }] },
    rimshot: { level: -15, duck: [0.3, 0.8], reverb: [0.6, 0.1], layers: [{ wave: 'modal', modes: 'drum', freq: 196, decay: 0.22 }, { at: 0.17, wave: 'modal', modes: 'drum', freq: 131, decay: 0.28 }, { wave: 'noise', bandpass: 2000, q: 0.6, decay: 0.05, repeat: [2, 0.17], volume: 0.5 }, { at: 0.4, wave: 'metal', freq: 430, highpass: 4600, decay: 0.8, volume: 0.45 }, { at: 0.4, freq: [140, 55, 0.05], decay: 0.18, volume: 0.9 }] },
    wobble: { level: -20, wave: [1, 0.3, 0.12], freq: [320, 240], vibrato: [13, 1.6], decay: 0.42, curve: 4 },
    kazoo: { tonal: true, level: -19, wave: 'saw', notes: 'C4 C4 E4 G4 - E4 G4 - - -', step: 0.11, bandpass: 1500, q: 1.1, drive: 1.6, attack: 0.012, hold: 0.045, decay: 0.05, curve: 3, vibrato: [7, 0.2, 0.15] },
  },

  loops: {
    engineLoop: { loop: 1.5, level: -24, bus: 'sfx', layers: [{ wave: 'saw', freq: 52, lowpass: 480, q: 1.1, drive: 1.2, vibrato: [3, 0.12], tremolo: [26, 0.35] }, { wave: 'pulse', freq: 26, duty: 0.2, lowpass: 900, volume: 0.45 }, { wave: 'saw', freq: 104, bandpass: 700, q: 1.4, volume: 0.35, tremolo: [26, 0.5] }, { wave: 'noise', bandpass: 1100, q: 0.7, volume: 0.13, tremolo: [52, 0.9] }] },
    mowerLoop: { loop: 1.5, level: -24, bus: 'sfx', layers: [{ wave: 'pulse', freq: 48, duty: 0.14, lowpass: 1300, drive: 1.4, vibrato: [4, 0.18], tremolo: [24, 0.45] }, { wave: 'saw', freq: 192, bandpass: 900, q: 1.2, volume: 0.28, vibrato: [5, 0.12] }, { wave: 'noise', bandpass: 1700, q: 0.8, volume: 0.24, tremolo: [48, 0.85] }, { wave: 'noise', bandpass: 420, q: 1, volume: 0.4, tremolo: [24, 0.6] }, { wave: 'metal', freq: 520, bandpass: 2600, q: 1, volume: 0.05, tremolo: [48, 1] }] },
    hoverLoop: { loop: 2, level: -26, bus: 'sfx', layers: [{ wave: 'saw', freq: 110, unison: [3, 14], width: 0.8, lowpass: 700, tremolo: [6, 0.25] }, { freq: 220, fm: [2, 0.7], volume: 0.35, vibrato: [5, 0.15] }, { wave: 'noise', bandpass: 1300, q: 1.2, volume: 0.12, width: 0.8 }] },
    windLoop: { loop: 6, rate: 22050, level: -31, layers: [{ wave: 'pink', lowpass: 520, wander: [0.35, 0.8], gust: [0.4, 0.5], width: 0.8 }, { wave: 'noise', bandpass: 640, q: 5, wander: [0.3, 0.6], gust: [0.5, 0.9], volume: 0.3, width: 0.5 }, { wave: 'noise', bandpass: 1500, q: 3, wander: [0.5, 0.4], gust: [0.6, 1], volume: 0.06, width: 0.9 }] },
    rainLoop: { loop: 4, rate: 32000, level: -31, layers: [{ wave: 'noise', highpass: 1000, lowpass: 7800, width: 0.95, volume: 0.35, gust: [0.6, 0.15] }, { wave: 'pink', bandpass: 520, q: 0.6, width: 0.8, volume: 0.45 }, { freq: [1500, 2600, 0.012], scatter: [150, 4, 0.7], decay: 0.022, width: 0.95, volume: 0.25 }, { wave: 'noise', bandpass: 3200, q: 1.5, scatter: [120, 4, 0.7], decay: 0.01, width: 0.95, volume: 0.8 }] },
    oceanLoop: { loop: 8, rate: 22050, level: -31, layers: [{ wave: 'pink', bandpass: 620, q: 0.5, wander: [0.13, 1], gust: [0.13, 1], width: 0.9 }, { wave: 'noise', highpass: 1900, gust: [0.13, 1.2], width: 0.95, volume: 0.12 }, { wave: 'brown', lowpass: 200, volume: 0.6, gust: [0.25, 0.5] }] },
    streamLoop: { loop: 4, rate: 32000, level: -31, layers: [{ freq: [500, 1150, 0.05], scatter: [130, 4, 0.9], decay: 0.06, width: 0.8, volume: 0.3 }, { wave: 'pink', bandpass: 900, q: 0.6, width: 0.8, volume: 0.45, gust: [2, 0.3] }] },
    underwaterLoop: { loop: 6, rate: 22050, level: -30, layers: [{ wave: 'brown', lowpass: 260, width: 0.7, gust: [0.3, 0.5], wander: [0.3, 0.6] }, { freq: [230, 520, 0.09], scatter: [16, 6, 0.6], decay: 0.1, width: 0.8, volume: 0.3 }, { freq: 82, fm: [1.5, 0.6], volume: 0.18, tremolo: [0.35, 0.7] }] },
    fireLoop: { loop: 4, rate: 32000, level: -29, layers: [{ wave: 'brown', lowpass: 420, gust: [5, 0.6], width: 0.5 }, { wave: 'pink', bandpass: 900, q: 0.6, gust: [7, 0.7], volume: 0.35, width: 0.6 }, { wave: 'noise', bandpass: 2600, q: 0.9, scatter: [46, 4, 0.8], decay: 0.012, volume: 1.1, width: 0.7 }] },
    birdsLoop: { loop: 8, rate: 32000, level: -32, layers: [{ freq: [[0, 3300], [0.04, 4300], [0.09, 3500]], scatter: [10, 7.6, 0.16], repeat: [4, 0.13, 0.95, 1.02], attack: 0.012, decay: 0.08, width: 0.9, volume: 0.25 }, { freq: [2700, 2150, 0.18], scatter: [4, 7, 0.12], vibrato: [22, 0.7], attack: 0.03, hold: 0.1, decay: 0.12, width: 0.9, volume: 0.25 }, { wave: 'pink', bandpass: 700, q: 0.5, gust: [0.3, 0.6], volume: 0.1, width: 0.9 }] },
    cricketsLoop: { loop: 4, rate: 32000, level: -34, layers: [{ freq: 4350, tremolo: [27, 1], gust: [1.3, 1.1], volume: 0.35 }, { freq: 3900, tremolo: [23, 1], gust: [0.9, 1.2], volume: 0.25, pan: -0.6 }, { freq: 4700, tremolo: [31, 1], gust: [1.1, 1.2], volume: 0.18, pan: 0.7 }, { wave: 'pink', lowpass: 500, volume: 0.3, width: 0.8 }] },
    caveLoop: { loop: 8, rate: 22050, level: -32, reverb: [2.6, 0.5], layers: [{ wave: 'brown', lowpass: 180, volume: 0.6, gust: [0.25, 0.5] }, { freq: [900, 1500, 0.03], scatter: [9, 7.5, 0.5], decay: 0.09, width: 0.8, volume: 0.5 }] },
    crowdLoop: { loop: 6, rate: 22050, level: -30, layers: [{ wave: 'pink', bandpass: 560, q: 0.6, gust: [0.6, 0.35], wander: [0.4, 0.3], width: 0.9 }, { wave: 'saw', freq: [[0, 170], [0.3, 200], [0.9, 150]], scatter: [30, 6, 0.6], vowel: 'a', attack: 0.15, hold: 0.25, decay: 0.5, volume: 0.09, width: 0.95 }, { wave: 'saw', freq: [[0, 210], [0.3, 180]], scatter: [26, 6, 0.6], vowel: 'o', attack: 0.12, hold: 0.2, decay: 0.5, volume: 0.09, width: 0.95 }, { wave: 'noise', bandpass: 1500, q: 1.1, scatter: [40, 6, 0.4], decay: 0.02, width: 0.95, volume: 0.1 }] },
    electricLoop: { loop: 2, level: -29, bus: 'sfx', layers: [{ wave: 'saw', freq: 100, bandpass: 1400, q: 1.2, gust: [9, 0.7] }, { wave: 'noise', highpass: 2600, lowpass: 8000, scatter: [40, 2, 0.4], decay: 0.02, volume: 0.6 }, { wave: 'square', freq: 50, lowpass: 420, volume: 0.35 }] },
    rollLoop: { loop: 1.5, level: -27, bus: 'sfx', layers: [{ wave: 'brown', lowpass: 700, tremolo: [12, 0.4] }, { wave: 'noise', bandpass: 1500, q: 0.7, volume: 0.12, tremolo: [24, 0.6] }] },
    tensionLoop: { loop: 4, rate: 22050, level: -27, layers: [{ wave: 'saw', freq: 'D2', unison: [3, 12], width: 0.8, lowpass: 320, wander: [0.5, 0.7] }, { freq: [70, 42, 0.08], hit: true, repeat: [4, 1], decay: 0.2, volume: 1.6 }, { freq: [62, 38, 0.08], at: 0.2, hit: true, repeat: [4, 1], decay: 0.2, volume: 1 }] },
  },
};

/** Other names people reach for. Lookups also ignore case, spaces, dashes and underscores. */
export const aliases = {
  click: 'tap', select: 'confirm', ok: 'confirm', cancel: 'back', deny: 'error', buzz: 'error', beep: 'countdown', start: 'roundStart', chat: 'message', toast: 'message', warning: 'warn',
  victory: 'win', defeat: 'lose', gameOver: 'lose', goal: 'goalHorn', horn: 'honk', referee: 'whistle', collect: 'pickup', money: 'coin', achievement: 'unlock',
  footstep: 'stepGrass', step: 'stepGrass', footstepGrass: 'stepGrass', footstepStone: 'stepStone', footstepWood: 'stepWood', footstepMetal: 'stepMetal', footstepWater: 'stepWater', footstepSand: 'stepSand', footstepSnow: 'stepSnow',
  swing: 'swordSwing', slash: 'swordSwing', clang: 'parry', shield: 'block', shoot: 'shot', gunshot: 'shot', arrow: 'arrowRelease', bowRelease: 'arrowRelease', explosion: 'explosionSmall', explode: 'explosionSmall', boom: 'explosionBig', damage: 'hurt', die: 'death', respawn: 'revive',
  fire: 'castFire', ice: 'castIce', lightning: 'castLightning', heal: 'castHeal', magic: 'spell', cast: 'spell', cheer: 'crowdCheer', ooh: 'crowdOoh', clap: 'applause', boo: 'crowdBoo',
  doorOpen: 'door', wood: 'crateBreak', shatter: 'glass', page: 'pageTurn', paper: 'pageTurn', register: 'cash', barcode: 'scan', spring: 'boing', whistleTaunt: 'tauntWhistle', taunt: 'tauntWhistle', carHorn: 'honk',
  engine: 'engineLoop', mower: 'mowerLoop', wind: 'windLoop', rain: 'rainLoop', ocean: 'oceanLoop', waves: 'oceanLoop', underwater: 'underwaterLoop', campfire: 'fireLoop', birds: 'birdsLoop', crickets: 'cricketsLoop', night: 'cricketsLoop', crowd: 'crowdLoop', cave: 'caveLoop', river: 'streamLoop',
};
