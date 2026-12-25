// All numbers and names of the rules in one place. No logic. Distances in map units (u), times in seconds.
// Sources: the original client (towers, units, four heroes, weather, bosses) and docs/DESIGN.md section 3. Tables that balance the modes: balance.js
export { COOP, FEUD_HEALTH, FEUD_LENGTHS, FEUD_PAY, FEUD_WAVES, SIDES } from './balance.js';

/** Seconds. The simulation always runs 60 steps per second. */
export const RULES = {
  hearts: 20,
  buildTime: 20, // Feud: seconds before wave 1. Campaign: until somebody calls the first wave, at most campaignBuildTime
  campaignBuildTime: 45,
  waveGap: 28,
  bellAfterLastWave: 58, // wave 10 marches at 4:32, the last bell rings at 5:30
  ramTime: 45, // Golden Ram: sudden death after a tie
  lastLight: 30, // the last seconds of a Feud: faster heroes, short naps
  maxStraw: 45, // living straw units per side, the rest waits in the yard
  yard: 90, // the Barn sells nothing more while so many units wait for that side
  refundEarly: 1, // share of the price back before wave 1
  refund: 0.7,
  tribute: 0.15, // share of the price of bought straw that is added to every later wave pay
  boughtBounty: 0.25, // kill gold for bought straw
  underdogGap: 6, // points behind that make an underdog
  underdogGold: 1.25,
  bell: { at: [12, 8, 4], push: 220, stun: 1.5 }, // gate bell. Never cut this: it stops the collapse. One ring per lost heart at most
  shove: { wait: 8, radius: 90, push: 70, stun: 0.5, units: 6, hero: 150, friend: 40, swim: 2 },
  sheep: { points: 2, pay: 5, lift: 0.6, steal: 1.5, speed: 0.6, throw: 220, catch: 60, hop: 60, home: 10, pen: 46 }, // pen: this close to the own pen = home
  hero: { reach: 96, wakeRadius: 44, wake: 1.2, down: 8, thrown: 6, swim: 2, heal: 0.064, nap: 3, thief: 15 }, // nap: sleep in the last light. thief: gold for everybody of the village that stops a raider
  cheer: { wait: 10, time: 6, speed: 0.3, together: 1.5, oro: 0.8, oroTime: 6 },
  hat: { time: 10, wait: 20, coin: 25 },
  purse: { every: 12, gold: 25, time: 8 },
  bond: { cost: 60, reach: 200, level: 2 },
  spite: { first: 20, heart: 0.06, down: 0.3, sheep: 0.15, behind: 1.5 }, // first: seconds after wave 1 for the very first card
  prankGap: 20, // the same card never hits a side twice within so many seconds
  mends: 5, // Jela mends the gate of a Feud this often per battle
  pot: { time: 8, reach: 60, mouths: 6, stop: 2.5, big: 10, health: 0.6, power: 1.4 }, // Stana's Big Pot
  slowed: 0.6, // speed of a raider within reach of a Belfry
  peddler: { act: 7, purses: 3, gold: 40, time: 14, speed: 62 }, // crosses the Commons in wave 7
  tax: { take: 15, speed: 90, shove: 130 },
  wedding: { join: 60, dance: 2, gold: 40, clap: 130 },
  decoy: { units: 4, back: 150 }, // Runners inside, and how far from the gate they jump out at the latest
  thief: { from: 2, speed: 1.15 }, // Campaign: the Rider who wants a sheep. from: first wave
  market: { aidMax: 6 },
  toy: { hold: 2, wait: 45, radius: 34 },
  heroScale: 0.85,
  rank: { cost: [120, 150, 180, 210, 240], power: 0.1 },
  trade: { discount: 0.2, power: 0.12 }, // own trade: 20% cheaper, 12% stronger
};

/** Every enemy is a straw man. Keys are the ids of the original, name is what players read. gold/hearts: Feud. reward/cost: Campaign. */
export const UNITS = {
  line: { name: 'Pike', many: 'Pikes', hp: 65, speed: 65, hit: 9, gold: 4, hearts: 1, reward: 9, cost: 1, info: 'Comes in crowds.' },
  scout: { name: 'Runner', many: 'Runners', hp: 43, speed: 108, hit: 6, gold: 3, hearts: 1, reward: 7, cost: 1, info: 'Fast and light. A Belfry slows it.' },
  guard: { name: 'Bruiser', many: 'Bruisers', hp: 170, speed: 49, hit: 18, gold: 7, hearts: 2, reward: 14, cost: 2, info: 'Towers hurt it 36% less. Falconries do not care.' },
  horse: { name: 'Rider', many: 'Riders', hp: 123, speed: 121, hit: 21, gold: 6, hearts: 2, reward: 13, cost: 2, info: 'A hobby horse in a hurry. Block it with fighters.' },
  standard: { name: 'Banner', many: 'Banners', hp: 152, speed: 55, hit: 12, gold: 7, hearts: 2, reward: 15, cost: 2, info: 'Everybody near it walks 21% faster.' },
  chief: { name: 'Giant', many: 'Giants', hp: 1990, feudHp: 895, speed: 46, hit: 64, gold: 60, hearts: 6, reward: 110, cost: 20, info: 'Fighters hold it only for two seconds.' },
  decoy: { name: 'Decoy', many: 'Decoys', hp: 1, feudHp: 1, speed: 46, hit: 0, gold: 0, hearts: 0, reward: 0, cost: 0, info: 'Looks like a Giant. Is a hay bale.' },
};
export const KINDS = Object.keys(UNITS);

export const TRADES = ['Captain', 'Keeper', 'Mason', 'Marksman'];
/** The eight buildings. Index = variant. cost, damage, period and range per level. forks = the two final branches at level III. */
export const BUILDINGS = [
  { key: 'tower', name: 'Tower', role: 'Rapid fire', shape: 'tower', trade: 3, cost: [70, 95, 150], range: [190, 214, 238], damage: [23, 40, 63], period: [0.75, 0.68, 0.59], text: 'Shoots the nearest threat.', gift: 'Also shoots: 40% Tower damage every 1.2 s', forks: [{ name: 'Sentry', text: 'Twice as fast' }, { name: 'Lookout', text: 'Double damage, longer range' }] },
  { key: 'company', name: 'Company', role: 'Blocks', shape: 'company', trade: 0, cost: [80, 105, 140], range: [185, 210, 244], damage: [13, 20, 28], period: [0.98, 0.88, 0.8], text: 'Fighters hold the road.', gift: 'One more fighter in front of it', forks: [{ name: 'Brotherhood', text: 'Double health' }, { name: 'Pathfinders', text: '40% faster' }] },
  { key: 'keep', name: 'Keep', role: 'Area', shape: 'keep', trade: 2, cost: [115, 145, 195], range: [179, 206, 226], damage: [47, 79, 115], period: [2.32, 2.08, 1.87], text: 'One shot hits a whole group.', gift: 'Hits splash 35% over 45 u', forks: [{ name: 'Quake', text: 'Stuns the group' }, { name: 'Avalanche', text: 'Bigger, heavier impact' }] },
  { key: 'belfry', name: 'Belfry', role: 'Slows', shape: 'bell', trade: 1, cost: [95, 110, 165], range: [147, 172, 191], damage: [7, 12, 19], period: [1.72, 1.59, 1.43], text: 'Slows, lights the dark, rings when thieves come.', gift: 'Hits slow 22%, sees in fog and night', forks: [{ name: 'Echo', text: 'Slows much farther' }, { name: 'Chime', text: 'Triple damage' }] },
  { key: 'falconry', name: 'Falconry', role: 'Hunter', shape: 'tower', trade: 3, cost: [135, 125, 180], range: [236, 250, 264], damage: [74, 127, 176], period: [1.54, 1.54, 1.54], text: 'A falcon takes the strongest.', gift: '+20% range', forks: [{ name: 'Pair', text: 'Two falcons, two targets' }, { name: 'Eagle', text: 'Double damage, longer reach' }] },
  { key: 'well', name: 'Well', role: 'Heals', shape: 'bell', trade: 1, cost: [85, 90, 130], range: [164, 178, 192], damage: [22, 32, 42], period: [2.4, 2.1, 1.8], text: 'Heals heroes and fighters.', gift: 'Heals 10 within 120 u every 2.4 s', forks: [{ name: 'Spring', text: 'The fallen wake sooner' }, { name: 'Herbalist', text: 'Double healing' }] },
  { key: 'forge', name: 'Forge', role: 'Support', shape: 'keep', trade: 2, cost: [115, 125, 165], range: [173, 187, 201], damage: [0, 0, 0], period: [2, 2, 2], text: 'Nearby buildings work faster.', gift: 'Hits burn 30% extra over 3 s', forks: [{ name: 'Bellows', text: 'Even faster' }, { name: 'Embers', text: '+32% damage nearby' }] },
  { key: 'market', name: 'Market', role: 'Gold', shape: 'bell', trade: 0, cost: [95, 115, 145], range: [147, 147, 147], damage: [20, 26, 32], period: [10, 9.1, 8.2], text: 'Gold for everybody on your side. One per side.', gift: '+2 gold for both owners per kill nearby', forks: [{ name: 'Caravan', text: 'Gold much more often' }, { name: 'Gathering', text: 'Sends volunteers to the road' }] },
];
/** Belfry slow per level, Forge speed per level */
export const SLOW = [0.34, 0.46, 0.55];
export const HASTE = [0.11, 0.22, 0.33];

/** Eight heroes, one of each per side. hp at stage 1 (Feud), see heroHealth() in battle.js for the Campaign. perk: see PERKS */
export const HEROES = [
  { id: 'vuk', name: 'Vuk', trade: 0, hp: 335, speed: 235, damage: 45, rest: 0.67, wait: 23, skill: 'Rally', text: 'Friends heal 38% and act 35% faster for 7 s', blurb: 'Red cap, proud moustache, first through every gate.', perk: 'kinship', color: '#bd3b24', aim: 0 },
  { id: 'jela', name: 'Jela', trade: 1, hp: 290, speed: 235, damage: 45, rest: 0.67, wait: 34, skill: 'Renewal', text: 'Wakes the fallen, heals 68%, mends the gate', blurb: 'Teal scarf and a water jug. Nobody stays down near her.', perk: 'warden', color: '#117571', aim: 0 },
  { id: 'novak', name: 'Novak', trade: 2, hp: 370, speed: 235, damage: 45, rest: 0.67, wait: 25, skill: 'Stillness', text: 'Everything on your road freezes for 3 s', blurb: 'Tall hat, cold stare. The march stops when he says so.', perk: 'mason', color: '#354e79', aim: 0 },
  { id: 'milica', name: 'Milica', trade: 3, hp: 285, speed: 235, damage: 45, rest: 0.67, wait: 27, skill: 'Hawk Call', text: 'Hawks hit the 7 strongest for 140', blurb: 'Her hawk sees your sheep before you do.', perk: 'eye', color: '#99621c', aim: 0 },
  { id: 'stana', name: 'Stana', trade: 0, hp: 320, speed: 215, damage: 60, rest: 0.9, wait: 28, skill: 'Big Pot', text: 'A steaming pot: friends grow big, enemies stop to eat', blurb: "Everybody's grandmother. The ladle is as long as she is.", perk: 'pantry', color: '#8e3b6b', aim: 1 },
  { id: 'mirko', name: 'Mirko', trade: 1, hp: 280, speed: 225, damage: 38, rest: 0.67, wait: 30, skill: 'The Long Song', text: 'Everybody near him stops to listen, buildings work 30% faster', blurb: 'Knows a song with ninety verses. Will sing it.', perk: 'herald', color: '#5b6b3a', aim: 0 },
  { id: 'bogdan', name: 'Bogdan', trade: 2, hp: 400, speed: 205, damage: 62, rest: 0.95, wait: 18, skill: 'Heave', text: 'Throws the nearest hero, friend or rival, very far', blurb: 'The smith. Arms like barrels, aim like a barrel.', perk: 'builder', color: '#7a5230', aim: 1 },
  { id: 'luka', name: 'Luka', trade: 3, hp: 250, speed: 260, damage: 34, rest: 0.5, wait: 30, skill: 'Stampede', text: 'Six rams run from your gate to the bridge', blurb: 'Shepherd boy. The hat is two sizes too big.', perk: 'shepherd', color: '#2f7fb0', aim: 0 },
];
/** Fixed passive of a hero */
export const PERKS = {
  kinship: { name: 'Kinship', text: 'Your fighters have 20% more health' },
  warden: { name: 'Warden', text: 'The gate starts with 2 more hearts' },
  mason: { name: 'Mason', text: 'Your buildings hit 6% harder' },
  eye: { name: 'Sharp eye', text: 'Your Towers and Falconries reach 8% farther' },
  pantry: { name: 'Pantry', text: 'Starts with 50 more gold' },
  herald: { name: 'Herald', text: 'Ability and Shove recharge 20% faster' },
  builder: { name: 'Builder', text: 'The first upgrade of every building costs 20 less' },
  shepherd: { name: 'Shepherd', text: 'Carries sheep at full speed' },
};

/** What the Barn sells. units: [kind, count]. from: first wave. */
export const BARN = [
  { key: 'pikes', name: 'Pikes', cost: 30, from: 1, units: [['line', 6]] },
  { key: 'runners', name: 'Runners', cost: 35, from: 1, units: [['scout', 8]] },
  { key: 'bruisers', name: 'Bruisers', cost: 50, from: 2, units: [['guard', 4]] },
  { key: 'riders', name: 'Riders', cost: 60, from: 3, units: [['horse', 5]] },
  { key: 'banner', name: 'Banner', cost: 40, from: 4, units: [['standard', 1], ['line', 4]] },
  { key: 'decoy', name: 'Decoy', cost: 45, from: 4, units: [['decoy', 1]] },
  { key: 'giant', name: 'Giant', cost: 220, from: 6, units: [['chief', 1]] },
];

/** Prank cards. odds: [behind, even, ahead] in percent. time: seconds */
export const PRANKS = [
  { key: 'goats', name: 'Goats on the Roof', text: '3 goats stop their best buildings', coop: 'Goats butt the front 8 back', time: 10, taps: 3, odds: [20, 18, 12] },
  { key: 'wedding', name: 'The Wedding', text: 'Nobody may shoot near the party', coop: 'The column stops to clap', time: 0, speed: 110, radius: 110, odds: [18, 10, 5] },
  { key: 'cart', name: 'Runaway Hay Cart', text: 'Everybody on their road goes flying', coop: 'Flattens the whole column', time: 0, speed: 380, radius: 42, down: 2, damage: 140, odds: [14, 12, 8] },
  { key: 'tax', name: 'Tax Collector', text: 'Takes 5 gold a second from their richest', coop: 'Checks the papers of the strongest', time: 15, gold: 5, hp: 260, odds: [16, 12, 6] },
  { key: 'bees', name: 'Bee Hive', text: 'Their hero runs in circles', coop: 'The front 8 run back', time: 4, odds: [10, 14, 16] },
  { key: 'fog', name: 'Mountain Fog', text: 'Their buildings see 25% less', coop: 'The column is lost for a moment', time: 10, odds: [10, 12, 14] },
  { key: 'magpies', name: 'Magpies', text: 'Every second coin they earn flies to you', coop: 'Double kill gold', time: 12, odds: [8, 12, 16] },
  { key: 'costume', name: 'Sheep Costume', text: 'They see your hero as a sheep', coop: 'Enemies ignore you, next Shove three times as far', time: 15, coopTime: 10, odds: [4, 10, 23] },
];
/** Everybody's first card is one that is easy to understand: the first person of a side gets the first entry, the next person the second ... */
export const FIRST_CARDS = [0, 2, 4, 1];

/** Toy on the stepping stones of a Feud map. A hero stands there for RULES.toy.hold seconds. */
export const TOYS = {
  bell: { name: 'Bell rope', text: 'Pushes straw near your gate back' },
  merchant: { name: 'Merchant', text: 'A prank card right now' },
  sluice: { name: 'Sluice', text: 'Washes straw off the bridge' },
  boulder: { name: 'Boulder', text: 'Rolls down your road' },
  horn: { name: 'Horn', text: 'Snow stops all straw on your road' },
  beacon: { name: 'Beacon', text: 'Lights your half, thieves glow' },
};

export const WEATHER = {
  sun: { name: 'Clear', text: 'Full range' },
  wind: { name: 'High wind', text: 'Riders are 18% slower' },
  rain: { name: 'Rain', text: 'Mud slows everybody by 9%' },
  night: { name: 'Night', text: '20% less range without a Belfry nearby' },
  frost: { name: 'Frost', text: 'New buildings cost 10 more' },
  mist: { name: 'Fog', text: '15% less range without a Belfry nearby' },
  heat: { name: 'Heat', text: 'Wells heal twice as much' },
};
export const BOSSES = {
  ram: { name: 'Ironclad', text: 'Takes a third less until half health' },
  drummer: { name: 'Drummer', text: 'Calls two more every 6 s' },
  shade: { name: 'Shade', text: 'Vanishes. A Belfry reveals him' },
  rider: { name: 'Big Rider', text: 'Faster after each third of the road' },
  banner: { name: 'Black Banner', text: 'Heals while his escort is near' },
  marshal: { name: 'The Marshal', text: 'Armour first, then speed and escorts' },
};
/** Optional challenge of a campaign map (map number % 6) */
export const VOWS = [
  { name: 'Four hearths', text: 'Four buildings at once, two more per extra player' },
  { name: 'Many trades', text: 'Only one building of each kind' },
  { name: 'No relief', text: 'No Recruits' },
  { name: 'Low walls', text: 'Buildings stop at level II' },
  { name: 'Quiet hills', text: 'No Rockfall' },
  { name: 'Last redoubt', text: 'Only ten hearts' },
];
export const WAVE_TITLES = ['Vanguard', 'Fast column', 'Flanks', 'Bruisers', 'Banners', 'Surge', 'Encirclement', 'Final wave'];

/** Quick shouts, sent outside the simulation */
export const SHOUTS = ['Help!', 'Send now!', 'MY SHEEP!', "It's straw!", 'Oops.', 'Bravo!'];
export const VILLAGES = [
  { name: 'Upper Village', short: 'Upper', color: '#c8412b', animal: 'ram' },
  { name: 'Lower Village', short: 'Lower', color: '#2a8c9a', animal: 'goat' },
];
/** Sash colours of the four places on a side: colour and pattern (plain, stripe, dots, check) */
export const SASHES = ['#ffd257', '#f4f1e6', '#7be08a', '#e78bff'];
export const BOT_NAMES = ['Pero', 'Ruža', 'Krsto', 'Dunja', 'Savo', 'Mileva', 'Gojko', 'Zorka'];

/**
 * What a slot counts for the awards. Order matters: the codec packs them in this order, new ones go to the end.
 * stolen: sheep out of the neighbours' pen, sheep: all sheep brought home, flown: metres, closest: steps to the gate of the straw man stopped last (999 = none),
 * splashed: neighbours shoved into the river, woken: friends woken up, purses: purses found, swum: own baths in the river
 */
export const STATS = ['damage', 'kills', 'stolen', 'stopped', 'wasted', 'fooled', 'flown', 'goatSeconds', 'shooed', 'given', 'begged', 'bonds', 'danced', 'oros', 'caught', 'taxed', 'downTime', 'disguised', 'sent', 'spent', 'closest', 'pranks', 'sheep', 'splashed', 'woken', 'purses', 'swum'];
/** One award per player first, then extras. stat: from STATS. low: the smallest value wins. min: needed to win it. */
export const AWARDS = [
  { stat: 'stolen', title: 'Sheep Thief', text: '{n} sheep stolen', icon: 'sheep', min: 1 },
  { stat: 'stopped', title: 'Shepherd of the Year', text: '{n} thieves stopped', icon: 'shield', min: 1 },
  { stat: 'fooled', title: 'Master of Lies', text: '{n} powers wasted on a Decoy', icon: 'mask', min: 1 },
  { stat: 'wasted', title: 'Straw for Brains', text: 'Used {n} powers on straw', icon: 'hay', min: 1 },
  { stat: 'flown', title: 'Frequent Flyer', text: '{n} m in the air', icon: 'wing', min: 60 },
  { stat: 'goatSeconds', title: 'Goat Landlord', text: '{n} s with a goat on the roof', icon: 'goat', min: 8 },
  { stat: 'shooed', title: 'Goat Whisperer', text: '{n} goats shooed', icon: 'hand', min: 2 },
  { stat: 'given', title: 'Deep Pockets', text: 'Gave {n} gold away', icon: 'coin', min: 25 },
  { stat: 'begged', title: 'Hat in Hand', text: 'Begged {n} times', icon: 'hat', min: 1 },
  { stat: 'bonds', title: 'Best Man', text: '{n} bonds tied', icon: 'heart', min: 1 },
  { stat: 'oros', title: 'First on the Floor', text: '{n} Oros danced', icon: 'music', min: 1 },
  { stat: 'caught', title: 'Rugby Captain', text: '{n} sheep caught in the air', icon: 'hand', min: 1 },
  { stat: 'taxed', title: 'Tax Office Favourite', text: 'Paid {n} gold in taxes', icon: 'coin', min: 20 },
  { stat: 'downTime', title: 'Beauty Sleep', text: '{n} s asleep', icon: 'moon', min: 12 },
  { stat: 'disguised', title: "Wolf in Sheep's Clothing", text: '{n} s as a sheep', icon: 'sheep', min: 8 },
  { stat: 'pranks', title: 'Village Clown', text: '{n} pranks played', icon: 'mask', min: 2 },
  { stat: 'sent', title: 'Straw Baron', text: '{n} gold of straw sent', icon: 'hay', min: 100 },
  { stat: 'closest', title: 'Last Straw', text: 'Stopped one {n} steps from the gate', icon: 'gate', low: true, min: 1 },
  { stat: 'damage', title: 'Iron Gate', text: '{n} damage', icon: 'tower', min: 1 },
  { stat: 'kills', title: 'Harvester', text: '{n} straw men', icon: 'sword', min: 1 },
];
