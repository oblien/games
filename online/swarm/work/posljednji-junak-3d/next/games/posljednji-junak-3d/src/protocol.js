// THE CONTRACT between rules (src/sim, src/modes), network (src/net), picture (src/view), screens (src/ui) and sound (src/audio).
// Everybody reads this file. Nobody changes a name or a meaning alone. New OPTIONAL fields are fine.
//
// Units: u = world unit. A hero is a circle of 14 u. x right, y down, angles in radians from +x towards +y (so PI/2 looks down the screen).
// Times: ms on the host's clock (`ctx.time` in the rules, `net.hostTime()` in the browser). Never Date.now(), never performance.now().
import { struct, list, uint, range, angle, bool, oneOf, maybe, encode, decode } from '../../../shared/pack.js';

export const SLOTS = 4; // hero slots 0 to 3. A slot outlives the person who plays it.
export const TICK = 60, SNAPSHOT_HZ = 15, INPUT_HZ = 15;
/** Hard limits. The rules must never exceed them, the snapshot cuts the rest off. */
export const MAX = { foes: 64, shots: 24, zones: 20, things: 16, kolos: 2, cues: 24 };
export const NOBODY = 7; // "no slot" on the wire

// ------------------------------------------------------------------------------------------------------------------ names

/** What a hero is doing. `at` (start, ms) says how far along the pose is. */
export const ACTS = [
  'idle', 'strike1', 'strike2', 'finisher', 'counter', 'parry', 'brace', 'dash', 'weapon', 'rally',
  'link', // arm raised, waiting for others to join the Kolo
  'kolo', // part of a spinning ring, position comes from the ring
  'fly', // thrown by a friend, see Hero.fly
  'tumble', // pushed or knocked over
  'stagger', // hit
  'stunned', // blow was parried
  'down', // crawling, can be revived
  'lift', // helping somebody up
  'throw', // letter, log, cabbage, flag
  'dizzy', // after a Kolo
  'teeter', // arms windmill on the edge of the ring
  'hay', // out of the round, sits in the hay with a cabbage
  'taunt', // moustache twirl, victory line
  'work', // holds still in an objective ring
  'away', // carried off to the flag, not on the field
];
export const FOES = ['soldier', 'runner', 'guard', 'sharpshooter', 'sapper', 'outrider', 'drummer', 'medic', 'shield', 'leader', 'commander', 'keeper', 'marshal', 'bigdrum', 'shadow', 'dummy'];
/** wind: melee blow comes, `until` = contact. charge: running blow. aim: shot, `until` = shot. cast: signature move or bomb. gold: golden swing (Together!). broken: guard broken, helpless. */
export const FOE_STATES = ['walk', 'wind', 'charge', 'aim', 'cast', 'stun', 'gold', 'broken'];
export const SHOTS = ['ball', 'pistol', 'rifle', 'bomb', 'cabbage', 'letter', 'log', 'shell'];
/** Areas on the ground. Red-orange shapes fill up and are full at `until`. */
export const ZONES = [
  'disc', // danger circle: shells, bombs, lightning
  'lane', // danger lane from x, y along a, length len, half width r: leader rush, avalanche
  'line', // thin red aim line, locks 0.30 s before the shot
  'shock', // ring that grows from the middle to r between from and until. Dash through it
  'drum', // yellow, soldiers inside rush
  'mend', // mint, soldiers inside heal
  'fire', // burning ground
  'ice', // slippery
  'light', // braziers and bonfire light
  'mark', // "Over here!" marker of a friend
  'smoke',
  'slam', // golden swing cone: x, y, a, r
];
/** Things that lie, stand, walk or are carried. `holder` = slot or NOBODY. `v` = 0 to 1: fuel, health, progress. */
export const THINGS = ['letter', 'log', 'apple', 'cheese', 'pistol', 'flag', 'cart', 'scout', 'sheep', 'dog', 'drum', 'hat', 'sabre', 'fire', 'cage', 'brazier'];
/** Short happenings for picture and sound. Lossy by design, never drive rules with them. */
export const CUES = [
  'swing', // somebody swings (own swings are shown locally, not from here)
  'hit', // blade meets body. p = 0 light, 1 finisher, 2 counter
  'parry', // gold flash. p = parries in a row
  'block', // brace or shield took it
  'hurt', // a hero lost health. p = 0 to 7 strength
  'beaten', // a foe is out: cap flies, sits down, dust
  'dash',
  'rally', // p = 1: Oath Rally
  'shot', // muzzle flash at x, y towards a
  'sweep', // weapon blade. p = path
  'boom', // explosion. p = size
  'heal',
  'thunder', // x, y = struck foe
  'falcon', // x, y = struck foe, who = owner
  'burn',
  'down',
  'up', // revived
  'land', // end of a throw. p = 1: in water or hay
  'throw',
  'catch',
  'splat', // cabbage
  'out', // ring-out
  'teeter',
  'clap', // Kolo pulse
  'hop', // p = heroes on time, 7 = perfect
  'broken', // golden guard broken
  'pick', // gift, apple, seal
  'horn', // new wave
  'light', // fire lit, log on the fire
  'wall', // bumped into something
  'snap', // teammate shove
  'whistle', // countdown beat, round start
];
export const HEROES = ['vuk', 'jela', 'novak', 'milica', 'krsto', 'stana'];
export const WEAPONS = ['yatagan', 'ledenica', 'dzeferdar'];
export const GIFTS = ['falcon', 'circle', 'thunder', 'embers', 'giant', 'quick', 'wide', 'wind', 'steel', 'tea', 'echo', 'star'];
export const MODES = ['expedition', 'dawn', 'megdan'];
export const DIFFICULTIES = ['story', 'company', 'heroic'];
export const EMOTES = ['here', 'boost', 'link', 'thanks', 'cabbage', 'moustache'];
/** Four seats, each with a symbol so colour is never the only sign. */
export const SEAT_COLORS = ['#FFC94A', '#58D3F7', '#A7D84B', '#B07CF0'];
export const SEAT_SYMBOLS = ['sun', 'wave', 'leaf', 'star'];

// ------------------------------------------------------------------------------------------------------------------ input

/** Bits of `h` in the input frame */
export const HELD = { guard: 1, rally: 2, weapon: 4 };
/**
 * Continuous intent, sent every frame through net.sendInput (only the newest counts).
 * @typedef {Object} InputFrame
 * @property {number} x   stick, -1 to 1
 * @property {number} y   stick, -1 to 1, down is positive
 * @property {number} px  own position as shown on this player's screen
 * @property {number} py
 * @property {number} a   look angle
 * @property {number} h   HELD bits
 * @property {number} t   net.hostTime() when this frame was made
 * @property {number} q   newest Hero.q this player has accepted. While it differs from the host's, the host ignores px, py
 */
export const NEUTRAL = { x: 0, y: 0, px: 0, py: 0, a: 0, h: 0, t: 0, q: -1 };
const num = (v, min, max) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : null);
/** Never trust a guest. Returns a clean frame, or undefined to ignore it. */
export function cleanInput(raw) {
  if (!raw || typeof raw !== 'object') return undefined;
  const x = num(raw.x, -1, 1), y = num(raw.y, -1, 1), px = num(raw.px, -1500, 1500), py = num(raw.py, -1500, 1500), a = num(raw.a, -10, 10), t = num(raw.t, 0, 1e13);
  if (x === null || y === null || px === null || py === null || a === null || t === null) return undefined;
  const m = Math.hypot(x, y), k = m > 1 ? 1 / m : 1;
  return { x: x * k, y: y * k, px, py, a, h: (num(raw.h, 0, 7) ?? 0) | 0, t, q: (num(raw.q, -1, 255) ?? -1) | 0 };
}
/** Smaller numbers on the wire */
export const packInput = (f) => ({ x: Math.round(f.x * 100) / 100, y: Math.round(f.y * 100) / 100, px: Math.round(f.px * 10) / 10, py: Math.round(f.py * 10) / 10, a: Math.round(f.a * 100) / 100, h: f.h, t: Math.round(f.t), q: f.q });

/**
 * One-shot buttons through net.press(name, data). Applied exactly once by the host's action().
 * strike, parry, dash, weapon, rally (released before 0.25 s), link (held 0.25 s), toss (strike while carrying or sitting in the hay)
 * @typedef {{t:number, a:number, v:number}} Press  t = net.hostTime() at the press, a = aim angle, v = time of the picture of the foes the player saw (net.time() - net.delay)
 */
export const PRESSES = ['strike', 'parry', 'dash', 'weapon', 'rally', 'link', 'toss'];
/** Host side: a stamp may be at most this old or this far ahead (ms). */
export const STAMP = { back: 250, ahead: 20 };
export function cleanPress(data, now) {
  const t = num(data?.t, 0, 1e13) ?? now, a = num(data?.a, -10, 10) ?? 0, v = num(data?.v, 0, 1e13) ?? now;
  return { t: Math.min(now + STAMP.ahead, Math.max(now - STAMP.back, t)), a, v: Math.min(now, Math.max(now - STAMP.back, v)) };
}
/**
 * Requests with an answer through net.act(name, data). lobby.js owns pick, ready, option, start, ... These are ours:
 *   hero  { hero, weapon }        in camp and between legs. hero = id of HEROES, weapon = id of WEAPONS
 *   path  { path: 1 | 2 }         weapon path, asked once per road
 *   gift  { i: 0 | 1 | 2 }        pick one of the three cards offered in shared.crew[slot].cards
 *   vote  { i }                   next map or arena, index into shared.vote.cards
 *   twist { i }                   only the picker of shared.megdan
 *   emote { id }                  id = one of EMOTES
 *   cheer { n }                   taps since the last message, at most 8 per message, 2 messages per second
 *   look  { cape, hat, face, trail, toss }  small whole numbers, pure decoration
 *   skip  {}                      "go on" during tally and stop. All people skipping ends the phase early
 */
export const ACTIONS = ['hero', 'path', 'gift', 'vote', 'twist', 'emote', 'cheer', 'look', 'skip'];

/**
 * Reliable events, ctx.broadcast(name, data). Rare on purpose: together under 10 per second.
 * Every event carries `x, y` when it has a place. `slot`, `by`, `from` are slots.
 */
export const EVENTS = {
  goal: '{ text, n, of }  objective step done or new',
  wave: '{ kind }  alarm, ambush, reinforcements',
  down: '{ slot, by? }',
  up: '{ slot, by }',
  last: '{ slot }  LAST HERO',
  oath: '{ slot, up: [slots] }',
  candle: '{ left, inat }  company stands up again',
  gift: '{ slot, gift, rank, fusion? }',
  sabre: '{ slot, from?, why: "won"|"revive"|"found"|"dropped" }',
  together: '{ slots: [..], ms }  guard broken',
  hop: '{ slots: [..on time], of, x, y }',
  boost: '{ slot, by, water? }',
  boss: '{ kind, phase }',
  heave: '{ good, of }',
  round: '{ stage: "intro"|"fight"|"ko"|"over", n, winner? }',
  ko: '{ slot, by?, how: "edge"|"health" }',
  emote: '{ slot, id }',
  thing: '{ kind, slot?, what: "taken"|"lost"|"delivered"|"caught"|"stolen" }',
  leg: '{ won, stars, rows }  tally of a leg',
  seal: '{ slot }',
};

// --------------------------------------------------------------------------------------------------------------- snapshot
// 15 per second, lossy, must stand on its own. Hard limit of net.js: 1700 bytes. Our target: under 1200.
// Sizes with pack.js (6.4 bits per character): hero 11.6, foe 8.8, shot 13, zone 12.5, thing 7.4, cue 8.5 characters.
//   4 heroes + 28 foes +  8 shots                        = about  470
//   4 heroes + 64 foes + 24 shots + 12 zones + 24 cues   = about 1360 (worst case, tested in test/protocol.test.mjs)

const place = range(-1150, 1150, 1); // 12 bits
const fine = range(-1150, 1150, 0.25); // 14 bits, heroes

/** `at` and `until` travel as ms relative to the snapshot time, see pastMs / soonMs */
export const HeroRow = struct({
  slot: uint(2), x: fine, y: fine, a: angle(8), act: oneOf(ACTS),
  age: uint(8), // ms since the act began / 16, up to 4 s
  hp: uint(8), stamina: uint(7), rally: uint(7),
  q: uint(4), // position override number, see InputFrame.q
  safe: bool, fast: bool, slow: bool, shield: bool,
  beats: uint(2), // strikes in a row, for the diamonds over the blade
  aid: uint(5), // revive ring 0 to 31
});
export const FoeRow = struct({
  id: uint(9), kind: oneOf(FOES), x: place, y: place, a: angle(6), hp: uint(4), state: oneOf(FOE_STATES),
  soon: uint(6), // ms until contact, shot or end of the state / 32
});
export const ShotRow = struct({
  id: uint(7), kind: oneOf(SHOTS), by: uint(3), // slot, or NOBODY for the garrison
  x: place, y: place, tx: place, ty: place, // flies from x, y to tx, ty in a straight line or an arc
  age: uint(7), span: uint(8), // ms / 16
});
export const ZoneRow = struct({ id: uint(6), kind: oneOf(ZONES), x: place, y: place, a: angle(6), r: uint(9), len: uint(10), age: uint(7), span: uint(8) }); // ms / 32
export const ThingRow = struct({ id: uint(5), kind: oneOf(THINGS), x: place, y: place, a: angle(5), holder: uint(3), v: uint(6) });
export const KoloRow = struct({ mask: uint(4), x: place, y: place, r: uint(7), spin: angle(8), left: uint(6), pulls: list(angle(4), 4) }); // left: ms / 125. pulls: one per slot in mask, low slot first
export const BossRow = struct({ id: uint(9), hp: uint(10), phase: uint(2), guard: uint(2) }); // hp 0 to 1023, guard = parries still needed for Together!
export const CueRow = struct({ n: uint(8), kind: oneOf(CUES), x: place, y: place, a: angle(6), who: uint(3), p: uint(3), foe: maybe(uint(9)) });
export const Snap = struct({
  scene: uint(5), // run.scene % 32. A snapshot of another scene than shared.run is not drawn
  heroes: list(HeroRow, SLOTS),
  foes: list(FoeRow, MAX.foes),
  shots: list(ShotRow, MAX.shots),
  zones: list(ZoneRow, MAX.zones),
  things: list(ThingRow, MAX.things),
  kolos: list(KoloRow, MAX.kolos),
  boss: maybe(BossRow),
  ring: maybe(struct({ x: place, y: place, r: range(0, 511, 1), hot: bool })), // Megdan edge
  bar: uint(7), // main objective 0 to 100: cart food, flag, fuel, holding a ring
  dawn: uint(7), // Until Dawn: share of the night that is over, 0 to 100
  cues: list(CueRow, MAX.cues), // every cue is repeated in three snapshots, `n` counts up and wraps at 256
});
/** @param {object} rows plain rows with the wire fields above */
export const packSnapshot = (rows) => encode(Snap, rows);
/** @returns {object|null} null when damaged */
export const openSnapshot = (text) => decode(Snap, text);
/** ms -> wire and back. step is 16 for heroes and shots, 32 for foes and zones. */
export const toAge = (now, at, step) => Math.max(0, now - at) / step;
export const fromAge = (time, age, step) => time - age * step;
export const toSoon = (now, until, step = 32) => Math.ceil(Math.max(0, until - now) / step);
export const fromSoon = (time, soon, step = 32) => time + soon * step;

// ----------------------------------------------------------------------------------------------------------- shared state
/**
 * Reliable, public, sent when a top-level key changes (at most 10 times per second). Keep fast numbers out of here.
 * @typedef {Object} Shared
 * @property {object} lobby      view of shared/lobby.js
 * @property {Run} run
 * @property {Crew[]} crew       always SLOTS rows
 * @property {Goal|null} goal    only during a mission
 * @property {Megdan|null} megdan
 * @property {Vote|null} vote
 * @property {Tally|null} tally
 */
/**
 * @typedef {Object} Run
 * @property {'expedition'|'dawn'|'megdan'} mode
 * @property {number} scene      counts up with every new place, so late packets of the old place are dropped
 * @property {'camp'|'intro'|'mission'|'tally'|'megdan'|'stop'|'end'} phase
 * @property {string} place      'camp' | 'map:0' to 'map:23' | 'ring:guvno' ... (key of ARENAS)
 * @property {string} next       place that follows, as soon as it is known, '' before. The picture builds it ahead in small slices
 * @property {number} seed       decoration and weather
 * @property {number} at         ms the phase began
 * @property {number} until      ms the phase ends, 0 = open
 * @property {number} book
 * @property {number[]} road     map ids of this road
 * @property {number} leg        0 to 2
 * @property {(number|null)[]} stars  per leg
 * @property {number} candles
 * @property {number} inat       0 to 3
 * @property {number} sabre      slot of the Golden Sabre or NOBODY
 * @property {number} last       slot of the Last Hero right now or NOBODY
 * @property {number} lastUntil  ms
 * @property {'story'|'company'|'heroic'} difficulty
 */
/**
 * @typedef {Object} Crew        one hero slot
 * @property {string|null} seat  seat id of the person or bot who plays it, null = nobody
 * @property {string} name
 * @property {boolean} bot
 * @property {string} hero       id of HEROES
 * @property {string} weapon     id of WEAPONS
 * @property {number} path       0 none yet, 1 or 2
 * @property {Record<string, number>} gifts  gift id -> rank
 * @property {string[]} fusions  active fusions
 * @property {string[]|null} cards  gift cards waiting for a choice
 * @property {number} cardsUntil ms
 * @property {boolean} askPath   weapon path is waiting for a choice
 * @property {number} hpMax
 * @property {number} downUntil  ms the down time ends, 0 = standing
 * @property {number} glory      on this road
 * @property {number} embers     Megdan comeback flames, 0 to 3
 * @property {{cape:number, hat:number, face:number, trail:number, toss:number}} look
 */
/**
 * @typedef {Object} Goal
 * @property {string} mission    letters fires caravan scouts defend summit dawn
 * @property {number} step       counts up, a new number means a new line on screen
 * @property {string} text       key of STRINGS.goals in src/ui/strings.js
 * @property {number} n          done
 * @property {number} of         needed
 * @property {number} until      ms, 0 = no clock
 * @property {{x:number, y:number, r:number, kind:string, lit:boolean, v:number, thing?:number}[]} targets  kind: letter fire scout leader home flag cart seal wood road. thing = id to follow
 * @property {string} boss       foe kind or ''
 */
/**
 * @typedef {Object} Megdan
 * @property {'duel'|'standing'|'companies'} rule
 * @property {string} arena
 * @property {string} twist      '' or key of TWISTS
 * @property {number} round
 * @property {number} need       points or rounds to win
 * @property {number[]} score    per slot (per team in companies)
 * @property {number[]} teams    team per slot, or -1
 * @property {number} alive      bit mask of slots
 * @property {'intro'|'fight'|'ko'|'pick'|'over'} stage
 * @property {number} until      ms
 * @property {number} picker     slot that picks the twist, or NOBODY
 * @property {string[]} cards    three twists
 * @property {number} winner     slot, or NOBODY
 * @property {boolean} forSabre  between two missions of a road
 */
/** @typedef {{kind:'map'|'arena', cards:(number|string)[], votes:Record<number, number>, until:number}} Vote  votes: slot -> card index */
/** @typedef {{won:boolean, stars:number, rows:{slot:number, glory:number, award:string, deeds:Record<string, number>}[]}} Tally */

// ------------------------------------------------------------------------------------------------------------ checkpoint
/**
 * What a new host needs. Public, every 4 s and at every objective, target under 2.5 KB (hard limit 7.9 KB).
 * Soldiers, shots, zones and cues are never saved: the wave is placed again 300 u or more away from every hero.
 * @typedef {Object} Saved
 * @property {number} v          SAVE_VERSION. Another number = start in camp
 * @property {object} lobby
 * @property {Run} run
 * @property {object[]} crew     Crew without seat texts plus { hp, x, y, stamina, rally, downs, deeds }
 * @property {object|null} goal  whatever the mission script returns from save()
 * @property {object|null} megdan
 * @property {number} rng
 */
export const SAVE_VERSION = 1;

// ----------------------------------------------------------------------------------------------------------------- view
/**
 * What picture, HUD and sound read. ONE persistent tree: the same objects live for the whole session and are updated in place.
 * The figures keep their pose memory in a WeakMap keyed by these objects, so never replace or copy them.
 * Pools: `on === false` means "draw nothing".
 * @typedef {Object} ViewState
 * @property {number} now        net.hostTime(). Telegraphs are drawn against this clock, so they are full exactly at contact
 * @property {number} dt         s since the last frame
 * @property {number} me         own slot, or -1 while only watching
 * @property {number} watch      slot the camera follows
 * @property {Run} run           from shared (never null, phase 'camp' before anything arrived)
 * @property {Crew[]} crew       from shared, SLOTS rows
 * @property {Goal|null} goal
 * @property {Megdan|null} megdan
 * @property {Vote|null} vote
 * @property {Tally|null} tally
 * @property {HeroView[]} heroes SLOTS objects
 * @property {FoeView[]} foes    MAX.foes objects
 * @property {ShotView[]} shots
 * @property {ZoneView[]} zones
 * @property {ThingView[]} things
 * @property {KoloView[]} kolos
 * @property {{on:boolean, foe:FoeView|null, hp:number, phase:number, guard:number}} boss
 * @property {{on:boolean, x:number, y:number, r:number, hot:boolean}} ring
 * @property {number} bar        0 to 1
 * @property {number} dawn       0 to 1
 * @property {Cue[]} cues        new since the last frame, cleared by the client before the next one
 * @property {Aim} aim           own aiming help
 */
/**
 * @typedef {Object} HeroView
 * @property {boolean} on
 * @property {number} slot
 * @property {boolean} mine      this player's hero: position and act are predicted
 * @property {string} hero
 * @property {string} weapon
 * @property {number} x
 * @property {number} y
 * @property {number} z          height above the ground while flying
 * @property {number} a          look angle
 * @property {number} speed      u/s, from the shown movement
 * @property {number} way        movement angle
 * @property {string} act        one of ACTS
 * @property {number} at         ms the act began
 * @property {number} hit        ms of the last blow taken, -1e9 = never
 * @property {number} hold       until this time (ms) the pose is frozen: hit-stop
 * @property {number} hp
 * @property {number} hpMax
 * @property {number} stamina    0 to 100
 * @property {number} rally      0 to 100
 * @property {number} beats      0 to 3
 * @property {boolean} onBeat    the next strike would land in rhythm (own hero only)
 * @property {number} aid        revive ring 0 to 1
 * @property {number} downUntil  ms, 0 = standing
 * @property {boolean} safe
 * @property {boolean} fast
 * @property {boolean} slow
 * @property {boolean} shield
 * @property {ThingView|null} carry
 * @property {string} emote      '' or id
 * @property {number} emoteUntil
 */
/**
 * @typedef {Object} FoeView
 * @property {boolean} on
 * @property {number} id
 * @property {string} kind       one of FOES
 * @property {number} x
 * @property {number} y
 * @property {number} a
 * @property {number} speed
 * @property {number} way
 * @property {number} hp         0 to 1
 * @property {string} state      one of FOE_STATES
 * @property {number} at         ms the state began (as seen here)
 * @property {number} until      ms of contact, shot or end
 * @property {number} hit        ms of the last blow taken
 * @property {number} hold       hit-stop, like HeroView.hold
 * @property {boolean} marked    this blow threatens the own hero: the diamond is drawn large
 */
/** @typedef {{on:boolean, id:number, kind:string, by:number, x:number, y:number, z:number, a:number, fx:number, fy:number, tx:number, ty:number, at:number, until:number}} ShotView  x, y, z are already moved to `now` */
/** @typedef {{on:boolean, id:number, kind:string, x:number, y:number, a:number, r:number, len:number, at:number, until:number}} ZoneView */
/** @typedef {{on:boolean, id:number, kind:string, x:number, y:number, z:number, a:number, speed:number, holder:number, v:number}} ThingView */
/** @typedef {{on:boolean, mask:number, x:number, y:number, r:number, spin:number, until:number, pulls:number[]}} KoloView */
/** @typedef {{kind:string, x:number, y:number, a:number, who:number, p:number, foe:FoeView|null, mine:boolean}} Cue  mine = caused by or happening to the own hero */
/** @typedef {{on:boolean, a:number, reach:number, weapon:string, foe:FoeView|null}} Aim  weapon aim line while the button is held; foe = current target of the aim help */

const far = -1e9;
const pool = (n, make) => Array.from({ length: n }, (_, i) => make(i));
/** @returns {ViewState} */
export function createViewState() {
  return {
    now: 0, dt: 0, me: -1, watch: 0,
    run: { mode: 'expedition', scene: 0, phase: 'camp', place: 'camp', next: '', seed: 1, at: 0, until: 0, book: 0, road: [], leg: 0, stars: [], candles: 3, inat: 0, sabre: NOBODY, last: NOBODY, lastUntil: 0, difficulty: 'company' },
    crew: pool(SLOTS, emptyCrew), goal: null, megdan: null, vote: null, tally: null,
    heroes: pool(SLOTS, (slot) => ({
      on: false, slot, mine: false, hero: 'vuk', weapon: 'yatagan', x: 0, y: 0, z: 0, a: 0, speed: 0, way: 0, act: 'idle', at: 0, hit: far, hold: 0, hp: 100, hpMax: 100, stamina: 100, rally: 0, beats: 0, onBeat: false,
      aid: 0, downUntil: 0, safe: false, fast: false, slow: false, shield: false, carry: null, emote: '', emoteUntil: 0,
    })),
    foes: pool(MAX.foes, () => ({ on: false, id: -1, kind: 'soldier', x: 0, y: 0, a: 0, speed: 0, way: 0, hp: 1, state: 'walk', at: 0, until: 0, hit: far, hold: 0, marked: false })),
    shots: pool(MAX.shots, () => ({ on: false, id: -1, kind: 'ball', by: NOBODY, x: 0, y: 0, z: 0, a: 0, fx: 0, fy: 0, tx: 0, ty: 0, at: 0, until: 0 })),
    zones: pool(MAX.zones, () => ({ on: false, id: -1, kind: 'disc', x: 0, y: 0, a: 0, r: 0, len: 0, at: 0, until: 0 })),
    things: pool(MAX.things, () => ({ on: false, id: -1, kind: 'letter', x: 0, y: 0, z: 0, a: 0, speed: 0, holder: NOBODY, v: 0 })),
    kolos: pool(MAX.kolos, () => ({ on: false, mask: 0, x: 0, y: 0, r: 0, spin: 0, until: 0, pulls: [] })),
    boss: { on: false, foe: null, hp: 0, phase: 0, guard: 0 },
    ring: { on: false, x: 0, y: 0, r: 0, hot: false },
    bar: 0, dawn: 0, cues: [],
    aim: { on: false, a: 0, reach: 0, weapon: 'yatagan', foe: null },
  };
}
/** @returns {Crew} */
export function emptyCrew() {
  return { seat: null, name: '', bot: false, hero: 'vuk', weapon: 'yatagan', path: 0, gifts: {}, fusions: [], cards: null, cardsUntil: 0, askPath: false, hpMax: 100, downUntil: 0, glory: 0, embers: 0, look: { cape: 0, hat: 0, face: 0, trail: 0, toss: 0 } };
}

// ----------------------------------------------------------------------------------------------------------- small helpers
export const TAU = Math.PI * 2;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const angleTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
/** Signed shortest turn from a to b, -PI to PI */
export const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
/** 'map:7' -> { kind: 'map', id: 7 }, 'ring:guvno' -> { kind: 'ring', id: 'guvno' }, 'camp' -> { kind: 'camp', id: '' } */
export function openPlace(place) {
  const [kind, id = ''] = String(place).split(':');
  return { kind, id: kind === 'map' ? Number(id) : id };
}
