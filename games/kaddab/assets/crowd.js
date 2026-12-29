// Who can sit at the table, and where the table stands. The names are in words.js.
// id: the name of the files in folk/ and voices/.
export const CROWD = [
  { id: 'zizi', animal: 1 },
  { id: 'pig', animal: 1 },
  { id: 'rocks', animal: 1 },
  { id: 'osta', animal: 1 },
  { id: 'hoda', animal: 1 },
  { id: 'horns', animal: 1 },
  { id: 'semsem', animal: 1 },
  { id: 'meallem' },
  { id: 'khaleeji' },
];
export const LOOKS = CROWD.length;
export const PLACES_ = ['bar', 'ahwa']; // the first one is where everybody starts
// Who sits down first when nobody has chosen: animals in the bar, people in the coffee house.
export const FIRST = { bar: [0, 1, 2, 6, 4, 5, 3, 7, 8], ahwa: [7, 8, 1, 4, 3, 0, 2, 5, 6] };
