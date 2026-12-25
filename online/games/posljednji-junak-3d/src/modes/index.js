// The script of a match: camp, road, missions, tally, Megdan, camp stop, results. Runs on the host. Uses src/sim only through its exports.
//
//   ground.js    ways, gates on the roads          garrison.js  who comes and what soldiers do        bosses.js  leaders and bosses
//   missions/*   one script per mission            gifts.js     cards and paths                       megdan.js  rounds, points, twists
//   glory.js     awards, tally, results            save.js      checkpoint
import { EMOTES, NOBODY, SLOTS, TAU, dist } from '../protocol.js';
import { BOOKS, DAWN_MAPS, MAPS } from '../data/maps.js';
import { CAMP } from '../data/places.js';
import { BOT_NAMES, FOE_KITS } from '../data/content.js';
import { CANDLES, INAT, LAST, PHASE, RALLY } from '../data/tune.js';
import { addThing, addZone, cheer, createWorld, crew, cue, deed, dress, enterPlace, isDown, isFree, placeHero, random, removeThing, reviveHero, say, setAct, spawnFoe, standing, thingOf } from '../sim/index.js';
import { brain, isBoss, mend, regroup, release } from './garrison.js';
import { dangers, sweepLane } from './bosses.js';
import { freeNear } from './ground.js';
import { SCRIPTS } from './scripts.js';
import { comeBack, mapOf, middle, seal } from './missions/kit.js';
import { catchUp, choose, choosePath, offer, stepCards } from './gifts.js';
import { arenaOf, cabbageLands, openMegdan, outOfRing, pickTwist, publicMegdan, ranks, stepMegdan } from './megdan.js';
import { results, tally, turnPage, winner } from './glory.js';
import { load, save } from './save.js';
import { TICKS } from './limits.js';

/**
 * @typedef {Object} Flow
 * @property {(ctx:object)=>object} fresh            new world in camp
 * @property {(world:object, opts:object, ctx:object)=>void} begin   the lobby says "play". opts = options of src/data/lobby.js
 * @property {(world:object, ctx:object)=>void} camp  back to camp
 * @property {(world:object, opts:object)=>void} preview  optional, in camp: tells run.next as soon as the options are known, so that the picture can build the first map
 * @property {(world:object, dt:number, ctx:object)=>object|null} step  after stepWorld. Returns the results object when the match is over: { title, rows: [{ id, score }], awards: [{ title, player, text }] }
 * @property {object} hooks                          think beaten full landed caught out, see stepWorld
 * @property {(world:object, hero:object, name:string, data:object, ctx:object)=>any} action   names of ACTIONS. Throw Error('reason') to refuse
 * @property {(world:object, seat:object)=>string} nameOf   name on the banner, bots get one of BOT_NAMES
 * @property {(world:object)=>object} shared         { run, goal, megdan, vote, tally }
 * @property {(world:object)=>object} save           part of Saved without v and lobby
 * @property {(world:object, saved:object, ctx:object)=>void} load
 */
const freshRun = (world) => ({ mode: 'expedition', scene: ((world.run?.scene ?? 0) + 1) % 1e6, phase: 'camp', place: 'camp', next: '', seed: random(world).int(1, 999999), at: Math.round(world.now), until: 0, book: 0, road: [], leg: 0, stars: [], candles: CANDLES.start, inat: 0, sabre: NOBODY, last: NOBODY, lastUntil: 0, difficulty: 'company' });
const people = (world) => crew(world).filter((h) => !h.bot);
const nobodyLeft = 'Not possible now', late = 'Too late';

// ---------------------------------------------------------------------------------------------------------------------- phases
function phase(world, name, ms = 0) { const run = world.run; Object.assign(run, { phase: name, at: Math.round(world.now), until: ms ? Math.round(world.now + ms) : 0 }); world.skips = 0; }
function toCamp(world, spots) {
  enterPlace(world, 'camp', spots);
  spawnFoe(world, 'dummy', CAMP.dummy.x, CAMP.dummy.y);
}
/** Four places around a point that stand on free ground */
function spotsAt(world, place, at) {
  world.place = place; // the free-ground test needs the colliders of the new place
  const half = place.startsWith('map') ? { x: 935, y: 640 } : CAMP.half;
  world.half = { ...half };
  world.ring = null;
  return Array.from({ length: SLOTS }, (_, i) => { const p = freeNear(world, at.x + (i - 1.5) * 38, at.y + (i % 2) * 22); return { ...p, a: Math.atan2(-at.y, -at.x) }; });
}
export function startLeg(world) {
  const run = world.run, id = run.road[run.leg], map = MAPS[id], place = 'map:' + id, mission = run.mode === 'dawn' ? 'dawn' : map.mission;
  run.scene++;
  Object.assign(run, { place, next: '', last: NOBODY, lastUntil: 0 });
  enterPlace(world, place, spotsAt(world, place, mission === 'dawn' ? { x: map.exit.x, y: map.exit.y + 70 } : map.start));
  phase(world, 'intro', PHASE.intro);
  world.tally = null;
  world.megdan = null;
  for (const h of crew(world)) { turnPage(h); h.rally = Math.max(h.rally, run.leg ? RALLY.start : RALLY.firstMatch); h.embers = 0; }
  const goal = (world.goal = { mission, step: 0, text: '', n: 0, of: 0, until: 0, base: { x: map.start.x, y: map.start.y }, at: { x: map.exit.x, y: map.exit.y }, queue: [], posts: {}, jobs: {}, away: {}, peace: Math.round(world.now + PHASE.intro - 1500), seal: 0, gift: 0, marks: 0, candle: run.candles, here: crew(world).reduce((n, h) => n | (1 << h.slot), 0) });
  if (mission === 'dawn') goal.base = { x: map.exit.x, y: map.exit.y + 70 };
  SCRIPTS[mission].begin(world, goal, map);
  SCRIPTS[mission].enter(world, goal, map);
}
function endLeg(world, won, ctx) {
  const run = world.run, goal = world.goal;
  goal.over = true;
  goal.queue = [];
  goal.until = 0;
  const lit = won && run.candles >= goal.candle + (goal.seal >= 1 ? 1 : 0);
  run.stars[run.leg] = won ? 1 + (goal.seal >= 1 ? 1 : 0) + (lit ? 1 : 0) : 0;
  run.last = NOBODY;
  for (const h of crew(world)) {
    if (h.act === 'away') comeBack(world, h); else if (h.downUntil || h.hp <= 0) reviveHero(world, h, 45);
    if (h.carry) { const t = thingOf(world, h.carry); h.carry = 0; if (t) removeThing(world, t); }
    h.safeUntil = world.now + 1e5;
    h.cards ??= null;
  }
  world.zones = world.zones.filter((z) => !z.blow && !z.hurt);
  world.boss = 0;
  if (won) for (const h of standing(world)) if (h.act === 'idle' && h.bot) setAct(world, h, 'taunt', 2200);
  world.tally = tally(world, won, run.stars[run.leg]);
  say(world, 'leg', { won, stars: run.stars[run.leg], rows: world.tally.rows.map((r) => ({ slot: r.slot, glory: r.glory })) });
  phase(world, 'tally', won ? PHASE.tally : TICKS.lost);
  const last = run.leg >= 2 || !won || run.mode !== 'expedition';
  run.next = won && run.duels && run.mode === 'expedition' && crew(world).length > 1 ? 'ring:' + ['guvno', 'bridge', 'lake'][run.leg] : 'camp';
  if (!last && run.leg === 0) openVote(world);
  run.lost = !won;
  ctx?.save?.();
}
function afterTally(world, ctx) {
  const run = world.run;
  world.goal = null;
  if (run.lost || run.mode === 'dawn') return finish(world);
  if (run.next.startsWith('ring:')) {
    run.scene++;
    run.place = run.next;
    phase(world, 'megdan', 0);
    openMegdan(world, { arena: arenaOf({ place: run.place }), forSabre: true, crown: run.leg === 2, picker: run.leg && world.heroes[run.tail]?.on ? run.tail : NOBODY });
    run.next = 'camp';
    world.tally = null;
    ctx?.save?.();
    return null;
  }
  return run.leg < 2 ? stop(world, ctx) : finish(world);
}
/** Fifteen seconds at the fire: gift, weapon path after the first leg, another hero if you like. */
function stop(world, ctx) {
  const run = world.run;
  run.scene++;
  run.place = 'camp';
  world.megdan = null;
  world.tally = null;
  for (const h of crew(world)) fitBack(h);
  toCamp(world);
  phase(world, 'stop', PHASE.stop);
  run.next = run.road[run.leg + 1] >= 0 ? 'map:' + run.road[run.leg + 1] : '';
  offer(world);
  if (run.leg === 0) for (const h of crew(world)) if (!h.path) h.askPath = true;
  ctx?.save?.();
  return null;
}
/** Health after a Megdan is the health of the road again. */
function fitBack(hero) {
  const { hp, gifts, rally } = hero;
  dress(null, hero, hero.hero, hero.weapon);
  void hp; void gifts;
  hero.rally = Math.max(rally, RALLY.start);
  hero.hp = hero.hpMax;
}
function finish(world) {
  const run = world.run, best = winner(world);
  let title;
  if (run.mode === 'megdan') { const w = world.heroes[world.megdan.winner]; title = (w?.name || 'Nobody') + ' wins the Megdan'; } else if (run.mode === 'dawn') title = run.lost ? 'The fire went out' : 'The sun is up';
  else title = run.lost ? 'The road ends at ' + MAPS[run.road[run.leg]].place : (best?.name ?? 'Nobody') + ' is the Last Hero';
  run.next = 'camp';
  world.goal = null;
  phase(world, 'end', 0);
  const out = results(world, title, { won: !run.lost, again: run.lost && run.mode === 'expedition' ? 'leg' : 'road', sabre: run.sabre });
  if (run.mode === 'megdan' && world.megdan) { const m = world.megdan, order = ranks(world); out.rows = order.map((s) => ({ id: world.heroes[s].seat, score: m.score[s] })); }
  return out;
}

// ------------------------------------------------------------------------------------------------------------------------ vote
function openVote(world) { const run = world.run; world.vote = { kind: 'map', cards: [...BOOKS[run.book].middles], votes: {}, until: Math.round(world.now + (run.duels ? TICKS.vote : TICKS.voteShort)) }; }
function stepVote(world) {
  const v = world.vote, run = world.run;
  if (!v) return;
  const voters = people(world), all = voters.length > 0 && voters.every((h) => h.slot in v.votes);
  if (all) v.until = Math.min(v.until, Math.round(world.now + 900));
  if (world.now < v.until) return;
  const sums = v.cards.map((_, i) => Object.values(v.votes).filter((x) => x === i).length), top = Math.max(...sums), best = sums.flatMap((n, i) => (n === top ? [i] : []));
  const i = best.includes(v.votes[run.sabre]) ? v.votes[run.sabre] : random(world).pick(best);
  run.road = [run.road[0], v.cards[i], run.road[2]];
  world.vote = null;
  if (run.phase === 'stop') run.next = 'map:' + run.road[1];
}

// --------------------------------------------------------------------------------------------------------------------- mission
function candle(world, ctx, why) {
  const run = world.run, goal = world.goal, script = SCRIPTS[goal.mission];
  delete goal.fallen;
  run.candles--;
  if (run.candles <= 0) { run.candles = 0; say(world, 'candle', { left: 0, inat: run.inat }); return endLeg(world, false, ctx); }
  run.inat = Math.min(INAT.max, run.inat + 1);
  run.last = NOBODY;
  say(world, 'candle', { left: run.candles, inat: run.inat, why });
  for (const h of crew(world)) {
    const a = (h.slot * TAU) / 4 + 0.6, p = freeNear(world, goal.base.x + Math.cos(a) * 42, goal.base.y + Math.sin(a) * 42);
    if (h.downUntil || h.hp <= 0 || h.act === 'away') reviveHero(world, h, h.hpMax);
    h.hp = h.hpMax; h.stamina = 100; h.downs = 0;
    if (h.act === 'away' || why !== 'prize') { setAct(world, h, 'idle'); placeHero(world, h, p.x, p.y); }
    h.safeUntil = world.now + TICKS.peace;
  }
  goal.away = {};
  regroup(world, undefined, TICKS.peace);
  script.recover?.(world, goal);
  ctx?.save?.();
}
function stepMission(world, dt, ctx) {
  const run = world.run, goal = world.goal, now = world.now, script = SCRIPTS[goal.mission], map = mapOf(world);
  if (run.phase === 'intro' && now >= run.until) phase(world, 'mission');
  // Somebody new on a free slot: beside a friend, with as many gifts as the others have.
  for (const h of world.heroes) if (h.on !== !!(goal.here & (1 << h.slot))) {
    goal.here ^= 1 << h.slot;
    if (!h.on) continue;
    catchUp(world, h);
    h.deeds.late = 1;
    const friend = standing(world).filter((o) => o !== h)[0];
    if (friend && (dist(friend, h) > 420 || !isFree(world, h.x, h.y, 10))) { const p = freeNear(world, friend.x + 30, friend.y + 24); placeHero(world, h, p.x, p.y); }
  }
  release(world);
  dangers(world);
  const out = script.step(world, goal, dt, map);
  seal(world, dt);
  for (const [slot, at] of Object.entries(goal.away)) if (now >= at && standing(world).length) comeBack(world, world.heroes[slot]);
  if (goal.keep) { goal.keep = false; ctx?.save?.(); }
  if (out === 'won') return endLeg(world, true, ctx);
  if (out === 'dead') return endLeg(world, false, ctx);
  if (out === 'lost') return candle(world, ctx, 'prize');
  if (crew(world).length && !standing(world).length) { goal.fallen ??= now; if (now - goal.fallen > TICKS.fall) return candle(world, ctx, 'down'); } else delete goal.fallen;
  return null;
}
/** Things that happened in this tick, read from the reliable events and cues of the core */
function listen(world, dt) {
  const run = world.run;
  for (const [name, data] of [...world.said]) {
    // Whoever revives the holder of the Golden Sabre keeps it.
    if (name === 'up' && data.slot === run.sabre && data.by !== undefined && data.by !== NOBODY && data.by !== data.slot && world.heroes[data.by]?.on) { giveSabre(world, data.by, 'revive'); world.heroes[data.by].deeds.kidnap = (world.heroes[data.by].deeds.kidnap ?? 0) + 1; }
  }
  if (world.goal) for (const c of world.cues) if (c.kind === 'hit' && c.foe && c.who < SLOTS) { const f = world.foes.find((x) => x.id === c.foe); if (f && (f.kind === 'leader' || isBoss(f))) f.memo.by = (f.memo.by ?? 0) | (1 << c.who); }
  for (const h of crew(world)) {
    if (isDown(h) || h.act === 'away') h.deeds.downSeconds = (h.deeds.downSeconds ?? 0) + dt;
    else if (h.rally >= 100 && world.goal && !world.goal.over) h.deeds.fullRally = (h.deeds.fullRally ?? 0) + dt;
    // Bots on the ground cheer for the Last Hero, three taps per second.
    if (h.bot && isDown(h) && run.last !== NOBODY && world.now > (h.cheerAt ?? 0)) { h.cheerAt = world.now + 340; cheer(world, h, LAST.cheer); }
  }
  // The holder is gone for good: the sabre lies where they stood.
  if (run.sabre !== NOBODY && !world.heroes[run.sabre].on && run.phase !== 'camp') {
    const h = world.heroes[run.sabre];
    say(world, 'sabre', { slot: NOBODY, from: run.sabre, why: 'dropped', x: Math.round(h.x), y: Math.round(h.y) });
    run.sabre = NOBODY;
    if (world.goal) { const p = freeNear(world, h.x, h.y); addThing(world, 'sabre', p.x, p.y, { tag: 'sabre' }); }
  }
  for (const t of world.things) if (t.kind === 'sabre') { const h = standing(world).find((x) => dist(x, t) < 34); if (h) { removeThing(world, t); giveSabre(world, h.slot, 'found'); break; } }
}
function giveSabre(world, slot, why) {
  const run = world.run, from = run.sabre;
  if (slot === from) return;
  run.sabre = slot;
  say(world, 'sabre', { slot, ...(from !== NOBODY ? { from } : {}), why });
}

export const flow = {
  fresh(ctx) {
    const world = createWorld({ seed: Math.floor(ctx.time) % 1e6 || 1, now: ctx.time });
    world.run = freshRun(world);
    world.vote = world.tally = null;
    toCamp(world);
    return world;
  },
  camp(world) {
    world.run = freshRun(world);
    world.goal = world.megdan = world.vote = world.tally = null;
    for (const h of world.heroes) { Object.assign(h, { gifts: {}, fusions: [], path: 0, cards: null, cardsUntil: 0, askPath: false, glory: 0, embers: 0, deeds: {}, past: {}, mark: 0, rally: RALLY.start }); if (h.on) dress(world, h, h.hero, h.weapon); }
    toCamp(world);
  },
  preview(world, opts) {
    if (world.run.phase !== 'camp') return;
    const next = opts.mode === 'megdan' ? 'ring:' + arenaFor(world.run) : 'map:' + (opts.mode === 'dawn' ? DAWN_MAPS[opts.book] ?? DAWN_MAPS[0] : openerFor(world.run, opts.book));
    if (world.run.next !== next) world.run.next = next;
  },
  begin(world, opts, ctx) {
    const old = world.run, again = old.phase === 'end' && old.lost && old.mode === 'expedition' && opts.mode === 'expedition' && old.book === opts.book;
    world.vote = world.tally = world.goal = world.megdan = null;
    if (again) { // "Try this leg again": same gifts, one candle
      Object.assign(old, { candles: 1, lost: false, difficulty: opts.level, duels: opts.sabre !== false });
      for (const h of crew(world)) { fitBack(h); h.glory = h.mark ?? h.glory; h.deeds = {}; }
      startLeg(world);
      ctx?.save?.();
      return;
    }
    const run = (world.run = { ...freshRun(world), seed: old.seed ?? 1, mode: opts.mode ?? 'expedition', difficulty: opts.level ?? 'company', duels: opts.sabre !== false, tail: NOBODY }), book = BOOKS[opts.book] ?? BOOKS[0];
    run.book = book.id;
    for (const h of world.heroes) { Object.assign(h, { gifts: {}, fusions: [], path: 0, cards: null, cardsUntil: 0, askPath: false, glory: 0, embers: 0, deeds: {}, past: {}, mark: 0, rally: RALLY.firstMatch, carry: 0 }); if (h.on) { dress(world, h, h.hero, h.weapon); h.hp = h.hpMax; } }
    if (run.mode === 'megdan') {
      run.place = 'ring:' + arenaFor(run);
      run.next = 'camp';
      phase(world, 'megdan');
      openMegdan(world, { arena: arenaFor(run) });
    } else {
      run.road = run.mode === 'dawn' ? [DAWN_MAPS[book.id]] : [openerFor(run, book.id), -1, book.finale];
      run.stars = run.mode === 'dawn' ? [null] : [null, null, null];
      if (run.mode === 'dawn') run.candles = 2;
      startLeg(world);
    }
    ctx?.save?.();
  },
  step(world, dt, ctx) {
    const run = world.run, now = world.now;
    listen(world, dt);
    stepVote(world);
    if (['intro', 'mission', 'stop', 'tally'].includes(run.phase)) stepCards(world);
    const all = people(world), skipped = all.length > 0 && all.every((h) => world.skips & (1 << h.slot));
    switch (run.phase) {
      case 'intro': case 'mission': stepMission(world, dt, ctx); return null;
      case 'tally': if (now >= run.until || (skipped && now > run.at + 1500)) return afterTally(world, ctx); return null;
      case 'megdan':
        if (!stepMegdan(world, dt)) return null;
        if (run.mode === 'megdan') return finish(world);
        { const order = ranks(world); run.tail = order.at(-1) ?? NOBODY; if (order.length && run.duels) giveSabre(world, order[0], 'won'); }
        if (run.leg < 2) return stop(world, ctx);
        for (const h of crew(world)) fitBack(h);
        return finish(world);
      case 'stop': {
        if (world.vote || (now < run.until && !(skipped && now > run.at + 1200))) return null;
        for (const h of crew(world)) { if (h.cards) choose(world, h, 0); if (h.askPath) choosePath(world, h, 1); }
        run.leg++;
        startLeg(world);
        ctx?.save?.();
        return null;
      }
      default: return null;
    }
  },
  hooks: {
    think: brain,
    beaten(world, foe, by) {
      const hero = world.heroes[by];
      if (hero && foe.kind === 'drummer') hero.deeds.drummer = (hero.deeds.drummer ?? 0) + 1;
      if (foe.kind === 'leader' || isBoss(foe)) {
        const name = foe.kind === 'leader' ? 'leader' : 'boss', mask = (foe.memo.by ?? 0) | (hero ? 1 << by : 0);
        for (const h of crew(world)) if (mask & (1 << h.slot)) { deed(world, h, name); if (name === 'leader') h.rally = Math.min(100, h.rally + RALLY.leader); }
        if (world.boss === foe.id) world.boss = 0;
      }
    },
    full(world, zone) {
      if (zone.tag === 'mend') mend(world, zone);
      if (zone.tag === 'lane') sweepLane(world, zone);
      if (zone.kind === 'disc' && zone.blow) {
        for (const h of standing(world)) if (dist(h, zone) <= zone.r && h.safeUntil >= world.now + 400 && ['stagger', 'tumble', 'down'].includes(h.act)) h.deeds.disc = (h.deeds.disc ?? 0) + 1;
        if (zone.tag === 'storm') cue(world, 'thunder', zone);
      }
    },
    landed(world, shot) {
      const thing = shot.thing ? thingOf(world, shot.thing) : null;
      if (thing) {
        if (thing.holder !== NOBODY || !world.goal) return;
        thing.by = shot.by;
        // In a hut or behind the border: beside it. In a well: somebody has to fish it out for three seconds.
        if (!isFree(world, thing.x, thing.y, 15)) {
          const well = mapOf(world).rocks.some((r) => r.place === 'well' && dist(r, thing) < r.r + 6), p = freeNear(world, thing.x, thing.y);
          Object.assign(thing, p);
          if (well) { thing.freeAt = world.now + 3000; const h = world.heroes[shot.by]; if (h) h.deeds.well = (h.deeds.well ?? 0) + 1; }
        }
      } else if (shot.kind === 'cabbage' && !shot.done2 && shot.settled === undefined) cabbageLands(world, shot);
    },
    caught(world, thing, hero, from) { if (world.goal && from) world.goal.pass = { from: from.slot, at: Math.round(world.now) }; },
    out(world, hero, how, by) {
      if (world.megdan && world.ring) return outOfRing(world, hero, how, by);
      const goal = world.goal;
      if (!goal || goal.over) { reviveHero(world, hero, 60); return; }
      setAct(world, hero, 'away');
      Object.assign(hero, { downUntil: 0, hp: 0, aid: 0 });
      goal.away[hero.slot] = Math.round(world.now + TICKS.away);
    },
  },
  action(world, hero, name, data) {
    const run = world.run, now = world.now, i = Number.isInteger(data.i) ? data.i : -1;
    switch (name) {
      case 'emote':
        if (!EMOTES.includes(data.id)) throw Error(nobodyLeft);
        if (now < (hero.emoteAt ?? 0) + 700) return null;
        Object.assign(hero, { emote: data.id, emoteAt: now });
        say(world, 'emote', { slot: hero.slot, id: data.id });
        if (data.id === 'here' && world.zones.length < 18) addZone(world, 'mark', hero.x, hero.y, 40, 4000, { tag: 'mark' });
        return null;
      case 'look': {
        const look = { ...hero.look };
        for (const key of ['cape', 'hat', 'face', 'trail', 'toss']) if (Number.isInteger(data[key]) && data[key] >= 0 && data[key] < 16) look[key] = data[key];
        hero.look = look;
        return null;
      }
      case 'hero':
        if (run.phase !== 'camp' && run.phase !== 'stop') throw Error(nobodyLeft);
        dress(world, hero, data.hero ?? hero.hero, data.weapon ?? hero.weapon);
        hero.hp = hero.hpMax;
        return null;
      case 'path':
        if (!hero.askPath) throw Error(late);
        if (data.path !== 1 && data.path !== 2) throw Error(nobodyLeft);
        choosePath(world, hero, data.path);
        return null;
      case 'gift':
        if (!hero.cards) throw Error(late);
        if (!hero.cards[i]) throw Error(nobodyLeft);
        return choose(world, hero, i);
      case 'vote':
        if (!world.vote) throw Error(late);
        if (i < 0 || i >= world.vote.cards.length) throw Error(nobodyLeft);
        world.vote = { ...world.vote, votes: { ...world.vote.votes, [hero.slot]: i } };
        return null;
      case 'twist': pickTwist(world, hero, i); return null;
      case 'cheer': if (now < (hero.cheerAt ?? 0)) return 0; hero.cheerAt = now + 300; return cheer(world, hero, Number(data.n) || 0);
      case 'skip': if (run.phase === 'tally' || run.phase === 'stop') world.skips = (world.skips ?? 0) | (1 << hero.slot); return null;
      default: throw Error(nobodyLeft);
    }
  },
  nameOf(world, seat) { return seat.isBot ? BOT_NAMES.find((n) => !world.heroes.some((h) => h.on && h.name === n)) ?? 'Mirko' : seat.name; },
  shared(world) { return { run: world.run, goal: goalView(world), megdan: publicMegdan(world.megdan), vote: world.vote ?? null, tally: world.tally ?? null }; },
  save,
  load,
};
const openerFor = (run, book) => { const list = (BOOKS[book] ?? BOOKS[0]).openers; return list[run.seed % list.length]; };
const arenaFor = (run) => ['guvno', 'bridge', 'lake'][run.seed % 3];
/** What everybody sees of the mission */
export function goalView(world) {
  const goal = world.goal;
  if (!goal || goal.over || !['intro', 'mission'].includes(world.run.phase)) return null;
  const map = mapOf(world), targets = SCRIPTS[goal.mission].targets(world, goal, map);
  if (goal.seal < 1) targets.push({ x: map.seal.x, y: map.seal.y, r: 40, kind: 'seal', lit: false, v: 0 });
  return { mission: goal.mission, step: goal.step, text: goal.text, n: goal.n, of: goal.of, until: goal.until, targets, boss: goal.out ? goal.foe : '', ...(goal.stuck ? { pulse: Math.round(goal.pulse) } : {}), ...(goal.dead ? { dead: true } : {}) };
}
/** What bots may do for the mission, see missions/kit.js */
export function tasksFor(world, hero) {
  const goal = world.goal;
  return goal && !goal.over ? SCRIPTS[goal.mission].tasks(world, goal, mapOf(world), hero) : [];
}
export const teamCenter = middle;
export const kitOf = (kind) => FOE_KITS[kind];
