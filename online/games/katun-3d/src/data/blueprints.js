// Nine buildings, three per season. After each of the first three counts a house votes for one card.
// The scaffold stands on the home's plot of that season (map.homes[h].plots[season - 1]). Bring wood and stone, then hammer.
// The simulation asks `built(home, id)` where the number matters. Finished blueprints stay until the end of the year.

export const BLUEPRINTS = Object.freeze([
  { id: 'dairy', season: 1, name: 'Dairy', wood: 3, stone: 2, icon: 'cheese', gain: 'Cheese in 2.5 s, rack holds 5' },
  { id: 'kennel', season: 1, name: 'Kennel', wood: 3, stone: 0, icon: 'dog', gain: 'A dog drags thieves out of your fold' },
  { id: 'fountain', season: 1, name: 'Fountain', wood: 1, stone: 4, icon: 'water', gain: 'Your ewes fill twice as fast and stay home' },
  { id: 'shed', season: 2, name: 'Hay shed', wood: 4, stone: 1, icon: 'hay', gain: 'Your first 8 bundles cannot be stolen' },
  { id: 'firs', season: 2, name: 'Firs', wood: 2, stone: 0, icon: 'tree', gain: 'No gusts near your house' },
  { id: 'woodshed', season: 2, name: 'Woodshed', wood: 3, stone: 1, icon: 'log', gain: 'One log every 9 s' },
  { id: 'wall', season: 3, name: 'Stone wall', wood: 0, stone: 5, icon: 'stone', gain: 'Slows thieves and wolves at your fold' },
  { id: 'campfire', season: 3, name: 'Campfire', wood: 2, stone: 1, icon: 'fire', gain: 'More light, longer torches' },
  { id: 'barn', season: 3, name: 'Barn', wood: 4, stone: 3, icon: 'home', gain: 'Eight sheep sleep where no wolf gets in' },
]);
export const BLUEPRINT_IDS = Object.freeze(BLUEPRINTS.map((b) => b.id));
export const blueprint = (id) => BLUEPRINTS.find((b) => b.id === id);
/** The three cards offered before a season (1 Summer, 2 Autumn, 3 Winter). */
export const cardsFor = (season) => BLUEPRINTS.filter((b) => b.season === season).map((b) => b.id);

/** What each one changes. */
export const EFFECTS = Object.freeze({
  dairy: { vatMs: 2500, rack: 5 },
  kennel: { range: 8, everyMs: 5000, drag: 2 },
  fountain: { fillMs: 3500, stay: true },
  shed: { safe: 8 },
  firs: { range: 14 },
  woodshed: { everyMs: 9000 },
  wall: { gateMs: 3000, wolfMs: 4000 },
  campfire: { light: 2.5, torch: 2 },
  barn: { sleeps: 8 },
});
