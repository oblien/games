// Modes, lobby options, clocks, decrees, pickups, experience. Numbers only, the behaviour lives in src/modes.
import { TEAMS } from '../config.js';
import { HEROES } from './heroes.js';
import { MAP_IDS } from './maps.js';

export const MODES = {
  heist: { id: 'heist', name: 'Hat Heist', text: 'Bring hats home. Rob the leaders.', goal: 'Bring hats home', teams: true, best: [6, 8], maps: ['sunCourt', 'fountainSquare'] },
  showdown: { id: 'showdown', name: 'Showdown', text: 'No second chances. Take every hat.', goal: 'Knock them all out', teams: true, best: [2, 2], maps: ['aqueduct', 'sunCourt'] },
  festival: { id: 'festival', name: "King's Festival", text: 'Four silly events. Tallest tower wins.', goal: 'Tallest tower wins', teams: false, best: [3, 5], maps: ['sunCourt', 'fountainSquare', 'aqueduct'] },
  road: { id: 'road', name: 'Rival Road', text: 'Beat each hero, win his hat.', goal: 'Take his hats', teams: true, solo: true, best: [1, 1], maps: ['aqueduct'] },
};
export const MODE_IDS = Object.keys(MODES);

/** Seconds and targets of Hat Heist. target[n] for teams of n, from tools/matches.mjs: about half the matches end before the bell. */
export const HEIST = { time: 240, target: [0, 7, 12, 16, 22], defeats: 20, decrees: [60, 120, 180], lastCall: 210, overtime: 60, bankFast: 0.5, crownGap: 6 };
export const SHOWDOWN = { hats: 3, rounds: 8, stake: [0, 1, 1, 1, 1, 2, 2, 2, 99], oneHit: 45, time: 60, segments: [15, 25, 35], warn: 2, rain: [15, 30], rainTime: 5, rainDamage: 15, intro: 3, pause: 3.5 };
export const FESTIVAL = {
  prize: [4, 3, 2, 1], podium: 9, fill: 6,
  events: {
    fair: { id: 'fair', name: 'Target Fair', text: 'Shoot targets, not turnips.', map: 'fountainSquare', time: 75, straw: 3, pigeonEvery: 4, geese: [25, 55], turnipEvery: 7, pay: { straw: 1, pigeon: 2, goose: 5, turnip: -2 }, dizzy: 0.6, safe: 2.5 },
    last: { id: 'last', name: 'Last Hat Standing', text: 'Three hats, three lives.', map: 'aqueduct', time: 105, lives: 3, back: 1.5, segments: [30, 55, 80], oneHit: 80 },
    king: { id: 'king', name: 'King of the Keep', text: 'Alone on top, hats grow.', map: 'sunCourt', time: 75, every: 2 },
    rumble: { id: 'rumble', name: 'Royal Rumble', text: 'Tallest tower at the bell wins it all.', map: 'sunCourt', time: 60, wear: 12, scatter: 4, max: 20 },
  },
};
/** Rival Road, in order. */
export const ROAD = [
  { hero: 'fox', level: 1 }, { hero: 'moss', level: 2, twist: 'brambles' }, { hero: 'rook', level: 2, twist: 'boom' }, { hero: 'kite', level: 3, twist: 'heads' },
  { hero: 'snowdrop', level: 3, twist: 'ice' }, { hero: 'hawk', level: 4, twist: 'fake' }, { hero: 'raven', level: 4, twist: 'moon' }, { hero: 'wren', level: 5, twist: 'onehit' },
];

/** mods: changes to world.mods while the decree is active, see World in types.js. */
export const DECREES = {
  heads: { id: 'heads', name: 'Big Heads', text: 'Heads up. All of them.', time: 20, mods: { head: 1.7 } },
  moon: { id: 'moon', name: 'Moon Gravity', text: 'Gravity is cancelled.', time: 20, mods: { gravity: 0.35, roll: 1.6, pad: 1.6 } },
  boom: { id: 'boom', name: 'Boom for Everyone', text: 'Every arrow goes boom.', time: 15, mods: { boom: 1 }, blast: { radius: 1.6, damage: 8, push: 6 } },
  ice: { id: 'ice', name: 'Royal Ice', text: 'The floor has been polished.', time: 15, mods: { grip: 0.25 } },
  chickens: { id: 'chickens', name: 'Chicken Rain', text: 'Catch my chickens!', time: 20, count: 8, speed: 4, mods: {} },
  crown: { id: 'crown', name: 'Golden Crown', text: 'Whoever wears it, matters.', time: 0, warn: 5, mods: {} },
};

/** Hecklers on the wall. speed: metres per second of a tomato per map, so that every seat reaches the middle. botEvery: seconds between tomatoes of bots, all together. */
export const HECKLE = { speed: { sunCourt: 27, fountainSquare: 23, aqueduct: 15 }, yellEvery: 0.8, botEvery: 1.6, sit: 2 };

/** Bots, level 1 to 5 (index 0 is unused). Angles in degrees, times in seconds, the rest are probabilities. */
export const BOT_LEVELS = [
  null,
  { notice: 1.2, error: 7, lead: 0.1, head: 0.05, pause: 1.1, dodge: 0.1, greed: 0.8 },
  { notice: 0.9, error: 5, lead: 0.4, head: 0.12, pause: 0.8, dodge: 0.2, greed: 0.65 },
  { notice: 0.65, error: 3.4, lead: 0.7, head: 0.22, pause: 0.5, dodge: 0.35, greed: 0.5 },
  { notice: 0.5, error: 2.3, lead: 0.85, head: 0.3, pause: 0.35, dodge: 0.5, greed: 0.35 },
  { notice: 0.35, error: 1.5, lead: 0.95, head: 0.38, pause: 0.2, dodge: 0.65, greed: 0.2 },
];
export const BOT_TELL = 0.35; // a bow is up at least this long before a bot lets go

export const XP = { finish: 50, win: 20, bank: 4, bankMax: 60, defeat: 2, defeatMax: 40, award: 15, alone: 0.6, levels: 30, need: (level) => 90 + 10 * (level - 1) };

const choice = (value, label, hint) => ({ value, label, hint });
/** Definition for shared/lobby.js and stage.lobby(). Rules read state.lobby.opts. only: modes in which an option means something, the menu hides it in the others. */
export const LOBBY = {
  minPlayers: 1, maxPlayers: 8, countdownMs: 3500, resultsMs: 16000, afterResults: 'lobby', maxPerTeam: 4,
  options: [
    { key: 'mode', label: 'Mode', values: ['heist', 'showdown', 'festival', 'road'].map((id) => choice(id, MODES[id].name, MODES[id].text)), default: 'heist' },
    { key: 'map', label: 'Map', values: [choice('auto', 'Best fit'), ...MAP_IDS.map((id) => choice(id, id === 'aqueduct' ? 'Aqueduct' : id === 'sunCourt' ? 'Sun Court' : 'Fountain Square'))], default: 'auto' },
    { key: 'size', label: 'Teams', values: [choice(0, 'Auto'), choice(1, '1v1'), choice(2, '2v2'), choice(3, '3v3'), choice(4, '4v4')], default: 0, only: ['heist', 'showdown'] },
    { key: 'level', label: 'Bots', values: [choice(0, 'Auto'), choice(1, 'Squire'), choice(3, 'Archer'), choice(5, 'Champion'), choice(-1, 'No bots')], default: 0 },
    { key: 'rival', label: 'Rival', values: ROAD.map((r, i) => choice(i, HEROES.find((h) => h.id === r.hero).name)), default: 0, only: ['road'] },
    { key: 'score', label: 'Score', values: [choice('hats', 'Hats'), choice('defeats', 'Defeats')], default: 'hats', only: ['heist'] },
    { key: 'decrees', label: 'Decrees', type: 'toggle', default: true, only: ['heist'] },
  ],
  picks: HEROES.map((h) => ({ id: h.id, name: h.name, text: h.role, color: h.color })),
  teams: (opts) => (MODES[opts.mode]?.teams ? TEAMS.map((t) => ({ name: t.name, color: t.color })) : null),
  bots: { max: 7, fill: (opts, people) => fieldSize(opts, people) },
};
/** Number of archers a match should have, people and bots together. */
export function fieldSize(opts, people) {
  if (opts.level < 0) return people;
  if (opts.mode === 'road') return 2;
  if (opts.mode === 'festival') return Math.max(people, FESTIVAL.fill);
  const size = opts.size || (opts.mode === 'showdown' ? Math.max(1, Math.ceil(people / 2)) : people > 6 ? 4 : 3);
  return Math.min(8, Math.max(people, size * 2));
}
/** The map a mode uses when the host leaves it on "Best fit". */
export function mapFor(opts, archers) {
  const mode = MODES[opts.mode] ?? MODES.heist;
  if (opts.map !== 'auto' && mode.maps.includes(opts.map)) return opts.map;
  if (mode.id === 'showdown') return archers > 4 ? 'sunCourt' : 'aqueduct';
  return mode.maps[0];
}
