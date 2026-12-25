// One award for everybody, the rarest that fits. The order here is rarest first, the last ones always fit.
// score(c): a number, or null when the award does not fit. c: Counters of an archer, see types.js. {n} is the rounded number.

/** @typedef {{id:string,name:string,line:string,score:(c:any)=>number|null}} Award */
const at = (n, min) => (n >= min ? n : null);
const always = (id, name, line) => ({ id, name, line, score: () => 0 });

/** @type {Award[]} */
export const AWARDS = [
  { id: 'airmail', name: 'Air Mail', line: 'Delivered from the sky.', score: (c) => at(c.airDefeats, 1) },
  { id: 'tell', name: 'William Tell', line: '{n} metres. The apple is fine.', score: (c) => at(c.longHead, 25) },
  { id: 'soclose', name: 'So Close', line: 'Lost {n} hats two steps from home.', score: (c) => at(c.lostNearHome, 4) },
  { id: 'untouched', name: 'Slippery Fish', line: 'Never went down. Suspicious.', score: (c) => (c.downs === 0 && c.defeats >= 3 ? c.defeats : null) },
  { id: 'hoarder', name: 'Hat Hoarder', line: '{n} hats at once. Doorways were a problem.', score: (c) => at(c.tallest, 6) },
  { id: 'robin', name: 'Robin Hood', line: 'Stole {n} from the rich.', score: (c) => at(c.robbed, 3) },
  { id: 'gravity', name: "Gravity's Friend", line: 'Visited the river {n} times.', score: (c) => at(c.falls, 2) },
  { id: 'butter', name: 'Butterfingers', line: 'Rolled away from {n} hats.', score: (c) => at(c.rolledOff, 2) },
  { id: 'tomato', name: 'Sour Tomato', line: '{n} tomatoes. No regrets.', score: (c) => at(c.tomatoes, 2) },
  { id: 'sharp', name: 'Sharp Eye', line: '{n} percent on target. Show-off.', score: (c) => (c.shots >= 15 && c.hits / c.shots >= 0.45 ? (100 * c.hits) / c.shots : null) },
  { id: 'guardian', name: 'Guardian', line: 'Saved {n} hats from a terrible fate.', score: (c) => at(c.saved, 3) },
  { id: 'heads', name: 'Head Hunter', line: '{n} heads. Hats included.', score: (c) => at(c.heads, 3) },
  { id: 'courier', name: 'Courier', line: 'Delivered {n} hats. No tip.', score: (c) => at(c.banked, 5) },
  { id: 'popper', name: 'Hat Popper', line: '{n} hats off other heads.', score: (c) => at(c.popped, 8) },
  { id: 'barn', name: 'Barn Door', line: '{n} arrows for the royal gardener.', score: (c) => (c.shots >= 20 && c.hits / c.shots < 0.25 ? c.shots - c.hits : null) },
  { id: 'bald', name: 'Bald Eagle', line: '{n} seconds of fresh air.', score: (c) => at(c.baldTime, 20) },
  { id: 'phoenix', name: 'Boomerang', line: 'Came back {n} times.', score: (c) => at(c.downs, 6) },
  { id: 'cushion', name: 'Pincushion', line: 'Hit {n} times and still smiling.', score: (c) => at(c.taken, 8) },
  { id: 'bruiser', name: 'Heavy Weather', line: '{n} damage. With love.', score: (c) => at(c.damage, 300) },
  { id: 'donor', name: 'Generous Donor', line: 'Donated {n} hats to the needy.', score: (c) => at(c.lost, 1) },
  always('icon', 'Fashion Icon', 'That hat will be everywhere next summer.'),
  always('pies', 'Pie Inspector', 'Checked every pie. For safety.'),
  always('secret', 'Secret Weapon', 'Still secret.'),
  always('sights', 'Sightseer', 'Lovely castle, is it not?'),
  always('wave', 'Friend of the King', 'He waved. Probably at you.'),
  always('model', 'Hat Model', 'Stood very still. Very stylish.'),
  always('manners', 'Royal Manners', 'Said sorry after every arrow.'),
  always('sport', 'Good Sport', 'Came, saw, wore a hat.'),
];
export const AWARD = Object.fromEntries(AWARDS.map((a) => [a.id, a]));
