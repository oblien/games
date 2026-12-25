// Which fact sounds like what. A table and one pure function, tested in Node. No audio code in here.
import { GOODS, THING, thing } from '../data/goods.js';
import { NPC } from '../data/people.js';

const file = (name, volume, more) => ({ url: `./assets/snd/${name}.mp3`, volume, ...more });
const noise = (o) => ({ wave: 'noise', ...o });

/** name -> file of the original game, ready sound of shared/audio.js, or a recipe */
export const SOUNDS = {
  // original recordings, they are loud, so all of them are turned down
  grab: file('grab', 0.4), thud: file('thud', 0.42), whoosh: file('whoosh', 0.3), shove: file('shove', 0.42), slap: file('slap', 0.75), slip: file('slip', 0.5), bonk: file('bonk', 0.4), crash: file('crash', 0.5), clatter: file('clatter', 0.7, { max: 4 }),
  splat: file('splat', 0.7), yoink: file('yoink', 0.32), struggle: file('struggle', 0.24, { max: 2, gap: 0.5 }), register: file('register', 0.4), money: file('coin', 0.36), beep: file('beep', 0.34, { vary: [0, 0] }), stampIt: file('stamp', 0.7), alert: file('alert', 0.3, { max: 1, gap: 1.5 }),
  // hands
  pop: 'pop', glass: { use: 'glass', level: -19 }, sparkle: { use: 'sparkle', level: -21 }, crunch: 'crunch', gulp: 'gulp', paper: { use: 'pageTurn', level: -18 }, wrong: { use: 'wobble', level: -20 }, boing: { use: 'boing', level: -19 },
  swish: { level: -16, layers: [noise({ bandpass: [900, 3800, 0.16], q: 1.4, attack: 0.04, decay: 0.18 }), { at: 0.13, wave: 'sine', freq: [520, 880, 0.05], decay: 0.14, volume: 0.9 }, { at: 0.2, notes: 'E6 A6', step: 0.05, wave: 'tri', decay: 0.18, volume: 0.5 }] },
  catch: { level: -17, layers: [{ wave: 'sine', freq: [240, 420, 0.05], decay: 0.12 }, noise({ bandpass: 1600, q: 1, decay: 0.06, volume: 0.6 }), { at: 0.05, notes: 'C6 G6', step: 0.045, wave: 'tri', decay: 0.16, volume: 0.6 }] },
  creak: { level: -17, gap: 0.3, layers: [{ wave: 'saw', freq: [[0, 74], [0.2, 96], [0.34, 70], [0.5, 128]], tremolo: [31, 0.9], bandpass: [700, 1500], q: 3.2, attack: 0.04, hold: 0.36, decay: 0.16 }, { wave: 'dust', freq: 60, bandpass: 1900, q: 2, hold: 0.4, decay: 0.12, volume: 0.6 }] },
  boom: { level: -13, layers: [{ wave: 'sine', freq: [120, 42, 0.16], decay: 0.42 }, noise({ lowpass: [900, 120], decay: 0.3, volume: 0.7 })] },
  squeal: { level: -20, layers: [{ wave: 'saw', freq: [900, 1500, 0.16], vibrato: [22, 0.8], bandpass: 1700, q: 5, attack: 0.02, hold: 0.1, decay: 0.14 }] },
  shine: { level: -18, layers: [{ wave: 'sine', freq: [1500, 2300, 0.09], attack: 0.01, decay: 0.1 }, { at: 0.1, wave: 'sine', freq: [1700, 2600, 0.09], decay: 0.12 }, { at: 0.24, notes: 'G6 C7', step: 0.05, wave: 'tri', decay: 0.25, volume: 0.45 }] },
  // people and voices without words
  hey: { level: -17, layers: [{ wave: 'saw', freq: [[0, 230], [0.07, 330], [0.24, 250]], vowel: 'e', attack: 0.015, hold: 0.09, decay: 0.16 }, noise({ bandpass: 2400, q: 0.8, decay: 0.05, volume: 0.25 })] },
  ahem: { level: -20, gap: 0.8, layers: [{ wave: 'saw', freq: [150, 130, 0.1], vowel: 'a', decay: 0.12 }, { at: 0.17, wave: 'saw', freq: [[0, 165], [0.1, 150], [0.3, 105]], vowel: 'e', attack: 0.02, hold: 0.12, decay: 0.18 }] },
  grumble: { level: -18, gap: 0.5, layers: [{ wave: 'saw', freq: [[0, 140], [0.12, 165], [0.45, 90]], vowel: 'o', tremolo: [17, 0.6], attack: 0.03, hold: 0.24, decay: 0.24 }] },
  haha: { level: -20, gap: 1.2, layers: [{ wave: 'saw', notes: 'E4 D4 C4 B3', step: 0.13, vowel: 'a', attack: 0.012, decay: 0.1 }, noise({ bandpass: 1900, q: 1, repeat: [4, 0.13, 0.9], decay: 0.05, volume: 0.35 })] },
  aww: { level: -19, layers: [{ wave: 'saw', freq: [[0, 300], [0.14, 370], [0.42, 250]], vowel: 'o', attack: 0.04, hold: 0.2, decay: 0.2 }] },
  bleat: { level: -17, gap: 0.8, layers: [{ wave: 'saw', freq: [[0, 420], [0.1, 470], [0.62, 380]], vowel: 'a', vibrato: [9, 1.3], tremolo: [9, 0.55], attack: 0.03, hold: 0.42, decay: 0.2 }] },
  chitter: { level: -20, gap: 0.6, layers: [{ wave: 'square', freq: [700, 1100, 0.06], bandpass: 1700, q: 2, repeat: [6, 0.07, 0.95, 1.03], decay: 0.05 }] },
  snore: { level: -22, gap: 1.5, layers: [noise({ bandpass: [240, 420], q: 3, tremolo: [24, 0.9], attack: 0.25, hold: 0.3, decay: 0.3 }), { at: 1, wave: 'sine', freq: [900, 620, 0.4], attack: 0.1, hold: 0.2, decay: 0.2, volume: 0.25 }] },
  robot: { level: -23, layers: [{ wave: 'square', notes: 'C6 F6', step: 0.06, lowpass: 2600, decay: 0.05 }] },
  // machines and doors
  chime: { level: -19, vary: [0, 0], reverb: [1, 0.2], layers: [{ notes: 'G5 E5 C5', step: 0.13, wave: 'modal', modes: 'bell', decay: 0.8 }, { notes: 'G4 E4 C4', step: 0.13, wave: 'sine', decay: 0.4, volume: 0.5 }] },
  shutter: { level: -14, gap: 1, layers: [{ wave: 'dust', freq: 240, bandpass: 1300, q: 1, hold: 0.7, decay: 0.2, volume: 0.9 }, { wave: 'saw', freq: [110, 62, 0.8], lowpass: 700, tremolo: [26, 0.8], hold: 0.65, decay: 0.15, volume: 0.7 }, { at: 0.85, wave: 'modal', modes: 'metal', freq: 95, decay: 0.6 }, { at: 0.85, wave: 'sine', freq: [90, 40, 0.1], decay: 0.4 }] },
  powerOff: { level: -14, gap: 1, layers: [{ wave: 'saw', freq: [220, 28, 1.1], lowpass: [1800, 160], hold: 0.8, decay: 0.4 }, { wave: 'metal', decay: 0.12, volume: 0.5 }] },
  powerOn: { level: -16, gap: 1, layers: [{ wave: 'saw', freq: [40, 220, 0.6], lowpass: [200, 2400], hold: 0.45, decay: 0.3 }, { at: 0.55, notes: 'C5 G5 C6', step: 0.06, wave: 'tri', decay: 0.3 }] },
  shipHorn: { level: -13, gap: 4, reverb: [2.4, 0.3], layers: [{ wave: 'saw', freq: 73, unison: [3, 9], lowpass: 620, attack: 0.16, hold: 1.1, decay: 0.7 }, { wave: 'saw', freq: 110, lowpass: 520, attack: 0.2, hold: 1.1, decay: 0.7, volume: 0.6 }] },
  truckHorn: { level: -15, gap: 1, layers: [{ wave: 'saw', freq: 233, unison: [2, 8], lowpass: 1700, attack: 0.01, hold: 0.14, decay: 0.08, repeat: [2, 0.24, 1] }, { wave: 'saw', freq: 294, lowpass: 1500, attack: 0.01, hold: 0.14, decay: 0.08, repeat: [2, 0.24, 1], volume: 0.8 }] },
  bus: { level: -13, gap: 2, layers: [{ wave: 'saw', freq: [370, 330, 0.7], unison: [2, 10], lowpass: 1500, attack: 0.02, hold: 0.45, decay: 0.3 }, { wave: 'brown', lowpass: 300, attack: 0.3, hold: 0.6, decay: 0.8, volume: 0.9 }] },
  // Mr. Crumb: tuba, always the same three notes
  tubaIn: { level: -13, gap: 2, reverb: [0.7, 0.12], layers: [{ notes: 'C2 G1 C2 Eb2', step: 0.21, wave: [1, 0.7, 0.55, 0.35, 0.22, 0.12], lowpass: [500, 260], attack: 0.025, hold: 0.07, decay: 0.16 }, noise({ lowpass: 240, repeat: [4, 0.21, 1], decay: 0.05, volume: 0.35 })] },
  tubaNo: { level: -12, gap: 1, layers: [{ notes: 'Eb2 D2 Db2 C2', step: 0.17, wave: [1, 0.7, 0.55, 0.35, 0.22], lowpass: 480, attack: 0.02, hold: 0.08, decay: 0.14 }, { at: 0.68, wave: [1, 0.7, 0.5, 0.3], freq: [65, 58, 0.5], vibrato: [5, 0.7, 0.1], lowpass: 460, attack: 0.02, hold: 0.4, decay: 0.25 }] },
  hmm: { level: -16, gap: 0.8, layers: [{ wave: [1, 0.6, 0.4, 0.2], freq: [[0, 98], [0.12, 87], [0.3, 131]], lowpass: 640, attack: 0.03, hold: 0.22, decay: 0.16 }] },
  // the day
  bell: { use: 'bell', level: -15 }, gong: { use: 'gong', level: -15 }, fanfare: { use: 'fanfare', level: -14 }, tada: { use: 'tada', level: -15 }, sad: { use: 'sadTrombone', level: -16 }, cheer: { use: 'crowdCheer', level: -19 }, ooh: { use: 'crowdOoh', level: -20 }, rimshot: { use: 'rimshot', level: -17 }, whistleEnd: { use: 'whistleEnd', level: -18 },
  cluck: { use: 'quack', level: -18 }, clown: { use: 'clownHorn', level: -16 }, squeak: 'squeak', heart: 'heart', door: 'door', honk: 'honk', whiz: { use: 'slideUp', level: -20 }, sunk: { use: 'slideDown', level: -20 }, kazoo: { use: 'kazoo', level: -20 },
  rushBell: { level: -16, gap: 1, layers: [{ wave: 'modal', modes: 'bell', freq: 1180, repeat: [9, 0.075, 0.96], decay: 0.22 }, { wave: 'modal', modes: 'bell', freq: 1480, repeat: [9, 0.075, 0.96], decay: 0.18, volume: 0.6 }] },
  // interface
  count: { use: 'countdown', level: -17 }, print: { level: -25, gap: 0.05, layers: [{ wave: 'square', freq: 190, repeat: [5, 0.022, 0.95], lowpass: 2400, decay: 0.02 }, noise({ bandpass: 2600, q: 1, repeat: [5, 0.022, 0.95], decay: 0.015, volume: 0.7 })] },
  star0: { level: -14, layers: [{ wave: 'sine', freq: [150, 60, 0.07], decay: 0.2 }, { at: 0.02, notes: 'C5 E5', step: 0.06, wave: 'modal', modes: 'bell', decay: 0.6, volume: 0.8 }] },
  star1: { level: -14, layers: [{ wave: 'sine', freq: [160, 60, 0.07], decay: 0.2 }, { at: 0.02, notes: 'E5 G5', step: 0.06, wave: 'modal', modes: 'bell', decay: 0.6, volume: 0.8 }] },
  star2: { level: -12, layers: [{ wave: 'sine', freq: [170, 50, 0.08], decay: 0.28 }, { at: 0.02, notes: 'G5 C6 E6 G6', step: 0.07, wave: 'modal', modes: 'bell', decay: 0.9, volume: 0.8 }] },
  verdict: file('stamp', 0.8, { vary: [120, 0.1] }), sticker: { use: 'pop', level: -18 }, flip: { use: 'pageTurn', level: -19 }, closedStamp: file('crash', 0.5),
};
/** Loops that follow a state instead of a fact. */
export const UI_SOUNDS = { tap: 'tap', pick: 'pick', back: 'back', open: 'open', close: 'close', start: 'ready', tick: 'tick', hover: 'hover', toast: 'message', announce: 'announce', warn: 'warn', go: 'go', message: 'message', stamp: 'stampIt', confirm: 'confirm' };

const EMOTE_SOUND = ['haha', 'heart', 'wrong', 'grumble', 'aww', 'cluck', 'cheer', 'snore'];
const massOf = (t) => GOODS[t]?.mass ?? thing(t)?.mass ?? 0.6;
/** Small things sound high, heavy ones low. */
export const weightRate = (t) => Math.max(0.72, Math.min(1.35, 1.28 - massOf(t) * 0.33));
/** Beeps climb a pentatonic ladder with the row of perfect ones, in cents. */
export const LADDER = [0, 200, 400, 700, 900, 1200, 1400, 1600, 1900, 2100, 2400];
export const beepDetune = (n) => LADDER[Math.max(0, Math.min(LADDER.length - 1, n | 0))];
/** Every clerk shouts at a pitch of their own. */
export const voiceOf = (id) => [0, 320, -260, 540, 160, -420, 430, -120][(((id | 0) % 8) + 8) % 8];

/**
 * What to play for a fact.
 * @param {string} name @param {any} d
 * @param {{me:number, team?:number, teamOf?:(id:number)=>number}} c
 * @returns {{s:string, v?:number, r?:number, d?:number, x?:number, z?:number, wait?:number, near?:boolean}[]} near: right in the ear, without a place
 */
export function cues(name, d = {}, c = { me: -1 }) {
  const at = d.x === undefined ? {} : { x: d.x, z: d.z }, mine = d.by === c.me || d.who === c.me, v = mine ? 1 : 0.7;
  const one = (s, o) => [{ s, v, ...at, ...o }], ours = d.team === undefined || d.team === (c.team ?? 0);
  switch (name) {
    case 'take': return d.t === THING.COIN ? one('money', { r: 1.2, v: 0.6 }) : one('grab', { r: weightRate(d.t) });
    case 'place': return d.ok ? [...one('thud', { r: weightRate(d.t) * 1.2, v: v * 0.8 }), ...one('pop', { d: Math.min(6, d.n | 0) * 90, v: v * 0.7 })] : one('wrong');
    case 'give': return one('heart');
    case 'drop': return one('thud', { r: weightRate(d.t), v: v * 0.55 });
    case 'throw': return one('whoosh', { r: 1.25 - 0.4 * (d.w || 0), v: v * (0.7 + 0.5 * (d.w || 0)) });
    case 'swish': return one('swish', { d: Math.min(9, Math.round(d.dist || 0)) * 60, v: v * 1.1 });
    case 'catch': return one('catch', { d: Math.min(6, (d.n || 1) - 1) * 200 });
    case 'break': return [1, 2, 4, 8, 10].includes(d.t) ? [...one('splat', { v: 0.9 }), ...(d.t === 2 || d.t === 8 ? [] : one('glass', { v: 0.6 }))] : d.t === 0 ? one('splat', { v: 0.9 }) : one('clatter', { r: 1.1, v: 0.8 });
    case 'burst': return [...one('crash', { r: 1.35, v: 0.6 }), ...one('clatter', { wait: 0.08 })];
    case 'thud': return one('thud', { r: weightRate(d.t), v: Math.min(1, (d.v || 3) / 8) });
    case 'shove': return one('shove');
    case 'slap': return one('whoosh', { r: 1.5, v: v * 0.5 });
    case 'hit': return d.how === 'slap' ? one('slap', { v: Math.max(v, 0.8) }) : d.how === 'cart' ? [...one('crash', { r: 1.2, v: 0.7 }), ...one('honk', { v: 0.6 })] : d.how === 'animal' ? one('squeak') : d.down ? [...one('bonk'), ...one('thud', { wait: 0.22, v: 0.8 })] : one('bonk', { r: 1.35, v: 0.55 });
    case 'bump': return one('boing', { v: 0.6 });
    case 'slip': return [...one('slip'), ...one('thud', { wait: 0.32, r: 0.9 }), ...(d.who === c.me ? one('ooh', { wait: 0.4, v: 0.5 }) : [])];
    case 'lift': return one('yoink');
    case 'yeet': return [...one('whoosh', { r: 0.8, v: 1 }), ...one('whiz', { v: d.spin ? 1 : 0.7 })];
    case 'land': return [...one('bonk', { r: 0.85 }), ...one('thud', { r: 0.75 }), ...((d.hits || 0) > 1 ? one('rimshot', { wait: 0.35 }) : [])];
    case 'free': return one('boing');
    case 'tug': return one('struggle');
    case 'tugEnd': return one('pop', { r: 0.8 });
    case 'five': return [...one('slap', { r: 1.35, v: 1 }), ...one('sparkle', { wait: 0.05 })];
    case 'jitter': return one('wrong', { r: 1.4 });
    case 'creak': return one('creak', { v: 1 });
    case 'timber': return [...one('boom', { v: 1 }), ...one('crash', { r: Math.max(0.7, 1.08 - 0.08 * (d.n || 1)), v: 1 }), ...one('clatter', { wait: 0.1 })];
    case 'heaved': return [...one('thud', { r: 0.7 }), ...one('sparkle', { wait: 0.1 })];
    case 'spill': return one('splat', { v: 0.6, r: 0.85 });
    case 'mopped': return one('shine');
    case 'crash': return [...one('crash', { r: 1.15, v: Math.min(1, (d.v || 5) / 8) }), ...one('clatter', { wait: 0.06 })];
    case 'ride': return one('squeak');
    case 'lean': return one('creak', { r: 1.2 });
    case 'bigDrop': return [...one('boom', { v: 1 }), ...one('crash', { r: 0.7 })];
    case 'bigDone': return one('tada', { v: 0.8 });
    case 'scan': return d.q === 2 ? [...one('beep', { d: beepDetune(d.n), v: mine ? 1 : 0.5 }), ...(mine && d.n >= 4 ? one('sparkle', { v: 0.5 }) : [])] : one('beep', { d: d.q === 1 ? -200 : -900, v: mine ? 0.8 : 0.35 });
    case 'forgot': return one('wrong');
    case 'sale': return [...one('register', { v: mine ? 1 : 0.6 }), ...one('money', { wait: 0.14, r: 1 + Math.min(0.4, (d.tip || 0) / 60), v: ours ? 0.8 : 0.3 })];
    case 'excuse': return one('ahem', { d: ((d.npc || 0) % 5) * 130 - 260 });
    case 'storm': return one('grumble', { d: ((d.npc || 0) % 5) * 110 - 200 });
    case 'paper': return [{ s: 'paper', v: 0.9, ...at }, { s: 'stampIt', v: ours ? 1 : 0.3, near: true, wait: 0.55 }];
    case 'torn': return [{ s: 'paper', r: 1.3, near: true }, { s: 'sparkle', near: true, wait: 0.15 }];
    case 'rage': return one('grumble', { v: 1 });
    case 'calm': return one('heart');
    case 'laugh': return one('haha', { v: Math.min(1, 0.4 + (d.n || 1) * 0.12) });
    case 'thief': return [{ s: 'alert', near: true, v: 0.9 }];
    case 'caught': return [...one('bonk'), { s: 'tada', near: true, v: 0.7, wait: 0.12 }];
    case 'gone': return [{ s: 'sunk', near: true, v: 0.8 }];
    case 'fight': return one('struggle', { v: 1 });
    case 'out': return [...one('whiz'), ...one('door', { wait: 0.25 })];
    case 'animal': return d.kind === NPC.RACCOON ? one('chitter', { v: 1 }) : d.kind === NPC.GOAT ? one('bleat', { v: 1 }) : one('cluck', { v: 1 });
    case 'eat': return one('crunch');
    case 'truck': return [{ s: 'truckHorn', ...at, v: 1 }];
    case 'van': return [{ s: 'truckHorn', near: true, v: 0.6, r: 1.25 }];
    case 'vanItem': return one('pop', { d: Math.max(0, 6 - (d.left | 0)) * 200, v: 1 });
    case 'vanDone': return [{ s: 'fanfare', near: true, v: 0.8 }, ...one('truckHorn', { wait: 0.4, r: 1.25 })];
    case 'bigNew': return one('boom');
    case 'cake': return [{ s: 'bell', near: true }];
    case 'leak': return [{ s: 'sunk', near: true, v: 0.7 }];
    case 'fixed': return one('sparkle', { v: 1 });
    case 'wave': return [{ s: 'shipHorn', near: true, v: 0.9 }];
    case 'power': return [{ s: d.on ? 'powerOn' : 'powerOff', near: true, v: 1 }];
    case 'bus': return [{ s: 'bus', near: true, v: 0.8 }];
    case 'gate': return [{ s: 'door', near: true, v: d.on ? 0.5 : 0.35, r: d.on ? 1 : 0.8 }];
    case 'megaphone': return [{ s: 'kazoo', near: true }];
    case 'boss': return d.on === 1 ? [{ s: 'tubaIn', near: true }] : d.on === 2 ? [{ s: 'door', near: true, v: 0.8 }, { s: 'tubaIn', near: true, v: 0.9, wait: 0.25 }] : [{ s: 'door', near: true, v: 0.5 }];
    case 'spot': return one('hmm', { v: 1 });
    case 'blamed': return [{ s: 'stampIt', near: true, v: d.who === c.me ? 1.1 : 0.7 }, { s: 'tubaNo', near: true, v: d.who === c.me ? 1 : 0.6, wait: 0.1 }, ...(d.who === c.me ? [{ s: 'cluck', near: true, wait: 0.95 }] : one('haha', { wait: 0.9, v: 0.6 }))];
    case 'bossSlip': return [...one('slip', { v: 1.1 }), ...one('boom', { wait: 0.35 }), { s: 'rimshot', near: true, wait: 0.75 }];
    case 'card': return [{ s: 'flip', near: true }];
    case 'open': return [{ s: 'shutter', near: true, r: 1.25, v: 0.7 }, { s: 'bell', near: true, wait: 0.55 }];
    case 'close': return [{ s: 'whistleEnd', near: true }, { s: 'shutter', near: true, wait: 0.4, v: 0.7 }];
    case 'rush': return [{ s: 'rushBell', near: true }];
    case 'sale2': return [{ s: 'bell', near: true, r: 1.2 }, { s: 'cheer', near: true, v: 0.6 }];
    case 'lastCall': return [{ s: 'gong', near: true }, { s: 'rushBell', near: true, wait: 0.3 }];
    case 'allHands': return [{ s: 'kazoo', near: true }, { s: 'cheer', near: true, wait: 0.2 }];
    case 'star': return [{ s: 'star' + Math.max(0, Math.min(2, (d.n || 1) - 1)), near: true }, { s: 'cheer', near: true, v: 0.7, wait: 0.1 }];
    case 'shut': return [{ s: 'shutter', near: true, v: 1 }, { s: 'sad', near: true, wait: 0.9 }];
    case 'dayWon': case 'golden2': return [{ s: ours ? 'fanfare' : 'sad', near: true, v: 0.8 }];
    case 'golden': return [{ s: 'tada', near: true }];
    case 'helped': return one('heart');
    case 'earn': return d.by === c.me ? [{ s: 'money', near: true, v: 0.5, r: 1.1 + Math.min(0.5, (d.n || 0) / 60) }] : [];
    case 'coin': return one('money', { r: 1.3, v: 0.6 });
    case 'picked': return [{ s: 'tada', near: true }];
    case 'call': return d.k === 5 || d.k === 6 ? one('hey', { d: voiceOf(d.by) + 300, v: 0.9 }) : one('hey', { d: voiceOf(d.by), v: 1 });
    case 'bot': return one('robot', { d: voiceOf(d.by) });
    case 'emote': return one(EMOTE_SOUND[d.e] ?? 'pop', { d: voiceOf(d.by) / 2 });
    case 'join': return [...one('whiz'), ...one('boom', { wait: 0.35, v: 0.6 })];
    case 'leave': return [{ s: 'door', near: true, v: 0.6 }];
    case 'nap': return d.on ? one('snore') : [];
    default: return [];
  }
}

/** Which song, and how hard it plays (0 to 1). pressed: seconds with Mr. Crumb in the store */
export function musicFor(screen, round, { boss = false, dark = false } = {}) {
  if (screen === 'title') return ['title', 0.3];
  if (screen === 'break') return ['break', 0.18];
  if (screen === 'vote') return ['break', 0.45];
  if (screen === 'results') return ['results', 0.3];
  if (screen === 'card') return [songOf(round), 0.25];
  if (boss) return ['crumb', round.last ? 0.9 : 0.5];
  if (screen === 'closing') return [songOf(round), 0.3];
  return [songOf(round), round.last ? 1 : dark ? 0.25 : round.hands ? 0.85 : round.rush ? 0.75 : 0.45];
}
const SONG = { 'corner-shop': 'shop', 'big-box': 'shop', 'the-hatch': 'arcade', 'deep-freeze': 'ice', 'the-ferry': 'sea', 'night-shift': 'night', 'main-street': 'street', 'twin-mall': 'street' };
const songOf = (round) => (round.mode === 'month' ? 'month' : SONG[round.map] ?? 'shop');
