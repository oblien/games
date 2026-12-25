// Room options, picks and bots. The host runs it, stage.js draws it, solo play uses the same one.
import { createLobby } from '../../../../shared/lobby.js';
import { BOOKS } from './maps.js';
import { HERO_KITS } from './content.js';
import { HEROES, SLOTS } from '../protocol.js';

export const lobby = createLobby({
  minPlayers: 1, maxPlayers: SLOTS, countdownMs: 3500, resultsMs: 25000, afterResults: 'lobby', readyStarts: true,
  picks: HEROES.map((id) => ({ id, name: HERO_KITS[id].name, blurb: HERO_KITS[id].line, color: HERO_KITS[id].color, stats: HERO_KITS[id].stats })),
  options: [
    { key: 'mode', label: 'Mode', values: [
      { value: 'expedition', label: 'Expedition', hint: 'Three missions, a duel after each' }, { value: 'dawn', label: 'Until Dawn', hint: 'Keep the fire alive for six minutes' }, { value: 'megdan', label: 'Megdan', hint: 'Friends against friends' }] },
    { key: 'book', label: 'Road', values: BOOKS.map((b) => ({ value: b.id, label: b.title })) },
    { key: 'level', label: 'Difficulty', default: 'company', values: [{ value: 'story', label: 'Story' }, { value: 'company', label: 'Company' }, { value: 'heroic', label: 'Heroic' }] },
    { key: 'bots', label: 'Bot friends', default: 3, values: [{ value: 3, label: 'Fill to 3' }, { value: 4, label: 'Fill to 4' }, { value: 0, label: 'Off' }] },
    { key: 'sabre', label: 'Megdan between missions', type: 'toggle', default: true },
  ],
  bots: { max: SLOTS - 1, allowed: true, fill: (opts, people) => (opts.mode === 'megdan' ? Math.max(people, opts.bots || (people < 2 ? 2 : people)) : Math.max(people, opts.bots)) },
});
