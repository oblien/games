// Every sentence of the HUD and the menus in one place. Short, friendly, no jargon. Names and numbers come from src/sim/data.js.
export const TEXT = {
  tagline: 'Hold your gate. Steal their sheep.',
  friends: 'Play with friends', solo: 'Practice with bots', how: 'How it works', invite: 'Invite', back: 'Back',
  start: 'Start the feud', startCamp: 'To the gate!', ready: "I'm ready", isReady: 'Ready', cancel: 'Wait', waiting: 'Waiting for ', hostStarts: ' starts the battle',
  taken: 'taken', join: 'Join', yours: 'You', bot: 'Bot', fill: 'A bot fills in', shuffle: 'Mix the teams', only: 'Only the host can change this', vote: 'Your wish is marked. The host decides',
  build: 'Build', notEnough: 'Not enough gold', short: ' short', yourTrade: 'Your trade', perWave: ' per wave', half: 'Half price', closed: 'Closed',
  level: ['', 'I', 'II', 'III'], upgrade: 'Level ', drill: 'Drill ', drillText: '+10% power', full: 'Fully drilled', choose: 'Choose how it ends', sell: 'Sell', sure: 'Sure?', cheer: 'Cheer', bond: 'Bond', rally: 'Rally', first: 'Hits first', strong: 'Hits strongest',
  bondPick: 'Tap the partner building', rallyPick: 'Tap the road', aimAid: 'Where do they land?', aimSlide: 'Where do the rocks fall?', aimSkill: 'Point at a spot', cancelAim: 'Tap again to cancel', shoo: 'Shoo!',
  barn: 'The Barn', barnText: 'Straw marches with the next wave. It pays you back every wave.', out: 'You send', in: 'Coming at you', nothing: 'Nothing yet', sheet: 'Under a sheet', lastSale: 'Last Sale: half price', roads: ['Any road', 'Road 1', 'Road 2'],
  give: 'Give 25', gave: ' gives 25 to ', asks: ' needs gold', hat: 'Ask friends', call: 'Next wave now', called: 'You want it now', watch: 'You are watching. You ride in with the next battle.',
  bell: 'Bell', wave: 'Wave ', buildTime: 'Build', nextPay: 'next', heads: ['Village', 'Name', 'Sheep', 'Straw', 'Sent', 'Points'],
  rematch: 'Rematch', rematchWish: 'You want more', lobby: 'Lobby', tally: 'Feuds won', nextIn: 'Back to the lobby in ', again: 'Next battle in ', points: 'points',
  locked: 'Hold the map before it', bossMap: 'Boss: ', starsText: ['Hold the gate', 'Keep 14 hearts', 'Lose no heart'],
};
/** What each hero's trade is good at: names of the two buildings */
export const tradeText = (buildings, trade) => buildings.filter((b) => b.trade === trade).map((b) => b.name).join(' + ');
/** 0:07, 1:32 */
export const clock = (s) => {
  const n = Math.max(0, Math.ceil(s - 0.001));
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
};
/** Cards of "How it works" for the title. Six pictures, one sentence each */
export const HOW = [
  { art: ['building', 0], title: 'Build', text: 'Tap a round stone on your road and pick a building.' },
  { art: ['unit', 'line'], title: 'Hold the gate', text: 'Straw men who reach your gate take hearts.' },
  { art: ['prank', 7], title: 'Steal sheep', text: 'Tap a sheep. Your hero runs and carries it home. Two points each.' },
  { art: ['unit', 'chief'], title: 'Send straw', text: 'The Barn sells straw men. They march on the neighbours and raise your pay.' },
  { art: ['prank', 0], title: 'Play pranks', text: 'When the ring is full you get a card. Goats on their roof, for example.' },
  { art: ['hero', 6], title: 'Win together', text: 'Hearts plus sheep when the last bell rings. Friends share gold, bonds and cheers.' },
];
/** Tips on the lobby floor, one at a time */
export const TIPS = [
  'A carried sheep counts for nobody. Shove the thief!', 'Two cheers at once make an Oro: the building works almost twice as fast.', 'A Decoy looks exactly like a Giant. Costs a fifth.', 'Everything you buy in the Barn raises your pay for the whole battle.',
  'Throw a sheep to a friend across the river. Yes, really.', 'Tie two buildings together and each gets the gift of the other.', 'Somebody behind by six points draws the nastier pranks.', 'A friend next to a sleeping hero wakes him up.', 'Only one Rockfall for the whole side. Ask first.', 'Goats leave when you tap the roof three times.',
];
