// The room: options, teams, heroes, and how a lobby becomes a battle config. Runs on the host.
import { createLobby } from '../../../../shared/lobby.js';
import { BOT_NAMES, HEROES, VILLAGES } from '../sim/data.js';
import { CAMPAIGN_COUNT, CHAPTERS, FEUD_MAPS, campaignInfo } from '../sim/maps.js';
import { MAX_SLOTS } from '../protocol.js';

export const OPTIONS = [
  { key: 'mode', label: 'Game', default: 'feud', values: [{ value: 'feud', label: 'Feud', hint: 'Village against village' }, { value: 'campaign', label: 'Campaign', hint: 'All together, 48 maps' }, { value: 'night', label: 'Night Watch', hint: 'All together until dawn' }] },
  { key: 'map', label: 'Valley', default: -1, values: [{ value: -1, label: 'Surprise' }, ...FEUD_MAPS.map((m, value) => ({ value, label: m.name, hint: m.text }))] },
  { key: 'camp', label: 'Map', default: 0, values: Array.from({ length: CAMPAIGN_COUNT }, (_, value) => ({ value, label: value + 1 + '. ' + campaignInfo(value).name })) },
  { key: 'versus', label: 'Teams', default: 'rivals', values: [{ value: 'rivals', label: 'Against each other' }, { value: 'together', label: 'Together against bots' }] },
  { key: 'size', label: 'Village size', default: 0, values: [{ value: 0, label: 'Auto' }, { value: 1, label: '1 v 1' }, { value: 2, label: '2 v 2' }, { value: 3, label: '3 v 3' }, { value: 4, label: '4 v 4' }] },
  { key: 'length', label: 'Length', default: 'full', values: [{ value: 'full', label: '5:30' }, { value: 'quick', label: '4:06' }] },
  { key: 'bots', label: 'Bots', default: 2, values: [{ value: 1, label: 'Easy' }, { value: 2, label: 'Normal' }, { value: 3, label: 'Hard' }] },
  { key: 'hard', label: 'Hard', type: 'toggle', default: false },
  { key: 'vow', label: 'Vow', type: 'toggle', default: false },
];
/** Two villages of people? With more than four people always */
export const rivals = (opts, people = 2) => opts.mode === 'feud' && (opts.versus === 'rivals' || people > 4);
/** Maps of the Night Watch: the last one of each chapter-like group of six */
export const NIGHT_MAPS = [5, 11, 17, 23, 29, 35, 41, 47];
/** Players per village (Feud) or altogether (Campaign, Night Watch). Bots fill what people leave open */
export function villageSize(opts, people, most = 1) {
  if (opts.mode !== 'feud') return Math.max(1, Math.min(MAX_SLOTS, Math.max(people, opts.size || 0)));
  const auto = rivals(opts, people) ? (people <= 4 ? 2 : people <= 6 ? 3 : 4) : Math.max(2, people);
  return Math.max(1, Math.min(4, Math.max(opts.size || auto, most)));
}
/** May this campaign map be played? Everything somebody in the room has reached, the first map of every chapter, and with five or more people all large maps */
export function campaignOpen(map, unlocked = 0, people = 1) {
  return map <= unlocked || CHAPTERS.some((c) => c.from === map) || (people > 4 && campaignInfo(map).big);
}
/** The map of the next battle. Surprise never repeats the last one. @param {{mode:string,map:number}|null} last */
export function chooseMap(opts, seed, last = null) {
  const pick = (list) => {
    const rest = list.length > 1 && last?.mode === opts.mode ? list.filter((m) => m !== last.map) : list;
    return rest[seed % rest.length];
  };
  if (opts.mode === 'feud') return opts.map >= 0 && opts.map < FEUD_MAPS.length ? opts.map : pick(FEUD_MAPS.map((_, i) => i));
  return opts.mode === 'night' ? pick(NIGHT_MAPS) : opts.camp;
}

export function createRoom() {
  return createLobby({
    options: OPTIONS, minPlayers: 1, maxPlayers: MAX_SLOTS, maxPerTeam: 4, uniquePicks: true, countdownMs: 3500, resultsMs: 25000, bots: { allowed: false },
    picks: HEROES.map((h) => ({ id: h.id, name: h.name, blurb: h.blurb, color: h.color })),
    teams: (opts) => (opts.mode === 'feud' && opts.versus === 'rivals' ? VILLAGES.map(({ name, color }) => ({ name, color })) : null),
  });
}
/** Names are shown over small heads and travel with every change: 18 characters are enough */
const short = (name) => [...String(name ?? '')].slice(0, 18).join('') || 'Player';
/**
 * @param {object} L lobby state @param {{id:string,name:string}[]} seats people in the room (connected or not) @param {number} seed
 * @param {{mode:string,map:number}|null} last battle before this one, for Surprise
 * @returns {{cfg:import('../sim/battle.js').BattleConfig, seats:(string|null)[], names:string[]}}
 */
export function buildConfig(L, seats, seed, last = null) {
  const o = L.opts, feud = o.mode === 'feud', versus = rivals(o, seats.length), used = new Set();
  const people = seats.slice(0, MAX_SLOTS).map((seat, i) => {
    const row = L.seats[seat.id] ?? {};
    let hero = HEROES.findIndex((h) => h.id === row.pick);
    if (hero < 0 || used.has(hero)) hero = HEROES.findIndex((_, k) => !used.has(k));
    used.add(hero);
    // more than four friends "together" are split like cards: one here, one there
    return { seat, hero, side: versus ? (row.team ?? i % 2) : 0 };
  });
  const count = [0, 1].map((side) => people.filter((p) => p.side === side).length);
  // five friends on one side of a 4 v 4: the last ones move over
  for (const p of [...people].reverse()) if (feud && count[p.side] > 4) {
    count[p.side]--;
    p.side = 1 - p.side;
    count[p.side]++;
  }
  const size = villageSize(o, people.length, feud ? Math.max(...count) : people.length), sizes = feud ? [size, size] : [size], slots = [], ids = [], names = [];
  for (const [side, n] of sizes.entries()) {
    const mine = people.filter((p) => p.side === side), trades = new Set(mine.map((p) => p.hero & 3));
    for (let i = 0; i < n; i++) {
      const p = mine[i];
      let hero = p?.hero;
      if (hero === undefined) {
        // a trade that nobody on this side has learned, else any free hero
        const free = HEROES.map((_, k) => (k + seed) % 8).filter((k) => !used.has(k));
        hero = free.find((k) => !trades.has(k & 3)) ?? free[0] ?? 0;
        used.add(hero);
        trades.add(hero & 3);
      }
      slots.push({ side, hero, bot: p ? 0 : o.bots });
      ids.push(p ? p.seat.id : null);
      names.push(p ? short(p.seat.name) : BOT_NAMES[(slots.length - 1 + seed) % BOT_NAMES.length]);
    }
  }
  return { cfg: { mode: o.mode, map: chooseMap(o, seed, last), sizes, length: o.length, hard: o.hard ? 1 : 0, vow: o.vow ? 1 : 0, seed, slots }, seats: ids, names };
}
export { short };
