// Modes, house rules and the lobby definition that shared/lobby.js and shared/stage.js read. Owner: core.
import { ARENAS } from './arenas.js';
import { HEROES, readyHeroes } from './heroes.js';

/** @typedef {{id:string,name:string,hint:string,icon:string,ready:boolean,halves:number,minHumans:number}} Mode */
/** @type {Record<string, Mode>} */
export const MODES = {
  league: { id: 'league', name: 'LEAGUE MATCH', hint: 'Two halves, golden goal, 1 to 8 players', icon: 'trophy', ready: true, halves: 2, minHumans: 1 },
  duel: { id: 'duel', name: 'DUEL', hint: 'One against one, first to 5, losers pick a card', icon: 'sword', ready: false, halves: 1, minHumans: 1 },
  chaos: { id: 'chaos', name: 'CHAOS CUP', hint: 'Every 40 seconds a rule breaks', icon: 'bolt', ready: false, halves: 2, minHumans: 1 },
};
/** Arenas that may be offered. The integrator adds an id when the arena looks finished. */
export const READY_ARENAS = ['colosseum'];

export const TEAMS = [
  { name: 'BLUE', color: '#2e8bff', icon: 'dot' },
  { name: 'RED', color: '#ff3b4e', icon: 'flag' },
];

const image = (id) => (['kira', 'nova', 'zane'].includes(id) ? './assets/ui/poster_' + id + '.jpg' : './assets/ui/portrait_' + id + '.webp');

/** Built at call time, so `ready` flags are respected. Same object on host and guests. */
export function lobbyDef() {
  const modes = Object.values(MODES).filter((m) => m.ready);
  const values = (list) => list.map(([value, label, hint]) => ({ value, label, ...(hint ? { hint } : {}) }));
  const options = [
    { key: 'mode', label: 'Mode', default: 'league', values: modes.map((m) => ({ value: m.id, label: m.name, hint: m.hint, icon: m.icon })) },
    { key: 'size', label: 'Team size', default: 0, values: values([[0, 'Auto'], [1, '1v1'], [2, '2v2'], [3, '3v3']]) },
    { key: 'arena', label: 'Arena', default: 'auto', values: [{ value: 'auto', label: 'Auto' }, ...READY_ARENAS.map((id) => ({ value: id, label: ARENAS[id].name }))] },
    { key: 'half', label: 'Half length', default: 90, values: values([[60, '1:00'], [90, '1:30'], [120, '2:00']]) },
    { key: 'bots', label: 'Bots', default: 'auto', values: values([['auto', 'Auto'], ['rookie', 'Rookie'], ['pro', 'Pro'], ['legend', 'Legend']]) },
    { key: 'boosts', label: 'Boost cards', hint: 'Pick one at half-time', type: 'toggle', default: true, icon: 'star' },
  ];
  return {
    minPlayers: 1, maxPlayers: 8, maxPerTeam: 4, teams: TEAMS, countdownMs: 3500, resultsMs: 24000, afterResults: 'lobby',
    bots: { allowed: false }, // empty places are filled inside the simulation, not with ONVO-visible bot seats
    options: options.filter((o) => o.type === 'toggle' || o.values.length > 1),
    picks: readyHeroes().map((id) => ({ id, name: HEROES[id].name, color: HEROES[id].color, blurb: HEROES[id].skill.name + ': ' + HEROES[id].skill.text, icon: './assets/ui/face_' + id + '.webp', image: image(id), stats: HEROES[id].stats })),
    statMax: 5,
  };
}

/** Outfield players per side. Two humans get a bot each, so passing works from the first minute. */
export function perTeamFor(opts, blueHumans, redHumans) {
  if (opts?.mode === 'duel') return 1;
  if (opts?.size) return opts.size;
  const most = Math.max(blueHumans, redHumans), all = blueHumans + redHumans;
  return Math.min(3, Math.max(all >= 5 ? 3 : 2, most));
}
export const NAME_A = ['Soggy', 'Damp', 'Unpaid', 'Flying', 'Polite', 'Nervous', 'Royal', 'Crunchy', 'Sleepy', 'Haunted', 'Turbo', 'Perfectly Legal'];
export const NAME_B = ['Pancakes', 'Llamas', 'Socks', 'Toasters', 'Interns', 'Potatoes', 'Geese', 'Wizards', 'Spoons', 'Dentists', 'Goblins', 'Umbrellas'];
