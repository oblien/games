// A battle of eight bots without a room: the living picture behind title and lobby, and the fixture for tests and screenshots.
import { Battle } from '../sim/battle.js';
import { DT } from '../sim/math.js';

/** @returns {import('../sim/battle.js').BattleConfig} */
export const demoConfig = ({ mode = 'feud', map = 0, side = 4, bots = 2, seed = 1, people = 0 } = {}) => ({
  mode, map, sizes: mode === 'feud' ? [side, side] : [side], length: 'full', hard: 0, vow: 0, seed,
  slots: Array.from({ length: mode === 'feud' ? side * 2 : side }, (_, i) => ({ side: mode === 'feud' ? i % 2 : 0, hero: (i * 3 + seed) % 8, bot: i < people ? 0 : bots })),
});
/** @param {number} seed @param {number} skip seconds played before the first picture */
export function demoBattle(seed = 1, skip = 0, options = {}) {
  let battle = new Battle(demoConfig({ map: seed % 6, seed, ...options })), rest = 0;
  const run = (seconds) => {
    battle.muted = true;
    for (let t = 0; t < seconds && !battle.over; t += DT) battle.step();
    battle.muted = false;
  };
  run(skip);
  return {
    seed,
    get battle() {
      return battle;
    },
    get fraction() {
      return Math.min(1, rest / DT);
    },
    run,
    /** @param {() => void} [before] called right before the last step of this picture frame, see match.frame() */
    frame(ms, before) {
      rest += Math.min(0.1, ms / 1000);
      for (let n = 0; rest >= DT && n < 6; n++) {
        if (rest < 2 * DT || n === 5) before?.();
        battle.step();
        rest -= DT;
      }
      if (battle.over) battle = new Battle(demoConfig({ map: seed % 6, seed, ...options }));
    },
  };
}
