// CORE. Building sites: parts in any order, eight blows, then the blueprint works until the end of the year.
// What a finished one changes stands in EFFECTS (data/blueprints.js) and is asked with g.built(home, id) where the number matters.
import { STARS, WORK, YARD } from '../data/rules.js';
import { blueprint } from '../data/blueprints.js';
import { bank, count } from './acts.js';
import { siteSpot } from './aim.js';

/** The picked card becomes a scaffold in the yard. Parts of an unfinished old one go to the wood pile.
 * One Village builds where the least stands. @returns {number} home index, -1: no place */
export function openSite(g, house, id) {
  const { homes } = g.m;
  if (!blueprint(id)) return -1;
  const own = homes.map((h, p) => p).filter((p) => homes[p].house === house && !homes[p].dark && !homes[p].built.includes(id));
  if (!own.length) return -1;
  const p = own.sort((a, b) => homes[a].built.length + (homes[a].site ? 1 : 0) - homes[b].built.length - (homes[b].site ? 1 : 0))[0], home = homes[p];
  if (home.site) home.pile = Math.min(YARD.pileMax, home.pile + home.site.wood);
  home.site = { id, wood: 0, stone: 0, blows: 0 };
  return p;
}
export function hammer(g, b, p) {
  const home = g.m.homes[p], { site } = home, left = WORK.hammers - ++site.blows;
  count(b, 'hammers');
  g.emit('hammer', { p, b: b.id, left: Math.max(0, left) });
  if (left > 0) return;
  const at = siteSpot(g.ground, p, site.id);
  home.built.push(site.id);
  home.site = null;
  g.emit('built', { p, h: home.house, id: site.id });
  bank(g, home.house, STARS.blueprint, 'blueprint', at.x, at.z, b);
}
