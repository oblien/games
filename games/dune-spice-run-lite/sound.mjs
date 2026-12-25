export const effectNames = ['bomb-drop', 'bomb-impact', 'aircraft-pass', 'sand-dive', 'sand-breach', 'plane-swallow', 'rock-hit'];

export function createSoundEffects() {
  const buffers = new Map(), active = new Set(), played = Object.fromEntries(effectNames.map(name => [name, 0]));
  let context, master, analyser, loading, enabled = false, error = '';

  async function prepare() {
    try {
      if (!context) {
        context = new (window.AudioContext || window.webkitAudioContext)();
        master = context.createGain(); master.gain.value = .8;
        const compressor = context.createDynamicsCompressor();
        compressor.threshold.value = -18; compressor.knee.value = 12; compressor.ratio.value = 3;
        analyser = context.createAnalyser(); analyser.fftSize = 1024;
        master.connect(compressor).connect(analyser).connect(context.destination);
      }
      if (context.state === 'suspended') await context.resume();
      loading ||= Promise.all(effectNames.map(async name => {
        if (buffers.has(name)) return;
        const response = await fetch(new URL(`assets/effects/${name}.mp3`, import.meta.url));
        if (!response.ok) throw Error(`Cannot load ${name}: ${response.status}`);
        buffers.set(name, await context.decodeAudioData(await response.arrayBuffer()));
      })).catch(cause => { loading = null; throw cause; });
      await loading; error = '';
    } catch (cause) { error = cause.message; }
  }

  function stop() {
    for (const voice of active) { voice.source.stop(); voice.alive = false; }
    active.clear();
  }

  function play(name, { volume = 1, pan = 0, rate = 1 } = {}) {
    if (!enabled || context?.state !== 'running' || !buffers.has(name)) return null;
    if (active.size >= 8) active.values().next().value.source.stop();
    const source = context.createBufferSource(), gain = context.createGain(), panner = context.createStereoPanner();
    source.buffer = buffers.get(name); source.loop = false; source.playbackRate.value = rate;
    gain.gain.value = Math.max(0, Math.min(1, volume)); panner.pan.value = Math.max(-1, Math.min(1, pan));
    source.connect(gain).connect(panner).connect(master);
    const voice = {
      source, alive: true,
      mix(volume, pan) {
        gain.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)), context.currentTime, .08);
        panner.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), context.currentTime, .08);
      }
    };
    source.onended = () => { voice.alive = false; active.delete(voice); source.disconnect(); gain.disconnect(); panner.disconnect(); };
    active.add(voice); played[name]++; source.start();
    return voice;
  }

  return {
    prepare, play, stop,
    setEnabled(on) { enabled = on; if (on) void prepare(); else stop(); },
    get state() {
      const samples = new Float32Array(1024);
      analyser?.getFloatTimeDomainData(samples);
      return {
        on: enabled, ready: buffers.size, context: context?.state || 'closed', active: active.size,
        ambient: false, loops: [...active].filter(voice => voice.source.loop).length, error, played: { ...played },
        output: Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length)
      };
    }
  };
}
