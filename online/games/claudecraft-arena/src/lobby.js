// What the host can choose and what everybody picks. Used by the rules (src/net) and drawn by the interface (src/ui).
import { createLobby } from '../../../shared/lobby.js';
import { ARENAS } from './data/arenas.js';
import { TWISTS } from './data/boons.js';
import { BOT_LEVELS } from './data/bots.js';
import { CLASSES, CLASS_IDS } from './data/classes.js';
import { TEAMS } from './data/palette.js';
import { READY_MODES } from './data/rules.js';

export const OPTIONS = [
  {
    key: 'mode', label: 'Mode', default: 'arena',
    values: [
      { value: 'arena', label: 'Arena', hint: 'Last team standing. First to 3 rounds', icon: 'sword' },
      { value: 'ring', label: 'King of the Ring', hint: 'Everyone for themselves. Hold the stone circle', icon: 'crown' },
      { value: 'ringteams', label: 'Ring, teams', hint: 'Two teams, one stone circle', icon: 'flag' },
      { value: 'rush', label: 'Chicken Rush', hint: 'Carry Goldie the hen through their gate', icon: 'trophy' },
    ].filter((mode) => READY_MODES.includes(mode.value)),
  },
  { key: 'size', label: 'Team size', default: 0, values: [{ value: 0, label: 'Auto', hint: 'At least 2 against 2' }, { value: 1, label: '1v1' }, { value: 2, label: '2v2' }, { value: 3, label: '3v3' }, { value: 4, label: '4v4' }] },
  { key: 'arena', label: 'Arena', default: 'turns', values: [{ value: 'turns', label: 'Take turns' }, ...Object.values(ARENAS).map((a) => ({ value: a.id, label: a.short, hint: a.line }))] },
  { key: 'bots', label: 'Bots', default: 'gladiator', values: [...Object.values(BOT_LEVELS).map((b) => ({ value: b.id, label: b.name })), { value: 'off', label: 'Off' }] },
  { key: 'twist', label: 'Chaos', default: 'none', values: [...TWISTS.map((t) => ({ value: t.id, label: t.id === 'none' ? 'Off' : t.name, hint: t.text })), { value: 'random', label: 'Surprise' }] },
];

/** Fighters per team that a match will have. Never leaves a person out. */
export function teamSize(opts, people) {
  const need = Math.max(1, Math.ceil(people / 2));
  return Math.min(4, opts.size ? Math.max(opts.size, need) : Math.max(2, need));
}
/** Bodies in the match, people and bots together. */
export function fighters(opts, people) {
  if (opts.bots === 'off') return people;
  if (opts.mode === 'ring') return Math.max(people, Math.min(8, people < 3 ? 5 : 6));
  return teamSize(opts, people) * 2;
}
export const isFfa = (opts) => opts.mode === 'ring';

export const picks = CLASS_IDS.map((id) => ({ id, name: CLASSES[id].name, blurb: CLASSES[id].line, color: CLASSES[id].color, stats: CLASSES[id].stats }));

export const lobbyDef = {
  options: OPTIONS, picks,
  teams: (opts) => (isFfa(opts) ? null : TEAMS.map((t) => ({ name: t.name, color: t.color }))),
  maxPerTeam: 8, // friends may all join one side and fight bots together
  minPlayers: 1, maxPlayers: 8, countdownMs: 3200, resultsMs: 24000, afterResults: 'lobby',
  bots: { fill: fighters, max: 8 },
};
export const makeLobby = () => createLobby(lobbyDef);
