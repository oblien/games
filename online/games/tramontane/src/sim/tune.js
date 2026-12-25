// Every number of the bike and of the match. The bike block is the original's, untouched: it IS the feel. Change traps and rules, not this.
export const BIKE = Object.freeze({
  empattement: 1.24,          // wheelbase, m
  adherence: 1.1,             // tyre grip, multiples of the load
  accroche: 11,               // how fast sliding sideways is stopped
  debattement: 0.3, enfoncement: 0.085, amorti: [4.6, 7.4],   // suspension travel, sag, damping in / out
  roulement: 0.05, horsPiste: 0.24, air: 0.006,               // rolling resistance, extra off the trail, air drag
  pedale: 7, pedaleMax: 2.6, pedaleFin: 14.5,                 // pedalling power, most acceleration, speed where it ends
  sprint: 4.4, sprintFin: 21.5, souffle: [4.5, 7.5],          // sprint push, speed where it ends, breath: seconds to empty / to refill
  aide: [1.6, 5, 0.25, 2, 0.35],                              // catch-up help: pedal, top speed, sprint, breath, drag. Scaled by bike.aide 0..1
  frein: 0.78, braquage: 2.6, reponse: 9.5,                   // brakes, steering lock, steering response
  charge: 0.55, detente: [1.5, 3.2, 0.9],                     // seconds to charge a jump, take-off speed: tap, charge, bonus on a lip
  pompe: 6.5,                                                 // speed gained by pumping over bumps
});
/** One assist level for everybody, between the original's green and blue. `choc`: hardest landing, `arbre`: hardest knock without a fall, m/s. */
export const ASSIST = Object.freeze({
  party: { main: 0.6, suivi: 0.72, freinage: 0.7, bord: 0.55, choc: 13, arbre: 6.5 },
  verte: { main: 0.4, suivi: 0.84, freinage: 1, bord: 1, choc: 13, arbre: 6.5 },
});
/** What players do to each other */
export const RIDE = Object.freeze({
  elbow: { ground: 5, air: 3, reachS: 1.9, reachLat: 1.75, cooldownMs: 2500, shieldMs: 2000 },   // m/s sideways, metres along / across, ms
  body: { long: 1.6, wide: 0.8, push: 15 },                                                    // the original's formula
  blameMs: 3000, elbowBlameMs: 2500,                                                           // how long a trap or an elbow is to blame for a crash
  grid: { lats: [-1.4, 0, 1.4], row: 3.2, speed: 2.5 },                                        // start grid: three per row, last of the ranking in front
});
