export function audio() {
  let ctx,
    gain,
    enabled = true,
    focused = true,
    next = 0,
    bar = 0;
  function arm() {
    if (!enabled || !focused || !window.AudioContext) return;
    if (!ctx) {
      ctx = new AudioContext();
      gain = ctx.createGain();
      gain.gain.value = 0.29;
      gain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  function play(hz, vol = 0.14, duration = 0.5, delay = 0, wave = 'sine') {
    if (!ctx || ctx.state !== 'running' || !enabled || !focused) return;
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime + delay;
    o.type = wave;
    o.frequency.value = hz;
    o.connect(g);
    g.connect(gain);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    o.start(t);
    o.stop(t + duration + 0.01);
  }
  function ring(j) {
    const f = [392, 494, 587, 784][j];
    play(f, 0.36, 0.78);
    play(f * 2, 0.1, 0.36);
  }
  function advance() {
    if (!ctx || !enabled || !focused) return;

    if (ctx.currentTime < next) return;
    const bass = [98, 73.42, 82.4, 61.74, 65.41, 98, 73.42, 73.42];
    const f = bass[bar++ % 8];
    play(f, 0.075, 4, 0, 'triangle');
    play(f * 3, 0.04, 2.4, 0.15);
    if (bar % 2) play(f * 4, 0.044, 2.35, 0.96);
    next = ctx.currentTime + 2.55;
  }
  function sync() {
    if (gain) gain.gain.setTargetAtTime(enabled && focused ? 0.29 : 0, ctx.currentTime, 0.05);
  }
  return {
    arm,
    play,
    advance,
    ring,
    focus(v) {
      focused = v;
      sync();
    },
    enable(v) {
      enabled = v;
      sync();
    },
  };
}
