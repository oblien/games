// Everyone goes home with exactly one. The rules compare a player with the average of the match and hand out the most unusual first.
// stat: key in Stats (src/protocol.js). least: the smallest number wins. pair: shared by two people.

export const AWARDS = [
  { id: 'librarian', title: 'The Librarian', text: 'Hushed {n} big moments', stat: 'hush', min: 1, icon: 'motformel' },
  { id: 'talkedover', title: 'Talked Over', text: 'Was hushed {n} times', stat: 'hushed', min: 1, icon: 'nykraft' },
  { id: 'fowlplay', title: 'Fowl Play', text: 'Finished {n} as a chicken', stat: 'peckdowns', min: 1, weight: 3, icon: 'forvandling' },
  { id: 'eggface', title: 'Egg on Face', text: 'Slipped on {n} eggs', stat: 'slips', min: 1, icon: 'dod' },
  { id: 'pinball', title: 'Human Pinball', text: 'Bounced off {n} things', stat: 'bonked', min: 1, icon: 'jordtramp' },
  { id: 'bowlingpin', title: 'Bowling Pin', text: 'Met {n} barrels', stat: 'barrels', min: 1, icon: 'jordsprekk' },
  { id: 'drama', title: 'Drama Royalty', text: 'Flexed {n} times', stat: 'flexes', min: 2, icon: 'krigsbrol' },
  { id: 'badtiming', title: 'Bad Timing', text: 'Got hit during {n} flexes', stat: 'flexfails', min: 1, icon: 'anger' },
  { id: 'wallet', title: 'Wallet Inspector', text: 'Stole {n} Hype', stat: 'stolen', min: 20, icon: 'oregrep' },
  { id: 'wheresmyaxe', title: "Where's My Axe?", text: 'Unarmed for {n} seconds', stat: 'disarmed', min: 3, icon: 'avvaepning' },
  { id: 'bestfriends', title: 'Best Friends', text: '{n} combos together', stat: 'combos', min: 2, pair: true, weight: 1.5, icon: 'kjedehjelp' },
  { id: 'lonewolf', title: 'Lone Wolf', text: 'Popped {n} of your own marks', stat: 'ownpops', min: 2, icon: 'blodhogg' },
  { id: 'nurse', title: 'Nurse!', text: 'Healed {n}', stat: 'healed', min: 300, icon: 'helbredelse' },
  { id: 'pacifist', title: 'Pacifist', text: 'Only {n} damage. Lovely', stat: 'damage', least: true, icon: 'dekkvenn' },
  { id: 'marathon', title: 'Marathon', text: 'Ran {n} metres', stat: 'metres', min: 300, icon: 'lettpafot' },
  { id: 'poultry', title: 'Part-Time Poultry', text: '{n} seconds as a chicken', stat: 'chickenTime', min: 15, icon: 'stovsky' },
  { id: 'standing', title: 'Still Standing', text: 'Alive for {n} seconds', stat: 'aliveTime', min: 20, icon: 'steinhud' },
  { id: 'heavy', title: 'Heavy Hitter', text: '{n} damage', stat: 'damage', min: 500, icon: 'kloyving' },
  { id: 'closer', title: 'The Closer', text: '{n} takedowns', stat: 'takedowns', min: 1, icon: 'seiershogg' },
  { id: 'participant', title: 'Certified Participant', text: 'Was definitely here', stat: 'aliveTime', min: 0, weight: 0.01, icon: 'or' },
];

/** Hats sit on your chicken and on your fighter. Unlocked with Fame. */
export const HATS = [
  { id: 'none', name: 'Bare head', level: 0 },
  { id: 'party', name: 'Party hat', level: 1 },
  { id: 'pot', name: 'Cooking pot', level: 3 },
  { id: 'flower', name: 'Flower', level: 5 },
  { id: 'wizard', name: 'Wizard hat', level: 7 },
  { id: 'horns', name: 'Horned helmet', level: 10 },
  { id: 'halo', name: 'Halo', level: 14 },
  { id: 'crown', name: 'Paper crown', level: 20 },
];
export const HAT_IDS = HATS.map((h) => h.id);
/** Fame needed to go from level n to n + 1. */
export const levelCost = (n) => 150 + 25 * n;
export function levelOf(fame) {
  let level = 0, left = Math.max(0, fame | 0);
  while (left >= levelCost(level) && level < 30) left -= levelCost(level++);
  return { level, into: left, need: levelCost(level) };
}
