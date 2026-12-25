// MVP points, awards and combos. Owner: core.

export const POINTS = { goal: 100, fluxGoal: 150, golden: 50, assist: 70, chainPass: 30, steal: 25, pass: 8, ankle: 20, block: 30, save: 40, combo: 40, help: 15, ownGoal: -40, friendlyBlast: -20 };

/** Counters every body carries in `stats`. All start at 0. Keep the names: awards, results and the profile read them. */
export const STATS = ['points', 'goals', 'flux', 'assists', 'saves', 'passes', 'steals', 'ankles', 'blocks', 'blown', 'flat', 'shove', 'longest', 'posts', 'dribble', 'air', 'slides', 'missed', 'fooled', 'friendly', 'own', 'party', 'helped', 'touches', 'shots', 'combos'];
export const newStats = () => Object.fromEntries(STATS.map((k) => [k, 0]));

/** Everyone gets exactly one. `stat` decides, `min` is the least that makes sense, `text` may use {n}. Order breaks ties. */
export const AWARDS = [
  { id: 'bomb', title: 'HUMAN BOMB', stat: 'blown', min: 1, icon: 'bomb', text: 'Blown up {n} times' },
  { id: 'postman', title: 'POSTMAN', stat: 'passes', min: 3, icon: 'pass', text: '{n} passes delivered' },
  { id: 'pickpocket', title: 'PICKPOCKET', stat: 'steals', min: 2, icon: 'hand', text: '{n} balls stolen' },
  { id: 'wall', title: 'BRICK WALL', stat: 'blocks', min: 2, icon: 'shield', text: '{n} blocks and saves' },
  { id: 'ankles', title: 'ANKLE BREAKER', stat: 'ankles', min: 2, icon: 'swap', text: '{n} slides dodged' },
  { id: 'pancake', title: 'PANCAKE OF THE DAY', stat: 'flat', min: 4, icon: 'down', text: '{n} s on the grass' },
  { id: 'curling', title: 'CURLING CHAMPION', stat: 'shove', min: 4, icon: 'snow', text: 'Shoved a friend {n} m' },
  { id: 'distance', title: 'LONG DISTANCE CALL', stat: 'longest', min: 16, icon: 'aim', text: 'Goal from {n} m' },
  { id: 'posts', title: 'POST PAINTER', stat: 'posts', min: 1, icon: 'flag', text: 'Hit the post {n} times' },
  { id: 'hog', title: 'BALL HOG', stat: 'dribble', min: 4, icon: 'lock', text: '{n} s without passing' },
  { id: 'air', title: 'AIR TRAFFIC', stat: 'air', min: 5, icon: 'jump', text: '{n} s in the air' },
  { id: 'mower', title: 'LAWNMOWER', stat: 'missed', min: 2, icon: 'refresh', text: '{n} slides into nothing' },
  { id: 'fake', title: 'FAKE NEWS', stat: 'fooled', min: 1, icon: 'eye', text: 'Fell for {n} fakes' },
  { id: 'friendly', title: 'FRIENDLY FIRE', stat: 'friendly', min: 1, icon: 'fire', text: 'Blew up {n} friends' },
  { id: 'wrongWay', title: 'WRONG WAY', stat: 'own', min: 1, icon: 'swap', text: 'Own goal' },
  { id: 'pooper', title: 'PARTY POOPER', stat: 'party', min: 1, icon: 'x', text: 'Tackled a dancing scorer' },
  { id: 'angel', title: 'GUARDIAN ANGEL', stat: 'helped', min: 1, icon: 'heart', text: 'Helped {n} friends up' },
  { id: 'tour', title: 'SIGHTSEEING TOUR', stat: 'touches', min: 0, low: true, icon: 'flag', text: 'Nice weather, {n} touches' },
];

/** Shown as a banner, +POINTS.combo. Detected in sim/match.js or sim/powers. */
export const COMBOS = {
  fullHouse: { name: 'FULL HOUSE', text: 'Three elements in one bomb' },
  slamDunk: { name: 'SLAM DUNK', text: 'Volley from the sky' },
  pinball: { name: 'PINBALL', text: 'Off the wall and in' },
  bowling: { name: 'BOWLING', text: 'Two flat in one roll' },
  delivery: { name: 'SPECIAL DELIVERY', text: 'A rival, frozen, in the net' },
  demolition: { name: 'DEMOLITION', text: 'Goal out of the smoke' },
  magicTrick: { name: 'MAGIC TRICK', text: 'He dived for the fake' },
  horizon: { name: 'EVENT HORIZON', text: 'Out of the black hole' },
  paperPlane: { name: 'PAPER PLANE', text: 'Pancake with a tailwind' },
  tookOne: { name: 'TOOK ONE FOR THE TEAM', text: 'That was a bomb' },
};
