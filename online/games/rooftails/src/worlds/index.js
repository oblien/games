// All worlds. Rules and view only know this list.
import greybox from './greybox/index.js';
import market from './market/index.js';
import village from './village/index.js';

/** @type {Record<string, import('../core/types.js').World>} */
export const WORLDS = { market, village, greybox };
export const PLAYABLE = ['market', 'village'];
