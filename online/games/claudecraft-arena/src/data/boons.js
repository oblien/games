// Cards between Arena rounds. Everyone sees what you took. The rules read the numbers, the screens read name, text and icon.
// `look` tells the fighter package what to show on the body.

/** @typedef {{ id: string, name: string, text: string, icon: string, cls?: string, look?: string }} Boon */

/** @type {Boon[]} */
export const BOONS = [
  { id: 'bigweapon', name: 'Big Weapon', text: 'Strike and Smash reach 20% further and hit 8% harder.', icon: 'tungtskjold', look: 'bigweapon', reach: 1.2, power: 1.08 },
  { id: 'dinner', name: 'Extra Dinner', text: '15% more health, 4% slower.', icon: 'livstotem', look: 'wide', health: 1.15, speed: 0.96 },
  { id: 'boots', name: 'Rubber Boots', text: 'Knockback on you is 60% weaker. Walls no longer hurt.', icon: 'lettpafot', look: 'boots', knock: 0.4 },
  { id: 'loudmouth', name: 'Loud Mouth', text: 'A good Hush also deals 90 and sends them flying.', icon: 'vredeskall', look: 'mouth', damage: 90, distance: 6 },
  { id: 'hotfeet', name: 'Hot Feet', text: 'Your Dash leaves a trail of fire for 3 seconds.', icon: 'ildkule', look: 'fire', damage: 45, time: 3 },
  { id: 'doubledash', name: 'Double Dash', text: 'Dash has two charges.', icon: 'kvikkfot', charges: 2 },
  { id: 'lastcluck', name: 'Last Cluck', text: 'You explode when you fall. Your pecks hurt more.', icon: 'sistehap', look: 'egg', damage: 200, radius: 5, peck: 24 },
  { id: 'goose', name: 'Golden Goose', text: 'As a chicken you lay eggs twice as fast. Every slip gives your team 10 Hype.', icon: 'or', look: 'goldegg', eggCd: 5, hype: 10 },
  { id: 'showoff', name: 'Show-off', text: 'Flex takes 0.7 seconds and gives 25 Hype.', icon: 'krigsbrol', look: 'spot', time: 0.7, hype: 25 },
  { id: 'lunch', name: 'Packed Lunch', text: 'Once per round, at 30% health, you eat a drumstick in the middle of the fight.', icon: 'blodeliksir', look: 'lunch', below: 0.3, heal: 0.22, time: 3 },
  { id: 'grudge', name: 'Grudge', text: '20% more damage against whoever took you down last.', icon: 'anger', look: 'grudge', power: 1.2 },
  { id: 'sticky', name: 'Sticky Marks', text: 'Your marks last 9 seconds, your pops hit 25% harder.', icon: 'brennmerke', time: 9, power: 1.25 },
  { id: 'spiky', name: 'Spiky Shoulders', text: 'Whoever hits you up close takes 15% back.', icon: 'skarptskjold', look: 'spikes', share: 0.15 },
  { id: 'headstart', name: 'Headstart', text: 'Every round starts with 40 Hype.', icon: 'medvind', look: 'sparks', hype: 40 },
  { id: 'butter', name: 'Butterfingers', text: 'Your Smash knocks 8 Hype out of people. You catch it.', icon: 'knekk', hype: 8 },
  { id: 'stubborn', name: 'Stubborn', text: 'Break Free is ready twice as fast and heals 180.', icon: 'ustoppelig', look: 'steam', cd: 15, heal: 180 },

  { id: 'bowling', cls: 'warrior', name: 'Bowling Ball', text: 'Charge knocks down up to three enemies in your way.', icon: 'jordsprekk', bodies: 3 },
  { id: 'tornado', cls: 'warrior', name: 'Axe Tornado', text: 'Whirling Axe lasts a second longer and pulls people in.', icon: 'bladvirvel', time: 1, pull: 2 },
  { id: 'totem', cls: 'shaman', name: 'Totem Pole', text: 'Thundercrack plants a totem that heals friends nearby.', icon: 'vandretotem', heal: 40, radius: 6, time: 8, hits: 3 },
  { id: 'fork', cls: 'shaman', name: 'Fork', text: 'Your bolts fork to a second enemy for half.', icon: 'tilbakelyn', share: 0.5, jump: 6 },
  { id: 'fingers', cls: 'rogue', name: 'Sticky Fingers', text: 'Pickpocket takes 45 Hype and their Dash.', icon: 'rotgrep', steal: 45 },
  { id: 'exit', cls: 'rogue', name: 'Confetti Exit', text: 'Once per round, at 25% health, you vanish for 2 seconds.', icon: 'forsvinn', below: 0.25, time: 2 },
  { id: 'flock', cls: 'mage', name: 'Flock', text: 'Cluck! also turns the nearest second enemy.', icon: 'speilbilder', jump: 6 },
  { id: 'scorch', cls: 'mage', name: 'Scorched Earth', text: 'Drakefire leaves the ground burning for 3 seconds.', icon: 'flammesmell', damage: 40, time: 3 },
  { id: 'tooshiny', cls: 'paladin', name: 'Too Shiny', text: 'Holy Light adds a shield and slows enemies around the target.', icon: 'blendendelys', shield: 180, slow: 0.4, time: 2 },
  { id: 'boomerang', cls: 'paladin', name: 'Boomerang', text: 'Shield Throw hits twice and is ready 3 seconds sooner.', icon: 'helligskjerm', cd: -3 },
];
export const BOON = Object.fromEntries(BOONS.map((b) => [b.id, b]));
/** Packed order in crew rows and events. */
export const BOON_IDS = BOONS.map((b) => b.id);

/** One rule that bends the whole match. Host option "Chaos". */
export const TWISTS = [
  { id: 'none', name: 'No twist', text: 'The honest fight.', icon: 'or' },
  { id: 'lowgravity', name: 'Low Gravity', text: 'Everyone flies almost twice as far.', icon: 'medvind', knock: 1.8 },
  { id: 'doublehype', name: 'Double Hype', text: 'Ultimates everywhere.', icon: 'krigsrus', hype: 2 },
  { id: 'glass', name: 'Glass Gladiators', text: '60% more damage. Healing does nothing.', icon: 'splintre', power: 1.6, heal: 0 },
  { id: 'eggs', name: 'Chicken Weather', text: 'An egg falls from the sky every 4 seconds.', icon: 'uvaer', every: 4 },
  { id: 'tiny', name: 'Tiny Arena', text: 'The fire is already here.', icon: 'ildkule', fire: 14 },
  { id: 'bigheads', name: 'Big Heads', text: 'Nothing changes. It is just better.', icon: 'speilbilder', head: 1.9 },
];
export const TWIST = Object.fromEntries(TWISTS.map((t) => [t.id, t]));
