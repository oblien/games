// Operator-installed ONVO rules. Bundled to dist/referee.mjs. Never part of the browser package. Owner: core.
import { randomInt } from 'node:crypto';
import { createReferee } from './referee.js';

export default function create(room) {
  if (room.game !== 'nightfall') return undefined;
  const every = (fn, ms) => {
    const timer = setInterval(fn, ms);
    timer.unref();
    return () => clearInterval(timer);
  };
  return createReferee(room, { now: () => performance.now(), every, seed: randomInt(1, 2 ** 31) });
}
