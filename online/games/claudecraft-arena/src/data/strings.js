// Every sentence a player can read, except names and texts that live next to their numbers in the other data files.
/** One place to rename the game (also onvo.json). Fallback agreed in DESIGN.md: 'Tuskgard Arena'. */
export const TITLE = 'ClaudeCraft Arena';
export const TAGLINE = 'Mark. Smash. Cluck.';
export const TEXT = {
  title: { solo: 'Fight bots', friends: 'Play with friends', how: 'How to play', hats: 'Hats', settings: 'Settings', meta: ['1 to 8 players', '5 classes', 'Rounds of a minute'], level: 'Level {n}' },
  loading: ['A yellow ring means: hush it.', 'Smash a friend\'s mark for almost double damage.', 'Fallen? You are a chicken now. Peck people.', 'Flex near an enemy. If you dare.', 'Knock people into spiky things.', 'Eggs are slippery for everybody.'],
  opening: 'The gate opens',
  how: [
    { title: 'Mark and Smash', text: 'Mark an enemy. When a friend smashes the mark, it hurts nearly twice as much.', icon: 'mark' },
    { title: 'Hush!', text: 'A yellow ring at somebody\'s feet is a Big One. Press Hush before it is full.', icon: 'hush' },
    { title: 'Dash and Break Free', text: 'Dash in or out. When you are stunned, the same button sets you free.', icon: 'dash' },
    { title: 'Down is not out', text: 'You come back as a chicken. Peck, lay slippery eggs, be a nuisance.', icon: 'chicken' },
  ],
  howNext: 'Next', howDone: 'Let me at them',
  lobby: {
    ready: 'READY', isReady: 'Ready!', start: 'FIGHT!', startNow: 'Start now', cancel: 'Stop', invite: 'Invite', friends: 'Play with friends', back: 'Back', join: 'Join', swap: 'Swap side', you: 'You', host: 'Host', bot: 'Bot', away: 'Away',
    rules: 'Rules', hostPicks: '{name} picks the rules', youPick: 'You pick the rules', everyone: 'All fighters', botsFill: 'Bots fill the empty places', addBot: 'Add bot', shuffle: 'Mix teams', empty: 'Nobody yet',
    waitReady: 'Waiting for {names}', waitHost: 'Waiting for {name}', allReady: 'Everybody is ready', pressReady: 'Pick a fighter, then READY', starting: 'The gate opens in {n}', solo: 'Pick a fighter, then FIGHT', closed: 'Close',
    difficulty: { Easy: 'Easy', Medium: 'Medium', Hard: 'Hard' }, tapAbility: 'Tap an ability', night: 'Tonight', cooldown: '{n} s', passive: 'Always on', strike: 'Hold it. With a thumb it runs by itself.', late: 'A fight is on. You join as a chicken.',
  },
  buttons: { strike: 'Strike', mark: 'Mark', smash: 'Smash', big: 'Big One', dash: 'Dash', hush: 'Hush', ult: 'Ultimate', flex: 'Flex', break: 'Break free', peck: 'Peck', egg: 'Egg', flutter: 'Flutter', bawk: 'Bawk', say: 'Say' },
  // At most 6 words each: [keyboard and mouse, touch]
  hints: {
    move: ['Move with [WASD]', 'Left thumb moves you'], strike: ['Hold left mouse to strike', 'You strike by yourself'], mark: ['Press [E]: mark them', 'Tap MARK'], smash: ['Now SMASH the mark', 'Now SMASH the mark'],
    hush: ['Yellow ring! Press [F]', 'Yellow ring! Tap HUSH'], dash: ['[Space] dashes', 'DASH gets you out'], break: ['Stunned! [Space] breaks free', 'Stunned! Tap to break free'], ult: ['Full Hype! Press [R]', 'Full Hype! Tap the fire'],
    flex: ['Hold [T] to flex', 'Hold the crown to flex'], chicken: ['Bawk. Now peck people.', 'Bawk. Now peck people.'], fire: ['The arena burns. Go inside!', 'The arena burns. Go inside!'], ring: ['Stand in the stone circle', 'Stand in the stone circle'],
  },
  call: {
    round: 'ROUND {n}', ready: 'Get ready', fight: 'FIGHT!', roundWon: '{team} takes the round', roundLost: '{team} takes the round', roundName: '{name} takes the round', draw: 'Everybody fell', match: '{team} WINS', matchName: '{name} WINS',
    burn: 'THE ARENA BURNS', burnSub: 'Get to the middle', dampen: 'Healing fades', barrels: 'BARREL RUN', roar: 'THE LION ROARS', drumstick: 'Free food!', eggs: 'IT RAINS EGGS', last: 'Last one standing', sudden: 'SUDDEN CLUCK', overtime: 'OVERTIME',
    stolen: 'STOLEN!', dethroned: 'DETHRONED!', king: '{name} IS KING', kingYou: 'YOU ARE KING', pecked: 'PECKED TO DEATH', hushed: 'HUSHED by {name}', hushedYou: 'HUSHED!', embarrassing: 'EMBARRASSING!', boo: 'BOOO!',
    takedown: 'TAKEDOWN', fallen: 'You fell', fallenSub: 'by {name}', ringMoves: 'The ring moves', goal: '{name} SCORES', stoleHype: '{name} stole {n} Hype', youStole: '+{n} Hype from {name}', immune: 'Immune', shield: 'Blocked', free: 'FREE!', slip: 'SLIP!', barreled: 'BARRELED!', bot: 'A bot fills in for {name}', person: '{name} is back',
  },
  hud: { toGoal: 'First to {n}', inRing: 'You hold the ring', contested: 'Contested', ringTo: '{n} m', hold: 'Hold the ring', clickToFight: 'Click to fight', watching: 'Watching {name}', nextRound: 'You fight in the next round', hatching: 'Hatching', noHeal: 'Healing -{n}%', king: 'King' },
  draft: { title: 'Pick a boon', behind: 'You are behind: one card extra', took: '{name} took {boon}', wait: 'Waiting for the others', yours: 'Yours', watch: 'The others pick a boon' },
  results: {
    win: '{team} wins the night {score}', ffa: '{name} is king', again: 'Rematch', want: 'You want a rematch', lobby: 'Change things', lead: '{name} leads the night {score}', tied: 'The night is tied {score}', votes: '{n} of {total} want a rematch',
    columns: { takedowns: 'Downs', falls: 'Falls', damage: 'Damage', healing: 'Healing', combos: 'Combos', fame: 'Fame' }, fame: '+{n} Fame', level: 'Level {n}', toNext: '{n} to go', unlocked: 'New hat: {name}', wear: 'Put it on', back: 'Lobby in {n}', next: 'Next match in {n}', hats: 'Hats',
  },
  hats: { title: 'Hats', text: 'On your chicken and on your fighter.', locked: 'Level {n}' },
  net: { filled: '{bot} fills in for {name}', back: '{name} is back', late: 'You hatch as a chicken. Peck!', waiting: 'Waiting for the arena master' },
  settings: { title: 'Settings', shake: 'Camera shake', flashes: 'Fewer flashes', text: 'Big text', autoStrike: 'Strike by itself', music: 'Music', effects: 'Effects', done: 'Done' },
};
export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
