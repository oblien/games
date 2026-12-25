import { lobby } from './lobby.js';
import { rumble } from './rumble.js';
import { feud } from './feud.js';
import { garden } from './garden.js';

/** @type {Record<string, import('../world.js').Hooks>} */
export const RULES = { lobby, rumble, feud, garden };
