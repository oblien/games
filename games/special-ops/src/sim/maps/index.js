// maps/index.js: every map the game knows.
//
// Exports:
//   MAPS        { id: map definition }   what getWorld(id) and getNav(id) look up
//   MAP_ORDER   [id, ...]                the maps offered to players, in menu order; the first is the default
//
// To add a map: write maps/<id>.js that exports its definition (built with mapkit.js), import it
// here, add it to MAPS under its id and put the id in MAP_ORDER. devbox is a test map: it stays
// in MAPS so tests and dev pages can load it, and out of MAP_ORDER.
// tools/test_core.mjs walks every map of MAP_ORDER (starts, respawns, ways between the teams): run
// it after adding or changing one.

import { MAP_DEVBOX } from './devbox.js';
import { MAP_YARD } from './yard.js';
import { MAP_DUEL } from './duel.js';
import { MAP_TERMINAL } from './terminal.js';
import { MAP_WAREHOUSE } from './warehouse.js';
import { MAP_QANAT } from './qanat.js';

export const MAPS = {
  devbox: MAP_DEVBOX,
  yard: MAP_YARD,
  duel: MAP_DUEL,
  terminal: MAP_TERMINAL,
  warehouse: MAP_WAREHOUSE,
  qanat: MAP_QANAT,
};

// The bomb mode's two sites on each map (the middles, on the ground): nearer to team 1's starts, where the defenders
// begin, than to team 0's. Kept here because two of the map files are generated.
const SITES = {
  terminal: [[10, 0, -16.5], [9, 0, 16.8]],
  yard: [[5.8, 0, 11.6], [14.8, 0, -12.4]],
  duel: [[0.1, 0, 9.7], [10.1, 0, -10.3]],
  warehouse: [[8.5, 0, 11.5], [2.5, 0, -11.5]],
};
for (const id of Object.keys(SITES)) if (!MAPS[id].sites) MAPS[id].sites = SITES[id];

// Where the two sides of the bomb mode start (attackers, defenders) on the map whose own starts see each other down
// the hall: behind the stock at either end.
const H = Math.PI / 2;
MAPS.warehouse.bombStarts = [
  [[-20.5, 0, -7.5, -H], [-18.5, 0, -9.5, -H], [-18.5, 0, -5.5, -H], [-16.5, 0, -7.5, -H], [-21.2, 0, -10.5, -H]],
  [[20.5, 0, 7.5, H], [18.5, 0, 9.5, H], [18.5, 0, 5.5, H], [16.5, 0, 7.5, H], [20.95, 0, 9.95, H]],
];

export const MAP_ORDER = ['terminal', 'yard', 'duel', 'warehouse', 'qanat'];
