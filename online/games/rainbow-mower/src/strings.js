// Every text a player can read that is not in content.js. Short, friendly, no developer words. OWNER: ui.
export const T = {
  title: 'Rainbow Mower',
  tagline: 'Turf war on lawnmowers',

  // title
  play: 'Play',
  garden: 'Big Garden',
  friends: 'Play with friends',
  custom: 'Set up a match',
  looks: 'Looks',
  settings: 'Settings',
  level: (n) => 'Level ' + n,
  xp: (have, need) => have + ' / ' + need + ' XP',
  maxLevel: 'Top level!',
  back: 'Back',
  close: 'Close',
  menu: 'Menu',

  // lobby
  hostPicks: (name) => (name ? name + ' picks the match' : 'The host picks the match'),
  invite: 'Invite',
  ready: 'Ready',
  notReady: 'Not ready',
  waiting: 'Waiting for the host',
  start: 'Start',
  startAll: 'Everyone is ready!',
  you: 'You',
  bot: 'Bot',
  seat: 'Free',
  colour: 'Colour',
  team: 'Switch side',
  mower: 'Mower',
  gardener: 'Gardener',
  hat: 'Hat',
  saw: 'Saw',
  horn: 'Horn',
  clip: 'Clippings',
  badge: 'Title',
  noTitle: 'No title',
  unlocks: (n) => 'Unlocks at level ' + n,
  stats: { speed: 'Speed', saw: 'Saw', pack: 'Pack', mass: 'Weight' },
  boostIs: 'BOOST: ',
  gardenNote: 'Speed, saw and pack come from the crew here',
  options: { arena: 'Garden', bots: 'Bots', skill: 'Bot skill', length: 'Length', hard: 'Difficulty' },
  practice: 'Drive around while you wait',
  whoWon: (n) => (n === 1 ? '1 win' : n + ' wins'),

  // countdown and arrival
  youAre: (word) => 'YOU ARE ' + word,
  mow: 'MOW!',
  paint: (word) => 'Paint the lawn ' + word,
  defend: (word) => 'Fill the garden with ' + word,
  together: 'Mow it all before the Mayor arrives',
  tookOver: (name, share, bales) => (name ? 'You drive for ' + name + ' now. ' : 'You took over a bot. ') + share + '% lawn, ' + bales + (bales === 1 ? ' bale' : ' bales') + '. Go!',
  joinedGarden: 'The crew is already mowing. Help them!',
  watching: (name) => 'Watching ' + name,
  nextRound: 'You are in next round',

  // round
  place: (n) => n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'),
  boost: 'BOOST',
  item: 'ITEM',
  honk: 'Honk',
  sell: 'SELL',
  full: 'FULL! SELL IT',
  secret: '??',
  secretBar: 'Who is winning?',
  pickOne: 'Pick one!',
  combo: ['NICE!', 'GREAT!', 'AWESOME!', 'ON FIRE!'],
  frenzy: 'RAINBOW FRENZY!',
  gold: 'GOLD',
  goose: 'GOOSE',
  goTo: { stall: 'SELL', gold: 'GOLD', shop: 'WORKSHOP', gate: 'NEXT BED', goose: 'GOOSE', egg: 'EGG', bramble: 'BRAMBLE' },
  metres: (n) => n + ' m',
  fenceIn: (n) => 'Fence falls in ' + n,
  autopilot: 'Autopilot is driving. Touch to take over',

  // big callouts, DESIGN 6.8
  call: {
    loop: 'LOOP!', looped: (n) => 'LOOPED BY ' + n + '!', rear: 'REAR-ENDED!', clang: 'CLANG!', golden: 'GOLDEN GRASS!', goldSoon: 'GOLD IS COMING!', rent: 'RENT DAY!', hunted: "HONK! IT'S AFTER YOU",
    passed: 'PASS THE GOOSE!', bitten: 'BITTEN!', egg: 'GOLDEN EGG!', onFire: (n) => n + ' IS ON FIRE', rush: 'RAINBOW RUSH!', rushSub: 'Last 30 seconds', revenge: 'REVENGE!', sweep: 'CLEAN SWEEP!', twang: 'TWANG!', blocked: 'BLOCKED!',
    robbed: (n) => n + ' ROBBED YOU!', rammed: (n) => 'BAM! ' + n, fence: 'THE FENCE IS DOWN!', whistle: 'TIME!', boom: 'BOOM!', rocket: 'ROCKET START!', power: 'NEEDS POWER', caught: 'GOT IT BACK!', moleRob: 'STOP THAT MOLE!',
    gate: (name) => name.toUpperCase() + ' IS OPEN!', done: 'ALL MOWN!', bramble: 'OLD BRAMBLE WAKES UP!', sneeze: 'ACHOO!', popped: 'BRAMBLE POPPED!', time: (n) => '+' + n + ' SECONDS', star: 'STAR!', weed: 'A WEED HEART!', molehill: 'MOLEHILL!',
    arena: { sprinklers: ['SPRINKLERS!', 'Four corners grow back'], ducks: ['DUCK CROSSING!', 'Bump one and meet the goose'], golf: ['FORE!', 'Watch the shadows'], stampede: ['STAMPEDE!', 'Sheep love your lawn'], blizzard: ['BLIZZARD!', 'The ice grows'], river: ['LAVA RIVER!', 'Golden banks afterwards'] },
  },
  bales: (n) => (n === 1 ? '1 bale' : n + ' bales'),
  lost: (n) => '-' + n + (n === 1 ? ' bale' : ' bales'),

  // feed: left and right are names, the middle says what happened
  feed: { robbed: 'robbed', looped: 'looped', loop: (n) => 'LOOP! +' + n + '%', frenzy: 'RAINBOW FRENZY!', bitten: 'was bitten', passed: 'passed the goose to', joined: 'joined', left: 'left. A bot drives', took: 'took over a bot', auto: 'is on autopilot', bought: 'bought', egg: 'The goose laid a golden egg', weed: 'Weed heart popped', mole: 'caught the mole', upgrade: 'New for everyone:' },

  // feud
  feud: { round: (n) => 'Round ' + n, draftYours: 'Pick a card for your side', draftTheirs: (n) => n + ' picks a card', draftBot: (n) => n + ' pick a card', keep: 'It lasts for the whole match', taken: (team, card) => team + ' took ' + card, won: (n) => n + ' wins the round', draw: 'A draw!', yours: 'Yours' },

  // garden
  crew: { till: 'Crew money', shop: 'Workshop', shopHint: 'One buys, everyone gets it', buy: 'Buy', max: 'MAX', need: (n) => n + ' more', level: (n) => 'Lv ' + n, bed: (name, n) => name + ' ' + n + '%', all: (n) => n + '% mown', time: 'Mayor arrives', broke: 'Not enough money' },

  // hints of the first minute, at most six words each
  hints: { drive: 'Drag to drive', driveKeys: '[W][A][S][D] to drive', paint: (word) => 'Paint the lawn ' + word, sell: 'Pack full? SELL', boost: 'Tap BOOST to rob rivals', boostKeys: '[Space] BOOST robs rivals', loop: 'Close a ring, keep the inside', goose: 'Goose! Bump someone to pass it' },

  // results
  res: { wins: (n) => n + ' WINS!', youWin: 'YOU WIN!', teamWins: (n) => n.toUpperCase() + ' WINS!', count: 'Counting the lawn', award: 'Your award', robbed: (n) => n + ' robbed you most.', revenge: 'REVENGE is on!', clean: 'Nobody robbed you. Smooth!', next: 'Next garden', votes: 'Tap to vote', again: 'Rematch', inIt: 'You are in!', again2: 'Play again', lobby: 'Lobby', retry: 'Try again', soClose: 'So close!', done: 'The Mayor is impressed!', draw: 'IT IS A DRAW!', levelUp: 'LEVEL UP!', unlocked: (n) => 'New: ' + n, xp: (n) => '+' + n + ' XP', best: 'New best loop!', crew: 'The crew', lawn: 'lawn', nextIn: (n) => 'Next round in ' + n },

  // settings
  set: {
    shake: ['Camera shake', 'Bumps and booms move the camera'],
    motion: ['Full motion', 'Turn off for calmer screens'],
    patterns: ['Stronger patterns', 'Easier to tell the colours apart'],
    left: ['Left-handed', 'Buttons move to the left thumb'],
  },

  // connection and storage
  notSaved: 'Progress is not saved right now',
  hostLeft: 'The host left, the room is closed. Your progress is safe.',
  kicked: 'You left the room',
  oops: 'That did not work',
};
