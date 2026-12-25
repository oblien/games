// The room: options, teams, heroes, and how a lobby becomes a battle config. Runs on the host.
import { createLobby } from '../../../../shared/lobby.js';
import { BOT_NAMES, HEROES, VILLAGES } from '../sim/data.js';
import { CAMPAIGN_COUNT, FEUD_MAPS, campaignInfo } from '../sim/maps.js';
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
export const rivals = (opts, people = 2) => opts.mode === 'feud' && (opts.versus === 'rivals' || people > 4);

export function createRoom() {
  return createLobby({
    options: OPTIONS, minPlayers: 1, maxPlayers: MAX_SLOTS, maxPerTeam: 4, uniquePicks: true, countdownMs: 3500, resultsMs: 25000, bots: { allowed: false },
    picks: HEROES.map((h) => ({ id: h.id, name: h.name, blurb: h.blurb, color: h.color })),
    teams: (opts) => (opts.mode === 'feud' && opts.versus === 'rivals' ? VILLAGES.map(({ name, color }) => ({ name, color })) : null),
  });
}
/**
 * @param {object} L lobby state @param {{id:string,name:string}[]} seats people in the room (connected or not) @param {number} seed
 * @returns {{cfg:import('../sim/battle.js').BattleConfig, seats:(string|null)[], names:string[]}}
 */
export function buildConfig(L, seats, seed) {
  const o = L.opts, feud = o.mode === 'feud', versus = rivals(o, seats.length), people = seats.slice(0, MAX_SLOTS).map((s) => ({ seat: s, side: versus ? (L.seats[s.id]?.team ?? 0) : 0, hero: Math.max(0, HEROES.findIndex((h) => h.id === L.seats[s.id]?.pick)) }));
  const count = [0, 1].map((side) => people.filter((p) => p.side === side).length), most = Math.max(count[0], count[1]);
  // five friends on one side of a 4 v 4: move the last ones over
  for (const p of [...people].reverse()) if (feud && count[p.side] > 4) {
    count[p.side]--;
    p.side = 1 - p.side;
    count[p.side]++;
  }
  const auto = seats.length <= 4 ? 2 : seats.length <= 6 ? 3 : 4, size = feud ? Math.min(4, Math.max(o.size || auto, most, 1)) : Math.max(1, seats.length);
  const sizes = feud ? [size, size] : [size], used = new Set(people.map((p) => p.hero)), slots = [], ids = [], names = [];
  for (const [side, n] of sizes.entries()) {
    const mine = people.filter((p) => p.side === side);
    for (let i = 0; i < n; i++) {
      const p = mine[i];
      let hero = p?.hero;
      if (hero === undefined) {
        // a trade that is missing on this side, else any free hero
        const trades = new Set(slots.filter((s) => s.side === side).map((s) => s.hero & 3)), free = HEROES.map((_, k) => (k + seed) % 8).filter((k) => !used.has(k));
        hero = free.find((k) => !trades.has(k & 3)) ?? free[0] ?? 0;
      }
      used.add(hero);
      slots.push({ side, hero, bot: p ? 0 : o.bots });
      ids.push(p ? p.seat.id : null);
      names.push(p ? p.seat.name : BOT_NAMES[(slots.length + seed) % BOT_NAMES.length]);
    }
  }
  const map = feud ? (o.map < 0 ? seed % FEUD_MAPS.length : o.map) : o.mode === 'night' ? [5, 11, 17, 23, 29, 35, 41, 47][seed % 8] : o.camp;
  return { cfg: { mode: o.mode, map, sizes, length: o.length, hard: o.hard ? 1 : 0, vow: o.vow ? 1 : 0, seed, slots }, seats: ids, names };
}
