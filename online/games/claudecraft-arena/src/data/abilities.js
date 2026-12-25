// The buttons. One table for rules, bots, effects, sounds, icons and tooltips.
//
// Seconds, metres, health points. `windup` is the time between the press and the blow, animations are fitted to it.
// `icon` is a file name of the captured icon set (art/tools/icons.mjs builds the atlas from it).
import { CLASS_IDS } from './classes.js';

/** Order matters: packed numbers (cooldowns, presses, events) use the index. */
export const BUTTONS = ['mark', 'smash', 'big', 'dash', 'hush', 'ult'];
/** Buttons with a cooldown in the snapshot, in this order. */
export const COOLDOWNS = ['mark', 'smash', 'big', 'dash', 'hush'];

/** What a button does for everybody, used by tutorial hints and the class screen. */
export const BUTTON_INFO = {
  strike: { name: 'Strike', text: 'Your basic attack. Hold it. On a phone it runs by itself.' },
  mark: { name: 'Mark', text: 'Puts your mark on an enemy for 6 seconds.' },
  smash: { name: 'Smash', text: 'Hits hard, knocks back and pops marks. A friend popping your mark hurts far more.' },
  big: { name: 'Big One', text: 'Your strongest move. The yellow ring warns everybody: it can be hushed.' },
  dash: { name: 'Dash', text: 'Get in or get out. While you are stunned the same button breaks you free.' },
  hush: { name: 'Hush', text: 'Interrupts a yellow ring. Steals the moment, gives you Hype.' },
  ult: { name: 'Ultimate', text: 'Needs 100 Hype.' },
  flex: { name: 'Flex', text: 'Hold it near an enemy to gain Hype. Get hit and it is embarrassing.' },
};

/**
 * @typedef {object} Ability
 * @property {string} id 'warrior.smash'
 * @property {string} cls
 * @property {string} button
 * @property {string} name
 * @property {string} text
 * @property {string} icon
 * @property {number} cd
 * @property {number} windup
 * @property {number} range how far the target may be, bodies included. For area moves the reach of the area
 * @property {'target'|'cone'|'circle'|'self'|'line'|'blink'} shape
 *   target: hits the locked enemy. cone / circle: everyone in front / around. line: moves the caster forward. blink: moves at once
 * @property {number} [damage]
 * @property {number} [cone] full angle in degrees
 * @property {number} [knock] metres an average victim flies
 * @property {number} [stun] @property {number} [root] @property {{ share: number, time: number }} [slow]
 * @property {number} [cast] seconds of the interruptible cast, `big` only
 * @property {{ time: number, ticks: number }} [channel] the move goes on after the start and stays interruptible
 * @property {number} [self] healing when the caster heals himself
 * @property {number} [lock] hush only: seconds the victim cannot use the Big One
 * @property {number} [speed] projectile speed in m/s, 0 = instant
 * @property {number} [time] ult only: how long it lasts
 */

const rows = {
  // ---- Warrior: runs in, stays in
  'warrior.mark': { name: 'Crack Armor', icon: 'sprekk', text: 'Cracks armor: 15% more damage for the victim. Breaks shields.', cd: 7, windup: 0.18, range: 3.4, shape: 'target', damage: 60, breaks: true },
  'warrior.smash': { name: 'Tremor', icon: 'skjelvslag', text: 'The ground in front of you jumps, and so does everyone on it.', cd: 8, windup: 0.35, range: 7, shape: 'cone', cone: 60, damage: 150, knock: 5 },
  'warrior.big': { name: 'Whirling Axe', icon: 'virvel', text: 'Spin for 2.4 seconds. Everyone within 5 metres regrets it.', cd: 16, windup: 0.15, range: 5, shape: 'circle', damage: 62, cast: 0, channel: { time: 2.4, ticks: 5 }, move: 0.85 },
  'warrior.dash': { name: 'Charge', icon: 'storm', text: 'Run 12 metres in a straight line and stun the first enemy.', cd: 10, windup: 0, range: 12, shape: 'line', speed: 26, stun: 0.8 },
  'warrior.hush': { name: 'Jab', icon: 'nevestot', text: 'A quick word with the fist. Stops a Big One.', cd: 12, windup: 0, range: 3.4, shape: 'target', damage: 20, lock: 4 },
  'warrior.ult': { name: 'War Frenzy', icon: 'krigsrus', text: '8 seconds: 40% more damage, nothing stops you, Charge is ready every 2 seconds.', cd: 0, windup: 0.5, range: 4, shape: 'self', time: 8, power: 1.4, unstoppable: true, dashCd: 2 },

  // ---- Shaman: bad weather, good friend
  'shaman.mark': { name: 'Static Jolt', icon: 'flammestot', text: 'Charges an enemy and slows them. The charge jumps when it pops.', cd: 7, windup: 0.13, range: 18, shape: 'target', speed: 45, damage: 50, slow: { share: 0.3, time: 2 } },
  'shaman.smash': { name: 'Thundercrack', icon: 'tordenbrak', text: 'Lightning strikes right where you stand. Everyone else leaves.', cd: 10, windup: 0.25, range: 6, shape: 'circle', damage: 120, knock: 6 },
  'shaman.big': { name: 'Storm Chain', icon: 'kjedelyn', text: 'Lightning jumps between four bodies: it hurts enemies and heals friends.', cd: 13, windup: 0, range: 18, shape: 'target', cast: 1.4, damage: 190, heal: 100, bodies: 4, jump: 10 },
  'shaman.dash': { name: 'Wind Leap', icon: 'vindgang', text: 'Leap 7 metres. The wind shoves everyone at the takeoff.', cd: 9, windup: 0, range: 7, shape: 'line', speed: 17, hop: 1.6, push: 2 },
  'shaman.hush': { name: 'Gust', icon: 'vindstot', text: 'Blows the words out of their mouth.', cd: 12, windup: 0, range: 14, shape: 'target', speed: 60, damage: 20, lock: 2.5 },
  'shaman.ult': { name: 'Thunderhead', icon: 'stormand', text: '8 seconds in the clouds: lightning hits the nearest enemy again and again.', cd: 0, windup: 0.5, range: 14, shape: 'self', time: 8, every: 0.6, damage: 34, marks: 5, float: 0.9 },

  // ---- Rogue: now you see him
  'rogue.mark': { name: 'Venom Cut', icon: 'blodspor', text: 'Poison for 5 seconds. Popping it leaves a cloud.', cd: 6, windup: 0.12, range: 3, shape: 'target', damage: 40, dot: { damage: 12, time: 5 } },
  'rogue.smash': { name: 'Gut Stab', icon: 'innvollsstikk', text: 'One enemy, both blades, all in.', cd: 7, windup: 0.2, range: 3.2, shape: 'target', damage: 190, knock: 1 },
  'rogue.big': { name: 'Pickpocket', icon: 'oregrep', text: 'Hold on for a second: steal 30 Hype and their weapon.', cd: 15, windup: 0, range: 3, shape: 'target', cast: 1.0, damage: 60, steal: 30, disarm: 3, move: 0.6 },
  'rogue.dash': { name: 'Shadow Stride', icon: 'skyggesteg', text: 'Appear behind your target.', cd: 9, windup: 0, range: 12, shape: 'blink' },
  'rogue.hush': { name: 'Kick', icon: 'spark', text: 'A boot at the right moment.', cd: 12, windup: 0, range: 3.2, shape: 'target', damage: 20, lock: 4 },
  'rogue.ult': { name: 'Hour of Night', icon: 'nattenstime', text: '7 seconds: the lights go out for everyone. Only your eyes glow.', cd: 0, windup: 0.5, range: 4, shape: 'self', time: 7, power: 1.45, dashCd: 1, dark: true },

  // ---- Mage: small, rude, explosive
  'mage.mark': { name: 'Frost Lance', icon: 'isspyd', text: 'Freezes the feet of an enemy to the ground.', cd: 7, windup: 0.13, range: 20, shape: 'target', speed: 50, damage: 50, root: 1.2 },
  'mage.smash': { name: 'Drakefire', icon: 'dragepust', text: 'Breathes fire. You had a big lunch.', cd: 9, windup: 0.25, range: 7, shape: 'cone', cone: 70, damage: 140, knock: 4 },
  'mage.big': { name: 'Cluck!', icon: 'forvandling', text: 'Turns an enemy into a chicken for 3.5 seconds, or until it hurts.', cd: 16, windup: 0, range: 18, shape: 'target', cast: 1.3, damage: 0, chicken: 3.5, breaksAt: 180 },
  'mage.dash': { name: 'Pop', icon: 'glimt', text: 'Vanish in confetti, appear 9 metres on.', cd: 11, windup: 0, range: 9, shape: 'blink' },
  'mage.hush': { name: 'Hush', icon: 'motformel', text: 'A polite finger on the lips.', cd: 12, windup: 0, range: 18, shape: 'target', speed: 0, damage: 20, lock: 3 },
  'mage.ult': { name: 'Meteor Weather', icon: 'meteor', text: '5 seconds: every second a meteor falls on somebody you dislike.', cd: 0, windup: 0.5, range: 22, shape: 'self', time: 5, every: 1, damage: 210, radius: 4.5, warn: 1.1, burn: { damage: 20, time: 3 }, float: 1.1 },

  // ---- Paladin: too shiny to die
  'paladin.mark': { name: 'Verdict', icon: 'dom', text: 'Judges an enemy. Popping the verdict heals your team.', cd: 7, windup: 0.13, range: 14, shape: 'target', speed: 45, damage: 60, slow: { share: 0.25, time: 2 } },
  'paladin.smash': { name: 'Righteous Hammer', icon: 'rettferdshammer', text: 'One big swing. The target sits down for a moment.', cd: 9, windup: 0.4, range: 3.8, shape: 'target', damage: 170, knock: 6, stun: 0.7 },
  'paladin.big': { name: 'Holy Light', icon: 'helliglys', text: 'Heals your weakest friend for 340, or yourself for 230, and washes off trouble.', cd: 14, windup: 0, range: 20, shape: 'self', cast: 1.5, damage: 0, heal: 340, self: 230, cleanse: true },
  'paladin.dash': { name: "Knight's Spur", icon: 'ridderspore', text: 'Ride 9 metres and shove the first enemy along.', cd: 10, windup: 0, range: 9, shape: 'line', speed: 21, stun: 0.5, carry: true },
  'paladin.hush': { name: 'Shield Throw', icon: 'skjoldkast', text: 'The shield bounces to a second enemy.', cd: 12, windup: 0, range: 14, shape: 'target', speed: 45, damage: 20, lock: 2.5, bounce: 1, jump: 8 },
  'paladin.ult': { name: 'Golden Wrath', icon: 'gyllenvrede', text: '8 seconds: the hammer grows, strikes splash and heal your friends.', cd: 0, windup: 0.5, range: 5, shape: 'self', time: 8, power: 1.3, splash: { share: 0.6, radius: 5 }, leech: 0.25, shield: 200 },
};

/** @type {Record<string, Ability>} */
export const ABILITIES = Object.fromEntries(Object.entries(rows).map(([id, row]) => [id, { id, cls: id.split('.')[0], button: id.split('.')[1], ...row }]));
/** Icons of the basic attacks. 'icebolt' is the file frostbolt.webp of the captured set. */
export const STRIKE_ICONS = { warrior: 'hogg', shaman: 'lynbolt', rogue: 'nattsnitt', mage: 'icebolt', paladin: 'korsslag' };
export const STRIKE_NAMES = { warrior: 'Hew', shaman: 'Lightning Bolt', rogue: 'Night Cut', mage: 'Ice Bolt', paladin: 'Cross Strike' };

/** @returns {Ability} */
export const ability = (cls, button) => ABILITIES[cls + '.' + button];

/** Number of an attack in packed events: 0-39 class buttons (class * 8 + button, 6 = strike, 7 = passive), 40 and up shared sources. */
export const SOURCES = ['combo', 'fire', 'spikes', 'pillar', 'brazier', 'barrel', 'peck', 'egg', 'venom', 'lastcluck', 'hotfeet', 'totem', 'thorns', 'loudmouth', 'drumstick', 'lunch', 'statue', 'burn', 'fork'];
export function sourceCode(what) {
  const shared = SOURCES.indexOf(what);
  if (shared >= 0) return 40 + shared;
  const [cls, button] = String(what).split('.');
  const c = CLASS_IDS.indexOf(cls), b = button === 'strike' ? 6 : button === 'passive' ? 7 : BUTTONS.indexOf(button);
  return c < 0 || b < 0 ? 40 : c * 8 + b;
}
export function sourceName(code) {
  if (code >= 40) return SOURCES[code - 40] ?? 'combo';
  const b = code & 7;
  return CLASS_IDS[code >> 3] + '.' + (b === 6 ? 'strike' : b === 7 ? 'passive' : BUTTONS[b]);
}
