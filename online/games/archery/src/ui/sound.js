// Sound and music. Everything follows from view.events and the ViewState, so every page makes its own.
// Files: art/export/audio (cut from the original by tools/audio/build.mjs). The rest is made by the synthesiser of shared/audio.js.
import { createAudio } from '../../../../shared/audio.js';
import { ACT, FLAG } from '../config.js';
import { HATS } from '../data/hats.js';
import { lootOf, secondsLeft } from './logic.js';

const at = (name) => './assets/audio/' + name;
const takes = (name, n, type = 'mp3') => Array.from({ length: n }, (_, i) => at(name + (i + 1) + '.' + type));
const file = (url, volume, extra) => ({ url, volume, ...extra });
const loop = (name, seconds) => ({ url: at(name + '.mp3'), loop: true, bus: 'music', priority: 10, loopStart: 0.15, loopEnd: 0.15 + seconds });

/** The king talks: a mumble without words in three moods. */
const mumble = (level, base, notes, vowels, step, drive = 0) => ({
  level, reverb: [0.7, 0.16], priority: 8, bus: 'sfx', vary: [40, 0.05],
  layers: notes.map((n, i) => ({ at: i * step, wave: 'saw', freq: [[0, base * n * 0.96], [0.05, base * n * 1.06], [step * 1.1, base * n * 0.88]], vowel: vowels[i % vowels.length], throat: 0.9, attack: 0.014, hold: step * 0.55, decay: 0.08, lowpass: 2700, volume: i === notes.length - 1 ? 1.1 : 0.9, ...(drive ? { drive } : {}) })),
});
const bar = (notes, step, extra) => ({ level: -18, layers: [{ wave: 'modal', modes: 'marimba', notes, step, decay: 0.32, ...extra }] });
const brass = (notes, step, level = -15) => ({ level, reverb: [1.1, 0.2], priority: 8, layers: [{ wave: 'saw', notes, step, attack: 0.02, hold: step * 0.7, decay: 0.22, lowpass: [900, 3600], unison: [3, 9] }, { wave: 'modal', modes: 'drum', freq: 82, decay: 0.5, volume: 0.9 }] });
const voice = (freq, vowel, hold, extra = {}) => ({ level: -21, layers: [{ wave: 'saw', freq, vowel, throat: 0.95, attack: 0.012, hold, decay: 0.12, curve: 3, lowpass: 3000 }], ...extra });

/** Every sound of the game by name. Tested in test/ui.test.mjs: files exist, library names exist. */
export const SOUNDS = {
  // the original
  nock: file(at('nock.wav'), 0.2, { bus: 'ui' }), draw: file(takes('draw', 2, 'wav'), 0.3, { max: 2 }), release: file(takes('release', 4, 'wav'), 0.62, { priority: 7 }),
  marker: file(takes('marker', 2, 'wav'), 0.5, { bus: 'ui', priority: 9, vary: [40, 0] }), headshot: file(at('head.wav'), 0.75, { bus: 'ui', priority: 10, vary: [0, 0] }),
  flight: file(takes('flight', 3), 0.7, { max: 2, priority: 6 }), straw: file(takes('straw', 2), 0.7), wood: file(takes('wood', 3), 0.55), wall: file(takes('wall', 3), 0.5, { max: 3 }), ground: file(takes('ground', 3), 0.5, { max: 3 }),
  body: file(takes('body', 3), 0.7, { priority: 6 }), kill: file(takes('kill', 2), 0.7, { bus: 'ui', priority: 10, vary: [30, 0] }), hurt: file(at('hurt.mp3'), 0.75, { bus: 'ui', priority: 9 }), death: file(at('death.mp3'), 0.6, { priority: 7 }),
  bull: file(at('bull.mp3'), 0.5, { priority: 8 }), coin: file(takes('coin', 2), 0.5, { priority: 7 }), equip: file(at('equip.mp3'), 0.45), win: file(at('win.mp3'), 0.75, { bus: 'ui', priority: 10, vary: [0, 0] }), lose: file(at('lose.mp3'), 0.6, { bus: 'ui', priority: 10, vary: [0, 0] }), best: file(at('best.mp3'), 0.6, { bus: 'ui', priority: 9, vary: [0, 0] }),
  stone: file(takes('stone', 4), 0.32, { priority: 2, max: 5, vary: [120, 0.2] }), grass: file(takes('grass', 4), 0.3, { priority: 2, max: 5, vary: [120, 0.2] }),
  battle: loop('battle', 32), folk: loop('folk', 32), crowd: { ...loop('crowd', 12), bus: 'ambience', priority: 9 },
  // bow
  full: { level: -25, bus: 'ui', priority: 8, gap: 0.1, layers: [{ wave: 'modal', modes: 'bell', freq: 1975, decay: 0.5 }, { wave: 'sine', freq: 3950, decay: 0.12, volume: 0.4 }] },
  golden: { level: -19, bus: 'ui', priority: 9, reverb: [0.9, 0.2], layers: [{ wave: 'modal', modes: 'bell', notes: 'B5 F#6', step: 0.05, decay: 0.8 }, { wave: 'noise', bandpass: [2500, 7000], decay: 0.25, volume: 0.25 }] },
  armed: { level: -23, bus: 'ui', layers: [{ wave: 'tri', freq: [330, 660, 0.12], decay: 0.25, unison: [3, 12] }, { wave: 'noise', bandpass: [900, 4000], decay: 0.2, volume: 0.3 }] },
  ultReady: { level: -19, bus: 'ui', priority: 9, reverb: [1, 0.25], layers: [{ wave: 'saw', notes: 'E4 A4 C#5 E5', step: 0.07, decay: 0.45, lowpass: [2800, 900], unison: [3, 10] }] },
  // hats
  pop: { level: -17, priority: 7, gap: 0.02, max: 8, layers: [{ wave: 'sine', freq: [[0, 380], [0.05, 900], [0.09, 760]], decay: 0.1 }, { wave: 'modal', modes: 'marimba', freq: 523, decay: 0.3, volume: 0.7 }] },
  grab: { level: -18, priority: 7, gap: 0.02, max: 6, layers: [{ wave: 'sine', freq: [420, 980, 0.07], decay: 0.12 }, { wave: 'pluck', freq: 392, decay: 0.25, volume: 0.5 }] },
  bank: { level: -16, bus: 'ui', priority: 9, gap: 0.02, max: 6, layers: [{ wave: 'modal', modes: 'glass', freq: 523, decay: 0.5 }, { wave: 'modal', modes: 'marimba', freq: 1046, decay: 0.3, volume: 0.6 }, { wave: 'noise', highpass: 4000, decay: 0.05, volume: 0.3 }] },
  chord: { level: -16, priority: 8, reverb: [1, 0.2], layers: [{ wave: 'modal', modes: 'bell', notes: 'C5+E5+G5 C6', step: 0.12, decay: 0.8 }] },
  alarm: { level: -13, bus: 'ui', priority: 10, gap: 0.8, layers: [{ wave: 'modal', modes: 'bell', notes: 'A5 E5 A5 E5 A5 E5', step: 0.13, decay: 0.35 }, { wave: 'square', notes: 'A5 E5 A5 E5 A5 E5', step: 0.13, decay: 0.09, volume: 0.12, lowpass: 3000 }] },
  giggle: { level: -21, priority: 6, layers: [0, 0.11, 0.22, 0.33].map((t, i) => ({ at: t, wave: 'saw', freq: [[0, 330 + i * 24], [0.05, 390 + i * 20], [0.1, 300]], vowel: 'i', throat: 1.2, attack: 0.01, hold: 0.03, decay: 0.05, lowpass: 3600 })) },
  crownDrop: { use: 'fanfare', level: -15 },
  // voices of the archers: one recipe, the hero sets the pitch
  effort: voice([[0, 170], [0.08, 205], [0.2, 150]], 'a', 0.06), ouch: voice([[0, 260], [0.05, 300], [0.25, 150]], 'o', 0.08, { priority: 6 }), laugh: { level: -20, layers: [0, 0.13, 0.26].map((t) => ({ at: t, wave: 'saw', freq: [[0, 210], [0.06, 240], [0.12, 180]], vowel: 'a', attack: 0.01, hold: 0.04, decay: 0.07, lowpass: 3000 })) },
  scream: { level: -17, priority: 8, reverb: [1.2, 0.25], layers: [{ wave: 'saw', freq: [[0, 420], [0.15, 520], [1.2, 150]], vowel: 'a', vibrato: [7, 0.4], attack: 0.02, hold: 0.7, decay: 0.5, curve: 3, lowpass: [3400, 900], volume: [[0, 1], [0.5, 0.7], [1.2, 0.1]] }] },
  fallWhistle: { use: 'slideDown', level: -17, priority: 8 }, splash: { use: 'splash', level: -15, priority: 8 },
  // the king
  horn: { use: 'warHorn', level: -14, priority: 9 },
  kingPleased: mumble(-16, 132, [1, 1.12, 1.26, 1.12, 1.5, 1.34], ['o', 'a', 'e', 'o', 'a', 'o'], 0.15), kingBored: mumble(-17, 104, [1, 0.96, 1, 0.9, 0.82], ['u', 'o', 'e', 'u', 'o'], 0.23), kingOutraged: mumble(-14, 158, [1, 1.3, 1.5, 1.36, 1.7, 1.2, 1.9], ['a', 'o', 'a', 'e', 'a', 'o', 'a'], 0.11, 2.4),
  // ultimates, one sting each. cast_<id>
  cast_falcon: { level: -13, priority: 9, reverb: [1.4, 0.25], layers: [{ wave: 'saw', freq: [[0, 1500], [0.08, 2500], [0.5, 1500]], vibrato: [28, 0.7], attack: 0.01, hold: 0.25, decay: 0.3, bandpass: 2600, q: 1.4, drive: 2 }, { at: 0.05, wave: 'noise', bandpass: [600, 2400], attack: 0.1, decay: 0.6, volume: 0.35 }] },
  cast_dragon: { level: -11, priority: 9, reverb: [1.8, 0.3], layers: [{ wave: 'saw', freq: [[0, 70], [0.25, 125], [1.1, 48]], vowel: 'a', throat: 0.6, unison: [4, 30], attack: 0.08, hold: 0.6, decay: 0.6, drive: 3, lowpass: 1800 }, { wave: 'brown', bandpass: [200, 700], attack: 0.1, decay: 1.1, volume: 0.6 }] },
  cast_sunbeam: { level: -14, priority: 9, reverb: [1.6, 0.35], layers: [{ wave: 'saw', notes: 'A3+E4+A4+C#5', attack: 0.35, hold: 0.4, decay: 0.7, unison: [4, 14], lowpass: [600, 5200] }, { wave: 'modal', modes: 'glass', notes: 'A5 C#6 E6 A6', step: 0.18, decay: 0.7, volume: 0.5 }] },
  cast_monkey: { level: -15, priority: 9, layers: [0, 0.12, 0.24, 0.4, 0.5, 0.6].map((t, i) => ({ at: t, wave: 'saw', freq: [[0, 380 + (i % 3) * 90], [0.05, 560 + (i % 3) * 110], [0.1, 420]], vowel: i % 2 ? 'a' : 'u', throat: 1.25, attack: 0.01, hold: 0.04, decay: 0.05 })) },
  cast_hedge: { level: -15, priority: 8, layers: [{ wave: 'noise', bandpass: [500, 1900], scatter: [14, 0.7, 1, 0.5], attack: 0.01, decay: 0.09 }, { wave: 'modal', modes: 'wood', notes: 'C3 E3 G3 C4', step: 0.12, decay: 0.3, volume: 0.8 }] },
  cast_snowball: { level: -12, priority: 9, layers: [{ wave: 'brown', lowpass: [160, 520], attack: 0.15, hold: 0.6, decay: 0.8, tremolo: [9, 0.5] }, { wave: 'modal', modes: 'bell', notes: 'E6 B5 G5', step: 0.08, decay: 0.4, volume: 0.3 }] },
  cast_cloud: { use: 'castLightning', level: -12, priority: 9 }, cast_rift: { use: 'castDark', level: -12, priority: 9 },
  // blasts. blast_<kind>
  blast_gust: { use: 'whooshBig', level: -13 }, blast_boom: { use: 'explosionSmall', level: -11 }, blast_pop: { use: 'pop', level: -15, gap: 0.02 }, blast_dragon: { use: 'explosionBig', level: -9, priority: 9 }, blast_rift: { use: 'castDark', level: -12 }, blast_snowball: { use: 'stepSnow', level: -11 }, blast_bolt: { use: 'castLightning', level: -13 }, blast_sunbeam: { use: 'laser', level: -14 }, blast_magnet: { use: 'chargeUp', level: -17 }, blast_feathers: { use: 'cloth', level: -16 }, blast_monkey: { use: 'squeak', level: -14 }, blast_puff: { use: 'pop', level: -20 },
  blast_ice: { use: 'castIce', level: -15 }, blast_bramble: { use: 'grassCut', level: -13 }, blast_flare: { use: 'castFire', level: -15 }, blast_swap: { use: 'teleport', level: -14 }, blast_rod: { use: 'zap', level: -14 },
  // the place and the match
  drum: { level: -11, priority: 7, layers: [{ wave: 'modal', modes: 'drum', freq: [120, 70, 0.1], decay: 0.8 }, { wave: 'sine', freq: [130, 48, 0.12], decay: 0.4 }, { wave: 'noise', lowpass: 900, decay: 0.04, volume: 0.4 }] },
  crack: { use: 'crunch', level: -13, priority: 8 }, tumble: { level: -10, priority: 9, reverb: [1.6, 0.3], layers: [{ wave: 'brown', lowpass: [700, 120], attack: 0.02, hold: 0.4, decay: 1.4 }, { wave: 'modal', modes: 'stone', freq: 130, scatter: [9, 0.9, 1.2, 0.6], decay: 0.18, volume: 0.8 }] },
  roundOpen: brass('G3 C4 E4+G4', 0.13), roundWon: brass('C4 E4 G4 C5+E5', 0.12, -14), roundLost: brass('G4 E4 C4 G3', 0.17, -17), eventOpen: brass('C4 C4 G4 E4+C5', 0.13), drumLoop: { use: 'tensionLoop', level: -24, bus: 'music', priority: 9 },
  lastBell: { level: -12, priority: 10, reverb: [1.8, 0.3], layers: [0, 0.55, 1.1].map((t) => ({ at: t, wave: 'modal', modes: 'bell', freq: 392, decay: 1.4 })) }, gongEnd: { use: 'gong', level: -11, priority: 10 }, gibes: { use: 'tauntWhistle', level: -18 },
  // hats have a voice of their own. hat_<sound>
  hat_swish: { use: 'whoosh', level: -20 }, hat_rustle: { use: 'grassCut', level: -20 }, hat_clang: { level: -15, layers: [{ wave: 'modal', modes: 'metal', freq: 430, decay: 0.6 }] }, hat_jingle: { level: -18, layers: [{ wave: 'modal', modes: 'bell', freq: 2300, scatter: [7, 0.35, 0.8, 0.6], decay: 0.18 }] }, hat_clink: { level: -17, layers: [{ wave: 'modal', modes: 'glass', notes: 'G6 D6', step: 0.06, decay: 0.3 }] },
  hat_crunch: { use: 'crunch', level: -17 }, hat_squeak: { use: 'squeak', level: -18 }, hat_ting: { level: -18, layers: [{ wave: 'modal', modes: 'glass', freq: 2093, decay: 0.8 }] }, hat_squish: { use: 'splat', level: -20 }, hat_chirp: { level: -19, layers: [{ wave: 'sine', freq: [[0, 2600], [0.04, 3600], [0.08, 2900]], decay: 0.09, repeat: [3, 0.1, 0.9, 1.05] }] }, hat_flop: { use: 'cloth', level: -16 },
  hat_cluck: { level: -16, layers: [0, 0.13, 0.26].map((t, i) => ({ at: t, wave: 'saw', freq: i === 2 ? [[0, 520], [0.06, 980], [0.25, 700]] : [[0, 480], [0.05, 640], [0.09, 420]], vowel: i === 2 ? 'a' : 'o', throat: 1.4, attack: 0.008, hold: i === 2 ? 0.13 : 0.03, decay: 0.06 })) }, hat_thud: { use: 'land', level: -15 }, hat_splat: { use: 'splat', level: -17 }, hat_whistle: { level: -19, layers: [{ wave: 'sine', freq: [[0, 1500], [0.4, 2600], [0.7, 2500]], vibrato: [18, 0.25], attack: 0.08, hold: 0.4, decay: 0.2 }, { wave: 'noise', bandpass: 2600, attack: 0.08, hold: 0.4, decay: 0.2, volume: 0.25 }] },
  hat_bonk: { use: 'rimshot', level: -20 }, hat_buzz: { level: -21, layers: [{ wave: 'saw', freq: [210, 250, 0.5], tremolo: [32, 0.6], attack: 0.05, hold: 0.35, decay: 0.15, lowpass: 2400 }] }, hat_slap: { use: 'punch', level: -18 }, hat_crumble: { use: 'crateBreak', level: -19 }, hat_plop: { use: 'bubble', level: -17 }, hat_chime: { level: -17, layers: [{ wave: 'modal', modes: 'bell', notes: 'E6 G6 C7', step: 0.07, decay: 0.7 }] },
  // menus
  tap: { use: 'tap' }, pick: { use: 'pick' }, ready: { use: 'ready' }, start: bar('C5 E5 G5 C6', 0.08, { volume: 1 }), tick: { use: 'tick' }, go: { use: 'go', level: -15 }, error: { use: 'error', level: -26 }, open: { use: 'open' }, close: { use: 'close' }, toast: { use: 'message', level: -28 }, announce: { use: 'announce', level: -24 }, emote: { use: 'emote' }, warn: { use: 'warn', level: -24 }, levelUp: { use: 'levelUp', level: -15 }, unlock: { use: 'unlock', level: -16 }, throw: { use: 'whoosh', level: -16, bus: 'ui' },
};
SOUNDS.blast_falcon = { ...SOUNDS.cast_falcon, level: -19 };
SOUNDS.hat_screech = { ...SOUNDS.cast_falcon, level: -20, priority: 5 };
/** Everything else comes straight from the library. */
export const LIBRARY = ['arrowRelease', 'dash', 'slide', 'castHeal', 'gulp', 'chest', 'teleport', 'punch', 'splat', 'crowdCheer', 'crowdOoh', 'crowdBoo', 'applause', 'join', 'leave', 'whoosh', 'honk', 'sadTrombone', 'windLoop', 'streamLoop', 'message', 'shieldBreak'];
/** Pitch of each hero's voice. */
const PITCH = { fox: 1.1, rook: 0.62, wren: 1.38, hawk: 0.86, moss: 0.76, snowdrop: 1.08, kite: 1.22, raven: 0.92 };
const BOW = { fox: 1.06, rook: 0.72, wren: 0.9, hawk: 1.22, moss: 1, snowdrop: 0.84, kite: 1.12, raven: 0.78 };
/** Major pentatonic steps in cents: every hat of a row sounds one step higher. */
const LADDER = [0, 200, 400, 700, 900, 1200, 1400, 1600, 1900, 2100, 2400, 2600];
const step = (n) => LADDER[Math.max(0, Math.min(LADDER.length - 1, n))];
/** Events without a sound, on purpose. The test wants a decision for every entry of EVENTS. */
export const SILENT = { refuse: 'the bow was heard already', gone: 'too far away', push: 'its cause was heard', score: 'bank and rob speak for it', phase: 'the status speaks: rounds and events', sit: 'the crowd speaks' };

export function createSound() {
  const audio = createAudio({ sounds: SOUNDS, preload: ['full', 'golden', 'pop', 'grab', 'bank', 'alarm', 'tap', 'pick', 'tick', 'go', 'drum', 'dash', 'ouch', 'effort'], voices: 24, volume: 0.72, volumes: { music: 1, ui: 0.95, ambience: 1 }, spatial: { near: 6, far: 62, rolloff: 1, width: 0.85 }, space: 'arena' });
  const loops = {}, passed = new Set(), walk = new Map(), sparks = [];
  let drawing = null, view = null, clock = 0, heat = 0, row = { at: -9, n: 0 }, phase = '', muffled = false, screen = 'title', ooh = 0;

  const play = (name, o) => audio.play(name, o);
  const spot = (a) => (a ? { x: a.x, y: (a.y ?? 0) + 1.4, z: a.z } : null);
  /** A loop with a level that glides. Nothing is loaded before it is wanted for the first time. */
  function level(name, volume, rate = 1) {
    if (!loops[name] && volume <= 0) return;
    const l = (loops[name] ??= { handle: play(name, { loop: true, volume: 0.0001, priority: 10, fadeIn: 0.05 }), volume: -1, rate: 1 });
    if (Math.abs(l.volume - volume) > 0.01) l.handle.set({ volume: Math.max(0.0001, volume) }, 1.4), (l.volume = volume);
    if (Math.abs(l.rate - rate) > 0.004) l.handle.set({ rate }, 1.2), (l.rate = rate);
  }
  const crowd = (name, volume) => {
    if (clock - ooh < 1.6) return;
    ooh = clock;
    play(name, { volume, vary: true });
  };

  /** One event, one or more sounds. */
  function hear(e, s) {
    const me = s.me?.i, mine = e.i === me, by = e.by === me && me !== undefined, who = s.archers?.find((a) => a.i === e.i), pos = e.x !== undefined ? { x: e.x, y: e.y ?? 1, z: e.z } : mine ? null : spot(who), put = pos ? { pos } : {};
    switch (e.name) {
      case 'my:shot':
        drawing?.stop(0.04);
        drawing = null;
        play('release', { rate: BOW[s.me?.hero] ?? 1, volume: 0.55 + 0.45 * (e.part ?? 1) });
        if (e.o) play('golden');
        if (e.k !== 'arrow') play('armed', { volume: 0.6 });
        break;
      case 'shot':
        if (!mine) play('release', { ...put, rate: BOW[who?.hero] ?? 1, volume: 0.8 });
        break;
      case 'my:spark':
        sparks.push({ x: e.x, z: e.z, at: clock });
        play(e.y < 0.2 ? 'ground' : 'wall', put);
        break;
      case 'stick': {
        const heard = sparks.findIndex((p) => clock - p.at < 0.9 && Math.hypot(p.x - e.x, p.z - e.z) < 1.2);
        if (heard >= 0) return void sparks.splice(heard, 1);
        play(e.s === -1 ? 'ground' : e.s === -2 ? 'hat_rustle' : e.s === -3 ? 'straw' : 'wall', put);
        break;
      }
      case 'dodge': play('whoosh', { ...put, volume: mine ? 1 : 0.5, rate: 1.3 }); break;
      case 'hit':
        if (by && !mine) play(e.h ? 'headshot' : 'marker'), play('body', { ...put, volume: 0.7 });
        else if (mine) play('hurt', { volume: Math.min(1, 0.5 + e.d / 90) }), play('ouch', { rate: PITCH[s.me?.hero] ?? 1, volume: 0.5 });
        else play('body', { ...put, volume: 0.6 });
        break;
      case 'defeat':
        if (by && !mine) play('kill');
        if (e.how === 'fall') play('fallWhistle', put), play('splash', { ...put, delay: 1.05 }), mine || play('scream', { ...put, rate: PITCH[who?.hero] ?? 1, volume: 0.7 });
        else play('death', { ...put, volume: mine ? 0.9 : 0.6 });
        if (e.n >= 4 || e.dbl) crowd('crowdOoh', 0.6);
        if (e.dbl && (by || mine)) play('gongEnd', { volume: 0.5 });
        break;
      case 'spawn': if (mine) play('equip'); break;
      case 'heal': play('castHeal', { ...put, volume: mine ? 0.8 : 0.4 }); break;
      case 'warp': if (e.why === 'swap') play('teleport', { ...put, volume: 0.8 }); break;
      case 'slip': play('fallWhistle', { ...put, rate: 1.5, volume: 0.6 }), play('body', { ...put, delay: 0.35 }); break;
      case 'roll': if (!mine) play('dash', { ...put, volume: 0.45 }); break;
      case 'my:roll': play('dash', { volume: 0.6 }), play('effort', { rate: PITCH[s.me?.hero] ?? 1, volume: 0.45 }); break;
      case 'pad': if (!mine) play('drum', { ...put, volume: 0.8 }); break;
      case 'my:pad': play('drum'); break;
      case 'my:vault': play('effort', { rate: (PITCH[s.me?.hero] ?? 1) * 1.1, volume: 0.35 }); break;
      case 'my:land': play(ground(s), { volume: 1.6 }); break;
      case 'my:fall': play('scream', { rate: PITCH[s.me?.hero] ?? 1 }); break;
      case 'arm': if (mine) play('armed'); else if (e.k === 'ult') play('armed', { ...put, volume: 1.3 }); break;
      case 'tip': play('laugh', { ...put, rate: PITCH[who?.hero] ?? 1, volume: 0.9 }), play('hat_flop', put); break;
      case 'cast': play('cast_' + e.k in SOUNDS ? 'cast_' + e.k : 'horn', { ...put, near: 24, far: 90 }); break;
      case 'blast': play('blast_' + e.k in SOUNDS ? 'blast_' + e.k : 'blast_puff', { ...put, near: 9, far: 70 }); break;
      case 'pop':
        // Hats fan out like a xylophone. The biggest moment of the game, so everybody hears it.
        for (let k = 0; k < Math.min(e.n ?? 1, 10); k++) play('pop', { ...put, near: 14, detune: step(k), delay: k * 0.055, volume: by || mine ? 1 : 0.7, vary: false });
        if (e.why === 'head') play('hat_' + (HATS[who?.hat]?.sound ?? 'swish'), { ...put, delay: 0.06, near: 12 });
        if (e.n >= 5) crowd('crowdOoh', 0.8);
        break;
      case 'grab':
        play('grab', { ...put, detune: step((e.n ?? 1) - 1), volume: mine ? 1 : 0.4, vary: false });
        if (HATS[e.k]?.id === 'golden') play('crownDrop', { volume: 0.9 }), crowd('crowdCheer', 0.7);
        else if (mine && e.o !== me) play('hat_' + (HATS[e.k]?.sound ?? 'swish'), { volume: 0.4, delay: 0.08 });
        if (e.save) play('chord', { ...put, volume: mine ? 0.8 : 0.4 });
        break;
      case 'bank': {
        const ours = e.t === s.me?.team;
        play('bank', { ...(mine || ours ? {} : put), detune: step(e.row ?? 0), volume: mine ? 1 : ours ? 0.6 : 0.45, vary: false });
        if ((e.row ?? 0) === 4) play('chord', { delay: 0.12, volume: mine ? 1 : 0.6 }), crowd('crowdCheer', 0.7);
        break;
      }
      case 'rob':
        if (e.t === s.me?.team) play('alarm');
        play('bank', { ...put, detune: step(e.row ?? 0) - 1200, volume: mine ? 1 : 0.5, vary: false });
        if (mine || !(e.row > 0)) play('giggle', { ...put, delay: 0.1, rate: PITCH[who?.hero] ?? 1 });
        break;
      case 'lastcall': play('lastBell'), crowd('crowdCheer', 0.8); break;
      case 'bell': play('gongEnd'), crowd('crowdCheer', 1); break;
      case 'decree': if (e.on === 1) play('horn'), play(e.k === 'ice' ? 'kingBored' : e.k === 'boom' || e.k === 'heads' ? 'kingOutraged' : 'kingPleased', { delay: 0.75 }); else if (e.on === 2) play('announce'); break;
      case 'segment': e.on === 1 ? play('crack', { rate: 0.7 }) : (play('tumble'), play('splash', { delay: 1.1 }), crowd('crowdOoh', 0.7)); break;
      case 'take': play(e.k === 'pie' ? 'gulp' : 'chest', { ...put, volume: mine ? 1 : 0.5 }); break;
      case 'tomato': play('whoosh', { ...put, volume: 0.6 }); break;
      case 'splat': play('splat', { ...(mine ? {} : put), volume: 1 }); break;
      case 'yell': e.k === 'boo' ? play('crowdBoo', { volume: 0.4 }) : play('crowdCheer', { volume: 0.4 }); break;
      case 'over': play(e.win === s.me?.team && s.rules?.teams ? 'win' : e.win === me && !s.rules?.teams ? 'win' : e.win === -1 ? 'best' : 'lose', { delay: 0.5 }), play('applause', { delay: 0.7, volume: 0.7 }); break;
      case 'join': if (!mine) play('join'); break;
      case 'left': play('leave'); break;
      case 'emote': play('laugh', { ...put, rate: (PITCH[who?.hero] ?? 1) * (e.k === 'wow' ? 1.25 : e.k === 'angry' ? 0.7 : 1), volume: 0.6 }); break;
    }
  }
  const ground = (s) => (s.map?.id === 'sunCourt' ? 'grass' : 'stone');

  /** Feet of everybody close, arrows that miss somebody's ears by a hand. */
  function motion(s, dt) {
    const b = s.body;
    for (const a of s.archers ?? []) {
      let w = walk.get(a.i);
      if (!w) walk.set(a.i, (w = { x: a.x, z: a.z, left: 1 }));
      const d = Math.hypot(a.x - w.x, a.z - w.z);
      (w.x = a.x), (w.z = a.z);
      if (!a.alive || a.out || d > 2 || (a.y ?? 0) > 6 || a.act !== ACT.RUN) continue;
      w.left -= d;
      if (w.left > 0) continue;
      w.left = a.flags & FLAG.DRAWING ? 1.7 : 2.3;
      play(ground(s), a.me ? { volume: 0.5 } : { pos: spot(a), volume: 1.1, near: 4, far: 26 });
    }
    for (const a of s.arrows ?? []) {
      if (a.mine || a.i === s.me?.i || passed.has(a.id)) continue;
      const d = Math.hypot(a.x - b.x, a.y - (b.y + 1.5), a.z - b.z);
      if (d > 4.5) continue;
      passed.add(a.id);
      play('flight', { pos: { x: a.x, y: a.y, z: a.z }, near: 3, far: 14 });
    }
    if (passed.size > 60) passed.clear();
    void dt;
  }

  function rounds(s) {
    const { mode, status = {}, me } = s, key = mode + '|' + (status.phase ?? '') + '|' + (status.round ?? '') + '|' + (status.event ?? '') + s.n;
    if (key === phase) return;
    const first = phase === '';
    phase = key;
    if (first || mode === 'warmup') return;
    if (status.phase === 'ready') play('roundOpen');
    else if (status.phase === 'fight' || status.phase === 'play') play('go');
    else if (status.phase === 'intro') play('eventOpen');
    else if (status.phase === 'after') play(status.won === me?.team ? 'roundWon' : 'roundLost');
    else if (status.phase === 'podium') play('best'), play('applause', { volume: 0.8 });
    else play('roundOpen');
  }

  /** Which song, how loud, how fast. Battle music grows with the score and the clock, folk belongs to everything friendly. */
  function music(s) {
    const { mode, status = {}, me } = s, menu = screen !== 'play', calm = menu || mode === 'warmup' || mode === undefined || (mode === 'festival' && (status.event === 'fair' || status.phase === 'podium'));
    const left = secondsLeft(s), hurry = !!status.last || !!status.over || (left !== null && left < 20 && status.phase !== 'intro' && status.phase !== 'ready');
    const gap = Array.isArray(status.score) ? Math.abs(status.score[0] - status.score[1]) : 9, close = gap <= 3 && Math.max(...(status.score ?? [0])) > 4;
    const want = calm ? 0 : Math.min(1, 0.45 + (hurry ? 0.4 : 0) + (close ? 0.2 : 0) + Math.min(0.15, lootOf(s, me) * 0.03));
    heat += (want - heat) * 0.02;
    const result = screen === 'results', pace = hurry && !calm ? 1.06 : 1;
    level('folk', calm ? (result ? 0.34 : menu ? 0.3 : 0.22) : 0);
    level('battle', calm ? 0 : 0.2 + 0.24 * heat, pace);
    level('drumLoop', !calm && (hurry || close) ? 0.55 : 0, pace);
    level('crowd', menu && !result ? 0.05 : mode === 'warmup' ? 0.08 : 0.16 + 0.1 * heat);
    level('windLoop', !menu && s.map?.id === 'aqueduct' ? 0.3 : 0);
    level('streamLoop', !menu && s.map?.id === 'fountainSquare' ? 0.12 : 0);
    const down = screen === 'play' && !!me && !me.alive && !me.out && mode !== 'warmup';
    if (down !== muffled) audio.muffle((muffled = down) ? 0.62 : 0, down ? 0.25 : 0.5);
  }

  return {
    audio,
    /** Sounds of menus and of the own hands: names of the stage plus full, draw, ultReady, throw. */
    ui(name) {
      if (name === 'draw') {
        drawing?.stop(0.03);
        drawing = play('draw', { rate: (BOW[view?.me?.hero] ?? 1) * 1.05, bus: 'ui' });
        return;
      }
      play(name === 'win' ? 'best' : name in SOUNDS || LIBRARY.includes(name) ? name : 'tap');
    },
    update(state, dt, where = 'play') {
      view = state;
      screen = where;
      clock += dt;
      const b = state.body ?? { x: 0, y: 0, z: 0 };
      // The ears turn like a three.js camera: 0 looks north, left is positive. Our yaw 0 looks east and right is positive.
      audio.listener({ x: b.x, y: b.y + 1.6, z: b.z, yaw: -state.look.yaw - Math.PI / 2 });
      if (!state.holding && drawing) drawing.stop(0.06), (drawing = null);
      if (where === 'play' || where === 'lobby') {
        for (const e of state.events ?? []) hear(e, state);
        motion(state, dt);
        rounds(state);
      }
      while (sparks.length && clock - sparks[0].at > 1) sparks.shift();
      music(state);
    },
    enabled: (on) => audio.enabled(on),
    dispose: () => audio.dispose(),
  };
}
