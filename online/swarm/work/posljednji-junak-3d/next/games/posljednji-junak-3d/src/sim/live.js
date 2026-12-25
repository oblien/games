// Small shared facts of the running step: the hooks of the mission, and whether this is the private world of one player's browser.
const hooksFor = new WeakMap();
const NONE = Object.freeze({});
export const useHooks = (world, hooks) => { hooksFor.set(world, hooks ?? NONE); };
/** Hooks of the last stepWorld. Kept between steps, so blows that a script deals itself are reported too. */
export const hooksOf = (world) => hooksFor.get(world) ?? NONE;
/**
 * world.ghost = slot of the own hero in a player's private prediction world, otherwise missing.
 * There the same rules run, but nothing is decided: foes and friends are puppets taken from the screen, blows only tell what they would show.
 */
export const isGhost = (world) => world.ghost !== undefined;
export const ownOnly = (world, hero) => world.ghost === undefined || world.ghost === hero.slot;
