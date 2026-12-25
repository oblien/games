// Everything the festival is made of, as data. Rules read it, screens show it, nobody else keeps a copy.
// Order matters where an index travels over the network: append, never reorder.

/* ---------------------------------------------------------------- people */

/** Colours of the eight travellers by seat index (same as the old game). */
export const SEAT_COLORS = ['#ff9f24', '#28bfb1', '#ff658c', '#7d80ff', '#a9d72d', '#f25a30', '#24b7fa', '#d975ed'];

/** Teams 1 to 4. 0 means no team. Always show colour AND emblem. */
export const TEAMS = [
  null,
  { name: 'Marigold', color: '#ffa51f', icon: 'sun' },
  { name: 'Lagoon', color: '#1c8fe3', icon: 'wave' },
  { name: 'Rose', color: '#ff5c8a', icon: 'flower' },
  { name: 'Fern', color: '#7cc242', icon: 'leaf' },
];

/* ---------------------------------------------------------------- events */

/**
 * solo: fewest bodies on the field, Locals fill up. w: weight with 2 / 3-4 / 5-8 people.
 * type: the director never plays the same type twice in a row.
 */
export const EVENTS = {
  hotduck: { name: 'Hot Duck', goal: "Don't hold the duck!", how: ['A fat golden duck sits on somebody.', 'Touch a friend to pass it on.', 'Bang. You are out. Annoy the others!'], site: 'lily', type: 'brawl', ms: 110000, field: 4, first: true, w: [0.7, 1, 1], music: 'romp' },
  splashwar: { name: 'Splash War', goal: 'Hold the fountains!', how: ['Stand at a fountain to turn it.', 'Your fountains pay every second.', 'Three splashes make a duck.'], site: 'bridge', type: 'team', ms: 100000, field: 6, first: true, w: [0.6, 1, 1.3], golden: true, teams: 2, music: 'romp' },
  cloudking: { name: 'Cloud King', goal: 'Stay on the throne!', how: ['The throne has legs. Follow it.', 'Alone inside the circle: three points.', 'Buckets push. Mind the edge.'], site: 'sunspire', type: 'brawl', ms: 90000, field: 4, first: true, w: [1, 1, 1], golden: true, music: 'romp' },
  sheep: { name: 'Counting Sheep', goal: 'Act like a sheep!', how: ['Shepherds look for the fake sheep.', 'When the whistle blows: hop!', 'Clover is worth the risk.'], site: 'paddock', type: 'trick', ms: 125000, field: 2, first: false, w: [1.2, 1.2, 1], music: 'sneaky' },
  rally: { name: 'Soggy Rally', goal: 'First one home!', how: ['Everybody drives. Everybody shoots.', 'Five splashes and a car spins.', 'Steer through the pods.'], site: 'coast', type: 'race', ms: 100000, field: 4, first: true, w: [1, 1.2, 1.2], music: 'gallop' },
  eggsnatch: { name: 'Egg Snatch', goal: 'Keep the egg!', how: ['Pick a dragon.', 'Hold the golden egg.', 'Two breaths and it drops.'], site: 'dragons', type: 'brawl', ms: 90000, field: 4, first: false, w: [1, 1, 1], golden: true, music: 'gallop' },
  heist: { name: 'Balloon Heist', goal: 'Pop, grab, bank it!', how: ['Shoot a balloon, take the crate.', 'Gold is heavy. Carry it together.', 'No cart is safe.'], site: 'meadow', type: 'team', ms: 100000, field: 6, first: true, w: [0.8, 1, 1.2], golden: true, teams: 4, music: 'romp' },
  feather: { name: 'Feather Dash', goal: 'Three laps through the rings!', how: ['Every ring refills your dash.', 'Fly behind somebody to catch up.', 'Ring the bell.'], site: 'rings', type: 'race', ms: 90000, field: 4, first: false, w: [1, 1, 0.8], music: 'gallop' },
  build: { name: 'Mystery Build', goal: 'Build it! The others guess it!', how: ['One secret word, one plot.', 'Then the Mayor visits everybody.', 'Guess fast.'], site: 'paddock', type: 'trick', ms: 95000, field: 2, first: false, w: [0.4, 1, 1.2], music: 'sneaky' },
  bath: { name: 'The Big Bath', goal: 'Scrub the turtle!', how: ['The island is a turtle.', 'He has not washed in 100 years.', 'Last scrub wins a bonus.'], site: 'cove', type: 'finale', ms: 150000, field: 4, first: false, w: [0, 0, 0], music: 'mossback' },
  crown: { name: 'Crown Chase', goal: 'Get the crown!', how: ['Wear it: glow. Get ducked: gone.'], site: 'green', type: 'inter', ms: 35000, field: 4, first: false, w: [0, 0, 0], music: 'meadow' },
  mayor: { name: 'Mayor Says', goal: 'Do what the Mayor says!', how: ['First one gets a bonus.'], site: 'green', type: 'inter', ms: 35000, field: 1, first: false, w: [0, 0, 0], music: 'meadow' },
};
export const EVENT_IDS = Object.keys(EVENTS);
/** What the director may draw and the bell offers. */
export const DECK = EVENT_IDS.filter((id) => !['inter', 'finale'].includes(EVENTS[id].type));

/* ---------------------------------------------------------------- the rulebook */

export const RULES = {
  shotEvery: 0.34, reach: 27, bodyRadius: 0.94, muzzle: 1.34,
  drops: 3, dropDries: 4, duckTime: 3.5, fluffTime: 1.5,
  tank: 14, refillAfter: 0.6, refillRate: 8,
  grabReach: 1.9, holdTime: 2, tossForward: 12, tossUp: 6.5,
  podReach: 1.5, podBack: 9,
  duckPace: 5.5 / 7.6, duckJump: 7.2,
};
/** Index = status.gun. Priority 1 are the first two. */
export const SPLASHERS = [
  { id: 'squirter', name: 'Pocket Squirter', every: 0.34, reach: 27, drops: 1, push: 3, tank: 14 },
  { id: 'bucket', name: 'Bucket', every: 1.1, reach: 6.5, cone: 60, drops: 2, push: 9, tank: 4 },
  { id: 'sling', name: 'Balloon Sling', every: 0.9, reach: 22, arc: 17, burst: 2.6, drops: 1, push: 6, tank: 6 },
  { id: 'reed', name: 'Reed Blower', every: 1.05, reach: 42, drops: 2, push: 4, tank: 5, pace: 0.7 },
];
/** What the splash button does on a dragon. */
export const BREATH = { every: 0.5, reach: 42, radius: 3.4, drops: 1, push: 5, tank: 14 };
/** Index = status.prank. odds: chance by rank in the event (top third, middle, bottom third). */
export const PRANKS = [
  null,
  { id: 'bubble', name: 'Bubble', icon: 'bubble', odds: [25, 20, 10] },
  { id: 'umbrella', name: 'Umbrella', icon: 'umbrella', odds: [25, 15, 5] },
  { id: 'honey', name: 'Honey', icon: 'honey', odds: [25, 20, 10] },
  { id: 'horn', name: 'Wind Horn', icon: 'horn', odds: [15, 15, 15] },
  { id: 'shroom', name: 'Giant Shroom', icon: 'shroom', odds: [0, 10, 20] },
  { id: 'bees', name: 'Bee Jar', icon: 'bees', odds: [10, 15, 20], later: true },
  { id: 'swap', name: 'Swap Whistle', icon: 'swap', odds: [0, 5, 15], later: true },
  { id: 'duckbomb', name: 'Duck Bomb', icon: 'duckbomb', odds: [0, 0, 5], later: true },
];
export const TWISTS = {
  moon: { name: 'Moon Jump', text: 'Everything floats', gravity: 9.5, not: ['rally', 'feather', 'build'] },
  tiny: { name: 'Tiny Town', text: 'Small feet, small targets', scale: 1, pace: 0.85, radius: 0.6, not: ['rally', 'build'] },
  heads: { name: 'Big Heads', text: 'Hard to miss', scale: 3, radius: 1.5, not: ['build'] },
  quack: { name: 'Quack Day', text: 'Everything quacks', not: [] },
  rain: { name: 'Rain Dance', text: 'Drops never dry', not: ['feather', 'eggsnatch'], later: true },
  turbo: { name: 'Turbo', text: 'Everybody runs faster', pace: 1.3, not: ['build', 'rally', 'feather', 'eggsnatch'], later: true },
  windy: { name: 'Windy', text: 'Hold on to your hat', not: ['sheep', 'build'], later: true },
  fog: { name: 'Fog Bank', text: 'Who is that?', not: ['rally', 'feather', 'eggsnatch'], later: true },
};
/** Index = status.scale */
export const SCALES = [1, 0.55, 2, 1];
export const PERKS = {
  tank: { name: 'Big Tank', text: '+6 shots' },
  feet: { name: 'Quick Feet', text: '+8 % speed' },
  coat: { name: 'Raincoat', text: 'Four drops to be ducked' },
  dryer: { name: 'Fast Dryer', text: 'Drops dry faster' },
  shoes: { name: 'Spring Shoes', text: 'Jump higher' },
  fingers: { name: 'Sticky Fingers', text: 'Longer arms' },
  boots: { name: 'Heavy Boots', text: '35 % less push' },
};

/* ---------------------------------------------------------------- the Locals */

/** look: see readLook. mind: how they play, the readable mistake is part of the character. */
export const LOCALS = [
  { name: 'Bram', full: 'Bram Barley', look: '9000000', color: '#e8b04a', mind: { near: true, dry: 1.2 }, says: ['Mine!', 'Har har!', 'Out of water!'] },
  { name: 'Nettle', full: 'Nettle', look: 'a100000', color: '#5fae54', mind: { keep: 20, hum: 0.9 }, says: ['Hmmm hm hmm.', 'Got you.', 'So rude.'] },
  { name: 'Otto', full: 'Otto', look: 'b000000', color: '#7f9fd0', mind: { water: true }, says: ['Water!', 'Splish!', 'One more puddle.'] },
  { name: 'Pip', full: 'Pip', look: 'c000000', color: '#ffb3c7', mind: { shiny: true }, says: ['Shiny!', 'Mine now.', 'My backpack!'] },
  { name: 'Fern', full: 'Grandma Fern', look: 'd000000', color: '#c79be8', mind: { slow: 0.85, doze: 2.5 }, says: ['Oh dear.', 'In my day...', 'Zzz.'] },
  { name: 'Duke', full: 'Duke Crumb', look: 'e000000', color: '#d9563f', mind: { leader: true, bow: 1.5 }, says: ['En garde!', 'Not the hat!', 'I meant to do that.'] },
  { name: 'Juno', full: 'Juno', look: '0000000', color: '#f4f1de', mind: { copy: 0.5 }, says: ['Wait for me!', 'Like this?', 'Me too!'] },
];
/** reaction ms, aim error in degrees, share of time firing, ms before a prank, share of shots at people */
export const MOODS = {
  sleepy: { name: 'Sleepy', react: 700, aim: 10, fire: 0.35, prank: 4000, people: 0.35 },
  cheerful: { name: 'Cheerful', react: 420, aim: 6, fire: 0.55, prank: 2500, people: 0.5 },
  feisty: { name: 'Feisty', react: 260, aim: 3.5, fire: 0.72, prank: 1200, people: 0.6 },
};

/* ---------------------------------------------------------------- glow, awards, progress */

export const GLOW = {
  place: { 1: [30], 2: [30, 14], 3: [30, 20, 12], 4: [30, 22, 15, 10], 5: [30, 24, 19, 15, 12, 9, 7, 5] },
  team: [26, 12], best: 4,
  pairs: [28, 20, 13, 8],
  bathDone: 15, lastScrub: 20, crownPer2s: 1, crownHorn: 10, mayor: 3, mayorFirst: 2, medal: 15, finish: 60, newcomer: 0.6,
};
/** stat: a counter in seat.stats. low: the smallest value wins. The first word of the ceremony. */
export const AWARDS = [
  { id: 'sponge', title: 'The Human Sponge', stat: 'ducked', text: 'ducked {n} times' },
  { id: 'rain', title: 'Rainmaker', stat: 'hits', text: '{n} splashes landed' },
  { id: 'friendly', title: 'Friendly Fire Department', stat: 'friendly', text: 'soaked their own side {n} times' },
  { id: 'tosser', title: 'Duck Tosser', stat: 'tosses', text: 'threw {n} ducks' },
  { id: 'airmail', title: 'Air Mail', stat: 'air', text: 'flew {n} m against their will' },
  { id: 'crown', title: 'Crown Addict', stat: 'crown', text: '{n} s under the crown' },
  { id: 'pet', title: "Mayor's Pet", stat: 'obeyed', text: 'obeyed {n} times' },
  { id: 'rebel', title: 'Rebel', stat: 'obeyed', low: true, text: 'obeyed {n} times' },
  { id: 'driver', title: 'Sunday Driver', stat: 'rally', text: '{n} s for one lap' },
  { id: 'baad', title: 'Baa-d Actor', stat: 'sheep', low: true, text: 'a sheep for {n} s' },
  { id: 'swim', title: 'Professional Swimmer', stat: 'swim', text: '{n} s in the water' },
  { id: 'butter', title: 'Butterfingers', stat: 'dropped', text: 'dropped {n} things' },
  { id: 'dry', title: 'Suspiciously Dry', stat: 'ducked', low: true, text: 'ducked {n} times' },
  { id: 'theatre', title: 'Theatre Kid', stat: 'emotes', text: '{n} emotes' },
  { id: 'lost', title: 'Lost Tourist', stat: 'far', text: '{n} m away from everything' },
  { id: 'lapdog', title: 'Lap Dog', stat: 'close', text: 'never left somebody alone' },
];
export const STATS = ['ducked', 'ducks', 'hits', 'friendly', 'tosses', 'air', 'crown', 'obeyed', 'rally', 'sheep', 'swim', 'dropped', 'emotes', 'far', 'close'];

export const levelCost = (n) => 120 + 12 * (n - 1);
/** @returns {{level:number, into:number, need:number}} */
export function levelOf(xp) {
  let level = 1, left = Math.max(0, xp | 0);
  while (level < 30 && left >= levelCost(level)) left -= levelCost(level++);
  return { level, into: left, need: levelCost(level) };
}

/* ---------------------------------------------------------------- cosmetics */

/**
 * A look is seven characters, one base-36 index per slot, for example '3100420'. It travels in fest.people and in the save.
 * level: unlocked at this level. sticker: unlocked by this sticker. local: only worn by Locals.
 */
export const SLOTS = ['hat', 'wings', 'splasher', 'duck', 'pet', 'dance', 'trail'];
export const COSMETICS = {
  hat: [
    { id: 'sprout', name: 'Sun Hat', level: 1 }, { id: 'frog', name: 'Frog Hood', level: 3 }, { id: 'mushroom', name: 'Mushroom Cap', level: 7 },
    { id: 'chef', name: 'Chef', level: 12 }, { id: 'cone', name: 'Traffic Cone', level: 17 }, { id: 'beehive', name: 'Beehive', level: 22 },
    { id: 'lighthouse', name: 'Lighthouse', level: 27 }, { id: 'champion', name: "Champion's Lantern", sticker: 'winner' }, { id: 'sheepwig', name: 'Sheep Wig', sticker: 'sheep5' },
    { id: 'straw', name: 'Straw Hat', local: true }, { id: 'hood', name: 'Green Hood', local: true }, { id: 'otter', name: 'Otter Cap', local: true },
    { id: 'backpack', name: 'Giant Backpack', local: true }, { id: 'shawl', name: 'Shawl', local: true }, { id: 'cape', name: 'Cape', local: true },
    { id: 'chest', name: 'Treasure Chest', sticker: 'chests' },
  ],
  wings: [
    { id: 'patch', name: 'Patchwork', level: 1 }, { id: 'monarch', name: 'Monarch', level: 6 }, { id: 'owl', name: 'Barn Owl', level: 14 },
    { id: 'glass', name: 'Stained Glass', level: 20 }, { id: 'aurora', name: 'Aurora', level: 29 }, { id: 'dragon', name: 'Dragon', sticker: 'shrines' },
  ],
  splasher: [
    { id: 'classic', name: 'Classic', level: 1 }, { id: 'can', name: 'Watering Can', level: 8 }, { id: 'fish', name: 'Angry Fish', level: 16 },
    { id: 'trumpet', name: 'Trumpet', level: 24 }, { id: 'koi', name: 'Moon Koi', sticker: 'fish25' },
  ],
  duck: [
    { id: 'yellow', name: 'Duckling', level: 1 }, { id: 'rubber', name: 'Rubber Duck', level: 2 }, { id: 'pirate', name: 'Pirate Duck', level: 9 },
    { id: 'disco', name: 'Disco Duck', level: 15 }, { id: 'swan', name: 'Swan', level: 23 }, { id: 'goose', name: 'Golden Goose', level: 30 },
    { id: 'soggy', name: 'Soggy Duck', sticker: 'ducked50' },
  ],
  pet: [
    { id: 'none', name: 'Nobody', level: 1 }, { id: 'dot', name: 'Dot the Duckling', level: 4 }, { id: 'biscuit', name: 'Biscuit the Fox Kit', level: 10 },
    { id: 'baarbara', name: 'Baarbara the Lamb', level: 18 }, { id: 'ember', name: 'Ember the Dragonling', level: 25 }, { id: 'triplets', name: 'The Triplets', sticker: 'ducklings' },
  ],
  dance: [
    { id: 'wiggle', name: 'Butt Wiggle', level: 1 }, { id: 'chicken', name: 'Chicken Strut', level: 5 }, { id: 'worm', name: 'The Worm', level: 13 },
    { id: 'robot', name: 'Robot', level: 21 }, { id: 'bow', name: 'Slow Bow', level: 28 },
  ],
  trail: [
    { id: 'none', name: 'None', level: 1 }, { id: 'petals', name: 'Petals', level: 11 }, { id: 'bubbles', name: 'Bubbles', level: 19 },
    { id: 'rainbow', name: 'Rainbow', level: 26 }, { id: 'sunbeams', name: 'Sunbeams', sticker: 'sunshrines' },
  ],
};
/** Text of any origin to a complete, valid look: { hat: 'frog', ... } with indices in .at */
export function readLook(text) {
  const out = { at: [] };
  SLOTS.forEach((slot, i) => {
    const n = parseInt(String(text ?? '')[i] ?? '0', 36), list = COSMETICS[slot], k = Number.isInteger(n) && list[n] ? n : 0;
    out[slot] = list[k].id;
    out.at.push(k);
  });
  return out;
}
export const writeLook = (at) => SLOTS.map((slot, i) => (COSMETICS[slot][at?.[i]] ? at[i] : 0).toString(36)).join('');

export const STICKERS = {
  winner: { name: 'Win a festival', stat: 'wins', goal: 1 },
  ducked50: { name: 'Be ducked 50 times', stat: 'ducked', goal: 50 },
  sheep5: { name: 'Survive five rounds of Counting Sheep', stat: 'sheep', goal: 5 },
  sunshrines: { name: 'Light all three sun shrines', world: (w) => w.lights?.length === 3 },
  shrines: { name: 'Awaken all six dragon shrines', world: (w) => w.sigils?.length === 6 },
  ducklings: { name: 'Bring three ducklings home', world: (w) => w.ducks?.every((d) => d === 1) },
  chests: { name: 'Open all three sky chests', world: (w) => w.chests?.length === 3 },
  fish25: { name: 'Catch 25 fish', stat: 'fish', goal: 25 },
};
/** game.storage key 'profile'. Below 2 KB. */
export const newProfile = () => ({ schema: 1, xp: 0, stickers: [], look: '0000000', stats: { festivals: 0, wins: 0, ducked: 0, ducks: 0, tosses: 0, crown: 0, sheep: 0, fish: 0 }, seen: {} });

/* ---------------------------------------------------------------- talking */

/** Index = motion.emote (0 = none). hold: keeps going until you move. */
export const EMOTES = [null, { id: 'wave', name: 'Wave' }, { id: 'laugh', name: 'Laugh' }, { id: 'dance', name: 'Dance', hold: true }, { id: 'cry', name: 'Cry' }, { id: 'point', name: 'Point' }, { id: 'bow', name: 'Bow' }, { id: 'wiggle', name: 'Butt Wiggle', hold: true }, { id: 'quack', name: 'Quack' }];
export const BUBBLES = ['Mine!', 'Help!', 'Sorry!', 'Nope!'];

/** fx 'mayor' carries [index, seatIndex?]. {a} is that player. */
export const MAYOR = [
  'Ducks are citizens too.', '{a} has discovered the creek. Again.', 'That sheep is wearing shoes.', 'The throne would like some privacy.',
  'I am told this is a race.', '{a} is choosing. We are all in danger.', 'Nobody panic. The island is a turtle.', 'Bless you.',
  'Still dirty. We tried.', 'Same time tomorrow?', '{a} wears the crown. Get them!', '{a} just dropped in!',
  'Welcome to Mosslight! Please get wet.', 'What a throw, {a}!', 'I saw nothing.', 'That was somebody\'s hat.',
];

/** Commands of Mayor Says. The check of each id lives in sim/acts/mayor.js. {a} is a named player. */
export const MAYOR_SAYS = [
  { id: 'creek', text: 'Jump in the creek!' }, { id: 'still', text: 'Nobody move!' }, { id: 'hug', text: 'Group hug!', people: 2 },
  { id: 'alone', text: 'Run away from everyone!', people: 2 }, { id: 'soak', text: 'Soak somebody!', people: 2 }, { id: 'duck', text: 'Get ducked!', people: 2 },
  { id: 'spin', text: 'Spin three times!' }, { id: 'wave', text: 'Wave at the lighthouse!' }, { id: 'high', text: 'Highest three win!', people: 4 },
  { id: 'tree', text: 'Hug a tree!' }, { id: 'bridge', text: 'Onto the bridge!' }, { id: 'stay', text: 'Stay with {a}!', people: 3 },
  { id: 'dance', text: 'Dance!' }, { id: 'carry', text: 'Hold a duck!', people: 3 },
];

/** Mystery Build. Three levels of difficulty. */
export const WORDS = [
  ['house', 'tree', 'boat', 'snail', 'chicken', 'flower', 'cake', 'car', 'castle', 'fish', 'sun', 'heart', 'bed', 'bridge', 'mushroom', 'robot', 'key', 'crown', 'snake', 'hat'],
  ['toilet', 'volcano', 'guitar', 'giraffe', 'elephant', 'rocket', 'pizza', 'umbrella', 'dragon', 'whale', 'teapot', 'cactus', 'penguin', 'sofa', 'lighthouse', 'banana', 'spider', 'trumpet', 'igloo', 'shark'],
  ['traffic jam', 'very tired giraffe', 'broken toilet', 'angry cake', 'sheep in a car', 'king on holiday', 'haunted house', 'fish on land', 'two snails racing', 'dragon with a cold', 'upside-down tree', 'cow on the moon', 'birthday party', 'sleeping robot', 'melting snowman', 'lost umbrella', 'duck with a hat', 'tiny castle', 'stairs to nowhere', 'giant sandwich'],
];
/** Blocks of Mystery Build, index = material. The first four are the island's own. */
export const PAINTS = ['Cedar', 'Moss', 'Lantern', 'Sapling', 'Snow', 'Coal', 'Rose', 'Sky'];
