/**
 * Soundtrack: a menu loop, a match loop and a goal sting, played through the
 * StadiumAudio master gain, so the SOUND switch and the shell's sound switch
 * silence it with everything else.
 *
 * Nothing is fetched before the first tap: StadiumAudio.unlock() calls start().
 *
 * Each loop file holds PAD seconds of its own tail before the loop and PAD
 * seconds of its own head after it, so the audio is periodic across the whole
 * file. loopStart/loopEnd then join seamlessly even when a decoder adds or
 * keeps the mp3 encoder delay: a shift of a few ms only moves the phase.
 */
const PAD = 0.5;

export const MUSIC_TRACKS = {
  menu: { url: './assets/music/gf_menu.mp3', loopSeconds: 44.35634920634921, startAt: 25.45, level: 0.42 },
  match: { url: './assets/music/gf_match.mp3', loopSeconds: 39.37680272108844, startAt: 0, level: 0.34 },
};
export const MUSIC_STING = { url: './assets/music/gf_sting.mp3', level: 0.62 };

const VOLUME_KEY = 'gf.music.volume';
const DEFAULT_VOLUME = 0.7;
const CROSSFADE_S = 1.4;
const PAUSED_FACTOR = 0.55;
const GOAL_DUCK = 0.2;
const GOAL_DUCK_HOLD_S = 3.2;

function storedVolume() {
  try {
    const raw = localStorage.getItem(VOLUME_KEY);
    if (raw === null) return DEFAULT_VOLUME;
    const v = Number(raw);
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

export class MusicDirector {
  constructor(audio) {
    this.audio = audio;
    this.volume = storedVolume();
    this.bus = null;
    this.buffers = new Map();
    this._pending = new Map();
    this.scene = 'off';
    this.paused = false;
    this.playing = null;
    this._sceneOf = null;
    this._timer = null;
    this.stingCount = 0;
  }

  get ctx() {
    return this.audio.ctx;
  }

  start() {
    const ctx = this.ctx;
    if (!ctx || this.bus) return;
    this.bus = ctx.createGain();
    this.bus.gain.value = this.volume;
    this.duck = ctx.createGain();
    this.bus.connect(this.duck).connect(this.audio._busOut);
    this._load('menu');
    this._load('sting');
    this._apply();
  }

  follow(sceneOf) {
    this._sceneOf = sceneOf;
    if (this._timer || typeof setInterval === 'undefined') return;
    this._timer = setInterval(() => this._poll(), 250);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => this._poll());
    }
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, Number(v) || 0));
    try { localStorage.setItem(VOLUME_KEY, String(this.volume)); } catch {}
    if (this.bus) this.bus.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    return this.volume;
  }

  goal() {
    const ctx = this.ctx;
    if (!ctx || !this.bus) return;
    const now = ctx.currentTime;
    const g = this.duck.gain;
    g.cancelScheduledValues(now);
    g.setTargetAtTime(GOAL_DUCK, now, 0.05);
    g.setTargetAtTime(1, now + GOAL_DUCK_HOLD_S, 0.6);
    const buf = this.buffers.get('sting');
    if (!buf) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.value = MUSIC_STING.level;
    src.connect(gain).connect(this.bus);
    src.start(now);
    this.stingCount += 1;
  }

  _poll() {
    if (!this._sceneOf) return;
    const hidden = typeof document !== 'undefined' && document.hidden;
    let want;
    try {
      want = hidden ? { scene: 'off', paused: false } : this._sceneOf();
    } catch {
      return;
    }
    if (want.scene === this.scene && !!want.paused === this.paused) return;
    this.scene = want.scene;
    this.paused = !!want.paused;
    this._apply();
  }

  _apply() {
    const ctx = this.ctx;
    if (!ctx || !this.bus) return;
    const name = this.scene in MUSIC_TRACKS ? this.scene : null;
    if (this.playing && this.playing.name !== name) this._fadeOut(this.playing);
    if (this.playing && this.playing.name === name) {
      this._level(this.playing);
      return;
    }
    this.playing = null;
    if (!name) return;
    const buf = this.buffers.get(name);
    if (!buf) {
      this._load(name).then((loaded) => { if (loaded) this._apply(); });
      return;
    }
    const track = MUSIC_TRACKS[name];
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.loopStart = PAD;
    src.loopEnd = Math.min(buf.duration, PAD + track.loopSeconds);
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    src.connect(gain).connect(this.bus);
    src.start(ctx.currentTime, PAD + track.startAt);
    this.playing = { name, src, gain };
    this._level(this.playing);
    if (name === 'menu') this._load('match');
  }

  _level(p) {
    const target = MUSIC_TRACKS[p.name].level * (this.paused ? PAUSED_FACTOR : 1);
    const now = this.ctx.currentTime;
    p.gain.gain.cancelScheduledValues(now);
    p.gain.gain.setTargetAtTime(target, now, CROSSFADE_S / 4);
  }

  _fadeOut(p) {
    const now = this.ctx.currentTime;
    p.gain.gain.cancelScheduledValues(now);
    p.gain.gain.setTargetAtTime(0.0001, now, CROSSFADE_S / 5);
    try { p.src.stop(now + CROSSFADE_S + 0.2); } catch {}
  }

  _load(name) {
    if (this.buffers.has(name)) return Promise.resolve(this.buffers.get(name));
    if (this._pending.has(name)) return this._pending.get(name);
    const url = name === 'sting' ? MUSIC_STING.url : MUSIC_TRACKS[name].url;
    const job = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${url}`);
        return r.arrayBuffer();
      })
      .then((bytes) => new Promise((resolve, reject) => this.ctx.decodeAudioData(bytes, resolve, reject)))
      .then((buf) => {
        this.buffers.set(name, buf);
        return buf;
      })
      .catch((err) => {
        console.warn('[music] not loaded:', name, err && err.message ? err.message : err);
        this._pending.delete(name);
        return null;
      });
    this._pending.set(name, job);
    return job;
  }

  get debug() {
    return {
      scene: this.scene,
      paused: this.paused,
      playing: this.playing ? this.playing.name : null,
      volume: this.volume,
      loaded: [...this.buffers.keys()],
      stings: this.stingCount,
      ctxState: this.ctx ? this.ctx.state : 'none',
    };
  }
}
