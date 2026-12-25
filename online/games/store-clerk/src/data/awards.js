// One sticker for every clerk. The number divided by the room's average, most extreme pairings first. DESIGN.md 9.2
// stat: field of ClerkStats. low: true means the smallest number wins. min: below this it is not funny. last: only for clerks without a better one.

/** Counters every clerk collects during a round. life/score.js fills them from facts. */
export const STATS = ['value', 'served', 'boxes', 'loose', 'beeps', 'bestBeeps', 'blamed', 'framed', 'bowled', 'air', 'broken', 'domino', 'wrong', 'thieves', 'missed', 'animals', 'taxi', 'idle', 'empty',
  'friends', 'downs', 'slips', 'longThrow', 'catches', 'mopped', 'heaved', 'calmed', 'van', 'thrown', 'metres'];

export const AWARDS = [
  { id: 'day', name: 'CLERK OF THE DAY', stat: 'value', min: 40, text: '{n} dollars worth of work', icon: 'crown' },
  { id: 'magnet', name: 'MAGNET FOR BLAME', stat: 'blamed', min: 1, text: 'blamed {n} times', icon: 'target' },
  { id: 'sly', name: 'GOT AWAY WITH IT', stat: 'framed', min: 1, text: '{n} messes, somebody else paid', icon: 'fox' },
  { id: 'bowling', name: 'HUMAN BOWLING BALL', stat: 'bowled', min: 1, text: 'flattened {n} while flying', icon: 'ball' },
  { id: 'flyer', name: 'FREQUENT FLYER', stat: 'air', min: 2, text: '{n} s in the air', icon: 'plane' },
  { id: 'butter', name: 'BUTTERFINGERS', stat: 'broken', min: 2, text: 'broke {n} things', icon: 'egg' },
  { id: 'domino', name: 'DOMINO ARTIST', stat: 'domino', min: 2, text: '{n} shelves in one go', icon: 'domino' },
  { id: 'pioneer', name: 'WRONG SHELF PIONEER', stat: 'wrong', min: 2, text: '{n} bold placements', icon: 'swap' },
  { id: 'arm', name: 'LONG ARM OF THE STORE', stat: 'thieves', min: 1, text: 'stopped {n} thieves', icon: 'arm' },
  { id: 'accomplice', name: 'ACCOMPLICE', stat: 'missed', min: 1, text: '{n} thieves walked right past', icon: 'mask' },
  { id: 'goat', name: 'GOAT WHISPERER', stat: 'animals', min: 1, text: 'carried out {n} animals', icon: 'goat' },
  { id: 'taxi', name: 'TAXI DRIVER', stat: 'taxi', min: 8, text: 'drove friends {n} m', icon: 'cart' },
  { id: 'parttimer', name: 'PART-TIMER', stat: 'idle', min: 15, text: 'stood there for {n} s', icon: 'clock' },
  { id: 'lost', name: 'LOST IN AISLE 4', stat: 'empty', min: 60, text: 'walked {n} m with empty hands', icon: 'map' },
  { id: 'friendly', name: 'FRIENDLY FIRE', stat: 'friends', min: 2, text: 'floored {n} colleagues', icon: 'fire' },
  { id: 'bag', name: 'PUNCHING BAG', stat: 'downs', min: 3, text: 'hit the floor {n} times', icon: 'star' },
  { id: 'wet', name: 'WET FLOOR INSPECTOR', stat: 'slips', min: 1, text: 'slipped {n} times', icon: 'drop' },
  { id: 'three', name: 'THREE-POINTER', stat: 'longThrow', min: 5, text: 'scored from {n} m', icon: 'target' },
  { id: 'glue', name: 'GLUE HANDS', stat: 'catches', min: 2, text: 'caught {n} things', icon: 'hand' },
  { id: 'beep', name: 'BEEP MASTER', stat: 'bestBeeps', min: 4, text: '{n} perfect beeps in a row', icon: 'cash' },
  { id: 'mopstar', name: 'MOP STAR', stat: 'mopped', min: 2, text: 'cleaned {n} spills', icon: 'mop' },
  { id: 'physio', name: 'SHELF PHYSIO', stat: 'heaved', min: 1, text: 'got {n} shelves back on their feet', icon: 'wrench' },
  { id: 'sorry', name: 'APOLOGY ACCEPTED', stat: 'calmed', min: 1, text: 'calmed {n} shoppers', icon: 'heart' },
  { id: 'van', name: 'VAN LEGEND', stat: 'van', min: 3, text: '{n} things for the van', icon: 'truck' },
  { id: 'therapist', name: 'TILL THERAPIST', stat: 'served', min: 6, text: 'listened to {n} shoppers', icon: 'cash' },
  { id: 'office', name: 'BOX OFFICE HIT', stat: 'boxes', min: 4, text: 'emptied {n} boxes', icon: 'box' },
  { id: 'tidy', name: 'TIDY ENOUGH', stat: 'loose', min: 3, text: 'put {n} things back, one by one', icon: 'gift' },
  { id: 'parcel', name: 'PARCEL OF THE DAY', stat: 'thrown', min: 2, text: 'was thrown {n} times', icon: 'arrow' },
  // Something nice for everybody else, handed out last. low: the smallest number wins.
  { id: 'standing', name: 'STILL STANDING', stat: 'downs', min: 0, text: 'on the floor only {n} times', icon: 'shield', last: true, low: true },
  { id: 'alibi', name: 'PERFECT ALIBI', stat: 'blamed', min: 0, text: 'blamed {n} times. Suspicious', icon: 'lock', last: true, low: true },
  { id: 'dry', name: 'DRY SOCKS', stat: 'slips', min: 0, text: 'slipped only {n} times', icon: 'drop', last: true, low: true },
  { id: 'gentle', name: 'GENTLE TOUCH', stat: 'broken', min: 0, text: 'broke only {n} things', icon: 'heart', last: true, low: true },
  { id: 'honest', name: 'HONEST FACE', stat: 'framed', min: 0, text: 'framed {n} colleagues', icon: 'smile', last: true, low: true },
  { id: 'moving', name: 'KEPT MOVING', stat: 'idle', min: 0, text: 'stood still for only {n} s', icon: 'bolt', last: true, low: true },
  { id: 'ground', name: 'FIRMLY ON THE GROUND', stat: 'air', min: 0, text: 'only {n} s in the air', icon: 'flag', last: true, low: true },
  { id: 'here', name: 'WAS ALSO THERE', stat: 'metres', min: 0, text: 'walked {n} m, bless them', icon: 'smile', last: true },
];
