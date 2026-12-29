// Tiny synthesized cues, using the island's audio context and engine.
export function cue(audio, event) {
  if (!audio) return;
  function tone(a, b, life, gain, type = 'sine', delay = 0) {
    const t = audio.currentTime + delay,
      osc = audio.createOscillator(),
      level = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(a, t);
    osc.frequency.exponentialRampToValueAtTime(b, t + life);
    level.gain.setValueAtTime(0, t);
    level.gain.linearRampToValueAtTime(gain, t + 0.013);
    level.gain.setTargetAtTime(0.00001, t + life * 0.45, life * 0.116);
    osc.connect(level).connect(audio.destination);
    osc.start(t);
    osc.stop(t + life + 0.08);
  }
  switch (event) {
    case 'quack':
      tone(535, 223, 0.122, 0.043, 'sawtooth', 0.25);
      tone(610, 304, 0.117, 0.034, 'triangle', 0.38);
      tone(410, 201, 0.151, 0.034, 'sawtooth', 0.56);
      break;
    case 'beep':
    case 'reply': {
      const k = event === 'beep' ? 1 : 1.32,
        h = event === 'beep' ? 0.067 : 0.034;
      tone(350 * k, 333 * k, 0.194, h, 'triangle');
      tone(436 * k, 426 * k, 0.188, h * 0.73);
      tone(354 * k, 331 * k, 0.255, h, 'triangle', 0.135);
      tone(440 * k, 421 * k, 0.21, h * 0.72, 'sine', 0.135);
      break;
    }
    case 'ferry':
      tone(199, 180, 0.55, 0.09, 'triangle');
      tone(290, 270, 0.57, 0.047, 'sine', 0.044);
      break;
    case 'thud':
    case 'landing':
      tone(115, 38, 0.22, 0.21, 'triangle');
      break;
    case 'board':
    case 'park':
      tone(135, 62, 0.13, 0.099, 'triangle');
      break;
    case 'go':
      tone(840, 841, 0.42, 0.09);
      break;
    case 'tick':
      tone(420, 420, 0.15, 0.058);
      break;
    case 'jump':
    case 'launch':
      tone(172, 408, 0.18, 0.065);
      break;
    case 'fly':
    case 'dash':
      tone(96, 630, 0.35, 0.052, 'triangle');
      break;
    case 'collect':
    case 'pickup':
    case 'lap':
    case 'finish':
    case 'delivered':
      tone(747, 858, 0.33, 0.083);
      tone(1494, 1716, 0.35, 0.02, 'sine', 0.05);
      break;
    case 'gate':
    case 'job':
    case 'arrive':
    case 'reset':
      tone(590, 701, 0.18, 0.064);
      break;
  }
}
