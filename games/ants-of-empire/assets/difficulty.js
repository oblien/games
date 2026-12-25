// How strong the rival colony is. Change these numbers to make the game easier or harder.
//
// first     seconds before the first attack
// period    seconds between attacks
// growth    how late the rival builds more barracks and sends groups to the Sun Relic.
//           A bigger number is easier. It does not change the attack times
// wave      [ants in the first attack, extra ants each time, most ants]
// power     damage the rival does near your nest (1 = the same as yours)
// training  how fast the rival trains (1 = the same as yours)
// forces    most fighters the rival keeps
// towerAt   seconds before the rival's first tower
// workers, towers, food per second, age2 / age3 (seconds): the rival's economy
// speed     seconds between the rival's decisions
// help      two against two: how much of its resting army a rival sends when its friend is
//           attacked (0 to 1). Your own ally sends at least 0.6
// upgrades  seconds between building upgrades, and which buildings come first
// raids     sends small groups to the Sun Relic and uses royal powers
// wasps     how many flying wasps the rival keeps from Age III on
// fence     at: seconds before the rival builds its own fence, level: how strong it gets (1 to 3)
export const levels = {
  Easy: {
    first: 150, period: 210, growth: 420, wave: [3, 1, 7], power: 0.55,
    training: 0.7, forces: 9, workers: 8, towers: 1, towerAt: 240, food: 0,
    age2: 480, age3: 1300, speed: 3.6, raids: false, wasps: 0, help: 0, fence: { at: 300, level: 1 },
    upgrades: { gap: 180, priority: ['farm', 'nursery'] },
  },
  Normal: {
    first: 150, period: 140, growth: 230, wave: [5, 2, 14], power: 0.9,
    training: 1, forces: 16, workers: 11, towers: 2, towerAt: 75, food: 0,
    age2: 240, age3: 700, speed: 2.6, raids: true, wasps: 3, help: 0.4, fence: { at: 130, level: 2 },
    upgrades: { gap: 120, priority: ['farm', 'nursery', 'tower', 'barracks'] },
  },
  Hard: {
    first: 120, period: 115, growth: 170, wave: [7, 2, 18], power: 1,
    training: 1.1, forces: 22, workers: 13, towers: 2, towerAt: 60, food: 0,
    age2: 130, age3: 420, speed: 2.1, raids: true, wasps: 5, help: 0.6, fence: { at: 75, level: 3 },
    upgrades: { gap: 75, priority: ['farm', 'barracks', 'tower', 'nursery', 'shrine'] },
  },
  Brutal: {
    first: 85, period: 64, growth: 85, wave: [13, 1, 40], power: 1,
    training: 1.2, forces: 34, workers: 16, towers: 3, towerAt: 45, food: 1.6,
    age2: 64, age3: 200, speed: 1.4, raids: true, wasps: 6, help: 1, fence: { at: 45, level: 3 },
    upgrades: { gap: 45, priority: ['tower', 'barracks', 'shrine', 'farm', 'nursery'] },
  },
};
