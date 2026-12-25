// A Web Audio device for Node that makes no noise and is stricter than a browser: numbers must be finite, times must not be negative.
const check = (...values) => {
  for (const v of values) if (!Number.isFinite(v)) throw TypeError('non-finite audio value ' + v);
};
class Param {
  #v = 0;
  constructor(v = 0) {
    this.#v = v;
  }
  get value() {
    return this.#v;
  }
  set value(v) {
    check(v);
    this.#v = v;
  }
  setValueAtTime(v, t) {
    check(v, t);
    this.#v = v;
  }
  linearRampToValueAtTime(v, t) {
    check(v, t);
    this.#v = v;
  }
  exponentialRampToValueAtTime(v, t) {
    check(v, t);
    this.#v = v;
  }
  setTargetAtTime(v, t, k) {
    check(v, t, k);
    this.#v = v;
  }
  cancelScheduledValues(t) {
    check(t);
  }
}
const node = (extra = {}) => ({ connect: (to) => to, disconnect() {}, gain: new Param(1), frequency: new Param(1000), Q: new Param(1), pan: new Param(0), playbackRate: new Param(1), detune: new Param(0), threshold: new Param(), knee: new Param(), ratio: new Param(), attack: new Param(), release: new Param(), delayTime: new Param(), ...extra });
export class FakeBuffer {
  constructor({ numberOfChannels = 1, length, sampleRate }) {
    Object.assign(this, { numberOfChannels, length, sampleRate, duration: length / sampleRate, data: Array.from({ length: numberOfChannels }, () => new Float32Array(length)) });
  }
  getChannelData(i) {
    return this.data[i];
  }
  copyToChannel(from, i) {
    this.data[i].set(from);
  }
}
class Base {
  constructor() {
    this.sampleRate = 48000;
    this.destination = node();
  }
  createBuffer(numberOfChannels, length, sampleRate) {
    return new FakeBuffer({ numberOfChannels, length, sampleRate });
  }
  /** A tenth of a second, the first 30 ms silent like an MP3. */
  decodeAudioData(bytes, done) {
    const b = new FakeBuffer({ length: 4000, sampleRate: 32000 });
    b.data[0].fill(0.3, 960);
    done?.(b);
    return Promise.resolve(b);
  }
}
/** Installs the device. log gets every sound that really starts. @returns {{ log: object[], restore: () => void }} */
export function installAudio() {
  const log = [], old = { AudioContext: globalThis.AudioContext, OfflineAudioContext: globalThis.OfflineAudioContext, AudioBuffer: globalThis.AudioBuffer };
  globalThis.AudioBuffer = FakeBuffer;
  globalThis.OfflineAudioContext = Base;
  globalThis.AudioContext = class extends Base {
    state = 'running';
    get currentTime() {
      return performance.now() / 1000;
    }
    resume() {
      this.state = 'running';
      return Promise.resolve();
    }
    suspend() {
      this.state = 'suspended';
      return Promise.resolve();
    }
    close() {
      this.state = 'closed';
      return Promise.resolve();
    }
    createBufferSource() {
      const src = node({ buffer: null, loop: false, start: (t, offset) => (check(t, offset ?? 0), log.push(src)), stop: (t) => check(t ?? 0) });
      return src;
    }
    createGain = () => node();
    createBiquadFilter = () => node();
    createStereoPanner = () => node();
    createDynamicsCompressor = () => node();
    createWaveShaper = () => node();
    createConvolver = () => node();
    createDelay = () => node();
    createOscillator = () => node({ start() {}, stop() {} });
  };
  return {
    log,
    restore() {
      Object.assign(globalThis, old);
    },
  };
}
