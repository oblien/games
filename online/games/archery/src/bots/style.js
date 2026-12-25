// Eight characters. Everything a bot does differently because of who it is. Weights around 1 bend the goals of a mode.
//   fight grab bank rob guard crate: how much it likes each job      strafe: sideways share of its steps, 0..1      swap: seconds between changes of direction
//   roll: chance per second to roll for no reason in a fight         cover: chance to hide after `after` shots       chase: extra interest per hat on a rival's head
//   flank: comes around the side instead of straight                 home: prefers to stay near its own stand        spots: where it goes when nothing happens
export const STYLE = {
  flanker: { fight: 1, grab: 0.95, bank: 0.95, rob: 1.15, guard: 0.6, crate: 1, strafe: 0.75, swap: [0.6, 1.4], roll: 0.1, cover: 0.15, after: 3, chase: 1, flank: 1, home: 0, spots: 'lanes' },
  brawler: { fight: 1.2, grab: 1, bank: 1.05, rob: 0.9, guard: 0.7, crate: 0.8, strafe: 0.3, swap: [0.9, 1.8], roll: 0.05, cover: 0, after: 9, chase: 1, flank: 0, home: 0, spots: 'centre' },
  sniper: { fight: 1.05, grab: 0.85, bank: 1.15, rob: 0.5, guard: 0.9, crate: 0.7, strafe: 0.5, swap: [0.8, 1.6], roll: 0.04, cover: 0.85, after: 2, chase: 1, flank: 0, home: 0.3, spots: 'back' },
  dancer: { fight: 1, grab: 1, bank: 1, rob: 1.1, guard: 0.6, crate: 1.2, strafe: 1, swap: [0.3, 0.8], roll: 0.3, cover: 0, after: 9, chase: 1.3, flank: 0.4, home: 0, spots: 'centre' },
  warden: { fight: 0.95, grab: 0.9, bank: 1.15, rob: 0.55, guard: 1.6, crate: 0.8, strafe: 0.55, swap: [0.8, 1.6], roll: 0.05, cover: 0.45, after: 3, chase: 0.8, flank: 0, home: 0.7, spots: 'back' },
  edge: { fight: 1.1, grab: 1.08, bank: 1.1, rob: 0.9, guard: 0.8, crate: 0.9, strafe: 0.5, swap: [0.7, 1.5], roll: 0.08, cover: 0.1, after: 4, chase: 1, flank: 0.2, home: 0, spots: 'centre' },
  chaser: { fight: 1.1, grab: 1, bank: 1, rob: 1, guard: 0.6, crate: 0.9, strafe: 0.7, swap: [0.5, 1.2], roll: 0.12, cover: 0, after: 9, chase: 3.5, flank: 0.2, home: 0, spots: 'centre' },
  thief: { fight: 0.82, grab: 1.35, bank: 1.1, rob: 1.5, guard: 0.5, crate: 1, strafe: 0.6, swap: [0.6, 1.3], roll: 0.1, cover: 0.2, after: 3, chase: 1.2, flank: 0.6, home: 0, spots: 'lanes' },
};
