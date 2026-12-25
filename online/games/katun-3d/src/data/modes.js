// Modes, lobby options, co-op demands and cousin (bot) levels.

export const MODES = Object.freeze([
  { id: 'rivals', name: 'Rival Households', icon: 'crown', best: '1 to 6', blurb: 'Two or three houses, one valley. Most stars after four seasons wins.' },
  { id: 'village', name: 'One Village', icon: 'heart', best: '1 to 6', blurb: 'Everybody together. Meet what the season demands or lose a hearth. How many generations?' },
  { id: 'thieves', name: 'Sheep Thieves', icon: 'dash', best: '2', blurb: 'Two folds, a bell every 30 seconds, no manners. First to 50.' },
]);
export const MODE_IDS = Object.freeze(MODES.map((m) => m.id));

/** Options for createLobby (shared/lobby.js). The host edits them, everybody sees them. */
export const OPTIONS = Object.freeze([
  { key: 'mode', label: 'Mode', values: MODES.map((m) => ({ value: m.id, label: m.name, hint: m.blurb })), default: 'rivals' },
  { key: 'length', label: 'Length', values: [{ value: 'year', label: 'Whole year', hint: 'Four seasons, about six minutes' }, { value: 'short', label: 'Short year', hint: 'Two seasons, about three minutes' }], default: 'year' },
  { key: 'map', label: 'Valley', values: [{ value: 'kuci', label: 'Kuči', hint: 'Balanced. The place to learn' }, { value: 'durmitor', label: 'Durmitor', hint: 'A lake in the middle. In Winter it freezes' }], default: 'kuci' },
  { key: 'houses', label: 'Houses', values: [{ value: 'auto', label: 'Auto' }, { value: 2, label: 'Two' }, { value: 3, label: 'Three' }], default: 'auto' },
  { key: 'cousins', label: 'Cousins', values: [{ value: 'cousin', label: 'Gentle' }, { value: 'neighbour', label: 'Fair' }, { value: 'champion', label: 'Ruthless' }], default: 'neighbour' },
]);

/** How many houses play. `people`: connected humans. */
export function houseCount(opts, people) {
  if (opts.mode === 'village') return 1;
  if (opts.mode === 'thieves') return 2;
  if (opts.houses === 2 || opts.houses === 3) return opts.houses;
  return people === 2 || people === 4 ? 2 : 3;
}
/** Villagers per house. Cousins fill the gaps. Sheep Thieves with two people has none. */
export function houseSize(opts, people, houses) {
  if (opts.mode === 'village') return Math.max(3, people);
  if (opts.mode === 'thieves') return Math.max(1, Math.ceil(people / 2));
  return Math.max(2, Math.ceil(people / houses));
}

/** One Village. H = villagers. */
export const DEMANDS = Object.freeze([
  { id: 'animals', text: 'animals in the folds', need: (H) => 5 + 2 * H },
  { id: 'wheels', text: 'cheese wheels in the larder', need: (H) => 2 * H },
  { id: 'bundles', text: 'bundles on the stacks', need: (H) => 7 * H },
  { id: 'alive', text: 'animals alive at dawn', need: () => 0.6 },
]);
/** What makes each generation harder. From the ninth on two are drawn and demands grow by 10% each time. */
export const GENERATIONS = Object.freeze([
  { name: 'A kind year', mods: [] },
  { name: 'Early storm', mods: ['earlyStorm'] },
  { name: 'Hungry bear', mods: ['hungryBear'] },
  { name: 'Long teeth', mods: ['longTeeth'] },
  { name: 'The brook remembers', mods: ['brook'] },
  { name: 'Two rams', mods: ['twoBatos'] },
  { name: 'Bura', mods: ['bura'] },
  { name: 'Long night', mods: ['longNight'] },
]);

export const THIEVES = Object.freeze({
  bellMs: 30000, bells: 6, goal: 50, ewes: 13, ewePays: 1, zvonkoPays: 3,
  /** one card after every bell but the last, no repeats */
  cards: [
    { id: 'angryBato', name: 'Angry Bato' },
    { id: 'gusts', name: 'Gusts' },
    { id: 'saltRain', name: 'Salt rain' },
    { id: 'bigZvonko', name: 'Big Zvonko' },
    { id: 'wolves', name: 'Wolves' },
  ],
});

/** Cousin levels. Chances 0..1. */
export const LEVELS = Object.freeze({
  cousin: { react: 900, speed: 0.88, raids: 0.5, shove: 0.25, forgetGate: 0.5, brake: 0.3, honest: 0.9 },
  neighbour: { react: 500, speed: 0.95, raids: 1.5, shove: 0.5, forgetGate: 0.2, brake: 0.65, honest: 0.75 },
  champion: { react: 250, speed: 1, raids: 2.5, shove: 0.8, forgetGate: 0.05, brake: 0.95, honest: 0.45 },
});
