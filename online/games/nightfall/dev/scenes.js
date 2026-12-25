// Ready made situations for screenshots and tests: await __qa.scene('blackout'). They push the real rules around, so every part shows its real picture.
// Only in solo or as host, only under __QA__. Owner: core. walk crowd kill body blackout pressure kraken flood meeting floor ghost run swim trench results
import { startMeeting, startRun, finish, startRound, startTide, tideOver } from '../src/sim/flow.js';
import { startSabotage } from '../src/sim/alarm.js';
import { die } from '../src/sim/acts.js';
import { deckOf, living, moveTo, everyone, openPlan } from '../src/sim/state.js';

export function createScenes({ session }) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  return async function scene(name, { side = 'crew', map = 'reef', spot = 0 } = {}) {
    // Leave the title screen like a player would.
    [...document.querySelectorAll('button')].find((b) => b.offsetParent && /wind-ups|practice|alone/i.test(b.textContent))?.click();
    await wait(60);
    const { state: s, ctx } = session.debug, me = () => s.actors.find((a) => a?.seat === session.me);
    if (name === 'lobby') return true;
    s.lobby.opts.map = name === 'trench' ? 'trench' : map;
    s.lobby.opts.bots = 8;
    s.wish = side;
    s.lobby.phase = 'play';
    startRound(s, ctx);
    if (name === 'deal') return true;
    startTide(s, true);
    s.round.until += 600000;
    const a = me(), deck = deckOf(s), others = living(s).filter((o) => o !== a), room = deck.rooms[spot];
    for (const o of living(s)) o.killAt = s.now + 1e6;
    s.saboAt = s.now + 1e6;
    const near = (o, n, r = 1.7) => {
      const p = [...Array(24)].map((_, k) => ({ x: a.x + Math.cos(n * 2.4 + k) * (r + k * 0.05), y: a.y + Math.sin(n * 2.4 + k) * (r + k * 0.05) })).find((q) => openPlan(s).clear(q.x, q.y));
      if (p) moveTo(o, p.x, p.y);
    };
    if (name !== 'meeting' && name !== 'floor') moveTo(a, room.x + room.w / 2 + 1.2, room.y + room.h - 1.6);
    if (name === 'crowd' || name === 'blackout' || name === 'kill' || name === 'body') others.slice(0, name === 'crowd' ? 7 : 2).forEach((o, n) => near(o, n));
    const lurker = everyone(s).find((o) => o.side === 'lurker');
    if (name === 'kill') die(s, a, lurker === a ? others[0] : lurker, 0);
    if (name === 'body') die(s, others[0], lurker, 0);
    if (['blackout', 'pressure', 'kraken'].includes(name)) (s.saboAt = 0), startSabotage(s, lurker, name);
    if (name === 'flood') s.round.until = s.now + 200, tideOver(s);
    if (name === 'meeting' || name === 'floor') {
      die(s, others.find((o) => o.side === 'crew'), lurker, 0);
      startMeeting(s, 'body', a.i, s.bodies[0].i);
      if (name === 'floor') for (let k = 0; k < 60 && s.round.phase !== 'floor'; k++) (s.round.until = s.now), await wait(50);
    }
    if (name === 'ghost') die(s, a, lurker === a ? others[0] : lurker, 0), await wait(1800);
    if (name === 'run' || name === 'swim') startRun(s, name === 'run' ? 'launch' : 'swim'), moveTo(a, deck.sub.x - 4, deck.sub.y + 1);
    if (name === 'results') finish(s, 'crew', 'launch');
    return true;
  };
}
