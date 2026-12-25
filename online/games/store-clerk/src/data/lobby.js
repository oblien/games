// The definition for shared/lobby.js: options, aprons, colours, teams, bots. The Break Room strip draws it.
import { createLobby } from '../../../../shared/lobby.js';
import { APRONS, CLERK_COLORS, TEAMS } from './people.js';
import { MAPS } from './maps.js';

export const MODES = [
  { value: 'team', label: 'Team Shift', short: 'TEAM', hint: 'One store, one crew. Stars before complaints', icon: 'users' },
  { value: 'rival', label: 'Rival Stores', short: 'RIVAL', hint: 'Two stores, one street, no mercy', icon: 'swords' },
  { value: 'month', label: 'Clerk of the Month', short: 'MONTH', hint: 'Every clerk for themselves', icon: 'crown' },
];
export const defaultMap = { team: 'corner-shop', rival: 'main-street', month: 'corner-shop' };

/** Clerks a round should have. auto: never fewer than three in one store, because nobody should be stuck at the till all day. */
export function crewSize(opts, people) {
  if (opts.mode === 'rival') {
    const each = Math.max(2, Math.ceil(people / 2), opts.helpers === 'auto' || opts.helpers === 'none' ? 0 : Math.ceil((people + Number(opts.helpers)) / 2));
    return Math.min(8, each * 2);
  }
  if (opts.helpers === 'none') return people;
  if (opts.helpers === 'auto') return Math.max(opts.mode === 'month' ? 4 : 3, people);
  return Math.min(8, people + Number(opts.helpers));
}

export const lobby = createLobby({
  options: [
    { key: 'mode', label: 'Mode', values: MODES, default: 'team' },
    { key: 'store', label: 'Store', values: [{ value: 'auto', label: 'Next in line' }, ...Object.entries(MAPS).filter(([, m]) => m.modes.length).map(([value, m]) => ({ value, label: m.name, modes: m.modes }))], default: 'auto' },
    { key: 'length', label: 'Length', values: [{ value: 'week', label: 'Full week', hint: 'Six days with upgrades. Rival Stores: best of three' }, { value: 'day', label: 'One day', hint: 'Three minutes' }], default: 'week' },
    { key: 'helpers', label: 'Helpers', values: [{ value: 'auto', label: 'Auto' }, { value: 'none', label: 'None' }, { value: '1', label: '1 bot' }, { value: '2', label: '2 bots' }, { value: '3', label: '3 bots' }], default: 'auto' },
    { key: 'skill', label: 'Bot skill', values: [{ value: 'trainee', label: 'Trainee' }, { value: 'regular', label: 'Regular' }, { value: 'veteran', label: 'Veteran' }], default: 'regular' },
    { key: 'fire', label: 'Friendly fire', type: 'toggle', default: true, hint: 'Off: colleagues only stumble' },
    { key: 'calm', label: 'Calm pace', type: 'toggle', default: false, hint: 'More patience, the store never closes, two stars at most' },
  ],
  teams: (opts) => (opts.mode === 'rival' ? TEAMS : null),
  maxPerTeam: 4,
  picks: APRONS,
  colors: CLERK_COLORS,
  minPlayers: 1,
  maxPlayers: 8,
  bots: { allowed: true, max: 7, fill: crewSize },
  countdownMs: 3500,
  resultsMs: 25000,
});
