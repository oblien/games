// What falls off the wedding wagon. One at a time, used with the third button. The index in this list + 1 is the number on the wire, 0 is nothing.
// back and front: how likely, for the last and for the first rider of the pack.
export const ITEMS = [
  { id: 'pepper', name: 'Hot pepper', text: 'Your horse runs like the wind for two seconds.', back: 5, front: 1.5, color: '#e8452c' },
  { id: 'honey', name: 'Honey pot', text: 'Drop it. Whoever rides through sticks. Jumping helps.', back: 1, front: 4, color: '#f2a92c' },
  { id: 'drum', name: 'Big drum', text: 'BOOM. Everybody near you is thrown a lane aside.', back: 2, front: 3, color: '#c9474f' },
  { id: 'garlic', name: 'Garlic wreath', text: 'Five seconds. No wolf bites you and one touch bounces off.', back: 2, front: 3.5, color: '#e9e2c4' },
  { id: 'lasso', name: 'Lasso', text: 'Pull yourself to the rider in front of you.', back: 5, front: 1, color: '#c79a5b' },
];
export const itemAt = (n) => ITEMS[n - 1] ?? null;
/** place: 0 last rider, 1 first rider */
export const drawItem = (rng, place) => 1 + ITEMS.indexOf(rng.weighted(ITEMS.map((i) => [i, i.back + (i.front - i.back) * place])));
