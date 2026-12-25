// The registry. An event exists for the director, the bell and the menus the moment it is listed here.
import hotduck from './hotduck.js';
import { ACTS } from '../sim/acts/index.js';

/** @type {Record<string, import('../core/types.js').EventDef>} */
export const DEFS = { hotduck, ...ACTS };
