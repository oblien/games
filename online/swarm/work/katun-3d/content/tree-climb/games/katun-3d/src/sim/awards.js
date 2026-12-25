// CONTENT. One award for every person: the thing where he or she stood out most from the others. Counters: src/data/stats.js.

/** icon: name of the icon set of shared/stage.js. at: from here on the award is deserved. weight: how good the story is. */
export const AWARDS = Object.freeze([
  { id: 'thief', key: 'stolen', at: 3, weight: 1.25, icon: 'ghost', title: 'Sheep Thief', text: (n) => n + ' sheep changed houses at night' },
  { id: 'haystack', key: 'haul', at: 5, weight: 1, icon: 'up', title: 'Human Haystack', text: (n) => n + ' bundles on one back' },
  { id: 'cheese', key: 'wheels', at: 2, weight: 1.1, icon: 'crown', title: 'Big Cheese', text: (n) => n + ' wheels brought home' },
  { id: 'diplomat', key: 'duos', at: 1, weight: 1.3, icon: 'hand', title: 'The Diplomat', text: (n) => (n === 1 ? 'Shared the caravan with a rival' : 'Shared the caravan ' + n + ' times') },
  { id: 'wet', key: 'wet', at: 2, weight: 1.15, icon: 'drop', title: 'Wet Socks', text: (n) => 'Went swimming ' + n + ' times' },
  { id: 'wolves', key: 'wolves', at: 3, weight: 1.1, icon: 'shield', title: "Wolf's Nightmare", text: (n) => 'Hit wolves ' + n + ' times' },
  { id: 'loud', key: 'shouts', at: 20, weight: 0.95, icon: 'sound', title: 'Loudest in the Valley', text: (n) => n + ' shouts, all important' },
  { id: 'builder', key: 'hammers', at: 8, weight: 1, icon: 'hammer', title: 'Master Builder', text: (n) => n + ' blows with the hammer' },
  { id: 'matador', key: 'ram', at: 2, weight: 1.35, icon: 'flag', title: 'Matador', text: (n) => 'Bato hit ' + n + ' people on request' },
  { id: 'butter', key: 'dropped', at: 6, weight: 0.95, icon: 'down', title: 'Butterfingers', text: (n) => 'Lost ' + n + ' bundles on the way' },
  { id: 'bowled', key: 'bowled', at: 2, weight: 1.3, icon: 'ball', title: 'Cheese Victim', text: (n) => 'Met a cheese wheel ' + n + ' times' },
  { id: 'slipper', key: 'slippers', at: 2, weight: 1.25, icon: 'boot', title: 'Slipper Magnet', text: (n) => n + ' slippers found their way' },
  { id: 'neighbour', key: 'neighbour', at: 1, weight: 1.3, icon: 'heart', title: 'Good Neighbour', text: (n) => (n === 1 ? 'Brought a saved sheep back' : 'Brought ' + n + ' saved sheep back') },
  { id: 'wrong', key: 'wrong', at: 1, weight: 1.1, icon: 'home', title: 'Wrong Fold', text: (n) => (n === 1 ? 'Drove a sheep into the wrong fold' : 'Drove ' + n + ' sheep into the wrong fold') },
  { id: 'milk', key: 'milked', at: 5, weight: 0.85, icon: 'potion', title: 'Warm Hands', text: (n) => 'Milked ' + n + ' ewes' },
  { id: 'bully', key: 'hits', at: 6, weight: 0.95, icon: 'sword', title: 'Elbows Out', text: (n) => 'Knocked ' + n + ' people over' },
  { id: 'floor', key: 'falls', at: 8, weight: 0.8, icon: 'skull', title: 'Friend of the Floor', text: (n) => 'Sat down ' + n + ' times, always got up' },
  { id: 'saver', key: 'saved', at: 2, weight: 1.15, icon: 'wave', title: 'Lifeguard', text: (n) => 'Saved ' + n + ' sheep' },
  { id: 'tug', key: 'tugs', at: 1, weight: 1.05, icon: 'swap', title: 'Iron Grip', text: (n) => (n === 1 ? 'Won a tug of sheep' : 'Won ' + n + ' tugs of sheep') },
  { id: 'fire', key: 'logs', at: 5, weight: 0.9, icon: 'fire', title: 'Keeper of the Fire', text: (n) => n + ' logs, and nobody froze' },
  { id: 'chops', key: 'chops', at: 14, weight: 0.8, icon: 'axe', title: 'Lumberjack', text: (n) => n + ' blows at innocent trees and rocks' },
  { id: 'shepherd', key: 'delivered', at: 6, weight: 0.8, icon: 'paw', title: 'Good Shepherd', text: (n) => n + ' animals got a new collar' },
  { id: 'games', key: 'contests', at: 12, weight: 0.85, icon: 'trophy', title: 'Star of the Floor', text: (n) => n + ' points in the contests' },
  { id: 'postman', key: 'wishes', at: 2, weight: 0.9, icon: 'box', title: "Vida's Favourite", text: (n) => 'Filled ' + n + ' wishes of the caravan' },
  { id: 'hay', key: 'hay', at: 10, weight: 0.8, icon: 'leaf', title: 'Hay There', text: (n) => 'Stacked ' + n + ' bundles' },
  { id: 'pitcher', key: 'throws', at: 6, weight: 0.75, icon: 'rocket', title: 'Flying Sheep Inc.', text: (n) => 'Threw things ' + n + ' times' },
]);
/** For people who did a little of everything, or nothing at all */
export const COMFORT = Object.freeze([
  { icon: 'leaf', title: 'Fresh Air', text: 'Enjoyed the mountain like nobody else' },
  { icon: 'eye', title: 'Moral Support', text: 'Everybody felt watched, in a good way' },
  { icon: 'sun', title: 'Cloud Watcher', text: 'Seven looked like sheep' },
  { icon: 'chat', title: 'Local Expert', text: 'Would have done it differently' },
  { icon: 'paw', title: 'Friend of All Sheep', text: 'None of them has complained' },
  { icon: 'clock', title: 'Long Lunch', text: 'The work was still there afterwards' },
]);

/**
 * Exactly one award per person, no title twice in a room.
 * @param {{bodies:any[]}} m match with counters @returns {{player:string, icon:string, title:string, text:string, id:string, n:number}[]}
 */
export function bestAwards(m) {
  const people = m.bodies.filter((b) => b.seat), all = m.bodies.filter((b) => !b.temp), pairs = [];
  for (const a of AWARDS) for (const b of people) {
    const n = b.stats[a.key] ?? 0;
    if (n < a.at) continue;
    const others = all.filter((o) => o !== b).map((o) => o.stats[a.key] ?? 0), mean = others.length ? others.reduce((s, v) => s + v, 0) / others.length : 0, top = Math.max(0, ...others);
    // Being the best at it counts, and so does being far above the rest.
    pairs.push({ a, b, n, s: a.weight * (Math.min(3, n / a.at) * 0.5 + Math.min(3, (n + 1) / (mean + 1)) + (n >= top ? 0.8 : 0)) });
  }
  pairs.sort((x, y) => y.s - x.s || x.b.id - y.b.id || x.a.id.localeCompare(y.a.id));
  const out = new Map(), used = new Set();
  const give = ({ a, b, n }) => {
    out.set(b.id, { player: b.seat, id: a.id, n, icon: a.icon, title: a.title, text: a.text(n) });
    used.add(a.id);
  };
  // The strongest stories first. Nobody may take the only story of somebody else: people with few chances choose early.
  while (true) {
    const open = pairs.filter((p) => !out.has(p.b.id) && !used.has(p.a.id));
    if (!open.length) break;
    const only = open.find((p) => open.filter((q) => q.b === p.b).length === 1);
    give(only ?? open[0]);
  }
  let i = people.reduce((n, b) => n + b.id + (b.stats.lifts ?? 0), 0);
  for (const b of people) if (!out.has(b.id)) out.set(b.id, { player: b.seat, id: 'comfort', n: 0, ...COMFORT[i++ % COMFORT.length] });
  return people.map((b) => out.get(b.id));
}
