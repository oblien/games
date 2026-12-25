// All audio here belongs to the city. The game never accesses a microphone.
export function cityAudio() {
  let ctx,
    volume,
    enabled = true;
  function unlock() {
    if (!enabled) return;
    try {
      if (ctx) {
        if (ctx.state === 'suspended') void ctx.resume();
        return;
      }
      ctx = new AudioContext();
      volume = ctx.createGain();
      volume.gain.value = 0.42;
      volume.connect(ctx.destination);
      const rain = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
      const data = rain.getChannelData(0);
      let p = 0;
      for (let i = 0; i < data.length; i++) {
        p = 0.76 * p + 0.23 * (Math.random() * 2 - 1);
        data[i] = p * 0.165;
      }
      const wind = ctx.createBufferSource();
      wind.buffer = rain;
      wind.loop = true;
      wind.connect(volume);
      wind.start();
    } catch {
      enabled = false;
    }
  }
  function note(freq, duration, amp = 0.13, delay = 0, end = freq, type = 'sine') {
    if (!enabled || !volume) return;
    const o = ctx.createOscillator(),
      v = ctx.createGain(),
      start = ctx.currentTime + delay;
    o.type = type;
    o.frequency.value = freq;
    o.frequency.exponentialRampToValueAtTime(end, start + duration);
    v.gain.setValueAtTime(0.0001, start);
    v.gain.exponentialRampToValueAtTime(amp, start + 0.012);
    v.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    o.connect(v);
    v.connect(volume);
    o.start(start);
    o.stop(start + duration + 0.01);
  }
  return {
    unlock,
    toggle(on) {
      enabled = on;
      if (volume) volume.gain.setTargetAtTime(on ? 0.42 : 0, ctx.currentTime, 0.015);
    },
    play(type) {
      if (type === 'fly') {
        note(208, 0.42, 0.09, 0, 882, 'triangle');
        note(471, 0.34, 0.06, 0.12, 1250);
      } else if (type === 'land') note(155, 0.14, 0.12, 0, 46, 'triangle');
      else if (type === 'light') [784, 988, 1175, 1568].forEach((n, i) => note(n, 0.78, 0.115, i * 0.095));
      else if (type === 'pounce') {
        note(116, 0.27, 0.078, 0, 490, 'triangle');
        note(346, 0.17, 0.034, 0.07, 640);
      } else if (type === 'turn') {
        note(440, 0.4, 0.14, 0, 220);
        note(330, 0.55, 0.09, 0.16, 493);
      } else if (type === 'jump') note(185, 0.15, 0.043, 0, 351);
      else if (type === 'search' || type === 'empty') {
        const wood = type === 'search' ? 172 : 108;
        for (const delay of [0, 0.16]) note(wood, 0.12, 0.19, delay, 56, 'triangle');
      } else if (type === 'tag') {
        note(293, 0.38);
        note(146, 0.63, 0.1, 0.146);
      } else if (type === 'hide' || type === 'leave') note(422, 0.32, 0.065, 0, 240);
      else if (['start', 'end', 'go'].includes(type)) {
        const motif = type === 'end' ? [392, 494, 659, 784] : type === 'go' ? [659, 988] : [587, 784];
        motif.forEach((v, i) => {
          note(v, 0.89, 0.16, 0.13 * i);
          note(v * 2, 0.53, 0.033, 0.13 * i + 0.02);
        });
      }
    },
  };
}
