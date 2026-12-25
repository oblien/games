// Every number of the game in one place. Rules, bots, HUD, view, sound and worlds read it, nobody copies a number.
// The order of KINDS, TAUNTS, COATS and the other lists is their id on the wire and in saved profiles: append only.

export const CAPACITY = 12;
/** Rows with ready: false are not finished. Lobby, role card and rules only ever offer the others. Core flips the flag when a thing works and is tested. */
export const offered = (rows) => rows.filter((row) => row.ready !== false);
/** Colour variants of every kind in every world: 0, 1, 2 */
export const COLORS = 3;
export const MAX_MOVERS = 48;

// ---- furniture ---------------------------------------------------------------------------------------------------

/** walk and run in m/s, jump = apex in m, hear = metres at which running paws are heard (walking halves it), paw = steps per s,
 * boom = camera distance while disguised */
export const CLASSES = {
  tiny: { dry: 50, walk: 3.4, run: 4.8, jump: 1.23, hear: 5, paw: 5, boom: 1.9 },
  small: { dry: 75, walk: 3.1, run: 4.4, jump: 1.15, hear: 6, paw: 4.5, boom: 2.2 },
  medium: { dry: 100, walk: 2.7, run: 3.9, jump: 0.9, hear: 8, paw: 3.5, boom: 2.8 },
  large: { dry: 150, walk: 2.2, run: 3.2, jump: 0.5, hear: 11, paw: 2.5, boom: 3.4 },
  huge: { dry: 200, walk: 1.7, run: 2.5, jump: 0.3, hear: 14, paw: 1.8, boom: 4.4 },
};
export const CLASS_NAMES = Object.keys(CLASSES);
/** Cats. r and h are the collision body. */
export const CATS = {
  hider: { dry: 75, walk: 3.9, run: 6.4, jump: 1.23, hear: 6, r: 0.2, h: 0.46, boom: 2.86 },
  patrol: { dry: 100, walk: 4.1, run: 6.7, jump: 1.23, hear: 9, r: 0.2, h: 0.62, boom: 2.3 },
  ghost: { dry: 0, walk: 8, run: 8, jump: 0, hear: 0, r: 0.2, h: 0.4, boom: 1.2 },
};

// id, class, width, depth, height, shape, sound material, where it belongs, market name, village name
const rows = [
  ['bowl', 'tiny', 0.26, 0.26, 0.16, 'round', 'clay', 'table shelf', 'ramen bowl', 'wooden bowl'],
  ['teapot', 'tiny', 0.3, 0.22, 0.26, 'box', 'clay', 'table shelf', 'iron teapot', 'clay jug'],
  ['hat', 'tiny', 0.36, 0.36, 0.18, 'round', 'cloth', 'table shelf hook', 'courier cap', 'straw hat'],
  ['lantern', 'tiny', 0.24, 0.24, 0.34, 'round', 'paper', 'table hook', 'paper lantern', 'oil lantern'],
  ['loaf', 'tiny', 0.34, 0.22, 0.14, 'box', 'paper', 'table shelf', 'bento box', 'bread loaf'],
  ['statue', 'tiny', 0.24, 0.22, 0.36, 'box', 'clay', 'table shelf', 'lucky cat', 'carved goat'],
  ['books', 'tiny', 0.3, 0.24, 0.22, 'box', 'paper', 'table shelf floor', 'comic stack', 'old books'],
  ['cabbage', 'tiny', 0.3, 0.3, 0.26, 'round', 'straw', 'table floor', 'napa cabbage', 'green cabbage'],
  ['stool', 'small', 0.36, 0.36, 0.42, 'round', 'metal', 'floor', 'chrome stool', 'milking stool'],
  ['basket', 'small', 0.44, 0.44, 0.36, 'round', 'straw', 'floor table', 'bamboo basket', 'wicker basket'],
  ['bucket', 'small', 0.36, 0.36, 0.38, 'round', 'metal', 'floor', 'mop bucket', 'wooden pail'],
  ['catbed', 'small', 0.58, 0.58, 0.2, 'round', 'cloth', 'floor', 'cat cushion', 'sheepskin bed'],
  ['plant', 'small', 0.4, 0.4, 0.55, 'round', 'clay', 'floor', 'snake plant', 'geranium pot'],
  ['cone', 'small', 0.38, 0.38, 0.5, 'round', 'plastic', 'floor', 'traffic cone', 'straw beehive'],
  ['sack', 'small', 0.46, 0.38, 0.5, 'box', 'cloth', 'floor', 'rice sack', 'flour sack'],
  ['boots', 'small', 0.34, 0.3, 0.3, 'box', 'cloth', 'floor', 'rain boots', 'leather boots'],
  ['fan', 'small', 0.36, 0.36, 0.62, 'round', 'metal', 'floor', 'floor fan', 'butter churn'],
  ['radio', 'small', 0.5, 0.24, 0.32, 'box', 'plastic', 'floor table', 'boombox', 'accordion'],
  ['chair', 'medium', 0.44, 0.46, 0.78, 'box', 'wood', 'floor', 'folding chair', 'carved chair'],
  ['crate', 'medium', 0.72, 0.56, 0.5, 'box', 'wood', 'floor', 'fish crate', 'apple crate'],
  ['barrel', 'medium', 0.6, 0.6, 0.73, 'round', 'wood', 'floor', 'blue drum', 'oak barrel'],
  ['sign', 'medium', 0.52, 0.46, 0.86, 'box', 'wood', 'floor', 'menu board', 'signpost'],
  ['lamp', 'medium', 0.36, 0.36, 1.25, 'round', 'paper', 'floor', 'paper lamp', 'post lantern'],
  ['trash', 'medium', 0.46, 0.46, 0.7, 'round', 'metal', 'floor', 'trash can', 'milk can'],
  ['tv', 'medium', 0.66, 0.5, 0.62, 'box', 'plastic', 'floor', 'old television', 'spinning wheel'],
  ['chest', 'medium', 0.86, 0.46, 0.62, 'box', 'metal', 'floor', 'air conditioner', 'painted chest'],
  ['stand', 'medium', 0.36, 0.36, 0.88, 'round', 'metal', 'floor', 'umbrella stand', 'broom barrel'],
  ['trolley', 'medium', 0.6, 1, 0.66, 'box', 'metal', 'floor', 'hand cart', 'wheelbarrow'],
  ['table', 'large', 1.1, 0.7, 0.56, 'box', 'wood', 'floor', 'folding table', 'farm table'],
  ['bench', 'large', 1.3, 0.42, 0.48, 'box', 'wood', 'floor', 'slat bench', 'log bench'],
  ['locker', 'large', 0.62, 0.52, 1.55, 'box', 'metal', 'floor', 'metal locker', 'tall cupboard'],
  ['cooler', 'large', 1.1, 0.56, 0.6, 'box', 'plastic', 'floor', 'fish cooler', 'stone trough'],
  ['shelf', 'large', 0.95, 0.4, 1.4, 'box', 'wood', 'floor', 'bottle shelf', 'cheese rack'],
  ['washer', 'large', 0.7, 0.66, 0.9, 'box', 'metal', 'floor', 'washing machine', 'wood stove'],
  ['bale', 'large', 1, 0.7, 0.65, 'box', 'straw', 'floor', 'cardboard bale', 'hay bale'],
  ['machine', 'huge', 0.95, 0.8, 1.8, 'box', 'metal', 'floor', 'vending machine', 'painted wardrobe'],
  ['cart', 'huge', 1.7, 0.95, 1.55, 'box', 'wood', 'floor', 'noodle cart', 'hay cart'],
  ['cabinet', 'huge', 0.8, 0.9, 1.65, 'box', 'wood', 'floor', 'arcade cabinet', 'loom'],
  ['wanderer', 'medium', 0.62, 0.8, 0.66, 'box', 'plastic', 'floor', 'cleaning robot', 'sheep'],
];
/** Things that can stand on it */
const flat = new Set(['crate', 'barrel', 'table', 'bench', 'cooler', 'washer', 'bale', 'chest', 'locker', 'shelf', 'machine', 'cabinet', 'stool', 'tv']);
/**
 * @typedef {{index:number, id:string, cls:string, w:number, d:number, h:number, round:boolean, sound:string, belongs:string[],
 *   names:{market:string, village:string}, flat:boolean, dry:number, walk:number, run:number, jump:number, hear:number, paw:number, boom:number}} Kind
 * @type {Kind[]} index = id on the wire (6 bits)
 */
export const KINDS = rows.map(([id, cls, w, d, h, shape, sound, belongs, market, village], index) => ({
  index, id, cls, w, d, h, round: shape === 'round', sound, belongs: belongs.split(' '), names: { market, village }, flat: flat.has(id), ...CLASSES[cls],
}));
export const KIND = Object.fromEntries(KINDS.map((k) => [k.id, k]));
/** 'noodle bowl' in the market, 'wooden bowl' in the village */
export const kindName = (kind, world) => (KINDS[kind] ?? KIND[kind]).names[world === 'village' ? 'village' : 'market'];

// ---- rooms and rounds --------------------------------------------------------------------------------------------

/** Seconds */
export const TIMES = { role: 4, hide: 25, reveal: 10, score: 8, tailMin: 20, tailMax: 40, soaked: 5, ghostAfter: 1.5, unseen: 6, joinHunt: 20, idle: 20, botAfter: 3, reserve: 15 };
/** By number of seats, bots included: patrol cats, open zones, hunt seconds */
const seatRows = { 2: [1, 2, 90], 3: [1, 2, 110], 4: [1, 3, 130], 5: [1, 3, 150], 6: [2, 4, 150], 7: [2, 4, 150], 8: [2, 5, 160], 9: [3, 5, 160], 10: [3, 6, 170], 11: [3, 6, 170], 12: [3, 6, 180] };
/** @returns {{patrol:number, hiders:number, zones:number, hunt:number, catch:number}} plan for a round with this many seats */
export function roundPlan(seats, patrolCount = 0) {
  const n = Math.max(2, Math.min(CAPACITY, seats));
  const [auto, zones, hunt] = seatRows[n];
  const patrol = Math.max(1, Math.min(n - 1, patrolCount || auto));
  return { patrol, hiders: n - patrol, zones, hunt, catch: Math.round((75 * patrol) / (n - patrol)) };
}
/** By number of humans (index): how many of them hunt in one round, and rounds in a match */
export const HUMANS_HUNT = [0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3];
export const ROUNDS = [3, 3, 4, 3, 4, 3, 3, 4, 4, 3, 4, 4, 4];
/** Every living hider whistles when the clock shows these seconds, each scattered by 0..3 s */
export const WHISTLES = { rare: [90, 50, 18], normal: [150, 120, 90, 70, 50, 30, 18, 6], often: [150, 135, 120, 105, 90, 80, 70, 60, 50, 40, 30, 24, 18, 12, 6] };

// ---- hiders ------------------------------------------------------------------------------------------------------

export const HIDER = {
  become: { reach: 3.5, seconds: 0.35, charges: 3, every: 20, afterHit: 1 },
  lock: { seconds: 0.2, snap: 20, trust: 0.35 },
  bolt: { boost: 1.45, seconds: 1.2, every: 8, auto: 6 },
  /** up m/s, glide seconds and m/s, back after `every` s on the ground, refused below `dry` */
  burst: { up: 5.2, glide: 2.2, speed: 7.3, fall: 1.9, every: 5, dry: 0.4 },
  decoy: { count: 2, side: 0.6, whistle: [4, 9], price: 20, nerve: 8 },
  hairball: { every: 45, reach: 4, cone: 50, jam: 0.7, slow: 0.35, slowFor: 1.4, immune: 6 },
  drying: { wait: 6, rate: 0.05, warm: 0.12, warmReach: 1.6 },
  /** A prop that was hit drips this long, guilty or not */
  drip: 3,
};
export const PERKS = [
  { id: 'paws', name: 'Quiet Paws', line: 'Your steps are heard at 40% of the distance', ready: false, hear: 0.4 },
  { id: 'change', name: 'Quick Change', line: '5 swaps, one back every 12 s', ready: false, charges: 5, every: 12 },
  { id: 'fur', name: 'Thick Fur', line: '25% more dry', ready: false, dry: 1.25 },
  { id: 'voice', name: 'Ventriloquist', line: 'Whistles come from where you aim, up to 7 m', ready: false, reach: 7 },
];
/** Nerve: brave play pays. Every `refill` nerve returns a decoy, a swap and the hairball. */
export const NERVE = { near: [6, 1], close: [2.5, 2], soakedTaunt: 5, miss: 2, decoy: 8, hop: 3, hat: 3, set: 0.5, refill: 20 };
/** seconds long, metres heard, nerve earned, level that unlocks it */
export const TAUNTS = [
  { id: 'psst', name: 'Psst!', seconds: 0.6, hear: 10, nerve: 2, level: 1 },
  { id: 'meow', name: 'Meow', seconds: 0.5, hear: 14, nerve: 3, level: 1 },
  { id: 'squeak', name: 'Squeaky toy', seconds: 0.4, hear: 16, nerve: 3, level: 1 },
  { id: 'whistle', name: 'Whistle', seconds: 1, hear: 20, nerve: 4, level: 1 },
  { id: 'snore', name: 'Snoring', seconds: 2, hear: 12, nerve: 4, level: 6 },
  { id: 'kazoo', name: 'Kazoo', seconds: 2.4, hear: 32, nerve: 8, level: 3 },
  { id: 'trombone', name: 'Sad trombone', seconds: 2.8, hear: 36, nerve: 9, level: 2 },
  { id: 'opera', name: 'Opera meow', seconds: 4, hear: 99, nerve: 14, level: 11 },
];
export const TAUNT = { rest: 1.5, repeat: 8, autoHear: 22 };

// ---- patrol ------------------------------------------------------------------------------------------------------

/** soak = Dry taken from a hider, backfire = Dry taken from you for an innocent, at most once per pull. speed = visible water only */
export const BLASTERS = [
  { id: 'drizzler', name: 'Drizzler', line: 'Hold to spray. Good at everything', ready: true, soak: 25, drops: 1, spread: 0, every: 0.3, tank: 8, reload: 1.5, range: 18, speed: 30, backfire: 12, radius: 0.1, charge: 0 },
  { id: 'splosher', name: 'Splosher', line: 'A wall of water. Corners and doors', ready: true, soak: 10, drops: 7, spread: 9, every: 0.8, tank: 4, reload: 1.8, range: 7, speed: 24, backfire: 18, radius: 0.1, charge: 0 },
  { id: 'longdrop', name: 'Long Drop', line: 'Hold, aim, release. Across a roof', ready: false, soak: 70, soakMin: 25, drops: 1, spread: 0, every: 0.5, tank: 4, reload: 1.8, range: 30, speed: 45, backfire: 22, radius: 0.16, charge: 0.9 },
];
export const GADGETS = [
  { id: 'cucumber', name: 'Cucumber', line: 'Cats that run past it jump', ready: false, charges: 2, every: 25, reach: 2.2, moving: 0.5, jump: 1.4, again: 3 },
  { id: 'sprinkler', name: 'Sprinkler', line: 'Rain for one corner', ready: false, charges: 1, every: 35, reach: 2.6, seconds: 5, soak: 14, throw: 6 },
  { id: 'umbrella', name: 'Umbrella', line: '3 backfires cost nothing', ready: false, charges: 1, every: 40, seconds: 12, shots: 3 },
];
export const PATROL = {
  drying: { wait: 5, rate: 3, catch: 35, after: 60 },
  /** slower for a moment after a shot */
  firing: { speed: 3.3, seconds: 0.3 },
  zoom: 0.55,
  assist: { degrees: 4, reach: 12 },
  /** delay + per metre until a prop hops, window for a perfect hop, a missed hop comes `late` seconds after */
  stomp: { reach: 5, height: 1.2, every: 16, delay: 0.7, perMetre: 0.03, window: 0.16, late: 0.4, hop: 0.32 },
  swat: { reach: 0.9, seconds: 0.45, throw: 1.2, soak: 25 },
  /** no catch for `after` seconds: stomp comes back twice as fast */
  pressure: 45,
  /** longest rewind for a shot, ms */
  rewind: 350,
};

// ---- ghosts ------------------------------------------------------------------------------------------------------

export const GHOST = { energy: 3, every: 4, tailEvery: 2, reach: 4, twitch: 1, hop: 2, whistle: 2, zoneRest: 1.2, breath: 0.4, breathSeen: 5, credit: 3, clear: 1.5, hopLength: 0.4 };

// ---- scoring -----------------------------------------------------------------------------------------------------

export const POINTS = { dryEvery: 3, dry: 1, nervePer: 2, survive: 30, tail: 15, escape: 40, assist: 10, assistShare: 0.25, assistFor: 10, sweep: 15, backfire: -2, haunt: 4, haunted: 10, golden: 1.5 };
export const TAIL = { speed: 1.15, whistle: 8, ring: 1.5, bellReach: 1.3, slow: 0.5, reload: 0.5, from: 3 };
/** One per player, rarest first. key = counter in the round statistics. {n} = number, {time} = m:ss */
export const AWARDS = [
  { id: 'escape', name: 'Great Escape', line: 'Left through the front door.', key: 'escapes', icon: 'flag' },
  { id: 'worker', name: 'Employee of the Month', line: 'Nothing gets past them.', key: 'catches', icon: 'star' },
  { id: 'critic', name: 'Furniture Critic', line: 'Attacked {n} innocent objects.', key: 'backfires', icon: 'target' },
  { id: 'support', name: 'Best Supporting Chair', line: 'They sat right there.', key: 'nearTime', icon: 'eye' },
  { id: 'fashion', name: 'Fashion Accessory', line: 'Worn with pride.', key: 'hatTime', icon: 'hat' },
  { id: 'ghost', name: 'Poltergeist', line: 'Dead, not idle.', key: 'hauntHits', icon: 'ghost' },
  { id: 'loud', name: 'Loudmouth', line: 'Would not shut up.', key: 'tauntNerve', icon: 'sound' },
  { id: 'identity', name: 'Identity Crisis', line: 'Was {n} things today.', key: 'swaps', icon: 'swap' },
  { id: 'statue', name: 'Living Statue', line: 'Did not blink for {time}.', key: 'longestLock', icon: 'lock' },
  { id: 'close', name: 'So Close', line: 'Still dry. Somehow.', key: 'misses', icon: 'drop' },
  { id: 'design', name: 'Interior Designer', line: 'It really tied the room together.', key: 'fit', icon: 'star' },
  { id: 'dance', name: 'Dance Partner', line: 'Perfect rhythm.', key: 'hops', icon: 'star' },
  { id: 'butter', name: 'Butterfingers', line: 'It was like that already.', key: 'swats', icon: 'paw' },
  { id: 'rat', name: 'Drowned Rat', line: 'Bring a towel.', key: 'soaked', icon: 'drop' },
  { id: 'liar', name: 'Bad Liar', line: 'Was obviously a lamp.', key: 'firstCaught', icon: 'skull' },
  { id: 'here', name: 'Attendance Award', line: 'Was definitely here.', key: '', icon: 'paw' },
];

// ---- modes and lobby ---------------------------------------------------------------------------------------------

export const MODES = [
  { id: 'classic', name: 'Classic', line: 'Hide, hunt, haunt', icon: 'paw', humans: [1, 12], ready: true },
  { id: 'pack', name: 'Pack Hunt', line: 'Caught cats join the Patrol. Last tail wins', icon: 'flag', humans: [3, 12], ready: false },
  { id: 'night', name: 'Night Shift', line: 'Co-op Patrol against ever trickier furniture', icon: 'clock', humans: [1, 4], ready: false },
  { id: 'fight', name: 'Furniture Fight', line: 'Everyone is a prop. Everyone is armed', icon: 'swap', humans: [2, 12], ready: false },
];
export const PACK = { seconds: 180, turn: 3, perCaught: 6, last: 40, patrol: (seats) => (seats >= 9 ? 2 : 1) };
export const NIGHT = {
  start: 90, catch: 12, clear: 15, cap: 120,
  shifts: [
    { hiders: 3, zones: 2, bots: 0 }, { hiders: 4, zones: 2, bots: 0, taunts: true }, { hiders: 5, zones: 3, bots: 1, decoys: true, golden: true },
    { hiders: 6, zones: 3, bots: 1, moves: true }, { hiders: 7, zones: 4, bots: 1, hairball: true }, { hiders: 8, zones: 4, bots: 2, wanderers: true, golden: true },
    { hiders: 8, zones: 5, bots: 2, stacks: true }, { hiders: 8, zones: 6, bots: 2, faster: 1.04 },
  ],
  /** Applied to a per-player `mods` table, so an upgrade is one row and no code */
  upgrades: [
    { id: 'tank', name: 'Big Tank', line: '+3 shots', mod: { tank: 3 }, max: 2 },
    { id: 'pump', name: 'Quick Pump', line: 'Reload 25% faster', mod: { reload: 0.75 }, max: 2 },
    { id: 'socks', name: 'Warm Socks', line: 'Backfires cost 25% less', mod: { backfire: 0.75 }, max: 2 },
    { id: 'ears', name: 'Big Ears', line: 'Hear taunts 40% farther', mod: { hear: 1.4 }, max: 1 },
    { id: 'boots', name: 'Heavy Boots', line: 'Stomp reaches 1.5 m farther', mod: { stompReach: 1.5 }, max: 2 },
    { id: 'leg', name: 'Restless Leg', line: 'Stomp 4 s sooner', mod: { stompEvery: -4 }, max: 2 },
    { id: 'heater', name: 'Space Heater', line: 'Dry 2 more per second', mod: { dryRate: 2 }, max: 2 },
    { id: 'crate', name: 'Gadget Crate', line: '+2 gadget charges per shift', mod: { gadget: 2 }, max: 2 },
    { id: 'clock', name: 'Clock Watcher', line: '+3 s per catch', mod: { catchTime: 3 }, max: 2 },
    { id: 'collar', name: 'Lucky Collar', line: 'First backfire of a shift is free', mod: { freeBackfire: 1 }, max: 1 },
  ],
};
/** One per round around half time, announced by 2 s of sound */
export const WORLD_EVENTS = [
  { id: 'dark', ready: false, seconds: 8, sight: 7 },
  { id: 'noise', ready: false, seconds: 12, quietBelow: 1 },
  { id: 'herd', ready: false, seconds: 10, extra: 8 },
];
export const WANDER = { speed: 1.1, pause: [2, 6], pawsAbove: 1.2 };

/** Input for createLobby and for the lobby screen. createRules puts the listing's default into `world`. A selector with a single value is not drawn. */
export const OPTIONS = [
  { key: 'world', label: 'World', values: [{ value: 'market', label: 'Lantern Market', icon: 'drop' }, { value: 'village', label: 'Stonebell Village', icon: 'flag' }, { value: 'surprise', label: 'Surprise me', icon: 'swap' }], default: 'market' },
  { key: 'mode', label: 'Mode', values: offered(MODES).map((m) => ({ value: m.id, label: m.name, hint: m.line, icon: m.icon })), default: 'classic' },
  { key: 'fill', label: 'Bots', values: [{ value: 0, label: 'Off' }, { value: 6, label: 'Fill to 6' }, { value: 8, label: 'Fill to 8' }, { value: 12, label: 'Fill to 12' }], default: 6 },
  { key: 'level', label: 'Bot brains', values: [{ value: 0, label: 'Kitten' }, { value: 1, label: 'Alley cat' }, { value: 2, label: 'Night owl' }], default: 1 },
  { key: 'length', label: 'Hunt length', values: [{ value: 0.7, label: 'Short' }, { value: 1, label: 'Normal' }, { value: 1.3, label: 'Long' }], default: 1 },
  { key: 'rounds', label: 'Match', values: [{ value: 0, label: 'Everyone hunts' }, { value: 2, label: '2 rounds' }], default: 0 },
  { key: 'whistles', label: 'Whistles', values: [{ value: 'rare', label: 'Rare' }, { value: 'normal', label: 'Normal' }, { value: 'often', label: 'Often' }], default: 'normal' },
  { key: 'patrol', label: 'Patrol cats', values: [{ value: 0, label: 'Auto' }, { value: 1, label: '1' }, { value: 2, label: '2' }, { value: 3, label: '3' }, { value: 4, label: '4' }], default: 0 },
];

// ---- bots --------------------------------------------------------------------------------------------------------

/** Kitten, Alley cat, Night owl. notice = suspects something new at a glance, check = sees through it from close up, fooled = shoots an innocent after a close look */
export const BOTS = [
  { rank: [6, 10], crooked: 0.35, hops: 0.35, cone: 90, sight: 10, notice: 0.15, check: 0.35, fooled: 0.3, earError: 5, react: 1.4, aim: 3.2 },
  { rank: [3, 6], crooked: 0.2, hops: 0.6, cone: 100, sight: 14, notice: 0.35, check: 0.55, fooled: 0.22, earError: 3, react: 1.2, aim: 2 },
  { rank: [1, 3], crooked: 0.05, hops: 0.85, cone: 110, sight: 17, notice: 0.6, check: 0.8, fooled: 0.12, earError: 1.8, react: 0.9, aim: 1.2 },
];
/** share of bots with this character */
export const CHARACTERS = [['statue', 0.4], ['fidget', 0.25], ['showoff', 0.2], ['bolter', 0.15]];
export const SUSPICION = { paws: 0.6, late: 0.4, isNew: 0.35, whistle: 0.3, fade: 0.05, look: 0.12, shoot: 0.7, help: 16, hunch: [10, 14], hunchNear: 0.35, hunchReach: 4, mercy: 20, stompEvery: 24, ghosts: 2 };

// ---- looks and levels --------------------------------------------------------------------------------------------

/** colors: fur, belly, marking, eyes. pattern: plain, tuxedo, calico, tabby, siamese, zebra, galaxy */
export const COATS = [
  { id: 'cinnamon', name: 'Cinnamon', level: 1, colors: ['#d9863f', '#f7e2c0', '#a85a26', '#8fe36b'], pattern: 'tabby' },
  { id: 'tuxedo', name: 'Tuxedo', level: 1, colors: ['#2a2a38', '#f6f3ee', '#15151f', '#ffd23f'], pattern: 'tuxedo' },
  { id: 'calico', name: 'Calico', level: 1, colors: ['#f4ead9', '#ffffff', '#d9772f', '#6fc6ff'], pattern: 'calico' },
  { id: 'smoke', name: 'Smoke', level: 1, colors: ['#8d93a8', '#dfe3ee', '#646a80', '#ffb74a'], pattern: 'plain' },
  { id: 'marmalade', name: 'Marmalade', level: 4, colors: ['#ef7a2a', '#ffd9a6', '#c24f14', '#4fe3c1'], pattern: 'tabby' },
  { id: 'siamese', name: 'Siamese', level: 9, colors: ['#efe0c8', '#fbf5ea', '#5a4036', '#5ab4ff'], pattern: 'siamese' },
  { id: 'blueberry', name: 'Blueberry', level: 13, colors: ['#5a6fd8', '#cdd6ff', '#3a47a0', '#ffe066'], pattern: 'plain' },
  { id: 'zebra', name: 'Zebra', level: 18, colors: ['#f5f5f0', '#ffffff', '#23232b', '#7dff9a'], pattern: 'zebra' },
  { id: 'galaxy', name: 'Galaxy', level: 22, colors: ['#2b1f56', '#7a5cd6', '#ff7ad9', '#7af4ff'], pattern: 'galaxy' },
  { id: 'gold', name: 'Gold', level: 24, colors: ['#ffc531', '#fff0b0', '#d18a10', '#ffffff'], pattern: 'plain' },
];
const plain = (rows) => rows.map(([id, name, level]) => ({ id, name, level }));
export const COLLARS = plain([['none', 'Bare neck', 1], ['bowtie', 'Bow tie', 5], ['fish', 'Fish collar', 12], ['scarf', 'Scarf', 19], ['bell', 'Golden bell', 23]]);
export const RAINCOATS = plain([['yellow', 'Classic yellow', 1], ['dots', 'Polka dots', 7], ['ladybird', 'Ladybird', 14], ['shark', 'Shark', 20]]);
export const WINGS = plain([['feather', 'Feathers', 1], ['butterfly', 'Butterfly', 10], ['bat', 'Bat', 16], ['umbrella', 'Umbrella', 21]]);
export const POOFS = plain([['dust', 'Dust', 1], ['feathers', 'Feathers', 8], ['confetti', 'Confetti', 15]]);
export const GHOSTS = plain([['wisp', 'Wisp', 1], ['sheet', 'Bed sheet', 17]]);
/** Order of the numbers in a player's looks array and in the room collection `coats` */
export const LOOK_KEYS = ['coat', 'collar', 'raincoat', 'wings', 'poof', 'ghost', 'taunt', 'title'];
export const LOOK_LISTS = { coat: COATS, collar: COLLARS, raincoat: RAINCOATS, wings: WINGS, poof: POOFS, ghost: GHOSTS, taunt: TAUNTS, title: AWARDS };
/** Experience: match points + 30 for finishing. Level L to L + 1 costs 150 + 25 L */
export const levelOf = (xp) => {
  let level = 1, left = Math.max(0, xp || 0);
  while (left >= 150 + 25 * level && level < 99) left -= 150 + 25 * level++;
  return { level, into: left, need: 150 + 25 * level };
};
/** Chat lines by side. Patrol lines are heard by everybody, hider lines only by hiders and ghosts. */
export const SAY = {
  patrol: ['That one?', 'Cover the door', 'Stomp now', 'It moved. I swear.', 'Too quiet.', 'Sorry, lamp.'],
  hider: ["Don't move", 'Sit on me', 'Run!', 'Distract them', 'They know', "I'm the chair"],
};
