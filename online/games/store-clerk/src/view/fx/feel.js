// How hard an event hits the player: short freeze, shaking camera, small zoom. DESIGN.md 7.5. Pure numbers, no three.js.
// Only people who took part get the freeze. Heavy things on the floor are felt by everybody who stands near.

/** freeze in ms, shake 0 to 1, punch 1 is a zoom of 6%. far: metres in which bystanders still feel the shake */
export const FEEL = {
  swish: { stop: 40, shake: 0, punch: 0.5 }, dunk: { stop: 60, shake: 0.26, punch: 0.7 }, catch: { stop: 50, shake: 0, punch: 0.2 },
  shove: { stop: 60, shake: 0.32, punch: 0 }, slap: { stop: 60, shake: 0.28, punch: 0 }, bump: { stop: 40, shake: 0.25, punch: 0 }, down: { stop: 80, shake: 0.44, punch: 1, far: 3 },
  yeet: { stop: 50, shake: 0.2, punch: 0.3 }, land: { stop: 0, shake: 0.34, punch: 0, far: 5 }, slip: { stop: 60, shake: 0.15, punch: 0 }, break: { stop: 0, shake: 0.2, punch: 0, far: 3 },
  timber: { stop: 90, shake: 0.55, punch: 0.4, far: 10 }, domino: { stop: 90, shake: 0.6, punch: 0, far: 14 }, crash: { stop: 60, shake: 0.42, punch: 0.4, far: 6 }, bigDrop: { stop: 80, shake: 0.55, punch: 0.4, far: 9 },
  caught: { stop: 100, shake: 0.3, punch: 1 }, tugEnd: { stop: 60, shake: 0.28, punch: 0.5 }, five: { stop: 50, shake: 0, punch: 0.5 }, blamed: { stop: 120, shake: 0.36, punch: 1.33 },
  bossSlip: { stop: 200, shake: 0.65, punch: 1, far: 99 }, star: { stop: 60, shake: 0.2, punch: 0.66, far: 99 }, paper: { stop: 0, shake: 0.28, punch: 0, far: 99 }, wave: { stop: 0, shake: 0.5, punch: 0, far: 99 },
};
/** At most this many ms of freeze in one second, however much happens at once */
export const FREEZE_BUDGET = 190;

/**
 * @param {{hitStop:(ms:number)=>void, shake:(k:number)=>void, punch:(k:number)=>void, calm?:()=>boolean}} o calm: the player asked for less motion
 */
export function createFeel({ hitStop, shake, punch, calm = () => false }) {
  let spent = 0;
  return {
    tick(dt) {
      spent = Math.max(0, spent - dt * FREEZE_BUDGET);
    },
    /** @param {string} name key of FEEL @param {boolean} mine I took part @param {number} [distance] metres between me and it */
    play(name, mine, distance = 0) {
      const f = FEEL[name];
      if (!f) return;
      const quiet = calm(), all = f.far === 99;
      if ((mine || all) && f.stop) {
        const ms = Math.min((all && !mine ? 0.4 : 1) * f.stop * (quiet ? 0.5 : 1), FREEZE_BUDGET - spent);
        if (ms > 12) (spent += ms), hitStop(ms);
      }
      if (quiet) return;
      const near = mine || all ? 1 : f.far ? Math.max(0, 1 - distance / f.far) * 0.8 : 0;
      if (f.shake * near > 0.04) shake(f.shake * near);
      if (f.punch && (mine || all)) punch(f.punch);
    },
  };
}
