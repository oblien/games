// Lobby rules on top of shared/lobby.js: modes, places, length, bots, the eight kids. Owned by the core package.
import { createLobby } from '../../../../shared/lobby.js';
import { BOTS, KIDS, MATCH, MODES, PLACES, SIDES } from '../data.js';

export const lobby = createLobby({
  minPlayers: 1, maxPlayers: 8, countdownMs: 3500, resultsMs: 25000, afterResults: 'lobby',
  bots: { allowed: false }, // bots are slots of the pitch (net/game.js), not seats of the room
  teams: (opts) => (MODES[opts.mode].teams ? SIDES.map(({ name, color }) => ({ name, color })) : null),
  picks: KIDS.map((k) => ({ id: k.id, name: k.name, blurb: k.perk + ': ' + k.blurb })),
  options: [
    { key: 'mode', label: 'Game', default: 'street', values: Object.entries(MODES).map(([value, m]) => ({ value, label: m.name, hint: m.blurb })) },
    { key: 'place', label: 'Where', default: 'park', values: Object.entries(PLACES).map(([value, p]) => ({ value, label: p.name, hint: p.blurb })) },
    { key: 'length', label: 'Length', default: MATCH.length, values: MATCH.lengths.map((value) => ({ value, label: value / 60 + ' min' })) },
    { key: 'bots', label: 'Bots', default: 'normal', values: [...Object.entries(BOTS).map(([value, b]) => ({ value, label: b.name, hint: b.blurb })), { value: 'off', label: 'NO BOTS', hint: 'Only people.' }] },
  ],
});
/** Kids per side for a number of people: 1 to 4 people play 2v2, 5 and 6 play 3v3, 7 and 8 play 4v4. Without bots as few as needed. */
export const perSide = (people, biggest, bots) => (bots ? Math.max(people <= 4 ? 2 : people <= 6 ? 3 : 4, biggest) : Math.max(1, biggest));
