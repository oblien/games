// How good bots are and who they are. Owner: core.

/** @typedef {{run:number,notice:number,slideFrom:number,slideEvery:number,poke:number,hop:number,aim:number,pass:number,power:number,fake:number,panic:number,early:number,perfect:number,press:number,
 *   keeper:{react:number,speed:number,length:number,guess:number,late:number}}} BotLevel
 * run: share of the speed of a person. notice: seconds until a change of possession sinks in. slideFrom, slideEvery: metres, seconds. poke: chance per thought.
 * hop: share of slides he jumps over. aim: extra error in degrees. pass: seconds between two decisions with the ball. power: uses skill or ultimate when it helps.
 * fake: follows the real ball. panic: loses his nerve with a bomb. early: shoots or passes a bomb too late. perfect: hits the gold zone. press: seconds of pressing before he needs a breath
 * keeper: reaction in s, speed on the line, metres of a dive, error of his guess in metres, share of dives that start late */
/** @type {Record<'rookie'|'pro'|'legend', BotLevel>} */
export const BOT_LEVELS = {
  rookie: { run: 0.86, notice: 0.45, slideFrom: 2.4, slideEvery: 5.5, poke: 0.14, hop: 0.1, aim: 8, pass: 0.9, power: 0.18, fake: 0.33, panic: 0.4, early: 0.4, perfect: 0, press: 5, keeper: { react: 0.36, speed: 4.9, length: 2.3, guess: 0.6, late: 0.3 } },
  pro: { run: 0.94, notice: 0.25, slideFrom: 3, slideEvery: 4.8, poke: 0.2, hop: 0.4, aim: 4, pass: 0.55, power: 0.2, fake: 0.5, panic: 0.07, early: 0.14, perfect: 0.12, press: 7, keeper: { react: 0.29, speed: 5.6, length: 2.65, guess: 0.5, late: 0.18 } },
  legend: { run: 1, notice: 0.12, slideFrom: 3.6, slideEvery: 3.2, poke: 0.36, hop: 0.7, aim: 1.5, pass: 0.35, power: 0.65, fake: 0.7, panic: 0, early: 0.05, perfect: 0.35, press: 11, keeper: { react: 0.21, speed: 6.2, length: 3.05, guess: 0.26, late: 0.05 } },
};
export const LEVELS = Object.keys(BOT_LEVELS);
/** What the charge of a shot adds to the keeper's guess error, in metres. */
export const KEEPER_FOOLED = [0, 0.05, 0.35, 0.55];
/** Decisions per second and how late bots see the ball. */
export const BOT_THINK = { hz: 10, delay: 0.1, humanPass: 1.6, looseToHuman: 1.2, humanIdle: 0.9, spacing: 4.8, bubbleEvery: 6 };

/** Habits are read by sim/bots.js, lines by the bubbles. */
export const BOT_CAST = [
  { name: 'Rusty', habit: 'earlySlide', line: 'GOT Y... oh.' },
  { name: 'Baroness Boot', habit: 'longShot', line: 'From here? Of course.' },
  { name: 'Captain Sideways', habit: 'passOnly', line: 'After you.' },
  { name: 'Old Gregor', habit: 'steady', line: 'I was here all along.' },
  { name: 'Twinkle', habit: 'hops', line: 'Hop!' },
  { name: 'Professor Offside', habit: 'points', line: 'THERE. Run THERE.' },
  { name: 'Nibbles', habit: 'chaser', line: 'BALL BALL BALL' },
  { name: 'Sir Naps', habit: 'sleepy', line: 'Did we start?' },
];
export const KEEPER_CAST = ['Big Lantern', 'Lady Bolt'];
export const PANIC_LINE = 'NOPE NOPE NOPE';
/** What bots shout after something happened to them. At most 28 characters. */
export const LINES = {
  goal: ['Did you see that?!', 'Write that down.', 'I meant that.', 'Too easy.', 'For my mum!'],
  flux: ['BOOM. Two points!', 'Worth every pass.', 'Hot hot hot GOAL'],
  own: ['We never speak of this.', 'Wrong goal? WRONG GOAL.'],
  ankle: ['My ankles!', 'Where did he go?', 'Grass. Tasty.'],
  blown: ['Who passed me that?!', 'I can see my house!', 'Ow.', 'Not again...'],
  watched: ['HA! Boom.', 'Told you to pass it.'],
  steal: ['Thank you!', 'Mine now.', 'Finders keepers.', 'Yoink!'],
  save: ['Not today.', 'Read you like a book.', 'NOPE.', 'These are my nets.'],
  beaten: ['It bent! You saw it bend!', 'The sun was in my eyes.'],
  post: ['THE POST! WHY!', 'Who put that there?'],
  frozen: ['Brrr...', 'Not the hair!'],
  helped: ['Up we go!', 'I owe you one.'],
  boost: ['Ooh, shiny.', 'This changes everything.'],
};
