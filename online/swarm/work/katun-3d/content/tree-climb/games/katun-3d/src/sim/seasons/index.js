// CORE. One file per season: { enter(g), cue(g, row), step(g, dt), bell(g) }.
// cue is called once for every row of data/seasons.js timetable() when its time has come (lambs, flood, caravan, bear, wolves, gust ...).
import { spring } from './spring.js';
import { summer } from './summer.js';
import { autumn } from './autumn.js';
import { winter } from './winter.js';

export const SEASON_RULES = [spring, summer, autumn, winter];
