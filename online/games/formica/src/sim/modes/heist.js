// Everybody for themselves: steal sugar, unzip the others. The mode the whole game is tuned for.
import { ROUND } from '../../tune.js';

export const heist = { id: 'heist', rules: {}, length: (people, opts) => opts.len ?? ROUND.len, start() {}, step() {}, status: () => null, secret: () => null };
