// Special buildings (house, well, belfry, market, cannon ...) that stand on a collider. Baked into src/data/maps.js.
import { MAPS } from '../../data/maps.js';

/** collider object -> { rock, object, angle }. Keyed by the rock object of MAPS, so never copy rocks. */
export const specialPlaces = new Map();
for (const map of MAPS) for (const rock of map.rocks) if (rock.place) specialPlaces.set(rock, { rock, object: rock.place, angle: rock.angle });
