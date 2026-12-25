// Test hooks. main.js puts them on window.__qa when the test kit sets window.__QA__, players never get them.
// Everything except state() works only on the host, elsewhere it returns false.
import { DEG } from './math.js';
import { KIND } from './tables.js';
import { MOVER } from './space.js';

/** @param {any} net result of createNet @param {any} client result of createClient */
export function createQa(net, client) {
  /** Runs fn with the host's game, or returns false */
  const host = (fn) => {
    const s = net.state, g = s?.game;
    if (!g) return false;
    g.enter(s, net.ctx);
    const result = fn(g, s);
    return result === undefined ? true : result;
  };
  return {
    /** short summary: { phase, round, left, world, mode, hiders, movers, seats:{[index]:[role, score, alive]}, me:{role, mover, kind, dry} } */
    state: () => client.debug(),
    /** end the running phase now */
    skip: () => host((g) => {
      const r = g.r;
      if (r.phase === 'lobby') return g.s.lobby.phase === 'countdown' ? ((g.s.lobby.startsAt = g.time), true) : false;
      if (r.phase === 'podium') return ((g.s.lobby.endsAt = g.time), true);
      if (r.over) r.over = g.time;
      else r.endsAt = g.time;
    }),
    /** jump to a phase: 'role' 'hide' 'hunt' 'tail' 'reveal' 'score' 'podium', left = seconds it still lasts */
    phase: (name, left) => host((g, s) => {
      const { flow, lobby } = g;
      if (['lobby', 'podium'].includes(g.r.phase) && name !== 'podium' && name !== 'lobby') {
        s.lobby.phase = 'play';
        flow.startMatch();
      }
      if (name === 'role') flow.startRound();
      else if (name === 'hide') flow.setPhase('hide', left ?? 25);
      else if (name === 'hunt') {
        if (g.r.phase !== 'hunt') {
          flow.lastCall();
          flow.startHunt();
        }
      } else if (name === 'tail') {
        if (!['hunt', 'tail'].includes(g.r.phase)) {
          flow.lastCall();
          flow.startHunt();
        }
        const people = g.dryHiders().sort((a, b) => Number(a.bot) - Number(b.bot));
        for (const cat of people.slice(1)) g.verbs.water(g, cat);
        if (g.r.phase !== 'tail' && people[0]) flow.startTail(people[0]);
      } else if (name === 'reveal' || name === 'score') {
        if (!['reveal', 'score'].includes(g.r.phase)) {
          if (!['hunt', 'tail'].includes(g.r.phase)) {
            flow.lastCall();
            flow.startHunt();
          }
          flow.finish('hiders');
          flow.startReveal();
        }
        if (name === 'score') flow.setPhase('score', 8);
      } else if (name === 'podium') {
        if (g.r.phase === 'podium') return true;
        if (!s.match) return false;
        if (!g.r.result) {
          flow.finish('hiders');
          flow.startReveal();
        }
        s.last = { ...flow.result('match'), kind: 'match' };
        lobby.finish(s.lobby, { title: 'Hiders win' }, g.ctx);
        flow.yard('podium');
      } else return false;
      if (left !== undefined && g.r.endsAt) {
        g.r.endsAt = Math.round(g.time + left * 1000);
        g.r.total = Math.max(g.r.total, left);
      }
      return true;
    }),
    /** put a seat somewhere: { x, z, y?, yaw? (degrees) } */
    place: (seat, { x, z, y, yaw } = {}) => host((g) => {
      const cat = g.cat(seat);
      if (!cat) return false;
      g.unlock(cat);
      g.warp(cat, x, y ?? g.space.floor(x, z)?.y ?? 0, z, yaw === undefined ? cat.body.yaw : yaw * DEG, 1);
      g.sync(cat);
    }),
    /** make a seat a locked prop where it stands: kind = id from KINDS */
    dress: (seat, kind) => host((g) => {
      const cat = g.cat(seat), b = cat?.body;
      if (!cat || !KIND[kind]) return false;
      g.verbs.dress(g, cat, KIND[kind].index, 0, b.yaw);
      const spot = g.space.settle(KIND[kind].index, b.x, b.y, b.z, b.yaw, { skip: MOVER + cat.mover, reach: 1.5 });
      if (spot) g.warp(cat, spot.x, spot.y, spot.z, spot.yaw);
      return g.verbs.lock(g, cat, { x: b.x, y: b.y, z: b.z, yaw: b.yaw });
    }),
    /** soak: dry 0..1 */
    dry: (seat, dry) => host((g) => {
      const cat = g.cat(seat);
      if (!cat) return false;
      cat.dry = dry;
      if (dry <= 0) cat.role === 'patrol' ? g.verbs.sitDown(g, cat) : g.verbs.caught(g, cat, g.patrol()[0]);
      else cat.lastWater = cat.lastBack = g.time;
    }),
    /** seats of hiders and their mover ids, only for tests */
    movers: () => host((g) => Object.fromEntries([...g.r.cats.values()].filter((c) => c.mover >= 0).map((c) => [c.seat, c.mover]))) || {},
    /** bots stop thinking, for quiet pictures */
    calm: (on = true) => host((g) => void (g.calm = on)),
    net,
  };
}
