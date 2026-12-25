// Shoppers, villains and animals, aprons, colours and hats. Positions in NPCS are numbers on the wire: only append.

/** kind of an Npc (4 bits) */
export const NPC = { REGULAR: 0, HURRY: 1, CLUMSY: 2, BIG: 3, CRITIC: 4, THIEF: 5, GOAT: 6, RACCOON: 7, BOSS: 8, INSPECTOR: 9, GOOSE: 10, GOLDEN: 11 };

/**
 * share: percent of arrivals on Mon..Sat (DESIGN.md 3.5). list: [least, most] products. patience multiplies the day's value.
 * body and trim are colours for the view, hat is a mesh name in view/people.
 */
export const NPCS = [
  { id: 'regular', speed: 3.5, list: [1, 3], patience: 1, share: [80, 60, 50, 45, 40, 35], mass: 1, body: ['#ffb59e', '#c9b6ff', '#a8e6cf', '#ffe08a', '#a9ddf5'], trim: ['#4fc3ff', '#ffc83d'], hat: ['beanie', 'visor'] },
  { id: 'hurry', speed: 4, list: [1, 1], patience: 0.55, share: [10, 15, 20, 20, 25, 30], mass: 0.9, tip: 2, body: ['#ffb59e', '#a9ddf5'], trim: ['#ff4f9a'], hat: ['bow'] },
  { id: 'clumsy', speed: 3, list: [2, 2], patience: 1.25, share: [10, 15, 15, 20, 20, 15], mass: 1.25, drops: 0.08, body: ['#c9b6ff', '#ffe08a'], trim: ['#ff9cc6'], hat: ['bun'] },
  { id: 'big', speed: 2.8, list: [4, 5], patience: 1.4, share: [0, 10, 10, 10, 10, 10], mass: 1.4, cart: true, body: ['#a8e6cf', '#ffb59e'], trim: ['#7a5cff'], hat: ['tophat'] },
  { id: 'critic', speed: 3.2, list: [2, 2], patience: 0.75, share: [0, 0, 5, 5, 5, 10], mass: 1, tip: 3, slips: 2, body: ['#f4e6ff'], trim: ['#ffc83d'], hat: ['beret'] },
  { id: 'thief', speed: 5.4, sneak: 2.6, time: 13, mass: 1, body: ['#3a3d48'], trim: ['#ffffff'], hat: ['hood'] },
  { id: 'goat', speed: 3.4, eats: 1.5, wriggle: 3.5, mass: 1.3, body: ['#ffffff'], trim: ['#c98e55'], hat: [] },
  { id: 'raccoon', speed: 4.8, eats: 1.5, wriggle: 3.5, mass: 0.7, body: ['#7b7f8c'], trim: ['#2b2d36'], hat: [] },
  { id: 'boss', speed: 1.9, mass: 9, body: ['#5a3a8c'], trim: ['#2b2038'], hat: [] },
  { id: 'inspector', speed: 1.9, mass: 9, body: ['#5a6270'], trim: ['#ffc83d'], hat: ['bowler'] },
  { id: 'goose', speed: 3.6, mass: 0.8, body: ['#ffffff'], trim: ['#ff9a2e'], hat: [] },
  { id: 'golden', speed: 3.5, list: [1, 1], patience: 9, mass: 1, body: ['#ffd84a'], trim: ['#ffffff'], hat: ['crown'] },
];
export const isShopper = (kind) => kind <= NPC.CRITIC || kind === NPC.GOLDEN;
export const isAnimal = (kind) => kind === NPC.GOAT || kind === NPC.RACCOON || kind === NPC.GOOSE;
export const isBoss = (kind) => kind === NPC.BOSS || kind === NPC.INSPECTOR;

/** Loadouts, DESIGN.md 3.7. The id is lobby.js's pick. Rules read `mod` with ?? defaults. */
export const APRONS = [
  { id: 'stocker', name: 'Stocker', blurb: 'Carries two boxes.', icon: 'box', plus: 'Two boxes at once', minus: '6% slower', stats: { Carry: 5, Speed: 2, Muscle: 3 }, mod: { boxes: 2, speed: 0.94 } },
  { id: 'cashier', name: 'Cashier', blurb: 'The till sings for you.', icon: 'cash', plus: 'Fast hands at the till', minus: 'Short throws', stats: { Till: 5, Speed: 3, Throw: 2 }, mod: { scan: 1.1, perfect: 0.13, range: 0.85 } },
  { id: 'runner', name: 'Runner', blurb: 'Late for everything.', icon: 'bolt', plus: '12% faster', minus: 'Stays down longer', stats: { Speed: 5, Throw: 3, Muscle: 2 }, mod: { speed: 1.12, lie: 0.4 } },
  { id: 'bouncer', name: 'Bouncer', blurb: 'Carries people out. Kindly.', icon: 'arm', plus: 'Carries people at full speed', minus: 'Bad at catching', stats: { Muscle: 5, Speed: 3, Catch: 1 }, mod: { drag: 1, personReach: 1.6, shove: 1.25, catchR: 0.7 } },
  { id: 'janitor', name: 'Janitor', blurb: 'Never slips.', icon: 'mop', plus: 'Mops fast, never slips', minus: 'Slow at lifting shelves', stats: { Mop: 5, Speed: 3, Muscle: 2 }, mod: { mop: 1.83, noSlip: true, heave: 1.3 } },
  { id: 'pitcher', name: 'Pitcher', blurb: 'Nine metres is a warm-up.', icon: 'ball', plus: 'Throws 30% farther', minus: 'Slower while carrying', stats: { Throw: 5, Speed: 2, Catch: 3 }, mod: { range: 1.3, safeBox: true, carry: 0.92 } },
  { id: 'charmer', name: 'Charmer', blurb: 'Everybody loves you.', icon: 'heart', plus: 'Shoppers near you stay calm', minus: 'Weak shove', stats: { Charm: 5, Speed: 3, Muscle: 1 }, mod: { calmR: 3.5, calm: 0.6, sorry: 0.7, shove: 0.75 } },
  { id: 'handy', name: 'Handy', blurb: 'Fixes what you broke.', icon: 'wrench', plus: 'Lifts shelves alone', minus: 'Slow with a mop', stats: { Repair: 5, Speed: 3, Mop: 1 }, mod: { heaveAlone: 1.2, repair: 2, mop: 0.7 } },
];
export const APRON = Object.fromEntries(APRONS.map((a) => [a.id, a]));

/** Clerk colours with a badge shape for colour-blind players. lobby.js keeps them unique. */
export const CLERK_COLORS = ['#b8ff2e', '#ff4f9a', '#4fc3ff', '#ffc83d', '#ff8a3d', '#9b6bff', '#35e0b0', '#ffffff'];
export const BADGES = ['circle', 'heart', 'square', 'star', 'triangle', 'moon', 'diamond', 'bolt'];
export const TEAMS = [
  { name: "Henrietta's", color: '#ff4f9a', icon: 'heart' },
  { name: "Foxley's", color: '#4fc3ff', icon: 'star' },
];

/** All open from the start. The position is the number in shared.looks. */
export const HATS = ['cap', 'paper', 'beanie', 'visor', 'chef', 'melon', 'shower', 'headset', 'box', 'disco', 'cone', 'goose', 'fox', 'crown', 'propeller', 'none'];

/** Calls. The position is the number in the `call` press. 0 is the smart call: whatever you hold or stand at. */
export const CALLS = [
  { id: 'smart', label: 'CALL' },
  { id: 'stock', label: 'STOCK!' },
  { id: 'till', label: 'TILL!' },
  { id: 'mop', label: 'MOP!' },
  { id: 'thief', label: 'THIEF!' },
  { id: 'five', label: 'HIGH FIVE!' },
  { id: 'dance', label: 'DANCE!' },
];
