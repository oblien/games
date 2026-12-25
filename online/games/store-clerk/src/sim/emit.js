// Facts: the one way in which rules say that something happened. See FACTS in protocol.js.
import { FACTS } from '../protocol.js';

/** Functions (S, name, data) called at once for every fact. life/index.js adds itself on import. They must not keep state of their own: put it into S.life. */
export const listeners = [];
const tidy = (v) => (typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 100) / 100 : v);

/** @param {import('../protocol.js').Sim} S @param {string} name key of FACTS @param {object} [data] small, plain */
export function fact(S, name, data = {}) {
  if (!(name in FACTS)) throw Error('Unknown fact ' + name + '. Add it to FACTS in protocol.js');
  const row = {};
  for (const k in data) row[k] = tidy(data[k]);
  S.out.push([name, row]);
  for (const fn of listeners) fn(S, name, row);
}
