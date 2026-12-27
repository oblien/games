// Every word the players read, in English and in Egyptian Arabic (the way people talk in Cairo, not the written language).
const T = {
  title: ['Domino Buddies', 'دومينو الصحاب'],
  online: ['Play online', 'العب أونلاين'], onlineInfo: ['Real people only: 2, 3 or 4 players', 'ناس بجد بس: 2 أو 3 أو 4 لعيبة'], onlyOnvo: ['Open the game on ONVO to play online.', 'افتح اللعبة من على ONVO عشان تلعب أونلاين.'],
  steps: [['Open a table', 'Invite your friends', 'Play!'], ['افتح ترابيزة', 'اعزم صحابك', 'العبوا!']],
  // The lobby: one simple question after the other
  how: ['How do you want to play?', 'عايزين تلعبوا إزاي؟'], alone: ['Everyone alone', 'كل واحد لوحده'], aloneInfo: ['2, 3 or 4 players', '2 أو 3 أو 4 لعيبة'], teams: ['Two against two', 'اتنين ضد اتنين'], teamsInfo: ['You and a friend · 4 players', 'إنت وصاحبك · 4 لعيبة'],
  people: ['Who is playing?', 'مين بيلعب؟'], pickTitle: ['Choose your friend', 'اختار صاحبك'], pairHow: ['Tap “{b}” under the one you want on your team', 'دوس «{b}» تحت اللي عايزه في فريقك'], pairAlone: ['Invite your friends first. Then choose who plays with you', 'اعزم صحابك الأول، وبعدين اختار مين يلعب معاك'], pairNow: ['You and {name} are one team.', 'إنت و{name} فريق واحد.'], pairOther: ['Somebody else? Tap “{b}”', 'عايز حد تاني؟ دوس «{b}»'],
  myTeam: ['Your team', 'فريقك'], otherTeam: ['The other team', 'الفريق التاني'], playWith: ['Team up', 'العب معايا'], pickPartner: ['Play together with {name}', 'العب مع {name}'], withYou: ['with you', 'معاك'], pickFriend: ['Your friend?', 'مين صاحبك؟'],
  goal: ['Who wins? The first one to get', 'مين يكسب؟ أول واحد يجمّع'], goalTeam: ['Who wins? The first team to get', 'مين يكسب؟ أول فريق يجمّع'], points: ['points', 'نقطة'], short: ['short game', 'لعبة قصيرة'], middle: ['medium', 'متوسطة'], long: ['long game', 'لعبة طويلة'], pointsHow: ['You get points every time you win a round', 'بتاخد نقط كل مرة تكسب جولة'],
  goalLine: ['First to get {n} points wins', 'أول واحد يجمّع {n} نقطة يكسب'], goalLineTeam: ['First team to get {n} points wins', 'أول فريق يجمّع {n} نقطة يكسب'],
  theGame: ['This game', 'اللعبة دي'], stuck: ['What if none of your pieces fits?', 'ولو مفيش معاك حتة تركب؟'], drawWay: ['Take from the pile', 'اسحب من الكوم'], drawWayInfo: ['until you get one that fits', 'لحد ما تلاقي حتة تركب'], blockWay: ['Skip your turn', 'دورك يعدّي'], blockWayInfo: ['nobody takes any pieces', 'ومحدش بيسحب خالص'],
  drawLine: ['Nothing fits? Take from the pile', 'مفيش حتة تركب؟ اسحب من الكوم'], blockLine: ['Nothing fits? You skip your turn', 'مفيش حتة تركب؟ دورك يعدّي'],
  need: [['', 'One more player is missing', 'Two more players are missing', 'Three more players are missing'], ['', 'لسه ناقص لاعب واحد', 'لسه ناقص اتنين', 'لسه ناقص تلاتة']],
  waitHost: ['Waiting for {name} to start', 'مستنيين {name} يبدأ'], startRoom: ['Start', 'يلا نبدأ'], empty: ['Free', 'فاضي'], invite: ['Invite friends', 'اعزم صحابك'], inviteShort: ['Invite', 'اعزم'], toLobby: ['Change the game', 'غيّر اللعبة'],
  style: ['Style', 'الشكل'], rules: ['How to play', 'إزاي ألعب؟'], sound: ['Sound', 'الصوت'], language: ['مصري', 'English'], menu: ['Menu', 'القايمة'], close: ['Close', 'اقفل'], back: ['Back to the game', 'ارجع للعبة'], home: ['Home', 'البداية'],
  you: ['You', 'إنت'], yourBuddy: ['Your character', 'شخصيتك'], tiles: ['Pieces', 'شكل الحتت'], table: ['Table', 'الترابيزة'],
  boneyard: ['Pile', 'الكوم'], round: ['Round {n}', 'الجولة {n}'],
  yourTurn: ['Your turn!', 'دورك!'], firstTurn: ['Your turn! Tap a bright piece', 'دورك! دوس على حتة منوّرة'], turnOf: ["{name}'s turn", 'دور {name}'], mustStart: ['You start! Tap your {t}', 'إنت اللي هتبدأ! دوس على {t}'], pickEnd: ['Tap the side you want', 'دوس على الناحية اللي عايزها'], drawNow: ['Nothing fits. Take a piece from the middle', 'مفيش حتة تركب. خد حتة من اللي في النص'], noFit: ['This piece does not fit', 'الحتة دي مش بتركب'], wait: ['Wait for your turn', 'استنى دورك'], passing: ['Nothing fits: your turn is skipped', 'مفيش حتة تركب: دورك عدّى'],
  pass: ['Skip!', 'باص!'],
  roundWon: ['{name} wins the round', '{name} كسب الجولة'], youRound: ['You win the round!', 'كسبت الجولة!'], teamRound: ['Your team wins the round!', 'فريقك كسب الجولة!'], otherRound: ['The other team wins the round', 'الفريق التاني كسب الجولة'], tie: ['It is a tie', 'تعادل'], blocked: ['Nobody could play any more. The fewest points in hand win.', 'محدش عارف يلعب. اللي فاضل معاه أقل نقط يكسب.'], tieInfo: ['Nobody could play any more, and the points in hand are equal.', 'محدش عارف يلعب، والنقط اللي في الإيد طلعت متساوية.'], out: ['No pieces left!', 'خلّص كل الحتت!'],
  with: ['You and {name} are one team', 'إنت و{name} فريق واحد'], gain: ['+{p}: what the others had left', '+{p}: كل اللي فضل مع الباقيين'], gainBlocked: ['+{p}: what the others hold more', '+{p}: الفرق بينه وبين الباقيين'], ofGoal: ['of {n} points', 'من {n} نقطة'],
  matchWon: ['{name} wins!', '{name} كسب!'], youWon: ['You win!', 'مبروك، كسبت!'], teamWon: ['Your team wins!', 'مبروك، فريقك كسب!'], otherWon: ['The other team wins', 'الفريق التاني كسب'],
  next: ['Next round', 'الجولة الجاية'], again: ['Play again', 'العب تاني'], nextIn: ['Next round in {n}', 'الجولة الجاية بعد {n}'],
  streak: ['{n} wins in a row', '{n} مرات كسبان ورا بعض'], wins: ['Games won: {n}', 'مرات المكسب: {n}'],
  waitOne: ['{name} left the table', '{name} ساب الترابيزة'], waitMany: ['The others left the table', 'الباقيين سابوا الترابيزة'], waitInfo: ['Everything stays as it is. The game goes on as soon as somebody is back.', 'كل حاجة زي ما هي. اللعبة هتكمل أول ما حد يرجع.'], timeUp: ['Time is up: we played for you', 'الوقت خلص: لعبنا مكانك'],
  joining: ['Joining the table…', 'بندخّلك على الترابيزة…'], reconnecting: ['Connection lost. Coming back…', 'النت قطع. بنرجّعك تاني…'], hostAway: ['Waiting for the host to come back…', 'مستنيين صاحب الترابيزة يرجع…'], watching: ['You are watching. You can join in the next round.', 'إنت بتتفرج دلوقتي. هتلعب من الجولة الجاية.'], watchFull: ['You are watching. You can play in the next game.', 'إنت بتتفرج دلوقتي. هتلعب في اللعبة الجاية.'], came: ['{name} sits down', '{name} قعد على الترابيزة'], went: ['{name} left', '{name} مشي'], endForAll: ['End the game for everyone', 'انهي اللعبة للكل'],
  react: ['Reactions', 'تعبيرات'], talk: ['Say something', 'قول حاجة'], throwAt: ['Throw at', 'ارمي على'],
  phrases: [['Good game!', 'Nice one!', 'Hurry up, my tea is getting cold!', 'Oh no…', 'I saw that coming!', 'Who shuffled this?!', 'Easy!', 'Thank you!'], ['لعبة حلوة!', 'جامدة!', 'يلا بسرعة، الشاي بيبرد!', 'يا ساتر…', 'كنت عارف!', 'مين اللي لخبط الدومينو ده؟!', 'سهلة!', 'تسلم!']],
  // How to play, one picture and one or two short sentences each
  howTo: [[
    ['Same number on same number', 'Put a piece next to one with the same number. The line has two ends, and you can use either.'],
    ['Nothing fits?', 'Take a piece from the pile until one fits. If you chose “skip your turn”, the next player goes on.'],
    ['Be the first to finish', 'The first one without pieces wins the round and gets the points that the others still hold. Every dot is one point.'],
    ['Collect the points', 'Then the next round starts. The first one to get 50 points wins the game. Before you start you can also choose 100 or 150.'],
    ['Nobody can play?', 'Then the round is over. The one with the fewest points in hand wins it.'],
    ['Two against two', 'Your friend sits across from you, and you collect the points together.'],
  ], [
    ['الرقم على اللي زيه', 'حط الحتة جنب حتة عليها نفس الرقم. الخط ليه طرفين، والعب على أي طرف فيهم.'],
    ['مفيش حتة تركب؟', 'اسحب من الكوم لحد ما تلاقي حتة تركب. ولو اخترتوا «دورك يعدّي»، اللي بعدك يلعب على طول.'],
    ['خلّص الأول', 'أول واحد يخلّص كل حتته يكسب الجولة، وياخد النقط اللي لسه مع الباقيين. كل نقطة مرسومة بنقطة.'],
    ['اجمع النقط', 'بعدها تبدأ جولة جديدة. أول واحد يجمّع 50 نقطة يكسب اللعبة. وقبل ما تبدأوا تقدروا تختاروا 100 أو 150.'],
    ['محدش عارف يلعب؟', 'الجولة تخلص، واللي فاضل معاه أقل نقط هو اللي يكسبها.'],
    ['اتنين ضد اتنين', 'صاحبك بيقعد قصادك، والنقط بتاعتكم بتتجمع سوا.'],
  ]],
  extra: [['Good to know', 'If a piece fits, you have to play.', 'In the first round the biggest double (the same number twice) starts. After that, the last winner starts.', 'Two players get 7 pieces each, three or four players get 5. With “skip your turn” everybody gets 7.', 'When nobody can play, the winner’s own points are taken off. If it is equal, nobody gets points.'],
    ['معلومات تفيدك', 'لو معاك حتة تركب، لازم تلعب.', 'أول جولة يبدأها أكبر دبل (رقمين زي بعض). بعد كده يبدأ اللي كسب آخر جولة.', 'لو اتنين بيلعبوا، كل واحد ياخد 7 حتت. لو تلاتة أو أربعة، كل واحد ياخد 5. وفي «دورك يعدّي» الكل ياخد 7.', 'لما محدش يعرف يلعب، بنطرح النقط اللي مع الكسبان نفسه. ولو متساويين، محدش ياخد نقط.']],
};
const NAMES = {
  tiles: { ivory: ['Ivory', 'عاج'], onyx: ['Onyx & gold', 'أسود ودهب'], marble: ['Marble', 'رخام'], jade: ['Jade', 'جاد'], candy: ['Candy', 'حلويات'], cookie: ['Cookie', 'كوكيز'], paws: ['Paws', 'كفوف قطة'], night: ['Night sky', 'سما بالليل'], walnut: ['Walnut', 'خشب جوز'], hearts: ['Hearts', 'قلوب'] },
  tables: { emerald: ['Emerald', 'زمرد'], royal: ['Royal blue', 'أزرق ملكي'], ruby: ['Ruby', 'ياقوت'], midnight: ['Midnight', 'نص الليل'], oasis: ['Oasis', 'واحة'], bubblegum: ['Bubblegum', 'لبان'] },
};
// What the characters say. Every one has an own way to win, to draw, to score and to be hit
const SAY = {
  pasha: { start: ['Ladies and gentlemen, let us play!', 'يلا يا بهوات، نبدأ!'], score: ['Elegant, as always.', 'شياكة زي كل مرة.'], draw: ['A Pasha does not beg for pieces!', 'الباشا يسحب؟! عيب!'], win: ['Bring me my coffee!', 'هاتولي قهوتي!'], hit: ['My moustache!!', 'شنبي!!'], pass: ['I am merely resting.', 'أنا بس بريّح.'] },
  rusty: { start: ['I have a plan. Hehe.', 'عندي خطة. هيهي.'], score: ['Too sly for you!', 'أنا أنصح منكم!'], draw: ['That was part of the plan…', 'دي جزء من الخطة…'], win: ['Outfoxed!', 'التعلب ضحك عليكم!'], hit: ['Hey! Not the fur!', 'إيه ده! إلا الفرو!'], pass: ['Sneaky. Very sneaky.', 'حركة مش سالكة.'] },
  zizo: { start: ['Relax. We have all day.', 'براحتكم، اليوم طويل.'], score: ['Cool.', 'رايق.'], draw: ['More pieces? I have a hump for that.', 'حتت زيادة؟ عندي سنام يشيلها.'], win: ['Slow and steady, my friend.', 'واحدة واحدة ووصلنا.'], hit: ['My sunglasses…', 'نضارتي…'], pass: ['I can wait. I am a camel.', 'هستنى. أنا جمل.'] },
  hoot: { start: ['Statistically, I win.', 'بالإحصائيات، أنا الكسبان.'], score: ['As I calculated.', 'زي ما حسبتها بالظبط.'], draw: ['An error in the formula!', 'فيه غلطة في المعادلة!'], win: ['Class dismissed.', 'الحصة خلصت.'], hit: ['That is not in the rules!', 'ده مش في القواعد!'], pass: ['Whooo closed this end?', 'ميييين قفل الطرف ده؟'] },
  kiko: { start: ['Bow before the king!', 'وطّوا راسكم للملك!'], score: ['Ribbit! Royal points!', 'كواك! نقط ملكية!'], draw: ['The king collects taxes.', 'الملك بيلم الضرايب.'], win: ['Long live me!', 'أعيش أنا!'], hit: ['Guards! GUARDS!', 'يا حرس! يا حرس!'], pass: ['I croak.', 'نقنقت خلاص.'] },
  bruno: { start: ['Is there honey?', 'فيه عسل؟'], score: ['Yum. Points.', 'يا سلام. نقط.'], draw: ['Big hands. More pieces.', 'إيد كبيرة، حتت أكتر.'], win: ['Group hug!', 'تعالوا في حضني!'], hit: ['Mmm, a snack.', 'ممم، أكل.'], pass: ['Nap time.', 'وقت النوم.'] },
  coco: { start: ['Hop hop, let’s go!', 'يلا يلا، نط نط!'], score: ['Hop! Points for me!', 'نطّة! نقط ليا!'], draw: ['Oh, my ears…', 'آه يا وداني…'], win: ['Carrots for everyone!', 'جزر للكل!'], hit: ['Rude!', 'قلة أدب!'], pass: ['Skip skip skip.', 'دوري عدّى.'] },
  mei: { start: ['Black and white, my colours.', 'أبيض وإسود، ألواني.'], score: ['Balance is everything.', 'التوازن أهم حاجة.'], draw: ['I hoped for bamboo.', 'كان نفسي في بامبو.'], win: ['Peace. And victory.', 'سلام… ومكسب.'], hit: ['I breathe in. I breathe out.', 'شهيق… زفير…'], pass: ['Patience.', 'الصبر حلو.'] },
};
let L = 0;
export const setLang = (lang) => { L = lang === 'ar' ? 1 : 0; };
export const lang = () => (L ? 'ar' : 'en');
export const t = (key, vars) => { if (!T[key]) console.error('no words for', key); const x = T[key]?.[L] ?? key; return vars && typeof x === 'string' ? x.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : x; };
// A number of points, the way people say it
export const pointsOf = (n) => (L ? (n === 1 ? 'نقطة واحدة' : n === 2 ? 'نقطتين' : n <= 10 ? `${n} نقط` : `${n} نقطة`) : `${n} point${n === 1 ? '' : 's'}`);
export const lookName = (kind, id) => NAMES[kind][id]?.[L] ?? id;
export const saying = (char, what) => SAY[char]?.[what]?.[L] ?? '';
export const missing = () => Object.entries(T).filter(([, v]) => v.length !== 2 || v.some((x) => !x.length)).map(([k]) => k); // for the tests
