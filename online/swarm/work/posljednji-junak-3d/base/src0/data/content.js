// Who and what exists. Plain data, no logic. Texts are short English, local words stay as names.

/** passive and rally are ids that src/sim/heroes.js and src/modes/gifts.js switch on. */
export const HERO_KITS = {
  vuk: { name: 'Vuk', from: 'courier from Grahovo', role: 'Runner', line: 'Fast blade, full speed with cargo', hp: 100, speed: 190, swing: 0.865, carry: 1, rally: 'gale', gift: 'quick', color: '#BC3420', weapon: 'yatagan', stats: { Strength: 3, Speed: 5, Help: 2 } },
  jela: { name: 'Jela', from: 'herbalist from Kuči', role: 'Healer', line: 'Heals friends, revives fast', hp: 100, speed: 183, swing: 1, tea: { every: 5000, heal: 2, radius: 220 }, rally: 'balm', gift: 'tea', color: '#15745C', weapon: 'ledenica', stats: { Strength: 2, Speed: 3, Help: 5 } },
  novak: { name: 'Novak', from: 'warden of Banjani', role: 'Guardian', line: 'Braces for everyone behind him', hp: 125, speed: 172, swing: 1, brace: 0.8, cover: 90, rally: 'awe', gift: 'steel', color: '#354E79', weapon: 'yatagan', stats: { Strength: 4, Speed: 2, Help: 4 } },
  milica: { name: 'Milica', from: 'falconer from Rudine', role: 'Hunter', line: 'Her falcon dives after her hits', hp: 90, speed: 186, swing: 1, falcon: { every: 1400, damage: 45, mark: 1.1, markTime: 3000 }, rally: 'flock', gift: 'falcon', color: '#A86A1E', weapon: 'dzeferdar', stats: { Strength: 4, Speed: 4, Help: 2 } },
  krsto: { name: 'Krsto', from: 'blacksmith from Njeguši', role: 'Breaker', line: 'Hammer blows ignore shields', hp: 120, speed: 168, swing: 1.1, breaker: true, push: 1.4, rally: 'anvil', gift: null, color: '#4A4E57', weapon: 'yatagan', stats: { Strength: 5, Speed: 2, Help: 3 } },
  stana: { name: 'Stana', from: 'shepherd from Sinjajevina', role: 'Trickster', line: 'Her dog Garo bites and fetches', hp: 95, speed: 183, swing: 1, dog: { damage: 12, every: 900 }, rally: 'pack', gift: null, color: '#7A4B8C', weapon: 'ledenica', stats: { Strength: 3, Speed: 3, Help: 4 } },
};
/** Extra effect of a rally, also added to the Hop of a Kolo. */
export const RALLIES = {
  gale: { text: 'Dashes ready, +15% speed', speed: 1.15, time: 4000 },
  balm: { text: 'Heals 22, repairs the goal', heal: 22, repair: 13 },
  awe: { text: 'Freezes foes for 2 s', stun: 2000, boss: 700 },
  flock: { text: 'Three falcons', falcons: 3, damage: 53 },
  anvil: { text: 'Iron shield for everyone', shield: 25, time: 8000 },
  pack: { text: 'Dogs hold three strong foes', hold: 3, time: 2500 },
};

export const WEAPON_KITS = {
  yatagan: {
    name: 'Yatagan', line: 'Wide sweep, knocks bullets away', kind: 'sweep', damage: 34, reach: 155, arc: 90, reload: 1800,
    paths: [null, { name: 'Whirlwind', line: 'Two full circles', turns: 2, reach: 168, arc: 180 }, { name: 'Red trail', line: 'Double damage, a dash readies the next sweep', damage: 68, dashReload: true }],
  },
  ledenica: {
    name: 'Ledenica', line: 'Three shots in a fan', kind: 'fan', damage: 19, reach: 327, shots: 3, spread: 13, speed: 698, reload: 1160,
    paths: [null, { name: 'Swallows', line: 'Five shots that bounce once', shots: 5, spread: 10, bounce: 1 }, { name: 'Matched pair', line: 'A second fan behind you, shots stun', behind: true, stun: 390 }],
  },
  dzeferdar: {
    name: 'Džeferdar', line: 'Long shot through three foes', kind: 'line', damage: 46, reach: 526, pierce: 3, speed: 904, reload: 1670,
    paths: [null, { name: 'Wildfire', line: 'First hit bursts and burns', burst: 30, radius: 99, burn: 2000 }, { name: 'Eagle flight', line: 'Reloads 40% faster, passes through seven', reload: 0.6, pierce: 7 }],
  },
};

export const GIFT_KITS = {
  falcon: { name: 'Grey falcon', line: 'A falcon dives when you strike', damage: [45, 58, 71], every: [1400, 1200, 1050] },
  circle: { name: 'Golden circle', line: 'Stars orbit you', stars: [2, 3, 4], damage: [19, 23, 27], radius: 62, turn: 2.6, every: 500 },
  thunder: { name: 'Thunder of Lovćen', line: 'Lightning when you strike', foes: [3, 5, 7], damage: [39, 54, 69], every: [2650, 2440, 2230], radius: 330 },
  embers: { name: 'Embers', line: 'Your dash leaves fire', time: [2200, 2600, 3000], damage: [26, 32, 38], every: 320, radius: 26 },
  giant: { name: 'Giant', line: '+22% damage', damage: [1.22, 1.44, 1.66] },
  quick: { name: 'Quick hands', line: 'Faster swings', swing: [0.865, 0.75, 0.65] },
  wide: { name: 'Wide sweep', line: 'Longer reach', reach: [16, 32, 48], arc: [18, 36, 54] },
  wind: { name: 'Mountain wind', line: 'Run faster, dash sooner', speed: [16, 32, 48], dash: [-270, -540, -810] },
  steel: { name: 'Heart of steel', line: '+25 health', hp: [25, 50, 75], heal: 45 },
  tea: { name: 'Mountain tea', line: 'You and friends nearby heal', heal: [2, 4, 6], every: 5000, radius: 220 },
  echo: { name: 'Echo', line: 'Rally charges faster and heals', gain: [1.26, 1.52, 1.78], heal: [8, 16, 24] },
  star: { name: 'Guiding star', line: 'Revive faster and stronger', revive: [0.7, 0.4, 0.25], hp: [15, 30, 45] },
};
/** first gift at rank 2 plus second gift at rank 1, or a gold thread: a friend within 260 u has the other one. */
export const FUSIONS = {
  shadows: { name: 'Twin shadows', of: ['falcon', 'wide'], line: 'A second falcon hunts far away', every: 1850, damage: 53 },
  tempest: { name: 'Tempest', of: ['thunder', 'quick'], line: 'Thunder returns twice as fast', faster: 0.5 },
  blaze: { name: 'Ring of fire', of: ['embers', 'wind'], line: 'Flames where a dash ends', flames: 8, radius: 46 },
  sun: { name: 'Sun wheel', of: ['circle', 'star'], line: 'A wave of light every 3 s', every: 3000, radius: 192, damage: 42 },
  spring: { name: 'Living water', of: ['steel', 'tea'], line: 'Heals often, shields at half health', every: 2000, shield: 2000 },
  voice: { name: 'Mountain voice', of: ['echo', 'giant'], line: 'Rally sounds twice', after: 1000, radius: 256, damage: 56 },
};
export const THREAD = 260;

/** cost = budget points. warn = ms from the start of the wind-up to contact, never under 600. */
export const FOE_KITS = {
  soldier: { cost: 1, hp: 21, damage: 15, speed: 64, radius: 12, warn: 600, reach: 41, rest: 1500 },
  runner: { cost: 1.5, hp: 16, damage: 18, speed: 101, radius: 10, warn: 650, charge: { range: 132, speed: 348, time: 450 }, rest: 1900 },
  guard: { cost: 3, hp: 55, damage: 20, speed: 51, radius: 15, warn: 700, reach: 46, rest: 1700 },
  sharpshooter: { cost: 3, hp: 21, damage: 12, speed: 64, radius: 12, warn: 1040, lock: 300, range: 480, keep: 300, shot: 340, rest: 3400, parried: 46 },
  sapper: { cost: 3, hp: 21, damage: 17, speed: 64, radius: 12, warn: 1960, range: 300, blast: 79, foeDamage: 34, foeBlast: 93, kick: 240, rest: 4200 },
  outrider: { cost: 3, hp: 16, damage: 18, speed: 129, radius: 11, warn: 650, charge: { range: 223, speed: 421, time: 480 }, circle: 190, rest: 2400 },
  drummer: { cost: 4, hp: 21, damage: 15, speed: 64, radius: 12, warn: 600, reach: 41, rest: 1500, aura: { radius: 177, every: 4600, speed: 1.35, time: 2400 } },
  medic: { cost: 4, hp: 21, damage: 15, speed: 64, radius: 12, warn: 600, reach: 41, rest: 1500, aura: { radius: 177, every: 5000, heal: 22 } },
  shield: { cost: 4, hp: 65, damage: 20, speed: 43, radius: 15, warn: 700, reach: 46, rest: 1800, front: 0.35 },
  leader: { cost: 0, hp: 800, damage: 25, speed: 50, radius: 23, warn: 850, charge: { range: 227, speed: 421, time: 540 }, rest: 1600, gold: true, signature: ['runners', 'line', 'circle'], shell: { damage: 22, radius: 62, min: 1400, max: 1900 } },
  commander: { cost: 0, hp: 3400, damage: 25, speed: 52, radius: 26, warn: 850, charge: { range: 260, speed: 430, time: 600 }, rest: 1500, gold: true, boss: true },
  keeper: { cost: 0, hp: 3400, damage: 24, speed: 50, radius: 25, warn: 800, reach: 60, rest: 1500, gold: true, boss: true },
  marshal: { cost: 0, hp: 3400, damage: 26, speed: 46, radius: 27, warn: 900, reach: 66, rest: 1600, gold: true, boss: true, front: 0.15 },
  bigdrum: { cost: 0, hp: 3400, damage: 24, speed: 44, radius: 28, warn: 800, reach: 64, rest: 1500, gold: true, boss: true },
  shadow: { cost: 0, hp: 1, damage: 0, speed: 50, radius: 25, warn: 800, reach: 60, rest: 1500 },
  dummy: { cost: 0, hp: 1e9, damage: 0, speed: 0, radius: 13, warn: 900, reach: 46, rest: 2400 }, // scarecrow in the camp
};
/** Share of soldiers, runners, guards per leg, the rest are specialists: 2, 4, 6 kinds in this order. */
export const MIX = [
  { soldier: 0.7, runner: 0.15, guard: 0.1 },
  { soldier: 0.55, runner: 0.15, guard: 0.12 },
  { soldier: 0.45, runner: 0.15, guard: 0.15 },
];
export const SPECIALISTS = ['sharpshooter', 'drummer', 'sapper', 'shield', 'medic', 'outrider'];
export const BOSSES = {
  commander: { name: 'The Commander', book: 0, beat: 'rush, shells in a line, reserves on both wings', comic: 'loses his hat and fights on bald' },
  keeper: { name: 'Keeper of the Mist', book: 1, beat: 'horn ring, three shadows of himself', comic: 'a struck shadow sticks out its tongue' },
  marshal: { name: 'Frost Marshal', book: 2, beat: 'ice shield faces the sabre holder, avalanche lanes', comic: 'slips on his own ice' },
  bigdrum: { name: 'The Great Drummer', book: 3, beat: 'shock ring on every fourth beat', comic: 'the drum breaks loose and rolls' },
};

/** Points for one hero, scaled with SCALE of tune.js. */
export const MISSIONS = {
  letters: { goal: 'Bring 3 letters to the tower', guards: [12, 16, 20], alarms: [14, 18], yard: 40, hold: 25000 },
  fires: { goal: 'Light all three fires', guards: [12, 14, 16], ignite: [18, 22, 26], signal: 24, light: [0, 14000, 8000, 6000, 5000], burn: 75000, hold: 20000 },
  caravan: { goal: 'Escort the cart', start: 10, ambush: [28, 34, 40], mud: [8, 8], speed: [26, 36, 44, 50, 50], heaves: 3, halt: 90, near: 260 },
  scouts: { goal: 'Free the three scouts', guards: [18, 22, 26], more: 8, pass: 40, cage: 120 },
  defend: { goal: 'Hold the flag', waves: [26, 32, 38, 44], rest: 10000, flag: 100 },
  summit: { goal: 'Beat both camp leaders', field: 14, camps: [20, 20], phase: 10 },
  dawn: { goal: 'Keep the fire burning', fuel: 100, burn: [0, 0.7, 0.85, 1, 1.15], log: 18, light: 160, perFuel: 2.4, last: 12000, night: 360000, area: 560, watches: [[0, 36], [70000, 44], [140000, 34], [210000, 58], [280000, 36], [340000, 0]] },
};

/** shape: circle uses DUEL.ring, bridge and square use w, h. fall: hay | water | cart */
export const ARENAS = {
  guvno: { name: 'Threshing floor', place: 'Grahovo', shape: 'circle', fall: 'hay', light: 'gold' },
  bridge: { name: 'Old bridge', place: 'Morača', shape: 'box', w: 760, h: 150, fall: 'water', light: 'silver' },
  lake: { name: 'Black lake', place: 'Durmitor', shape: 'circle', fall: 'water', grip: 0.25, light: 'snow' },
  roof: { name: 'Tower roof', place: 'Kolašin', shape: 'box', w: 420, h: 420, fall: 'hay', gusts: true, light: 'morning' },
};
export const TWISTS = {
  sheep: { name: 'Sheep crossing', line: 'Do not bump the sheep', count: 8 },
  ice: { name: 'Thin ice', line: 'Hardly any grip', grip: 0.25 },
  moustache: { name: 'Big moustaches', line: 'Everybody is huge', size: 1.4, reach: 1.3, speed: 0.8 },
  glass: { name: 'Glass sabres', line: 'Everybody has 30 health', hp: 30 },
  storm: { name: 'Storm stone', line: 'Lightning circles', every: 3000, warn: 1000, radius: 60, damage: 15, push: 140 },
  wind: { name: 'Strong wind', line: 'Watch the flag', push: 70, turn: 8000, warn: 1500 },
  cabbage: { name: 'Cabbage rain', line: 'It rains vegetables', every: 650 },
  pistol: { name: 'One pistol', line: 'One shot, first come', every: 8000, push: 300 },
};

/** Glory per deed */
export const GLORY = {
  parry: 3, counter: 2, finisher: 3, foes: 1, revive: 10, boost: 4, hop: 8, together: 6, cheer: 1, delivered: 8, pass: 3, fire: 6, log: 3, freed: 4, home: 4, heave: 2, leader: 8, boss: 15, seal: 12, oath: 15, first: 20, second: 12, third: 6, ko: 4,
};
/** Everyone gets exactly one: highest value / par first, never the same twice. deed = counter in the crew's `deeds`. */
export const AWARDS = {
  moustache: { title: 'Iron Moustache', deed: 'parry', par: 10 }, auntie: { title: "Everyone's Auntie", deed: 'revive', par: 3 },
  cannonball: { title: 'Human Cannonball', deed: 'flown', par: 4 }, badaim: { title: 'Bad Aim, Good Friend', deed: 'wet', par: 1 },
  north: { title: 'Own Idea of North', deed: 'against', par: 3 }, dance: { title: 'Dance Master', deed: 'hop', par: 3 },
  hay: { title: 'Hay Inspector', deed: 'out', par: 2 }, cabbage: { title: 'Cabbage Artillery', deed: 'splat', par: 4 },
  ground: { title: 'Ground Inspector', deed: 'downSeconds', par: 25 }, polite: { title: 'Too Polite', deed: 'fullRally', par: 40 },
  apple: { title: 'Apple Thief', deed: 'greed', par: 2 }, postman: { title: 'Postman of the Year', deed: 'delivered', par: 2 },
  voice: { title: 'Loudest Voice', deed: 'cheer', par: 60 }, walked: { title: 'Walked Into It', deed: 'disc', par: 4 },
  firewood: { title: 'Firewood Union', deed: 'log', par: 5 }, inat: { title: 'Pure Inat', deed: 'comeback', par: 1 },
  drum: { title: 'Drum Critic', deed: 'drummer', par: 4 }, late: { title: 'Fashionably Late', deed: 'late', par: 1 },
  kidnapper: { title: 'Sabre Kidnapper', deed: 'kidnap', par: 1 }, cheese: { title: 'Brought the Cheese', deed: '', par: 1 },
};

/** Decoration only. index = wire value in Crew.look. level = needed level, or how it is earned. */
export const LOOKS = {
  cape: [['Company red', 1], ['Wool cloak', 2], ['Broadcloth', 5], ['Gold thread', 9], ['Snow cape', 14], ['Raven', 20], ['Dawn', 28]],
  hat: [['Own cap', 1], ['Laurel', 3], ['Straw hat', 7], ["Commander's lost hat", 'commander'], ['Cabbage', 'cabbage'], ['Crown of hay', 'hay']],
  face: [['Neat', 1], ['Handlebar', 4], ['Walrus', 8], ['Grandfather', 13], ['Double', 18], ['Legendary', 25]],
  trail: [['Steel', 1], ['Embers', 6], ['Falcon feathers', 11], ['Snow', 16], ['Lightning', 22], ['Gold', 30]],
  toss: [['Cabbage', 1], ['Pumpkin', 10], ['Cheese wheel', 15], ['Old shoe', 21]],
};
export const levelCost = (level) => 100 + 20 * level;
export const BOT_NAMES = ['Mirko', 'Pavle', 'Savo', 'Zorka', 'Ljubica', 'Dunja', 'Luka', 'Vera'];
export const BOT_LEVELS = {
  recruit: { react: [420, 90], tries: 0.35, wins: 0.5, feint: 0.7, aim: 18, think: 250 },
  fighter: { react: [300, 70], tries: 0.6, wins: 0.65, feint: 0.45, aim: 10, think: 180 },
  veteran: { react: [220, 50], tries: 0.8, wins: 0.8, feint: 0.25, aim: 5, think: 120 },
};
