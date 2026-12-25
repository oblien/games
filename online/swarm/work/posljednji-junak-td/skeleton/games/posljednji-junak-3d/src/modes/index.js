// The script of a match: camp, road, missions, Megdan, tally, results. Runs on the host. Uses src/sim only through its exports.
// SKELETON: camp -> one short fight on the opener map -> results. Package "modes" replaces the insides, the shape of `flow` stays.
import { NOBODY, dist, angleTo } from '../protocol.js';
import { BOOKS, MAPS } from '../data/maps.js';
import { FOE_KITS, BOT_NAMES } from '../data/content.js';
import { CANDLES, CROWD } from '../data/tune.js';
import { createWorld, enterPlace, crew, standing, nearestHero, spawnFoe, foeWind, foeShoot, foeBomb, reviveHero, isFree, random, say } from '../sim/index.js';

const freshRun = (world) => ({ mode: 'expedition', scene: (world.run?.scene ?? 0) + 1, phase: 'camp', place: 'camp', next: '', seed: world.seed, at: world.now, until: 0, book: 0, road: [], leg: 0, stars: [], candles: CANDLES.start, inat: 0, sabre: NOBODY, last: NOBODY, lastUntil: 0, difficulty: 'company' });

/**
 * @typedef {Object} Flow
 * @property {(ctx:object)=>object} fresh            new world in camp
 * @property {(world:object, opts:object, ctx:object)=>void} begin   the lobby says "play". opts = options of src/data/lobby.js
 * @property {(world:object, ctx:object)=>void} camp  back to camp
 * @property {(world:object, dt:number, ctx:object)=>object|null} step  after stepWorld. Returns the results object when the match is over: { title, rows: [{ id, score }], awards: [{ title, player, text }] }
 * @property {object} hooks                          think beaten full landed out, see stepWorld
 * @property {(world:object, hero:object, name:string, data:object, ctx:object)=>any} action   names of ACTIONS. Throw Error('reason') to refuse
 * @property {(world:object, seat:object)=>string} nameOf   name on the banner, bots get one of BOT_NAMES
 * @property {(world:object)=>object} shared         { run, goal, megdan, vote, tally }
 * @property {(world:object)=>object} save           part of Saved without v and lobby
 * @property {(world:object, saved:object, ctx:object)=>void} load
 */
export const flow = {
  fresh(ctx) {
    const world = createWorld({ seed: Math.floor(ctx.time) % 1e6 || 1, now: ctx.time });
    world.run = freshRun(world);
    enterPlace(world, 'camp');
    return world;
  },
  camp(world) { world.run = freshRun(world); world.goal = world.megdan = null; enterPlace(world, 'camp'); },
  begin(world, opts) {
    const book = BOOKS[opts.book] ?? BOOKS[0], id = book.openers[0], map = MAPS[id];
    world.run = { ...freshRun(world), mode: opts.mode, book: book.id, road: [id, book.middles[0], book.finale], phase: 'mission', place: 'map:' + id, difficulty: opts.level };
    enterPlace(world, world.run.place, world.heroes.map((h, i) => ({ x: map.start.x + (i - 1.5) * 34, y: map.start.y })));
    world.goal = { wave: 0, rest: world.now + 3000 };
  },
  step(world) {
    const goal = world.goal, run = world.run;
    if (run.phase !== 'mission' || !goal) return null;
    if (crew(world).length && !standing(world).length) return results(world, 'The road ends here');
    if (world.foes.length || world.now < goal.rest) return null;
    if (goal.wave === 3) return results(world, 'Mission held');
    const map = MAPS[run.road[0]], dice = random(world);
    for (let i = 0; i < 6 + goal.wave * 4; i++) {
      const at = nearestHero(world, map.start), a = dice() * 6.28, x = at.x + Math.cos(a) * 340, y = at.y + Math.sin(a) * 340;
      if (isFree(world, x, y)) spawnFoe(world, ['soldier', 'soldier', 'runner', 'guard', 'soldier', 'sharpshooter', 'sapper'][i % 7], x, y, { band: goal.wave });
    }
    goal.wave++;
    goal.rest = world.now + 2500;
    say(world, 'wave', { kind: 'alarm' });
    return null;
  },
  hooks: {
    think(world, foe) {
      const hero = nearestHero(world, foe);
      foe.target = hero?.slot ?? NOBODY;
      foe.goal = hero && { x: hero.x, y: hero.y };
      if (!hero || world.now < foe.restUntil) return;
      const kit = FOE_KITS[foe.kind], d = dist(foe, hero), angle = angleTo(foe, hero), busy = (state) => world.foes.filter((f) => f.state === state && f.target === hero.slot).length;
      if (foe.kind === 'sharpshooter') { if (d < kit.range && !busy('aim')) foeShoot(world, foe, angle); return; }
      if (foe.kind === 'sapper') { if (d < kit.range) foeBomb(world, foe, hero.x, hero.y); return; }
      if (d < (kit.charge?.range ?? kit.radius + 32) && busy('wind') < CROWD.attackers) foeWind(world, foe, angle);
    },
    out(world, hero) { reviveHero(world, hero, 60); },
  },
  action(world, hero, name) { if (name === 'emote' || name === 'look' || name === 'skip') return null; throw Error('Not possible now'); },
  nameOf(world, seat) { return seat.isBot ? BOT_NAMES.find((n) => !world.heroes.some((h) => h.on && h.name === n)) : seat.name; },
  shared(world) {
    const run = world.run, map = MAPS[run.road[0]];
    const goal = run.phase === 'mission' ? { mission: map.mission, step: world.goal.wave, text: 'fight', n: world.goal.wave, of: 3, until: 0, targets: [{ ...map.exit, r: 60, kind: 'home', lit: false, v: 0 }], boss: '' } : null;
    return { run, goal, megdan: null, vote: null, tally: null };
  },
  save: (world) => ({ run: world.run, goal: world.goal, megdan: world.megdan, rng: world.dice, crew: world.heroes.map((h) => ({ on: h.on, seat: h.seat, name: h.name, bot: h.bot, hero: h.hero, weapon: h.weapon, path: h.path, gifts: h.gifts, hp: Math.round(h.hp), hpMax: h.hpMax, x: Math.round(h.x), y: Math.round(h.y), rally: Math.round(h.rally), downs: h.downs, glory: h.glory, deeds: h.deeds, look: h.look })) }),
  load(world, saved) {
    Object.assign(world, { run: saved.run, goal: saved.goal, megdan: saved.megdan, dice: saved.rng });
    enterPlace(world, saved.run.place);
    saved.crew.forEach((c, i) => { Object.assign(world.heroes[i], c); });
    world.run.scene++;
  },
};
function results(world, title) {
  world.goal = null;
  world.run.phase = 'end';
  return { title, rows: crew(world).map((h) => ({ id: h.seat, score: Math.round(h.glory) })).sort((a, b) => b.score - a.score), awards: [] };
}
