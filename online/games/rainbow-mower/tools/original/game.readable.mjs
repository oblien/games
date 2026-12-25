import * as THREE from 'three'
var midiToHz = (e4) => 440 * 2 ** ((e4 - 69) / 12), MELODY_A = [
  72,
  null,
  76,
  null,
  79,
  null,
  76,
  74,
  71,
  null,
  74,
  null,
  79,
  null,
  null,
  76,
  72,
  null,
  76,
  79,
  81,
  null,
  79,
  null,
  77,
  null,
  76,
  null,
  74,
  null,
  null,
  null
], MELODY_B = [
  76,
  null,
  79,
  null,
  84,
  null,
  81,
  79,
  74,
  null,
  79,
  null,
  83,
  null,
  79,
  null,
  81,
  null,
  79,
  76,
  72,
  null,
  76,
  null,
  77,
  null,
  74,
  null,
  79,
  null,
  74,
  null
], BASS = [48, 52, 43, 47, 45, 48, 41, 43, 48, 55, 43, 50, 45, 52, 41, 43], CHORDS = [
  [60, 64, 67],
  [59, 62, 67],
  [60, 64, 69],
  [60, 65, 69]
], CUT_SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19], Ju = [72, 76, 79, 84, 88], Yu = [76, 79, 83, 88], Xu = [72, 76, 79, 84, 83, 84], Zu = [0, 0.08, 0.16, 0.24, 0.34, 0.44], Qu = [0.18, 0.18, 0.18, 0.22, 0.16, 0.52], $u = [60, 64, 67], ed = 20, td = 32, MowerAudio = class {
  ctx = null;
  master = null;
  sfx = null;
  music = null;
  musicDuck = null;
  noise = null;
  nextMusic = 0;
  musicStep = 0;
  nextCut = 0;
  nextGrind = 0;
  nextCoin = 0;
  nextClunk = 0;
  activeVoices = 0;
  muted = false;
  suspended = false;
  unlock() {
    if (!this.ctx) {
      let e4 = new AudioContext();
      this.ctx = e4;
      let t = e4.createDynamicsCompressor();
      t.threshold.value = -10, t.knee.value = 18, t.ratio.value = 4, t.attack.value = 5e-3, t.release.value = 0.12, this.master = e4.createGain(), this.master.gain.value = this.muted || this.suspended ? 0 : 0.95, t.connect(this.master), this.master.connect(e4.destination), this.sfx = e4.createGain(), this.sfx.gain.value = 0.92, this.sfx.connect(t);
      let n = e4.createBiquadFilter();
      n.type = `lowpass`, n.frequency.value = 4200, n.Q.value = 0.5, this.musicDuck = e4.createGain(), this.musicDuck.gain.value = 1, this.music = e4.createGain(), this.music.gain.value = 0.52, this.music.connect(n), n.connect(this.musicDuck), this.musicDuck.connect(t);
      let r2 = Math.ceil(e4.sampleRate * 0.35);
      this.noise = e4.createBuffer(1, r2, e4.sampleRate);
      let i = this.noise.getChannelData(0);
      for (let e5 = 0; e5 < r2; e5++) i[e5] = Math.random() * 2 - 1;
      this.nextMusic = e4.currentTime + 0.06, this.applyMute();
    }
    !this.suspended && this.ctx.state === `suspended` && this.ctx.resume();
  }
  setMuted(e4) {
    this.muted = e4, this.applyMute();
  }
  setSuspended(e4) {
    if (this.suspended === e4) return;
    this.suspended = e4;
    let t = this.ctx;
    if (t) {
      if (e4) {
        if (this.master) {
          let e5 = t.currentTime;
          this.master.gain.cancelScheduledValues(e5), this.master.gain.setValueAtTime(0, e5);
        }
        t.state === `running` && t.suspend();
      } else t.state === `suspended` && t.resume(), this.applyMute();
    }
  }
  close() {
    let e4 = this.ctx;
    this.ctx = null, this.master = null, this.sfx = null, this.music = null, this.musicDuck = null, this.activeVoices = 0, e4 && e4.state !== `closed` && e4.close();
  }
  applyMute() {
    if (this.master && this.ctx) {
      if (this.suspended) {
        let e4 = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(e4), this.master.gain.setValueAtTime(0, e4);
      } else this.glide(this.master.gain, this.muted ? 0 : 0.95, 0.03);
    }
  }
  duckMusic(e4, t) {
    let n = this.ctx, r2 = this.musicDuck;
    if (!n || !r2) return;
    let i = n.currentTime;
    r2.gain.cancelScheduledValues(i), r2.gain.setValueAtTime(r2.gain.value, i), r2.gain.linearRampToValueAtTime(e4, i + 0.03), r2.gain.setTargetAtTime(1, i + t, 0.22);
  }
  update() {
    let e4 = this.ctx, t = this.music;
    if (!e4 || !t || this.muted || this.suspended || e4.state !== `running`) return;
    let n = 0.242, r2 = e4.currentTime;
    this.nextMusic < r2 - n && (this.nextMusic = r2);
    let i = 0;
    for (; this.nextMusic < r2 + 0.42 && i < 4; ) {
      let e5 = this.musicStep++ % 64, r3 = this.nextMusic, a = Math.floor(e5 / 8), o2 = e5 % 8, s = e5 < 32 ? MELODY_A[e5] : MELODY_B[e5 - 32];
      if (s !== null) {
        let e6 = midiToHz(s);
        this.marimba(r3, e6, 0.28, 0.145, t);
      }
      if (e5 % 4 == 0) {
        let n2 = midiToHz(BASS[e5 / 4]);
        this.softTone(r3, n2, 0.42, `sine`, 0.19, t, 8e-3), this.softTone(r3, n2 * 2, 0.18, `triangle`, 0.045, t, 8e-3);
      }
      if (o2 === 2 || o2 === 6) {
        let e6 = CHORDS[a % CHORDS.length];
        for (let n2 = 0; n2 < e6.length; n2++) this.softTone(r3, midiToHz(e6[n2]), 0.22, `triangle`, 0.036, t, 0.012);
      }
      (o2 === 0 || o2 === 4) && this.softKick(r3, 0.11, t), o2 % 2 == 1 && this.shaker(r3, o2 === 3 || o2 === 7 ? 0.028 : 0.018, t), this.nextMusic += n, i++;
    }
  }
  glide(e4, t, n) {
    let r2 = this.ctx.currentTime;
    e4.cancelScheduledValues(r2), e4.setValueAtTime(e4.value, r2), e4.setTargetAtTime(t, r2, n);
  }
  cut(e4, t) {
    let n = this.ctx;
    if (!n || this.muted || this.suspended || !this.sfx || n.currentTime < this.nextCut || this.activeVoices >= ed)
      return;
    let r2 = n.currentTime;
    this.nextCut = r2 + 0.065;
    let i = Math.max(0, Math.min(CUT_SCALE.length - 1, Math.round(e4) % CUT_SCALE.length)), a = 0.985 + Math.random() * 0.03, o2 = midiToHz(72 + CUT_SCALE[i]) * a, s = 0.13 + Math.min(0.08, t * 0.01);
    this.marimba(r2, o2, 0.11, s, this.sfx, this.activeVoices < 12), this.noiseBurst(r2, 0.034, 0.065, 2200 + i * 140, 1.4, this.sfx);
  }
  grind(e4) {
    let t = this.ctx;
    if (!t || this.muted || this.suspended || !this.sfx || t.currentTime < this.nextGrind || this.activeVoices >= ed)
      return;
    let n = t.currentTime;
    this.nextGrind = n + 0.13, this.noiseBurst(n, 0.045, 0.045, 760 + e4 * 35, 1.8, this.sfx);
  }
  coin(e4 = 1) {
    let t = this.ctx;
    if (!t || this.muted || this.suspended || !this.sfx || t.currentTime < this.nextCoin || this.activeVoices >= ed)
      return;
    let n = t.currentTime;
    this.nextCoin = n + 0.065;
    let r2 = 988 * Math.min(1.85, e4), i = this.activeVoices < 14;
    this.bell(n, r2, 0.14, 0.11, this.sfx, i), i && this.bell(n + 0.038, r2 * 1.335, 0.18, 0.095, this.sfx, true);
  }
  upgrade() {
    let e4 = this.ctx;
    if (!e4 || this.muted || this.suspended || !this.sfx) return;
    let t = e4.currentTime;
    for (let e5 = 0; e5 < Ju.length; e5++) this.bell(t + e5 * 0.055, midiToHz(Ju[e5]), 0.24, 0.13, this.sfx);
  }
  booster() {
    let e4 = this.ctx;
    if (!e4 || this.muted || this.suspended || !this.sfx) return;
    let t = e4.currentTime;
    this.softTone(t, 440, 0.18, `sine`, 0.11, this.sfx, 6e-3, 1046);
    for (let e5 = 0; e5 < Yu.length; e5++) this.bell(t + 0.04 + e5 * 0.045, midiToHz(Yu[e5]), 0.24, 0.12, this.sfx);
  }
  bomb() {
    let e4 = this.ctx;
    if (!e4 || this.muted || this.suspended || !this.sfx) return;
    let t = e4.currentTime;
    this.softTone(t, 165, 0.34, `sine`, 0.32, this.sfx, 4e-3, 38), this.softTone(t, 280, 0.16, `triangle`, 0.14, this.sfx, 3e-3, 64), this.noiseBurst(t, 0.22, 0.18, 950, 0.7, this.sfx), this.bell(t + 0.08, midiToHz(84), 0.26, 0.11, this.sfx), this.bell(t + 0.13, midiToHz(88), 0.28, 0.1, this.sfx);
  }
  clear() {
    let e4 = this.ctx;
    if (!e4 || this.muted || this.suspended || !this.sfx) return;
    let t = e4.currentTime;
    for (let e5 = 0; e5 < Xu.length; e5++) this.bell(t + Zu[e5], midiToHz(Xu[e5]), Qu[e5], 0.15, this.sfx);
    for (let e5 = 0; e5 < $u.length; e5++)
      this.softTone(t + 0.44, midiToHz($u[e5]), 0.6, `triangle`, 0.075, this.sfx, 0.02);
    this.duckMusic(0.45, 0.9);
  }
  click() {
    let e4 = this.ctx;
    e4 && !this.muted && !this.suspended && this.sfx && this.softTone(e4.currentTime, 660, 0.045, `sine`, 0.11, this.sfx, 3e-3, 440);
  }
  deny() {
    let e4 = this.ctx;
    if (!e4 || this.muted || this.suspended || !this.sfx) return;
    let t = e4.currentTime;
    this.softTone(t, 330, 0.09, `triangle`, 0.12, this.sfx, 5e-3, 290), this.softTone(t + 0.085, 240, 0.14, `triangle`, 0.13, this.sfx, 5e-3, 185);
  }
  clunk() {
    let e4 = this.ctx;
    if (!e4 || this.muted || this.suspended || !this.sfx || e4.currentTime < this.nextClunk) return;
    let t = e4.currentTime;
    this.nextClunk = t + 0.42, this.softTone(t, 155, 0.11, `sine`, 0.16, this.sfx, 4e-3, 72), this.noiseBurst(t, 0.04, 0.06, 380, 1.5, this.sfx);
  }
  softTone(e4, t, n, r2, i, a, o2 = 5e-3, s = 0) {
    let c = this.ctx;
    if (!c || this.activeVoices >= td) return;
    let l = c.createOscillator();
    l.type = r2, l.frequency.setValueAtTime(t, e4), s > 0 && l.frequency.exponentialRampToValueAtTime(s, e4 + n);
    let u = c.createGain();
    u.gain.setValueAtTime(1e-4, e4), u.gain.linearRampToValueAtTime(i, e4 + o2), u.gain.exponentialRampToValueAtTime(1e-4, e4 + n), l.connect(u), u.connect(a), this.activeVoices++, l.onended = () => {
      this.activeVoices > 0 && this.activeVoices--, l.disconnect(), u.disconnect();
    }, l.start(e4), l.stop(e4 + n + 0.02);
  }
  marimba(e4, t, n, r2, i, a = true) {
    this.softTone(e4, t, n, `sine`, r2, i, 4e-3), a && this.softTone(e4, t * 3.98, Math.min(0.045, n * 0.35), `sine`, r2 * 0.18, i, 2e-3);
  }
  bell(e4, t, n, r2, i, a = true) {
    this.softTone(e4, t, n, `sine`, r2, i, 3e-3), a && this.softTone(e4, t * 2, n * 0.55, `sine`, r2 * 0.32, i, 2e-3);
  }
  softKick(e4, t, n) {
    this.softTone(e4, 118, 0.11, `sine`, t, n, 3e-3, 46);
  }
  shaker(e4, t, n) {
    this.noiseBurst(e4, 0.028, t, 6200, 2.2, n);
  }
  noiseBurst(e4, t, n, r2, i, a) {
    let o2 = this.ctx;
    if (!o2 || !this.noise || this.activeVoices >= td) return;
    let s = o2.createBufferSource();
    s.buffer = this.noise;
    let c = o2.createBiquadFilter();
    c.type = `bandpass`, c.frequency.value = r2, c.Q.value = i;
    let l = o2.createGain();
    l.gain.setValueAtTime(1e-4, e4), l.gain.linearRampToValueAtTime(n, e4 + 3e-3), l.gain.exponentialRampToValueAtTime(1e-4, e4 + t), s.connect(c), c.connect(l), l.connect(a), this.activeVoices++, s.onended = () => {
      this.activeVoices > 0 && this.activeVoices--, s.disconnect(), c.disconnect(), l.disconnect();
    }, s.start(e4), s.stop(e4 + t + 0.02);
  }
}, GRASS_TYPES = [
  {
    id: 0,
    key: `meadow`,
    name: `Meadow`,
    hp: 1,
    value: 1,
    carry: 1,
    base: `#12963a`,
    tip: `#8cf23c`,
    soil: `#0e7a34`,
    mowed: `#c6ee78`,
    ui: `#7bea3a`,
    height: 0.78,
    rStart: 0,
    rFull: 0,
    threshold: 0,
    patchSize: 1,
    note: 0
  },
  {
    id: 1,
    key: `sunny`,
    name: `Sunny`,
    hp: 3,
    value: 4,
    carry: 4,
    base: `#f08a00`,
    tip: `#ffe030`,
    soil: `#c56a00`,
    mowed: `#fff0a0`,
    ui: `#ffd426`,
    height: 0.88,
    rStart: 9,
    rFull: 48,
    threshold: 0.6,
    patchSize: 13,
    note: 4
  },
  {
    id: 2,
    key: `blossom`,
    name: `Blossom`,
    hp: 8,
    value: 11,
    carry: 3,
    base: `#d4187a`,
    tip: `#ff8fd2`,
    soil: `#a5105d`,
    mowed: `#ffd3ec`,
    ui: `#ff6fc4`,
    height: 0.98,
    rStart: 30,
    rFull: 105,
    threshold: 0.6,
    patchSize: 15,
    note: 7
  },
  {
    id: 3,
    key: `frost`,
    name: `Frost`,
    hp: 20,
    value: 30,
    carry: 4,
    base: `#0b6fd6`,
    tip: `#70f2ff`,
    soil: `#0a55a6`,
    mowed: `#cdf5ff`,
    ui: `#4fdcff`,
    height: 1.08,
    rStart: 80,
    rFull: 175,
    threshold: 0.6,
    patchSize: 17,
    note: 9
  },
  {
    id: 4,
    key: `royal`,
    name: `Royal`,
    hp: 50,
    value: 80,
    carry: 5,
    base: `#5418c4`,
    tip: `#c98bff`,
    soil: `#40119a`,
    mowed: `#e6d2ff`,
    ui: `#b377ff`,
    height: 1.18,
    rStart: 140,
    rFull: 255,
    threshold: 0.6,
    patchSize: 18,
    note: 12
  },
  {
    id: 5,
    key: `ember`,
    name: `Ember`,
    hp: 125,
    value: 210,
    carry: 8,
    base: `#b80f1c`,
    tip: `#ff8a1e`,
    soil: `#8c0b16`,
    mowed: `#ffd3b0`,
    ui: `#ff6a2b`,
    height: 1.28,
    rStart: 215,
    rFull: 345,
    threshold: 0.6,
    patchSize: 19,
    note: 16
  },
  {
    id: 6,
    key: `prism`,
    name: `Prism`,
    hp: 300,
    value: 550,
    carry: 14,
    base: `#6a4cff`,
    tip: `#ffffff`,
    soil: `#4a35c0`,
    mowed: `#f7f1ff`,
    ui: `#ffffff`,
    height: 1.42,
    rStart: 300,
    rFull: 450,
    threshold: 0.6,
    patchSize: 20,
    note: 19
  }
], TYPE_COUNT = GRASS_TYPES.length, FIELD = {
  cell: 0.5,
  chunkCells: 32,
  safeRadius: 7,
  regrowSeconds: 55,
  regrowPerTier: 0.3,
  seed: 1337
}, CHUNK_SIZE = FIELD.cell * FIELD.chunkCells, SAW = {
  tick: 0.1,
  depth: 1.05,
  forward: 1.35,
  stopLine: 0.78,
  minPushSpeed: 0.45
}, DRIVE = {
  speed: 7.6,
  accel: 46,
  decel: 62,
  turnRate: 13,
  turnRateWide: 6.5
}, COMBO = {
  fillSeconds: 14,
  graceSeconds: 1.1,
  drainPerSecond: 0.3,
  toughBonus: 4e-3,
  tiers: [
    {
      at: 0,
      mult: 1,
      label: ``
    },
    {
      at: 0.18,
      mult: 1.25,
      label: `NICE!`
    },
    {
      at: 0.38,
      mult: 1.5,
      label: `GREAT!`
    },
    {
      at: 0.58,
      mult: 2,
      label: `AWESOME!`
    },
    {
      at: 0.78,
      mult: 2.5,
      label: `ON FIRE!`
    },
    {
      at: 0.97,
      mult: 3,
      label: `RAINBOW FRENZY!`
    }
  ]
};
function damageAt(e4) {
  return Math.round((1 + 0.6 * e4) * 1.3 ** e4);
}
function widthAt(e4) {
  return e4 <= 20 ? 2.6 + 0.45 * e4 : 11.6 + 0.55 * (e4 - 20);
}
function roundPrice(e4) {
  if (e4 < 100) return Math.round(e4 / 5) * 5;
  let t = 10 ** (Math.floor(Math.log10(e4)) - 1);
  return Math.round(e4 / t) * t;
}
function powerCost(e4) {
  return roundPrice(400 * 1.85 ** e4);
}
function widthCost(e4) {
  return roundPrice(550 * 1.62 ** e4);
}
function packSlotsAt(e4) {
  return 108 + e4 * 54;
}
function balesFor(e4) {
  return Math.floor(Math.max(0, e4) / 75);
}
var BOOST_MS = 18e4;
function packCost(e4) {
  return roundPrice(100 * 1.35 ** e4);
}
function fullPackSpeed(e4) {
  return (35 + 65 * Math.min(10, Math.max(0, Math.floor(e4))) / 10) / 100;
}
function strengthCost(e4) {
  return roundPrice(450 * 1.7 ** e4);
}
function speedMult(e4) {
  return 1 + Math.min(4, Math.max(0, Math.floor(e4))) * 0.1;
}
var SPEED_COSTS = [8e3, 55e3, 3e5, 15e5];
function speedCost(e4) {
  return SPEED_COSTS[Math.min(Math.max(0, Math.floor(e4)), SPEED_COSTS.length - 1)];
}
var BLADE_TIERS = [
  {
    name: `Steel`,
    blade: `#dfe7f2`,
    bladeEdge: `#8fa0b8`,
    deck: `#ff4d42`,
    accent: `#ffd23f`,
    glow: `#ffffff`,
    glowStrength: 0,
    teeth: 12,
    toothDepth: 0.2,
    hook: 0.35,
    rainbow: false
  },
  {
    name: `Gold`,
    blade: `#ffd23f`,
    bladeEdge: `#ff9d00`,
    deck: `#2f7bff`,
    accent: `#ffffff`,
    glow: `#ffd866`,
    glowStrength: 0.35,
    teeth: 14,
    toothDepth: 0.24,
    hook: 0.5,
    rainbow: false
  },
  {
    name: `Emerald`,
    blade: `#3dffa2`,
    bladeEdge: `#00c46a`,
    deck: `#1c2b52`,
    accent: `#3dffa2`,
    glow: `#3dffa2`,
    glowStrength: 0.6,
    teeth: 8,
    toothDepth: 0.34,
    hook: 0.75,
    rainbow: false
  },
  {
    name: `Plasma`,
    blade: `#ff5fe0`,
    bladeEdge: `#c41fff`,
    deck: `#3a1466`,
    accent: `#ff5fe0`,
    glow: `#ff4fe0`,
    glowStrength: 0.85,
    teeth: 6,
    toothDepth: 0.42,
    hook: 1,
    rainbow: false
  },
  {
    name: `Storm`,
    blade: `#8ffbff`,
    bladeEdge: `#2aa8ff`,
    deck: `#12182e`,
    accent: `#8ffbff`,
    glow: `#6fe8ff`,
    glowStrength: 1.05,
    teeth: 18,
    toothDepth: 0.3,
    hook: 0.6,
    rainbow: false
  },
  {
    name: `Prism`,
    blade: `#ffffff`,
    bladeEdge: `#ffd1f7`,
    deck: `#fff6ff`,
    accent: `#ff7ad9`,
    glow: `#ffffff`,
    glowStrength: 1.3,
    teeth: 5,
    toothDepth: 0.5,
    hook: 0.9,
    rainbow: true
  }
];
function tierOf(e4) {
  return Math.min(BLADE_TIERS.length - 1, Math.floor(e4 / 3));
}
function hitsToCut(e4, t, n = 1) {
  return Math.max(1, Math.ceil(e4.hp * n / t));
}
var OLD_SAVE_KEY = `rainbow-mower.save.v1`, BOOSTERS = {
  bomb: {
    name: `BOOM!`,
    emoji: `\u{1F4A3}`,
    color: `#ff6a3d`,
    dark: `#c4281c`,
    seconds: 0,
    hint: `clears a big circle`
  },
  turbo: {
    name: `TURBO!`,
    emoji: `\u26A1`,
    color: `#ffd23a`,
    dark: `#e08a00`,
    seconds: 10,
    hint: `x3 damage, faster`
  },
  mega: {
    name: `MEGA SAW!`,
    emoji: `\u2194\uFE0F`,
    color: `#4fc8ff`,
    dark: `#1767d6`,
    seconds: 10,
    hint: `saw x1.8 wider`
  },
  rainbow: {
    name: `DOUBLE COINS!`,
    emoji: `\u{1F308}`,
    color: `#ff7ad9`,
    dark: `#8a3dff`,
    seconds: 15,
    hint: `x2 coins`
  },
  cash: {
    name: `CASH OUT!`,
    emoji: `\u{1F4B8}`,
    color: `#6ee86a`,
    dark: `#1f9a3a`,
    seconds: 0,
    hint: `sells the pack`
  }
}, BOOSTER_RULES = {
  perYard: 2,
  bombRadius: 5.2,
  turboDamage: 3,
  turboSpeed: 1.3,
  megaWidth: 1.8,
  rainbowCoins: 2
}, Ad = null;
function toonRamp() {
  return Ad || (Ad = new THREE.DataTexture(new Uint8Array([150, 200, 235, 255]), 4, 1, THREE.RedFormat), Ad.minFilter = THREE.NearestFilter, Ad.magFilter = THREE.NearestFilter, Ad.needsUpdate = true), Ad;
}
function toon(e4, t = `#000000`, n = 0) {
  return new THREE.MeshToonMaterial({
    color: e4,
    gradientMap: toonRamp(),
    emissive: t,
    emissiveIntensity: n
  });
}
var Nd = /* @__PURE__ */ new Map();
function outlineMaterial(e4) {
  let t = Nd.get(e4);
  return t || (t = new THREE.MeshBasicMaterial({
    color: `#2a1840`,
    side: 1
  }), t.onBeforeCompile = (t2) => {
    t2.vertexShader = t2.vertexShader.replace(
      `#include <begin_vertex>`,
      `#include <begin_vertex>
transformed += normalize(normal) * ${e4.toFixed(4)};`
    );
  }, t.customProgramCacheKey = () => `outline-${e4}`, Nd.set(e4, t)), t;
}
function withOutline(e4, t = 0.03) {
  let n = new THREE.Mesh(e4.geometry, outlineMaterial(t));
  return n.name = `outline`, e4.add(n), e4;
}
var Id = null;
function softDot() {
  if (!Id) {
    let e4 = new Uint8Array(16384);
    for (let t2 = 0; t2 < 64; t2++)
      for (let n = 0; n < 64; n++) {
        let r2 = (n + 0.5) / 64 - 0.5, i = (t2 + 0.5) / 64 - 0.5, a = (1 - Math.min(1, Math.hypot(r2, i) * 2)) ** 2.2, o2 = (t2 * 64 + n) * 4;
        e4[o2] = 255, e4[o2 + 1] = 255, e4[o2 + 2] = 255, e4[o2 + 3] = Math.round(a * 255);
      }
    let t = new THREE.DataTexture(e4, 64, 64, THREE.RGBAFormat);
    t.magFilter = THREE.LinearFilter, t.minFilter = THREE.LinearFilter, t.needsUpdate = true, Id = t;
  }
  return Id;
}
function capsuleMesh(e4, t, n, r2 = 0.03) {
  let i = new THREE.Mesh(new THREE.CapsuleGeometry(e4, t, 6, 14), n);
  return r2 > 0 ? withOutline(i, r2) : i;
}
function ballMesh(e4, t, n = 0.03) {
  let r2 = new THREE.Mesh(new THREE.SphereGeometry(e4, 20, 14), t);
  return n > 0 ? withOutline(r2, n) : r2;
}
function roundedBox(e4, t, n, r2 = 0.36) {
  let i = new THREE.SphereGeometry(1, 12, 8), a = i.attributes.position, o2 = new THREE.Vector3();
  for (let i2 = 0; i2 < a.count; i2++)
    o2.fromBufferAttribute(a, i2), o2.set(
      Math.sign(o2.x) * Math.abs(o2.x) ** +r2,
      Math.sign(o2.y) * Math.abs(o2.y) ** +r2,
      Math.sign(o2.z) * Math.abs(o2.z) ** +r2
    ), a.setXYZ(i2, o2.x * e4 / 2, o2.y * t / 2, o2.z * n / 2);
  return i.computeVertexNormals(), i;
}
var Vd = 20, Hero = class {
  root = new THREE.Group();
  tilt = new THREE.Group();
  body = new THREE.Group();
  legL = new THREE.Group();
  legR = new THREE.Group();
  head = new THREE.Group();
  armL = new THREE.Group();
  armR = new THREE.Group();
  eyes = [];
  runPhase = 0;
  moveBlend = 0;
  stretch = 0;
  stretchVel = 0;
  jumpT = -1;
  blinkAt = 2;
  leanX = 0;
  leanZ = 0;
  bales = new THREE.Group();
  baleGeo = roundedBox(0.23, 0.145, 0.165, 0.42);
  baleStrapGeo = new THREE.BoxGeometry(0.042, 0.152, 0.172);
  baleStrapMat = toon(`#ffe6a0`);
  baleMats = GRASS_TYPES.map((e4) => toon(e4.tip));
  baleMeshes = [];
  baleCount = 0;
  lastRawBaleCount = 0;
  popT = 1;
  packTop = 2.25;
  constructor() {
    let e4 = toon(`#ffd2a6`), t = toon(`#ffd93a`), n = toon(`#3a7bff`), r2 = toon(`#7a4426`), i = toon(`#3a2418`), a = toon(`#ffffff`), o2 = toon(`#ff3f6a`), s = toon(`#ffd93a`), c = toon(`#8a4a24`), l = toon(`#ff8a1f`), u = toon(`#ffffff`), d = toon(`#56607a`), f = toon(`#ffd93a`, `#ffb000`, 0.25), p = new THREE.MeshBasicMaterial({
      color: `#1d1540`
    }), m = new THREE.MeshBasicMaterial({
      color: `#ffffff`
    }), h = new THREE.MeshBasicMaterial({
      color: `#ff8aa0`,
      transparent: true,
      opacity: 0.85
    });
    for (let [e5, t2] of [
      [this.legL, -1],
      [this.legR, 1]
    ]) {
      e5.position.set(0.17 * t2, 0.46, 0);
      let a2 = capsuleMesh(0.12, 0.14, n);
      a2.position.y = -0.16;
      let o3 = ballMesh(0.16, r2);
      o3.scale.set(1, 0.78, 1.38), o3.position.set(0, -0.36, 0.06);
      let s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.05, 14), i);
      s2.scale.set(1, 1, 1.4), s2.position.set(0, -0.45, 0.06), e5.add(a2, o3, s2), this.body.add(e5);
    }
    let g = capsuleMesh(0.33, 0.12, n);
    g.position.y = 0.66;
    let _ = capsuleMesh(0.31, 0.16, t);
    _.position.y = 0.9;
    let v = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), n);
    v.scale.set(0.9, 0.82, 0.55), v.position.set(0, 0.86, 0.17);
    let y = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.03), toon(`#2a5fd8`));
    y.position.set(0, 0.86, 0.315), this.body.add(g, _, v, y);
    for (let e5 of [-1, 1]) {
      let t2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.32, 0.05), n);
      t2.position.set(0.14 * e5, 1.02, 0.22), t2.rotation.x = -0.35;
      let r3 = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), f);
      r3.position.set(0.14 * e5, 0.95, 0.31), this.body.add(t2, r3);
    }
    let b = new THREE.Group();
    b.position.set(0, 0.88, -0.53);
    let x = toon(`#d95b16`), S = new THREE.MeshBasicMaterial({
      color: `#2b1f4d`
    }), C = withOutline(new THREE.Mesh(roundedBox(0.64, 0.54, 0.42, 0.34), l), 0.03), w2 = withOutline(new THREE.Mesh(roundedBox(0.7, 0.1, 0.48, 0.3), u), 0.025);
    w2.position.y = 0.26;
    let T = new THREE.Mesh(roundedBox(0.56, 0.05, 0.35, 0.3), S);
    T.position.y = 0.295;
    let E = withOutline(new THREE.Mesh(roundedBox(0.66, 0.1, 0.44, 0.3), d), 0.025);
    E.position.y = -0.25;
    let D2 = withOutline(new THREE.Mesh(roundedBox(0.42, 0.24, 0.08, 0.35), x), 0.022);
    D2.position.set(0, -0.04, -0.21);
    let O = withOutline(new THREE.Mesh(roundedBox(0.14, 0.09, 0.06, 0.3), f), 0.018);
    O.position.set(0, 0.06, -0.245);
    for (let e5 of [-1, 1]) {
      let t2 = withOutline(new THREE.Mesh(roundedBox(0.08, 0.22, 0.24, 0.35), d), 0.02);
      t2.position.set(0.32 * e5, 0.06, 0.12);
      let n2 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), f);
      n2.position.set(0.355 * e5, 0.06, -0.02), b.add(t2, n2);
    }
    b.add(C, w2, T, E, D2, O), this.body.add(b), this.bales.position.set(0, 1.19, -0.55), this.bales.rotation.x = -0.08, this.body.add(this.bales);
    for (let [e5, n2] of [
      [this.armL, -1],
      [this.armR, 1]
    ]) {
      e5.position.set(0.36 * n2, 1.02, 0.02);
      let r3 = new THREE.Vector3(-0.08 * n2, -0.2, 0.5), i2 = capsuleMesh(0.095, r3.length() - 0.12, t);
      i2.position.copy(r3).multiplyScalar(0.5), i2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), r3.clone().normalize());
      let o3 = ballMesh(0.125, a);
      o3.position.copy(r3), e5.add(i2, o3), this.body.add(e5);
    }
    this.head.position.y = 1.46;
    let k = ballMesh(0.44, e4, 0.035);
    k.scale.set(1.04, 0.96, 1), this.head.add(k);
    for (let e5 of [-1, 1]) {
      let t2 = new THREE.Group(), n2 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), m);
      n2.scale.set(0.85, 1.15, 0.5);
      let r3 = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), p);
      r3.scale.set(0.9, 1.15, 0.5), r3.position.set(5e-3 * e5, -0.01, 0.03);
      let i2 = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), m);
      i2.position.set(0.022, 0.035, 0.06);
      let a2 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), p);
      a2.scale.set(0.9, 1.2, 0.48), a2.position.z = -4e-3, t2.add(a2, n2, r3, i2), t2.position.set(0.15 * e5, 0.04, 0.39), t2.rotation.y = e5 * 0.32, this.eyes.push(t2);
      let o3 = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.07, 3, 6), c);
      o3.rotation.z = Math.PI / 2 + e5 * 0.18, o3.position.set(0.15 * e5, 0.2, 0.39);
      let s2 = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), h);
      s2.scale.set(1, 0.6, 0.35), s2.position.set(0.27 * e5, -0.1, 0.33), s2.rotation.y = e5 * 0.6, this.head.add(t2, o3, s2);
    }
    let A = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.019, 6, 14, Math.PI), p);
    A.rotation.z = Math.PI, A.position.set(0, -0.12, 0.415), A.rotation.x = -0.25;
    let j = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), toon(`#f7b48a`));
    j.position.set(0, -0.03, 0.44), this.head.add(A, j);
    for (let e5 of [-1, 1]) {
      let t2 = ballMesh(0.13, c, 0.025);
      t2.scale.set(1, 0.8, 1.2), t2.position.set(0.36 * e5, 0.04, -0.05), this.head.add(t2);
    }
    let M = ballMesh(0.3, c, 0.025);
    M.scale.set(1.25, 0.7, 0.8), M.position.set(0, 0.02, -0.28), this.head.add(M);
    let N = new THREE.Group(), P = withOutline(new THREE.Mesh(new THREE.SphereGeometry(0.47, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), o2), 0.035);
    P.scale.set(1.02, 0.78, 1.02);
    let ee = new THREE.Mesh(new THREE.CylinderGeometry(0.475, 0.475, 0.08, 24), o2);
    ee.position.y = 0.01;
    let F = withOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 20, 1, false, -Math.PI / 2, Math.PI), s), 0.03);
    F.scale.set(1.15, 1, 1.25), F.position.set(0, 0, 0.34), F.rotation.x = 0.12;
    let te = ballMesh(0.065, u, 0.02);
    te.position.y = 0.37;
    let I = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), u);
    I.position.set(0, 0.2, 0.42), I.rotation.x = -0.55;
    let ne = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.13, 4), toon(`#4fcf3a`));
    ne.position.set(0, 0.2, 0.43), ne.rotation.x = Math.PI / 2 - 0.55, N.add(P, ee, F, te, I, ne), N.position.set(0, 0.17, -0.02), N.rotation.x = -0.08, this.head.add(N), this.body.add(this.head), this.tilt.add(this.body), this.root.add(this.tilt);
  }
  setBales(e4) {
    let t = e4.length, n = Math.min(Vd, t), r2 = this.baleCount, i = t > 0 ? this.baleMats[e4[t - 1]] ?? this.baleMats[0] : null;
    if (t === this.lastRawBaleCount && n === r2 && (n === 0 || this.baleMeshes[n - 1].material === i))
      return;
    for (t > this.lastRawBaleCount && (this.popT = 0), this.lastRawBaleCount = t, this.baleCount = n; this.baleMeshes.length < n; ) {
      let e5 = this.baleMeshes.length, t2 = withOutline(new THREE.Mesh(this.baleGeo, this.baleMats[0]), 0.028), n2 = new THREE.Mesh(this.baleStrapGeo, this.baleStrapMat);
      t2.add(n2);
      let r3 = e5 % 2, i2 = Math.floor(e5 / 2) % 2, a2 = Math.floor(e5 / 4), o3 = (e5 * 37 % 11 - 5) * 0.012;
      t2.position.set((r3 - 0.5) * 0.265, a2 * 0.165, (i2 - 0.5) * 0.195), t2.rotation.y = o3, this.bales.add(t2), this.baleMeshes.push(t2);
    }
    let a = Math.max(n, r2);
    for (let r3 = 0; r3 < a; r3++) {
      let i2 = this.baleMeshes[r3];
      if (i2.visible = r3 < n, r3 >= n) continue;
      let a2 = r3 === n - 1 ? t - 1 : Math.floor(r3 * t / n);
      i2.material = this.baleMats[e4[a2]] ?? this.baleMats[0], i2.scale.setScalar(1);
    }
    let o2 = n === 0 ? 0 : Math.ceil(n / 4);
    this.packTop = 2.25 + o2 * 0.165;
  }
  bounce(e4) {
    this.stretchVel += e4;
  }
  jump() {
    this.jumpT = 0, this.bounce(7);
  }
  update(e4, t, n) {
    let r2 = 1 - Math.exp(-e4 * 12);
    this.moveBlend += (n.input - this.moveBlend) * r2;
    let i = this.moveBlend;
    this.runPhase += e4 * (9 + 6 * n.speed) * (i > 0.05);
    let a = Math.sin(this.runPhase) * 0.95 * i;
    this.legL.rotation.x = a, this.legR.rotation.x = -a, this.stretchVel += (-190 * this.stretch - 13 * this.stretchVel) * e4, this.stretch += this.stretchVel * e4, this.stretch = Math.max(-0.4, Math.min(0.5, this.stretch));
    let o2 = Math.sin(this.runPhase * 2), s = Math.sin(t * 2.3) * 0.014 * (1 - i), c = 1 + this.stretch + o2 * 0.045 * i + s, l = 1 / Math.sqrt(Math.max(0.3, c));
    this.body.scale.set(l, c, l);
    let u = Math.abs(Math.sin(this.runPhase)) * 0.07 * i, d = 0;
    if (this.jumpT >= 0) {
      if (this.jumpT += e4 / 0.55, this.jumpT >= 1) this.jumpT = -1, this.bounce(-5);
      else {
        let e5 = this.jumpT;
        u += 4 * e5 * (1 - e5) * 0.9, d = e5 * e5 * (3 - 2 * e5) * Math.PI * 2;
      }
    }
    this.body.position.y = u, this.body.rotation.y = d;
    let f = n.speed * 0.15 + n.effort * 0.26, p = THREE.MathUtils.clamp(-n.turn * 0.035, -0.22, 0.22);
    this.leanX += (f - this.leanX) * r2, this.leanZ += (p - this.leanZ) * r2, this.tilt.rotation.x = this.leanX, this.tilt.rotation.z = this.leanZ;
    let m = n.effort * 0.05;
    if (m > 0 ? (this.armL.rotation.x = Math.sin(t * 61) * m, this.armR.rotation.x = Math.cos(t * 57) * m) : (this.armL.rotation.x !== 0 || this.armR.rotation.x !== 0) && (this.armL.rotation.x = 0, this.armR.rotation.x = 0), this.popT < 1 && this.baleCount > 0) {
      this.popT = Math.min(1, this.popT + e4 * 7);
      let t2 = this.baleMeshes[this.baleCount - 1], n2 = 1 + Math.sin(this.popT * Math.PI) * 0.42;
      t2.scale.setScalar(this.popT < 1 ? n2 : 1);
    }
    if (this.head.rotation.z = Math.sin(this.runPhase) * 0.05 * i + Math.sin(t * 1.3) * 0.03 * (1 - i), this.head.rotation.x = -this.leanX * 0.5 + o2 * 0.03 * i, t > this.blinkAt) {
      let e5 = t - this.blinkAt < 0.11;
      for (let t2 of this.eyes) t2.scale.y = e5 ? 0.12 : 1;
      e5 || (this.blinkAt = t + 1.6 + Math.random() * 3.4);
    }
  }
}, Ud = 96, Wd = SAW.forward, Gd = SAW.forward - 0.24, Kd = 0.46;
function bladeGeometry(e4) {
  let t = e4.teeth, n = Math.PI * 2 / t, r2 = [], i = [], a = [], o2 = new THREE.Color(e4.blade), s = o2.clone().lerp(new THREE.Color(`#ffffff`), 0.45), c = new THREE.Color(e4.bladeEdge), l = new THREE.Color(`#2a1840`), u = (e5, t2, n2) => {
    r2.push(e5, 0, t2), i.push(n2.r, n2.g, n2.b);
  }, d = t * 2, f = [
    {
      r: () => 0.12,
      angle: (e5) => e5 / d * Math.PI * 2,
      c: l
    },
    {
      r: () => 0.13,
      angle: (e5) => e5 / d * Math.PI * 2,
      c: s
    },
    {
      r: () => 0.58,
      angle: (e5) => e5 / d * Math.PI * 2,
      c: o2
    },
    {
      r: (t2) => t2 % 2 == 0 ? 1 - e4.toothDepth : 1,
      angle: (t2) => t2 % 2 == 0 ? t2 / 2 * n : (Math.floor(t2 / 2) + 0.5 + 0.42 * e4.hook) * n,
      c
    }
  ];
  u(0, 0, l);
  for (let e5 of f)
    for (let t2 = 0; t2 < d; t2++) {
      let n2 = e5.angle(t2);
      u(Math.cos(n2) * e5.r(t2), Math.sin(n2) * e5.r(t2), e5.c);
    }
  for (let e5 = 0; e5 < d; e5++) a.push(0, 1 + (e5 + 1) % d, 1 + e5);
  for (let e5 = 0; e5 < f.length - 1; e5++) {
    let t2 = 1 + e5 * d, n2 = t2 + d;
    for (let e6 = 0; e6 < d; e6++) {
      let r3 = (e6 + 1) % d;
      a.push(t2 + e6, t2 + r3, n2 + e6, t2 + r3, n2 + r3, n2 + e6);
    }
  }
  let p = new THREE.BufferGeometry();
  return p.setAttribute(`position`, new THREE.Float32BufferAttribute(r2, 3)), p.setAttribute(`color`, new THREE.Float32BufferAttribute(i, 3)), p.setIndex(a), p;
}
var Saw = class e {
  group = new THREE.Group();
  rattle = new THREE.Group();
  discs;
  discMaterial;
  glow;
  glowMaterial;
  deckMaterial = toon(`#ff4d42`);
  accentMaterial = toon(`#ffd23f`);
  deckBar;
  deckCaps = [];
  stripe;
  skirt;
  wheels = [];
  bladeGeometries;
  tier = BLADE_TIERS[0];
  tierIndex = -1;
  powerLevel = 0;
  targetWidth = widthAt(0);
  widthLevel = 0;
  widthMult = 1;
  width = widthAt(0);
  widthVel = 0;
  discCount = 0;
  born = new Float32Array(Ud).fill(-10);
  spin = 0;
  pulse = 0;
  pulseVel = 0;
  wheelSpin = 0;
  time = 0;
  lastLayoutW = -1;
  rattled = false;
  rainbowColored = false;
  matrix = new THREE.Matrix4();
  quat = new THREE.Quaternion();
  pos = new THREE.Vector3();
  scale = new THREE.Vector3();
  color = new THREE.Color();
  static UP = new THREE.Vector3(0, 1, 0);
  constructor() {
    this.bladeGeometries = BLADE_TIERS.map(bladeGeometry), this.discMaterial = new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: 2
    }), this.discs = new THREE.InstancedMesh(this.bladeGeometries[0], this.discMaterial, Ud), this.discs.frustumCulled = false, this.discs.count = 0;
    let t = new THREE.PlaneGeometry(2, 2);
    t.rotateX(-Math.PI / 2), this.glowMaterial = new THREE.MeshBasicMaterial({
      map: softDot(),
      transparent: true,
      opacity: 0,
      blending: 2,
      depthWrite: false
    }), this.glow = new THREE.InstancedMesh(t, this.glowMaterial, Ud), this.glow.frustumCulled = false, this.glow.count = 0, this.glow.renderOrder = 2;
    let n = toon(`#56607a`), r2 = toon(`#ff4161`), i = toon(`#2c2f45`), a = withOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.92, 8), n), 0.022);
    a.rotation.z = Math.PI / 2, a.position.set(0, 0.85, 0.52), this.rattle.add(a);
    for (let t2 of [-1, 1]) {
      let i2 = withOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.24, 8), r2), 0.022);
      i2.rotation.z = Math.PI / 2, i2.position.set(0.37 * t2, 0.85, 0.52);
      let a2 = new THREE.Vector3(0.24 * t2, 0.85, 0.52), o3 = new THREE.Vector3(0.24 * t2, 0.54, Gd - 0.05), s2 = withOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, a2.distanceTo(o3), 8), n), 0.022);
      s2.position.copy(a2).add(o3).multiplyScalar(0.5), s2.quaternion.setFromUnitVectors(e.UP, o3.clone().sub(a2).normalize()), this.rattle.add(i2, s2);
    }
    let o2 = new THREE.Group();
    o2.position.set(0, Kd, Gd), o2.scale.set(1, 0.6, 1.05), this.deckBar = withOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 1, 16, 1, true), this.deckMaterial), 0.03), this.deckBar.rotation.z = Math.PI / 2, o2.add(this.deckBar);
    for (let e4 = 0; e4 < 2; e4++) {
      let e5 = withOutline(new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 12), this.deckMaterial), 0.03);
      this.deckCaps.push(e5), o2.add(e5);
    }
    this.stripe = new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 0.16), this.accentMaterial), this.stripe.position.y = 0.245, o2.add(this.stripe), this.skirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.262, 0.262, 1, 16, 1, true, Math.PI * 0.35, Math.PI * 1.3),
      toon(`#2c2f45`)
    ), this.skirt.rotation.z = Math.PI / 2, this.skirt.position.y = -0.02, o2.add(this.skirt);
    let s = new THREE.MeshBasicMaterial({
      color: `#fffbe0`
    });
    for (let e4 of this.deckCaps) {
      let t2 = withOutline(new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), s), 0.018);
      t2.scale.set(1, 1, 0.6), t2.position.set(0, 0.06, 0.235), e4.add(t2);
    }
    this.rattle.add(o2);
    let c = new THREE.Group();
    c.position.set(0, 0.66, Gd - 0.06);
    let l = withOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.22, 16), toon(`#3a3f5c`)), 0.022), u = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.04, 16), n);
    u.position.y = -0.03;
    let d = withOutline(new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), this.accentMaterial), 0.02);
    d.position.y = 0.1, d.scale.y = 0.6;
    let f = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 8), r2);
    f.position.set(0.08, 0.2, 0.02), c.add(l, u, d, f), this.rattle.add(c);
    for (let e4 = 0; e4 < 2; e4++) {
      let e5 = new THREE.Group(), t2 = withOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.12, 14), i), 0.025);
      t2.rotation.z = Math.PI / 2;
      let n2 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 10), this.accentMaterial);
      n2.rotation.z = Math.PI / 2, e5.add(t2, n2), e5.position.set(0, 0.19, Gd - 0.2), this.wheels.push(e5), this.rattle.add(e5);
    }
    this.rattle.add(this.discs, this.glow), this.group.add(this.rattle), this.setLevels(0, 0, false);
  }
  get tierName() {
    return this.tier.name;
  }
  setLevels(e4, t, n) {
    this.powerLevel = e4, this.widthLevel = t, this.targetWidth = widthAt(t) * this.widthMult;
    let r2 = tierOf(e4);
    r2 !== this.tierIndex && (this.tierIndex = r2, this.tier = BLADE_TIERS[r2], this.discs.geometry = this.bladeGeometries[r2], this.deckMaterial.color.set(this.tier.deck), this.accentMaterial.color.set(this.tier.accent), this.accentMaterial.emissive.set(this.tier.accent), this.accentMaterial.emissiveIntensity = this.tier.glowStrength * 0.35, this.glowMaterial.color.set(this.tier.glow));
    let i = e4 - r2 * 3;
    this.glowMaterial.opacity = Math.min(
      0.95,
      this.tier.glowStrength * 0.42 + (this.tier.glowStrength > 0 ? i * 0.05 : 0)
    ), n ? this.pulseVel += 9 : (this.width = this.targetWidth, this.widthVel = 0), this.layout(n);
  }
  setWidthMult(e4) {
    e4 !== this.widthMult && (this.widthMult = e4, this.targetWidth = widthAt(this.widthLevel) * e4, this.pulseVel += 9, this.layout(true));
  }
  bladeRadius() {
    return 0.62 + Math.min(0.12, this.powerLevel * 0.01);
  }
  layout(e4) {
    let t = Math.min(Ud, Math.max(2, Math.ceil(this.targetWidth / 0.9)));
    for (let n = this.discCount; n < t; n++)
      this.born[n] = e4 ? this.time + (n - this.discCount) * 0.06 : -10;
    this.discCount = t, this.discs.count = t, this.glow.count = this.glowMaterial.opacity > 0.01 ? t : 0;
  }
  update(t, n, r2, i, a = false) {
    this.time = n, this.widthVel += ((this.targetWidth - this.width) * 130 - this.widthVel * 11) * t, this.width += this.widthVel * t, this.pulseVel += (-160 * this.pulse - 10 * this.pulseVel) * t, this.pulse += this.pulseVel * t, this.spin += t * (a ? 0.6 : 10.5 - 4.5 * r2), this.wheelSpin += i * t / 0.19;
    let o2 = this.width;
    if (Math.abs(o2 - this.lastLayoutW) > 1e-4) {
      this.lastLayoutW = o2;
      let e4 = Math.max(0.2, o2 - 0.3);
      this.deckBar.scale.y = e4, this.skirt.scale.y = e4, this.deckCaps[0].position.x = -e4 / 2, this.deckCaps[1].position.x = e4 / 2, this.stripe.scale.x = Math.max(0.2, o2 - 0.5), this.wheels[0].position.x = -(o2 / 2 + 0.06), this.wheels[1].position.x = o2 / 2 + 0.06;
    }
    i !== 0 && (this.wheels[0].rotation.x = this.wheelSpin, this.wheels[1].rotation.x = this.wheelSpin), r2 > 0 ? (this.rattled = true, this.rattle.position.set(
      Math.sin(n * 97) * 0.022 * r2,
      Math.abs(Math.sin(n * 71)) * 0.03 * r2,
      Math.cos(n * 83) * 0.03 * r2
    )) : this.rattled && (this.rattled = false, this.rattle.position.set(0, 0, 0));
    let s = this.bladeRadius(), c = this.discCount, l = Math.max(0, o2 - s * 1.9), u = this.tier.rainbow, d = this.glow.count > 0, f = !u && this.rainbowColored && this.discs.instanceColor !== null;
    f && this.color.set(`#ffffff`);
    for (let t2 = 0; t2 < c; t2++) {
      let r3 = c > 1 ? -l / 2 + l * t2 / (c - 1) : 0, i2 = (n - this.born[t2]) / 0.38, o3 = 1;
      if (i2 < 0) o3 = 0;
      else if (i2 < 1) {
        let e4 = i2 - 1;
        o3 = 1 + 2.70158 * e4 * e4 * e4 + 1.70158 * e4 * e4;
      }
      let p = s * o3 * (1 + this.pulse * 0.35) * (a ? 0.62 : 1), m = t2 % 2 == 0 ? 1 : -1;
      if (this.pos.set(r3, t2 % 2 == 0 ? 0.46 : 0.52, Wd), this.quat.setFromAxisAngle(e.UP, this.spin * m + t2 * 0.7), this.scale.set(p, 1, p), this.matrix.compose(this.pos, this.quat, this.scale), this.discs.setMatrixAt(t2, this.matrix), u ? (this.color.setHSL((n * 0.35 + t2 * 0.11) % 1, 1, 0.62), this.discs.setColorAt(t2, this.color)) : f && this.discs.setColorAt(t2, this.color), d) {
        let e4 = p * (1.75 + 0.12 * Math.sin(n * 6 + t2));
        this.pos.y = 0.3, this.quat.identity(), this.scale.set(e4, 1, e4), this.matrix.compose(this.pos, this.quat, this.scale), this.glow.setMatrixAt(t2, this.matrix);
      }
    }
    this.discs.instanceMatrix.needsUpdate = true, u ? (this.rainbowColored = true, this.discs.instanceColor && (this.discs.instanceColor.needsUpdate = true), this.glowMaterial.color.setHSL(n * 0.35 % 1, 1, 0.6)) : f && (this.rainbowColored = false, this.discs.instanceColor.needsUpdate = true), d && (this.glow.instanceMatrix.needsUpdate = true);
  }
}, BaleToss = class e2 {
  group = new THREE.Group();
  geo = new THREE.BoxGeometry(0.24, 0.14, 0.2);
  mats = GRASS_TYPES.map((e4) => toon(e4.tip));
  items = [];
  activeCount = 0;
  static CAP = 16;
  constructor() {
    this.group.matrixAutoUpdate = false;
  }
  launch(t, n, r2, i) {
    let a;
    for (let e4 = 0; e4 < this.items.length; e4++)
      if (this.items[e4].t >= 1) {
        a = this.items[e4];
        break;
      }
    if (!a && this.items.length >= e2.CAP) {
      a = this.items[0];
      for (let e4 = 1; e4 < this.items.length; e4++) this.items[e4].t > a.t && (a = this.items[e4]);
    }
    if (!a) {
      let e4 = new THREE.Mesh(this.geo, this.mats[0]);
      e4.visible = false, this.group.add(e4), a = {
        mesh: e4,
        t: 1,
        from: new THREE.Vector3(),
        to: new THREE.Vector3()
      }, this.items.push(a);
    }
    a.t >= 1 && this.activeCount++, a.t = 0, a.from.copy(t), a.to.set(n, 1.7, r2), a.mesh.material = this.mats[i] ?? this.mats[0], a.mesh.visible = true;
  }
  update(e4) {
    if (this.activeCount !== 0)
      for (let t = 0; t < this.items.length; t++) {
        let n = this.items[t];
        n.t >= 1 || (n.t = Math.min(1, n.t + e4 / 0.36), n.mesh.position.lerpVectors(n.from, n.to, n.t), n.mesh.position.y += Math.sin(n.t * Math.PI) * 1.5, n.mesh.rotation.y += e4 * 9, n.t >= 1 && (n.mesh.visible = false, this.activeCount--));
      }
  }
}, Xd = Math.PI / 180;
function smooth01(e4) {
  let t = Math.min(1, Math.max(0, e4));
  return t * t * (3 - 2 * t);
}
var CameraRig = class {
  camera;
  titleBlend = 1;
  titleTarget = 1;
  focus = new THREE.Vector3();
  distance = 20;
  trauma = 0;
  shakeScale = 1;
  shakeOn = true;
  initialized = false;
  lookAt = new THREE.Vector3();
  ndc = new THREE.Vector3();
  ray = new THREE.Vector3();
  constructor(e4) {
    this.camera = e4, window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches && (this.shakeScale = 0.35);
  }
  setTitleMode(e4, t = false) {
    this.titleTarget = +!!e4, t && (this.titleBlend = this.titleTarget);
  }
  setShakeEnabled(e4) {
    this.shakeOn = e4, e4 || (this.trauma = 0);
  }
  shake(e4) {
    this.shakeOn && (this.trauma = Math.max(this.trauma, Math.min(0.4, e4)));
  }
  get distanceToFocus() {
    return this.distance;
  }
  update(e4, t, n, r2, i, a, o2) {
    let s = 0.75;
    this.titleBlend < this.titleTarget ? this.titleBlend = Math.min(this.titleTarget, this.titleBlend + e4 * s) : this.titleBlend > this.titleTarget && (this.titleBlend = Math.max(this.titleTarget, this.titleBlend - e4 * s));
    let c = smooth01(this.titleBlend), l = 1 - smooth01((o2 - 0.72) / 0.6), u = smooth01((a - 10) / 28), d = 46 + 13 * l, f = Math.tan(d * Xd / 2) * o2, p = 0.42 + 0.14 * u + (0.33 - 0.11 * u) * l, m = a * 1.06 / (p * 2 * f), h = Math.min(165, Math.max(14.5 + a * 0.4 + l * 7, m)), g = (48 + 7 * l + 5 * u) * Xd, _ = o2 < 1 ? 11.5 : 8.6, v = 13 * Xd, y = o2 < 1 ? 58 : 46, b = THREE.MathUtils.lerp(g, v, c), x = THREE.MathUtils.lerp(d, y, c), S = THREE.MathUtils.lerp(h, _, c), C = THREE.MathUtils.lerp(0, -0.42, c), w2 = 0.3 * (1 - c), T = n.x + r2 * w2, E = n.z + i * w2 - 0.6 * (1 - c);
    this.initialized ||= (this.focus.set(T, 0, E), this.distance = S, true);
    let D2 = 1 - Math.exp(-e4 * 5.5);
    this.focus.x += (T - this.focus.x) * D2, this.focus.z += (E - this.focus.z) * D2, this.distance += (S - this.distance) * (1 - Math.exp(-e4 * 2.2));
    let O = THREE.MathUtils.lerp(0.6, 1.25, c), k = Math.cos(b) * this.distance, A = this.camera;
    A.position.set(
      this.focus.x + Math.sin(C) * k,
      O + Math.sin(b) * this.distance,
      this.focus.z + Math.cos(C) * k
    );
    let j = (o2 < 1 ? 0 : 0.9) * c;
    if (this.lookAt.set(this.focus.x + j, O + 0.05 * c, this.focus.z), A.lookAt(this.lookAt), (A.fov !== x || A.aspect !== o2) && (A.fov = x, A.aspect = o2, A.updateProjectionMatrix()), this.trauma > 0 && this.shakeOn) {
      let n2 = this.trauma * this.shakeScale, r3 = 0.011 * this.distance;
      A.translateX((Math.sin(t * 53.1) + Math.sin(t * 31.7 + 1.3)) * 0.5 * r3 * n2), A.translateY((Math.sin(t * 47.3 + 2.1) + Math.sin(t * 29.9 + 0.4)) * 0.5 * r3 * n2), A.rotateZ(Math.sin(t * 41.7 + 0.7) * 0.012 * n2), this.trauma = Math.max(0, this.trauma - e4 * 3.4);
    }
    A.updateMatrixWorld();
  }
  groundRect(e4, t) {
    let n = this.camera;
    t.minX = 1 / 0, t.maxX = -1 / 0, t.minZ = 1 / 0, t.maxZ = -1 / 0;
    let r2 = n.position;
    for (let i = 0; i < 4; i++) {
      this.ndc.set(i % 2 == 0 ? -1 : 1, i < 2 ? -1 : 1, 0.5).unproject(n), this.ray.copy(this.ndc).sub(r2).normalize();
      let a = this.ray.y < -1e-4 ? -r2.y / this.ray.y : 1 / 0, o2 = Math.hypot(this.ray.x, this.ray.z), s = o2 > 1e-4 ? e4 / o2 : e4;
      a > s && (a = s);
      let c = r2.x + this.ray.x * a, l = r2.z + this.ray.z * a;
      c < t.minX && (t.minX = c), c > t.maxX && (t.maxX = c), l < t.minZ && (t.minZ = l), l > t.maxZ && (t.maxZ = l);
    }
    return t.minX = Math.min(t.minX, r2.x - 2), t.maxX = Math.max(t.maxX, r2.x + 2), t;
  }
}, $d = 2.4, ef = 1.7;
function onPad(e4, t, n) {
  return Math.abs(e4 - n.x) <= 2.4 && Math.abs(t - n.z) <= 1.7;
}
var THEMES = {
  yard: {
    ground: `#7cc451`,
    sand: `#f0e2a8`,
    path: `#e8d4a0`,
    rock: `#9aa3b2`,
    fog: `#cfeeff`,
    fogNear: 70,
    fogFar: 230,
    skyTop: `#3aa8ff`,
    skyHorizon: `#d8f3ff`
  },
  park: {
    ground: `#6dbf5a`,
    sand: `#f0e2a8`,
    path: `#ead2a0`,
    rock: `#8d97a3`,
    fog: `#d2f2ff`,
    fogNear: 70,
    fogFar: 230,
    skyTop: `#36a2ff`,
    skyHorizon: `#e2f8ff`
  },
  golf: {
    ground: `#8ccf5a`,
    sand: `#f6e6a8`,
    path: `#efe0b0`,
    rock: `#9aa3b2`,
    fog: `#dcf3ff`,
    fogNear: 70,
    fogFar: 230,
    skyTop: `#4ab4ff`,
    skyHorizon: `#eefaff`
  },
  farm: {
    ground: `#b2bd58`,
    sand: `#ecd08e`,
    path: `#d8b278`,
    rock: `#8d8478`,
    fog: `#ffe6c2`,
    fogNear: 66,
    fogFar: 220,
    skyTop: `#5aaaf0`,
    skyHorizon: `#fff0d2`
  },
  frost: {
    ground: `#eef6fb`,
    sand: `#ffffff`,
    path: `#d5e6f2`,
    rock: `#c5d0d8`,
    fog: `#e4f2fc`,
    fogNear: 60,
    fogFar: 210,
    skyTop: `#7cc4f2`,
    skyHorizon: `#f4fbff`
  },
  oasis: {
    ground: `#efcf88`,
    sand: `#f8e6b0`,
    path: `#e6c88e`,
    rock: `#c4b49a`,
    fog: `#ffe8bc`,
    fogNear: 66,
    fogFar: 220,
    skyTop: `#2c9cf0`,
    skyHorizon: `#fff0c8`
  },
  volcano: {
    ground: `#5a4a44`,
    sand: `#8a6a52`,
    path: `#4a3c36`,
    rock: `#4a403c`,
    fog: `#c88a78`,
    fogNear: 56,
    fogFar: 200,
    skyTop: `#4a3060`,
    skyHorizon: `#ff9a6a`
  }
}, LEVEL_META = [
  {
    name: `First Mow`,
    theme: `yard`,
    scale: 1.15
  },
  {
    name: `Sunny Stripe`,
    theme: `yard`,
    scale: 1.28
  },
  {
    name: `Park Loop`,
    theme: `park`,
    scale: 1.4
  },
  {
    name: `Bench Bend`,
    theme: `park`,
    scale: 1.45
  },
  {
    name: `Fairway`,
    theme: `golf`,
    scale: 1.55
  },
  {
    name: `Water Hazard`,
    theme: `golf`,
    scale: 1.6
  },
  {
    name: `Hay Field`,
    theme: `farm`,
    scale: 1.62
  },
  {
    name: `Barn Lot`,
    theme: `farm`,
    scale: 1.68
  },
  {
    name: `Snow Garden`,
    theme: `frost`,
    scale: 1.7
  },
  {
    name: `Ice Bend`,
    theme: `frost`,
    scale: 1.72
  },
  {
    name: `Oasis`,
    theme: `oasis`,
    scale: 1.7
  },
  {
    name: `Cinder Acre`,
    theme: `volcano`,
    scale: 1.7
  }
], LEVEL_SHAPES = [
  {
    name: `First Mow`,
    w: 18,
    h: 16,
    shape: `rect`,
    base: 0,
    patches: [],
    rocks: [],
    reward: 40
  },
  {
    name: `Sunny Stripe`,
    w: 22,
    h: 18,
    shape: `rect`,
    base: 0,
    patches: [{
      type: 1,
      x: 0,
      z: 1,
      rx: 12,
      rz: 3.4
    }],
    rocks: [],
    reward: 70
  },
  {
    name: `Roundabout`,
    w: 26,
    h: 22,
    shape: `round`,
    base: 0,
    patches: [
      {
        type: 1,
        x: -4,
        z: 3,
        rx: 6,
        rz: 5
      },
      {
        type: 1,
        x: 6,
        z: -2,
        rx: 5,
        rz: 4.5
      }
    ],
    rocks: [],
    reward: 90
  },
  {
    name: `Blossom Bend`,
    w: 28,
    h: 24,
    shape: `l`,
    base: 0,
    patches: [
      {
        type: 2,
        x: -6,
        z: 4,
        rx: 6,
        rz: 5
      },
      {
        type: 1,
        x: 2,
        z: -6,
        rx: 8,
        rz: 3.5
      }
    ],
    rocks: [],
    reward: 120
  },
  {
    name: `Gold Patch`,
    w: 30,
    h: 24,
    shape: `rect`,
    base: 1,
    patches: [
      {
        type: 2,
        x: 0,
        z: 4,
        rx: 7,
        rz: 6
      },
      {
        type: 2,
        x: -8,
        z: -5,
        rx: 5,
        rz: 4
      }
    ],
    rocks: [],
    reward: 160
  },
  {
    name: `The Pond`,
    w: 32,
    h: 28,
    shape: `ring`,
    base: 0,
    patches: [
      {
        type: 2,
        x: 8,
        z: 0,
        rx: 5,
        rz: 6
      },
      {
        type: 1,
        x: -8,
        z: 2,
        rx: 5,
        rz: 5
      }
    ],
    rocks: [{
      x: 0,
      z: -9,
      r: 1.15
    }],
    reward: 200
  },
  {
    name: `Frost Yard`,
    w: 34,
    h: 28,
    shape: `rect`,
    base: 2,
    patches: [
      {
        type: 3,
        x: 0,
        z: 2,
        rx: 10,
        rz: 8
      },
      {
        type: 3,
        x: -10,
        z: -6,
        rx: 6,
        rz: 5
      }
    ],
    rocks: [{
      x: 8,
      z: -6,
      r: 1.3
    }],
    reward: 280
  },
  {
    name: `Twin Rocks`,
    w: 36,
    h: 32,
    shape: `round`,
    base: 2,
    patches: [
      {
        type: 3,
        x: 0,
        z: 4,
        rx: 10,
        rz: 8
      },
      {
        type: 3,
        x: -6,
        z: -6,
        rx: 6,
        rz: 5
      }
    ],
    rocks: [
      {
        x: -8,
        z: 5,
        r: 1.45
      },
      {
        x: 9,
        z: -3,
        r: 1.6
      }
    ],
    reward: 360
  },
  {
    name: `Royal Court`,
    w: 38,
    h: 32,
    shape: `rect`,
    base: 3,
    patches: [{
      type: 4,
      x: 0,
      z: 3,
      rx: 12,
      rz: 9
    }],
    rocks: [],
    reward: 480
  },
  {
    name: `Ember Bend`,
    w: 40,
    h: 34,
    shape: `l`,
    base: 3,
    patches: [
      {
        type: 5,
        x: -8,
        z: 6,
        rx: 8,
        rz: 6
      },
      {
        type: 4,
        x: 4,
        z: -8,
        rx: 9,
        rz: 5
      }
    ],
    rocks: [
      {
        x: -8,
        z: -6,
        r: 1.3
      },
      {
        x: 6,
        z: -8,
        r: 1.2
      },
      {
        x: -12,
        z: 4,
        r: 1.15
      }
    ],
    reward: 640
  },
  {
    name: `Prism Garden`,
    w: 40,
    h: 36,
    shape: `blob`,
    base: 4,
    patches: [
      {
        type: 6,
        x: 0,
        z: 4,
        rx: 6,
        rz: 5
      },
      {
        type: 5,
        x: -8,
        z: -4,
        rx: 8,
        rz: 6
      },
      {
        type: 5,
        x: 9,
        z: 2,
        rx: 7,
        rz: 6
      }
    ],
    rocks: [],
    reward: 800
  },
  {
    name: `Rainbow Acre`,
    w: 44,
    h: 36,
    shape: `rect`,
    base: 0,
    patches: [
      {
        type: 6,
        x: 0,
        z: 12,
        rx: 12,
        rz: 3.4
      },
      {
        type: 5,
        x: 0,
        z: 9,
        rx: 14,
        rz: 2.6
      },
      {
        type: 4,
        x: 0,
        z: 5,
        rx: 16,
        rz: 2.8
      },
      {
        type: 3,
        x: 0,
        z: 1,
        rx: 18,
        rz: 3
      },
      {
        type: 2,
        x: 0,
        z: -4,
        rx: 20,
        rz: 3.2
      },
      {
        type: 1,
        x: 0,
        z: -9,
        rx: 22,
        rz: 3.4
      }
    ],
    rocks: [],
    reward: 1e3
  }
], LATE_LEVELS = [
  {
    name: `Clover Crossing`,
    theme: `yard`,
    shape: `l`,
    w: 68,
    h: 54,
    base: 1,
    hi: 4,
    pattern: `quads`,
    rocks: 2
  },
  {
    name: `Meadow Moat`,
    theme: `park`,
    shape: `ring`,
    w: 70,
    h: 56,
    base: 2,
    hi: 5,
    pattern: `twins`,
    rocks: 2
  },
  {
    name: `Eagle Greens`,
    theme: `golf`,
    shape: `blob`,
    w: 72,
    h: 58,
    base: 2,
    hi: 5,
    pattern: `diag`,
    rocks: 3
  },
  {
    name: `Harvest Ridge`,
    theme: `farm`,
    shape: `rect`,
    w: 74,
    h: 60,
    base: 2,
    hi: 5,
    pattern: `stripes`,
    rocks: 2
  },
  {
    name: `Glacier Loop`,
    theme: `frost`,
    shape: `ring`,
    w: 76,
    h: 62,
    base: 3,
    hi: 6,
    pattern: `petals`,
    rocks: 2
  },
  {
    name: `Mirage Dunes`,
    theme: `oasis`,
    shape: `blob`,
    w: 78,
    h: 64,
    base: 3,
    hi: 6,
    pattern: `core`,
    rocks: 3
  },
  {
    name: `Lava Basin`,
    theme: `volcano`,
    shape: `l`,
    w: 80,
    h: 66,
    base: 4,
    hi: 6,
    pattern: `twins`,
    rocks: 3
  },
  {
    name: `Spectrum Park`,
    theme: `park`,
    shape: `rect`,
    w: 84,
    h: 68,
    base: 1,
    hi: 6,
    pattern: `rainbow`,
    rocks: 2
  },
  {
    name: `Sunburst Lawn`,
    theme: `yard`,
    shape: `round`,
    w: 86,
    h: 70,
    base: 2,
    hi: 6,
    pattern: `rings`,
    rocks: 2
  },
  {
    name: `Cedar Trail`,
    theme: `park`,
    shape: `l`,
    w: 88,
    h: 70,
    base: 3,
    hi: 6,
    pattern: `quads`,
    rocks: 3
  },
  {
    name: `Sandtrap Ring`,
    theme: `golf`,
    shape: `ring`,
    w: 90,
    h: 72,
    base: 3,
    hi: 6,
    pattern: `diag`,
    rocks: 3
  },
  {
    name: `Orchard Acres`,
    theme: `farm`,
    shape: `blob`,
    w: 92,
    h: 74,
    base: 3,
    hi: 6,
    pattern: `petals`,
    rocks: 4
  },
  {
    name: `Tundra Expanse`,
    theme: `frost`,
    shape: `rect`,
    w: 94,
    h: 76,
    base: 4,
    hi: 6,
    pattern: `diag`,
    rocks: 3
  },
  {
    name: `Palm Atoll`,
    theme: `oasis`,
    shape: `ring`,
    w: 94,
    h: 76,
    base: 4,
    hi: 6,
    pattern: `twins`,
    rocks: 2
  },
  {
    name: `Magma Caldera`,
    theme: `volcano`,
    shape: `round`,
    w: 96,
    h: 78,
    base: 4,
    hi: 6,
    pattern: `core`,
    rocks: 4
  },
  {
    name: `Botanical Maze`,
    theme: `park`,
    shape: `rect`,
    w: 98,
    h: 78,
    base: 3,
    hi: 6,
    pattern: `quads`,
    rocks: 5
  },
  {
    name: `Fairway Grand`,
    theme: `golf`,
    shape: `l`,
    w: 98,
    h: 80,
    base: 4,
    hi: 6,
    pattern: `stripes`,
    rocks: 3
  },
  {
    name: `Prism Meadow`,
    theme: `yard`,
    shape: `blob`,
    w: 100,
    h: 80,
    base: 4,
    hi: 6,
    pattern: `petals`,
    rocks: 2
  },
  {
    name: `Golden Valley`,
    theme: `farm`,
    shape: `rect`,
    w: 102,
    h: 82,
    base: 4,
    hi: 6,
    pattern: `stripes`,
    rocks: 3
  },
  {
    name: `Crystal Ring`,
    theme: `frost`,
    shape: `ring`,
    w: 104,
    h: 84,
    base: 4,
    hi: 6,
    pattern: `quads`,
    rocks: 4
  },
  {
    name: `Sunlit Oasis`,
    theme: `oasis`,
    shape: `round`,
    w: 104,
    h: 84,
    base: 4,
    hi: 6,
    pattern: `rings`,
    rocks: 3
  },
  {
    name: `Obsidian Bend`,
    theme: `volcano`,
    shape: `l`,
    w: 106,
    h: 86,
    base: 5,
    hi: 6,
    pattern: `twins`,
    rocks: 5
  },
  {
    name: `Emerald Estate`,
    theme: `yard`,
    shape: `rect`,
    w: 108,
    h: 86,
    base: 2,
    hi: 6,
    pattern: `rainbow`,
    rocks: 4
  },
  {
    name: `Grove Circle`,
    theme: `park`,
    shape: `round`,
    w: 108,
    h: 88,
    base: 4,
    hi: 6,
    pattern: `petals`,
    rocks: 4
  },
  {
    name: `Albatross Links`,
    theme: `golf`,
    shape: `blob`,
    w: 110,
    h: 88,
    base: 4,
    hi: 6,
    pattern: `diag`,
    rocks: 4
  },
  {
    name: `Windmill Flats`,
    theme: `farm`,
    shape: `ring`,
    w: 110,
    h: 90,
    base: 4,
    hi: 6,
    pattern: `twins`,
    rocks: 3
  },
  {
    name: `Permafrost Peak`,
    theme: `frost`,
    shape: `l`,
    w: 112,
    h: 90,
    base: 5,
    hi: 6,
    pattern: `core`,
    rocks: 4
  },
  {
    name: `Saffron Sands`,
    theme: `oasis`,
    shape: `rect`,
    w: 114,
    h: 92,
    base: 4,
    hi: 6,
    pattern: `stripes`,
    rocks: 4
  },
  {
    name: `Cinder Crown`,
    theme: `volcano`,
    shape: `ring`,
    w: 114,
    h: 92,
    base: 5,
    hi: 6,
    pattern: `quads`,
    rocks: 4
  },
  {
    name: `Aurora Gardens`,
    theme: `frost`,
    shape: `blob`,
    w: 116,
    h: 94,
    base: 3,
    hi: 6,
    pattern: `rainbow`,
    rocks: 3
  },
  {
    name: `Grand Estates`,
    theme: `yard`,
    shape: `rect`,
    w: 118,
    h: 94,
    base: 4,
    hi: 6,
    pattern: `quads`,
    rocks: 4
  },
  {
    name: `Central Commons`,
    theme: `park`,
    shape: `round`,
    w: 120,
    h: 96,
    base: 4,
    hi: 6,
    pattern: `petals`,
    rocks: 5
  },
  {
    name: `Championship`,
    theme: `golf`,
    shape: `rect`,
    w: 120,
    h: 96,
    base: 4,
    hi: 6,
    pattern: `stripes`,
    rocks: 4
  },
  {
    name: `Endless Harvest`,
    theme: `farm`,
    shape: `l`,
    w: 122,
    h: 98,
    base: 5,
    hi: 6,
    pattern: `diag`,
    rocks: 5
  },
  {
    name: `Arctic Halo`,
    theme: `frost`,
    shape: `ring`,
    w: 124,
    h: 100,
    base: 5,
    hi: 6,
    pattern: `petals`,
    rocks: 4
  },
  {
    name: `Golden Mirage`,
    theme: `oasis`,
    shape: `blob`,
    w: 124,
    h: 100,
    base: 5,
    hi: 6,
    pattern: `rings`,
    rocks: 4
  },
  {
    name: `Volcanic Rim`,
    theme: `volcano`,
    shape: `round`,
    w: 126,
    h: 102,
    base: 5,
    hi: 6,
    pattern: `core`,
    rocks: 5
  },
  {
    name: `Supernova Lawn`,
    theme: `yard`,
    shape: `ring`,
    w: 128,
    h: 102,
    base: 4,
    hi: 6,
    pattern: `quads`,
    rocks: 4
  },
  {
    name: `Prismatic Wilds`,
    theme: `oasis`,
    shape: `l`,
    w: 130,
    h: 104,
    base: 5,
    hi: 6,
    pattern: `twins`,
    rocks: 5
  },
  {
    name: `Rainbow Kingdom`,
    theme: `park`,
    shape: `rect`,
    w: 132,
    h: 106,
    base: 1,
    hi: 6,
    pattern: `rainbow`,
    rocks: 4
  }
];
function patchPattern(e4) {
  let {
    w: t,
    h: n,
    hi: r2,
    base: i,
    pattern: a
  } = e4, o2 = Math.max(i + 1, r2 - 1), s = Math.max(i, r2 - 2);
  if (a === `rainbow`) {
    let e5 = [];
    for (let r3 = 0; r3 < 6; r3++) {
      let i2 = (0.34 - r3 / 5 * 0.68) * n;
      e5.push({
        type: Math.max(1, 6 - r3),
        x: 0,
        z: i2,
        rx: t * 0.48,
        rz: n * 0.088
      });
    }
    return e5;
  }
  return a === `stripes` ? [
    {
      type: r2,
      x: 0,
      z: n * 0.24,
      rx: t * 0.44,
      rz: n * 0.12
    },
    {
      type: o2,
      x: 0,
      z: 0,
      rx: t * 0.46,
      rz: n * 0.13
    },
    {
      type: s,
      x: 0,
      z: -n * 0.24,
      rx: t * 0.44,
      rz: n * 0.12
    }
  ] : a === `rings` ? [
    {
      type: r2,
      x: 0,
      z: n * 0.04,
      rx: t * 0.19,
      rz: n * 0.19
    },
    {
      type: o2,
      x: 0,
      z: n * 0.04,
      rx: t * 0.34,
      rz: n * 0.32
    }
  ] : a === `quads` ? [
    {
      type: r2,
      x: -t * 0.24,
      z: n * 0.2,
      rx: t * 0.18,
      rz: n * 0.17
    },
    {
      type: r2,
      x: t * 0.22,
      z: -n * 0.2,
      rx: t * 0.18,
      rz: n * 0.17
    },
    {
      type: o2,
      x: -t * 0.22,
      z: -n * 0.2,
      rx: t * 0.18,
      rz: n * 0.17
    },
    {
      type: o2,
      x: t * 0.22,
      z: n * 0.2,
      rx: t * 0.16,
      rz: n * 0.16
    }
  ] : a === `twins` ? [
    {
      type: r2,
      x: -t * 0.25,
      z: n * 0.1,
      rx: t * 0.2,
      rz: n * 0.22
    },
    {
      type: r2,
      x: t * 0.25,
      z: -n * 0.08,
      rx: t * 0.2,
      rz: n * 0.22
    },
    {
      type: o2,
      x: 0,
      z: -n * 0.25,
      rx: t * 0.26,
      rz: n * 0.15
    }
  ] : a === `petals` ? [
    {
      type: r2,
      x: 0,
      z: n * 0.28,
      rx: t * 0.18,
      rz: n * 0.15
    },
    {
      type: r2,
      x: 0,
      z: -n * 0.28,
      rx: t * 0.18,
      rz: n * 0.15
    },
    {
      type: o2,
      x: -t * 0.28,
      z: 0,
      rx: t * 0.16,
      rz: n * 0.2
    },
    {
      type: o2,
      x: t * 0.28,
      z: 0,
      rx: t * 0.16,
      rz: n * 0.2
    }
  ] : a === `diag` ? [
    {
      type: r2,
      x: -t * 0.24,
      z: n * 0.22,
      rx: t * 0.22,
      rz: n * 0.18
    },
    {
      type: o2,
      x: 0,
      z: 0,
      rx: t * 0.22,
      rz: n * 0.2
    },
    {
      type: r2,
      x: t * 0.24,
      z: -n * 0.22,
      rx: t * 0.22,
      rz: n * 0.18
    }
  ] : [
    {
      type: r2,
      x: 0,
      z: n * 0.08,
      rx: t * 0.24,
      rz: n * 0.22
    },
    {
      type: o2,
      x: -t * 0.24,
      z: -n * 0.16,
      rx: t * 0.2,
      rz: n * 0.18
    },
    {
      type: o2,
      x: t * 0.24,
      z: -n * 0.16,
      rx: t * 0.2,
      rz: n * 0.18
    }
  ];
}
function rockRing(e4, t) {
  let n = [], r2 = e4.rocks;
  for (let i = 0; i < r2; i++) {
    let a = (i + 0.5) / r2 * Math.PI * 2 + t * 0.45, o2 = e4.shape === `ring` ? 0.36 : 0.29, s = Math.cos(a) * e4.w * o2, c = Math.sin(a) * e4.h * o2;
    Math.abs(s) < 5 && Math.abs(c) < 5 || e4.shape === `l` && s > 0 && c > 0 || n.push({
      x: s,
      z: c,
      r: 1.4 + (t + i) % 3 * 0.25
    });
  }
  return n;
}
for (let e4 = 0; e4 < LATE_LEVELS.length; e4++) {
  let t = LATE_LEVELS[e4];
  LEVEL_META.push({
    name: t.name,
    theme: t.theme,
    scale: 1
  }), LEVEL_SHAPES.push({
    name: t.name,
    w: t.w,
    h: t.h,
    shape: t.shape,
    base: t.base,
    patches: patchPattern(t),
    rocks: rockRing(t, e4),
    reward: Math.round(1400 * 1.25 ** (e4 + 1))
  });
}
function ellipseDist(e4, t, n, r2, i) {
  let a = e4 / n, o2 = t / r2;
  if (i) {
    let e5 = 1 + 0.08 * Math.sin(3 * Math.atan2(o2, a));
    a /= e5, o2 /= e5;
  }
  return a * a + o2 * o2;
}
function insideShape(e4, t, n, r2 = 0) {
  let i = e4.w / 2 - r2, a = e4.h / 2 - r2;
  if (i < 0.4 || a < 0.4) return false;
  if (e4.shape === `rect`) return Math.abs(t) <= i && Math.abs(n) <= a;
  if (e4.shape === `l`) return Math.abs(t) <= i && Math.abs(n) <= a && !(t > i * 0.04 && n > a * 0.04);
  if (e4.shape === `ring`) {
    let e5 = ellipseDist(t, n, i, a, false);
    return e5 <= 1 && e5 >= 0.3;
  }
  return ellipseDist(t, n, i, a, e4.shape === `blob`) <= 1;
}
function spawnPoint(e4) {
  let t = Math.min(e4.h * 0.12, e4.h / 2 - 10), n = e4.shape === `ring` ? [
    {
      x: e4.w * 0.32,
      z: 0
    },
    {
      x: -e4.w * 0.32,
      z: 0
    },
    {
      x: 0,
      z: -e4.h * 0.34
    }
  ] : [
    {
      x: 0,
      z: t
    },
    {
      x: -e4.w * 0.18,
      z: t
    },
    {
      x: 0,
      z: 0
    }
  ];
  for (let t2 of n)
    if (insideShape(e4, t2.x, t2.z, 1.1)) return t2;
  return {
    x: 0,
    z: 0
  };
}
function themeSurface(e4, t, n, r2, i) {
  if (e4 === `park` && (Math.abs(n) < 1.25 && Math.abs(t) < r2 * 0.46 || Math.abs(t) < 1.15 && Math.abs(n) < i * 0.46))
    return `path`;
  if (e4 === `golf`) {
    let e5 = (t - r2 * 0.16) / 6.5, a = (n + i * 0.06) / 4.2;
    if (e5 * e5 + a * a < 1) return `sand`;
  }
  if (e4 === `oasis`) {
    let e5 = t / (r2 * 0.1), a = (n - i * 0.02) / (i * 0.08);
    if (e5 * e5 + a * a < 1) return `water`;
  }
  if (e4 === `volcano`) {
    let e5 = (t + r2 * 0.12) / 4.5, a = (n - i * 0.1) / 3.2;
    if (e5 * e5 + a * a < 1) return `rock`;
  }
  return null;
}
function padPoint(e4, t) {
  let n = [
    {
      x: t.x + 5,
      z: t.z
    },
    {
      x: t.x - 5,
      z: t.z
    },
    {
      x: t.x,
      z: t.z + 5
    },
    {
      x: t.x,
      z: t.z - 5
    },
    {
      x: t.x + 3.4,
      z: t.z + 2.6
    },
    {
      x: t.x - 3.4,
      z: t.z - 2.6
    }
  ], r2 = e4.index >= 6 ? [{
    x: 0,
    z: 0
  }, {
    x: 0,
    z: -3.5
  }, {
    x: 3.5,
    z: 0
  }, ...n] : n;
  for (let t2 of r2) {
    if (!padFits(e4, t2.x, t2.z)) continue;
    let n2 = collide(e4, t2.x, t2.z);
    if ((n2.x - t2.x) ** 2 + (n2.z - t2.z) ** 2 < 0.05) return t2;
  }
  return {
    x: t.x,
    z: t.z
  };
}
function padFits(e4, t, n) {
  let r2 = 0.9;
  return insideShape(e4, t + 2.4, n, r2) && insideShape(e4, t - 2.4, n, r2) && insideShape(e4, t, n + 1.7, r2) && insideShape(e4, t, n - 1.7, r2);
}
function sawCanReach(e4, t, n) {
  for (let r2 = 0; r2 < 8; r2++) {
    let i = r2 / 8 * Math.PI * 2, a = t - Math.sin(i) * SAW.forward, o2 = n - Math.cos(i) * SAW.forward, s = collide(e4, a, o2);
    if ((s.x - a) ** 2 + (s.z - o2) ** 2 <= 0.1444) return true;
  }
  return false;
}
function buildLevel(e4) {
  let t = e4 < 12, n = Math.max(0, e4 - (LEVEL_SHAPES.length - 1)), r2 = n > 0 ? 12 + (n - 1) * 7 % (LEVEL_SHAPES.length - 12) : e4, i = LEVEL_SHAPES[r2], a = LEVEL_META[r2], o2 = n ? Math.min(1.16, 1 + n * 0.025) : 1, s = a.scale * o2, c = Math.min(t ? 72 : 144, i.w * s), l = Math.min(t ? 56 : 116, i.h * s), u = i.patches.map((e5) => ({
    type: e5.type,
    x: e5.x * s,
    z: e5.z * s,
    rx: e5.rx * s,
    rz: e5.rz * s
  })), d = i.base, f = i.shape, p = d;
  for (let e5 of u) e5.type > p && (p = e5.type);
  let m = Math.max(0, e4 - 11), h = m === 0 ? 1 : 1.24 ** m, g = m === 0 ? 1 : 1.3 ** m, _ = {
    index: e4,
    number: e4 + 1,
    name: n > 0 ? `Encore ${n} \xB7 ${a.name}` : a.name,
    theme: a.theme,
    w: c,
    h: l,
    shape: f,
    base: d,
    patches: u,
    rocks: i.rocks.map((e5) => ({
      x: e5.x * s,
      z: e5.z * s,
      r: e5.r
    })),
    reward: Math.round(t ? i.reward * a.scale : 1200 * g),
    toughest: p,
    hpScale: h,
    coinScale: g,
    spawn: {
      x: 0,
      z: 0
    },
    unload: {
      x: 0,
      z: 0
    },
    minX: -c / 2 - 1,
    maxX: c / 2 + 1,
    minZ: -l / 2 - 1,
    maxZ: l / 2 + 1,
    sample(e5, t2) {
      if (!insideShape(this, e5, t2, 0))
        return this.shape === `ring` && ellipseDist(e5, t2, this.w / 2, this.h / 2, false) < 0.28 ? {
          grass: -1,
          fill: `water`
        } : {
          grass: -1,
          fill: `dirt`
        };
      for (let n3 of this.rocks)
        if ((e5 - n3.x) ** 2 + (t2 - n3.z) ** 2 < (n3.r + 0.7) ** 2) return {
          grass: -1,
          fill: `rock`
        };
      if (Math.abs(e5 - this.unload.x) <= 2.95 && Math.abs(t2 - this.unload.z) <= 2.25)
        return {
          grass: -1,
          fill: `sand`
        };
      let n2 = themeSurface(this.theme, e5, t2, this.w, this.h);
      if (n2) return {
        grass: -1,
        fill: n2
      };
      if (!sawCanReach(this, e5, t2))
        return this.shape === `ring` && ellipseDist(e5, t2, this.w / 2, this.h / 2, false) < 0.5 ? {
          grass: -1,
          fill: `water`
        } : {
          grass: -1,
          fill: `dirt`
        };
      for (let n3 of this.patches) {
        let r3 = (e5 - n3.x) / n3.rx, i2 = (t2 - n3.z) / n3.rz;
        if (r3 * r3 + i2 * i2 <= 1) return {
          grass: n3.type,
          fill: `dirt`
        };
      }
      return {
        grass: this.base,
        fill: `dirt`
      };
    }
  };
  return _.spawn = spawnPoint(_), _.unload = padPoint(_, _.spawn), _;
}
function _f(e4, t) {
  return Math.max(-t, Math.min(t, e4));
}
function vf(e4, t, n, r2, i, a, o2) {
  let s = e4 / n, c = t / r2, l = 1;
  i && (l = 1 + 0.08 * Math.sin(3 * Math.atan2(c, s)), s /= l, c /= l);
  let u = Math.hypot(s, c);
  return u < 1e-4 ? (s = a, c = 0) : u < a ? (s *= a / u, c *= a / u) : u > o2 && (s *= o2 / u, c *= o2 / u), i && (l = 1 + 0.08 * Math.sin(3 * Math.atan2(c, s))), {
    x: s * l * n,
    z: c * l * r2
  };
}
function clampToShape(e4, t, n) {
  let r2 = e4.w / 2 - 0.8, i = e4.h / 2 - 0.8;
  if (e4.shape === `rect`) return {
    x: _f(t, r2),
    z: _f(n, i)
  };
  if (e4.shape === `l`) {
    let e5 = _f(t, r2), a = _f(n, i), o2 = r2 * 0.04, s = i * 0.04;
    return e5 > o2 && a > s && (e5 - o2 < a - s ? e5 = o2 : a = s), {
      x: e5,
      z: a
    };
  }
  if (e4.shape === `ring`) {
    let a = vf(t, n, r2, i, false, 0, 1), o2 = Math.sqrt(0.36);
    return ellipseDist(a.x, a.z, e4.w / 2, e4.h / 2, false) < o2 * o2 ? vf(a.x, a.z, e4.w / 2, e4.h / 2, false, o2, 99) : a;
  }
  return vf(t, n, r2, i, e4.shape === `blob`, 0, 1);
}
function collide(e4, t, n) {
  let r2 = clampToShape(e4, t, n);
  for (let t2 of e4.rocks) {
    let n2 = r2.x - t2.x, i = r2.z - t2.z, a = Math.hypot(n2, i), o2 = t2.r + 0.55;
    if (a < o2) {
      let s = o2 / Math.max(a, 1e-4);
      r2 = clampToShape(e4, t2.x + n2 * s, t2.z + i * s);
    }
  }
  return r2;
}
function mapTileCount(e4, t) {
  let n = 0;
  for (let e5 = 0; e5 < t.length; e5++) t[e5] > 0 && (n = e5 + 1);
  return Math.min(200, Math.max(52, e4 + 1, n + 1));
}
var Sf = /* @__PURE__ */ new Map();
function boosterIcon(e4) {
  let t = Sf.get(e4);
  if (t) return t;
  let n = BOOSTERS[e4], r2 = document.createElement(`canvas`);
  r2.width = r2.height = 256;
  let i = r2.getContext(`2d`);
  i.beginPath(), i.arc(128, 128, 122, 0, Math.PI * 2), i.fillStyle = `#2a1f4d`, i.fill();
  let a = i.createRadialGradient(128 - 114 * 0.3, 82.4, 11.4, 128, 128, 114);
  a.addColorStop(0, `#ffffff`), a.addColorStop(0.35, n.color), a.addColorStop(1, n.dark), i.beginPath(), i.arc(128, 128, 114, 0, Math.PI * 2), i.fillStyle = a, i.fill(), i.beginPath(), i.ellipse(128 - 114 * 0.32, 71, 114 * 0.34, 114 * 0.16, -0.5, 0, Math.PI * 2), i.fillStyle = `rgba(255,255,255,0.55)`, i.fill(), i.font = `120px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`, i.textAlign = `center`, i.textBaseline = `middle`, i.fillText(n.emoji, 128, 137.12);
  let o2 = new THREE.CanvasTexture(r2);
  return o2.colorSpace = THREE.SRGBColorSpace, o2.anisotropy = 4, Sf.set(e4, o2), o2;
}
var wf = new THREE.CylinderGeometry(0.32, 0.55, 7, 16, 1, true).translate(0, 3.5, 0), Tf = new THREE.RingGeometry(0.75, 1, 40).rotateX(-Math.PI / 2), Pickups = class {
  root = new THREE.Group();
  items = [];
  constructor() {
    this.root.matrixAutoUpdate = false;
  }
  place(e4, t) {
    this.clear();
    let n = Object.keys(BOOSTERS).slice();
    for (let e5 = n.length - 1; e5 > 0; e5--) {
      let t2 = Math.floor(Math.random() * (e5 + 1));
      [n[e5], n[t2]] = [n[t2], n[e5]];
    }
    let r2 = [], i = Math.min(e4.w, e4.h) * 0.4;
    for (let a = 0; a < t; a++) {
      let t2 = null;
      for (let n2 = 0; n2 < 400 && !t2; n2++) {
        let a2 = 1 - Math.min(0.7, n2 / 400), o2 = e4.minX + Math.random() * (e4.maxX - e4.minX), s = e4.minZ + Math.random() * (e4.maxZ - e4.minZ);
        insideShape(e4, o2, s, 2.2) && (e4.sample(o2, s).grass < 0 || Math.hypot(o2 - e4.spawn.x, s - e4.spawn.z) < 9 * a2 || Math.hypot(o2 - e4.unload.x, s - e4.unload.z) < 6 * a2 || r2.some((e5) => Math.hypot(e5.x - o2, e5.z - s) < i * a2) || (t2 = {
          x: o2,
          z: s
        }));
      }
      t2 && (r2.push(t2), this.add(n[a % n.length], t2.x, t2.z));
    }
  }
  add(e4, t, n) {
    let r2 = BOOSTERS[e4], i = new THREE.Group();
    i.position.set(t, 0, n), i.matrixAutoUpdate = false, i.updateMatrix();
    let a = new THREE.Sprite(new THREE.SpriteMaterial({
      map: boosterIcon(e4),
      depthWrite: false
    }));
    a.scale.setScalar(1.7), a.renderOrder = 5;
    let o2 = new THREE.Mesh(
      wf,
      new THREE.MeshBasicMaterial({
        color: r2.color,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        blending: 2,
        side: 2
      })
    );
    o2.matrixAutoUpdate = false, o2.updateMatrix();
    let s = new THREE.Mesh(Tf, new THREE.MeshBasicMaterial({
      color: r2.color,
      transparent: true,
      opacity: 0.8,
      depthWrite: false
    }));
    s.position.y = 0.9, i.add(o2, s, a), this.root.add(i), this.items.push({
      kind: e4,
      x: t,
      z: n,
      alive: true,
      root: i,
      bubble: a,
      beam: o2,
      ring: s,
      phase: Math.random() * 6,
      pop: -1
    });
  }
  clear() {
    for (let e4 of this.items)
      this.root.remove(e4.root), e4.bubble.material.dispose(), e4.beam.material.dispose(), e4.ring.material.dispose();
    this.items = [];
  }
  collect(e4, t, n, r2, i, a, o2) {
    o2.length = 0;
    for (let s of this.items) {
      if (!s.alive) continue;
      let c = s.x - e4, l = s.z - t;
      (c * c + l * l < 1.96 || segDist2(s.x, s.z, n, r2, i, a) < 1) && (s.alive = false, s.pop = 0, o2.push({
        kind: s.kind,
        x: s.x,
        z: s.z
      }));
    }
  }
  update(e4, t) {
    for (let n of this.items) {
      if (n.alive) {
        let e5 = t * 2.2 + n.phase;
        n.bubble.position.y = 2 + Math.sin(e5) * 0.22;
        let r3 = 1.7 + Math.sin(e5 * 2) * 0.07;
        n.bubble.scale.setScalar(r3), n.ring.rotation.y = t * 1.4;
        let i = 1 + (t * 0.8 + n.phase) % 1 * 0.6;
        n.ring.scale.setScalar(i), n.ring.material.opacity = 0.8 * (1.6 - i) / 0.6, n.beam.material.opacity = 0.22 + Math.sin(e5 * 1.5) * 0.06;
        continue;
      }
      if (n.pop < 0) continue;
      n.pop += e4;
      let r2 = Math.min(1, n.pop / 0.35);
      n.bubble.scale.setScalar(1.7 * (1 + r2 * 0.9)), n.bubble.position.y = 2 + r2 * 1.4, n.bubble.material.opacity = 1 - r2, n.beam.material.opacity = 0.25 * (1 - r2), n.ring.material.opacity = 0, r2 >= 1 && (n.root.visible = false, n.pop = -1);
    }
  }
  nearest(e4, t) {
    let n = null, r2 = 1 / 0;
    for (let i of this.items) {
      if (!i.alive) continue;
      let a = i.x - e4, o2 = i.z - t, s = a * a + o2 * o2;
      s < r2 && (r2 = s, n = i);
    }
    return n ? {
      x: n.x,
      z: n.z
    } : null;
  }
};
function segDist2(e4, t, n, r2, i, a) {
  let o2 = i - n, s = a - r2, c = o2 * o2 + s * s, l = c > 1e-6 ? Math.max(0, Math.min(1, ((e4 - n) * o2 + (t - r2) * s) / c)) : 0, u = e4 - (n + o2 * l), d = t - (r2 + s * l);
  return u * u + d * d;
}
var Of = 16, ParticlePool = class {
  capacity;
  mesh;
  data;
  geometry;
  buffer;
  cursor = 0;
  dirtyFrom = -1;
  dirtyTo = -1;
  wrapped = false;
  everWrapped = false;
  maxExpire = -1e3;
  constructor(e4, t, n) {
    this.capacity = e4, this.data = new Float32Array(e4 * Of);
    for (let t2 = 0; t2 < e4; t2++) this.data[t2 * Of + 3] = -1e3;
    this.buffer = new THREE.InstancedInterleavedBuffer(this.data, Of), this.buffer.setUsage(THREE.DynamicDrawUsage);
    let r2 = new THREE.InstancedBufferGeometry();
    r2.setIndex(t.getIndex()), r2.setAttribute(`position`, t.getAttribute(`position`)), r2.setAttribute(`aStart`, new THREE.InterleavedBufferAttribute(this.buffer, 4, 0)), r2.setAttribute(`aVel`, new THREE.InterleavedBufferAttribute(this.buffer, 4, 4)), r2.setAttribute(`aColor`, new THREE.InterleavedBufferAttribute(this.buffer, 4, 8)), r2.setAttribute(`aMisc`, new THREE.InterleavedBufferAttribute(this.buffer, 4, 12)), r2.instanceCount = 0, this.geometry = r2, this.mesh = new THREE.Mesh(r2, n), this.mesh.frustumCulled = false, this.mesh.matrixAutoUpdate = false, this.mesh.visible = false;
  }
  alloc(e4) {
    let t = this.cursor;
    return this.cursor = (this.cursor + 1) % this.capacity, this.cursor === 0 && (this.wrapped = true, this.everWrapped = true), this.dirtyFrom < 0 && (this.dirtyFrom = t), this.dirtyTo = t, e4 > this.maxExpire && (this.maxExpire = e4), this.geometry.instanceCount = this.everWrapped ? this.capacity : this.cursor, this.mesh.visible = true, t * Of;
  }
  syncActive(e4) {
    this.mesh.visible && e4 >= this.maxExpire && (this.mesh.visible = false);
  }
  flush() {
    this.dirtyFrom < 0 || (!this.wrapped && this.dirtyTo >= this.dirtyFrom ? this.buffer.addUpdateRange(this.dirtyFrom * Of, (this.dirtyTo - this.dirtyFrom + 1) * Of) : this.wrapped && this.dirtyTo < this.dirtyFrom && (this.buffer.addUpdateRange(this.dirtyFrom * Of, (this.capacity - this.dirtyFrom) * Of), this.buffer.addUpdateRange(0, (this.dirtyTo + 1) * Of)), this.buffer.needsUpdate = true, this.dirtyFrom = -1, this.dirtyTo = -1, this.wrapped = false);
  }
}, CLIP_VERT = `
attribute vec4 aStart; // xyz: spawn position, w: spawn time
attribute vec4 aVel;   // xyz: velocity, w: lifetime
attribute vec4 aColor; // rgb, w: size
attribute vec4 aMisc;  // x: seed, y: spin speed, z: gravity, w: width/length ratio

uniform float uTime;
uniform vec3 uLightDir;
varying vec3 vColor;

vec3 rotateAxis(vec3 v, vec3 axis, float a) {
  float s = sin(a);
  float c = cos(a);
  return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
}

void main() {
  float age = uTime - aStart.w;
  float life = aVel.w;
  if (age < 0.0 || age >= life) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    return;
  }

  // Ballistic flight until the clipping lands, then it rests on the ground and shrinks away.
  float g = aMisc.z;
  float ground = 0.08;
  float y0 = max(aStart.y - ground, 0.0);
  float vy = aVel.y;
  float tLand = (vy + sqrt(vy * vy + 2.0 * g * y0)) / g;
  float tm = min(age, tLand);
  float landed = step(tLand, age);
  float drag = 1.5;
  float travel = (1.0 - exp(-drag * tm)) / drag;

  vec3 pos = aStart.xyz;
  pos.xz += aVel.xz * travel;
  pos.y = ground + y0 + vy * tm - 0.5 * g * tm * tm;

  float seed = aMisc.x;
  vec3 axis = normalize(vec3(sin(seed * 37.0), cos(seed * 91.0) * 0.6, sin(seed * 53.0 + 1.0)));
  float angle = seed * 6.2832 + aMisc.y * tm;
  float size = aColor.w * (1.0 - smoothstep(life * 0.7, life, age)) * min(1.0, 0.35 + age * 22.0);

  vec3 local = vec3(position.x * aMisc.w, position.y, 0.0) * size;
  local = rotateAxis(local, axis, angle);
  vec3 n = rotateAxis(vec3(0.0, 0.0, 1.0), axis, angle);
  local.y *= mix(1.0, 0.18, landed);
  pos += local;

  // Tumbling flips the face toward and away from the light: cheap, lively flicker.
  vColor = aColor.rgb * (0.7 + 0.45 * abs(dot(n, uLightDir)));
  gl_Position = projectionMatrix * viewMatrix * vec4(pos, 1.0);
}
`, CLIP_FRAG = `
varying vec3 vColor;
void main() {
  gl_FragColor = vec4(vColor, 1.0);
  #include <colorspace_fragment>
}
`, SPARK_VERT = `
attribute vec4 aStart; // xyz: spawn position, w: spawn time
attribute vec4 aVel;   // xyz: velocity, w: lifetime
attribute vec4 aColor; // rgb, w: size
attribute vec4 aMisc;  // x: gravity, y: drag, z: shape (0 soft dot, 1 four-point glint), w: unused

uniform float uTime;
varying vec3 vColor;
varying vec2 vUv;
varying float vAlpha;
varying float vShape;

void main() {
  float age = uTime - aStart.w;
  float life = aVel.w;
  if (age < 0.0 || age >= life) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    return;
  }
  float k = max(aMisc.y, 1e-3);
  float travel = (1.0 - exp(-k * age)) / k;
  vec3 pos = aStart.xyz + aVel.xyz * travel;
  pos.y -= 0.5 * aMisc.x * age * age;
  pos.y = max(pos.y, 0.05);

  float u = age / life;
  float size = aColor.w * (1.0 - u * u) * min(1.0, 0.4 + age * 30.0);
  vec4 mv = viewMatrix * vec4(pos, 1.0);
  mv.xy += position.xy * size;
  gl_Position = projectionMatrix * mv;

  vUv = position.xy * 2.0;
  vAlpha = 1.0 - u;
  vColor = aColor.rgb;
  vShape = aMisc.z;
}
`, SPARK_FRAG = `
varying vec3 vColor;
varying vec2 vUv;
varying float vAlpha;
varying float vShape;

void main() {
  float d = length(vUv);
  float shape;
  if (vShape < 0.5) {
    if (d >= 1.0) discard;
    shape = pow(1.0 - d, 1.8);
  } else {
    float glint = max(0.0, 1.0 - abs(vUv.x) * abs(vUv.y) * 28.0 - d * 0.9);
    shape = glint * glint;
  }
  float a = shape * vAlpha;
  if (a <= 0.001) discard;
  gl_FragColor = vec4(vColor, a);
  #include <colorspace_fragment>
}
`, ClipParticles = class extends ParticlePool {
  uniforms;
  constructor(e4, t) {
    let n = new THREE.BufferGeometry();
    n.setAttribute(`position`, new THREE.Float32BufferAttribute([0, -0.55, 0, 0.5, 0, 0, 0, 0.75, 0, -0.5, 0, 0], 3)), n.setIndex([0, 1, 2, 0, 2, 3]);
    let r2 = {
      uTime: {
        value: 0
      },
      uLightDir: {
        value: t
      }
    };
    super(
      e4,
      n,
      new THREE.ShaderMaterial({
        name: `ClipParticles`,
        uniforms: r2,
        vertexShader: CLIP_VERT,
        fragmentShader: CLIP_FRAG,
        side: 2
      })
    ), this.uniforms = r2;
  }
  setTime(e4) {
    this.uniforms.uTime.value = e4, this.syncActive(e4);
  }
  emit(e4, t, n, r2, i, a, o2, s, c, l, u, d, f, p) {
    let m = this.data, h = this.alloc(e4 + u);
    m[h] = t, m[h + 1] = n, m[h + 2] = r2, m[h + 3] = e4, m[h + 4] = i, m[h + 5] = a, m[h + 6] = o2, m[h + 7] = u, m[h + 8] = s.r * c, m[h + 9] = s.g * c, m[h + 10] = s.b * c, m[h + 11] = l, m[h + 12] = Math.random(), m[h + 13] = d, m[h + 14] = f, m[h + 15] = p;
  }
}, SparkParticles = class extends ParticlePool {
  uniforms;
  constructor(e4) {
    let t = new THREE.BufferGeometry();
    t.setAttribute(`position`, new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)), t.setIndex([0, 1, 2, 0, 2, 3]);
    let n = {
      uTime: {
        value: 0
      }
    };
    super(
      e4,
      t,
      new THREE.ShaderMaterial({
        name: `SparkParticles`,
        uniforms: n,
        vertexShader: SPARK_VERT,
        fragmentShader: SPARK_FRAG,
        transparent: true,
        depthWrite: false,
        blending: 2
      })
    ), this.uniforms = n, this.mesh.renderOrder = 3;
  }
  setTime(e4) {
    this.uniforms.uTime.value = e4, this.syncActive(e4);
  }
  emit(e4, t, n, r2, i, a, o2, s, c, l, u, d, f) {
    let p = this.data, m = this.alloc(e4 + l);
    p[m] = t, p[m + 1] = n, p[m + 2] = r2, p[m + 3] = e4, p[m + 4] = i, p[m + 5] = a, p[m + 6] = o2, p[m + 7] = l, p[m + 8] = s.r, p[m + 9] = s.g, p[m + 10] = s.b, p[m + 11] = c, p[m + 12] = u, p[m + 13] = d, p[m + 14] = f, p[m + 15] = 0;
  }
}, RingBursts = class {
  group = new THREE.Group();
  rings = [];
  constructor(e4 = 4) {
    let t = new THREE.RingGeometry(0.82, 1, 56);
    t.rotateX(-Math.PI / 2);
    for (let n = 0; n < e4; n++) {
      let e5 = new THREE.MeshBasicMaterial({
        color: `#ffffff`,
        transparent: true,
        opacity: 0,
        blending: 2,
        depthWrite: false,
        side: 2
      }), n2 = new THREE.Mesh(t, e5);
      n2.visible = false, n2.renderOrder = 2, this.group.add(n2), this.rings.push({
        mesh: n2,
        material: e5,
        t: 1,
        duration: 1,
        radius: 1
      });
    }
  }
  spawn(e4, t, n, r2, i) {
    let a = this.rings[0];
    for (let e5 of this.rings) e5.t > a.t && (a = e5);
    a.t = 0, a.duration = r2, a.radius = n, a.material.color.set(i), a.mesh.position.set(e4, 0.55, t), a.mesh.visible = true;
  }
  update(e4) {
    for (let t of this.rings) {
      if (t.t >= 1) continue;
      t.t = Math.min(1, t.t + e4 / t.duration);
      let n = 1 - (1 - t.t) ** 3, r2 = Math.max(0.01, t.radius * n);
      t.mesh.scale.set(r2, 1, r2), t.material.opacity = (1 - t.t) * 0.85, t.t >= 1 && (t.mesh.visible = false);
    }
  }
}, YardProps = class {
  group = new THREE.Group();
  postGeo = new THREE.CapsuleGeometry(0.1, 1, 3, 10);
  capGeo = new THREE.SphereGeometry(0.13, 12, 8);
  hedgeGeo = roundedBoxGeo(1, 1.05, 0.75);
  stoneGeo = roundedBoxGeo(0.72, 0.95, 0.55);
  railGeo = new THREE.CylinderGeometry(0.055, 0.055, 1, 8).rotateZ(Math.PI / 2);
  shadowGeo = new THREE.PlaneGeometry(1.4, 1.4).rotateX(-Math.PI / 2);
  shadowMat = new THREE.MeshBasicMaterial({
    map: softDot(),
    color: `#1d1540`,
    transparent: true,
    opacity: 0.32,
    depthWrite: false
  });
  rockGeo = new THREE.DodecahedronGeometry(1, 0);
  boxGeo = new THREE.BoxGeometry(1, 1, 1);
  cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
  mats = /* @__PURE__ */ new Map();
  coinMat = new THREE.MeshBasicMaterial({
    color: `#ffd000`
  });
  sparkMat = new THREE.MeshBasicMaterial({
    color: `#fff6b0`
  });
  padGeo = new THREE.PlaneGeometry($d * 2 + 0.2, ef * 2 + 0.2);
  signGeo = new THREE.PlaneGeometry(2.6, 0.95);
  padMat = new THREE.MeshBasicMaterial({
    map: padTexture()
  });
  signMat = new THREE.MeshBasicMaterial({
    map: signTexture(),
    transparent: true
  });
  coin = null;
  sparklesMesh = null;
  sparkX = new Float32Array(6);
  sparkZ = new Float32Array(6);
  sparkPhase = new Float32Array(6);
  sparkRot = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.6, 0.6, 0));
  up = new THREE.Vector3(1, 0, 0);
  dir = new THREE.Vector3();
  pos = new THREE.Vector3();
  quat = new THREE.Quaternion();
  euler = new THREE.Euler();
  scale = new THREE.Vector3();
  matrix = new THREE.Matrix4();
  constructor() {
    this.group.matrixAutoUpdate = false;
  }
  build(e4) {
    this.coin = null, this.sparklesMesh = null, this.release(), this.fence(e4), this.pad(e4);
  }
  release() {
    let e4 = /* @__PURE__ */ new Set([
      this.postGeo,
      this.capGeo,
      this.shadowGeo,
      this.hedgeGeo,
      this.stoneGeo,
      this.railGeo,
      this.rockGeo,
      this.boxGeo,
      this.cylGeo,
      this.padGeo,
      this.signGeo
    ]), t = /* @__PURE__ */ new Set();
    this.group.traverse((n) => {
      n instanceof THREE.Mesh && (n instanceof THREE.InstancedMesh && (t.has(n.instanceMatrix) || (t.add(n.instanceMatrix), n.instanceMatrix.dispose()), n.instanceColor && !t.has(n.instanceColor) && (t.add(n.instanceColor), n.instanceColor.dispose())), e4.has(n.geometry) || n.geometry.dispose());
    }), this.group.clear();
  }
  mat(e4, t = `#000000`) {
    let n = `${e4}|${t}`, r2 = this.mats.get(n);
    return r2 || (r2 = toon(e4, t, t === `#000000` ? 0 : 0.45), this.mats.set(n, r2)), r2;
  }
  fence(e4) {
    let t = fenceStyle(e4.theme), n = fencePolygon(e4), r2 = [];
    for (let e5 = 0; e5 < n.length; e5++) {
      let i2 = n[e5], a2 = n[(e5 + 1) % n.length], o3 = Math.hypot(a2.x - i2.x, a2.z - i2.z), s2 = Math.max(1, Math.round(o3 / t.gap));
      for (let e6 = 0; e6 < s2; e6++) {
        let t2 = e6 / s2, n2 = (e6 + 1) / s2;
        r2.push([
          i2.x + (a2.x - i2.x) * t2,
          i2.z + (a2.z - i2.z) * t2,
          i2.x + (a2.x - i2.x) * n2,
          i2.z + (a2.z - i2.z) * n2
        ]);
      }
    }
    let i = r2.length, a = t.kind === `hedge` ? this.hedgeGeo : t.kind === `stone` ? this.stoneGeo : this.postGeo, o2 = this.inked(a, this.mat(t.post), i, 0.035), s = t.kind === `wood` ? this.inked(this.capGeo, this.mat(t.cap ?? t.post), i, 0.03) : null, c = t.rail ? this.inked(this.railGeo, this.mat(t.rail), i * 2, 0.025) : null, l = new THREE.InstancedMesh(this.shadowGeo, this.shadowMat, i);
    l.matrixAutoUpdate = false, l.frustumCulled = false, r2.forEach(([e5, n2, r3, i2], a2) => {
      let u = r3 - e5, d = i2 - n2, f = Math.max(0.05, Math.hypot(u, d));
      this.dir.set(u / f, 0, d / f), this.quat.setFromUnitVectors(this.up, this.dir);
      let p = t.kind === `wood` ? 1 + Math.sin(a2 * 12.9898) * 0.05 : 1 + Math.sin(a2 * 7.3) * 0.08;
      this.scale.set(1, p, 1), this.pos.set(e5, (t.kind === `wood` ? 0.6 : 0.5) * p, n2), o2.set(a2, this.matrix.compose(this.pos, this.quat, this.scale)), s && (this.pos.y = 1.2 * p + 0.04, this.scale.set(1, 1, 1), s.set(a2, this.matrix.compose(this.pos, this.quat, this.scale))), this.pos.set(e5 + 0.12, 0.02, n2 + 0.1), this.scale.set(t.kind === `wood` ? 0.45 : 1.1, 1, t.kind === `wood` ? 0.45 : 0.8), l.setMatrixAt(a2, this.matrix.compose(this.pos, this.quat, this.scale)), c && (this.scale.set(f, 1, 1), this.pos.set((e5 + r3) / 2, 0.5, (n2 + i2) / 2), c.set(a2 * 2, this.matrix.compose(this.pos, this.quat, this.scale)), this.pos.y = 0.95, c.set(a2 * 2 + 1, this.matrix.compose(this.pos, this.quat, this.scale)));
    }), this.group.add(l);
  }
  inked(e4, t, n, r2, i = this.group) {
    let a = new THREE.InstancedMesh(e4, t, n), o2 = new THREE.InstancedMesh(e4, outlineMaterial(r2), n);
    return o2.instanceMatrix = a.instanceMatrix, a.matrixAutoUpdate = false, o2.matrixAutoUpdate = false, a.frustumCulled = false, o2.frustumCulled = false, i.add(a, o2), {
      set: (e5, t2) => a.setMatrixAt(e5, t2)
    };
  }
  update(e4) {
    if (this.coin && (this.coin.position.y = this.coin.userData.baseY + Math.sin(e4 * 3.2) * 0.14, this.coin.rotation.y = e4 * 2.2), this.sparklesMesh) {
      let t = this.sparkRot.elements, n = this.sparklesMesh.instanceMatrix.array;
      for (let r2 = 0; r2 < 6; r2++) {
        let i = (e4 * 0.4 + this.sparkPhase[r2]) % 1, a = 0.08 + 0.1 * (1 - i), o2 = r2 * 16;
        n[o2] = t[0] * a, n[o2 + 1] = t[1] * a, n[o2 + 2] = t[2] * a, n[o2 + 3] = 0, n[o2 + 4] = t[4] * a, n[o2 + 5] = t[5] * a, n[o2 + 6] = t[6] * a, n[o2 + 7] = 0, n[o2 + 8] = t[8] * a, n[o2 + 9] = t[9] * a, n[o2 + 10] = t[10] * a, n[o2 + 11] = 0, n[o2 + 12] = this.sparkX[r2], n[o2 + 13] = 0.55 + i * 2.3, n[o2 + 14] = this.sparkZ[r2], n[o2 + 15] = 1;
      }
      this.sparklesMesh.instanceMatrix.needsUpdate = true;
    }
  }
  pad(e4) {
    let t = new THREE.Group();
    t.position.set(e4.unload.x, 0, e4.unload.z), t.matrixAutoUpdate = false, t.updateMatrix();
    let n = $d * 2, r2 = ef * 2, i = withOutline(new THREE.Mesh(this.boxGeo, this.mat(`#3a3f5c`)), 0.03);
    i.scale.set(n + 0.5, 0.2, r2 + 0.5), i.position.y = 0.1, i.matrixAutoUpdate = false, i.updateMatrix(), i.children[0] && (i.children[0].matrixAutoUpdate = false);
    let a = new THREE.Mesh(this.boxGeo, this.mat(`#ffd93a`));
    a.scale.set(n + 0.2, 0.22, r2 + 0.2), a.position.y = 0.3, a.matrixAutoUpdate = false, a.updateMatrix();
    let o2 = new THREE.Mesh(this.padGeo, this.padMat);
    o2.rotation.x = -Math.PI / 2, o2.position.y = 0.415, o2.matrixAutoUpdate = false, o2.updateMatrix(), t.add(i, a, o2);
    let s = -r2 / 2 - 0.05, c = this.inked(this.cylGeo, this.mat(`#ffffff`), 2, 0.12, t);
    this.quat.identity(), this.scale.set(0.16, 2.7, 0.16), c.set(0, this.matrix.compose(this.pos.set(-(n / 2 - 0.1), 1.35, s), this.quat, this.scale)), c.set(1, this.matrix.compose(this.pos.set(n / 2 - 0.1, 1.35, s), this.quat, this.scale));
    let l = new THREE.InstancedMesh(this.boxGeo, this.mat(`#ff3f6a`), 4), u = new THREE.InstancedMesh(this.boxGeo, this.mat(`#ffffff`), 3), d = new THREE.InstancedMesh(this.cylGeo, this.mat(`#ff3f6a`), 4), f = new THREE.InstancedMesh(this.cylGeo, this.mat(`#ffffff`), 3);
    for (let e5 of [l, u, d, f]) e5.matrixAutoUpdate = false, e5.frustumCulled = false, t.add(e5);
    let p = (n + 0.6) / 7, m = this.quat.setFromEuler(this.euler.set(0.32, 0, 0)).clone(), h = this.quat.setFromEuler(this.euler.set(Math.PI / 2, 0, 0)).clone(), g = 0, _ = 0;
    for (let e5 = 0; e5 < 7; e5++) {
      let t2 = -(n + 0.6) / 2 + (e5 + 0.5) * (n + 0.6) / 7;
      this.matrix.compose(this.pos.set(t2, 2.78, s + 0.45), m, this.scale.set(p, 0.08, 1.3)), e5 % 2 ? u.setMatrixAt(_, this.matrix) : l.setMatrixAt(g, this.matrix), this.matrix.compose(this.pos.set(t2, 2.52, s + 1.07), h, this.scale.set(p, 0.06, 0.34)), e5 % 2 ? f.setMatrixAt(_++, this.matrix) : d.setMatrixAt(g++, this.matrix);
    }
    let v = new THREE.Mesh(this.signGeo, this.signMat);
    v.position.set(0, 3.45, s + 0.2), v.rotation.x = -0.12, v.matrixAutoUpdate = false, v.updateMatrix(), t.add(v);
    let y = new THREE.Group(), b = new THREE.Mesh(this.cylGeo, this.mat(`#e29a12`));
    b.rotation.x = Math.PI / 2, b.scale.set(0.86, 0.1, 0.86), b.matrixAutoUpdate = false, b.updateMatrix();
    let x = new THREE.Mesh(this.cylGeo, this.coinMat);
    x.rotation.x = Math.PI / 2, x.scale.set(0.7, 0.14, 0.7), x.matrixAutoUpdate = false, x.updateMatrix(), y.add(b, x), y.position.set(0, 4.45, s + 0.2), y.userData.baseY = 4.45, this.coin = y, t.add(y);
    let S = new THREE.InstancedMesh(this.boxGeo, this.sparkMat, 6);
    S.matrixAutoUpdate = false, S.frustumCulled = false, S.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let e5 = 0; e5 < 6; e5++) {
      let t2 = e5 / 6 * Math.PI * 2;
      this.sparkX[e5] = Math.cos(t2) * $d * 0.75, this.sparkZ[e5] = Math.sin(t2) * ef * 0.75, this.sparkPhase[e5] = e5 / 6;
    }
    this.sparklesMesh = S, t.add(S), this.group.add(t);
  }
};
function fenceStyle(e4) {
  return e4 === `park` ? {
    kind: `hedge`,
    post: `#3fb84f`,
    rail: null,
    gap: 0.95
  } : e4 === `golf` ? {
    kind: `wood`,
    post: `#ffffff`,
    cap: `#ff3f6a`,
    rail: `#e6edf2`,
    gap: 1.6
  } : e4 === `farm` ? {
    kind: `wood`,
    post: `#d9483a`,
    cap: `#ffffff`,
    rail: `#fff6e6`,
    gap: 1.55
  } : e4 === `frost` ? {
    kind: `wood`,
    post: `#8a5a34`,
    cap: `#ffffff`,
    rail: `#a8724a`,
    gap: 1.55
  } : e4 === `volcano` ? {
    kind: `stone`,
    post: `#5c534c`,
    rail: null,
    gap: 0.78
  } : e4 === `oasis` ? {
    kind: `wood`,
    post: `#f0c27a`,
    cap: `#3ab84a`,
    rail: `#fff0c8`,
    gap: 1.6
  } : {
    kind: `wood`,
    post: `#e8a85a`,
    cap: `#ffd93a`,
    rail: `#c98a46`,
    gap: 1.55
  };
}
function roundedBoxGeo(e4, t, n) {
  let r2 = new THREE.SphereGeometry(1, 12, 8), i = r2.attributes.position, a = new THREE.Vector3();
  for (let r3 = 0; r3 < i.count; r3++) {
    a.fromBufferAttribute(i, r3);
    let o2 = 0.32;
    a.set(
      Math.sign(a.x) * Math.abs(a.x) ** o2,
      Math.sign(a.y) * Math.abs(a.y) ** o2,
      Math.sign(a.z) * Math.abs(a.z) ** o2
    ), i.setXYZ(r3, a.x * e4 / 2, a.y * t / 2, a.z * n / 2);
  }
  return r2.computeVertexNormals(), r2;
}
function fencePolygon(e4) {
  let t = e4.w / 2 + 0.55, n = e4.h / 2 + 0.55;
  if (e4.shape === `rect`)
    return [
      {
        x: -t,
        z: -n
      },
      {
        x: t,
        z: -n
      },
      {
        x: t,
        z: n
      },
      {
        x: -t,
        z: n
      }
    ];
  if (e4.shape === `l`) {
    let r3 = e4.w / 2 * 0.04 + 0.55, i = e4.h / 2 * 0.04 + 0.55;
    return [
      {
        x: -t,
        z: -n
      },
      {
        x: t,
        z: -n
      },
      {
        x: t,
        z: i
      },
      {
        x: r3,
        z: i
      },
      {
        x: r3,
        z: n
      },
      {
        x: -t,
        z: n
      }
    ];
  }
  let r2 = [];
  for (let i = 0; i < 28; i++) {
    let a = i / 28 * Math.PI * 2, o2 = e4.shape === `blob` ? 1 + 0.08 * Math.sin(3 * a) : 1;
    r2.push({
      x: Math.cos(a) * t * o2,
      z: Math.sin(a) * n * o2
    });
  }
  return r2;
}
var padTex = null, signTex = null;
function roundRectPath(e4, t, n, r2, i, a) {
  e4.beginPath(), e4.moveTo(t + a, n), e4.arcTo(t + r2, n, t + r2, n + i, a), e4.arcTo(t + r2, n + i, t, n + i, a), e4.arcTo(t, n + i, t, n, a), e4.arcTo(t, n, t + r2, n, a), e4.closePath();
}
function inkText(e4, t, n, r2, i, a) {
  e4.font = `${i}px "Lilita One", "Arial Black", sans-serif`, e4.textAlign = `center`, e4.textBaseline = `middle`, e4.lineJoin = `round`, e4.lineWidth = i * 0.26, e4.strokeStyle = `#1d1540`, e4.strokeText(t, n, r2), e4.fillStyle = a, e4.fillText(t, n, r2);
}
function drawCoin(e4, t, n, r2) {
  e4.lineWidth = r2 * 0.22, e4.strokeStyle = `#1d1540`, e4.fillStyle = `#e08a00`, e4.beginPath(), e4.arc(t, n + r2 * 0.14, r2, 0, Math.PI * 2), e4.fill(), e4.stroke(), e4.fillStyle = `#ffcf2e`, e4.beginPath(), e4.arc(t, n, r2, 0, Math.PI * 2), e4.fill(), e4.stroke(), e4.fillStyle = `#ffe46b`, e4.beginPath(), e4.arc(t, n, r2 * 0.6, 0, Math.PI * 2), e4.fill();
}
function padTexture() {
  if (padTex) return padTex;
  let e4 = document.createElement(`canvas`);
  e4.width = 512, e4.height = 376;
  let t = () => {
    let t2 = e4.getContext(`2d`);
    t2.fillStyle = `#ffd93a`, t2.fillRect(0, 0, e4.width, e4.height), t2.save(), roundRectPath(t2, 0, 0, e4.width, e4.height, 0), t2.clip();
    for (let n = -20; n < 40; n++)
      t2.fillStyle = `#1d1540`, t2.beginPath(), t2.moveTo(n * 36, 0), t2.lineTo(n * 36 + 18, 0), t2.lineTo(n * 36 + 18 - e4.height, e4.height), t2.lineTo(n * 36 - e4.height, e4.height), t2.fill();
    t2.restore(), t2.fillStyle = `#ff3f6a`, roundRectPath(t2, 30, 30, e4.width - 60, e4.height - 60, 36), t2.fill(), t2.lineWidth = 10, t2.strokeStyle = `#1d1540`, t2.stroke(), t2.fillStyle = `rgba(255,255,255,0.18)`, roundRectPath(t2, 46, 44, e4.width - 92, 70, 28), t2.fill(), drawCoin(t2, 150, e4.height / 2, 54), inkText(t2, `SELL`, 320, e4.height / 2 + 6, 120, `#ffffff`), padTex && (padTex.needsUpdate = true);
  };
  return padTex = new THREE.CanvasTexture(e4), padTex.colorSpace = THREE.SRGBColorSpace, padTex.anisotropy = 4, t(), document.fonts?.load(`120px "Lilita One"`).then(t, () => {
  }), padTex;
}
function signTexture() {
  if (signTex) return signTex;
  let e4 = document.createElement(`canvas`);
  e4.width = 512, e4.height = 188;
  let t = () => {
    let t2 = e4.getContext(`2d`);
    t2.clearRect(0, 0, e4.width, e4.height), t2.fillStyle = `#fffaf0`, roundRectPath(t2, 8, 8, e4.width - 16, e4.height - 16, 40), t2.fill(), t2.lineWidth = 12, t2.strokeStyle = `#1d1540`, t2.stroke(), t2.fillStyle = `#ffeccf`, roundRectPath(t2, 14, e4.height * 0.62, e4.width - 28, e4.height * 0.3, 30), t2.fill(), inkText(t2, `SELL HERE`, e4.width / 2, e4.height / 2 + 4, 92, `#ff3f6a`), signTex && (signTex.needsUpdate = true);
  };
  return signTex = new THREE.CanvasTexture(e4), signTex.colorSpace = THREE.SRGBColorSpace, signTex.anisotropy = 4, t(), document.fonts?.load(`92px "Lilita One"`).then(t, () => {
  }), signTex;
}
function mergeGeometries(e4, t = false) {
  let n = e4[0].index !== null, r2 = new Set(Object.keys(e4[0].attributes)), i = new Set(Object.keys(e4[0].morphAttributes)), a = {}, o2 = {}, s = e4[0].morphTargetsRelative, c = new THREE.BufferGeometry();
  c.morphTargetsRelative = s;
  let l = 0;
  for (let u = 0; u < e4.length; ++u) {
    let d = e4[u], f = 0, p = 0;
    if (n !== (d.index !== null))
      return console.error(
        `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` + u + `. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`
      ), null;
    for (let e5 in d.attributes) {
      if (!r2.has(e5))
        return console.error(
          `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` + u + `. All geometries must have compatible attributes; make sure "` + e5 + `" attribute exists among all geometries, or in none of them.`
        ), null;
      a[e5] === void 0 && (a[e5] = []), a[e5].push(d.attributes[e5]), f++;
    }
    if (f !== r2.size)
      return console.error(
        `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` + u + `. Make sure all geometries have the same number of attributes.`
      ), null;
    if (s !== d.morphTargetsRelative)
      return console.error(
        `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` + u + `. .morphTargetsRelative must be consistent throughout all geometries.`
      ), null;
    for (let t2 in d.morphAttributes) {
      if (!i.has(t2))
        return console.error(
          `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` + u + `.  .morphAttributes must be consistent throughout all geometries.`
        ), null;
      if (d.morphAttributes[t2].length !== e4[0].morphAttributes[t2].length)
        return console.error(
          `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` + u + `. All geometries must have the same number of morph targets for the "` + t2 + `" morph attribute.`
        ), null;
      o2[t2] === void 0 && (o2[t2] = []), o2[t2].push(d.morphAttributes[t2]), p++;
    }
    if (p !== i.size)
      return console.error(
        `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` + u + `. Make sure all geometries have the same number of morph attributes.`
      ), null;
    if (t) {
      let e5;
      if (n) e5 = d.index.count;
      else if (d.attributes.position !== void 0) e5 = d.attributes.position.count;
      else
        return console.error(
          `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` + u + `. The geometry must have either an index or a position attribute`
        ), null;
      c.addGroup(l, e5, u), l += e5;
    }
  }
  if (n) {
    let t2 = 0, n2 = [];
    for (let r3 = 0; r3 < e4.length; ++r3) {
      let i2 = e4[r3].index;
      for (let e5 = 0; e5 < i2.count; ++e5) n2.push(i2.getX(e5) + t2);
      t2 += e4[r3].attributes.position.count;
    }
    c.setIndex(n2);
  }
  for (let e5 in a) {
    let t2 = mergeAttributes(a[e5]);
    if (!t2)
      return console.error(
        `THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the ` + e5 + ` attribute.`
      ), null;
    c.setAttribute(e5, t2);
  }
  for (let e5 in o2) {
    let t2 = o2[e5][0].length;
    if (t2 !== 0) {
      c.morphAttributes = c.morphAttributes || {}, c.morphAttributes[e5] = [];
      for (let n2 = 0; n2 < t2; ++n2) {
        let t3 = [];
        for (let r4 = 0; r4 < o2[e5].length; ++r4) t3.push(o2[e5][r4][n2]);
        let r3 = mergeAttributes(t3);
        if (!r3)
          return console.error(
            `THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the ` + e5 + ` morphAttribute.`
          ), null;
        c.morphAttributes[e5].push(r3);
      }
    }
  }
  return c;
}
function mergeAttributes(e4) {
  let t, n, r2, i = -1, a = 0;
  for (let o3 = 0; o3 < e4.length; ++o3) {
    let s2 = e4[o3];
    if (t === void 0 && (t = s2.array.constructor), t !== s2.array.constructor)
      return console.error(
        `THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`
      ), null;
    if (n === void 0 && (n = s2.itemSize), n !== s2.itemSize)
      return console.error(
        `THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`
      ), null;
    if (r2 === void 0 && (r2 = s2.normalized), r2 !== s2.normalized)
      return console.error(
        `THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`
      ), null;
    if (i === -1 && (i = s2.gpuType), i !== s2.gpuType)
      return console.error(
        `THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`
      ), null;
    a += s2.count * n;
  }
  let o2 = new t(a), s = new THREE.BufferAttribute(o2, n, r2), c = 0;
  for (let t2 = 0; t2 < e4.length; ++t2) {
    let r3 = e4[t2];
    if (r3.isInterleavedBufferAttribute) {
      let e5 = c / n;
      for (let t3 = 0, i2 = r3.count; t3 < i2; t3++)
        for (let i3 = 0; i3 < n; i3++) {
          let n2 = r3.getComponent(t3, i3);
          s.setComponent(t3 + e5, i3, n2);
        }
    } else o2.set(r3.array, c);
    c += r3.count * n;
  }
  return i !== void 0 && (s.gpuType = i), s;
}
var POND_VERT = `
varying vec2 vLocal;
varying vec3 vWorld;
void main() {
  vLocal = position.xy;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`, POND_FRAG = `
uniform float uTime;
varying vec2 vLocal;
varying vec3 vWorld;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  float r = length(vLocal);
  vec3 deep = vec3(0.07, 0.42, 0.8);
  vec3 shallow = vec3(0.42, 0.86, 0.95);
  vec3 col = mix(deep, shallow, smoothstep(0.2, 0.9, r));

  // Two sets of drifting ripple bands, posterized for the toon look.
  float w1 = sin(vWorld.x * 0.9 + vWorld.z * 0.4 + uTime * 1.3);
  float w2 = sin(vWorld.z * 1.1 - vWorld.x * 0.3 - uTime * 1.0);
  float band = step(1.55, w1 + w2);
  col = mix(col, vec3(0.62, 0.9, 1.0), band * 0.35 * (1.0 - smoothstep(0.85, 1.0, r)));

  // Glints that pop on and off.
  if (r < 0.9) {
    vec2 g = vWorld.xz * 1.3;
    vec2 cell = floor(g);
    float h = hash(cell);
    if (h >= 0.93) {
      vec2 f = fract(g) - 0.5;
      float on = smoothstep(0.55, 0.95, sin(uTime * 2.6 + h * 40.0));
      float star = max(1.0 - smoothstep(0.08, 0.16, abs(f.x) * 4.0 + abs(f.y)), 1.0 - smoothstep(0.08, 0.16, abs(f.y) * 4.0 + abs(f.x)));
      col = mix(col, vec3(1.0), on * star * (1.0 - smoothstep(0.8, 0.9, r)));
    }
  }

  // Foam ring at the shore, wobbling.
  if (r > 0.85) {
    float wob = 0.015 * sin(atan(vLocal.y, vLocal.x) * 9.0 + uTime * 2.0);
    float foam = smoothstep(0.88 + wob, 0.92 + wob, r);
    col = mix(col, vec3(1.0), foam);
  }
  float alpha = 1.0 - smoothstep(0.985, 1.0, r);
  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}
`, Pond = class {
  mesh;
  uniforms = {
    uTime: {
      value: 0
    }
  };
  island;
  constructor() {
    let e4 = new THREE.CircleGeometry(1, 64), t = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: POND_VERT,
      fragmentShader: POND_FRAG,
      transparent: true,
      depthWrite: false
    });
    this.mesh = new THREE.Mesh(e4, t), this.mesh.rotation.x = -Math.PI / 2, this.mesh.matrixAutoUpdate = false, this.mesh.renderOrder = 1, this.island = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({
      color: `#f6dfa0`
    })), this.island.matrixAutoUpdate = false, this.island.renderOrder = 2, this.mesh.add(this.island);
  }
  place(e4) {
    let t = 0, n = 0, r2 = 0;
    if (e4.shape === `ring`) {
      let t2 = Math.sqrt(0.29);
      n = e4.w / 2 * t2, r2 = e4.h / 2 * t2;
    } else if (e4.theme === `oasis`) n = e4.w * 0.1 + 0.25, r2 = e4.h * 0.08 + 0.25, t = e4.h * 0.02;
    else return false;
    this.mesh.position.set(0, 0.05, t), this.mesh.scale.set(n, r2, 1), this.mesh.updateMatrix();
    let i = e4.unload, a = +i.x / n, o2 = (i.z - t) / r2, s = ($d + 1.3) / n, c = (ef + 1.3) / r2, l = (Math.abs(a) - s) ** 2 + (Math.abs(o2) - c) ** 2 < 1 || Math.abs(a) < 1 + s && Math.abs(o2) < 1 + c && a * a + o2 * o2 < (1 + Math.max(s, c)) ** 2;
    return this.island.visible = l, this.island.position.set(a, -o2, 2e-3), this.island.scale.set(s * 1.25, c * 1.25, 1), this.island.updateMatrix(), true;
  }
  update(e4) {
    this.uniforms.uTime.value = e4;
  }
}, THEME_PROPS = {
  yard: {
    near: [
      [`bush`, 5],
      [`flowers`, 5],
      [`tree`, 3],
      [`rock`, 1]
    ],
    far: [
      [`tree`, 5],
      [`pine`, 2],
      [`bush`, 2]
    ],
    hill: `#7cc451`,
    hill2: `#5aa845`,
    leaf: [`#4fc441`, `#6fd64a`, `#3aa83e`],
    flower: [`#ff5a8a`, `#ffd23f`, `#ffffff`, `#b06bff`]
  },
  park: {
    near: [
      [`bush`, 5],
      [`flowers`, 4],
      [`lamp`, 2],
      [`tree`, 3]
    ],
    far: [
      [`tree`, 6],
      [`bush`, 2]
    ],
    hill: `#6dbf5a`,
    hill2: `#4fa250`,
    leaf: [`#3fbf5a`, `#6fd64a`, `#2f9e4a`],
    flower: [`#ff5a8a`, `#ff9a2a`, `#ffffff`]
  },
  golf: {
    near: [
      [`bush`, 3],
      [`flowers`, 2],
      [`tree`, 3]
    ],
    far: [
      [`tree`, 5],
      [`pine`, 3]
    ],
    hill: `#8ccf5a`,
    hill2: `#66b84a`,
    leaf: [`#5ad04a`, `#8ae05a`, `#3fae45`],
    flower: [`#ffffff`, `#ffd23f`]
  },
  farm: {
    near: [
      [`hay`, 4],
      [`bush`, 3],
      [`flowers`, 2],
      [`tree`, 2]
    ],
    far: [
      [`tree`, 5],
      [`hay`, 2]
    ],
    hill: `#b9c25a`,
    hill2: `#94a84a`,
    leaf: [`#6fbf3a`, `#9ad04a`, `#4fa83a`],
    flower: [`#ffd23f`, `#ff7a3a`]
  },
  frost: {
    near: [
      [`snowpine`, 6],
      [`snowman`, 1],
      [`rock`, 2]
    ],
    far: [
      [`snowpine`, 7]
    ],
    hill: `#f2f8fc`,
    hill2: `#d6e8f4`,
    leaf: [`#2f8a6a`, `#3a9e78`],
    flower: [`#ffffff`]
  },
  oasis: {
    near: [
      [`palm`, 4],
      [`cactus`, 3],
      [`rock`, 2],
      [`bush`, 1]
    ],
    far: [
      [`palm`, 3],
      [`dune`, 4],
      [`cactus`, 2]
    ],
    hill: `#f2d088`,
    hill2: `#e6b866`,
    leaf: [`#3ab84a`, `#5ad05a`],
    flower: [`#ff5a8a`]
  },
  volcano: {
    near: [
      [`lavarock`, 4],
      [`deadtree`, 3],
      [`rock`, 3]
    ],
    far: [
      [`lavarock`, 3],
      [`deadtree`, 2],
      [`rock`, 4]
    ],
    hill: `#5a4440`,
    hill2: `#3e302e`,
    leaf: [`#3e3532`],
    flower: [`#ff6a2a`]
  }
};
function xorshift(e4) {
  let t = e4 >>> 0 || 1;
  return () => (t ^= t << 13, t ^= t >>> 17, t ^= t << 5, (t >>> 0) / 4294967296);
}
function bareGeometry(e4) {
  let t = e4.index ? e4.toNonIndexed() : e4;
  t !== e4 && e4.dispose();
  for (let e5 of Object.keys(t.attributes)) e5 !== `position` && e5 !== `normal` && t.deleteAttribute(e5);
  return t;
}
var PRIMS = {
  ball: bareGeometry(new THREE.IcosahedronGeometry(1, 2)),
  lowBall: bareGeometry(new THREE.IcosahedronGeometry(1, 1)),
  rock: bareGeometry(new THREE.DodecahedronGeometry(1, 0)),
  cyl: bareGeometry(new THREE.CylinderGeometry(0.5, 0.5, 1, 10)),
  taper: bareGeometry(new THREE.CylinderGeometry(0.32, 0.5, 1, 8)),
  cone: bareGeometry(new THREE.ConeGeometry(1, 1, 9)),
  box: bareGeometry(new THREE.BoxGeometry(1, 1, 1)),
  leaf: bareGeometry(new THREE.ConeGeometry(0.5, 1, 4))
}, SceneryBatch = class {
  parts = /* @__PURE__ */ new Map();
  shadows = [];
  inked = [];
  m = new THREE.Matrix4();
  q = new THREE.Quaternion();
  e = new THREE.Euler();
  p = new THREE.Vector3();
  s = new THREE.Vector3();
  add(e4, t, n, r2, i, a, o2, s, c = 0, l = 0, u = 0, d = true) {
    this.e.set(c, l, u), this.q.setFromEuler(this.e), this.m.compose(this.p.set(n, r2, i), this.q, this.s.set(a, o2, s));
    let f = e4.clone().applyMatrix4(this.m), p = this.parts.get(t);
    if (p || this.parts.set(t, p = []), p.push(f), d) {
      let t2 = 0.07;
      this.m.compose(this.p.set(n, r2, i), this.q, this.s.set(a + t2, o2 + t2, s + t2)), this.inked.push(e4.clone().applyMatrix4(this.m));
    }
  }
  shadow(e4, t, n, r2 = n) {
    this.shadows.push(e4 + n * 0.22, t + r2 * 0.18, n, r2);
  }
  build(e4, t, n, r2) {
    let i = this.shadows.length / 4;
    if (i) {
      let t2 = new Float32Array(i * 12), n2 = new Float32Array(i * 8), a = i * 4 > 65535 ? new Uint32Array(i * 6) : new Uint16Array(i * 6);
      for (let e5 = 0; e5 < i; e5++) {
        let r3 = e5 * 4, i2 = this.shadows[r3], o3 = this.shadows[r3 + 1], s2 = this.shadows[r3 + 2], c = this.shadows[r3 + 3], l = 0.025 + e5 % 7 * 2e-3, u = e5 * 12;
        t2[u] = i2 - s2, t2[u + 1] = l, t2[u + 2] = o3 - c, t2[u + 3] = i2 + s2, t2[u + 4] = l, t2[u + 5] = o3 - c, t2[u + 6] = i2 - s2, t2[u + 7] = l, t2[u + 8] = o3 + c, t2[u + 9] = i2 + s2, t2[u + 10] = l, t2[u + 11] = o3 + c;
        let d = e5 * 8;
        n2[d] = 0, n2[d + 1] = 0, n2[d + 2] = 1, n2[d + 3] = 0, n2[d + 4] = 0, n2[d + 5] = 1, n2[d + 6] = 1, n2[d + 7] = 1;
        let f = e5 * 4, p = e5 * 6;
        a[p] = f, a[p + 1] = f + 2, a[p + 2] = f + 1, a[p + 3] = f + 1, a[p + 4] = f + 2, a[p + 5] = f + 3;
      }
      let o2 = new THREE.BufferGeometry();
      o2.setAttribute(`position`, new THREE.BufferAttribute(t2, 3)), o2.setAttribute(`uv`, new THREE.BufferAttribute(n2, 2)), o2.setIndex(new THREE.BufferAttribute(a, 1)), o2.computeBoundingSphere();
      let s = new THREE.Mesh(o2, r2);
      s.renderOrder = 1, s.matrixAutoUpdate = false, e4.add(s);
    }
    for (let [n2, r3] of this.parts) {
      let i2 = mergeGeometries(r3, false);
      if (!i2) continue;
      i2.computeBoundingSphere();
      let a = new THREE.Mesh(i2, t(n2));
      a.matrixAutoUpdate = false, e4.add(a);
      for (let e5 of r3) e5.dispose();
    }
    if (this.inked.length) {
      let t2 = mergeGeometries(this.inked, false);
      if (t2) {
        t2.computeBoundingSphere();
        let r3 = new THREE.Mesh(t2, n);
        r3.matrixAutoUpdate = false, e4.add(r3);
      }
      for (let e5 of this.inked) e5.dispose();
    }
  }
}, Scenery = class {
  group = new THREE.Group();
  mats = /* @__PURE__ */ new Map();
  ink = new THREE.MeshBasicMaterial({
    color: `#1d1540`,
    side: 1
  });
  cloudMat = toon(`#ffffff`, `#ffffff`, 0.35);
  lavaMat = new THREE.MeshBasicMaterial({
    color: `#ff7a2a`
  });
  clouds = new THREE.Group();
  shadowMat = new THREE.MeshBasicMaterial({
    map: softDot(),
    color: `#1d1540`,
    transparent: true,
    opacity: 0.3,
    depthWrite: false
  });
  water = new Pond();
  center = new THREE.Vector2();
  constructor() {
    this.group.matrixAutoUpdate = false, this.cloudMat.fog = false, this.buildClouds();
  }
  mat(e4) {
    if (e4 === `lava`) return this.lavaMat;
    let t = this.mats.get(e4);
    return t || this.mats.set(e4, t = toon(e4)), t;
  }
  build(e4) {
    for (let e5 of [...this.group.children])
      this.group.remove(e5), e5 !== this.clouds && e5 !== this.water.mesh && e5.traverse((e6) => {
        e6 instanceof THREE.Mesh && e6.geometry && e6.geometry.dispose();
      });
    this.group.add(this.clouds);
    let t = THEME_PROPS[e4.theme], n = xorshift(e4.index * 7919 + 17), r2 = new SceneryBatch(), i = e4.shape === `ring` ? {
      ...e4,
      shape: `round`
    } : e4, a = (e5, t2, n2) => !insideShape(i, e5, t2, -n2), o2 = (e5) => {
      let t2 = 0;
      for (let [, n2] of e5) t2 += n2;
      let r3 = n() * t2;
      for (let [t3, n2] of e5)
        if ((r3 -= n2) <= 0) return t3;
      return e5[0][0];
    }, s = e4.w / 2, c = e4.h / 2, l = [], u = (e5, t2, n2) => l.every(([r3, i2, a2]) => (r3 - e5) ** 2 + (i2 - t2) ** 2 > (a2 + n2) ** 2);
    for (let i2 = 0; i2 < 520 && l.length < 150; i2++) {
      let i3 = n() * Math.PI * 2, d2 = 1.05 + n() * 0.34, f = Math.cos(i3) * (s + 2) * d2 + (n() - 0.5) * 6, p = Math.sin(i3) * (c + 2) * d2 + (n() - 0.5) * 6, m = o2(t.near);
      p > c * 0.2 && TALL_PROPS.has(m) && (m = e4.theme === `volcano` || e4.theme === `frost` ? `rock` : `bush`);
      let h = propRadius(m);
      a(f, p, 1.6 + h) && u(f, p, h) && (l.push([f, p, h]), this.put(r2, m, f, p, n, t));
    }
    for (let e5 = 0; e5 < 500 && l.length < 260; e5++) {
      let e6 = n() * Math.PI * 2, i2 = 1.35 + n() * 0.9, d2 = Math.cos(e6) * (s + 6) * i2, f = Math.sin(e6) * (c + 6) * i2, p = o2(t.far), m = propRadius(p) * 1.2;
      a(d2, f, (f > c * 0.2 && TALL_PROPS.has(p) ? 16 : 5) + m) && u(d2, f, m) && (l.push([d2, f, m]), this.put(r2, p, d2, f, n, t, 1.25 + n() * 0.5));
    }
    let d = Math.max(s, c) + 70;
    for (let e5 = 0; e5 < 18; e5++) {
      let i2 = e5 / 18 * Math.PI * 2 + n() * 0.2, a2 = d + n() * 30, o3 = 22 + n() * 18;
      r2.add(
        PRIMS.ball,
        e5 % 2 ? t.hill : t.hill2,
        Math.cos(i2) * a2,
        -o3 * 0.55,
        Math.sin(i2) * a2,
        o3 * 1.6,
        o3,
        o3 * 1.3,
        0,
        n() * 3,
        0,
        false
      );
    }
    e4.theme === `volcano` && (r2.add(PRIMS.cone, `#4a3836`, -30, 20, -d - 20, 40, 48, 40, 0, 0, 0, false), r2.add(PRIMS.cyl, `lava`, -30, 43.5, -d - 20, 12, 1.5, 12, 0, 0, 0, false)), e4.theme === `farm` && this.barn(r2, -(s + 12), -(c * 0.3)), this.yardProps(e4, r2, n, t), r2.build(this.group, (e5) => this.mat(e5), this.ink, this.shadowMat), this.water.place(e4) && this.group.add(this.water.mesh), this.center.set(0, 0);
  }
  update(e4) {
    this.clouds.rotation.y = e4 * 4e-3, this.water.update(e4);
  }
  yardProps(e4, t, n, r2) {
    let i = (t2, n2) => insideShape(e4, t2, n2, 2.2), a = (e5, a2, o3, s = 1, c) => {
      i(a2, o3) && this.put(t, e5, a2, o3, n, r2, s, c);
    };
    if (e4.theme === `park`)
      for (let t2 of [-1, 1]) a(`bench`, t2 * Math.min(8, e4.w * 0.22), t2 * 2.4, 1, t2 > 0 ? Math.PI : 0);
    if (e4.theme === `golf` && a(`flag`, 0, -e4.h * 0.12), e4.theme === `farm`)
      for (let [e5, t2] of [
        [-6, 4],
        [-7.4, 4.6],
        [7, -4]
      ])
        a(`hay`, e5, t2, 0.8);
    if (e4.theme === `frost`)
      for (let [e5, t2] of [
        [5, 3],
        [-6, -2]
      ])
        a(`snowman`, e5, t2);
    if (e4.theme === `oasis`)
      for (let t2 of [-1, 1]) a(`palm`, t2 * Math.min(7, e4.w * 0.18), 2, 0.9);
    if (e4.theme === `volcano`)
      for (let [e5, t2] of [
        [6, -3],
        [-5, 4]
      ])
        a(`lavarock`, e5, t2, 0.85);
    let o2 = e4.theme === `frost` ? `#c5d4e0` : e4.theme === `volcano` ? `#4a403c` : `#a3abb9`;
    for (let n2 of e4.rocks) {
      let e5 = n2.r;
      t.shadow(n2.x, n2.z, e5 * 1.15), t.add(PRIMS.rock, o2, n2.x, e5 * 0.36, n2.z, e5, e5 * 0.62, e5 * 0.92, 0.3, n2.x * 3.1, 0.2), t.add(
        PRIMS.rock,
        shadeHex(o2, 1.12),
        n2.x + e5 * 0.55,
        e5 * 0.22,
        n2.z + e5 * 0.35,
        e5 * 0.45,
        e5 * 0.36,
        e5 * 0.4,
        0.5,
        n2.z,
        0,
        true
      );
    }
  }
  put(e4, t, n, r2, i, a, o2 = 1, s) {
    let c = o2 * (0.8 + i() * 0.45), l = s ?? i() * Math.PI * 2;
    if (t !== `dune` && t !== `flowers`) {
      let i2 = PROP_SHADOW[t] * c;
      e4.shadow(n, r2, i2, i2 * 0.85);
    }
    let u = a.leaf[Math.floor(i() * a.leaf.length)];
    switch (t) {
      case `tree`:
        e4.add(PRIMS.taper, `#8a5a34`, n, 1.1 * c, r2, 0.55 * c, 2.2 * c, 0.55 * c), e4.add(PRIMS.ball, u, n, 3 * c, r2, 1.7 * c, 1.5 * c, 1.7 * c, 0, l), e4.add(PRIMS.ball, u, n + 0.9 * c, 2.5 * c, r2 + 0.4 * c, 1.1 * c, +c, 1.1 * c, 0, l), e4.add(PRIMS.ball, shadeHex(u, 1.12), n - 0.5 * c, 3.9 * c, r2 - 0.2 * c, +c, 0.9 * c, +c, 0, l);
        break;
      case `pine`:
        e4.add(PRIMS.cyl, `#7a4a2a`, n, 0.6 * c, r2, 0.4 * c, 1.2 * c, 0.4 * c);
        for (let t2 = 0; t2 < 3; t2++)
          e4.add(
            PRIMS.cone,
            shadeHex(u, 0.85 + t2 * 0.08),
            n,
            (1.6 + t2 * 1.05) * c,
            r2,
            (1.6 - t2 * 0.4) * c,
            1.6 * c,
            (1.6 - t2 * 0.4) * c,
            0,
            l + t2
          );
        break;
      case `snowpine`:
        e4.add(PRIMS.cyl, `#7a4a2a`, n, 0.5 * c, r2, 0.4 * c, +c, 0.4 * c);
        for (let t2 = 0; t2 < 3; t2++) {
          let i2 = (1.7 - t2 * 0.45) * c, a2 = (1.5 + t2 * 1.05) * c;
          e4.add(PRIMS.cone, u, n, a2, r2, i2, 1.6 * c, i2, 0, l + t2), e4.add(PRIMS.cone, `#ffffff`, n, a2 + 0.42 * c, r2, i2 * 0.62, 0.8 * c, i2 * 0.62, 0, l + t2, 0, false);
        }
        break;
      case `palm`: {
        let t2 = (i() - 0.5) * 0.5;
        for (let i2 = 0; i2 < 5; i2++)
          e4.add(
            PRIMS.taper,
            i2 % 2 ? `#b07a44` : `#9a6638`,
            n + t2 * i2 * 0.5 * c,
            (0.5 + i2 * 0.85) * c,
            r2,
            0.42 * c,
            0.9 * c,
            0.42 * c,
            0,
            0,
            -t2 * 0.4
          );
        let a2 = n + t2 * 2.5 * c, o3 = 4.4 * c;
        for (let t3 = 0; t3 < 6; t3++) {
          let n2 = l + t3 / 6 * Math.PI * 2;
          e4.add(
            PRIMS.leaf,
            t3 % 2 ? u : shadeHex(u, 0.85),
            a2 + Math.cos(n2) * 1.2 * c,
            o3 - 0.2 * c,
            r2 + Math.sin(n2) * 1.2 * c,
            0.9 * c,
            2.6 * c,
            0.25 * c,
            0,
            -n2,
            Math.PI / 2 + 0.35
          );
        }
        e4.add(PRIMS.ball, `#7a4a2a`, a2, o3 + 0.05 * c, r2, 0.35 * c, 0.3 * c, 0.35 * c, 0, 0, 0, false);
        break;
      }
      case `cactus`: {
        let t2 = `#3aae5a`;
        e4.add(PRIMS.cyl, t2, n, 1.1 * c, r2, 0.7 * c, 2.2 * c, 0.7 * c), e4.add(PRIMS.ball, t2, n, 2.2 * c, r2, 0.35 * c, 0.35 * c, 0.35 * c, 0, 0, 0, false), e4.add(PRIMS.cyl, t2, n + 0.55 * c, 1.5 * c, r2, 0.42 * c, 0.9 * c, 0.42 * c), e4.add(PRIMS.cyl, t2, n + 0.3 * c, 1.15 * c, r2, 0.6 * c, 0.3 * c, 0.3 * c, 0, 0, Math.PI / 2, false), e4.add(PRIMS.ball, `#ff5a8a`, n, 2.5 * c, r2, 0.18 * c, 0.14 * c, 0.18 * c, 0, 0, 0, false);
        break;
      }
      case `deadtree`:
        e4.add(PRIMS.taper, `#3a2e2a`, n, 1.3 * c, r2, 0.45 * c, 2.6 * c, 0.45 * c), e4.add(PRIMS.taper, `#3a2e2a`, n + 0.5 * c, 2.4 * c, r2, 0.22 * c, 1.3 * c, 0.22 * c, 0, l, -0.8), e4.add(PRIMS.taper, `#3a2e2a`, n - 0.4 * c, 2.7 * c, r2, 0.2 * c, 1.1 * c, 0.2 * c, 0, l, 0.7);
        break;
      case `bush`:
        if (e4.add(PRIMS.ball, u, n, 0.45 * c, r2, 0.95 * c, 0.75 * c, 0.95 * c, 0, l), e4.add(PRIMS.ball, shadeHex(u, 1.1), n + 0.6 * c, 0.35 * c, r2 + 0.2 * c, 0.6 * c, 0.55 * c, 0.6 * c, 0, l), i() < 0.5) {
          let t2 = a.flower[Math.floor(i() * a.flower.length)];
          for (let a2 = 0; a2 < 4; a2++)
            e4.add(
              PRIMS.lowBall,
              t2,
              n + (i() - 0.5) * 1.2 * c,
              (0.75 + i() * 0.3) * c,
              r2 + (i() - 0.5) * c,
              0.12,
              0.12,
              0.12,
              0,
              0,
              0,
              false
            );
        }
        break;
      case `flowers`: {
        let t2 = a.flower[Math.floor(i() * a.flower.length)];
        for (let a2 = 0; a2 < 7; a2++) {
          let a3 = n + (i() - 0.5) * 2, o3 = r2 + (i() - 0.5) * 2;
          e4.add(PRIMS.cyl, `#3a9e3a`, a3, 0.2, o3, 0.05, 0.4, 0.05, 0, 0, 0, false), e4.add(PRIMS.lowBall, t2, a3, 0.45, o3, 0.17, 0.12, 0.17, 0, 0, 0, false), e4.add(PRIMS.lowBall, `#ffe14a`, a3, 0.5, o3, 0.07, 0.06, 0.07, 0, 0, 0, false);
        }
        break;
      }
      case `rock`: {
        let t2 = a.hill2 === `#d6e8f4` ? `#b8c8d6` : `#9aa3b2`;
        e4.add(PRIMS.rock, t2, n, 0.3 * c, r2, 0.9 * c, 0.6 * c, 0.8 * c, i(), l, i()), i() < 0.6 && e4.add(
          PRIMS.rock,
          shadeHex(t2, 1.1),
          n + 0.8 * c,
          0.2 * c,
          r2 + 0.3 * c,
          0.45 * c,
          0.35 * c,
          0.4 * c,
          i(),
          l,
          0
        );
        break;
      }
      case `lavarock`:
        e4.add(PRIMS.rock, `#3e3532`, n, 0.5 * c, r2, 1.3 * c, 0.9 * c, 1.1 * c, i(), l, i()), e4.add(PRIMS.cyl, `lava`, n + 1.3 * c, 0.03, r2 + 0.4 * c, 1.4 * c, 0.06, 0.9 * c, 0, l, 0, false);
        break;
      case `hay`:
        e4.add(PRIMS.cyl, `#f0c25a`, n, 0.7 * c, r2, 1.4 * c, 1.1 * c, 1.4 * c, 0, l, Math.PI / 2), e4.add(PRIMS.cyl, `#d9a23a`, n, 0.7 * c, r2, 1.42 * c, 0.25 * c, 1.42 * c, 0, l, Math.PI / 2, false);
        break;
      case `snowman`:
        e4.add(PRIMS.ball, `#ffffff`, n, 0.6, r2, 0.7, 0.65, 0.7), e4.add(PRIMS.ball, `#ffffff`, n, 1.4, r2, 0.5, 0.48, 0.5), e4.add(PRIMS.ball, `#ffffff`, n, 2, r2, 0.36, 0.36, 0.36), e4.add(
          PRIMS.cone,
          `#ff8a1f`,
          n + Math.cos(l) * 0.4,
          2,
          r2 + Math.sin(l) * 0.4,
          0.08,
          0.4,
          0.08,
          0,
          -l,
          Math.PI / 2,
          false
        ), e4.add(PRIMS.cyl, `#ff3f5a`, n, 1.75, r2, 0.75, 0.14, 0.75, 0, 0, 0, false);
        break;
      case `lamp`:
        e4.add(PRIMS.cyl, `#2c2f45`, n, 1.4, r2, 0.14, 2.8, 0.14), e4.add(PRIMS.ball, `#fff3b0`, n, 3, r2, 0.34, 0.4, 0.34), e4.add(PRIMS.cyl, `#2c2f45`, n, 0.1, r2, 0.5, 0.2, 0.5, 0, 0, 0, false);
        break;
      case `bench`: {
        let t2 = Math.cos(l), i2 = Math.sin(l), a2 = (e5, a3) => [n + e5 * t2 + a3 * i2, r2 - e5 * i2 + a3 * t2];
        for (let t3 = 0; t3 < 3; t3++) {
          let [n2, r3] = a2(0, -0.15 + t3 * 0.16);
          e4.add(PRIMS.box, t3 % 2 ? `#d98a4a` : `#c4743a`, n2, 0.5, r3, 1.7, 0.08, 0.14, 0, l);
        }
        for (let t3 = 0; t3 < 2; t3++) {
          let [n2, r3] = a2(0, -0.34);
          e4.add(PRIMS.box, `#c4743a`, n2, 0.82 + t3 * 0.2, r3, 1.7, 0.1, 0.07, -0.15, l);
        }
        for (let t3 of [-1, 1]) {
          let [n2, r3] = a2(t3 * 0.7, 0);
          e4.add(PRIMS.box, `#2c2f45`, n2, 0.25, r3, 0.08, 0.5, 0.5, 0, l);
          let [i3, o3] = a2(t3 * 0.7, -0.34);
          e4.add(PRIMS.box, `#2c2f45`, i3, 0.65, o3, 0.08, 0.8, 0.07, 0, l);
        }
        break;
      }
      case `flag`: {
        e4.add(PRIMS.cyl, `#ffffff`, n, 1.6, r2, 0.09, 3.2, 0.09), e4.add(PRIMS.ball, `#ffd93a`, n, 3.25, r2, 0.12, 0.12, 0.12, 0, 0, 0, false);
        let t2 = ap;
        e4.add(t2, `#ff3f6a`, n + 0.02, 2.75, r2, 1, 1, 1, 0, 0.3), e4.add(PRIMS.cyl, `#1d1540`, n, 0.03, r2, 0.55, 0.05, 0.55, 0, 0, 0, false), e4.add(PRIMS.cyl, `#ffffff`, n, 0.04, r2, 0.75, 0.04, 0.75, 0, 0, 0, false);
        break;
      }
      case `dune`:
        e4.add(PRIMS.ball, `#f6dc96`, n, -1.4 * c, r2, 6 * c, 3 * c, 4 * c, 0, l, 0, false);
    }
  }
  barn(e4, t, n) {
    e4.add(PRIMS.box, `#d9483a`, t, 2.2, n, 7, 4.4, 9), e4.add(PRIMS.box, `#ffffff`, t + 3.52, 1.6, n, 0.1, 3.2, 3.2, 0, 0, 0, false), e4.add(PRIMS.box, `#b3342a`, t + 3.56, 1.6, n, 0.1, 2.6, 2.6, 0, 0, 0, false);
    let r2 = bareGeometry(new THREE.CylinderGeometry(1, 1, 1, 3));
    e4.add(r2, `#5a3a3a`, t, 5.4, n, 4.6, 9.6, 2.6, Math.PI / 2, 0, 0), r2.dispose(), e4.add(PRIMS.cyl, `#e6e0d6`, t - 1, 3.5, n - 6.5, 2.6, 7, 2.6), e4.add(PRIMS.ball, `#5a8acf`, t - 1, 7, n - 6.5, 1.32, 1.1, 1.32);
  }
  buildClouds() {
    let e4 = xorshift(99), t = [], n = new THREE.Matrix4();
    for (let r3 = 0; r3 < 14; r3++) {
      let i = r3 / 14 * Math.PI * 2 + e4() * 0.3, a = 110 + e4() * 60, o2 = Math.cos(i) * a, s = Math.sin(i) * a, c = 38 + e4() * 26, l = 4 + e4() * 4, u = 4 + Math.floor(e4() * 3);
      for (let r4 = 0; r4 < u; r4++) {
        let a2 = (r4 - (u - 1) / 2) * l * 0.9, d = l * (0.7 + e4() * 0.6) * (r4 === 0 || r4 === u - 1 ? 0.7 : 1);
        n.makeScale(d, d * 0.8, d).setPosition(
          o2 + a2 * Math.cos(i + Math.PI / 2),
          c + (e4() - 0.3) * l * 0.4,
          s + a2 * Math.sin(i + Math.PI / 2)
        ), t.push(PRIMS.ball.clone().applyMatrix4(n));
      }
    }
    let r2 = mergeGeometries(t, false);
    for (let e5 of t) e5.dispose();
    if (r2) {
      r2.computeBoundingSphere();
      let e5 = new THREE.Mesh(r2, this.cloudMat);
      e5.matrixAutoUpdate = false, this.clouds.add(e5);
    }
  }
}, PROP_SHADOW = {
  bench: 1.1,
  flag: 0.6,
  tree: 2.3,
  pine: 1.9,
  snowpine: 2,
  palm: 1.8,
  cactus: 1,
  deadtree: 1.2,
  bush: 1.25,
  flowers: 0,
  rock: 1.1,
  lavarock: 1.5,
  hay: 1.3,
  snowman: 0.9,
  lamp: 0.6,
  dune: 0
}, ap = bareGeometry(
  (() => {
    let e4 = new THREE.Shape();
    return e4.moveTo(0, 0.4), e4.lineTo(1.1, 0.1), e4.lineTo(0, -0.25), e4.closePath(), new THREE.ExtrudeGeometry(e4, {
      depth: 0.05,
      bevelEnabled: false
    });
  })()
), TALL_PROPS = /* @__PURE__ */ new Set([`tree`, `pine`, `snowpine`, `palm`, `deadtree`, `lamp`, `cactus`]);
function propRadius(e4) {
  switch (e4) {
    case `tree`:
    case `palm`:
      return 2;
    case `pine`:
    case `snowpine`:
      return 1.7;
    case `dune`:
      return 6;
    case `hay`:
    case `lavarock`:
      return 1.6;
    case `flowers`:
    case `bush`:
      return 1.2;
    default:
      return 1;
  }
}
var cp = new THREE.Color();
function shadeHex(e4, t) {
  return cp.set(e4).multiplyScalar(t), `#${cp.getHexString()}`;
}
var MOVE_KEYS = {
  KeyW: [0, 1],
  ArrowUp: [0, 1],
  KeyS: [0, -1],
  ArrowDown: [0, -1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0]
}, ACTION_KEYS = {
  Digit1: `upgradePower`,
  KeyQ: `upgradePower`,
  Digit2: `upgradeWidth`,
  KeyE: `upgradeWidth`,
  Digit3: `upgradePack`,
  KeyB: `upgradePack`,
  Digit4: `upgradeStrength`,
  KeyR: `upgradeStrength`,
  Digit5: `upgradeSpeed`,
  KeyF: `upgradeSpeed`,
  KeyM: `mute`,
  KeyP: `pause`,
  Escape: `pause`,
  Enter: `confirm`,
  Space: `confirm`
}, PlayerInput = class {
  moveX = 0;
  moveY = 0;
  enabled = false;
  onAction = () => {
  };
  keys = /* @__PURE__ */ new Set();
  pointerId = null;
  originX = 0;
  originY = 0;
  stickX = 0;
  stickY = 0;
  radius = 58;
  base;
  knob;
  stickDirty = false;
  lastBaseTx = ``;
  lastKnobTx = ``;
  constructor(e4, t) {
    this.base = document.createElement(`div`), this.base.className = `stick-base`, this.knob = document.createElement(`div`), this.knob.className = `stick-knob`, this.base.appendChild(this.knob), t.appendChild(this.base), window.addEventListener(`keydown`, (e5) => {
      if (e5.code in MOVE_KEYS) {
        this.keys.add(e5.code), e5.preventDefault();
        return;
      }
      let t2 = ACTION_KEYS[e5.code];
      t2 && !e5.repeat && ((e5.code === `Space` || e5.code === `Enter`) && e5.preventDefault(), this.onAction(t2));
    }), window.addEventListener(`keyup`, (e5) => {
      this.keys.delete(e5.code);
    }), window.addEventListener(`blur`, () => this.release()), document.addEventListener(`visibilitychange`, () => {
      document.hidden && this.release();
    }), e4.addEventListener(`pointerdown`, (t2) => {
      !this.enabled || this.pointerId !== null || t2.pointerType === `mouse` && t2.button !== 0 || t2.target !== e4 || t2.target instanceof Element && t2.target.closest(`button, a, input, .overlay`) || (this.pointerId = t2.pointerId, e4.setPointerCapture(t2.pointerId), this.originX = t2.clientX, this.originY = t2.clientY, this.stickX = 0, this.stickY = 0, this.base.classList.add(`on`), this.stickDirty = true, this.drawStick(), t2.preventDefault());
    }), e4.addEventListener(
      `pointermove`,
      (e5) => {
        if (e5.pointerId !== this.pointerId) return;
        let t2 = e5.clientX - this.originX, n2 = e5.clientY - this.originY, r2 = Math.hypot(t2, n2);
        if (r2 > this.radius) {
          let e6 = r2 - this.radius;
          this.originX += t2 / r2 * e6, this.originY += n2 / r2 * e6, t2 = t2 / r2 * this.radius, n2 = n2 / r2 * this.radius;
        }
        this.stickX = t2 / this.radius, this.stickY = -n2 / this.radius, this.stickDirty = true;
      },
      {
        passive: true
      }
    );
    let n = (e5) => {
      e5.pointerId === this.pointerId && this.endStick();
    };
    e4.addEventListener(`pointerup`, n, {
      passive: true
    }), e4.addEventListener(`pointercancel`, n, {
      passive: true
    }), e4.addEventListener(`contextmenu`, (e5) => e5.preventDefault());
  }
  endStick() {
    this.pointerId = null, this.stickX = 0, this.stickY = 0, this.stickDirty = false, this.base.classList.remove(`on`);
  }
  drawStick() {
    this.stickDirty = false;
    let e4 = `translate3d(${Math.round(this.originX)}px, ${Math.round(this.originY)}px, 0)`;
    e4 !== this.lastBaseTx && (this.lastBaseTx = e4, this.base.style.transform = e4);
    let t = `translate3d(${Math.round(this.stickX * this.radius)}px, ${Math.round(-this.stickY * this.radius)}px, 0)`;
    t !== this.lastKnobTx && (this.lastKnobTx = t, this.knob.style.transform = t);
  }
  release() {
    this.keys.clear(), this.endStick();
  }
  update() {
    this.stickDirty && this.drawStick();
    let e4 = 0, t = 0;
    if (this.keys.size > 0)
      for (let n of this.keys) {
        let r2 = MOVE_KEYS[n];
        e4 += r2[0], t += r2[1];
      }
    if (e4 !== 0 || t !== 0) {
      let n = Math.hypot(e4, t);
      e4 /= n, t /= n;
    } else if (this.pointerId !== null) {
      let n = Math.hypot(this.stickX, this.stickY), r2 = 0.14;
      if (n > r2) {
        let i = Math.min(1, (n - r2) / 0.71);
        e4 = this.stickX / n * i, t = this.stickY / n * i;
      }
    }
    this.enabled || (e4 = 0, t = 0), this.moveX = e4, this.moveY = t;
  }
}, SAVE_KEY = `rainbow-mower.save.v2`;
function motionOk() {
  try {
    return !window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches;
  } catch {
    return true;
  }
}
function newSave() {
  return {
    version: 2,
    coins: 0,
    powerLevel: 0,
    widthLevel: 0,
    packLevel: 0,
    strengthLevel: 0,
    speedLevel: 0,
    totalCoins: 0,
    totalCut: 0,
    bestMultiplier: 1,
    playSeconds: 0,
    discovered: Array(TYPE_COUNT).fill(false),
    level: 0,
    stars: [],
    shake: motionOk(),
    x: 0,
    z: 0,
    muted: false,
    musicOn: true
  };
}
function clampNum(e4, t, n = 0, r2 = 2 ** 53 - 1) {
  return typeof e4 == `number` && Number.isFinite(e4) ? Math.min(r2, Math.max(n, e4)) : t;
}
function parseSave(e4) {
  let t = newSave();
  if (!e4 || typeof e4 != `object`) return t;
  let n = e4;
  if (t.coins = Math.floor(clampNum(n.coins, 0)), t.powerLevel = Math.floor(clampNum(n.powerLevel, 0, 0, 500)), t.widthLevel = Math.floor(clampNum(n.widthLevel, 0, 0, 500)), t.packLevel = Math.floor(clampNum(n.packLevel, 0, 0, 500)), t.strengthLevel = Math.floor(clampNum(n.strengthLevel, 0, 0, 10)), t.speedLevel = Math.floor(clampNum(n.speedLevel, 0, 0, 4)), t.totalCoins = Math.floor(clampNum(n.totalCoins, t.coins)), t.totalCut = Math.floor(clampNum(n.totalCut, 0)), t.bestMultiplier = clampNum(n.bestMultiplier, 1, 1, 100), t.playSeconds = clampNum(n.playSeconds, 0), Array.isArray(n.discovered))
    for (let e5 = 0; e5 < TYPE_COUNT; e5++) t.discovered[e5] = n.discovered[e5] === true;
  if (t.x = clampNum(n.x, 0, -4e5, 4e5), t.z = clampNum(n.z, 0, -4e5, 4e5), t.level = Math.floor(clampNum(n.level, 0, 0, 2e3)), Array.isArray(n.stars)) {
    for (let e5 of n.stars) t.stars.push(Math.floor(clampNum(e5, 0, 0, 3)));
    t.stars.length > 2e3 && (t.stars.length = 2e3);
  }
  return t.shake = typeof n.shake == `boolean` ? n.shake : motionOk(), t.muted = n.muted === true, t.musicOn = n.musicOn !== false, t;
}
function safeStorage() {
  try {
    let e4 = `__rm_probe__`;
    return window.localStorage.setItem(e4, `1`), window.localStorage.removeItem(e4), window.localStorage;
  } catch {
    let e4 = /* @__PURE__ */ new Map();
    return {
      getItem: (t) => e4.get(t) ?? null,
      setItem: (t, n) => void e4.set(t, n),
      removeItem: (t) => void e4.delete(t)
    };
  }
}
var SaveFile = class {
  storage;
  data;
  dirty = false;
  lastWrite = 0;
  constructor(e4) {
    this.storage = e4;
    let t = this.read();
    this.data = t.data, t.migrated && (this.dirty = true, this.flush());
  }
  read() {
    try {
      let e4 = this.storage.getItem(SAVE_KEY);
      if (e4) return {
        data: parseSave(JSON.parse(e4)),
        migrated: false
      };
      let t = this.storage.getItem(OLD_SAVE_KEY);
      if (t) {
        let e5 = parseSave(JSON.parse(t));
        return e5.level = 0, e5.stars = [], {
          data: e5,
          migrated: true
        };
      }
    } catch {
    }
    return {
      data: newSave(),
      migrated: false
    };
  }
  markDirty() {
    this.dirty = true;
  }
  flush() {
    if (this.dirty) {
      this.dirty = false;
      try {
        this.storage.setItem(SAVE_KEY, JSON.stringify(this.data));
      } catch {
      }
    }
  }
  autosave(e4, t = 4) {
    this.dirty && e4 - this.lastWrite >= t && (this.lastWrite = e4, this.flush());
  }
  reset() {
    let e4 = {
      muted: this.data.muted,
      musicOn: this.data.musicOn,
      shake: this.data.shake
    };
    this.data = {
      ...newSave(),
      ...e4
    };
    try {
      this.storage.removeItem(OLD_SAVE_KEY), this.storage.removeItem(SAVE_KEY);
    } catch {
    }
    this.dirty = true, this.flush();
  }
}, bp = GRASS_TYPES.map((e4) => new THREE.Color(e4.mowed)), xp = GRASS_TYPES.map((e4) => new THREE.Color(e4.mowed).lerp(new THREE.Color(`#ffffff`), 0.25));
function fieldUniforms() {
  return {
    uTime: {
      value: 0
    },
    uWindDir: {
      value: new THREE.Vector2(0.86, 0.5).normalize()
    },
    uHero: {
      value: new THREE.Vector4(0, 0, 1, 1)
    },
    uSawSeg: {
      value: new THREE.Vector4(0, 0, 0, 0)
    },
    uShadowOffset: {
      value: new THREE.Vector2(0.28, 0.22)
    },
    uShock: {
      value: new THREE.Vector4(0, 0, 0, 0)
    },
    uLightDir: {
      value: new THREE.Vector3(-0.45, 0.8, -0.4).normalize()
    },
    uFogColor: {
      value: new THREE.Color(`#c9f1ff`)
    },
    uFog: {
      value: new THREE.Vector2(30, 110)
    },
    uBase: {
      value: GRASS_TYPES.map((e4) => new THREE.Color(e4.base))
    },
    uTip: {
      value: GRASS_TYPES.map((e4) => new THREE.Color(e4.tip))
    },
    uStubble: {
      value: bp.map((e4) => e4.clone())
    },
    uCutStripes: {
      value: 1
    },
    uStubbleHeight: {
      value: 0.42
    },
    uHunt: {
      value: 0
    }
  };
}
var FIELD_SHADE_GLSL = `
uniform float uTime;
uniform vec4 uHero;
uniform vec4 uSawSeg;
uniform vec2 uShadowOffset;

float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
  return length(pa - ba * h);
}

vec3 applyFieldShade(vec3 col, vec2 p) {
  vec2 ps = p - uShadowOffset;
  float hero = 1.0 - smoothstep(0.15, 1.15, length(ps - uHero.xy));
  float saw = 1.0 - smoothstep(0.2, 0.95, sdSegment(ps, uSawSeg.xy, uSawSeg.zw));
  float shadow = max(hero, saw * 0.85) * uHero.z;
  col *= 1.0 - vec3(0.372, 0.3348, 0.1736) * shadow;

  float cloud = sin(dot(p, vec2(0.043, 0.021)) + uTime * 0.21) * sin(dot(p, vec2(-0.019, 0.047)) - uTime * 0.17 + 1.3);
  col *= 1.0 - 0.16 * smoothstep(0.1, 0.65, cloud);
  return col;
}
`, GRASS_VERT = `
attribute vec3 aBlade; // x: 0 at the root .. 1 at the tip, y: per-blade random, z: per-blade shade
attribute vec4 aInfo;  // x: grass type, y: per-tuft random, z: baked shade, w: tint
attribute vec4 aDyn;   // x: alive, y: time of last cut/regrow, z: hp fraction, w: time of last hit

uniform vec3 uBase[TYPE_COUNT];
uniform vec3 uTip[TYPE_COUNT];
uniform vec3 uStubble[TYPE_COUNT];
uniform vec2 uWindDir;
uniform vec4 uShock;
uniform vec3 uLightDir;
uniform vec2 uFog;
uniform float uStubbleHeight;
uniform float uHunt;

varying vec3 vColor;
varying float vFog;

${FIELD_SHADE_GLSL}

float easeOutBack(float x) {
  float k = x - 1.0;
  return 1.0 + 2.70158 * k * k * k + 1.70158 * k * k;
}

vec3 hsv2rgb(vec3 c) {
  vec3 p = abs(fract(c.xxx + vec3(1.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0);
  return c.z * mix(vec3(1.0), clamp(p - 1.0, 0.0, 1.0), c.y);
}

void main() {
  int type = int(aInfo.x + 0.5);
  float rnd = aInfo.y;
  float t = aBlade.x;

  float alive = aDyn.x;
  float since = uTime - aDyn.y;
  float hpFrac = aDyn.z;

  // Height: damaged tufts get chewed down, cut tufts snap to stubble, regrowth springs back up.
  float grow = easeOutBack(clamp(since / 0.8, 0.0, 1.0));
  float tall = mix(uStubbleHeight, mix(0.52, 1.0, hpFrac), grow);
  float cutH = mix(0.4, uStubbleHeight, clamp(since / 0.09, 0.0, 1.0));
  float hScale = mix(cutH, tall, alive);

  vec3 p = position;
  p.y *= hScale;
  p.xz *= mix(0.5, 1.0, hScale);

  vec4 world = modelMatrix * (instanceMatrix * vec4(p, 1.0));
  vec2 root = (modelMatrix * instanceMatrix[3]).xz;
  float hunt = 0.0;
  if (uHunt > 0.001) {
    hunt = alive * uHunt * (0.45 + 0.55 * sin(uTime * 5.5 + root.x * 0.8 + root.y * 0.5));
    world.y += hunt * 0.45 * t;
  }
  float bendW = t * t * hScale;

  // Wind: two crossing gust waves plus a slow rolling swell, with a little per-blade flutter.
  float gust = sin(dot(root, vec2(0.19, 0.11)) + uTime * 1.3) * 0.6
             + sin(dot(root, vec2(-0.13, 0.31)) + uTime * 2.0 + 1.7) * 0.4;
  float swell = sin(dot(root, uWindDir) * 0.075 - uTime * 0.85);
  float wind = 0.2 + 0.2 * gust + 0.15 * swell;
  float flutter = sin(uTime * 5.3 + rnd * 40.0 + aBlade.y * 17.0);
  world.xz += uWindDir * wind * bendW;
  world.xz += vec2(flutter, -flutter) * 0.022 * bendW;
  world.y -= wind * wind * 0.3 * bendW;

  // The hero pushes tall grass aside.
  if (alive > 0.5 && uHero.w > 0.001) {
    vec2 dh = root - uHero.xy;
    float dh2 = dot(dh, dh);
    if (dh2 < 1.44) {
      float push = (1.0 - smoothstep(0.3, 1.2, sqrt(dh2))) * uHero.w;
      world.xz += normalize(dh + vec2(1e-4)) * push * 0.5 * bendW;
      world.y -= push * 0.28 * t * hScale;
    }
  }

  // Upgrade blast ring.
  if (uShock.w > 0.001) {
    vec2 ds = root - uShock.xy;
    float rd = (length(ds) - uShock.z) * 0.6666667;
    float ring = exp(-rd * rd) * uShock.w;
    world.xz += normalize(ds + vec2(1e-4)) * ring * 0.95 * bendW;
    world.y -= ring * 0.22 * t * hScale;
  }

  // Hit feedback: flash white and rattle.
  float hitAge = uTime - aDyn.w;
  float flash = 0.0;
  if (hitAge >= 0.0 && hitAge < 0.6) {
    flash = exp(-hitAge * 12.0);
    world.xz += vec2(sin(uTime * 83.0 + rnd * 50.0), cos(uTime * 71.0 + rnd * 33.0)) * flash * 0.12 * t;
  }

  vec3 base = uBase[type];
  vec3 tip = uTip[type];

  // Prism grass cycles through the rainbow.
  float isPrism = step(float(TYPE_COUNT) - 1.5, aInfo.x);
  vec3 rainbow = vec3(0.0);
  if (isPrism > 0.5) {
    rainbow = hsv2rgb(vec3(fract(root.x * 0.035 + root.y * 0.027 + uTime * 0.09 + rnd * 0.08), 0.7, 1.0));
    base = rainbow * 0.55;
    tip = mix(rainbow, vec3(1.0), 0.35);
  }

  vec3 col = mix(base, tip, smoothstep(0.05, 0.95, t));

  // Ember grass has glowing, flickering tips.
  float isEmber = step(float(TYPE_COUNT) - 2.5, aInfo.x) * (1.0 - isPrism);
  if (isEmber > 0.5) {
    col += vec3(1.0, 0.5, 0.06) * t * t * (0.22 + 0.16 * sin(uTime * 3.1 + rnd * 30.0));
  }

  // Glints on the two rarest types.
  if (isPrism > 0.5 || isEmber > 0.5) {
    float glint = step(0.94, fract(rnd * 13.7 + uTime * 0.5)) * max(isPrism, isEmber * 0.5);
    col += glint * t * 0.55;
  }

  vec3 stub = uStubble[type] * mix(0.8, 1.02, t);
  if (isPrism > 0.5) {
    stub = mix(rainbow, vec3(1.0), 0.6) * mix(0.8, 1.0, t);
  }
  col = mix(stub, col, alive);

  // Cheap shading: blade facing, per-blade and per-tuft variation, baked large-scale shade.
  vec3 n = normalize(mat3(modelMatrix) * (mat3(instanceMatrix) * normal));
  float facing = abs(dot(n, uLightDir));
  col *= mix(0.84, 1.1, facing) * aBlade.z * mix(0.9, 1.08, rnd) * aInfo.z;
  col *= mix(vec3(1.03, 0.98, 0.92), vec3(0.95, 1.0, 1.05), aInfo.w);

  // Sun sheen on gusts, frayed pale tips on damaged tufts.
  col += tip * max(gust, 0.0) * 0.11 * t * alive;
  col = mix(col, vec3(1.0), (1.0 - hpFrac) * 0.14 * t * alive);

  // Last tufts pulse gold so a 100% clear doesn't turn into a search.
  col += vec3(1.0, 0.94, 0.4) * hunt;

  // Freshly cut stubble and freshly hit tufts flash bright.
  float fresh = 0.0;
  if (alive < 0.5 && since >= 0.0 && since < 0.9) {
    fresh = exp(-since * 8.0);
  }
  col = mix(col, vec3(1.0), max(fresh * 0.5, flash * 0.72));

  col = applyFieldShade(col, world.xz);

  vColor = col;
  vFog = smoothstep(uFog.x, uFog.y, distance(cameraPosition, world.xyz));
  gl_Position = projectionMatrix * viewMatrix * world;
}
`, GRASS_FRAG = `
uniform vec3 uFogColor;
varying vec3 vColor;
varying float vFog;

void main() {
  gl_FragColor = vec4(mix(vColor, uFogColor, vFog), 1.0);
  #include <colorspace_fragment>
}
`, GROUND_VERT = `
varying vec2 vUv;
varying vec3 vWorld;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`, GROUND_FRAG = `
uniform sampler2D uMap;
uniform vec3 uFlatColor;
uniform float uCutStripes;
uniform float uUseMap;
uniform vec3 uFogColor;
uniform vec2 uFog;
varying vec2 vUv;
varying vec3 vWorld;

${FIELD_SHADE_GLSL}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  #ifdef USE_MAP
  vec4 g = texture2D(uMap, vUv);
  vec3 col = g.rgb;
  // Mowed ground (alpha 0) gets bold two-tone mowing stripes so cut areas read at a glance.
  float mowedMask = 1.0 - g.a;
  if (mowedMask > 0.001 && uCutStripes > 0.001) {
    float band = smoothstep(-0.12, 0.12, sin(vWorld.x * 1.25 + 0.6));
    col *= mix(1.0, mix(0.84, 1.1, band), mowedMask * uCutStripes);
  }
  #else
  vec3 col = uFlatColor;
  #endif
  // Soft mottling plus fat mowing stripes: a cared-for lawn, not pixel noise.
  col *= 0.95 + 0.07 * vnoise(vWorld.xz * 0.28) + 0.04 * vnoise(vWorld.xz * 1.4);
  col *= 1.0 + 0.045 * smoothstep(-0.15, 0.15, sin(vWorld.x * 0.9 + 0.6));
  col = applyFieldShade(col, vWorld.xz);
  float fog = smoothstep(uFog.x, uFog.y, distance(cameraPosition, vWorld));
  gl_FragColor = vec4(mix(col, uFogColor, fog), 1.0);
  #include <colorspace_fragment>
}
`;
function grassMaterial(e4) {
  return new THREE.ShaderMaterial({
    name: `GrassMaterial`,
    uniforms: e4,
    defines: {
      TYPE_COUNT
    },
    vertexShader: GRASS_VERT,
    fragmentShader: GRASS_FRAG,
    side: 2
  });
}
var kp = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
kp.needsUpdate = true;
function groundMaterial(e4, t, n = `#ffffff`) {
  return new THREE.ShaderMaterial({
    name: `GroundMaterial`,
    defines: t ? {
      USE_MAP: 1
    } : {},
    uniforms: {
      ...e4,
      uMap: {
        value: t ?? kp
      },
      uUseMap: {
        value: +!!t
      },
      uFlatColor: {
        value: new THREE.Color(n)
      }
    },
    vertexShader: GROUND_VERT,
    fragmentShader: GROUND_FRAG,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1
  });
}
function hash2(e4, t, n) {
  let r2 = Math.imul(e4, 668265261) ^ Math.imul(t, 374761393) ^ Math.imul(n, 2654435761);
  return r2 ^= r2 >>> 15, r2 = Math.imul(r2, 2246822507), r2 ^= r2 >>> 13, r2 = Math.imul(r2, 3266489909), r2 ^= r2 >>> 16, (r2 >>> 0) / 4294967296;
}
function valueNoise(e4, t, n) {
  let r2 = Math.floor(e4), i = Math.floor(t), a = e4 - r2, o2 = t - i, s = a * a * (3 - 2 * a), c = o2 * o2 * (3 - 2 * o2), l = hash2(r2, i, n), u = hash2(r2 + 1, i, n), d = hash2(r2, i + 1, n), f = hash2(r2 + 1, i + 1, n);
  return l + (u - l) * s + (d - l) * c + (l - u - d + f) * s * c;
}
function fbm2(e4, t, n) {
  return valueNoise(e4, t, n) * 0.66 + valueNoise(e4 * 2.17 + 17.3, t * 2.17 - 9.1, n + 101) * 0.34;
}
function mulberry(e4) {
  let t = e4 >>> 0;
  return () => {
    t = t + 1831565813 >>> 0;
    let e5 = t;
    return e5 = Math.imul(e5 ^ e5 >>> 15, e5 | 1), e5 ^= e5 + Math.imul(e5 ^ e5 >>> 7, e5 | 61), ((e5 ^ e5 >>> 14) >>> 0) / 4294967296;
  };
}
function tuftGeometry(e4, t, n = 11) {
  let r2 = mulberry(n), i = [], a = [], o2 = [], s = [];
  for (let n2 = 0; n2 < e4; n2++) {
    let c2 = (n2 + r2() * 0.7) / e4 * Math.PI * 2, l = 0.3 + r2() * 0.42, u = n2 === 0 ? 1.08 : 0.8 + r2() * 0.3, d = 0.32 + r2() * 0.12, f = 0.03 + r2() * 0.1, p = 0.88 + r2() * 0.22, m = r2(), h = Math.cos(c2), g = Math.sin(c2), _ = -g, v = h, y = i.length / 3;
    for (let e5 = 0; e5 <= t; e5++) {
      let n3 = e5 / t, r3 = f + l * u * n3 ** 1.7, s2 = u * (n3 - 0.1 * l * n3 * n3), c3 = 0.5 * d * (1 - n3 ** 1.6), y2 = h * r3, b2 = g * r3, x = l * u * 1.7 * Math.max(n3, 1e-3) ** 0.7, S = u * (1 - 0.2 * l * n3), C = Math.hypot(x, S), w2 = -h * S / C, T = x / C, E = -g * S / C;
      e5 < t ? (i.push(y2 - _ * c3, s2, b2 - v * c3), i.push(y2 + _ * c3, s2, b2 + v * c3), a.push(w2, T, E, w2, T, E), o2.push(n3, m, p, n3, m, p)) : (i.push(y2, s2, b2), a.push(w2, T, E), o2.push(1, m, p));
    }
    for (let e5 = 0; e5 < t - 1; e5++) {
      let t2 = y + e5 * 2;
      s.push(t2, t2 + 1, t2 + 2, t2 + 1, t2 + 3, t2 + 2);
    }
    let b = y + (t - 1) * 2;
    s.push(b, b + 1, y + t * 2);
  }
  let c = new THREE.BufferGeometry();
  return c.setAttribute(`position`, new THREE.Float32BufferAttribute(i, 3)), c.setAttribute(`normal`, new THREE.Float32BufferAttribute(a, 3)), c.setAttribute(`aBlade`, new THREE.Float32BufferAttribute(o2, 3)), c.setIndex(s), c;
}
function Ip(e4) {
  return e4 * e4 * (3 - 2 * e4);
}
function Lp(e4, t) {
  let n = GRASS_TYPES[e4];
  if (t <= n.rStart) return 1 / 0;
  let r2 = Math.min(1, (t - n.rStart) / (n.rFull - n.rStart)), i = Math.min(1, Math.max(0, (t - n.rFull) / n.rFull));
  return 0.88 + (n.threshold - 0.88) * Ip(r2) - 0.12 * i;
}
function endlessType(e4, t) {
  let n = Math.hypot(e4, t);
  if (n < FIELD.safeRadius) return 0;
  let r2 = (hash2(Math.floor(e4 * 2), Math.floor(t * 2), FIELD.seed + 7) - 0.5) * 0.045;
  for (let i = TYPE_COUNT - 1; i >= 1; i--) {
    let a = Lp(i, n);
    if (a === 1 / 0) continue;
    let o2 = GRASS_TYPES[i];
    if (fbm2(e4 / o2.patchSize + i * 31.7, t / o2.patchSize - i * 17.3, FIELD.seed + i * 7) + r2 > a) return i;
  }
  return 0;
}
var CHUNK_CELLS = FIELD.chunkCells, CELLS_PER_CHUNK = CHUNK_CELLS * CHUNK_CELLS, CELL = FIELD.cell, SEED = FIELD.seed, EVENT_CAP = 1024, NEVER = -1e3;
function hexRgb(e4) {
  let t = parseInt(e4.slice(1), 16);
  return [t >> 16 & 255, t >> 8 & 255, t & 255];
}
var SOIL_RGB = GRASS_TYPES.map((e4) => hexRgb(e4.soil)), MOWED_RGB = xp.map((e4) => hexRgb(`#` + e4.getHexString())), WATER_RGB = [126, 214, 232], CutEvents = class {
  cutCount = 0;
  cutX = new Float32Array(EVENT_CAP);
  cutZ = new Float32Array(EVENT_CAP);
  cutType = new Uint8Array(EVENT_CAP);
  hitCount = 0;
  hitX = new Float32Array(EVENT_CAP);
  hitZ = new Float32Array(EVENT_CAP);
  hitType = new Uint8Array(EVENT_CAP);
  cutsByType = new Uint32Array(TYPE_COUNT);
  totalCuts = 0;
  totalHits = 0;
  speedCap = 1 / 0;
  resistHits = 0;
  resistType = -1;
  resistFrac = 1;
  resistX = 0;
  resistZ = 0;
  reset() {
    this.cutCount = 0, this.hitCount = 0, this.cutsByType.fill(0), this.totalCuts = 0, this.totalHits = 0, this.speedCap = 1 / 0, this.resistHits = 0, this.resistType = -1, this.resistFrac = 1;
  }
}, GrassChunk = class {
  cx = 0;
  cz = 0;
  key = 0;
  type = new Uint8Array(CELLS_PER_CHUNK);
  hp = new Float32Array(CELLS_PER_CHUNK);
  lastHit = new Float32Array(CELLS_PER_CHUNK);
  regrowAt = new Float32Array(CELLS_PER_CHUNK);
  px = new Float32Array(CELLS_PER_CHUNK);
  pz = new Float32Array(CELLS_PER_CHUNK);
  cellToInst = new Int16Array(CELLS_PER_CHUNK);
  instCount = 0;
  standingCount = 0;
  cutCells = 0;
  damaged = false;
  nextScan = 0;
  dirtyMin = CELLS_PER_CHUNK;
  dirtyMax = -1;
  groundDirty = false;
  fullDyn = false;
  geometry;
  mesh;
  info;
  dyn;
  groundData = new Uint8Array(CELLS_PER_CHUNK * 4);
  groundTex;
  ground;
  constructor(e4, t, n, r2) {
    this.geometry = new THREE.BufferGeometry(), this.info = new THREE.InstancedBufferAttribute(new Float32Array(CELLS_PER_CHUNK * 4), 4), this.dyn = new THREE.InstancedBufferAttribute(new Float32Array(CELLS_PER_CHUNK * 4), 4), this.dyn.setUsage(THREE.DynamicDrawUsage), this.geometry.setAttribute(`aInfo`, this.info), this.geometry.setAttribute(`aDyn`, this.dyn), this.useTuft(e4), this.mesh = new THREE.InstancedMesh(this.geometry, t, CELLS_PER_CHUNK), this.mesh.matrixAutoUpdate = false, this.mesh.frustumCulled = true, this.mesh.boundingSphere = new THREE.Sphere(), this.mesh.renderOrder = 1, this.groundTex = new THREE.DataTexture(this.groundData, CHUNK_CELLS, CHUNK_CELLS, THREE.RGBAFormat), this.groundTex.colorSpace = THREE.SRGBColorSpace, this.groundTex.magFilter = THREE.LinearFilter, this.groundTex.minFilter = THREE.LinearFilter, this.ground = new THREE.Mesh(n, groundMaterial(r2, this.groundTex)), this.ground.matrixAutoUpdate = false, this.ground.frustumCulled = true, this.ground.renderOrder = 0;
  }
  useTuft(e4) {
    this.geometry.setIndex(e4.getIndex()), this.geometry.setAttribute(`position`, e4.getAttribute(`position`)), this.geometry.setAttribute(`normal`, e4.getAttribute(`normal`)), this.geometry.setAttribute(`aBlade`, e4.getAttribute(`aBlade`));
  }
  markDyn(e4) {
    e4 < this.dirtyMin && (this.dirtyMin = e4), e4 > this.dirtyMax && (this.dirtyMax = e4);
  }
  setGround(e4, t, n = false) {
    let r2 = e4 * 4;
    this.groundData[r2] = t[0], this.groundData[r2 + 1] = t[1], this.groundData[r2 + 2] = t[2], this.groundData[r2 + 3] = n ? 0 : 255, this.groundDirty = true;
  }
};
function chunkKey(e4, t) {
  return (e4 + 32768) * 65536 + (t + 32768);
}
var GrassField = class {
  group = new THREE.Group();
  mowable = 0;
  standing = 0;
  uniforms;
  grassMaterial;
  groundGeometry;
  tuft;
  chunks = /* @__PURE__ */ new Map();
  active = [];
  pool = [];
  saved = /* @__PURE__ */ new Map();
  farGround;
  wanted = [];
  rangeKey = ``;
  pendingLoads = 0;
  layout = null;
  hpScale = 1;
  allowRegrow = true;
  dirt = [215, 196, 154];
  sand = [240, 214, 140];
  path = [196, 164, 112];
  rock = [158, 164, 176];
  constructor(e4, t, n) {
    this.uniforms = e4, this.grassMaterial = grassMaterial(e4), this.tuft = tuftGeometry(t, n);
    let r2 = CHUNK_SIZE;
    this.groundGeometry = new THREE.BufferGeometry(), this.groundGeometry.setAttribute(`position`, new THREE.Float32BufferAttribute([0, 0, 0, r2, 0, 0, 0, 0, r2, r2, 0, r2], 3)), this.groundGeometry.setAttribute(`uv`, new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)), this.groundGeometry.setIndex([0, 2, 1, 1, 2, 3]), this.groundGeometry.computeBoundingSphere();
    let i = new THREE.PlaneGeometry(1400, 1400);
    i.rotateX(-Math.PI / 2), this.farGround = new THREE.Mesh(i, groundMaterial(e4, null, `#d7c49a`)), this.farGround.position.y = -0.08, this.farGround.matrixAutoUpdate = false, this.farGround.updateMatrix(), this.farGround.frustumCulled = false, this.farGround.renderOrder = 2, this.group.matrixAutoUpdate = false, this.group.add(this.farGround);
  }
  get activeChunks() {
    return this.active.length;
  }
  get pooledChunks() {
    return this.pool.length;
  }
  get tuftsPerChunk() {
    return CELLS_PER_CHUNK;
  }
  get mowedRatio() {
    return this.mowable <= 0 ? 0 : 1 - this.standing / this.mowable;
  }
  nearestStanding(e4, t) {
    let n = 1 / 0, r2 = 0, i = 0, a = false;
    for (let o2 of this.active)
      if (o2.standingCount !== 0)
        for (let s = 0; s < CELLS_PER_CHUNK; s++) {
          if (o2.hp[s] <= 0) continue;
          let c = o2.px[s] - e4, l = o2.pz[s] - t, u = c * c + l * l;
          u >= n || (n = u, r2 = o2.px[s], i = o2.pz[s], a = true);
        }
    return a ? {
      x: r2,
      z: i
    } : null;
  }
  touchesGrass(e4, t, n, r2, i) {
    let a = SAW.depth / 2, o2 = -r2, s = n, c = Math.abs(n) * a + Math.abs(o2) * i + CELL, l = Math.abs(r2) * a + Math.abs(s) * i + CELL, u = Math.floor((e4 - c) / CELL), d = Math.floor((e4 + c) / CELL), f = Math.floor((t - l) / CELL), p = Math.floor((t + l) / CELL), m, h = NaN, g = NaN;
    for (let c2 = f; c2 <= p; c2++) {
      let l2 = Math.floor(c2 / CHUNK_CELLS), f2 = c2 - l2 * CHUNK_CELLS;
      for (let c3 = u; c3 <= d; c3++) {
        let u2 = Math.floor(c3 / CHUNK_CELLS);
        if ((u2 !== h || l2 !== g) && (m = this.chunks.get(chunkKey(u2, l2)), h = u2, g = l2), !m || m.standingCount === 0)
          continue;
        let d2 = f2 * CHUNK_CELLS + (c3 - u2 * CHUNK_CELLS);
        if (m.hp[d2] <= 0) continue;
        let p2 = m.px[d2] - e4, _ = m.pz[d2] - t, v = p2 * n + _ * r2;
        if (v > a || v < -a) continue;
        let y = p2 * o2 + _ * s;
        if (!(y > i || y < -i)) return true;
      }
    }
    return false;
  }
  setSurfaces(e4, t, n, r2) {
    this.dirt = hexRgb(e4), this.sand = hexRgb(t), this.path = hexRgb(n), this.rock = hexRgb(r2), this.farGround.material.uniforms.uFlatColor.value.set(e4);
  }
  loadLayout(e4, t) {
    this.layout = e4, this.hpScale = e4.hpScale ?? 1, this.allowRegrow = false;
    for (let e5 = this.active.length - 1; e5 >= 0; e5--) this.release(this.active[e5], e5, t);
    this.saved.clear(), this.mowable = 0, this.standing = 0, this.rangeKey = ``, this.wanted.length = 0, this.pendingLoads = 0;
    let n = Math.floor(e4.minX / CHUNK_SIZE), r2 = Math.floor(e4.maxX / CHUNK_SIZE), i = Math.floor(e4.minZ / CHUNK_SIZE), a = Math.floor(e4.maxZ / CHUNK_SIZE);
    for (let e5 = i; e5 <= a; e5++)
      for (let i2 = n; i2 <= r2; i2++) this.acquire(i2, e5, t);
    this.focusOn(0, 0);
  }
  focusOn(e4, t) {
    let n = Math.round(e4 / CHUNK_SIZE) * CHUNK_SIZE, r2 = Math.round(t / CHUNK_SIZE) * CHUNK_SIZE;
    (this.farGround.position.x !== n || this.farGround.position.z !== r2) && (this.farGround.position.x = n, this.farGround.position.z = r2, this.farGround.updateMatrix());
  }
  setTuftDetail(e4, t) {
    let n = this.tuft;
    this.tuft = tuftGeometry(e4, t);
    for (let e5 of this.active) e5.useTuft(this.tuft);
    for (let e5 of this.pool) e5.useTuft(this.tuft);
    n.dispose();
  }
  updateView(e4, t, n, r2, i, a, o2, s) {
    if (this.layout) {
      this.focusOn(a, o2);
      return;
    }
    let c = Math.floor(t / CHUNK_SIZE), l = Math.floor(r2 / CHUNK_SIZE), u = Math.floor(n / CHUNK_SIZE), d = Math.floor(i / CHUNK_SIZE), f = `${c},${l},${u},${d}`;
    if (this.focusOn(a, o2), f !== this.rangeKey) {
      this.rangeKey = f;
      for (let t2 = this.active.length - 1; t2 >= 0; t2--) {
        let n2 = this.active[t2];
        (n2.cx < c - 1 || n2.cx > l + 1 || n2.cz < u - 1 || n2.cz > d + 1) && this.release(n2, t2, e4);
      }
      this.wanted.length = 0;
      for (let e5 = u; e5 <= d; e5++)
        for (let t2 = c; t2 <= l; t2++) this.chunks.has(chunkKey(t2, e5)) || this.wanted.push(t2, e5);
      this.pendingLoads = this.wanted.length / 2;
    }
    let p = 0;
    for (; this.pendingLoads > 0 && p < s; ) {
      let t2 = -1, n2 = 1 / 0;
      for (let e5 = 0; e5 < this.wanted.length; e5 += 2) {
        let r4 = (this.wanted[e5] + 0.5) * CHUNK_SIZE - a, i3 = (this.wanted[e5 + 1] + 0.5) * CHUNK_SIZE - o2, s2 = r4 * r4 + i3 * i3;
        s2 < n2 && (n2 = s2, t2 = e5);
      }
      if (t2 < 0) {
        this.pendingLoads = 0;
        break;
      }
      let r3 = this.wanted[t2], i2 = this.wanted[t2 + 1];
      this.wanted.splice(t2, 2), this.pendingLoads--, this.chunks.has(chunkKey(r3, i2)) || (this.acquire(r3, i2, e4), p++);
    }
  }
  acquire(e4, t, n) {
    let r2 = this.pool.pop();
    r2 || (r2 = new GrassChunk(this.tuft, this.grassMaterial, this.groundGeometry, this.uniforms), this.group.add(r2.mesh, r2.ground)), this.fill(r2, e4, t, n), r2.mesh.visible = r2.instCount > 0, r2.ground.visible = true, this.chunks.set(r2.key, r2), this.active.push(r2);
  }
  release(e4, t, n) {
    if (e4.cutCells > 0) {
      let t2 = 0;
      for (let n2 = 0; n2 < CELLS_PER_CHUNK; n2++) e4.regrowAt[n2] > t2 && (t2 = e4.regrowAt[n2]);
      t2 > n && this.saved.set(e4.key, {
        regrowAt: e4.regrowAt.slice(),
        expires: t2
      });
    }
    if (this.saved.size > 600)
      for (let [e5, t2] of this.saved) t2.expires <= n && this.saved.delete(e5);
    e4.mesh.visible = false, e4.ground.visible = false, this.chunks.delete(e4.key), this.active[t] = this.active[this.active.length - 1], this.active.pop(), this.pool.push(e4);
  }
  fill(e4, t, n, r2) {
    e4.cx = t, e4.cz = n, e4.key = chunkKey(t, n), e4.cutCells = 0, e4.damaged = false, e4.dirtyMin = CELLS_PER_CHUNK, e4.dirtyMax = -1, e4.nextScan = r2 + 0.5 + hash2(t, n, SEED + 20) * 0.5;
    let i = t * CHUNK_SIZE, a = n * CHUNK_SIZE;
    e4.mesh.position.set(i, 0, a), e4.mesh.updateMatrix(), e4.ground.position.set(i, 0, a), e4.ground.updateMatrix();
    let o2 = this.saved.get(e4.key);
    o2 && this.saved.delete(e4.key);
    let s = e4.mesh.instanceMatrix.array, c = e4.info.array, l = e4.dyn.array, u = CELL / 0.5, d = 0, f = 0, p = 1 / 0, m = -1 / 0, h = 1 / 0, g = -1 / 0;
    for (let _ = 0; _ < CHUNK_CELLS; _++)
      for (let v = 0; v < CHUNK_CELLS; v++) {
        let y = _ * CHUNK_CELLS + v, b = t * CHUNK_CELLS + v, x = n * CHUNK_CELLS + _, S = hash2(b, x, SEED + 1), C = hash2(b, x, SEED + 2), w2 = hash2(b, x, SEED + 3), T = hash2(b, x, SEED + 4), E = hash2(b, x, SEED + 5), D2 = (v + 0.5 + (S - 0.5) * 0.72) * CELL, O = (_ + 0.5 + (C - 0.5) * 0.72) * CELL, k = i + D2, A = a + O, j = 0, M = null;
        if (this.layout) {
          let e5 = this.layout.sample(k, A);
          e5.grass < 0 ? M = e5.fill : j = e5.grass;
        } else j = endlessType(i + (v + 0.5) * CELL, a + (_ + 0.5) * CELL);
        if (e4.type[y] = j, e4.px[y] = k, e4.pz[y] = A, e4.lastHit[y] = NEVER, M) {
          e4.cellToInst[y] = -1, e4.hp[y] = 0, e4.regrowAt[y] = 0;
          let t2 = M === `water` ? WATER_RGB : M === `rock` ? this.rock : M === `sand` ? this.sand : M === `path` ? this.path : this.dirt;
          e4.setGround(y, t2);
          continue;
        }
        let N = GRASS_TYPES[j], P = d++;
        e4.cellToInst[y] = P, D2 < p && (p = D2), D2 > m && (m = D2), O < h && (h = O), O > g && (g = O);
        let ee = w2 * Math.PI * 2, F = Math.cos(ee), te = Math.sin(ee), I = (0.86 + T * 0.4) * u, ne = N.height * (0.82 + E * 0.36), re = P * 16;
        s[re] = F * I, s[re + 1] = 0, s[re + 2] = -te * I, s[re + 3] = 0, s[re + 4] = 0, s[re + 5] = ne, s[re + 6] = 0, s[re + 7] = 0, s[re + 8] = te * I, s[re + 9] = 0, s[re + 10] = F * I, s[re + 11] = 0, s[re + 12] = D2, s[re + 13] = 0, s[re + 14] = O, s[re + 15] = 1;
        let ie = P * 4;
        c[ie] = j, c[ie + 1] = E, c[ie + 2] = 0.88 + 0.24 * valueNoise(k * 0.13, A * 0.13, SEED + 9), c[ie + 3] = valueNoise(k * 0.045, A * 0.045, SEED + 10), o2 !== void 0 && o2.regrowAt[y] > r2 && this.allowRegrow ? (e4.hp[y] = 0, e4.regrowAt[y] = o2.regrowAt[y], e4.cutCells++, l[ie] = 0, e4.setGround(y, MOWED_RGB[j], true)) : (e4.hp[y] = N.hp * this.hpScale, e4.regrowAt[y] = 0, f++, l[ie] = 1, e4.setGround(y, SOIL_RGB[j]), this.layout && (this.mowable++, this.standing++)), l[ie + 1] = NEVER, l[ie + 2] = 1, l[ie + 3] = NEVER;
      }
    e4.instCount = d, e4.standingCount = f, e4.mesh.count = d, e4.mesh.visible = d > 0, d > 0 ? (e4.mesh.boundingSphere.center.set((p + m) * 0.5, 0.8, (h + g) * 0.5), e4.mesh.boundingSphere.radius = Math.hypot((m - p) * 0.5, 1.5, (g - h) * 0.5) + 1.5, e4.mesh.instanceMatrix.clearUpdateRanges(), e4.mesh.instanceMatrix.addUpdateRange(0, d * 16), e4.mesh.instanceMatrix.needsUpdate = true, e4.info.clearUpdateRanges(), e4.info.addUpdateRange(0, d * 4), e4.info.needsUpdate = true, e4.dyn.clearUpdateRanges(), e4.dyn.addUpdateRange(0, d * 4), e4.dyn.needsUpdate = true, e4.fullDyn = true) : e4.fullDyn = false, e4.dirtyMin = CELLS_PER_CHUNK, e4.dirtyMax = -1, e4.groundTex.needsUpdate = true, e4.groundDirty = false;
  }
  cutCell(e4, t, n) {
    let r2 = e4.type[t];
    if (e4.hp[t] = 0, e4.standingCount > 0 && e4.standingCount--, this.allowRegrow) {
      let i2 = 0.75 + 0.5 * hash2(t, e4.key & 65535, SEED + 30);
      e4.regrowAt[t] = n + FIELD.regrowSeconds * (1 + r2 * FIELD.regrowPerTier) * i2;
    } else e4.regrowAt[t] = 0, this.standing > 0 && this.standing--;
    e4.cutCells++;
    let i = e4.cellToInst[t];
    if (i >= 0) {
      let t2 = e4.dyn.array, r3 = i * 4;
      t2[r3] = 0, t2[r3 + 1] = n, t2[r3 + 2] = 1, e4.markDyn(i);
    }
    e4.setGround(t, MOWED_RGB[r2], true);
  }
  damageCell(e4, t, n, r2, i) {
    let a = e4.hp[t] - r2, o2 = e4.type[t];
    if (e4.lastHit[t] = n, a <= 0) {
      if (this.cutCell(e4, t, n), i.cutsByType[o2]++, i.totalCuts++, i.cutCount < EVENT_CAP) {
        let n2 = i.cutCount++;
        i.cutX[n2] = e4.px[t], i.cutZ[n2] = e4.pz[t], i.cutType[n2] = o2;
      }
      return true;
    }
    e4.hp[t] = a, e4.damaged = true;
    let s = e4.cellToInst[t];
    if (s >= 0) {
      let t2 = e4.dyn.array;
      t2[s * 4 + 2] = a / (GRASS_TYPES[o2].hp * this.hpScale), t2[s * 4 + 3] = n, e4.markDyn(s);
    }
    if (i.totalHits++, i.hitCount < EVENT_CAP) {
      let n2 = i.hitCount++;
      i.hitX[n2] = e4.px[t], i.hitZ[n2] = e4.pz[t], i.hitType[n2] = o2;
    }
    return false;
  }
  applySaw(e4, t, n, r2, i, a, o2, s) {
    let c = SAW.depth, l = c / 2, u = -i, d = r2, f = Math.abs(r2) * l + Math.abs(u) * a + CELL, p = Math.abs(i) * l + Math.abs(d) * a + CELL, m = Math.floor((t - f) / CELL), h = Math.floor((t + f) / CELL), g = Math.floor((n - p) / CELL), _ = Math.floor((n + p) / CELL), v = l - SAW.stopLine * c, y = SAW.tick, b, x = NaN, S = NaN;
    for (let c2 = g; c2 <= _; c2++) {
      let f2 = Math.floor(c2 / CHUNK_CELLS), p2 = c2 - f2 * CHUNK_CELLS;
      for (let c3 = m; c3 <= h; c3++) {
        let m2 = Math.floor(c3 / CHUNK_CELLS);
        if ((m2 !== x || f2 !== S) && (b = this.chunks.get(chunkKey(m2, f2)), x = m2, S = f2), !b) continue;
        let h2 = p2 * CHUNK_CELLS + (c3 - m2 * CHUNK_CELLS);
        if (b.hp[h2] <= 0) continue;
        let g2 = b.px[h2] - t, _2 = b.pz[h2] - n, C = g2 * r2 + _2 * i;
        if (C > l || C < -l) continue;
        let w2 = g2 * u + _2 * d;
        if (w2 > a || w2 < -a || e4 - b.lastHit[h2] >= y && this.damageCell(b, h2, e4, o2, s)) continue;
        let T = b.hp[h2], E = Math.ceil(T / o2), D2 = (E - 1) * y + Math.max(0, y - (e4 - b.lastHit[h2])), O = C - v, k = O > 0 ? O / Math.max(D2, 1e-3) : 0;
        k < s.speedCap && (s.speedCap = k), E > s.resistHits && (s.resistHits = E, s.resistType = b.type[h2], s.resistFrac = T / (GRASS_TYPES[b.type[h2]].hp * this.hpScale), s.resistX = b.px[h2], s.resistZ = b.pz[h2]);
      }
    }
  }
  applyBlast(e4, t, n, r2, i, a) {
    let o2 = Math.floor((t - r2) / CELL), s = Math.floor((t + r2) / CELL), c = Math.floor((n - r2) / CELL), l = Math.floor((n + r2) / CELL), u = r2 * r2, d, f = NaN, p = NaN;
    for (let r3 = c; r3 <= l; r3++) {
      let c2 = Math.floor(r3 / CHUNK_CELLS), l2 = r3 - c2 * CHUNK_CELLS;
      for (let r4 = o2; r4 <= s; r4++) {
        let o3 = Math.floor(r4 / CHUNK_CELLS);
        if ((o3 !== f || c2 !== p) && (d = this.chunks.get(chunkKey(o3, c2)), f = o3, p = c2), !d || d.standingCount === 0)
          continue;
        let s2 = l2 * CHUNK_CELLS + (r4 - o3 * CHUNK_CELLS);
        if (d.hp[s2] <= 0) continue;
        let m = d.px[s2] - t, h = d.pz[s2] - n;
        m * m + h * h > u || this.damageCell(d, s2, e4, i, a);
      }
    }
  }
  update(e4) {
    if (this.allowRegrow)
      for (let t of this.active) {
        if (t.cutCells === 0 && !t.damaged || e4 < t.nextScan) continue;
        t.nextScan = e4 + 0.6;
        let n = t.dyn.array, r2 = false;
        for (let i = 0; i < CELLS_PER_CHUNK; i++) {
          let a = t.regrowAt[i];
          if (a > 0) {
            if (e4 >= a) {
              let r3 = t.type[i];
              t.regrowAt[i] = 0, t.hp[i] = GRASS_TYPES[r3].hp * this.hpScale, t.lastHit[i] = NEVER, t.cutCells--, t.standingCount++;
              let a2 = t.cellToInst[i];
              if (a2 >= 0) {
                let r4 = a2 * 4;
                n[r4] = 1, n[r4 + 1] = e4, n[r4 + 2] = 1, t.markDyn(a2);
              }
              t.setGround(i, SOIL_RGB[r3]);
            }
          } else if (t.damaged) {
            let a2 = GRASS_TYPES[t.type[i]].hp * this.hpScale, o2 = t.hp[i];
            if (o2 > 0 && o2 < a2) {
              if (e4 - t.lastHit[i] > 4) {
                let e5 = Math.min(a2, o2 + a2 * 0.34);
                t.hp[i] = e5;
                let s = t.cellToInst[i];
                s >= 0 && (n[s * 4 + 2] = e5 / a2, t.markDyn(s)), e5 < a2 && (r2 = true);
              } else r2 = true;
            }
          }
        }
        t.damaged = r2;
      }
  }
  flush() {
    for (let e4 of this.active)
      e4.fullDyn ? (e4.dyn.clearUpdateRanges(), e4.instCount > 0 && (e4.dyn.addUpdateRange(0, e4.instCount * 4), e4.dyn.needsUpdate = true), e4.fullDyn = false, e4.dirtyMin = CELLS_PER_CHUNK, e4.dirtyMax = -1) : e4.dirtyMax >= 0 && (e4.dyn.addUpdateRange(e4.dirtyMin * 4, (e4.dirtyMax - e4.dirtyMin + 1) * 4), e4.dyn.needsUpdate = true, e4.dirtyMin = CELLS_PER_CHUNK, e4.dirtyMax = -1), e4.groundDirty &&= (e4.groundTex.needsUpdate = true, false);
  }
  reset(e4) {
    this.saved.clear();
    for (let t of this.active) this.fill(t, t.cx, t.cz, e4);
  }
}, $p = false;
function offlinePlatform() {
  return {
    id: `web`,
    get hasRewardedAds() {
      return $p;
    },
    get hasMidgameAds() {
      return false;
    },
    async init() {
    },
    loadingStart() {
    },
    loadingStop() {
    },
    gameplayStart() {
    },
    gameplayStop() {
    },
    happytime() {
    },
    get hostMuted() {
      return false;
    },
    onHostMute() {
    },
    onHostPause() {
    },
    get storage() {
      return null;
    },
    requestAd(e4, t) {
      t.done(false);
    },
    async showMidgameAd() {
    },
    showRewardedAd() {
      return Promise.resolve(false);
    }
  };
}
var pm = `#1d1540`, mm = (e4, t = `0 0 24 24`) => `<svg viewBox="${t}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${e4}</svg>`, ICONS = {
  coin: mm(`<circle cx="12" cy="12.8" r="9.4" fill="#e08a00" stroke="${pm}" stroke-width="2"/>
     <circle cx="12" cy="11.4" r="9.4" fill="#ffcf2e" stroke="${pm}" stroke-width="2"/>
     <circle cx="12" cy="11.4" r="5.9" fill="#ffe46b" stroke="#e08a00" stroke-width="1.6"/>
     <path d="M8.2 7.4a6 6 0 0 1 4-1.6" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`),
  bolt: mm(
    `<path d="M13.6 2 4.8 13.4h6.1L9.6 22l9.2-12.2h-6.3z" fill="#fff" stroke="${pm}" stroke-width="2" stroke-linejoin="round"/>`
  ),
  width: mm(`<path d="M2.5 12h19M2.5 12l4.2-4.2M2.5 12l4.2 4.2M21.5 12l-4.2-4.2M21.5 12l-4.2 4.2" stroke="${pm}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
     <path d="M2.5 12h19M2.5 12l4.2-4.2M2.5 12l4.2 4.2M21.5 12l-4.2-4.2M21.5 12l-4.2 4.2" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  strength: mm(`<path d="M3.2 8h3.4v8H3.2zM17.4 8h3.4v8h-3.4z" fill="#fff" stroke="${pm}" stroke-width="2" stroke-linejoin="round"/>
     <path d="M6.6 12h10.8" stroke="${pm}" stroke-width="4.4" stroke-linecap="round"/>
     <path d="M6.6 12h10.8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`),
  speed: mm(`<path d="M4.5 6.5 11 12l-6.5 5.5M12.5 6.5 19 12l-6.5 5.5" stroke="${pm}" stroke-width="5.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
     <path d="M4.5 6.5 11 12l-6.5 5.5M12.5 6.5 19 12l-6.5 5.5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  ad: mm(`<rect x="2.5" y="5" width="19" height="13.5" rx="3.2" fill="#fff" stroke="${pm}" stroke-width="2"/>
     <path d="M10 8.8v5.9l5-2.95z" fill="#ff3f6a" stroke="${pm}" stroke-width="1.6" stroke-linejoin="round"/>
     <path d="M8 21.5h8" stroke="${pm}" stroke-width="2.2" stroke-linecap="round"/>`),
  pack: mm(`<path d="M9 5.5V4.2a3 3 0 0 1 6 0v1.3" stroke="${pm}" stroke-width="2" fill="none"/>
     <rect x="4.5" y="5.5" width="15" height="16" rx="4.5" fill="#fff" stroke="${pm}" stroke-width="2"/>
     <rect x="7.5" y="13" width="9" height="5.5" rx="1.8" fill="#ffe0b8" stroke="${pm}" stroke-width="1.8"/>`),
  soundOn: mm(`<path d="M3.5 9.2h3.8L12.5 5v14l-5.2-4.2H3.5z" fill="#fff" stroke="${pm}" stroke-width="2" stroke-linejoin="round"/>
     <path d="M15.6 9a4.2 4.2 0 0 1 0 6M18.2 6.4a8 8 0 0 1 0 11.2" stroke="${pm}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`),
  soundOff: mm(`<path d="M3.5 9.2h3.8L12.5 5v14l-5.2-4.2H3.5z" fill="#fff" stroke="${pm}" stroke-width="2" stroke-linejoin="round"/>
     <path d="m15.5 9.3 5.4 5.4m0-5.4-5.4 5.4" stroke="${pm}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`),
  pause: mm(`<rect x="5.5" y="4.5" width="4.6" height="15" rx="1.6" fill="#fff" stroke="${pm}" stroke-width="2"/>
     <rect x="13.9" y="4.5" width="4.6" height="15" rx="1.6" fill="#fff" stroke="${pm}" stroke-width="2"/>`),
  play: mm(
    `<path d="M7 4.6v14.8a1.2 1.2 0 0 0 1.8 1l11.6-7.4a1.2 1.2 0 0 0 0-2L8.8 3.6A1.2 1.2 0 0 0 7 4.6z" fill="#fff" stroke="${pm}" stroke-width="2" stroke-linejoin="round"/>`
  ),
  map: mm(`<path d="M3 6.2 8.6 4l6.8 2.4L21 4.2v13.6L15.4 20l-6.8-2.4L3 19.8z" fill="#fff" stroke="${pm}" stroke-width="2" stroke-linejoin="round"/>
     <path d="M8.6 4v13.6M15.4 6.4V20" stroke="${pm}" stroke-width="1.8"/>`),
  star: mm(`<path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z" fill="currentColor" stroke="${pm}" stroke-width="2" stroke-linejoin="round"/>
     <path d="M9.4 9.6 12 5.6" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>`),
  lock: mm(`<path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke="${pm}" stroke-width="2.4" fill="none"/>
     <rect x="5" y="10.2" width="14" height="10.5" rx="3" fill="#fff" stroke="${pm}" stroke-width="2"/>
     <circle cx="12" cy="15.4" r="1.7" fill="${pm}"/>`),
  clock: mm(`<circle cx="12" cy="12" r="9" fill="#fff" stroke="${pm}" stroke-width="2"/>
     <path d="M12 7v5.2l3.4 2" stroke="${pm}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`),
  shake: mm(`<rect x="7" y="5" width="10" height="14" rx="2.5" fill="#fff" stroke="${pm}" stroke-width="2"/>
     <path d="M3.5 8.5v7M20.5 8.5v7" stroke="${pm}" stroke-width="2.2" stroke-linecap="round"/>`),
  reset: mm(`<path d="M5 12a7 7 0 1 0 2.2-5.1" stroke="${pm}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
     <path d="M4.2 3.8 4.6 8.6l4.8-.6" stroke="${pm}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  next: mm(
    `<path d="M9 4.5 17 12l-8 7.5" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  ),
  back: mm(
    `<path d="M15 4.5 7 12l8 7.5" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  ),
  flame: mm(`<path d="M12 2.5c1 3.4 5.8 5.6 5.8 11a5.8 5.8 0 0 1-11.6 0c0-2.6 1.4-4.2 2.6-5.3.2 1.6.8 2.6 1.8 3 0-3.6.4-6.2 1.4-8.7z" fill="#ff7a1a" stroke="${pm}" stroke-width="2" stroke-linejoin="round"/>
     <path d="M12 12.4c.8 1.6 2.6 2.4 2.6 4.4a2.6 2.6 0 0 1-5.2 0c0-1.6 1.2-2.6 2.6-4.4z" fill="#ffe14a"/>`)
};
function icon(e4, t = `ic`) {
  let n = document.createElement(`span`);
  return n.className = t, n.innerHTML = ICONS[e4], n;
}
var _m = 24, vm = 28, ym = [
  {
    transform: `translateY(-50%) scaleX(1)`
  },
  {
    transform: `translateY(-50%) scaleX(-1) scale(1.2)`,
    offset: 0.5
  },
  {
    transform: `translateY(-50%) scaleX(1)`
  }
], bm = [{
  transform: `scale(1)`
}, {
  transform: `scale(1.22)`,
  offset: 0.4
}, {
  transform: `scale(1)`
}], xm = [
  {
    transform: `translateX(-50%) rotate(-3deg) scale(0.4)`
  },
  {
    transform: `translateX(-50%) rotate(-3deg) scale(1)`
  }
], Sm = [
  {
    opacity: 0,
    transform: `scale(0.3) rotate(-8deg)`
  },
  {
    opacity: 1,
    transform: `scale(1.12) rotate(-3deg)`,
    offset: 0.18
  },
  {
    opacity: 1,
    transform: `scale(1) rotate(-3deg)`,
    offset: 0.3
  },
  {
    opacity: 1,
    transform: `scale(1) rotate(-3deg)`,
    offset: 0.75
  },
  {
    opacity: 0,
    transform: `scale(1.1) translate3d(0, -30px, 0) rotate(-3deg)`
  }
], Cm = {
  yard: [`#8fe35a`, `#3fae3a`],
  park: [`#5fe0a0`, `#1f9d6a`],
  golf: [`#c6f06a`, `#6cb52c`],
  farm: [`#ffc65a`, `#e0821f`],
  frost: [`#a8e6ff`, `#4aa6e8`],
  oasis: [`#ffe07a`, `#f0a62a`],
  volcano: [`#ff8a5a`, `#c8392a`]
};
function onPress(e4, t) {
  e4.addEventListener(`pointerdown`, (t2) => {
    (t2.button === 0 || t2.pointerType !== `mouse`) && (t2.stopPropagation(), t2.preventDefault(), e4.setPointerCapture(t2.pointerId), e4.classList.add(`down`));
  });
  let n = () => e4.classList.remove(`down`);
  e4.addEventListener(`pointercancel`, n), e4.addEventListener(`lostpointercapture`, n), e4.addEventListener(`pointerup`, (e5) => {
    (e5.button === 0 || e5.pointerType !== `mouse`) && (e5.stopPropagation(), e5.preventDefault(), n(), t());
  }), e4.addEventListener(`keydown`, (e5) => {
    (e5.key === `Enter` || e5.key === ` `) && (e5.preventDefault(), e5.stopPropagation(), t());
  });
}
function el(e4, t, n) {
  let r2 = document.createElement(e4);
  return t && (r2.className = t), n && (r2.textContent = n), r2;
}
function makeButton(e4, t, n, r2) {
  let i = el(`button`, e4);
  return i.type = `button`, n && i.append(icon(n)), t && i.append(el(`span`, `lbl`, t)), r2 && i.addEventListener(`click`, r2), i;
}
function ribbon(e4, t = `pink`) {
  let n = el(`div`, `ribbon ${t}`);
  return n.append(el(`span`, void 0, e4)), n;
}
function starRow(e4, t = `star-row`) {
  let n = el(`div`, t);
  for (let t2 = 0; t2 < 3; t2++) {
    let r2 = icon(`star`, `st${t2 < e4 ? ` on` : ``}`);
    r2.style.setProperty(`--i`, String(t2)), n.append(r2);
  }
  return n;
}
function formatNum(e4) {
  return e4 < 1e3 ? String(Math.round(e4)) : e4 < 1e4 ? `${(e4 / 1e3).toFixed(1).replace(/\.0$/, ``)}k` : e4 < 1e6 ? `${Math.round(e4 / 1e3)}k` : e4 < 1e9 ? `${(e4 / 1e6).toFixed(1).replace(/\.0$/, ``)}m` : e4 < 1e12 ? `${(e4 / 1e9).toFixed(1).replace(/\.0$/, ``)}b` : `${(e4 / 1e12).toFixed(1).replace(/\.0$/, ``)}t`;
}
var Hud = class {
  title;
  pause;
  clear;
  map;
  hud;
  titleLevel;
  titleCoins;
  playLabel;
  coinEl;
  coinIc;
  coinText;
  coinIcAnim = null;
  coinNumAnim = null;
  lastCoinPulse = 0;
  coinTargetX = 0;
  coinTargetY = 0;
  coinTargetDirty = true;
  progFill;
  progPct;
  lvBadge;
  streakEl;
  streakText;
  streakAnim = null;
  shownCombo = ``;
  zoneText;
  zoneSub;
  zoneSwatch;
  shownZoneName = ``;
  shownZonePower = -1;
  shownZoneScale = -1;
  powerBtn;
  widthBtn;
  packBtn;
  strengthBtn;
  speedBtn;
  powerFace;
  widthFace;
  packFace;
  strengthFace;
  speedFace;
  packEl;
  packFill;
  packLabel;
  packClock;
  shownPackUsed = -1;
  shownPackSlots = -1;
  shownPackFull = false;
  shownPackState = -1;
  boostWrap;
  boostBtn;
  boostLbl;
  boostSec = -1;
  boostNag = false;
  viewW = 1;
  viewH = 1;
  pin;
  pinFill;
  pinShown = false;
  pinX = NaN;
  pinY = NaN;
  guideEl;
  guideShown = false;
  guideUnload = false;
  guideBob = false;
  guideTransform = ``;
  muteBtn;
  shownMuted = null;
  shakeBtn;
  shakeLbl;
  shownShake = null;
  clearSub;
  clearStars;
  clearTime;
  clearReward;
  clearRewardText;
  mapGrid;
  bannerEl;
  bannerAnim = null;
  buffsEl;
  buffEls = /* @__PURE__ */ new Map();
  liveBuffs = /* @__PURE__ */ new Set();
  popups;
  popupPool = [];
  popupCursor = 0;
  flyLayer;
  flyPool = [];
  flying = 0;
  shownCoins = -1;
  shownCoinText = ``;
  shownLevel = -1;
  shownProgPct = -1;
  shownProgWidth = -1;
  onPick;
  constructor(e4, t) {
    this.onPick = t.pickLevel, this.title = el(`div`, `overlay screen-title`), this.title.id = `title`;
    let n = el(`div`, `logo`), r2 = el(`div`, `logo-top`);
    `RAINBOW`.split(``).forEach((e5, t2) => {
      let n2 = el(`span`, `lc c${t2}`, e5);
      n2.style.setProperty(`--i`, String(t2)), r2.append(n2);
    });
    let i = el(`div`, `logo-main`, `MOWER`);
    n.append(r2, i, el(`div`, `logo-tag`, `Mow the rainbow \xB7 Sell the clippings \xB7 Upgrade your saw`));
    let a = el(`div`, `title-bottom`);
    this.titleLevel = el(`div`, `level-chip`);
    let o2 = makeButton(`btn big green pulse`, ``, `play`, t.play);
    o2.id = `play`, this.playLabel = el(`span`, `lbl`, `PLAY`), o2.append(this.playLabel);
    let s = el(`div`, `btn-row`);
    s.append(makeButton(`btn blue mid`, `Yards`, `map`, t.openMap)), a.append(this.titleLevel, o2, s), this.titleCoins = el(`div`, `title-coins`);
    let c = el(`div`, `title-help`);
    c.innerHTML = `<span class="kc">W</span><span class="kc">A</span><span class="kc">S</span><span class="kc">D</span> move \xB7 drag to steer on touch &nbsp;\xB7&nbsp; <span class="kc">1</span><span class="kc">2</span><span class="kc">3</span><span class="kc">4</span><span class="kc">5</span> upgrades`;
    let l = makeButton(`link`, `Reset progress`, void 0, t.reset);
    l.classList.add(`title-reset`), this.title.append(n, a, this.titleCoins, c, l), this.pause = el(`div`, `overlay modal`), this.pause.id = `pause`, this.pause.hidden = true;
    let u = el(`div`, `panel`);
    u.append(ribbon(`PAUSED`, `blue`)), u.append(el(`p`, `tag`, `Mow every tuft. Sell the pack at the stall. A full pack stops the saw.`));
    let d = el(`div`, `legend`);
    for (let e5 of GRASS_TYPES) {
      let t2 = el(`div`, `legend-chip`), n2 = el(`i`, `swatch`);
      n2.style.background = `linear-gradient(${e5.tip}, ${e5.base})`;
      let r3 = el(`div`, `legend-txt`);
      r3.append(el(`b`, void 0, e5.name), el(`span`, void 0, `${e5.hp} HP \xB7 ${e5.value}`)), r3.lastElementChild.append(icon(`coin`, `ic tiny`)), t2.append(n2, r3), d.append(t2);
    }
    let f = makeButton(`btn big green`, `RESUME`, `play`, t.resume), p = el(`div`, `btn-row`);
    p.append(makeButton(`btn blue mid`, `Yards`, `map`, t.openMap)), this.shakeBtn = makeButton(`btn white mid`, `Shake: On`, `shake`, t.toggleShake), this.shakeLbl = this.shakeBtn.querySelector(`.lbl`), p.append(this.shakeBtn);
    let m = makeButton(`link`, `Reset progress`, void 0, t.reset);
    u.append(d, f, p, m), this.pause.append(u), this.clear = el(`div`, `overlay modal`), this.clear.id = `clear`, this.clear.hidden = true;
    let h = el(`div`, `panel clear-panel`);
    this.clearSub = el(`p`, `clear-sub`), this.clearStars = el(`div`, `clear-stars-wrap`);
    let g = el(`div`, `clear-stats`);
    this.clearTime = el(`span`);
    let _ = el(`div`, `stat-chip`);
    _.append(icon(`clock`), this.clearTime), this.clearReward = el(`div`, `stat-chip gold`), this.clearRewardText = el(`span`), this.clearReward.append(icon(`coin`), this.clearRewardText), g.append(_, this.clearReward);
    let v = makeButton(`btn big green pulse`, `NEXT YARD`, `next`, t.nextLevel), y = el(`div`, `btn-row`);
    y.append(makeButton(`btn blue mid`, `Yards`, `map`, t.openMap)), h.append(ribbon(`YARD CLEAR!`, `gold`), this.clearStars, this.clearSub, g, v, y), this.clear.append(h), this.map = el(`div`, `overlay modal`), this.map.id = `map`, this.map.hidden = true;
    let b = el(`div`, `panel map-panel`);
    this.mapGrid = el(`div`, `map-grid`);
    let x = makeButton(`btn big white`, `BACK`, `back`, t.closeMap);
    x.classList.add(`back`), b.append(ribbon(`YARDS`, `green`), this.mapGrid, x), this.map.append(b), this.hud = el(`div`), this.hud.id = `hud`, this.hud.hidden = true;
    let S = el(`div`, `topbar`);
    this.coinEl = el(`div`, `coins`), this.coinIc = icon(`coin`, `ic coin-ic`), this.coinText = el(`span`, `coin-num`, `0`), this.coinEl.append(this.coinIc, this.coinText);
    let C = el(`div`, `prog`);
    this.lvBadge = el(`div`, `lv-badge`, `1`);
    let w2 = el(`div`, `prog-track`);
    this.progFill = el(`div`, `prog-fill`), this.progPct = el(`span`, `prog-pct`, `0%`), w2.append(this.progFill, this.progPct), this.streakEl = el(`div`, `streak`), this.streakText = el(`span`), this.streakEl.append(icon(`flame`), this.streakText), this.streakEl.hidden = true, C.append(this.lvBadge, w2, this.streakEl), this.muteBtn = el(`button`, `btn round white`), this.muteBtn.type = `button`, this.muteBtn.title = `Mute`, this.muteBtn.innerHTML = ICONS.soundOn, onPress(this.muteBtn, t.mute);
    let T = el(`button`, `btn round white`);
    T.type = `button`, T.title = `Pause`, T.innerHTML = ICONS.pause, onPress(T, t.pause);
    let E = el(`div`, `icon-row`);
    E.append(this.muteBtn, T), S.append(this.coinEl, C, E), this.packEl = el(`div`, `pack`), this.packFill = el(`div`, `pack-fill`), this.packLabel = el(`span`, `pack-label`, `0/36`);
    let D2 = el(`div`, `pack-track`);
    D2.append(this.packFill, this.packLabel), this.packClock = el(`span`, `pack-clock`, `3:00`), this.packClock.hidden = true, this.packEl.append(icon(`pack`, `ic pack-ic`), D2, this.packClock), this.boostLbl = el(`span`, `lbl`, `x3 BACKPACK`), this.boostBtn = el(`button`, `btn gold boost`), this.boostBtn.type = `button`, this.boostBtn.append(icon(`ad`), this.boostLbl), onPress(this.boostBtn, t.watchBoostAd), this.boostWrap = el(`div`, `boost-wrap`), this.boostWrap.append(this.boostBtn), this.pin = el(`div`, `pack-pin`);
    let O = el(`div`, `pack-pin-bar`);
    this.pinFill = el(`div`, `pack-pin-fill`), O.append(this.pinFill), this.pin.append(O), this.pin.hidden = true, this.guideEl = el(`div`, `guide`), this.guideEl.hidden = true, this.zoneText = el(`b`), this.zoneSub = el(`span`), this.zoneSwatch = el(`i`, `swatch`);
    let k = el(`div`, `zone`), A = el(`div`, `zone-txt`);
    A.append(this.zoneText, this.zoneSub), k.append(this.zoneSwatch, A), this.buffsEl = el(`div`, `buffs`);
    let j = (e5, t2, n2, r3, i2) => {
      let a2 = el(`button`, `upgrade u-${e5}`);
      a2.type = `button`;
      let o3 = el(`div`, `up-icon`);
      o3.append(icon(n2));
      let s2 = el(`div`, `up-body`), c2 = el(`span`, `up-level`), l2 = el(`span`, `up-stat`);
      s2.append(el(`span`, `up-name`, t2), l2, c2);
      let u2 = el(`span`, `up-cost-num`), d2 = el(`div`, `up-cost`);
      return d2.append(icon(`coin`, `ic tiny`), u2), a2.append(o3, s2, d2, el(`span`, `up-key`, r3)), onPress(a2, i2), [
        a2,
        {
          level: c2,
          stat: l2,
          cost: u2,
          lastLevel: ``,
          lastStat: ``,
          lastCost: ``,
          lastReady: false,
          lastMaxed: false
        }
      ];
    };
    [this.powerBtn, this.powerFace] = j(`power`, `Power`, `bolt`, `1`, t.upgradePower), [this.widthBtn, this.widthFace] = j(`width`, `Width`, `width`, `2`, t.upgradeWidth), [this.packBtn, this.packFace] = j(`pack`, `Pack`, `pack`, `3`, t.upgradePack), [this.strengthBtn, this.strengthFace] = j(
      `strength`,
      `Strength`,
      `strength`,
      `4`,
      t.upgradeStrength
    ), [this.speedBtn, this.speedFace] = j(`speed`, `Speed`, `speed`, `5`, t.upgradeSpeed);
    let M = el(`div`, `upgrades`);
    M.append(this.powerBtn, this.widthBtn, this.packBtn, this.strengthBtn, this.speedBtn), this.hud.append(S, this.packEl, this.boostWrap, this.buffsEl, k, M, this.pin, this.guideEl), this.bannerEl = el(`div`), this.bannerEl.id = `banner`, this.popups = el(`div`), this.popups.id = `popups`;
    let N = el(`div`);
    N.id = `vignette`, this.flyLayer = el(`div`), this.flyLayer.id = `fly`, e4.append(
      N,
      this.hud,
      this.title,
      this.pause,
      this.clear,
      this.map,
      this.bannerEl,
      this.popups,
      this.flyLayer
    );
  }
  showTitle(e4) {
    this.title.hidden = false, this.pause.hidden = true, this.clear.hidden = true, this.map.hidden = true, this.hud.hidden = true, this.titleLevel.replaceChildren(el(`span`, `lv-num`, `YARD ${e4.level}`), el(`span`, `lv-name`, e4.name)), e4.stars > 0 && this.titleLevel.append(starRow(e4.stars, `star-row small`)), this.playLabel.textContent = e4.returning ? `CONTINUE` : `PLAY`, this.titleCoins.replaceChildren(), this.titleCoins.hidden = !e4.returning, e4.returning && this.titleCoins.append(icon(`coin`), el(`span`, void 0, formatNum(e4.coins)));
  }
  showPlaying() {
    this.title.hidden = true, this.pause.hidden = true, this.clear.hidden = true, this.map.hidden = true, this.hud.hidden = false, this.coinTargetDirty = true;
  }
  showPause() {
    this.pause.hidden = false, this.clear.hidden = true, this.map.hidden = true, this.hud.hidden = true;
  }
  showClear(e4) {
    this.clearSub.textContent = `Yard ${e4.level} \xB7 ${e4.name}`, this.clearStars.replaceChildren(starRow(e4.stars, `star-row big`)), this.clearTime.textContent = e4.time, this.clearRewardText.textContent = e4.first ? `+${formatNum(e4.reward)}` : `collected`, this.clearReward.classList.toggle(`muted`, !e4.first), this.title.hidden = true, this.pause.hidden = true, this.map.hidden = true, this.hud.hidden = true, this.clear.hidden = false;
  }
  showMap(e4) {
    this.mapGrid.replaceChildren();
    let t = null;
    for (let n of e4) {
      let e5 = el(`button`, `tile`);
      e5.type = `button`, e5.disabled = n.locked, e5.classList.toggle(`done`, n.stars > 0), e5.classList.toggle(`current`, n.current);
      let [r2, i] = Cm[n.theme ?? `yard`] ?? Cm.yard;
      e5.style.setProperty(`--ta`, r2), e5.style.setProperty(`--tb`, i);
      let a = el(`span`, `tile-num`, String(n.number));
      e5.append(a, el(`span`, `tile-name`, n.name)), n.locked ? e5.append(icon(`lock`, `ic tile-lock`)) : e5.append(starRow(n.stars, `star-row small`)), n.current && (e5.append(el(`span`, `tile-here`, `HERE`)), t = e5), e5.addEventListener(`click`, () => this.onPick(n.index)), this.mapGrid.append(e5);
    }
    this.title.hidden = true, this.pause.hidden = true, this.clear.hidden = true, this.hud.hidden = true, this.map.hidden = false, t && requestAnimationFrame(() => t?.scrollIntoView({
      block: `center`,
      behavior: `instant`
    }));
  }
  setMuted(e4) {
    e4 !== this.shownMuted && (this.shownMuted = e4, this.muteBtn.innerHTML = e4 ? ICONS.soundOff : ICONS.soundOn, this.muteBtn.title = e4 ? `Unmute` : `Mute`);
  }
  setShake(e4) {
    e4 !== this.shownShake && (this.shownShake = e4, this.shakeLbl && (this.shakeLbl.textContent = e4 ? `Shake: On` : `Shake: Off`));
  }
  pulseCoins() {
    let e4 = performance.now();
    e4 - this.lastCoinPulse < 55 || (this.lastCoinPulse = e4, this.coinIcAnim && this.coinIcAnim.cancel(), this.coinNumAnim && this.coinNumAnim.cancel(), this.coinIcAnim = this.coinIc.animate(ym, {
      duration: 350,
      easing: `ease-out`
    }), this.coinNumAnim = this.coinText.animate(bm, {
      duration: 300,
      easing: `ease-out`
    }));
  }
  setCoins(e4) {
    if (e4 === this.shownCoins) return;
    let t = e4 > this.shownCoins && this.shownCoins >= 0;
    this.shownCoins = e4;
    let n = formatNum(e4);
    n !== this.shownCoinText && (this.shownCoinText = n, this.coinText.textContent = n), t && this.pulseCoins();
  }
  setProgress(e4, t) {
    let n = Math.min(1, Math.max(0, t)), r2 = n >= 1 ? 100 : Math.min(99, Math.floor(n * 100)), i = Math.round(Math.max(4, n * 100) * 10);
    e4 !== this.shownLevel && (this.shownLevel = e4, this.lvBadge.textContent = String(e4)), r2 !== this.shownProgPct && (this.shownProgPct = r2, this.progPct.textContent = `${r2}%`), i !== this.shownProgWidth && (this.shownProgWidth = i, this.progFill.style.width = `${i / 10}%`);
  }
  setCombo(e4) {
    e4 !== this.shownCombo && (this.shownCombo = e4, this.streakEl.hidden = !e4, e4 && (this.streakText.textContent = e4, this.streakAnim && this.streakAnim.cancel(), this.streakAnim = this.streakEl.animate(xm, {
      duration: 350,
      easing: `cubic-bezier(0.2, 1.8, 0.4, 1)`
    })));
  }
  setZone(e4, t, n = 1) {
    if (e4.name === this.shownZoneName && t === this.shownZonePower && n === this.shownZoneScale) return;
    this.shownZoneName = e4.name, this.shownZonePower = t, this.shownZoneScale = n;
    let r2 = hitsToCut(e4, t, n), i = Math.round(e4.hp * n);
    this.zoneSwatch.style.background = `linear-gradient(${e4.tip}, ${e4.base})`, this.zoneText.textContent = e4.name, this.zoneSub.textContent = r2 <= 1 ? `cuts on contact` : `${formatNum(i)} HP \xB7 ${r2} hits`, this.zoneSub.classList.toggle(`hard`, r2 > 3);
  }
  setPack(e4, t, n) {
    if (e4 === this.shownPackUsed && t === this.shownPackSlots && n === this.shownPackFull) return;
    this.shownPackUsed = e4, this.shownPackSlots = t, this.shownPackFull = n;
    let r2 = t > 0 ? Math.min(1, e4 / t) : 0;
    this.packLabel.textContent = n ? `FULL! SELL IT` : `${e4}/${t}`;
    let i = `scaleX(${r2})`;
    this.packFill.style.transform = i, this.pinFill.style.transform = i;
    let a = n ? 3 : r2 >= 0.78 ? 2 : +(r2 >= 0.45);
    if (a !== this.shownPackState) {
      this.shownPackState = a;
      let e5 = a === 1, t2 = a === 2;
      this.packEl.classList.toggle(`mid`, e5), this.packEl.classList.toggle(`high`, t2), this.packEl.classList.toggle(`full`, n), this.pin.classList.toggle(`mid`, e5), this.pin.classList.toggle(`high`, t2), this.pin.classList.toggle(`full`, n);
    }
  }
  setBoostVisible(e4) {
    this.boostWrap.hidden = !e4;
  }
  setBoost(e4, t) {
    let n = e4 > 0 ? Math.ceil(e4 / 1e3) : 0;
    if (n === this.boostSec && t === this.boostNag) return;
    this.boostSec = n, this.boostNag = t;
    let r2 = n > 0;
    if (this.packClock.hidden = !r2, r2) {
      let e5 = Math.floor(n / 60), t2 = n % 60, r3 = `${e5}:${String(t2).padStart(2, `0`)}`;
      this.packClock.textContent = r3, this.boostLbl.textContent = r3, this.boostBtn.classList.remove(`nag`, `pink`), this.boostBtn.classList.add(`gold`);
    } else
      this.boostLbl.textContent = `x3 BACKPACK`, this.boostBtn.classList.toggle(`nag`, t), this.boostBtn.classList.toggle(`pink`, t), this.boostBtn.classList.toggle(`gold`, !t);
  }
  setView(e4, t) {
    (e4 !== this.viewW || t !== this.viewH) && (this.viewW = e4, this.viewH = t, this.coinTargetDirty = true);
  }
  setPackPin(e4, t, n) {
    if (!n) {
      this.pinShown && (this.pinShown = false, this.pin.hidden = true);
      return;
    }
    this.pinShown || (this.pinShown = true, this.pin.hidden = false);
    let r2 = Math.round(e4), i = Math.round(t);
    (r2 !== this.pinX || i !== this.pinY) && (this.pinX = r2, this.pinY = i, this.pin.style.transform = `translate3d(${r2}px, ${i}px, 0)`);
  }
  setGuide(e4, t, n, r2) {
    if (!n) {
      this.guideShown && (this.guideShown = false, this.guideEl.hidden = true);
      return;
    }
    let i = this.viewW, a = this.viewH, o2 = e4 > 44 && e4 < i - 44 && t > 44 && t < a - 44;
    if (o2 && !r2) {
      this.guideShown && (this.guideShown = false, this.guideEl.hidden = true);
      return;
    }
    if (this.guideShown || (this.guideShown = true, this.guideEl.hidden = false), r2 !== this.guideUnload && (this.guideUnload = r2, this.guideEl.classList.toggle(`unload`, r2)), o2 !== this.guideBob && (this.guideBob = o2, this.guideEl.classList.toggle(`bob`, o2)), o2) {
      this.placeGuide(
        `translate3d(${Math.round(e4)}px, ${Math.round(t - 40)}px, 0) translate(-50%, -100%) rotate(180deg)`
      );
      return;
    }
    let s = i / 2, c = a / 2, l = e4 - s, u = t - c;
    l === 0 && u === 0 && (u = -1);
    let d = Math.min((i / 2 - 44) / Math.abs(l), (a / 2 - 44) / Math.abs(u)), f = (Math.atan2(u, l) + Math.PI / 2).toFixed(3);
    this.placeGuide(
      `translate3d(${Math.round(s + l * d)}px, ${Math.round(c + u * d)}px, 0) translate(-50%, -50%) rotate(${f}rad)`
    );
  }
  placeGuide(e4) {
    e4 !== this.guideTransform && (this.guideTransform = e4, this.guideEl.style.transform = e4);
  }
  setUpgrades(e4, t, n, r2, i, a, o2) {
    let s = powerCost(e4), c = widthCost(t), l = packCost(n), u = strengthCost(r2), d = speedCost(i), f = r2 >= 10, p = i >= 4, m = Math.round(fullPackSpeed(r2) * 1e3) / 10, h = `${Number.isInteger(m) ? m.toFixed(0) : m.toFixed(1)}% when full`, g = `${Math.round(speedMult(i) * 100)}% speed`;
    this.fillUpgrade(this.powerBtn, this.powerFace, `Lv ${e4 + 1} \xB7 ${o2}`, `${formatNum(damageAt(e4))} dmg`, s, a >= s), this.fillUpgrade(this.widthBtn, this.widthFace, `Lv ${t + 1}`, `${widthAt(t).toFixed(1)} m`, c, a >= c), this.fillUpgrade(this.packBtn, this.packFace, `Lv ${n + 1}`, `${packSlotsAt(n)} blocks`, l, a >= l), this.fillUpgrade(this.strengthBtn, this.strengthFace, h, `${r2}/10`, u, !f && a >= u, f), this.fillUpgrade(this.speedBtn, this.speedFace, g, `${i}/4`, d, !p && a >= d, p);
  }
  fillUpgrade(e4, t, n, r2, i, a, o2 = false) {
    a !== t.lastReady && (t.lastReady = a, e4.classList.toggle(`ready`, a)), o2 !== t.lastMaxed && (t.lastMaxed = o2, e4.classList.toggle(`maxed`, o2)), n !== t.lastLevel && (t.lastLevel = n, t.level.textContent = n), r2 !== t.lastStat && (t.lastStat = r2, t.stat.textContent = r2);
    let s = o2 ? `MAX` : formatNum(i);
    s !== t.lastCost && (t.lastCost = s, t.cost.textContent = s);
  }
  flyCoins(e4, t, n) {
    if (this.hud.hidden) return;
    if (this.coinTargetDirty) {
      let e5 = this.coinIc.getBoundingClientRect();
      if (e5.width <= 0) return;
      this.coinTargetX = Math.round(e5.left + e5.width / 2), this.coinTargetY = Math.round(e5.top + e5.height / 2), this.coinTargetDirty = false;
    }
    let r2 = this.coinTargetX, i = this.coinTargetY, a = Math.min(n, vm - this.flying);
    if (a <= 0) return;
    let o2 = Math.round(e4), s = Math.round(t);
    for (let e5 = 0; e5 < a; e5++) {
      let t2 = this.flyPool.pop();
      t2 || (t2 = icon(`coin`, `ic fly-coin`), this.flyLayer.append(t2)), t2.style.visibility = `visible`, this.flying++;
      let n2 = Math.random() * Math.PI * 2, a2 = 30 + Math.random() * 50, c = Math.round(o2 + Math.cos(n2) * a2), l = Math.round(s + Math.sin(n2) * a2 * 0.7 - 30), u = 520 + Math.random() * 260 + e5 * 35, d = t2.animate(
        [
          {
            transform: `translate3d(${o2}px, ${s}px, 0) scale(0.3)`,
            opacity: 0
          },
          {
            transform: `translate3d(${c}px, ${l}px, 0) scale(1.15)`,
            opacity: 1,
            offset: 0.28
          },
          {
            transform: `translate3d(${r2}px, ${i}px, 0) scale(0.7)`,
            opacity: 1
          }
        ],
        {
          duration: u,
          easing: `cubic-bezier(0.45, 0, 0.7, 1)`,
          fill: `forwards`
        }
      ), f = t2;
      d.onfinish = () => {
        f.style.visibility = `hidden`, d.cancel(), this.flyPool.push(f), this.flying--, this.pulseCoins();
      };
    }
  }
  popup(e4, t, n, r2) {
    let i = this.popupPool.find((e5) => !e5.active);
    if (!i) {
      if (this.popupPool.length < _m) {
        let e5 = el(`div`, `popup`);
        this.popups.append(e5), i = {
          node: e5,
          anim: null,
          active: false,
          text: ``,
          color: ``
        }, this.popupPool.push(i);
      } else
        i = this.popupPool[this.popupCursor], this.popupCursor = (this.popupCursor + 1) % _m, i.anim && (i.anim.onfinish = null, i.anim.cancel(), i.anim = null);
    }
    i.active = true, i.text !== n && (i.text = n, i.node.textContent = n), i.color !== r2 && (i.color = r2, i.node.style.color = r2), i.node.style.visibility = `visible`;
    let a = Math.round(e4), o2 = Math.round(t), s = i.node.animate(
      [
        {
          opacity: 0,
          transform: `translate3d(${a}px, ${o2}px, 0) translateX(-50%) scale(0.4)`
        },
        {
          opacity: 1,
          transform: `translate3d(${a}px, ${o2 - 14}px, 0) translateX(-50%) scale(1.25)`,
          offset: 0.15
        },
        {
          transform: `translate3d(${a}px, ${o2 - 22}px, 0) translateX(-50%) scale(1)`,
          offset: 0.3
        },
        {
          opacity: 0,
          transform: `translate3d(${a}px, ${o2 - 80}px, 0) translateX(-50%) scale(0.95)`
        }
      ],
      {
        duration: 750,
        easing: `ease-out`,
        fill: `forwards`
      }
    );
    i.anim = s;
    let c = i;
    s.onfinish = () => {
      c.active = false, c.anim = null, c.node.style.visibility = `hidden`, s.cancel();
    };
  }
  setBuffs(e4) {
    if (e4.length !== 0 || this.buffEls.size !== 0) {
      this.liveBuffs.clear();
      for (let t of e4) {
        this.liveBuffs.add(t.key);
        let e5 = this.buffEls.get(t.key);
        if (!e5) {
          let n2 = el(`div`, `buff`);
          n2.style.setProperty(`--c`, t.color);
          let r3 = el(`i`, `buff-ic`, t.emoji), i2 = el(`b`), a = el(`span`, `buff-track`), o2 = el(`span`, `buff-bar`);
          a.append(o2), n2.append(r3, i2, a), this.buffsEl.append(n2), e5 = {
            root: n2,
            bar: o2,
            secs: i2,
            ratio: -1,
            secText: ``,
            ending: false
          }, this.buffEls.set(t.key, e5);
        }
        let n = Math.round(Math.max(0, Math.min(1, t.left / t.total)) * 1e3) / 1e3;
        n !== e5.ratio && (e5.ratio = n, e5.bar.style.transform = `scaleX(${n})`);
        let r2 = `${Math.ceil(t.left)}s`;
        r2 !== e5.secText && (e5.secText = r2, e5.secs.textContent = r2);
        let i = t.left < 2.5;
        i !== e5.ending && (e5.ending = i, e5.root.classList.toggle(`ending`, i));
      }
      for (let [e5, t] of this.buffEls) this.liveBuffs.has(e5) || (t.root.remove(), this.buffEls.delete(e5));
    }
  }
  banner(e4, t) {
    this.bannerAnim && this.bannerAnim.cancel(), this.bannerEl.textContent = e4, this.bannerEl.style.color = t, this.bannerAnim = this.bannerEl.animate(Sm, {
      duration: 1e3,
      easing: `cubic-bezier(0.2, 1.4, 0.4, 1)`
    });
  }
}, SKY_VERT = `
varying vec3 vDir;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vDir = w.xyz - cameraPosition;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`, SKY_FRAG = `
varying vec3 vDir;
uniform vec3 uSkyHorizon;
uniform vec3 uSkyTop;
void main() {
  float h = normalize(vDir).y;
  vec3 col = mix(uSkyHorizon, uSkyTop, smoothstep(-0.02, 0.45, h));
  col += vec3(1.0, 0.85, 0.45) * pow(max(0.0, dot(normalize(vDir), normalize(vec3(-0.45, 0.35, -0.4)))), 28.0);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`, MAX_DPR = typeof window < `u` && (window.matchMedia?.(`(pointer: coarse)`).matches ?? false) ? 1.5 : 2, Nm = [`turbo`, `mega`, `rainbow`], Pm = 0.085, Fm = 0.05, Game = class e3 {
  static current = null;
  canvas;
  renderer;
  scene = new THREE.Scene();
  camera;
  rig;
  uniforms = fieldUniforms();
  field;
  yard;
  scenery = new Scenery();
  hero = new Hero();
  saw = new Saw();
  clips;
  sparks;
  rings = new RingBursts();
  toss = new BaleToss();
  pickups = new Pickups();
  picked = [];
  buffs = {
    turbo: 0,
    mega: 0,
    rainbow: 0
  };
  buffEntries = {
    turbo: {
      key: `turbo`,
      emoji: BOOSTERS.turbo.emoji,
      left: 0,
      total: BOOSTERS.turbo.seconds,
      color: BOOSTERS.turbo.color
    },
    mega: {
      key: `mega`,
      emoji: BOOSTERS.mega.emoji,
      left: 0,
      total: BOOSTERS.mega.seconds,
      color: BOOSTERS.mega.color
    },
    rainbow: {
      key: `rainbow`,
      emoji: BOOSTERS.rainbow.emoji,
      left: 0,
      total: BOOSTERS.rainbow.seconds,
      color: BOOSTERS.rainbow.color
    }
  };
  buffList = [];
  buffsShown = false;
  nextBuffHud = 0;
  skyMat;
  sky;
  events = new CutEvents();
  input;
  audio = new MowerAudio();
  platform;
  hud;
  save;
  mode = `title`;
  level = buildLevel(0);
  levelTime = 0;
  clearing = false;
  lastShake = -10;
  time = 0;
  last = 0;
  x = 0;
  z = 0;
  yaw = 0.15;
  speed = 0;
  cap = 1 / 0;
  meter = 0;
  sinceCut = 10;
  tier = 0;
  shock = 0;
  shockX = 0;
  shockZ = 0;
  nextZone = 0;
  cargo = 0;
  purse = 0;
  baleTypes = [];
  fullAnnounced = false;
  unloadT = 0;
  unloadN = 0;
  unloadNext = 0;
  unloadGoal = 0;
  unloadCredited = 0;
  pendingSellCoins = 0;
  nextSellPopup = 0;
  boostUntil = 0;
  boostWas = false;
  lastBoostNag = false;
  adLock = false;
  hostPaused = false;
  windowBlurred = false;
  contextLost = false;
  autoPaused = false;
  lastClunk = 0;
  nextHunt = 0;
  huntX = 0;
  huntZ = 0;
  huntOk = false;
  lastPackUsed = -1;
  lastPackSlots = -1;
  lastPackFull = false;
  lastProgressLevel = -1;
  lastProgressRatio = -1;
  lastZoneKey = ``;
  lastUpgradeKey = ``;
  packPinShown = false;
  guideShown = false;
  heroMotion = {
    input: 0,
    speed: 0,
    effort: 0,
    turn: 0
  };
  back = new THREE.Vector3();
  pos = new THREE.Vector3();
  confettiColors = [`#ff5a7a`, `#ffe14a`, `#7dff6a`, `#4fdcff`, `#c98bff`, `#fffdf6`].map((e4) => new THREE.Color(e4));
  proj = new THREE.Vector3();
  tipColors = GRASS_TYPES.map((e4) => new THREE.Color(e4.tip));
  baseColors = GRASS_TYPES.map((e4) => new THREE.Color(e4.base));
  width = 1;
  height = 1;
  sized = false;
  stopped = false;
  onResize = () => this.resize();
  onHide = () => {
    document.hidden ? (this.save.flush(), this.mode === `playing` && !this.adLock && (this.autoPaused = true, this.pause(true))) : (document.hasFocus() && (this.windowBlurred = false), this.maybeResumeAutoPause()), this.syncAudio();
  };
  onBlur = () => {
    this.windowBlurred = true, this.input.release(), this.syncAudio();
  };
  onFocus = () => {
    this.windowBlurred = false, this.maybeResumeAutoPause(), this.syncAudio();
  };
  onContextLost = (e4) => {
    e4.preventDefault(), this.contextLost = true, this.save.flush(), this.mode === `playing` && !this.adLock && (this.autoPaused = true, this.pause(true)), this.syncAudio();
  };
  onContextRestored = () => {
    this.contextLost = false, this.sized = false, this.resize(), this.maybeResumeAutoPause(), this.syncAudio();
  };
  onPageHide = (e4) => {
    e4.persisted || this.stop();
  };
  constructor(t, n) {
    e3.current?.stop(), this.canvas = t, this.renderer = new THREE.WebGLRenderer({
      canvas: t,
      antialias: true,
      powerPreference: `high-performance`,
      stencil: false
    }), e3.current = this, this.renderer.shadowMap.enabled = false, this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR)), this.renderer.setClearColor(`#8fd8ff`), this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 800), this.rig = new CameraRig(this.camera), this.field = new GrassField(this.uniforms, 3, 2), this.yard = new YardProps(), this.clips = new ClipParticles(1600, this.uniforms.uLightDir.value), this.sparks = new SparkParticles(500), this.scene.fog = new THREE.Fog(this.uniforms.uFogColor.value, 36, 120), this.scene.add(
      this.field.group,
      this.yard.group,
      this.scenery.group,
      this.hero.root,
      this.clips.mesh,
      this.sparks.mesh,
      this.rings.group,
      this.toss.group,
      this.pickups.root
    ), this.hero.tilt.add(this.saw.group), this.addSky(), this.addLights(), this.platform = offlinePlatform(), this.platform.loadingStart(), this.save = new SaveFile(safeStorage()), this.hud = new Hud(n, {
      play: () => this.play(),
      pause: () => this.pause(),
      resume: () => this.play(),
      reset: () => this.reset(),
      mute: () => this.toggleMute(),
      upgradePower: () => this.upgrade(`power`),
      upgradeWidth: () => this.upgrade(`width`),
      upgradePack: () => this.upgrade(`pack`),
      upgradeStrength: () => this.upgrade(`strength`),
      upgradeSpeed: () => this.upgrade(`speed`),
      watchBoostAd: () => void this.watchBoostAd(),
      openMap: () => this.openMap(),
      closeMap: () => this.closeMap(),
      pickLevel: (e4) => this.pickLevel(e4),
      nextLevel: () => void this.nextLevel(),
      toggleShake: () => this.toggleShake()
    }), this.hud.setBoostVisible(this.platform.hasRewardedAds), this.input = new PlayerInput(t, n), this.input.onAction = (e4) => {
      this.adLock || this.hostPaused || this.contextLost || (this.audio.unlock(), e4 === `confirm` && this.mode !== `playing` ? this.mode === `cleared` ? this.nextLevel() : this.mode !== `map` && this.play() : e4 === `pause` ? this.mode === `playing` ? this.pause() : this.mode === `paused` ? this.play() : (this.mode === `map` || this.mode === `cleared`) && this.closeMap() : e4 === `mute` ? this.toggleMute() : e4 === `upgradePower` && this.mode === `playing` ? this.upgrade(`power`) : e4 === `upgradeWidth` && this.mode === `playing` ? this.upgrade(`width`) : e4 === `upgradePack` && this.mode === `playing` ? this.upgrade(`pack`) : e4 === `upgradeStrength` && this.mode === `playing` ? this.upgrade(`strength`) : e4 === `upgradeSpeed` && this.mode === `playing` && this.upgrade(`speed`));
    }, this.resize(), this.applySave(), window.addEventListener(`resize`, this.onResize), document.addEventListener(`visibilitychange`, this.onHide), window.addEventListener(`blur`, this.onBlur), window.addEventListener(`focus`, this.onFocus), window.addEventListener(`pagehide`, this.onPageHide), this.canvas.addEventListener(`webglcontextlost`, this.onContextLost), this.canvas.addEventListener(`webglcontextrestored`, this.onContextRestored), this.renderer.setAnimationLoop((e4) => this.frame(e4));
  }
  stop() {
    this.stopped || (this.stopped = true, this.renderer.setAnimationLoop(null), window.removeEventListener(`resize`, this.onResize), document.removeEventListener(`visibilitychange`, this.onHide), window.removeEventListener(`blur`, this.onBlur), window.removeEventListener(`focus`, this.onFocus), window.removeEventListener(`pagehide`, this.onPageHide), this.canvas.removeEventListener(`webglcontextlost`, this.onContextLost), this.canvas.removeEventListener(`webglcontextrestored`, this.onContextRestored), this.audio.close(), this.renderer.dispose(), e3.current === this && (e3.current = null));
  }
  async start() {
    await this.platform.init();
    let e4 = this.platform.storage;
    e4 && (this.save.flush(), this.save = new SaveFile(e4), this.applySave()), this.hud.setBoostVisible(this.platform.hasRewardedAds), this.platform.onHostMute(() => this.syncAudio()), this.platform.onHostPause((e5) => this.setHostPaused(e5)), this.syncAudio(), this.platform.loadingStop();
  }
  debug(e4) {
    if (e4 === `rich`) this.save.data.coins += 5e3, this.refreshHud();
    else if (e4 === `map`) this.openMap();
    else if (e4 === `clear`) this.completeLevel();
    else if (e4 === `pause`) this.pause();
    else if (e4.startsWith(`lv:`)) this.beginLevel(Number(e4.slice(3)), true);
    else if (e4 === `onpad`) this.x = this.level.unload.x, this.z = this.level.unload.z;
    else if (e4 === `boost`) {
      let e5 = this.pickups.nearest(this.x, this.z);
      e5 && (this.x = e5.x, this.z = e5.z + 3);
    } else e4 === `pad` && (this.x = this.level.unload.x, this.z = this.level.unload.z + 6);
  }
  addLights() {
    this.scene.add(new THREE.HemisphereLight(`#fff8ea`, `#3eaf55`, 1.05));
    let e4 = new THREE.DirectionalLight(`#fff6d8`, 1.45);
    e4.position.set(-8, 14, -6), this.scene.add(e4);
  }
  addSky() {
    this.skyMat = new THREE.ShaderMaterial({
      name: `Sky`,
      side: 1,
      depthWrite: false,
      uniforms: {
        uSkyTop: {
          value: new THREE.Color(`#5cb8ff`)
        },
        uSkyHorizon: {
          value: new THREE.Color(`#ffe9c4`)
        }
      },
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG
    });
    let e4 = new THREE.Mesh(new THREE.SphereGeometry(500, 20, 12), this.skyMat);
    e4.frustumCulled = false, this.sky = e4, this.scene.add(e4);
  }
  resize() {
    let e4 = window.innerWidth, t = Math.max(1, window.innerHeight), n = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    this.sized && e4 === this.width && t === this.height && n === this.renderer.getPixelRatio() || (this.sized = true, this.width = e4, this.height = t, this.renderer.getPixelRatio() !== n && this.renderer.setPixelRatio(n), this.renderer.setSize(e4, t, false), this.hud.setView(e4, t));
  }
  applySave() {
    let e4 = this.save.data;
    this.speed = 0, this.meter = 0, this.tier = 0, this.saw.setLevels(e4.powerLevel, e4.widthLevel, false), this.rig.setShakeEnabled(e4.shake), this.syncAudio(), this.hud.setShake(e4.shake), this.hud.setCoins(e4.coins), this.syncUpgrades(true), this.syncPack(true), this.beginLevel(e4.level, false), this.mode = `title`, this.input.enabled = false, this.rig.setTitleMode(true, true), this.hud.showTitle(this.titleInfo());
  }
  titleInfo() {
    let e4 = this.save.data;
    return {
      level: this.level.number,
      name: this.level.name,
      stars: e4.stars[this.level.index] ?? 0,
      coins: e4.coins,
      returning: e4.coins > 0 || e4.totalCut > 0
    };
  }
  beginLevel(e4, t) {
    let n = buildLevel(e4);
    this.level = n, this.save.data.level = e4, this.levelTime = 0, this.clearing = false, this.meter = 0, this.tier = 0, this.speed = 0, this.pendingSellCoins = 0, this.nextSellPopup = 0, this.applyLook(n), this.field.loadLayout(n, this.time), this.clearBuffs(), this.pickups.place(n, BOOSTER_RULES.perYard), this.yard.build(n), this.scenery.build(n), this.x = n.spawn.x, this.z = n.spawn.z, this.yaw = t ? Math.PI : 0, this.placeHero(), this.frameCamera(0.016), this.hud.setCombo(``), this.syncProgress(n.number, 0, true), this.syncZone(true), this.save.markDirty(), t && this.hud.banner(`YARD ${n.number}`, `#ffffff`), t && (this.autoPaused = false, this.mode = `playing`, this.input.enabled = true, this.rig.setTitleMode(false), this.hud.showPlaying(), this.platform.gameplayStart());
  }
  play() {
    if (this.adLock || this.hostPaused || this.contextLost || this.mode === `playing`) return;
    this.autoPaused = false, this.audio.unlock(), this.audio.click();
    let e4 = this.mode === `title`;
    this.field.mowable > 0 && this.field.standing === 0 ? this.beginLevel(this.save.data.level, true) : (e4 && (this.yaw = Math.PI, this.hud.banner(`YARD ${this.level.number}`, `#ffffff`)), this.mode = `playing`, this.input.enabled = true, this.rig.setTitleMode(false), this.hud.showPlaying(), this.refreshHud(), this.platform.gameplayStart());
  }
  pause(e4 = false) {
    this.mode === `playing` && (e4 || (this.autoPaused = false, this.audio.click()), this.mode = `paused`, this.input.enabled = false, this.input.release(), this.hud.showPause(), this.save.flush(), this.platform.gameplayStop());
  }
  maybeResumeAutoPause() {
    this.autoPaused && this.mode === `paused` && (document.hidden || this.hostPaused || this.contextLost || this.adLock || (this.autoPaused = false, this.mode = `playing`, this.input.enabled = true, this.rig.setTitleMode(false), this.hud.showPlaying(), this.refreshHud(), this.platform.gameplayStart()));
  }
  setHostPaused(e4) {
    this.hostPaused !== e4 && (this.hostPaused = e4, e4 ? (this.save.flush(), this.mode === `playing` && !this.adLock && (this.autoPaused = true, this.pause(true))) : this.maybeResumeAutoPause(), this.syncAudio());
  }
  reset() {
    this.adLock || (this.autoPaused = false, this.audio.unlock(), this.audio.click(), this.save.reset(), this.speed = 0, this.meter = 0, this.tier = 0, this.clearBuffs(), this.saw.setLevels(0, 0, false), this.rig.setShakeEnabled(this.save.data.shake), this.hud.setShake(this.save.data.shake), this.cargo = 0, this.purse = 0, this.boostUntil = 0, this.boostWas = false, this.lastBoostNag = false, this.pendingSellCoins = 0, this.nextSellPopup = 0, this.baleTypes.length = 0, this.fullAnnounced = false, this.hero.setBales(this.baleTypes), this.hud.setCoins(0), this.hud.setCombo(``), this.syncPack(true), this.hud.setBoost(0, false), this.syncUpgrades(true), this.beginLevel(0, false), this.mode = `title`, this.input.enabled = false, this.input.release(), this.rig.setTitleMode(true), this.hud.showTitle(this.titleInfo()), this.platform.gameplayStop());
  }
  async nextLevel() {
    if (this.adLock) return;
    this.audio.unlock(), this.audio.click();
    let e4 = this.save.data.level + 1;
    this.beginLevel(e4, true), this.save.flush();
  }
  openMap() {
    if (this.adLock) return;
    this.autoPaused = false, this.audio.unlock(), this.audio.click(), this.mode === `playing` && (this.input.release(), this.platform.gameplayStop());
    let e4 = this.save.data, t = mapTileCount(e4.level, e4.stars), n = [];
    for (let r2 = 0; r2 < t; r2++) {
      let t2 = buildLevel(r2), i = e4.stars[r2] ?? 0;
      n.push({
        index: r2,
        number: t2.number,
        name: t2.name,
        stars: i,
        locked: r2 > 0 && (e4.stars[r2 - 1] ?? 0) <= 0,
        current: r2 === this.level.index,
        theme: t2.theme
      });
    }
    this.hud.showMap(n), this.mode = `map`, this.input.enabled = false;
  }
  closeMap() {
    this.audio.click(), this.mode = `title`, this.input.enabled = false, this.yaw = 0, this.rig.setTitleMode(true), this.hud.showTitle(this.titleInfo());
  }
  pickLevel(e4) {
    this.adLock || (e4 > 0 && (this.save.data.stars[e4 - 1] ?? 0) <= 0 ? this.audio.deny() : (this.audio.unlock(), this.audio.click(), this.beginLevel(e4, true), this.save.flush()));
  }
  toggleShake() {
    this.audio.unlock(), this.save.data.shake = !this.save.data.shake, this.rig.setShakeEnabled(this.save.data.shake), this.hud.setShake(this.save.data.shake), this.save.markDirty(), this.save.flush(), this.audio.click();
  }
  toggleMute() {
    this.platform.hostMuted || (this.audio.unlock(), this.save.data.muted = !this.save.data.muted, this.save.markDirty(), this.save.flush(), this.syncAudio(), this.save.data.muted || this.audio.click());
  }
  syncAudio() {
    let e4 = this.save.data.muted || this.platform.hostMuted, t = document.hidden || this.windowBlurred || this.hostPaused || this.adLock || this.contextLost;
    this.audio.setMuted(e4), this.audio.setSuspended(t), this.hud.setMuted(e4);
  }
  upgrade(e4) {
    this.audio.unlock();
    let t = this.save.data;
    if (e4 === `strength` && t.strengthLevel >= 10 || e4 === `speed` && t.speedLevel >= 4) {
      this.audio.deny();
      return;
    }
    let n = e4 === `power` ? t.powerLevel : e4 === `width` ? t.widthLevel : e4 === `pack` ? t.packLevel : e4 === `strength` ? t.strengthLevel : t.speedLevel, r2 = e4 === `power` ? powerCost(n) : e4 === `width` ? widthCost(n) : e4 === `pack` ? packCost(n) : e4 === `strength` ? strengthCost(n) : speedCost(n);
    if (t.coins < r2) {
      this.audio.deny();
      return;
    }
    let i = tierOf(t.powerLevel);
    t.coins -= r2, e4 === `power` ? t.powerLevel += 1 : e4 === `width` ? t.widthLevel += 1 : e4 === `pack` ? t.packLevel += 1 : e4 === `strength` ? t.strengthLevel += 1 : t.speedLevel += 1, this.fullAnnounced = this.isPackFull(), this.saw.setLevels(t.powerLevel, t.widthLevel, true), this.save.markDirty(), this.save.flush(), this.audio.upgrade(), this.hero.jump(), t.shake && this.rig.shake(0.4), this.shock = 0.65, this.shockX = this.x, this.shockZ = this.z, this.rings.spawn(this.x, this.z, 2.5 + this.saw.width * 0.35, 0.55, `#fff3a0`), this.events.reset(), this.cargo < this.packValueNow() && (this.field.applyBlast(
      this.time,
      this.x,
      this.z,
      2.2 + this.saw.width * 0.2,
      damageAt(t.powerLevel) * 4,
      this.events
    ), this.spawnDebris(this.events), this.collect(this.events, this.comboMultiplier())), this.field.flush(), this.refreshHud(), this.afterCuts(), e4 === `power` && tierOf(t.powerLevel) > i && this.platform.happytime();
  }
  syncUpgrades(e4 = false) {
    let t = this.save.data, n = `${t.powerLevel}|${t.widthLevel}|${t.packLevel}|${t.strengthLevel}|${t.speedLevel}|${t.coins}|${this.saw.tierName}`;
    (e4 || n !== this.lastUpgradeKey) && (this.lastUpgradeKey = n, this.hud.setUpgrades(
      t.powerLevel,
      t.widthLevel,
      t.packLevel,
      t.strengthLevel,
      t.speedLevel,
      t.coins,
      this.saw.tierName
    ));
  }
  syncZone(e4 = false) {
    let t = damageAt(this.save.data.powerLevel), n = `${this.level.toughest}|${t}|${this.level.hpScale}`;
    (e4 || n !== this.lastZoneKey) && (this.lastZoneKey = n, this.hud.setZone(GRASS_TYPES[this.level.toughest], t, this.level.hpScale));
  }
  syncProgress(e4, t, n = false) {
    (n || e4 !== this.lastProgressLevel || t !== this.lastProgressRatio) && (this.lastProgressLevel = e4, this.lastProgressRatio = t, this.hud.setProgress(e4, t));
  }
  refreshHud() {
    let e4 = this.save.data;
    this.hud.setCoins(e4.coins), this.syncUpgrades(), this.syncPack(), this.syncZone(), this.syncProgress(this.level.number, this.field.mowedRatio);
  }
  frame(e4) {
    if (this.stopped || this.contextLost) return;
    let t = Math.min(0.05, this.last ? Math.max(0, (e4 - this.last) / 1e3) : 0);
    this.last = e4, this.time += t, this.uniforms.uTime.value = this.time, this.mode === `playing` && !this.adLock ? this.simulate(t) : this.idle(t), this.mode === `playing` && this.tickBoost(), this.decor(t), this.placeHero(), this.frameCamera(t), this.yard.update(this.time), this.scenery.update(this.time), this.guide(), this.field.focusOn(this.x, this.z), this.field.update(this.time), this.field.flush(), this.clips.setTime(this.time), this.sparks.setTime(this.time), this.clips.flush(), this.sparks.flush(), this.rings.update(t), this.toss.update(t), this.pickups.update(t, this.time), this.audio.update(), this.mode === `playing` && this.save.autosave(e4 / 1e3), this.renderer.render(this.scene, this.camera);
  }
  simulate(e4) {
    this.input.update();
    let t = this.input.moveX, n = -this.input.moveY, r2 = Math.min(1, Math.hypot(t, n)), i = 0;
    if (r2 > 0.05) {
      let r3 = Math.atan2(t, n) - this.yaw;
      r3 = Math.atan2(Math.sin(r3), Math.cos(r3));
      let a2 = Math.min(1, Math.max(0, (this.saw.width - 2.6) / 8)), o3 = DRIVE.turnRate + (DRIVE.turnRateWide - DRIVE.turnRate) * a2, s2 = Math.min(Math.abs(r3), o3 * e4);
      i = Math.sign(r3) * s2, this.yaw += i;
    }
    let a = Math.sin(this.yaw), o2 = Math.cos(this.yaw), s = this.isPackFull(), c = DRIVE.speed * speedMult(this.save.data.speedLevel), l = this.buffs.turbo > 0 ? BOOSTER_RULES.turboSpeed : 1, u = (s ? c * fullPackSpeed(this.save.data.strengthLevel) : c) * l * r2;
    this.speed = u > this.speed ? Math.min(u, this.speed + DRIVE.accel * e4) : Math.max(u, this.speed - DRIVE.decel * e4), this.events.reset();
    let d = this.saw.width / 2, f = this.x + a * SAW.forward, p = this.z + o2 * SAW.forward, m = false;
    s ? r2 > 0.05 && !onPad(this.x, this.z, this.level.unload) && this.field.touchesGrass(f, p, a, o2, d) && (m = true, this.time - this.lastClunk > 0.45 && (this.lastClunk = this.time, this.audio.clunk(), this.hero.bounce(-3.2))) : this.field.applySaw(
      this.time,
      f,
      p,
      a,
      o2,
      d,
      damageAt(this.save.data.powerLevel) * (this.buffs.turbo > 0 ? BOOSTER_RULES.turboDamage : 1),
      this.events
    ), this.cap = this.events.speedCap;
    let h = this.speed, g = +!!m;
    !m && r2 > 0.05 && this.cap < h && (h = Math.max(SAW.minPushSpeed, this.cap), g = 1 - h / Math.max(u, 0.01)), r2 < 0.05 && (h = 0), this.x += a * h * e4, this.z += o2 * h * e4;
    let _ = collide(this.level, this.x, this.z);
    this.x = _.x, this.z = _.z, this.levelTime += e4;
    let v = this.updateCombo(e4);
    this.collect(this.events, v), this.spawnDebris(this.events), this.tryUnload(e4), this.tickBuffs(e4), this.grabBoosters(a, o2), this.heroMotion.input = r2, this.heroMotion.speed = h / DRIVE.speed, this.heroMotion.effort = g, this.heroMotion.turn = i / Math.max(e4, 1e-4), this.hero.update(e4, this.time, this.heroMotion), this.saw.update(e4, this.time, g, h, s), this.feel(), this.afterCuts(), this.time > this.nextZone && (this.nextZone = this.time + 0.35, this.refreshHud());
  }
  idle(e4) {
    this.input.update(), this.heroMotion.input = 0, this.heroMotion.speed = 0, this.heroMotion.effort = 0, this.heroMotion.turn = 0, this.hero.update(e4, this.time, this.heroMotion), this.saw.update(e4, this.time, 0, 0);
  }
  updateCombo(e4) {
    let t = this.tier;
    if (this.events.totalCuts > 0) {
      this.sinceCut = 0;
      let t2 = e4 / COMBO.fillSeconds;
      for (let e5 = 1; e5 < TYPE_COUNT; e5++) t2 += this.events.cutsByType[e5] * COMBO.toughBonus;
      this.meter = Math.min(1, this.meter + t2);
    } else
      this.sinceCut += e4, this.sinceCut > COMBO.graceSeconds && (this.meter = Math.max(0, this.meter - COMBO.drainPerSecond * e4));
    let n = 0;
    for (let e5 = 0; e5 < COMBO.tiers.length; e5++) this.meter >= COMBO.tiers[e5].at && (n = e5);
    this.tier = n;
    let r2 = COMBO.tiers[n];
    return n !== t && this.hud.setCombo(r2.label ? `x${r2.mult}` : ``), n > t && r2.label && this.hud.banner(r2.label, `#fffdf2`), r2.mult > this.save.data.bestMultiplier && (this.save.data.bestMultiplier = r2.mult), r2.mult;
  }
  collect(e4, t) {
    if (e4.totalCuts === 0) {
      e4.totalHits > 0 && e4.resistType >= 0 && this.audio.grind(GRASS_TYPES[e4.resistType].note);
      return;
    }
    let n = 0, r2 = 0, i = 0, a = 0;
    for (let o3 = 0; o3 < TYPE_COUNT; o3++) {
      let s2 = e4.cutsByType[o3];
      if (!s2) continue;
      let c2 = GRASS_TYPES[o3];
      n += Math.round(s2 * c2.carry * t), r2 += Math.round(
        s2 * c2.value * this.level.coinScale * t * (this.buffs.rainbow > 0 ? BOOSTER_RULES.rainbowCoins : 1)
      ), this.save.data.discovered[o3] = true, s2 >= a && (i = o3, a = s2);
    }
    this.save.data.totalCut += e4.totalCuts, this.save.markDirty(), this.audio.cut(GRASS_TYPES[i].note, a);
    let o2 = this.packValueNow(), s = o2 - this.cargo;
    if (s <= 0) {
      this.noteFull();
      return;
    }
    let c = Math.min(s, n);
    this.cargo += c, this.purse += c >= n || n <= 0 ? r2 : Math.round(r2 * c / n);
    let l = balesFor(this.cargo);
    for (; this.baleTypes.length < l; ) this.baleTypes.push(i);
    this.hero.setBales(this.baleTypes), this.cargo >= o2 ? this.noteFull() : (this.fullAnnounced = false, this.syncPack());
  }
  clearBuffs() {
    this.buffs.turbo = 0, this.buffs.mega = 0, this.buffs.rainbow = 0, this.buffList.length = 0, this.nextBuffHud = 0, this.saw.setWidthMult(1), this.hud.setBuffs(this.buffList), this.buffsShown = false;
  }
  tickBuffs(e4, t = false) {
    let n = false, r2 = t;
    for (let t2 = 0; t2 < Nm.length; t2++) {
      let i = Nm[t2], a = this.buffs[i];
      if (a <= 0) continue;
      let o2 = Math.max(0, a - e4);
      this.buffs[i] = o2, o2 > 0 ? n = true : (r2 = true, i === `mega` && this.saw.setWidthMult(1));
    }
    if ((n || this.buffsShown) && (this.buffsShown !== n && (r2 = true), this.buffsShown = n, !(!r2 && this.time < this.nextBuffHud))) {
      this.nextBuffHud = this.time + Fm, this.buffList.length = 0;
      for (let e5 = 0; e5 < Nm.length; e5++) {
        let t2 = Nm[e5], n2 = this.buffs[t2];
        if (n2 <= 0) continue;
        let r3 = this.buffEntries[t2];
        r3.left = n2, this.buffList.push(r3);
      }
      this.hud.setBuffs(this.buffList);
    }
  }
  grabBoosters(e4, t) {
    let n = this.saw.width / 2, r2 = this.x + e4 * SAW.forward, i = this.z + t * SAW.forward, a = t, o2 = -e4;
    this.pickups.collect(this.x, this.z, r2 - a * n, i - o2 * n, r2 + a * n, i + o2 * n, this.picked);
    for (let e5 of this.picked) this.trigger(e5.kind, e5.x, e5.z);
  }
  trigger(e4, t, n) {
    let r2 = BOOSTERS[e4], i = this.save.data;
    if (this.hud.banner(r2.name, r2.color), e4 === `bomb` ? this.audio.bomb() : this.audio.booster(), this.hero.jump(), this.rings.spawn(t, n, 3.2, 0.6, r2.color), this.project(t, 2.4, n) && this.hud.popup(this.proj.x, this.proj.y, r2.hint, r2.color), e4 === `turbo` || e4 === `mega` || e4 === `rainbow`) {
      this.buffs[e4] = r2.seconds, e4 === `mega` && this.saw.setWidthMult(BOOSTER_RULES.megaWidth), this.buffsShown = true, this.tickBuffs(0, true);
      return;
    }
    if (e4 === `bomb`) {
      i.shake && this.rig.shake(0.4), this.shock = 0.65, this.shockX = t, this.shockZ = n, this.rings.spawn(t, n, BOOSTER_RULES.bombRadius + 1.5, 0.7, `#ffe14a`), this.events.reset(), this.field.applyBlast(this.time, t, n, BOOSTER_RULES.bombRadius, 1e6, this.events), this.spawnDebris(this.events), this.collect(this.events, this.comboMultiplier()), this.field.flush(), this.afterCuts();
      return;
    }
    this.cargo <= 0 ? (i.coins += 25, i.totalCoins += 25) : (i.coins += this.purse, i.totalCoins += this.purse);
    let a = this.cargo <= 0 ? 25 : this.purse;
    this.back.set(this.x, 1.45, this.z);
    for (let e5 = 0; e5 < Math.min(6, this.baleTypes.length); e5++)
      this.toss.launch(
        this.back,
        this.x + (Math.random() - 0.5) * 3,
        this.z + (Math.random() - 0.5) * 3,
        this.baleTypes[e5]
      );
    this.cargo = 0, this.purse = 0, this.baleTypes.length = 0, this.resetUnload(), this.hero.setBales(this.baleTypes), this.fullAnnounced = false, this.audio.coin(1.4), this.project(this.x, 2.2, this.z) && (this.hud.popup(this.proj.x, this.proj.y - 40, `+${a}`, `#ffe14a`), this.hud.flyCoins(this.proj.x, this.proj.y, 5)), this.save.markDirty(), this.hud.setCoins(i.coins), this.refreshHud(), this.syncPack();
  }
  noteFull() {
    this.syncPack(), this.fullAnnounced || (this.fullAnnounced = true, this.hud.banner(`FULL`, `#ff4d6a`), this.audio.deny());
  }
  resetUnload() {
    this.unloadT = 0, this.unloadN = 0, this.unloadNext = 0, this.unloadGoal = 0, this.unloadCredited = 0, this.pendingSellCoins = 0, this.nextSellPopup = 0;
  }
  blockTime(e4, t) {
    return 2 * (e4 + 1) * (t - e4 / 2) / (t * (t + 1));
  }
  boostLeft() {
    if (this.boostUntil === 0) return 0;
    let e4 = this.boostUntil - Date.now();
    return e4 <= 0 ? (this.boostUntil = 0, 0) : e4;
  }
  packSlotsNow() {
    let e4 = packSlotsAt(this.save.data.packLevel);
    return this.boostLeft() > 0 ? e4 * 3 : e4;
  }
  packValueNow() {
    return this.packSlotsNow() * 25;
  }
  isPackFull() {
    return this.cargo > 0 && this.cargo >= this.packValueNow();
  }
  tickBoost() {
    let e4 = this.boostLeft();
    if (this.boostWas && e4 <= 0) {
      this.boostWas = false, this.isPackFull() ? this.noteFull() : (this.fullAnnounced = false, this.syncPack());
      return;
    }
    if (e4 > 0) {
      this.boostWas = true, this.lastBoostNag = false, this.hud.setBoost(e4, false);
      return;
    }
    let t = this.isPackFull();
    t !== this.lastBoostNag && (this.lastBoostNag = t, this.hud.setBoost(0, t));
  }
  async watchBoostAd() {
    if (!this.platform.hasRewardedAds || this.adLock || this.boostLeft() > 0 || this.mode !== `playing`)
      return;
    this.adLock = true, this.input.enabled = false, this.input.release(), this.syncAudio(), this.platform.gameplayStop();
    let e4 = false;
    try {
      e4 = await this.platform.showRewardedAd();
    } catch {
      e4 = false;
    }
    this.adLock = false, this.syncAudio(), this.stopped || (this.mode === `playing` && (document.hidden || this.hostPaused || this.contextLost ? (this.autoPaused = true, this.pause(true)) : (this.input.enabled = true, this.platform.gameplayStart())), e4 && (this.mode === `playing` || this.autoPaused) && (this.boostUntil = Date.now() + BOOST_MS, this.boostWas = true, this.fullAnnounced = false, this.syncPack()));
  }
  syncPack(e4 = false) {
    let t = this.packSlotsNow(), n = Math.min(t, Math.ceil(this.cargo / 25)), r2 = this.isPackFull();
    (e4 || n !== this.lastPackUsed || t !== this.lastPackSlots || r2 !== this.lastPackFull) && (this.lastPackUsed = n, this.lastPackSlots = t, this.lastPackFull = r2, this.hud.setPack(n, t, r2));
    let i = this.boostLeft(), a = i <= 0 && r2;
    (e4 || i > 0 || a !== this.lastBoostNag) && (this.lastBoostNag = a, this.hud.setBoost(i, a));
  }
  flushSellPopup(e4, t) {
    let n = this.pendingSellCoins;
    n <= 0 || (this.pendingSellCoins = 0, this.nextSellPopup = this.time + Pm, this.project(e4, 1.8, t) && (this.hud.popup(this.proj.x, this.proj.y, `+${n}`, `#ffe14a`), this.hud.flyCoins(this.proj.x, this.proj.y, Math.min(4, 1 + Math.floor(Math.log2(1 + n))))), this.syncUpgrades());
  }
  tryUnload(e4) {
    let t = this.level.unload;
    if (this.cargo <= 0 || !onPad(this.x, this.z, t)) {
      this.pendingSellCoins > 0 && this.flushSellPopup(t.x, t.z), this.resetUnload();
      return;
    }
    this.unloadN === 0 && (this.unloadGoal = this.cargo, this.unloadN = Math.ceil(this.cargo / 25), this.unloadNext = 0, this.unloadCredited = 0, this.unloadT = 0), this.unloadT = Math.min(1, this.unloadT + e4);
    let n = this.unloadN, r2 = 0;
    for (; this.unloadNext < n && (this.unloadT >= 1 || this.blockTime(this.unloadNext, n) <= this.unloadT + 1e-8); ) {
      let e5 = Math.min(25, this.unloadGoal - this.unloadCredited, this.cargo);
      if (e5 <= 0) break;
      let t2 = this.cargo === e5 ? this.purse : Math.floor(this.purse * e5 / this.cargo);
      this.cargo -= e5, this.purse -= t2, this.unloadCredited += e5, r2 += t2, this.unloadNext++;
    }
    if (r2 <= 0) {
      this.pendingSellCoins > 0 && this.time >= this.nextSellPopup && this.flushSellPopup(t.x, t.z);
      return;
    }
    let i = Math.sin(this.yaw), a = Math.cos(this.yaw);
    this.back.set(this.x - i * 0.35, 1.45, this.z - a * 0.35);
    let o2 = balesFor(this.cargo), s = this.baleTypes.length - o2, c = Math.min(4, Math.max(0, s));
    for (let e5 = 0; e5 < c; e5++) this.toss.launch(this.back, t.x, t.z, this.baleTypes.pop() ?? 0);
    this.baleTypes.length > o2 && (this.baleTypes.length = o2);
    let l = this.save.data;
    l.coins += r2, l.totalCoins += r2, this.save.markDirty(), this.audio.coin(1 + this.unloadT * 0.45), this.pendingSellCoins += r2;
    let u = this.unloadNext >= n || this.cargo <= 0;
    (u || this.time >= this.nextSellPopup) && this.flushSellPopup(t.x, t.z), this.fullAnnounced = false, this.hero.setBales(this.baleTypes), this.hud.setCoins(l.coins), this.syncPack(), u && this.resetUnload();
  }
  applyLook(e4) {
    let t = THEMES[e4.theme], n = this.scene.fog;
    n.color.set(t.fog), n.near = t.fogNear, n.far = t.fogFar, this.uniforms.uFogColor.value.set(t.fog), this.uniforms.uFog.value.set(t.fogNear, t.fogFar), this.skyMat.uniforms.uSkyTop.value.set(t.skyTop), this.skyMat.uniforms.uSkyHorizon.value.set(t.skyHorizon), this.field.setSurfaces(t.ground, t.sand, t.path, t.rock);
  }
  spawnDebris(e4) {
    let t = 100, n = e4.cutCount > 24 ? 2 : 4;
    for (let r3 = 0; r3 < e4.cutCount && t > 0; r3++) {
      let i = e4.cutType[r3], a = this.tipColors[i], o2 = this.baseColors[i], s = Math.min(n, t);
      for (let t2 = 0; t2 < s; t2++) {
        let n2 = Math.random() * Math.PI * 2, i2 = 1.4 + Math.random() * 3.2, s2 = t2 % 2 ? a : o2;
        this.clips.emit(
          this.time,
          e4.cutX[r3],
          0.55 + Math.random() * 0.35,
          e4.cutZ[r3],
          Math.cos(n2) * i2,
          3.2 + Math.random() * 2.8,
          Math.sin(n2) * i2,
          s2,
          0.85 + Math.random() * 0.3,
          0.32 + Math.random() * 0.22,
          0.7 + Math.random() * 0.4,
          8 + Math.random() * 14,
          9,
          0.28 + Math.random() * 0.4
        );
      }
      this.sparks.emit(
        this.time,
        e4.cutX[r3],
        0.7,
        e4.cutZ[r3],
        (Math.random() - 0.5) * 4,
        2.4 + Math.random() * 2,
        (Math.random() - 0.5) * 4,
        a,
        i >= 2 ? 0.42 : 0.26,
        0.4,
        3,
        2.2,
        +(i >= 4)
      ), t -= s;
    }
    let r2 = Math.min(e4.hitCount, 16);
    for (let t2 = 0; t2 < r2; t2++) {
      let n2 = this.tipColors[e4.hitType[t2]];
      this.sparks.emit(
        this.time,
        e4.hitX[t2],
        0.55,
        e4.hitZ[t2],
        (Math.random() - 0.5) * 2,
        1.4,
        (Math.random() - 0.5) * 2,
        n2,
        0.16,
        0.22,
        6,
        3,
        0
      );
    }
  }
  feel() {
    let e4 = this.events;
    if (e4.totalCuts > 0 && this.hero.bounce(Math.min(4.5, 0.7 + e4.totalCuts * 0.06)), !this.save.data.shake)
      return;
    let t = -1;
    for (let n = 1; n < TYPE_COUNT; n++) e4.cutsByType[n] > 0 && (t = n);
    t < 0 || this.time - this.lastShake < 0.28 || (this.lastShake = this.time, this.rig.shake(t >= 3 ? 0.3 : 0.18));
  }
  project(e4, t, n) {
    return this.proj.set(e4, t, n).project(this.camera), this.proj.z < -1 || this.proj.z > 1 ? false : (this.proj.x = (this.proj.x * 0.5 + 0.5) * this.width, this.proj.y = (-this.proj.y * 0.5 + 0.5) * this.height, true);
  }
  decor(e4) {
    let t = this.uniforms.uShock.value;
    if (this.shock > 0) {
      this.shock = Math.max(0, this.shock - e4);
      let n = 1 - this.shock / 0.65;
      t.set(this.shockX, this.shockZ, n * (3.5 + this.saw.width * 0.4), this.shock / 0.65);
    } else t.w !== 0 && (t.w = 0);
  }
  placeHero() {
    this.hero.root.position.set(this.x, 0, this.z), this.hero.root.rotation.y = this.yaw, this.sky.position.set(this.x, 0, this.z);
    let e4 = Math.sin(this.yaw), t = Math.cos(this.yaw), n = t, r2 = -e4, i = this.saw.width / 2, a = this.x + e4 * SAW.forward, o2 = this.z + t * SAW.forward;
    this.uniforms.uHero.value.set(this.x, this.z, 1, this.mode === `playing` ? 1 : 0.35), this.uniforms.uSawSeg.value.set(a - n * i, o2 - r2 * i, a + n * i, o2 + r2 * i);
  }
  frameCamera(e4) {
    let t = Math.sin(this.yaw), n = Math.cos(this.yaw);
    this.pos.set(this.x, 0, this.z), this.rig.update(
      e4,
      this.time,
      this.pos,
      t * this.speed,
      n * this.speed,
      this.saw.width,
      this.width / this.height
    );
    let r2 = THEMES[this.level.theme], i = Math.max(0, this.rig.distanceToFocus - 24), a = this.scene.fog, o2 = r2.fogNear + i, s = r2.fogFar + i * 1.8;
    Math.abs(a.near - o2) > 0.25 && (a.near = o2, a.far = s, this.uniforms.uFog.value.set(o2, s));
  }
  afterCuts() {
    let e4 = this.field.mowedRatio;
    this.syncProgress(this.level.number, e4), this.uniforms.uHunt.value = +(this.mode === `playing` && e4 >= 0.97 && this.field.standing > 0), this.mode === `playing` && !this.clearing && this.field.mowable > 0 && this.field.standing === 0 && this.completeLevel();
  }
  guide() {
    let e4 = this.mode === `playing`, t = this.hero.packTop;
    e4 && this.project(this.x, t, this.z) ? (this.packPinShown = true, this.hud.setPackPin(this.proj.x, this.proj.y, true)) : this.packPinShown && (this.packPinShown = false, this.hud.setPackPin(0, 0, false));
    let n = this.isPackFull(), r2 = e4 && !n && this.field.mowedRatio >= 0.97 && this.field.standing > 0;
    if (!e4 || !n && !r2) {
      this.guideShown && (this.guideShown = false, this.hud.setGuide(0, 0, false, false));
      return;
    }
    let i = this.level.unload.x, a = this.level.unload.z, o2 = 2.5;
    if (!n) {
      if (this.time >= this.nextHunt) {
        this.nextHunt = this.time + 0.2;
        let e5 = this.field.nearestStanding(this.x, this.z);
        this.huntOk = e5 !== null, e5 && (this.huntX = e5.x, this.huntZ = e5.z);
      }
      if (!this.huntOk) {
        this.guideShown && (this.guideShown = false, this.hud.setGuide(0, 0, false, false));
        return;
      }
      i = this.huntX, a = this.huntZ, o2 = 1.2;
    }
    this.aim(i, o2, a), this.guideShown = true, this.hud.setGuide(this.proj.x, this.proj.y, true, n);
  }
  aim(e4, t, n) {
    this.proj.set(e4, t, n).project(this.camera);
    let r2 = this.proj.z > 1, i = (this.proj.x * 0.5 + 0.5) * this.width, a = (-this.proj.y * 0.5 + 0.5) * this.height;
    r2 && (i = this.width - i, a = this.height - a), this.proj.x = i, this.proj.y = a;
  }
  completeLevel() {
    if (this.clearing) return;
    this.clearing = true;
    let e4 = this.save.data, t = this.level.index, n = e4.stars[t] ?? 0, r2 = Math.max(20, this.field.mowable / 26), i = 1;
    for (this.levelTime <= r2 && (i = 2), this.levelTime <= r2 * 0.68 && (i = 3); e4.stars.length <= t; )
      e4.stars.push(0);
    i > e4.stars[t] && (e4.stars[t] = i);
    let a = n === 0;
    a && (e4.coins += this.level.reward, e4.totalCoins += this.level.reward), this.save.markDirty(), this.save.flush(), this.mode = `cleared`, this.input.enabled = false, this.input.release(), this.audio.clear(), this.audio.coin(), this.hero.jump(), e4.shake && this.rig.shake(0.4), this.confetti(), this.rings.spawn(this.x, this.z, 4, 0.7, `#ffe14a`), this.hud.setCoins(e4.coins), this.hud.showClear({
      level: this.level.number,
      name: this.level.name,
      stars: i,
      time: formatTime(this.levelTime),
      reward: this.level.reward,
      first: a
    }), this.platform.happytime(), this.platform.gameplayStop();
  }
  confetti() {
    for (let e4 = 0; e4 < 70; e4++) {
      let t = Math.random() * Math.PI * 2, n = 2 + Math.random() * 6;
      this.clips.emit(
        this.time,
        this.x + (Math.random() - 0.5) * 2.4,
        1.1 + Math.random() * 0.8,
        this.z + (Math.random() - 0.5) * 2.4,
        Math.cos(t) * n,
        5 + Math.random() * 6,
        Math.sin(t) * n,
        this.confettiColors[e4 % this.confettiColors.length],
        0.95,
        0.45 + Math.random() * 0.25,
        0.9,
        8 + Math.random() * 8,
        7,
        0.55
      );
    }
  }
  comboMultiplier() {
    return COMBO.tiers[this.tier].mult;
  }
};
function formatTime(e4) {
  let t = Math.max(0, Math.floor(e4));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, `0`)}`;
}
export {
  ACTION_KEYS,
  BASS,
  BLADE_TIERS,
  BOOSTERS,
  BOOSTER_RULES,
  BOOST_MS,
  BaleToss,
  CELL,
  CELLS_PER_CHUNK,
  CHORDS,
  CHUNK_CELLS,
  CHUNK_SIZE,
  CLIP_FRAG,
  CLIP_VERT,
  COMBO,
  CUT_SCALE,
  CameraRig,
  ClipParticles,
  CutEvents,
  DRIVE,
  EVENT_CAP,
  FIELD,
  FIELD_SHADE_GLSL,
  GRASS_FRAG,
  GRASS_TYPES,
  GRASS_VERT,
  GROUND_FRAG,
  GROUND_VERT,
  Game,
  GrassChunk,
  GrassField,
  Hero,
  Hud,
  ICONS,
  LATE_LEVELS,
  LEVEL_META,
  LEVEL_SHAPES,
  MAX_DPR,
  MELODY_A,
  MELODY_B,
  MOVE_KEYS,
  MOWED_RGB,
  MowerAudio,
  NEVER,
  OLD_SAVE_KEY,
  POND_FRAG,
  POND_VERT,
  PRIMS,
  PROP_SHADOW,
  ParticlePool,
  Pickups,
  PlayerInput,
  Pond,
  RingBursts,
  SAVE_KEY,
  SAW,
  SEED,
  SKY_FRAG,
  SKY_VERT,
  SOIL_RGB,
  SPARK_FRAG,
  SPARK_VERT,
  SPEED_COSTS,
  SaveFile,
  Saw,
  Scenery,
  SceneryBatch,
  SparkParticles,
  TALL_PROPS,
  THEMES,
  THEME_PROPS,
  TYPE_COUNT,
  WATER_RGB,
  YardProps,
  balesFor,
  ballMesh,
  bareGeometry,
  bladeGeometry,
  boosterIcon,
  buildLevel,
  capsuleMesh,
  chunkKey,
  clampNum,
  clampToShape,
  collide,
  damageAt,
  drawCoin,
  el,
  ellipseDist,
  endlessType,
  fbm2,
  fencePolygon,
  fenceStyle,
  fieldUniforms,
  formatNum,
  formatTime,
  fullPackSpeed,
  grassMaterial,
  groundMaterial,
  hash2,
  hexRgb,
  hitsToCut,
  icon,
  inkText,
  insideShape,
  makeButton,
  mapTileCount,
  mergeAttributes,
  mergeGeometries,
  midiToHz,
  motionOk,
  mulberry,
  newSave,
  onPad,
  onPress,
  outlineMaterial,
  packCost,
  packSlotsAt,
  padFits,
  padPoint,
  padTexture,
  parseSave,
  patchPattern,
  powerCost,
  propRadius,
  ribbon,
  rockRing,
  roundPrice,
  roundRectPath,
  roundedBox,
  roundedBoxGeo,
  safeStorage,
  sawCanReach,
  segDist2,
  shadeHex,
  signTexture,
  smooth01,
  softDot,
  spawnPoint,
  speedCost,
  speedMult,
  starRow,
  strengthCost,
  themeSurface,
  tierOf,
  toon,
  toonRamp,
  tuftGeometry,
  valueNoise,
  widthAt,
  widthCost,
  withOutline,
  xorshift
};
