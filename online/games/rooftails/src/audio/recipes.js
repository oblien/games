// Our own sounds as recipes for shared/audio.js. Data only, runs in Node. Loudness in dB (level), pitches in Hz or notes.
// Names are used by cues.js and index.js. A cat's voice is one pitch curve sung through several vowels that fade into each other.

/**
 * @param {[number, number][]} f pitch curve @param {[string, [number, number][]][]} vowels vowel and its loudness over time
 * @param {{throat?:number, level?:number, breath?:number, vib?:any, drive?:number, reverb?:any, unison?:any, more?:any[], extra?:object, wave?:any}} o throat: 1 = human, 1.5 = cat, 1.9 = kitten
 */
export function voice(f, vowels, { throat = 1.5, level = -17, breath = 0.08, vib, drive = 0, reverb, unison, more = [], extra = {}, wave = 'saw' } = {}) {
  const end = f.at(-1)[0], sing = { wave, freq: f, attack: 0.018, hold: Math.max(0.02, end - 0.1), decay: 0.12, curve: 3, throat, ...(vib && { vibrato: vib }), ...(drive && { drive }), ...(unison && { unison }) };
  return {
    level, vary: [70, 0.08], ...(reverb && { reverb }), ...extra,
    layers: [
      ...vowels.map(([vowel, volume]) => ({ ...sing, vowel, volume })),
      { wave: 'noise', bandpass: [[0, 2600], [end * 0.5, 3600], [end, 2200]], q: 0.8, attack: 0.02, hold: Math.max(0.01, end * 0.5), decay: end * 0.5, volume: breath },
      ...more,
    ],
  };
}
const M = [[0, 1], [0.05, 0.7], [0.14, 0]];

const cats = {
  // the classic
  meow1: voice([[0, 430], [0.1, 640], [0.26, 690], [0.6, 420]], [['i', M], ['a', [[0, 0], [0.05, 0.3], [0.16, 1], [0.36, 0.8], [0.5, 0]]], ['o', [[0, 0], [0.3, 0.2], [0.44, 0.9], [0.6, 0.2]]]]),
  // a quick mew
  meow2: voice([[0, 720], [0.07, 980], [0.24, 760]], [['i', [[0, 1], [0.1, 0.6], [0.2, 0.2]]], ['u', [[0, 0], [0.1, 0.4], [0.24, 0.7]]]], { throat: 1.8, level: -19 }),
  // a complaint about the service
  meow3: voice([[0, 360], [0.14, 520], [0.42, 600], [0.62, 560], [0.95, 300]], [['i', M], ['a', [[0, 0], [0.1, 0.6], [0.3, 1], [0.62, 0.9], [0.8, 0.2]]], ['o', [[0, 0], [0.6, 0.2], [0.76, 1], [0.95, 0.2]]]], { vib: [6.5, 0.35, 0.3] }),
  // a question
  meow4: voice([[0, 520], [0.1, 610], [0.26, 560], [0.5, 900]], [['u', [[0, 1], [0.12, 0.4], [0.2, 0]]], ['a', [[0, 0], [0.1, 0.6], [0.28, 0.9], [0.4, 0.2]]], ['i', [[0, 0], [0.28, 0.2], [0.42, 1], [0.5, 0.4]]]]),
  // forty cigarettes a day
  meow5: voice([[0, 300], [0.08, 430], [0.3, 470], [0.55, 260]], [['e', [[0, 1], [0.14, 0.5], [0.24, 0]]], ['a', [[0, 0], [0.1, 0.7], [0.3, 1], [0.55, 0.2]]]], { drive: 2.2, breath: 0.22, vib: [27, 0.5, 0.02], throat: 1.3 }),
  // kitten
  meow6: voice([[0, 980], [0.06, 1290], [0.2, 1180], [0.34, 860]], [['i', [[0, 1], [0.12, 0.7], [0.24, 0.1]]], ['e', [[0, 0], [0.12, 0.5], [0.34, 0.5]]]], { throat: 2, level: -20 }),
  yowl1: voice([[0, 480], [0.12, 980], [0.34, 1080], [0.8, 520]], [['a', [[0, 0.6], [0.14, 1], [0.5, 0.9], [0.7, 0.2]]], ['o', [[0, 0], [0.45, 0.2], [0.62, 0.9], [0.8, 0.3]]]], { drive: 1.6, level: -14, vib: [9, 0.5, 0.1] }),
  yowl2: voice([[0, 900], [0.1, 1240], [0.22, 700], [0.36, 1020], [0.72, 430]], [['e', [[0, 1], [0.2, 0.5], [0.34, 0.9], [0.5, 0]]], ['a', [[0, 0], [0.12, 0.8], [0.3, 0.4], [0.5, 1], [0.72, 0.2]]]], { drive: 1.4, level: -14 }),
  yowl3: voice([[0, 380], [0.2, 620], [0.5, 760], [0.62, 1180], [0.95, 640]], [['o', [[0, 1], [0.3, 0.7], [0.5, 0]]], ['a', [[0, 0], [0.3, 0.5], [0.6, 1], [0.95, 0.2]]]], { drive: 1.8, level: -14, vib: [11, 0.7, 0.3] }),
  yowl4: voice([[0, 1100], [0.3, 1240], [0.7, 380]], [['i', [[0, 1], [0.2, 0.8], [0.4, 0]]], ['a', [[0, 0], [0.24, 0.8], [0.7, 0.4]]]], { drive: 2, level: -14.5, throat: 1.7 }),
  laugh: { level: -20, layers: [{ wave: 'saw', freq: [[0, 640], [0.04, 780], [0.11, 600]], vowel: 'a', throat: 1.7, attack: 0.01, hold: 0.05, decay: 0.05, repeat: [5, 0.125, 0.88, 0.95] }, { wave: 'noise', bandpass: 2800, attack: 0.01, decay: 0.07, volume: 0.12, repeat: [5, 0.125, 0.88] }] },
  purr: { loop: 1.6, level: -30, bus: 'sfx', layers: [{ wave: 'brown', lowpass: 420, tremolo: [25, 0.9], gust: [1.25, 0.5] }, { freq: 50, fm: [0.5, 1.4], tremolo: [25, 0.8], volume: 0.35 }] },
  mumble: { level: -25, variants: 4, vary: [160, 0.1], layers: [{ wave: 'saw', freq: [[0, 520], [0.05, 640], [0.1, 560]], vowel: 'a', throat: 1.6, attack: 0.01, hold: 0.03, decay: 0.05, repeat: [2, 0.13, 0.9, 0.9] }, { at: 0.26, wave: 'saw', freq: [[0, 600], [0.08, 460]], vowel: 'o', throat: 1.5, attack: 0.01, hold: 0.04, decay: 0.07 }] },
  // a suspicious boot-wearer thinks, and then has an idea
  hm: { level: -24, variants: 3, vary: [120, 0.1], layers: [{ wave: 'saw', freq: [[0, 350], [0.09, 320], [0.26, 470]], vowel: 'u', throat: 1.4, attack: 0.02, hold: 0.16, decay: 0.09, curve: 3 }] },
  aha: { level: -22, variants: 3, vary: [120, 0.1], layers: [{ wave: 'saw', freq: [[0, 420], [0.05, 700], [0.2, 640]], vowel: 'a', throat: 1.5, attack: 0.008, hold: 0.1, decay: 0.08, curve: 3 }] },
  hack: { level: -18, layers: [{ wave: 'noise', bandpass: [900, 500], q: 1.4, attack: 0.01, decay: 0.09, repeat: [3, 0.15, 1.15] }, { wave: 'saw', freq: [170, 120, 0.08], vowel: 'e', throat: 1.4, decay: 0.09, repeat: [3, 0.15, 1.1], volume: 0.6 }, { at: 0.5, wave: 'noise', bandpass: [[0, 700], [0.05, 2200], [0.2, 500]], q: 0.8, attack: 0.01, decay: 0.2, volume: 1.1 }, { at: 0.52, freq: [240, 90, 0.08], decay: 0.12, volume: 0.8 }] },
  sniffle: { level: -21, layers: [{ wave: 'noise', bandpass: [2400, 5200], q: 1.2, attack: 0.03, decay: 0.09, repeat: [2, 0.19, 1.1] }] },
};

const water = {
  thwip_drizzler: { level: -18, variants: 3, vary: [80, 0.1], layers: [{ freq: [900, 210, 0.07], decay: 0.1 }, { wave: 'noise', bandpass: [[0, 4200], [0.09, 1100]], q: 0.9, attack: 0.002, decay: 0.12, volume: 0.75 }, { at: 0.02, freq: [1500, 2600, 0.03], decay: 0.04, volume: 0.12 }] },
  thwip_splosher: { level: -15, variants: 3, vary: [70, 0.1], layers: [{ freq: [300, 70, 0.11], decay: 0.18, drive: 0.6 }, { wave: 'noise', lowpass: [[0, 5200], [0.2, 700]], attack: 0.003, decay: 0.26, volume: 0.9 }, { freq: [500, 1200, 0.04], scatter: [9, 0.22, 0.7], decay: 0.05, volume: 0.25, width: 0.7 }] },
  thwip_longdrop: { level: -15, vary: [40, 0.08], reverb: [0.5, 0.12], layers: [{ freq: [1900, 160, 0.13], decay: 0.18 }, { wave: 'noise', bandpass: [6000, 900], q: 0.7, attack: 0.001, decay: 0.2, volume: 0.8 }] },
  blob: { level: -18, variants: 3, vary: [110, 0.12], layers: [{ wave: 'noise', bandpass: [[0, 2400], [0.08, 1300], [0.3, 500]], q: 0.6, attack: 0.004, decay: 0.32, width: 0.5 }, { freq: [480, 1150, 0.04], scatter: [9, 0.3, 0.8, 1.4], decay: 0.05, volume: 0.34, width: 0.7 }, { freq: [170, 62, 0.06], decay: 0.13, volume: 0.9 }] },
  faceful: { level: -13, layers: [{ wave: 'noise', lowpass: [[0, 6500], [0.35, 600]], attack: 0.003, decay: 0.45, width: 0.8 }, { freq: [380, 1000, 0.045], scatter: [16, 0.5, 0.9, 1.4], decay: 0.06, volume: 0.35, width: 0.9 }, { freq: [140, 48, 0.08], decay: 0.22 }] },
  // Wrong lamp: the nozzle swallows, thinks about it, and gives it all back
  burp: { level: -14, vary: [90, 0.08], layers: [{ freq: [190, 420, 0.08], decay: 0.1, volume: 0.6 }, { at: 0.09, wave: 'saw', freq: [[0, 74], [0.12, 96], [0.42, 58]], vowel: 'o', throat: 0.95, tremolo: [31, 0.6], attack: 0.012, hold: 0.24, decay: 0.16, curve: 3, drive: 1.8 }, { at: 0.12, freq: [260, 620, 0.05], scatter: [11, 0.36, 0.8], decay: 0.05, volume: 0.3 }, { at: 0.34, wave: 'noise', bandpass: [[0, 1800], [0.2, 600]], q: 0.7, attack: 0.01, decay: 0.24, volume: 0.5 }] },
  pump: { level: -23, layers: [{ wave: 'noise', bandpass: [[0, 700], [0.14, 2100]], q: 1.6, attack: 0.05, decay: 0.12, repeat: [3, 0.36, 0.95, 1.08] }, { at: 0.17, wave: 'modal', modes: 'wood', freq: 420, decay: 0.05, repeat: [3, 0.36, 0.95, 1.06], volume: 0.8 }, { at: 0.2, freq: [300, 700, 0.09], scatter: [3, 0.7, 0.2], decay: 0.08, volume: 0.25 }] },
  loaded: { level: -25, layers: [{ wave: 'modal', modes: 'wood', freq: 760, decay: 0.05 }, { at: 0.05, freq: [600, 1300, 0.05], decay: 0.07, volume: 0.5 }] },
  empty: { level: -24, layers: [{ wave: 'modal', modes: 'wood', freq: 980, decay: 0.03 }, { at: 0.03, wave: 'noise', bandpass: 3200, q: 1, attack: 0.01, decay: 0.09, volume: 0.35 }] },
  drip: { level: -34, variants: 4, vary: [200, 0.25], freq: [820, 1700, 0.035], decay: 0.06 },
  deflate: { level: -17, layers: [{ wave: 'saw', freq: [[0, 520], [0.3, 430], [0.9, 130]], vibrato: [13, 0.9], lowpass: [2200, 500], attack: 0.02, hold: 0.5, decay: 0.35, curve: 3 }, { wave: 'noise', bandpass: [1800, 500], q: 0.8, attack: 0.05, decay: 0.8, volume: 0.35 }] },
  whizz: { level: -19, layers: [{ wave: 'noise', bandpass: [[0, 1200], [0.08, 3800], [0.2, 900]], q: 1.4, attack: 0.05, decay: 0.16 }] },
};

/** knock = something hits it, scuff = it slides */
const materials = {
  wood: [{ wave: 'modal', modes: 'wood', freq: 260, decay: 0.16 }, { bandpass: [900, 500], decay: 0.13 }],
  clay: [{ wave: 'modal', modes: 'stone', freq: 720, decay: 0.2 }, { bandpass: [2600, 1700], decay: 0.12 }],
  metal: [{ wave: 'modal', modes: 'metal', freq: 520, decay: 0.42 }, { bandpass: [3400, 2300], decay: 0.16 }],
  plastic: [{ wave: 'modal', modes: 'drum', freq: 330, decay: 0.1 }, { bandpass: [1700, 1000], decay: 0.1 }],
  cloth: [{ wave: 'noise', lowpass: [900, 260], attack: 0.004, decay: 0.12 }, { bandpass: [700, 380], decay: 0.18 }],
  paper: [{ wave: 'noise', bandpass: [3000, 1600], q: 0.8, decay: 0.09 }, { bandpass: [4300, 2900], decay: 0.12 }],
  straw: [{ wave: 'noise', bandpass: [2300, 1300], q: 0.7, decay: 0.13, tremolo: [40, 0.6] }, { bandpass: [3000, 2000], decay: 0.2 }],
};
const furniture = Object.fromEntries(Object.entries(materials).flatMap(([name, [hit, rub]]) => [
  ['knock_' + name, { level: name === 'cloth' || name === 'paper' || name === 'straw' ? -20 : -18, variants: 3, vary: [150, 0.14], layers: [hit, { freq: [150, 80, 0.04], decay: 0.06, volume: 0.35 }] }],
  ['scuff_' + name, { level: -26, variants: 3, vary: [140, 0.2], layers: [{ wave: 'noise', q: 1.1, attack: 0.02, gust: [18, 0.5], ...rub }, { ...hit, volume: 0.22, decay: (hit.decay ?? 0.1) * 0.5 }] }],
]));

const props = {
  // cork, dust, and something lands that was not there before
  poof: { level: -17, variants: 3, vary: [90, 0.1], layers: [{ freq: [260, 860, 0.035], decay: 0.05 }, { wave: 'noise', bandpass: [[0, 1800], [0.25, 500]], q: 0.5, attack: 0.012, decay: 0.3, volume: 0.6, width: 0.7 }, { at: 0.1, freq: [190, 80, 0.05], decay: 0.1, volume: 0.8 }] },
  // disguise gone, wings out
  burstOut: { level: -14, layers: [{ freq: [220, 980, 0.04], decay: 0.07 }, { wave: 'noise', bandpass: [2600, 700], q: 0.5, attack: 0.005, decay: 0.34, volume: 0.8, width: 0.8 }, { at: 0.08, wave: 'noise', lowpass: 1100, attack: 0.03, decay: 0.09, repeat: [3, 0.12, 0.85], volume: 1.1 }] },
  zip: { level: -18, layers: [{ wave: 'noise', bandpass: [[0, 700], [0.12, 2800], [0.3, 1200]], q: 1, attack: 0.02, decay: 0.24 }, { freq: [240, 760, 0.12], decay: 0.16, volume: 0.4 }] },
  latch: { level: -24, vary: [60, 0.08], layers: [{ wave: 'modal', modes: 'wood', freq: 620, decay: 0.05 }, { at: 0.045, wave: 'modal', modes: 'wood', freq: 460, decay: 0.07 }] },
  perfect: { level: -27, tonal: true, reverb: [0.6, 0.2], notes: 'E6 B6', step: 0.06, fm: [2, [0.8, 0.05, 0.14]], decay: 0.22 },
  stompBoom: { level: -11, duck: [0.35, 0.5], layers: [{ freq: [120, 34, 0.14], decay: 0.45, drive: 1 }, { wave: 'noise', lowpass: [1800, 160], attack: 0.001, decay: 0.28, volume: 0.9 }, { wave: 'modal', modes: 'wood', freq: 90, decay: 0.3, volume: 0.6 }] },
  // the whole room jumps: played when the wave passes
  clatter: { level: -16, vary: [60, 0.08], layers: [{ wave: 'modal', modes: 'wood', freq: 300, decay: 0.09, scatter: [15, 0.42, 1.1, 1.2], width: 0.95 }, { wave: 'modal', modes: 'stone', freq: 880, decay: 0.1, scatter: [7, 0.4, 0.8], width: 0.9, volume: 0.5 }, { wave: 'modal', modes: 'metal', freq: 1250, decay: 0.2, scatter: [4, 0.36, 0.6], width: 0.9, volume: 0.25 }] },
  lateSqueak: { level: -13, layers: [{ freq: [[0, 900], [0.05, 1900], [0.16, 1300]], fm: [2, 1], attack: 0.01, hold: 0.07, decay: 0.09 }, { at: 0.21, freq: [[0, 1300], [0.07, 2100], [0.12, 1700]], fm: [2, 1], attack: 0.01, hold: 0.03, decay: 0.08, volume: 0.7 }] },
  swipe: { level: -20, layers: [{ wave: 'noise', bandpass: [[0, 1200], [0.07, 3600], [0.15, 1000]], q: 0.9, attack: 0.03, decay: 0.12 }, { at: 0.06, freq: [200, 110, 0.04], decay: 0.07, volume: 0.8 }] },
  deploy: { level: -20, layers: [{ freq: [320, 640, 0.05], decay: 0.08 }, { at: 0.08, wave: 'modal', modes: 'wood', freq: 330, decay: 0.09 }] },
  hum: { level: -24, layers: [{ wave: 'noise', bandpass: 1600, q: 0.5, attack: 0.02, decay: 0.24 }, { freq: [420, 260, 0.2], decay: 0.2, volume: 0.4 }] },
};

const taunts = {
  taunt0: { level: -17, layers: [{ wave: 'noise', bandpass: 1500, q: 1.2, decay: 0.02 }, { at: 0.03, wave: 'noise', highpass: 4600, attack: 0.03, hold: 0.32, decay: 0.05, curve: 3 }, { at: 0.42, wave: 'noise', bandpass: 3600, q: 0.9, decay: 0.035, volume: 1.3 }] },
  taunt1: voice([[0, 560], [0.08, 820], [0.22, 780], [0.48, 500]], [['i', M], ['a', [[0, 0], [0.05, 0.4], [0.14, 1], [0.3, 0.8], [0.42, 0.1]]], ['u', [[0, 0], [0.28, 0.3], [0.38, 0.9], [0.48, 0.3]]]], { level: -14, vib: [7, 0.3, 0.2] }),
  taunt2: { level: -15, layers: [{ freq: [[0, 1000], [0.05, 1820], [0.12, 1420]], fm: [2, 0.9], attack: 0.008, hold: 0.05, decay: 0.06 }, { at: 0.19, freq: [[0, 1250], [0.06, 2050], [0.13, 1500]], fm: [2, 0.9], attack: 0.008, hold: 0.05, decay: 0.08 }] },
  // the whistle of somebody who has nothing to hide
  taunt3: { level: -16, reverb: [0.9, 0.16], layers: [{ freq: [[0, 1050], [0.12, 1980], [0.32, 2050], [0.38, 1400], [0.52, 1380], [0.62, 2300], [0.78, 2360], [1, 1250]], attack: 0.03, hold: 0.82, decay: 0.12, curve: 3, vibrato: [5.5, 0.14, 0.2], fm: [1, 0.1] }, { wave: 'noise', bandpass: [[0, 1100], [0.32, 2100], [0.52, 1400], [0.78, 2400], [1, 1300]], q: 6, attack: 0.03, hold: 0.8, decay: 0.12, volume: 0.35 }] },
  // in: a small saw mill. Out: mimimi
  taunt4: { level: -15, layers: [{ wave: 'saw', freq: [[0, 62], [0.5, 84], [0.85, 70]], vowel: 'o', throat: 1.1, tremolo: [27, 0.85], attack: 0.16, hold: 0.5, decay: 0.2, curve: 3, drive: 1.6 }, { wave: 'noise', bandpass: [[0, 500], [0.6, 1100], [0.85, 700]], q: 1.3, tremolo: [27, 0.9], attack: 0.16, hold: 0.5, decay: 0.2, volume: 0.6 }, { at: 1.08, freq: [[0, 1250], [0.3, 1120], [0.8, 760]], vibrato: [6, 0.5], attack: 0.1, hold: 0.4, decay: 0.35, curve: 3, volume: 0.4 }, { at: 1.08, wave: 'noise', bandpass: [2600, 1300], q: 1.4, attack: 0.08, hold: 0.3, decay: 0.45, volume: 0.35 }] },
  // a fanfare for nobody in particular
  taunt5: { tonal: true, level: -14, wave: 'saw', notes: 'G4 G4 C5 E5 - C5 E5 - - G5 - - - F5 E5 D5 C5 - - -', step: 0.115, bandpass: 1550, q: 1, drive: 1.8, attack: 0.012, hold: 0.06, decay: 0.05, curve: 3, vibrato: [7.5, 0.3, 0.1] },
  taunt6: { level: -13, reverb: [1, 0.18], layers: [{ wave: 'saw', notes: 'Bb3 - A3 - Ab3 -', step: 0.2, bend: [-0.7, 0.07], attack: 0.03, hold: 0.09, decay: 0.12, lowpass: [[0, 350], [0.09, 1500], [0.4, 700]], q: 1.4 }, { at: 1.24, wave: 'saw', freq: [[0, 196], [0.5, 192], [1.5, 165]], attack: 0.03, hold: 0.9, decay: 0.5, vibrato: [5.4, 0.9, 0.12], lowpass: [[0, 350], [0.1, 1500], [1.4, 450]], q: 1.4 }] },
  // mee-OOOW-ow. The diva takes a breath, climbs an octave, holds it and slides home
  taunt7: voice([[0, 392], [0.35, 415], [0.6, 523], [0.95, 530], [1.25, 784], [2.7, 790], [3.1, 660], [3.7, 392]], [['i', [[0, 0.7], [0.4, 0.9], [0.65, 0.15]]], ['e', [[0, 0], [0.45, 0.2], [0.7, 0.9], [1.1, 0.4], [1.4, 0]]], ['a', [[0, 0], [0.9, 0.1], [1.25, 1], [2.6, 1], [3, 0.2]]], ['o', [[0, 0], [2.5, 0.1], [2.95, 0.9], [3.7, 0.3]]]], { level: -13, vib: [5.8, 0.85, 0.5], unison: [3, 9], reverb: [2.6, 0.34], breath: 0.05, throat: 1.35, extra: { max: 2, vary: [0, 0.03] } }),
};

const ghosts = {
  breath: { level: -23, reverb: [1.4, 0.4], vary: [120, 0.1], layers: [{ wave: 'noise', bandpass: [[0, 500], [0.2, 1500], [0.6, 380]], q: 1.8, attack: 0.16, decay: 0.45 }, { wave: 'saw', freq: [[0, 330], [0.5, 311]], unison: [3, 16], vowel: 'u', throat: 1.2, attack: 0.18, hold: 0.1, decay: 0.4, volume: 0.35 }] },
};

const moments = {
  hatTrick: { level: -23, layers: [{ freq: [[0, 1300], [0.1, 1900]], attack: 0.01, hold: 0.06, decay: 0.05 }, { at: 0.17, freq: [[0, 1900], [0.12, 1250]], vibrato: [7, 0.2], attack: 0.01, hold: 0.1, decay: 0.08 }] },
  catchSting: { level: -16, tonal: true, reverb: [0.7, 0.16], layers: [{ wave: 'saw', notes: 'C4+G4 Eb5+C5', step: 0.13, unison: [2, 8], lowpass: [3200, 1200], attack: 0.006, hold: 0.06, decay: 0.24, drive: 0.6 }] },
  caughtSting: { level: -16, tonal: true, reverb: [0.7, 0.16], layers: [{ wave: 'saw', notes: 'Eb4 C4 . Ab3', step: 0.14, lowpass: [2200, 700], attack: 0.01, hold: 0.08, decay: 0.26 }] },
  // two eyes open where no eyes should be
  eyes: { level: -23, layers: [{ freq: [650, 1500, 0.03], decay: 0.06 }, { at: 0.1, freq: [850, 1950, 0.03], decay: 0.07 }] },
  hitMark: { level: -21, layers: [{ freq: [1500, 1900, 0.03], decay: 0.06 }, { wave: 'modal', modes: 'glass', freq: 1900, decay: 0.09, volume: 0.6 }] },
  nervePip: { level: -26, tonal: true, notes: 'G5 C6', step: 0.05, fm: [1, 0.5], decay: 0.12 },
  refill: { level: -20, tonal: true, reverb: [0.6, 0.2], notes: 'C5 E5 G5 C6', step: 0.06, fm: [2, [1, 0.05, 0.2]], decay: 0.24 },
  curtain: { level: -17, tonal: true, reverb: [0.9, 0.18], layers: [{ wave: 'pluck', notes: 'C3+G3 . Eb3+Bb3 . F3+C4', step: 0.11, decay: 0.5 }, { wave: 'noise', at: 0.44, bandpass: 2400, q: 0.6, decay: 0.12, volume: 0.35 }] },
  fuse: { level: -18, layers: [{ wave: 'saw', freq: [[0, 120], [1.2, 60]], tremolo: [30, 0.7], lowpass: [2400, 300], attack: 0.02, hold: 0.8, decay: 0.5 }, { at: 1.2, freq: [160, 40, 0.1], decay: 0.4, volume: 1.4 }] },
  ringing: { level: -20, layers: [{ wave: 'modal', modes: 'bell', freq: 392, decay: 0.7 }] },
};

const steps = {
  /** soft paws, by size of the furniture they carry */
  paw: { level: -27, variants: 4, vary: [170, 0.2], layers: [{ freq: [230, 120, 0.02], decay: 0.035 }, { wave: 'noise', bandpass: 1500, q: 0.8, decay: 0.025, volume: 0.45 }] },
  heavyPaw: { level: -23, variants: 4, vary: [150, 0.2], layers: [{ freq: [130, 62, 0.04], decay: 0.08 }, { wave: 'noise', bandpass: 700, q: 0.8, decay: 0.05, volume: 0.5 }, { at: 0.03, wave: 'modal', modes: 'wood', freq: 210, decay: 0.05, volume: 0.3 }] },
  /** four rubber boots */
  boot: { level: -23, variants: 4, vary: [120, 0.18], layers: [{ freq: [170, 85, 0.03], decay: 0.06 }, { wave: 'noise', bandpass: 950, q: 0.8, decay: 0.045, volume: 0.6 }, { at: 0.025, freq: [620, 880, 0.03], fm: [2, 0.5], decay: 0.04, volume: 0.09 }] },
  landing: { level: -21, variants: 3, layers: [{ freq: [150, 60, 0.05], decay: 0.1 }, { wave: 'noise', bandpass: 800, q: 0.6, decay: 0.08, volume: 0.6 }] },
  flap: { level: -25, variants: 3, vary: [120, 0.15], layers: [{ wave: 'noise', lowpass: [1500, 400], attack: 0.03, decay: 0.09 }] },
};

const places = {
  steam: { loop: 5, rate: 22050, level: -31, layers: [{ wave: 'noise', highpass: 1800, lowpass: 7000, gust: [0.4, 0.9] }, { wave: 'pink', bandpass: 900, volume: 0.3 }] },
  robots: { loop: 9, rate: 22050, level: -33, reverb: [0.8, 0.2], layers: [{ wave: 'square', freq: [[0, 1200], [0.05, 1600]], scatter: [7, 8.4, 0.5], repeat: [2, 0.09, 1, 0.8], attack: 0.004, hold: 0.03, decay: 0.03, lowpass: 3000 }, { wave: 'saw', freq: 86, lowpass: 380, tremolo: [7, 0.3], volume: 0.4 }] },
  sheep: { loop: 13, rate: 22050, level: -30, layers: [{ wave: 'saw', freq: [[0, 330], [0.1, 380], [0.6, 300]], vowel: 'a', throat: 1.1, tremolo: [8, 0.8], scatter: [3, 11, 0.4], attack: 0.03, hold: 0.45, decay: 0.15 }, { wave: 'saw', freq: [[0, 240], [0.1, 270], [0.5, 220]], vowel: 'e', tremolo: [7, 0.8], scatter: [2, 10, 0.2], attack: 0.03, hold: 0.35, decay: 0.15, volume: 0.6 }] },
  cowbell: { loop: 11, rate: 22050, level: -31, reverb: [1.2, 0.3], layers: [{ wave: 'modal', modes: 'metal', freq: 640, decay: 0.35, scatter: [9, 10, 0.35] }, { wave: 'modal', modes: 'metal', freq: 480, decay: 0.4, scatter: [5, 10, 0.2], volume: 0.7 }] },
  mill: { loop: 6, rate: 22050, level: -30, layers: [{ wave: 'saw', freq: [[0, 90], [0.5, 130], [0.9, 80]], bandpass: 700, q: 3, tremolo: [19, 0.7], attack: 0.2, hold: 0.4, decay: 0.3, repeat: [3, 2, 1] }, { wave: 'pink', bandpass: 700, gust: [1, 0.6], volume: 0.8 }, { wave: 'modal', modes: 'wood', freq: 150, decay: 0.12, repeat: [6, 1, 1], volume: 0.7 }] },
};

export const RECIPES = { ...cats, ...water, ...furniture, ...props, ...taunts, ...ghosts, ...moments, ...steps, ...places };
/** Names a theme may use for `ambience`. Values are names of our own or of the shared library. */
export const AMBIENCE = { rain: 'rainLoop', neon: 'electricLoop', crowd: 'crowdLoop', steam: 'steam', robots: 'robots', birds: 'birdsLoop', stream: 'streamLoop', wind: 'windLoop', sheep: 'sheep', cowbell: 'cowbell', mill: 'mill', fire: 'fireLoop' };
