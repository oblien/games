// All text a player can read, except names and descriptions that live next to their numbers in the other data files. Owner: interface.
export const TEXT = {
  title: 'League of Football', tagline: 'Pass it. Charge it. Shoot before it blows.',
  loading: ['Rolling out the grass', 'Polishing the posts', 'Waking up the crowd', 'Inflating the ball. Carefully.'],
  tips: ['Three passes light the fuse. Then score, or run.', 'An overcharged goal counts double.', 'Steal the bomb and it is your problem.', 'Run through a fallen friend to help him up.', 'Let the shot go in the gold zone: PERFECT.', 'Sprint and tackle: that is a slide.', 'Hop over a slide and the ball gets warmer.'],
  /** Words of the shared menus, see STRINGS in shared/stage.js. */
  stage: { friends: 'PLAY WITH FRIENDS', solo: 'PRACTICE', how: 'How to play', start: 'KICK OFF', startAnyway: 'KICK OFF', readyUp: 'READY', choose: 'Choose your hero', hostAway: 'The referee tripped over the cable', hostAwaySub: 'The match goes on when the host is back', reconnectingSub: 'A bot plays for you until then', joiningSub: 'Your friends are warming up', rematch: 'REMATCH', rematchHost: 'REMATCH', lobby: 'Lobby', go: 'GO!' },
  charge: ['', 'WARM', 'HOT', 'OVERCHARGED'],
  buttons: { shoot: 'SHOOT', volley: 'VOLLEY', tackle: 'TACKLE', slide: 'SLIDE', pass: 'PASS', call: 'CALL', hop: 'HOP', leap: 'LEAP', jump: 'JUMP', dive: 'DIVE', punt: 'PUNT', throw: 'THROW', mash: 'MASH!', skill: 'SKILL', ult: 'ULT' },
  coach: {
    ours: 'GET OPEN', mine: 'PASS OR SHOOT', near: 'SHOOT!', theirs: 'WIN IT BACK', loose: 'GET THE BALL', hot: 'ONE MORE PASS', bomb: 'SHOOT IT!', theirBomb: 'STEAL THE BOMB', run: 'RUN AWAY!', ourBomb: 'GET CLEAR',
    looseBomb: 'KICK IT AWAY', guard: 'GUARD THE GOAL', dive: 'DIVE!', throw: 'THROW IT', kickoff: 'GET READY', goldenGoal: 'NEXT GOAL WINS',
  },
  prompts: {
    run: 'DRAG TO RUN', runKeys: '[WASD] TO RUN', runPad: 'LEFT STICK TO RUN', sprint: 'PUSH TO THE RIM: SPRINT', sprintKeys: '[Shift] TO SPRINT', shoot: 'TAP TO SHOOT', pass: 'PASS TO {name}', more: 'ONE MORE PASS', hop: 'HOP!',
    skill: 'TRY IT', power: 'HOLD = POWER', bend: 'STEER TO BEND', ult: 'ULT READY', tackle: 'TACKLE HIM',
    shootKeys: 'SHOOT', powerKeys: 'HOLD FOR POWER', // the key is drawn in front of these
  },
  events: {
    goal: 'GOAL', flux: 'FLUX GOAL', golden: 'GOLDEN GOAL', own: 'OWN GOAL', saved: 'SAVED', perfect: 'PERFECT', clash: 'FLUX CLASH', ankle: 'ANKLE BREAKER', overload: 'OVERLOAD', robbed: 'ROBBED', post: 'THE POST!',
    block: 'BLOCKED', bomb: 'BOMB STOLEN', wallPass: 'WALL PASS', crowd: 'THE CROWD GETS IMPATIENT', nice: 'NICE STEAL', wide: 'SO CLOSE',
  },
  /** Feed lines. {a} and {b} are names. */
  feed: { steal: 'robbed', slide: 'flattened', overload: 'blew up', alone: 'blew himself up', goal: 'scored', flux: 'scored a Flux goal', own: 'scored an own goal', save: 'saved', joined: 'jumped in', left: 'left', block: 'blocked', help: 'helped up', boost: 'took', friends: '{n} players' },
  status: {
    knocked: ['KNOCKED DOWN', 'A friend can help you up'], frozen: ['FROZEN', 'Mash any button!'], zapped: ['ZAPPED', 'Hold on'], lifted: ['IN THE AIR', 'SHOOT for a volley'], pancake: ['PANCAKE', 'Crawl to a friend'],
    auto: ['AUTOPILOT', 'Move to take over'],
  },
  phases: { warmup: 'WARM-UP', half: 'HALF-TIME', second: 'SECOND HALF', surge: 'SURGE', surgeSub: 'Ultimates load faster, the ball is always warm', goldenGoal: 'GOLDEN GOAL', goldenSub: 'Next goal wins. The goals are growing', emptyNets: 'EMPTY NETS', netsSub: 'Both Wardens storm forward', full: 'FULL TIME', first: 'KICK-OFF' },
  lobby: { warm: 'WARM UP', warmHint: 'Kick the ball while you wait', back: 'LOBBY', ready: 'READY', readyNow: 'READY!', start: 'KICK OFF', keeper: 'Be the Warden', keeperOn: 'You are the Warden', keeperBy: 'Warden: {name}', settings: 'Settings', series: 'Series {a} : {b}', names: 'New names' },
  intro: { vs: 'VS', the: 'THE' },
  half: { title: 'HALF-TIME', pick: 'Pick a boost', trail: 'You trail by {n}: one card more', wild: 'WILD', price: 'But', took: 'You took {card}', wait: 'Everybody can see what you get', others: 'Choices', walk: 'Second half coming up', keeper: 'Wardens rest at half-time', watch: 'They choose their boosts' },
  late: { title: '{team} NEEDS YOU', join: 'JUMP IN', as: 'as {hero}', watch: 'Just watch', keeper: 'as the Warden', watching: 'WATCHING', full: 'All places are taken', next: 'You play in the next match' },
  replay: { title: 'REPLAY', skip: 'SKIP', skipped: 'WAITING', best: 'BEST GOAL', again: 'Watch the best goal' },
  goal: { by: 'by {name}', pass: 'Pass: {names}', kmh: '{n} km/h', dist: 'from {n} m', plus: '+{n}' },
  results: { score: '{a} : {b}', best: 'BEST GOAL', closeBest: 'BACK', points: 'Points', goals: 'Goals', assists: 'Assists', steals: 'Steals', saves: 'Saves', passes: 'Passes', series: 'Series', career: 'Your career', combos: 'Combos' },
  settings: {
    title: 'Settings', camera: ['High camera', 'See more of the pitch'], left: ['Left-handed', 'Stick on the right, buttons on the left'], reduce: ['Reduce effects', 'No shake, no flashes'], coach: ['Coach line', 'One line of advice under the score'],
    keys: ['Controls', 'Classic: arrows, D shoot, S pass, F skill, Q ult'], keyValues: ['Mouse aim', 'Classic keys'], music: 'Music', sfx: 'Effects', prompts: ['Show the tips again', 'For the next two matches'],
  },
  career: { open: 'Career', combosTitle: 'COMBO BOOK', newCombo: 'New in your combo book: {name}', empty: 'Play a match and this fills up', title: 'CAREER', matches: 'Matches', wins: 'Wins', goals: 'Goals', flux: 'Flux goals', assists: 'Assists', saves: 'Saves', overloads: 'Blown up', longest: 'Longest goal', found: '{n} of {all} combos found', unknown: 'Not found yet' },
  how: [
    { icon: 'ball', title: 'Pass to charge', text: 'Every completed pass charges the ball. The third one lights the fuse.' },
    { icon: 'bomb', title: 'Score or blow up', text: 'An overcharged ball counts double for five seconds. Then it explodes.' },
    { icon: 'bolt', title: 'Steal, freeze, blink', text: 'Every hero has a skill and an ultimate. They work on friends, rivals and the ball.' },
  ],
  controls: { keys: '[WASD] Run  [Shift] Sprint  Left click: shoot, tackle  Right click: pass, call  [Space] Hop  [E] Skill  [Q] Ultimate', touch: 'Left thumb runs. Hold SHOOT for power, hold PASS for a lob, drag SKILL and ULT to aim.' },
  /** The wheel and keys 1 to 7. The place in the list is the id on the wire. `say` is what the others read. */
  emotes: [
    { id: 'here', say: 'HERE!', icon: 'flag' }, { id: 'shoot', say: 'SHOOT!', icon: 'target' }, { id: 'sorry', say: 'SORRY', icon: 'heart' }, { id: 'nice', say: 'NICE!', icon: 'star' },
    { id: 'haha', say: 'HAHA', icon: 'smile' }, { id: 'uhoh', say: 'UH-OH', icon: 'bomb' }, { id: 'dance', say: 'DANCE', icon: 'music' },
  ],
  call: 'HERE!', bomb: 'BOMB', ball: 'BALL', hostAway: 'THE REFEREE TRIPPED OVER THE CABLE', hostAwaySub: 'The match goes on when the host is back', auto: '(auto)', move: 'Move to take over', series: 'Series', bot: 'bot', you: 'You', facts: ['1-8 players', '5 minutes', 'bots fill in'],
};
/** fill('PASS TO {name}', { name: 'MIA' }) */
export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
