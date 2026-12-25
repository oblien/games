// The five classes. Rules and interface read the same table. Balance changes happen here only.
// Metres, seconds, health points. `strike` is the held basic attack, the other buttons are in abilities.js.

export const CLASS_IDS = ['warrior', 'shaman', 'rogue', 'mage', 'paladin'];

/**
 * @typedef {object} Strike
 * @property {number[]} damage one entry per step of the chain
 * @property {number} every seconds between strikes
 * @property {number} range metres, bodies included
 * @property {boolean} [ranged] a projectile that never misses, others hit at once
 * @property {number} [speed] projectile speed m/s
 * @property {number} slow movement factor while striking
 * @property {number} [backstab] factor from behind
 * @property {{ every: number, share: number, radius: number }} [splash] every n-th strike splashes
 */

export const CLASSES = {
  warrior: {
    id: 'warrior', name: 'Warrior', model: 'orc-warrior', emblem: 'warrior', line: 'Runs in. Stays in.', level: 'Easy',
    color: '#FF7A2E', dark: '#7A2A12', mark: 'cracked', health: 2150, speed: 7.0, height: 2.3, radius: 0.5, melee: true,
    strike: { damage: [32, 32, 52], every: 0.7, range: 3.4, slow: 0.9 },
    passive: { name: 'Bad Mood', text: 'Below 35% health you strike 15% faster.', below: 0.35, haste: 0.15 },
    stats: { Toughness: 5, Damage: 4, Tricks: 2, Friends: 2 },
  },
  shaman: {
    id: 'shaman', name: 'Shaman', model: 'orc-shaman', emblem: 'shaman', line: 'Bad weather, good friend.', level: 'Medium',
    color: '#49E3D0', dark: '#0F5A57', mark: 'charged', health: 1850, speed: 6.8, height: 2.07, radius: 0.45, melee: false,
    strike: { damage: [31], every: 0.8, range: 18, ranged: true, speed: 32, slow: 0.8 },
    passive: { name: 'Third Time Lucky', text: 'Every 3rd bolt on the same enemy brings Thundercrack back 1 s sooner.', every: 3, refund: 1 },
    stats: { Toughness: 3, Damage: 3, Tricks: 4, Friends: 5 },
  },
  rogue: {
    id: 'rogue', name: 'Rogue', model: 'undead-rogue', emblem: 'rogue', line: 'Now you see him.', level: 'Hard',
    color: '#9B6BFF', dark: '#3B2070', mark: 'venom', health: 1800, speed: 7.6, height: 1.95, radius: 0.42, melee: true,
    strike: { damage: [23], every: 0.36, range: 3.0, slow: 0.95, backstab: 1.35 },
    passive: { name: 'Fade', text: 'Stay out of the fight for 4 s and you vanish. Your next hit is an ambush.', after: 4, seen: 6, ambush: 80, stun: 1.0 },
    stats: { Toughness: 2, Damage: 5, Tricks: 5, Friends: 1 },
  },
  mage: {
    id: 'mage', name: 'Mage', model: 'gnome-mage', emblem: 'mage', line: 'Small. Rude. Explosive.', level: 'Medium',
    color: '#63C7FF', dark: '#1B4C86', mark: 'frozen', health: 1850, speed: 6.8, height: 1.23, radius: 0.4, melee: false,
    strike: { damage: [38], every: 0.85, range: 20, ranged: true, speed: 34, slow: 0.8, splash: { every: 3, share: 0.6, radius: 3.5 } },
    passive: { name: 'Crackle', text: 'Popping a mark on a rooted enemy also zaps one more for 60.', damage: 60, radius: 8 },
    stats: { Toughness: 2, Damage: 5, Tricks: 4, Friends: 3 },
  },
  paladin: {
    id: 'paladin', name: 'Paladin', model: 'human-paladin', emblem: 'paladin', line: 'Too shiny to die.', level: 'Easy',
    color: '#FFB938', dark: '#7D4A0B', mark: 'judged', health: 2000, speed: 6.6, height: 2.04, radius: 0.48, melee: true,
    strike: { damage: [40, 40, 66], every: 0.9, range: 3.6, slow: 0.9 },
    passive: { name: 'Leftovers', text: 'Healing a friend also heals you for half.', share: 0.5 },
    stats: { Toughness: 5, Damage: 3, Tricks: 2, Friends: 5 },
  },
};

/** Health grows with the size of a team, so big fights are not over in a blink. Index = fighters per team. */
export const TEAM_HEALTH = [1, 1, 1.18, 1.33, 1.45];

/** A side with fewer fighters, when bots are switched off. Key: "small-big". */
export const UNDERDOG = { '1-2': [1.6, 1.15], '1-3': [2.0, 1.25], '2-3': [1.3, 1.08], '2-4': [1.6, 1.15], '3-4': [1.2, 1.05] };
