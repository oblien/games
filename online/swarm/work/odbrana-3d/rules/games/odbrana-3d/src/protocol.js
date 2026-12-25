// The contract between simulation, network, bots, picture and HUD. Everything that travels is described here. No logic except checking untrusted input.
import { BARN, BUILDINGS, PRANKS } from './sim/data.js';
import { CAMPAIGN_COUNT, FEUD_MAPS } from './sim/maps.js';

export const VERSION = 1;
export const MAX_SLOTS = 8;
/** Simulation steps per second, snapshots ("fences") per second */
export const SIM_HZ = 60;
export const FENCE_HZ = 15;
/** The host stamps a command LEAD ticks into the future. So every guest may play LEAD - 1 ticks beyond the newest fence. 6 ticks = 100 ms */
export const LEAD = 6;
/** Every client rounds its state on these ticks (codec.keyframe). 600 = 10 s */
export const KEY_TICKS = 600;
/** Commands one client may send per second, short bursts up to CMD_BURST */
export const CMD_RATE = 6;
export const CMD_BURST = 12;

/**
 * Commands. Position in this list = number on the wire. [name, a, b, c] with the kind of every argument:
 *   pad: pad number, variant: 0..7, fork: 0 | 1, x / y: map units, sheep: 1..9, item: index in BARN, road: 0 any, 1, 2 the neighbours' road, slot: 0..7, level: 0..3
 */
export const OPS = [
  ['build', 'pad', 'variant'], // a new building
  ['raise', 'pad', 'fork'], // level II, III (fork picks the final branch), then drill ranks
  ['sell', 'pad'],
  ['target', 'pad'], // first <-> strongest
  ['rally', 'pad', 'x', 'y'], // Company meeting point
  ['move', 'x', 'y'], // my hero
  ['grab', 'sheep'], // my hero fetches this sheep
  ['shove', 'x', 'y'], // towards this point. With a sheep: throw
  ['skill', 'x', 'y'], // hero ability, the point matters for Stana and Bogdan
  ['aid', 'x', 'y'], // Recruits, shared by the side
  ['slide', 'x', 'y'], // Rockfall, shared by the side
  ['prank'], // play the card in my hand
  ['buy', 'item', 'road'], // Barn
  ['cheer', 'pad'],
  ['bond', 'pad', 'pad'],
  ['shoo', 'pad'], // tap the goat on this roof
  ['give', 'slot'], // 25 gold to a friend
  ['hat'], // ask for gold
  ['send'], // Campaign: vote for the next wave now
  ['auto', 'level'], // host only: 0 = a person plays this slot, 1..3 = a bot
];
export const OP = Object.fromEntries(OPS.map(([name], i) => [name, i]));
/** Commands a player may never send himself */
export const HOST_ONLY = new Set(['auto']);
const LIMIT = { pad: 31, variant: BUILDINGS.length - 1, fork: 1, x: 1700, y: 1000, sheep: 9, item: BARN.length - 1, road: 2, slot: MAX_SLOTS - 1, level: 3 };

/** Check a command from the network. @returns {[number, number, number, number] | null} */
export function cleanCommand(raw, trusted = false) {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 4) return null;
  const row = OPS[raw[0]];
  if (!row || (HOST_ONLY.has(row[0]) && !trusted)) return null;
  const out = [raw[0], 0, 0, 0];
  for (let i = 1; i < row.length; i++) {
    const v = raw[i];
    if (!Number.isInteger(v) || v < 0 || v > LIMIT[row[i]]) return null;
    out[i] = v;
  }
  return out;
}

/**
 * What travels (JSON). All numbers are integers.
 *
 * guest -> host   net.act('c', [op, a, b, c])                   a command, answer true. About 30 bytes
 *                 net.act('sync', { from })                     "send me everything": answer = Sync, only to the asker (privateReplies)
 *                 net.act('say', [kind, value, x, y])           shout, ping, emote. kind 0 shout (index in SHOUTS), 1 ping on the map, 2 bond wish (pads)
 *                 lobby actions of shared/lobby.js (pick, team, ready, option, start, ...)
 * host -> all     snapshot  Fence  [round, tick, rows, keyTick, keySum]            45 bytes, 15 per second, lossy
 *                 event 'c' Row[]  [[seq, tick, slot, op, a, b, c], ...]           28 bytes per command, reliable
 *                 event 'say' [slot, kind, value, x, y]
 *                 shared    { lobby, match }  match = MatchInfo                    reliable, only when changed
 * host storage    checkpoint { v, lobby, match, key, rows, tally }                 <= 7.9 KB
 *
 * @typedef {[round:number, tick:number, rows:number, keyTick:number, keySum:number]} Fence rows = number of commands stamped so far. Everything after `tick + LEAD - 1` is still open
 * @typedef {[seq:number, tick:number, slot:number, op:number, a:number, b:number, c:number]} Row
 * @typedef {{ round:number, cfg:import('./sim/battle.js').BattleConfig, seats:(string|null)[], names:string[], tally:number[], unlocked:number, stars:string }} MatchInfo
 *   seats[slot] = net seat id of the person who plays it or null = bot, names[slot], tally = Feuds won by Upper, Lower, unlocked = highest open campaign map, stars = one digit per map
 * @typedef {{ round:number, tick:number, next:number, key:string, rows:Row[] }} Sync key = text of codec.pack at `tick`, rows = every command with a later tick, next = seq of the next row
 * @typedef {{ v:number, lobby:object, match:MatchInfo, sync:Sync|null }} Checkpoint
 */

/** Things a player can say. Outside of the simulation */
export const SAY = { shout: 0, ping: 1, bond: 2 };
export function cleanSay(raw) {
  if (!Array.isArray(raw) || raw.length !== 4 || !raw.every((v) => Number.isInteger(v) && v >= 0 && v <= 1700)) return null;
  return raw[0] <= 2 ? raw : null;
}

/**
 * Events of the battle (battle.take()), for picture, sound and HUD. All have { kind, x, y, value, time } and what is listed here.
 * Not sent: every client produces them itself. Never use them to change the battle.
 */
export const EVENTS = {
  wave: 'value = number of the wave, last', build: 'slot, pad, value = -cost', upgrade: 'slot, pad, value = -cost', sell: 'slot, pad, value = gold', order: 'slot, value = radius',
  fall: 'a straw man fell. unit, what (kind), side, value = gold each', hit: '', swing: 'value 1 = hero', hurt: 'a fighter fell', down: 'a hero sleeps. slot, by, value 1 = at home', revive: 'slot, value 1 gate, 2 woken by a friend',
  boom: 'value = radius', ring: 'Belfry. pad, value = radius', alarm: 'a thief is at work. side, slot, sheep | pad', coin: 'Market. pad, side, value', heal: '', frost: '', falcon: 'tx, ty, pad?', vanish: '', drum: '',
  alert: 'the gate lost hearts. side, value = -hearts', gatebell: 'side', ready: 'side, value 0 Recruits, 1 Rockfall', skillready: 'slot', boss: 'a Giant, Decoy or boss appears. side, unit', aid: 'slot', slide: 'slot',
  skill: 'slot, hero', shove: 'slot, tx, ty, value = how many', land: 'a flying hero lands. slot', splash: 'slot', cheer: 'slot, pad', oro: 'slot, with, pad', bond: 'slot, tx, ty, a, b',
  lift: 'slot, sheep', stolen: 'slot, sheep, side = who lost it', delivered: 'slot, side, sheep', drop: 'slot, sheep', throw: 'slot, sheep', catch: 'slot, from, sheep', ram: 'the Golden Ram appears', purse: 'slot, value',
  card: 'slot, value = index in PRANKS', prank: 'slot, side = victim, value = index in PRANKS', bees: 'slot', goatgone: 'pad, value 1 = shooed', shoo: 'pad, value = taps left', dance: 'slot, value', taxout: 'side', toy: 'slot, side, toy',
  buy: 'slot, side, value = item', give: 'slot, to, value', hat: 'slot', auto: 'slot, value = bot level', straw: 'a straw man falls over at the last bell', lastbell: '', end: 'value = winner, reason', say: 'a bot speaks. slot, value = index in BOT_LINES of bots/bots.js',
};

/** Lobby options -> battle config. Keys are the option keys of src/net/lobby.js */
export const DEFAULT_OPTIONS = { mode: 'feud', map: 'auto', size: 'auto', length: 'full', versus: 'rivals', bots: 'normal', camp: 0, hard: false, vow: false };
export const cleanMap = (mode, map) => (mode === 'feud' ? Math.max(0, Math.min(FEUD_MAPS.length - 1, map | 0)) : Math.max(0, Math.min(CAMPAIGN_COUNT - 1, map | 0)));
export { PRANKS };
