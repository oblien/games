// All content tables: colours, grass, mowers, gardeners, items, upgrades, cards, awards, cosmetics, bots.
// Rules read the numbers, the views read the looks, the menus read the texts. Ids travel over the network as list indexes,
// so ONLY APPEND to these lists and never reorder them. OWNER: core. The Big Garden tables live in content-garden.js (modes).
import { GRASS, BEDS, SHOP } from './content-garden.js';

/**
 * The eight lawn colours. Grid value = index + 1. Tuned with simulated colour blindness, the pattern and emblem carry the rest.
 * tip: blade tips and HUD, root: blade roots and dark text, pattern: drawn into fresh stubble.
 */
export const LAWN = [
  { id: 'pink', word: 'PINK', name: 'Bubblegum', tip: '#e85fd8', root: '#a81f96', pattern: 'dots', emblem: 'flower' },
  { id: 'sky', word: 'SKY', name: 'Sky', tip: '#4fdcff', root: '#0b86c9', pattern: 'waves', emblem: 'drop' },
  { id: 'sun', word: 'YELLOW', name: 'Sunny', tip: '#ffd91a', root: '#e08a00', pattern: 'stripes', emblem: 'sun' },
  { id: 'grape', word: 'PURPLE', name: 'Grape', tip: '#9444e8', root: '#5418c4', pattern: 'checks', emblem: 'grapes' },
  { id: 'tomato', word: 'RED', name: 'Tomato', tip: '#fa1a0a', root: '#a80c12', pattern: 'diagonals', emblem: 'heart' },
  { id: 'ocean', word: 'BLUE', name: 'Ocean', tip: '#2733b4', root: '#141a6b', pattern: 'chevrons', emblem: 'anchor' },
  { id: 'orange', word: 'ORANGE', name: 'Tangerine', tip: '#ff983a', root: '#c65a00', pattern: 'zigzag', emblem: 'orange' },
  { id: 'cloud', word: 'WHITE', name: 'Cloud', tip: '#faf8ff', root: '#b9b3dc', pattern: 'diamonds', emblem: 'cloud' },
];
export const WILD = { tip: '#56b84a', root: '#0f6b34', average: '#2c8a45' };
export const GOLD = { tip: '#ffe45c', root: '#e39a00' };
export const INK = '#2a1840';
/** Hex colours in lobby order, the lobby hands out each one once. */
export const COLORS = LAWN.map((c) => c.tip);

export { GRASS, BEDS, SHOP };

/** Values inside a pack, bottom to top: 0..7 lawn colour, 8 gold, 9..15 garden grass type. */
export const BALE_GOLD = 8;
export const BALE_GRASS = 9;
export const baleColor = (v) => (v < 8 ? LAWN[v].tip : v === BALE_GOLD ? GOLD.tip : GRASS[Math.min(6, v - BALE_GRASS)].tip);

/** How you play. speed m/s, saw m, pack bales at level 0, mass decides who gets shoved. */
export const MOWERS = [
  { id: 'faithful', name: 'Old Faithful', speed: 7.6, saw: 2.6, pack: 14, mass: 1, boost: { kind: 'dash', name: 'Dash', time: 0.55, speed: 14 }, hint: 'Good at everything' },
  { id: 'scooter', name: 'Nitro Scooter', speed: 8.3, saw: 2.3, pack: 11, mass: 0.8, boost: { kind: 'double', name: 'Double dash', time: 0.3, speed: 14, charges: 2 }, hint: 'Two short dashes' },
  { id: 'tractor', name: 'Big Tractor', speed: 6.8, saw: 3, pack: 18, mass: 1.5, boost: { kind: 'bulldoze', name: 'Bulldoze', time: 0.9, speed: 11, through: 3 }, hint: 'Rams several rivals in one go' },
  { id: 'hover', name: 'Lily Hover', speed: 7.8, saw: 2.4, pack: 12, mass: 0.9, boost: { kind: 'hop', name: 'Hop', time: 0.6, speed: 12, height: 2.6, land: 2.2, share: 0.25 }, hint: 'Jumps over ponds and hedges' },
  { id: 'slinger', name: 'Saw Slinger', speed: 7.4, saw: 2.6, pack: 14, mass: 1, boost: { kind: 'throw', name: 'Saw throw', time: 0.9, range: 9, stripe: 1.4, share: 0.25 }, hint: 'Throws the saw out and back' },
  { id: 'goat', name: 'Goat Cart', speed: 7.5, saw: 2.5, pack: 14, mass: 1.1, boost: { kind: 'headbutt', name: 'Headbutt', time: 0.4, speed: 14.5, more: 0.1 }, hint: 'Knocks out more hay' },
];

/** Looks only. */
export const GARDENERS = [
  { id: 'pip', name: 'Pip', cheer: 'backflip' },
  { id: 'nana', name: 'Nana Clip', cheer: 'knit' },
  { id: 'dom', name: 'Big Dom', cheer: 'flex' },
  { id: 'doc', name: 'Dr. Dandelion', cheer: 'dandelion' },
  { id: 'suki', name: 'Suki Spark', cheer: 'guitar' },
  { id: 'captain', name: 'Captain Compost', cheer: 'hero' },
  { id: 'fen', name: 'Fen', cheer: 'fly' },
  { id: 'robo', name: 'Rob-O', cheer: 'shower' },
];

/** weight: chance for the top, middle and bottom third of the ranking. */
export const ITEMS = [
  { id: 'boom', name: 'BOOM!', icon: 'bomb', color: '#ff6a3d', weight: [2, 2, 2], ahead: 6, delay: 0.8, radius: 5.2, text: 'Paints a big circle and rams everyone in it' },
  { id: 'turbo', name: 'TURBO!', icon: 'bolt', color: '#ffd23a', weight: [2, 2, 1], time: 5, speed: 1.3, cool: 0.5, text: 'Faster, BOOST comes back sooner' },
  { id: 'mega', name: 'MEGA SAW!', icon: 'wide', color: '#4fc8ff', weight: [0, 2, 3], time: 8, saw: 1.8, turn: 0.65, text: 'A huge saw that turns slowly' },
  { id: 'double', name: 'DOUBLE COINS!', icon: 'coins', color: '#ff7ad9', weight: [2, 2, 1], bales: 20, text: 'Your next sale pays double' },
  { id: 'cash', name: 'CASH OUT!', icon: 'cash', color: '#6ee86a', weight: [1, 1, 1], text: 'Sells your pack on the spot' },
  { id: 'mole', name: 'MOLEHILL', icon: 'mole', color: '#b98556', weight: [3, 2, 1], life: 20, lose: 2, radius: 1.3, text: 'Pops up the first rival who drives over it' },
  { id: 'magnet', name: 'BALE MAGNET', icon: 'magnet', color: '#e0415f', weight: [1, 2, 2], time: 6, pull: 8, steal: 4, every: 1, text: 'Pulls loose bales and robs neighbours' },
  { id: 'overgrow', name: 'OVERGROW', icon: 'leaf', color: '#2fae4e', weight: [1, 2, 2], ahead: 6, radius: 4, text: 'Turns land back into tall wild grass' },
  { id: 'goose', name: 'GOOSE CALL', icon: 'goose', color: '#f4f4ff', weight: [0, 1, 3], time: 8, text: 'The goose hunts the player above you' },
];

/** Upgrade cards of the versus modes. text[level] describes the next step. */
export const PICKS = [
  { id: 'width', name: 'WIDER SAW', icon: 'width', color: '#4fa8ff', max: 4, step: 0.5, text: '+0.5 m' },
  { id: 'speed', name: 'FASTER', icon: 'speed', color: '#3ddc84', max: 3, step: 0.5, text: '+0.5 m/s' },
  { id: 'pack', name: 'BIGGER PACK', icon: 'pack', color: '#ff6f9f', max: 3, text: 'more bales' },
  { id: 'strength', name: 'STRONGER', icon: 'strength', color: '#b377ff', max: 2, text: 'full packs slow you less' },
  { id: 'power', name: 'HARDER RAMS', icon: 'power', color: '#ffb52e', max: 2, text: 'more hay, BOOST sooner' },
];

/** Neighbour Feud: drafted between rounds, kept for the match. */
export const CARDS = [
  { id: 'arms', name: 'Long Arms', icon: 'width', text: 'Saw +0.6 m', saw: 0.6 },
  { id: 'wheels', name: 'Hot Wheels', icon: 'speed', text: 'Speed +0.6 m/s', speed: 0.6 },
  { id: 'fingers', name: 'Sticky Fingers', icon: 'hand', text: '2 stolen bales land in your own pack', keep: 2 },
  { id: 'twin', name: 'Twin Turbo', icon: 'bolt', text: 'BOOST holds two charges', charges: 2 },
  { id: 'whisper', name: 'Goose Whisperer', icon: 'goose', text: 'The goose always starts on the other side' },
  { id: 'loops', name: 'Big Loops', icon: 'loop', text: 'Your loops claim up to 8%', cap: 0.08 },
  { id: 'bumper', name: 'Iron Bumper', icon: 'shield', text: 'You lose fewer bales and spin less', share: 0.2, stun: 0.3 },
  { id: 'quick', name: 'Quick Sale', icon: 'coins', text: 'Your porch sells twice as fast, +25%', sell: 2, pay: 1.25 },
  { id: 'green', name: 'Green Fingers', icon: 'leaf', text: 'Start each round with 10% painted', start: 0.1 },
  { id: 'moles', name: 'Mole Union', icon: 'mole', text: 'A fresh molehill every 20 seconds', every: 20 },
];

/** Everyone gets exactly one: the first in this list they qualify for and nobody better holds. {n} is the number behind it. */
export const AWARDS = [
  { id: 'lasso', title: 'Lasso Lord', text: 'One loop took {n}% of the lawn' },
  { id: 'bandit', title: 'Bale Bandit', text: 'Stole {n} bales' },
  { id: 'greed', title: 'Tower of Greed', text: 'Lost {n} bales in one hit' },
  { id: 'pinata', title: 'Walking Pinata', text: 'Dropped {n} bales' },
  { id: 'dealer', title: 'Goose Dealer', text: 'Passed the goose on {n} times' },
  { id: 'magnet', title: 'Goose Magnet', text: 'Bitten {n} times' },
  { id: 'rainbow', title: 'Rainbow Machine', text: '{n} seconds in frenzy' },
  { id: 'gold', title: 'Golden Thumb', text: 'Cut {n} golden tufts' },
  { id: 'larry', title: 'Last-Second Larry', text: 'Won {n}% in the last 30 seconds' },
  { id: 'hoarder', title: 'Never Sold a Thing', text: 'Finished with {n} bales on the back' },
  { id: 'duck', title: 'Duck Enemy No. 1', text: 'Bumped a duckling' },
  { id: 'sheep', title: 'Sheep Bowler', text: 'Bumped {n} sheep' },
  { id: 'rope', title: 'Rope Artist', text: 'Cut {n} tufts with the rope' },
  { id: 'spender', title: 'Big Spender', text: 'Bought {n} crew upgrades' },
  { id: 'air', title: 'Air Mail', text: '{n} seconds in the air' },
  { id: 'fence', title: 'Fence Inspector', text: 'Hit the fence {n} times' },
  { id: 'clean', title: 'Clean Getaway', text: 'Never got rammed' },
  { id: 'kind', title: 'Good Neighbour', text: 'Rammed nobody' },
  { id: 'fan', title: 'Lawn Enthusiast', text: 'Mowed {n} tufts' },
];

/** Cosmetics. level: account level that unlocks it, 1 is free. */
export const HATS = [
  { id: 'none', name: 'Own hat', level: 1 },
  { id: 'straw', name: 'Straw hat', level: 2 },
  { id: 'pot', name: 'Flowerpot', level: 4 },
  { id: 'sprinkler', name: 'Sprinkler', level: 7 },
  { id: 'cone', name: 'Traffic cone', level: 10 },
  { id: 'viking', name: 'Viking', level: 13 },
  { id: 'chef', name: 'Chef', level: 16 },
  { id: 'beehive', name: 'Beehive', level: 19 },
  { id: 'disco', name: 'Disco ball', level: 22 },
  { id: 'gooseHat', name: 'Goose', level: 25 },
  { id: 'crown', name: 'Crown of hay', level: 28 },
];
export const SAWS = [
  { id: 'steel', name: 'Steel', level: 1 },
  { id: 'gold', name: 'Gold', level: 3 },
  { id: 'emerald', name: 'Emerald', level: 8 },
  { id: 'plasma', name: 'Plasma', level: 12 },
  { id: 'storm', name: 'Storm', level: 17 },
  { id: 'prism', name: 'Prism', level: 21 },
  { id: 'pizza', name: 'Pizza', level: 26 },
];
export const HORNS = [
  { id: 'classic', name: 'Classic', level: 1 },
  { id: 'bell', name: 'Bicycle bell', level: 1 },
  { id: 'kazoo', name: 'Kazoo', level: 1 },
  { id: 'duck', name: 'Duck', level: 5 },
  { id: 'tuba', name: 'Tuba', level: 9 },
  { id: 'opera', name: 'Opera', level: 14 },
  { id: 'sheep', name: 'Sheep', level: 20 },
  { id: 'ship', name: 'Ship', level: 24 },
];
export const CLIPS = [
  { id: 'grass', name: 'Grass', level: 1 },
  { id: 'petals', name: 'Petals', level: 6 },
  { id: 'popcorn', name: 'Popcorn', level: 11 },
  { id: 'hearts', name: 'Hearts', level: 15 },
  { id: 'stars', name: 'Stars', level: 18 },
  { id: 'confetti', name: 'Confetti', level: 23 },
  { id: 'feathers', name: 'Feathers', level: 27 },
];
export const TITLES = [
  { id: 'none', name: '', level: 1 },
  { id: 'head', name: 'Head Gardener', level: 29 },
  { id: 'legend', name: 'Rainbow Legend', level: 30 },
];
export const MAX_LEVEL = 30;
export const xpFor = (level) => 100 + 25 * (level - 1); // from this level to the next

/** Bots. The weights scale the value of each kind of goal. sell: share of the pack at which they go to the stall. */
export const BOTS = [
  { id: 'gus', name: 'Greedy Gus', who: 'dom', mower: 'tractor', loop: 0.5, ram: 0.4, item: 1, sell: 1 },
  { id: 'betty', name: 'Betty Bumper', who: 'nana', mower: 'goat', loop: 0.4, ram: 2.2, item: 1, sell: 0.75 },
  { id: 'lou', name: 'Loopy Lou', who: 'fen', mower: 'hover', loop: 2.2, ram: 0.3, item: 0.8, sell: 0.8 },
  { id: 'zippy', name: 'Zippy', who: 'suki', mower: 'scooter', loop: 0.8, ram: 0.9, item: 1, sell: 0.7 },
  { id: 'nigel', name: 'Neat Nigel', who: 'pip', mower: 'faithful', loop: 0.6, ram: 0, item: 0.6, sell: 0.8 },
  { id: 'dot', name: 'Dozy Dot', who: 'robo', mower: 'faithful', loop: 0.6, ram: 0.2, item: 0.6, sell: 0.85 },
  { id: 'oops', name: 'Captain Oops', who: 'captain', mower: 'slinger', loop: 0.8, ram: 0.8, item: 3, sell: 0.8 },
];
/** react s, aim rad, pace share of full speed, loops: 0 never, 1 small, 2 best gain per second. */
export const SKILLS = {
  sprout: { name: 'Sprout', react: 0.6, aim: 0.31, pace: 0.92, loops: 0 },
  gardener: { name: 'Gardener', react: 0.35, aim: 0.16, pace: 0.97, loops: 1 },
  pro: { name: 'Pro', react: 0.2, aim: 0.07, pace: 1, loops: 2 },
};

export const MODES = [
  { id: 'rumble', name: 'Turf Rumble', icon: 'crown', text: 'Everyone for themselves. Most lawn wins', players: '1-8' },
  { id: 'feud', name: 'Neighbour Feud', icon: 'fence', text: 'Two gardens, one fence. Best of three', players: '2-8' },
  { id: 'garden', name: 'Big Garden', icon: 'flower', text: 'Mow it all together before the Mayor arrives', players: '1-8' },
];

/** Host options for shared/lobby.js. */
export const OPTIONS = [
  { key: 'mode', label: 'Mode', values: MODES.map((m) => ({ value: m.id, label: m.name, hint: m.text, icon: m.icon })), default: 'rumble' },
  {
    key: 'arena', label: 'Garden', default: 'vote',
    values: ['vote', 'acre', 'moat', 'greens', 'ridge', 'glacier', 'lava'].map((v, i) => ({ value: v, label: ['Vote', 'Rainbow Acre', 'Meadow Moat', 'Eagle Greens', 'Harvest Ridge', 'Glacier Loop', 'Lava Basin'][i] })),
  },
  { key: 'bots', label: 'Bots', values: [{ value: 0, label: 'Off' }, { value: 4, label: 'Fill to 4' }, { value: 6, label: 'Fill to 6' }, { value: 8, label: 'Fill to 8' }], default: 6 },
  { key: 'skill', label: 'Bot skill', values: [{ value: 'auto', label: 'Auto' }, { value: 'sprout', label: 'Sprout' }, { value: 'gardener', label: 'Gardener' }, { value: 'pro', label: 'Pro' }], default: 'auto' },
  { key: 'length', label: 'Length', values: [{ value: 120, label: '2 min' }, { value: 180, label: '3 min' }, { value: 240, label: '4 min' }], default: 180 },
  { key: 'hard', label: 'Garden difficulty', values: [{ value: 'picnic', label: 'Picnic' }, { value: 'proper', label: 'Proper' }, { value: 'jungle', label: 'Jungle' }], default: 'proper' },
];

/** Index of an id in one of the lists above, 0 when unknown. */
export const indexOf = (list, id) => Math.max(0, list.findIndex((x) => x.id === id));
export const byId = (list, id) => list[indexOf(list, id)];
