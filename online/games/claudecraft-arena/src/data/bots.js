// Bots use the same buttons, the same input path and the same knowledge as people.

export const BOT_NAMES = ['Grumbold', 'Auntie Thunder', 'Professor Bang', 'Sir Shinyhair', 'Mossjaw', 'Dame Dentface', 'Little Crispin', 'Olga Two-Axes', 'Old Bones', 'Pim', 'Baron Wobble', 'Nana Doom'];

/** reaction: seconds [min, max]. Other numbers are chances from 0 to 1. think: decisions per second. */
export const BOT_LEVELS = {
  rookie: { id: 'rookie', name: 'Rookie', reaction: [1.0, 1.8], hush: 0.15, combo: 0.3, dodge: 0.6, eggs: 0.6, focus: 0, ult: 'full', strike: 0.75, think: 4, wobble: true },
  gladiator: { id: 'gladiator', name: 'Gladiator', reaction: [0.7, 1.3], hush: 0.45, combo: 0.65, dodge: 0.85, eggs: 0.3, focus: 0.4, ult: 'crowd', strike: 0.9, think: 5 },
  champion: { id: 'champion', name: 'Champion', reaction: [0.45, 0.85], hush: 0.75, combo: 0.9, dodge: 0.97, eggs: 0.08, focus: 0.8, ult: 'moment', strike: 1, think: 6 },
};
/** Every bot gets one. flex: seconds between urges to show off. */
export const BOT_MOODS = {
  showoff: { flex: 14, line: 'nice' },
  bodyguard: { flex: 40, line: 'help', near: 8 },
  headhunter: { flex: 30, line: 'run' },
};
/** A friendly bot holds its Smash this long so that a person can pop its mark. */
export const BOT_MANNERS = { holdSmash: 1.5, leaveKill: 1, maxFocus: 2, lossSlowdown: 0.15, lossMax: 0.45, afterHush: 2 };
