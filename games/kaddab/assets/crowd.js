// Who can sit at the table, and where the table stands. The names are in words.js.
// voice: 1 is normal, more is higher. cry: what comes out when somebody laughs or gets scared.
export const CROWD = [
  { id: 'dog', animal: 1, voice: 0.95, cry: 'woof' },
  { id: 'cat', animal: 1, voice: 1.45, cry: 'meow' },
  { id: 'buffalo', animal: 1, voice: 0.62, cry: 'moo' },
  { id: 'zebra', animal: 1, voice: 1.2, cry: 'bray' },
  { id: 'meallem', voice: 0.82 },
  { id: 'khaleeji', voice: 0.98 },
];
export const LOOKS = CROWD.length;
export const PLACES_ = ['bar', 'ahwa']; // the first one is where everybody starts
// Who sits down first when nobody has chosen: animals in the bar, people in the coffee house.
export const FIRST = { bar: [0, 1, 2, 3, 4, 5], ahwa: [4, 5, 0, 1, 2, 3] };
