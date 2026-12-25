// Marks and what happens when somebody smashes them.

/**
 * alone / friend: damage when the marker pops it / when a team mate pops it.
 * In free-for-all everyone may pop every mark: friend * STOLEN, banner "STOLEN!".
 */
export const MARKS = {
  cracked: { id: 'cracked', cls: 'warrior', name: 'Cracked', icon: 'split', color: '#FF7A2E', alone: 100, friend: 190, text: 'Takes 15% more damage', weak: 0.15, weakTime: 4 },
  charged: { id: 'charged', cls: 'shaman', name: 'Charged', icon: 'bolt', color: '#49E3D0', alone: 75, friend: 140, text: 'Jumps to 3 more enemies', jumps: 3, jump: 8 },
  venom: { id: 'venom', cls: 'rogue', name: 'Venom', icon: 'drop', color: '#8BE04E', alone: 90, friend: 150, text: 'Leaves a cloud', cloud: { radius: 4, time: 3 } },
  frozen: { id: 'frozen', cls: 'mage', name: 'Frozen', icon: 'crystal', color: '#63C7FF', alone: 150, friend: 270, text: 'Shatters' },
  judged: { id: 'judged', cls: 'paladin', name: 'Judged', icon: 'sun', color: '#FFB938', alone: 65, friend: 110, text: 'Heals your team', heal: [70, 140], healRange: 12 },
};
/** Packed order. 0 = no mark. */
export const MARK_IDS = ['none', 'cracked', 'charged', 'venom', 'frozen', 'judged'];
export const MARK_TIME = 6;
export const STOLEN = 0.75;

/** COMBOS[mark][class of the one who smashes] */
export const COMBOS = {
  cracked: { warrior: 'Twice as Thick', shaman: 'Rockslide', rogue: 'Loose Screw', mage: 'Hot Gravel', paladin: 'Nailed It' },
  charged: { warrior: 'Lightning Rod', shaman: 'Double Volt', rogue: 'Short Circuit', mage: 'Power Surge', paladin: 'Holy Spark' },
  venom: { warrior: 'Toxic Stomp', shaman: 'Bad Weather', rogue: 'Second Opinion', mage: 'Gas Leak', paladin: 'Bitter Medicine' },
  frozen: { warrior: 'Ice Breaker', shaman: 'Hailstorm', rogue: 'Ice Pick', mage: 'Thaw This', paladin: 'Cold Judgment' },
  judged: { warrior: 'Appeal Denied', shaman: 'Act of Thunder', rogue: 'Contempt of Court', mage: 'Trial by Fire', paladin: 'Case Closed' },
};
