// Short, procedural effects only. All audio obeys the ONVO sound and focus switches.
export function effects() {
  let ctx,
    noise,
    gain,
    enabled = true;
  function unlock() {
    if (!window.AudioContext || !enabled) return;
    if (!ctx) {
      ctx = new AudioContext();
      noise = ctx.createBuffer(1, ctx.sampleRate * 1.6, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      gain = ctx.createGain();
      gain.gain.value = 0.5;
      const limiter = ctx.createDynamicsCompressor();
      gain.connect(limiter);
      limiter.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  function pulse(hz, end, len, level, delay = 0, pan = 0, wave = 'noise') {
    if (!ctx || !enabled || level < 0.004) return;
    const t = ctx.currentTime + delay,
      g = ctx.createGain(),
      p = ctx.createStereoPanner();
    p.pan.value = Math.min(1, Math.max(-1, pan));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    g.connect(p);
    p.connect(gain);
    if (wave === 'noise') {
      const src = ctx.createBufferSource(),
        f = ctx.createBiquadFilter();
      src.buffer = noise;
      f.type = 'lowpass';
      f.frequency.setValueAtTime(hz, t);
      f.frequency.exponentialRampToValueAtTime(end, t + len);
      src.connect(f);
      f.connect(g);
      src.start(t, Math.random() * 0.32);
      src.stop(t + len);
    } else {
      const o = ctx.createOscillator();
      o.type = wave;
      o.frequency.setValueAtTime(hz, t);
      o.frequency.exponentialRampToValueAtTime(end, t + len);
      o.connect(g);
      o.start(t);
      o.stop(t + len);
    }
  }
  return {
    unlock,
    set(on) {
      enabled = on;
      if (gain) gain.gain.value = on ? 0.5 : 0;
    },
    shot(id, level = 1, pan = 0) {
      const len = [0.28, 0.21, 0.17, 0.57, 0.74, 0.38][id],
        pitch = [138, 201, 192, 103, 92, 134][id];
      pulse(9700, 750, 0.095, 0.64 * level, 0, pan);
      pulse(2700, 80, len, 0.93 * level, 0, pan);
      pulse(pitch, 38, len * 0.58, 0.56 * level, 0, pan, 'triangle');
      pulse(3300, 410, 0.13, 0.27 * level, len * 0.48, pan);
      pulse(970, 180, len * 0.9, 0.16 * level, 0.11, -pan);
    },
    slash(level, pan, hit) {
      pulse(4400, 160, 0.28, 0.59 * level, 0, pan);
      pulse(390, 73, 0.17, 0.22 * level, 0, pan, 'triangle');
      if (hit) {
        pulse(5610, 860, 0.125, 0.47 * level, 0.042, pan);
        pulse(231, 54, 0.16, 0.41 * level, 0.038, pan, 'sine');
      }
    },
    hit(head) {
      pulse(1450, head ? 3400 : 750, 0.076, 0.24, 0, 0, 'sine');
      pulse(6200, 650, 0.11, 0.44);
    },
    step(level = 1, pan = 0, surface = 'grass') {
      if (surface === 'water') {
        pulse(3100, 380, 0.31, 0.36 * level, 0, pan);
        pulse(360, 780, 0.14, 0.16 * level, 0.064, pan, 'sine');
      } else if (surface === 'slide') {
        pulse(1800, 90, 0.52, 0.52 * level, 0, pan);
        pulse(5300, 450, 0.35, 0.19 * level, 0.043, pan);
      } else {
        const wood = surface === 'wood';
        pulse(wood ? 780 : 540, 65, 0.19, 0.39 * level, 0, pan);
        pulse(wood ? 4100 : 2800, 640, 0.14, (wood ? 0.16 : 0.092) * level, 0.028, pan);
        if (wood) pulse(236, 120, 0.126, 0.19 * level, 0.013, pan, 'triangle');
      }
    },
    click() {
      pulse(2800, 720, 0.055, 0.26);
      pulse(540, 125, 0.092, 0.17, 0.019, 0, 'sine');
    },
    reload() {
      pulse(4500, 140, 0.19, 0.36);
      pulse(3100, 600, 0.097, 0.48, 0.32);
      pulse(6500, 1800, 0.13, 0.42, 0.7);
    },
    breath(id, volume = 1, pan = 0) {
      pulse([1100, 7900, 4300][id], 140, 0.78, 0.85 * volume, 0, pan);
      pulse([157, 1820, 535][id], id === 1 ? 408 : 45, 0.62, 0.22 * volume, 0.032, pan, 'triangle');
      if (id === 2)
        for (let k = 0; k < 4; k++) pulse(7100, 475, 0.14, 0.53 * volume, 0.04 + k * 0.064, pan);
    },
    warn(id) {
      pulse(4400, 1100, 0.44, 0.28);
      pulse(75 + id * 25, 197, 0.64, 0.34, 0, 0, 'triangle');
      pulse(140, 67, 0.83, 0.37, 0.31, 0, 'sawtooth');
    },
    grow(spring) {
      pulse(1000, 380, 0.34, 0.62);
      pulse(83, spring ? 960 : 226, 0.48, 0.29, 0, 0, 'triangle');
      pulse(3400, 510, 0.24, 0.35, 0.1);
    },
    fuse(pan, remaining) {
      pulse(remaining < 0.7 ? 1610 : 980, 720, 0.078, 0.22, 0, pan, 'triangle');
      pulse(4340, 1260, 0.055, 0.16, 0, pan);
    },
    victory() {
      pulse(240, 48, 0.67, 0.59, 0, 0, 'triangle');
      pulse(5200, 740, 0.94, 0.46);
      for (let j = 0; j < 7; j++) pulse(8300, 970, 0.32, 0.13, 0.22 + 0.051 * j, Math.sin(j * 4));
    },
    crack() {
      pulse(10300, 1300, 0.47, 0.59);
      pulse(1650, 450, 0.21, 0.21, 0.04, 0, 'triangle');
    },
    blast() {
      pulse(740, 42, 1.21, 1);
      pulse(97, 23, 0.84, 0.83, 0, 0, 'sine');
      pulse(8700, 220, 0.41, 0.62);
    },
  };
}
