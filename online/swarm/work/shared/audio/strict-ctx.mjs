const ok = (v) => { if (!Number.isFinite(v)) throw new TypeError('The provided float value is non-finite.'); return v; };
class Param {
  get value() { return this._v; }
  set value(v) { this._v = ok(v); }
  constructor(value = 0) {
    this._v = value;
    this.calls = [];
  }
  setValueAtTime(v, t) { this.value = v; this.calls.push(['set', v, t]); }
  linearRampToValueAtTime(v, t) { this.value = v; this.calls.push(['line', v, t]); }
  exponentialRampToValueAtTime(v, t) { this.value = v; this.calls.push(['curve', v, t]); }
  setTargetAtTime(v, t, c) { this.value = v; ok(t); ok(c); this.calls.push(['target', v, t, c]); }
  cancelScheduledValues() {}
}
class FakeNode {
  constructor(kind) {
    this.kind = kind;
    this.to = new Set();
    for (const p of ['gain', 'frequency', 'Q', 'pan', 'playbackRate', 'delayTime', 'threshold', 'knee', 'ratio', 'attack', 'release', 'detune']) this[p] = new Param(p === 'gain' || p === 'playbackRate' ? 1 : 0);
  }
  connect(node) { this.to.add(node); }
  disconnect() { this.to.clear(); }
  start(t, offset) { this.started = t; this.offset = offset; FakeContext.started.push(this); }
  stop(t) { this.stopped = t; }
}
class FakeContext {
  static started = [];
  constructor() {
    this.state = 'running';
    this.sampleRate = 48000;
    this.destination = new FakeNode('destination');
    this.t0 = performance.now();
  }
  get currentTime() { return (performance.now() - this.t0) / 1000; }
  createBuffer(channels, length, rate) {
    const data = Array.from({ length: channels }, () => new Float32Array(length));
    return { numberOfChannels: channels, length, sampleRate: rate, duration: length / rate, getChannelData: (i) => data[i], copyToChannel: (d, i) => data[i].set(d) };
  }
  decodeAudioData(bytes, done, fail) { // the old callback form, like Safari before 14.1
    if (!bytes.byteLength) return void setTimeout(() => fail(Error('empty')), 1);
    setTimeout(() => done(this.createBuffer(1, bytes.byteLength, 1000)), 1);
  }
  suspend() { this.state = 'suspended'; return Promise.resolve(); }
  resume() { this.state = 'running'; return Promise.resolve(); }
}
for (const kind of ['Gain', 'BufferSource', 'BiquadFilter', 'StereoPanner', 'Convolver', 'WaveShaper', 'DynamicsCompressor', 'Delay', 'Oscillator']) FakeContext.prototype['create' + kind] = () => new FakeNode(kind);


export { FakeContext, FakeNode };
