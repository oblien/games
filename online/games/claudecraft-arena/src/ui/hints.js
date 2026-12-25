// Which teaching line is on screen. Pure: the interface describes the moment, this file decides. Each hint stops after it was done twice.

export const ENOUGH = 2;

/**
 * @typedef {object} Moment
 * @property {boolean} fighter @property {boolean} chicken @property {boolean} touch
 * @property {boolean} controlled stunned, rooted or down @property {Record<string, boolean>} ready buttons that could be pressed now, `break` included
 * @property {number} hype @property {boolean} near an enemy is close enough to fight @property {boolean} marked my target carries a mark @property {boolean} casting my target casts a Big One in reach of my Hush
 * @property {boolean} burning I stand in the fire @property {boolean} ring there is a stone circle @property {boolean} inRing @property {number} still seconds without moving @property {boolean} striking @property {boolean} safe nobody near, good for a flex
 */

/** First match wins. wait: seconds the moment must last before we say something. */
export const RULES = [
  { id: 'break', wait: 0.05, when: (m) => m.fighter && m.controlled && m.ready.break },
  { id: 'hush', wait: 0, when: (m) => m.fighter && m.casting && m.ready.hush },
  { id: 'fire', wait: 0, when: (m) => m.fighter && m.burning },
  { id: 'chicken', wait: 0.4, when: (m) => m.chicken },
  { id: 'smash', wait: 0.1, when: (m) => m.fighter && !m.controlled && m.marked && m.near && m.ready.smash },
  { id: 'ult', wait: 0.3, when: (m) => m.fighter && !m.controlled && m.hype >= 100 },
  { id: 'move', wait: 1.6, when: (m) => (m.fighter || m.chicken) && !m.controlled && m.still > 1.6 },
  { id: 'mark', wait: 0.5, when: (m) => m.fighter && !m.controlled && m.near && !m.marked && m.ready.mark },
  { id: 'ring', wait: 1, when: (m) => m.fighter && m.ring && !m.inRing },
  { id: 'strike', wait: 1.5, when: (m) => m.fighter && !m.touch && m.near && !m.striking },
  { id: 'dash', wait: 6, when: (m) => m.fighter && !m.controlled && m.ready.dash && !m.near },
  { id: 'flex', wait: 8, when: (m) => m.fighter && m.safe && m.hype < 80 && m.ready.flex },
];
export const HINT_IDS = RULES.map((r) => r.id);

/** @param {{ done?: Record<string, number>, onDone?: (id: string) => void, stay?: number }} [options] done: how often each was done before, from the profile */
export function createHints({ done = {}, onDone = () => {}, stay = 1.2 } = {}) {
  const lasted = Object.fromEntries(HINT_IDS.map((id) => [id, 0]));
  let shown = null, age = 0;
  const learned = (id) => (done[id] ?? 0) >= ENOUGH;
  return {
    learned,
    /** @param {Moment} moment @param {number} dt seconds @returns {string|null} id of the line to show */
    update(moment, dt) {
      let next = null;
      for (const rule of RULES) {
        lasted[rule.id] = rule.when(moment) ? lasted[rule.id] + dt : 0;
        if (!next && !learned(rule.id) && lasted[rule.id] > 0 && lasted[rule.id] >= rule.wait) next = rule.id;
      }
      age += dt;
      if (next === shown) return shown;
      // A line stays long enough to be read, unless something more urgent happens or it was just done.
      const urgent = next && (!shown || HINT_IDS.indexOf(next) < HINT_IDS.indexOf(shown));
      if (shown && !learned(shown) && !urgent && age < stay) return shown;
      shown = next;
      age = 0;
      return shown;
    },
    /** The player did it. */
    did(id) {
      if (!(id in lasted) || learned(id)) return;
      done[id] = (done[id] ?? 0) + 1;
      lasted[id] = 0;
      if (shown === id) (shown = null), (age = 0);
      onDone(id);
    },
    clear() {
      shown = null;
      for (const id of HINT_IDS) lasted[id] = 0;
    },
  };
}
