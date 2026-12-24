/**
 * Original Series-Style Stadium Audio Engine (V13. Onset-Aligned Pure Sample Playback + Live Crowd Bed).
 *
 * Plays all 9 real ElevenLabs v3 MP3 assets (assets/sfx/*.mp3):
 *   kick_power, pass_crisp, flux_field, hyper_jump, tackle_hit, goal_cheer,
 *   footstep, cage_impact, stadium_crowd.
 *
 * ZERO procedural oscillator or noise synthesis, strictly WebAudio sample
 * playback (AudioBufferSourceNode) starting at each clip's measured waveform
 * RMS onset offset so every sound lands crisply on the exact animation/contact frame!
 */
import { MusicDirector } from './music.js';

export const SFX_FILES = {
  kick_power: './assets/sfx/kick_power.mp3',
  pass_crisp: './assets/sfx/pass_crisp.mp3',
  flux_field: './assets/sfx/flux_field.mp3',
  hyper_jump: './assets/sfx/hyper_jump.mp3',
  tackle_hit: './assets/sfx/tackle_hit.mp3',
  goal_cheer: './assets/sfx/goal_cheer.mp3',
  footstep: './assets/sfx/footstep.mp3',
  cage_impact: './assets/sfx/cage_impact.mp3',
  stadium_crowd: './assets/sfx/stadium_crowd.mp3',
};

/**
 * Measured waveform RMS onset offsets (seconds) of each ElevenLabs v3 MP3 clip
 * so WebAudio starts playback right at the true acoustic transient (zero leading silence lag!).
 */
export const SFX_ONSET_OFFSETS_SEC = {
  cage_impact: 0.030,
  flux_field: 0.027,
  footstep: 0.025,
  goal_cheer: 0.0,
  hyper_jump: 0.085,
  kick_power: 0.014,
  pass_crisp: 0.027,
  tackle_hit: 0.065,
  stadium_crowd: 0.0,
};

export class StadiumAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.limiter = null;
    this.enabled = true;
    this.muted = false;
    this.buffers = new Map();
    this._loading = false;
    this._loadedCount = 0;
    this._lastCageImpactAt = -10;
    this._lastPostClangAt = -10;
    this._lastFluxAt = -10;
    this._lastStepAt = -10;
    this._lastKickAt = -10;
    this._lastTackleAt = -10;
    this._lastJumpAt = -10;
    this._lastSaveAt = -10;
    this._lastGoalAt = -10;
    this._crowdSource = null;
    this._crowdGain = null;
    this._crowdBaseGain = 0.08;
    this._crowdSwellUntil = 0;
    this._crowdCurrentGain = 0;
    this.playCounts = {};
    for (const k of Object.keys(SFX_FILES)) this.playCounts[k] = 0;
    this._captureNode = null;
    this._captureL = [];
    this._captureR = [];
    this._capturing = false;
    this._mediaDest = null;
    this.music = new MusicDirector(this);
  }

  setMuted(muted) {
    this.muted = !!muted;
    this.enabled = !this.muted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0.0 : 0.72, now, 0.02);
    }
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  unlock() {
    if (!this.enabled) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;
      this.limiter = this.ctx.createDynamicsCompressor();
      this.limiter.threshold.value = -6;
      this.limiter.knee.value = 8;
      this.limiter.ratio.value = 4;
      this.limiter.attack.value = 0.003;
      this.limiter.release.value = 0.12;
      this.masterGain.connect(this.limiter);
      this.limiter.connect(this.ctx.destination);
      this._preloadAll();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this._ensureCrowdAmbience();
    this.music.start();
  }

  get _busOut() {
    return this.masterGain || this.ctx?.destination;
  }

  get crowdAmbienceActive() {
    return Boolean(this._crowdSource && this.enabled);
  }

  get crowdGainLevel() {
    return Number((this._crowdCurrentGain || 0).toFixed(3));
  }

  _ensureCrowdAmbience() {
    if (!this.ctx || !this.enabled || this._crowdSource) return;
    const buf = this.buffers.get('stadium_crowd');
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.loopStart = 0.15;
      src.loopEnd = Math.max(1.0, buf.duration - 0.15);
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(this._crowdBaseGain, now + 0.65);
      src.connect(gain).connect(this._busOut);
      src.start(0, 0.15);
      this._crowdSource = src;
      this._crowdGain = gain;
      this._crowdCurrentGain = this._crowdBaseGain;
      this.playCounts.stadium_crowd = (this.playCounts.stadium_crowd || 0) + 1;
    } catch {
      // Ignore autoplay lock before gesture
    }
  }

  /**
   * Smoothly swell the live stadium crowd bed on shots, Flux boosts, GK saves, and goals!
   */
  swellCrowd(boost = 0.25, holdSec = 1.4) {
    if (!this.ctx || !this.enabled) return;
    this._ensureCrowdAmbience();
    if (!this._crowdGain) return;
    const now = this.ctx.currentTime;
    const target = Math.min(0.62, this._crowdBaseGain + Math.max(0.04, boost));
    this._crowdCurrentGain = target;
    this._crowdSwellUntil = Math.max(this._crowdSwellUntil, now + holdSec);
    try {
      this._crowdGain.gain.cancelScheduledValues(now);
      this._crowdGain.gain.setTargetAtTime(target, now, 0.12);
      this._crowdGain.gain.setTargetAtTime(this._crowdBaseGain, now + holdSec, 0.65);
    } catch {
      // Safe fallback
    }
  }

  async _preloadAll() {
    if (this._loading || !this.ctx) return;
    this._loading = true;
    await Promise.all(
      Object.entries(SFX_FILES).map(async ([key, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          const buf = await this.ctx.decodeAudioData(arr);
          this.buffers.set(key, buf);
          this._loadedCount += 1;
          if (key === 'stadium_crowd') {
            this._ensureCrowdAmbience();
          }
        } catch {
          // Sample unavailable; do not synthesize procedural audio
        }
      }),
    );
  }

  get loadedCount() {
    return this._loadedCount;
  }

  get expectedCount() {
    return Object.keys(SFX_FILES).length;
  }

  /**
   * V17 MediaStreamAudioDestinationNode tap off the post-limiter master mix so
   * Playwright / MediaRecorder captures synchronized game SFX + stadium crowd audio!
   */
  getAudioStream() {
    this.unlock();
    if (!this.ctx || !this.limiter || typeof this.ctx.createMediaStreamDestination !== 'function') {
      return null;
    }
    if (!this._mediaDest) {
      this._mediaDest = this.ctx.createMediaStreamDestination();
      this.limiter.connect(this._mediaDest);
    }
    return this._mediaDest.stream;
  }

  startMixCapture() {
    this.unlock();
    if (!this.ctx || !this.limiter) return false;
    this._captureL = [];
    this._captureR = [];
    if (!this._captureNode) {
      this._captureNode = this.ctx.createScriptProcessor(4096, 2, 2);
      this._captureNode.onaudioprocess = (ev) => {
        if (!this._capturing) return;
        this._captureL.push(new Float32Array(ev.inputBuffer.getChannelData(0)));
        this._captureR.push(new Float32Array(ev.inputBuffer.getChannelData(1)));
      };
      const mute = this.ctx.createGain();
      mute.gain.value = 0;
      this.limiter.connect(this._captureNode);
      this._captureNode.connect(mute);
      mute.connect(this.ctx.destination);
    }
    this._capturing = true;
    return true;
  }

  stopMixCapture() {
    this._capturing = false;
    if (!this.ctx || !this._captureL.length) return null;
    const sr = this.ctx.sampleRate;
    const total = this._captureL.reduce((acc, a) => acc + a.length, 0);
    const byteLen = 44 + total * 4;
    const buf = new ArrayBuffer(byteLen);
    const dv = new DataView(buf);
    const writeStr = (off, s) => {
      for (let i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    dv.setUint32(4, byteLen - 8, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, 2, true);
    dv.setUint32(24, sr, true);
    dv.setUint32(28, sr * 4, true);
    dv.setUint16(32, 4, true);
    dv.setUint16(34, 16, true);
    writeStr(36, 'data');
    dv.setUint32(40, total * 4, true);
    let offset = 44;
    for (let c = 0; c < this._captureL.length; c++) {
      const L = this._captureL[c];
      const R = this._captureR[c];
      for (let i = 0; i < L.length; i++) {
        const cl = Math.max(-1, Math.min(1, L[i]));
        const cr = Math.max(-1, Math.min(1, R[i]));
        dv.setInt16(offset, cl < 0 ? cl * 32768 : cl * 32767, true);
        dv.setInt16(offset + 2, cr < 0 ? cr * 32768 : cr * 32767, true);
        offset += 4;
      }
    }
    const bytes = new Uint8Array(buf);
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    this._captureL = [];
    this._captureR = [];
    return { sampleRate: sr, durationSec: Number((total / sr).toFixed(3)), wavBase64: btoa(bin) };
  }

  _playBuffer(key, { gain = 0.72, rate = 1.0, jitter = 0.04, onsetSec = null } = {}) {
    if (!this.ctx || !this.enabled) return false;
    const buf = this.buffers.get(key);
    if (!buf) return false;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = Math.max(0.65, rate + (Math.random() - 0.5) * jitter * 2);
    const g = this.ctx.createGain();
    const now = this.ctx.currentTime;
    const offset = Math.max(0, Math.min(buf.duration - 0.05, onsetSec ?? SFX_ONSET_OFFSETS_SEC[key] ?? 0));
    if (offset > 0.002) {
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(gain, now + 0.004);
    } else {
      g.gain.value = gain;
    }
    src.connect(g).connect(this._busOut);
    src.start(now, offset);
    this.playCounts[key] = (this.playCounts[key] || 0) + 1;
    return true;
  }

  playKick(flux = false, isPass = false) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    if (now - this._lastKickAt < 0.15) return;
    this._lastKickAt = now;
    if (isPass) {
      this._playBuffer('pass_crisp', { gain: 0.48, rate: 1.0, jitter: 0.05 });
      return;
    }
    this._playBuffer(flux ? 'kick_power' : 'pass_crisp', {
      gain: flux ? 0.72 : 0.62,
      rate: flux ? 1.0 : 0.94,
      jitter: 0.04,
    });
    this.swellCrowd(flux ? 0.20 : 0.10, 1.1);
  }

  playSave(isCatch = true) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    if (now - this._lastSaveAt < 0.35) return;
    this._lastSaveAt = now;
    this._playBuffer(isCatch ? 'tackle_hit' : 'pass_crisp', {
      gain: 0.52,
      rate: isCatch ? 1.08 : 0.90,
      jitter: 0.04,
    });
    this.swellCrowd(0.24, 1.5);
  }

  playFluxIgnite() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    if (now - this._lastFluxAt < 2.2) return;
    this._lastFluxAt = now;
    this._playBuffer('flux_field', { gain: 0.24, rate: 1.0, jitter: 0.03 });
    this.swellCrowd(0.08, 0.85);
  }

  playHyperJump(fluxBoost = false) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    if (now - this._lastJumpAt < 0.45) return;
    this._lastJumpAt = now;
    this._playBuffer('hyper_jump', {
      gain: fluxBoost ? 0.54 : 0.36,
      rate: fluxBoost ? 1.04 : 0.94,
      jitter: 0.04,
    });
    if (fluxBoost) this.swellCrowd(0.14, 1.0);
  }

  playTackle() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    if (now - this._lastTackleAt < 0.35) return;
    this._lastTackleAt = now;
    this._playBuffer('tackle_hit', { gain: 0.52, rate: 1.0, jitter: 0.05 });
  }

  playPostClang(intensity = 0.85) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    if (now - this._lastPostClangAt < 0.14) return;
    this._lastPostClangAt = now;
    const gain = Math.min(0.84, 0.38 + Math.max(0.15, Math.min(1.0, intensity)) * 0.42);
    this._playBuffer('cage_impact', { gain, rate: 1.06, jitter: 0.04 });
    this.swellCrowd(0.24, 1.2);
  }

  playCageImpact(impactSpeed = 8.0) {
    if (!this.ctx || !this.enabled) return;
    if (impactSpeed < 2.2) return;
    const now = this.ctx.currentTime;
    if (now - this._lastCageImpactAt < 0.18) return;
    this._lastCageImpactAt = now;
    const norm = Math.max(0.2, Math.min(1.0, (impactSpeed - 2.0) / 14.0));
    const gain = 0.30 + norm * 0.48;
    this._playBuffer('cage_impact', { gain, rate: 0.94 + norm * 0.12, jitter: 0.05 });
  }

  playGoal() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    if (now - this._lastGoalAt < 1.5) return;
    this._lastGoalAt = now;
    this._playBuffer('goal_cheer', { gain: 0.76, rate: 1.0, jitter: 0.02 });
    this.swellCrowd(0.42, 3.0);
    this.music.goal();
  }

  playStep(intensity = 0.55) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    if (now - this._lastStepAt < 0.30) return;
    this._lastStepAt = now;
    const clamped = Math.max(0.25, Math.min(1.0, intensity));
    this._playBuffer('footstep', {
      gain: 0.035 + clamped * 0.045,
      rate: 0.94 + clamped * 0.08,
      jitter: 0.06,
    });
  }
}
