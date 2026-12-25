// Every word on screen that does not come from src/data. English, short, friendly. {x} is filled in by say().
export const say = (text, values = {}) => String(text).replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '');
export const plural = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many);
export const clock = (seconds) => {
  const s = Math.max(0, Math.ceil(seconds - 0.05));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};

export const T = {
  title: 'Archery', shout: 'Hats off!', tagline: 'Shoot rivals. Grab their hats. Bring them home.',
  // Menus
  play: 'Play now', friends: 'Play with friends', options: 'Match options', how: 'How to play', settings: 'Settings', back: 'Back',
  hero: 'Your hero', hat: 'Your hat', look: 'Outfit', trail: 'Arrow trail', tip: 'Hat tip', locked: 'Not yours yet', level: 'Lv {n}', wins: '{n} wins',
  mode: 'Game', map: 'Map', bestFor: 'Best for {n}', host: 'Host', you: 'You', bot: 'bot', ready: 'Ready', readyUp: 'Ready!', notReady: 'Not ready', start: 'Start', startNow: 'Start anyway', cancel: 'Stop',
  warmup: 'Warm up', warmupHint: 'Close this and play until it starts', lobby: 'Lobby', invite: 'Invite', shuffle: 'Mix teams', addBot: 'Add bot', joinSide: 'Join {team}', everyone: 'Everyone for himself',
  waitHost: '{name} starts the match', waitReady: 'Waiting for {names}', allReady: 'Everybody is ready', pickReady: 'Pick a hero, then press Ready', alone: 'Bots fill the empty places', startsIn: 'Starts in {n}', hostPicks: '{name} picks the game',
  readyCount: '{n} of {total} ready', fills: 'Bots fill in', vs: '{a} against {b}', hostOnly: 'Only the host can change this', noStorage: 'Your progress cannot be saved here',
  crowd: { 1: 'Alone? This one is great with bots', 2: 'Made for two', few: 'Best for 3 to 5', many: 'Best for 6 to 8' },
  // Match
  clickAim: 'Click to aim', paused: 'Take your time. Click to go on', target: 'First to {n}', lastCall: 'Last call', lastCallSub: 'Both stands are open. Bank fast!', overtime: 'Overtime', overtimeSub: 'Next hat banked wins', bell: "Time's up!",
  hatsOn: 'Hats on!', round: 'Round {n}', lastRound: 'Last round', stake: '{n} at stake', stakeAll: 'Everything at stake', fight: 'Fight!', oneHit: 'One hit wins', roundWon: '{team} takes the round', roundDraw: 'Nobody wins this one', youWin: 'Round won!', youLose: 'Round lost',
  event: 'Event {n} of 4', finale: 'The finale', podium: 'Hats for everyone', yourSide: 'You are {team}', ours: 'Ours', theirs: 'Theirs', rob: 'Rob it', crown: 'Crown', keep: 'The keep',
  bridge: 'The bridge is falling!', robbery: 'Robbery!', robberySub: 'Somebody is at our stand', banked: '{n} banked', saved: 'Saved', dodged: 'Dodged', headshot: 'Headshot', hatsOff: '{n} hats off!', doubleKo: 'Double K.O.', fell: 'fell into the river',
  pie: 'Pie! +{n}', crate: 'Borrowed: {name}', nice: 'Nice hat', dropped: '{name} dropped in', takeover: 'You are in for {name}', left: '{name} left. A bot plays on', newHost: 'New referee: {name}',
  // Defeated and hecklers
  gotYou: '{name} got you', fellTitle: 'Down you go', ownGoal: 'That was your own arrow', wearing: '{name} is wearing your {hat}', floor: 'Your {hat} is lying around', lost: '{n} lost', backIn: 'Back in {n}', nextRound: 'Back next round', change: 'Change hero', changeKeys: 'Keys 1 to 8', changed: 'You come back as {name}',
  out: 'You are out', outSub: 'Throw something!', throw: 'Throw', boo: 'Boo', cheer: 'Cheer',
  // Results
  won: '{name} wins', draw: 'A royal draw', winBack: 'Win my hat back', defend: 'Defend my hats', again: 'Once more', toLobby: 'Lobby', details: 'Details', hideDetails: 'Awards', votes: '{n} of {total} want more', next: 'Next: {mode}', closing: 'Lobby in {n}',
  why: { target: 'Reached the target', time: 'Most hats at the bell', bald: 'Took every hat', draw: 'Nobody could decide it', overtime: 'With the very last hat', hats: 'Most hats', defeats: 'Most defeats' },
  xp: '+{n} XP', levelUp: 'Level {n}!', stitch: '{hat}: {n} of {m} stitches', gotHat: 'New hat: {hat}!', unlocked: 'New: {name}', leaves: 'Your bald friend remembers this.',
  board: { name: 'Archer', defeats: 'Defeats', downs: 'Downs', banked: 'Banked', robbed: 'Robbed', saved: 'Saved', heads: 'Heads', hats: 'Hats' },
  // Buttons on the phone
  btn: { fire: 'Fire', roll: 'Roll', special: 'Special', ult: 'Ultimate', tip: 'Tip' },
  set: { sensitivity: 'Aim speed', leftHanded: 'Left-handed', leftHint: 'Swaps both thumbs', shake: 'Screen shake', hints: 'Hints', hintsHint: 'Small tips while you play' },
};

/** Trails and tip styles by id. Levels: DESIGN.md section 9. */
export const TRAILS = [
  { id: '', name: 'Plain', level: 1 }, { id: 'comet', name: 'Comet', level: 3 }, { id: 'petals', name: 'Petals', level: 10 }, { id: 'confetti', name: 'Confetti', level: 18 },
];
export const TIPS = [{ id: '', name: 'Quick tip', level: 1 }, { id: 'bow', name: 'Grand Bow', level: 12 }, { id: 'juggler', name: 'Juggler', level: 25 }];
export const LOOKS = [{ id: 0, name: 'First', level: 1 }, { id: 1, name: 'Second', level: 2 }, { id: 2, name: 'Third', level: 7 }];
/** Things that come with a level and need no choice. */
export const LEVEL_GIFTS = { 2: 'a second look for every hero', 3: 'the Comet trail', 5: 'the Flight Mantle', 7: 'a third look for every hero', 10: 'the Petals trail', 12: 'the Grand Bow', 15: 'the Solar Halo', 18: 'the Confetti trail', 20: 'the Sovereign outfit', 25: 'the Juggler', 30: 'the Royal Crown' };

export const HOW = [
  { icon: 'bow', title: 'Hold. Aim. Let go.', text: 'A full draw hits hardest. Aim for the head: it doubles the damage and pops the top hat.', keys: 'Hold [Left mouse], let go to shoot', touch: 'Hold FIRE, slide to aim, let go' },
  { icon: 'hat', title: 'Grab their hats', text: 'Defeated rivals burst into hats. Run over them and they pile up on your head, for everybody to see.', keys: '[W] [A] [S] [D] to run, [Space] to roll', touch: 'Left thumb runs, ROLL dodges' },
  { icon: 'home', title: 'Take them home', text: 'Stand in your ring and the hats fly to your stand. Only hats on the stand count.', keys: 'Follow the crest at the edge of the screen', touch: 'Follow the crest at the edge of the screen' },
  { icon: 'bell', title: 'Rob the leaders', text: 'The stand of the team in the lead is open. Sneak in and take their hats back.', keys: '[E] special arrow, [Q] ultimate', touch: 'Two round buttons: special and ultimate' },
];

export const TIPS_LOADING = ['Shoot through the tower and every hat above the hole comes off.', 'Roll with five hats and one falls off. Everybody will see it.', 'Let go the moment the ring turns gold.', 'Out of the round? The tomatoes are on the house.', 'Lightning prefers tall towers.'];
export const EMOTES = ['laugh', 'wow', 'angry', 'love'];
