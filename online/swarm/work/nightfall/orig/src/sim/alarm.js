// Sabotages and doors. Owner: core.
import { SABOTAGES } from '../data/sabotage.js';
import { REACH, HOLD, SABOTAGE, HEAR } from '../data/config.js';
import { deckOf, planOf, openPlan, living, team, dist, fx, note, no, rngOf, moveTo, setPose, cardOf } from './state.js';

const critical = (s) => !!s.alarm && SABOTAGES[s.alarm.kind].critical;
export { critical };

export function startSabotage(s, a, k) {
  const kind = SABOTAGES[k], now = s.now;
  if (!kind.built) no('not_now');
  if (kind.only && kind.only !== s.round.map) no('not_now');
  if (k === 'slam') {
    if (a.slamAt > now) no('not_ready');
    slam(s, a);
    a.slamAt = now + SABOTAGE.slamWait * 1000;
    return;
  }
  if (s.alarm || s.saboAt > now) no('not_ready');
  s.alarm = START[k](s);
  note(s, 'sabo', a.i, { v: Object.keys(SABOTAGES).indexOf(k) });
}
const base = (k, s, sites) => ({ kind: k, by: -1, from: s.now, until: s.now + SABOTAGES[k].limit * 1000, sites, hp: 0, shown: null, t: 0 });
const site = (p, need = 1) => ({ x: p.x, y: p.y, room: p.room ?? -1, hands: 0, need });
const START = {
  pressure(s) {
    const plan = openPlan(s), dry = deckOf(s).valves.filter((v) => plan.roomDry(v.room));
    let best = [dry[0], dry[1]], far = -1;
    for (let i = 0; i < dry.length; i++) for (let j = i + 1; j < dry.length; j++) if (dist(dry[i], dry[j]) > far) (far = dist(dry[i], dry[j])), (best = [dry[i], dry[j]]);
    return base('pressure', s, best.map((v) => site(v)));
  },
  blackout(s) {
    const plan = openPlan(s), dry = deckOf(s).breakers.filter((v) => plan.roomDry(v.room));
    return { ...base('blackout', s, [site(rngOf(s).pick(dry), 2)]), hp: SABOTAGES.blackout.breakers };
  },
  kraken(s) {
    const [x, y] = deckOf(s).map.kraken;
    fx(s, 'crash', x, y, -1, 60);
    return { ...base('kraken', s, [site({ x, y, room: deckOf(s).roomAt(x, y) }, 3)]), hp: SABOTAGES.kraken.hits, slapAt: s.now + 2000 };
  },
};
function slam(s, a) {
  const deck = deckOf(s), room = deck.roomAt(a.x, a.y), until = s.now + SABOTAGES.slam.limit * 1000;
  for (const d of deck.doors) if ((d.b === room || d.a === room) && openPlan(s).dry[d.a] && openPlan(s).dry[d.b] && !s.lab.shut.some((x) => x[0] === d.door)) s.lab.shut.push([d.door, until]);
  fx(s, 'door', a.x, a.y, -1, HEAR.door);
  // Nobody may stand inside a closing door.
  for (const o of living(s)) if (!planOf(s).clear(o.x, o.y, 0.3)) unstick(s, o);
}
export function unstick(s, a) {
  const plan = planOf(s);
  for (let r = 0.3; r < 3; r += 0.3) for (let k = 0; k < 12; k++) {
    const x = a.x + Math.cos((k * Math.PI) / 6) * r, y = a.y + Math.sin((k * Math.PI) / 6) * r;
    if (plan.clear(x, y)) return moveTo(a, x, y);
  }
  const p = deckOf(s).spawns[a.i % 10];
  moveTo(a, p.x, p.y);
}
/** One tap at the running alarm: a hit on the kraken. Valves and breakers are held, not tapped. */
export function fixTap(s, a) {
  const al = s.alarm;
  if (al?.kind !== 'kraken' || dist(a, al.sites[0]) > REACH.kraken + 0.4) no('too_far');
  if ((a.hitAt ?? 0) > s.now) return;
  a.hitAt = s.now + SABOTAGES.kraken.solo * 1000 - 60;
  al.hp--;
  setPose(a, 'whack', s.now + 250);
  fx(s, 'whack', al.sites[0].x, al.sites[0].y, a.i, 10);
  if (al.hp <= 0) (note(s, 'fix', a.i), endAlarm(s, true));
}
export function endAlarm(s, fixed) {
  if (!s.alarm) return;
  const late = s.work.shown >= SABOTAGE.lateCharge ? SABOTAGE.lateFactor : 1;
  s.saboAt = s.now + SABOTAGE.wait * 1000 * late * (cardOf(s)?.n.wait ?? 1);
  s.alarm = null;
  s.fixed = fixed;
}
/** @returns {boolean} true when a critical alarm has run out */
export function stepAlarm(s, dt) {
  s.lab.shut = s.lab.shut.filter((d) => d[1] > s.now);
  for (const key of Object.keys(s.push ?? {})) if (!s.lab.shut.some((d) => 'door' + d[0] === key)) delete s.push[key];
  const al = s.alarm;
  if (!al) return false;
  if (s.now >= al.until) {
    if (SABOTAGES[al.kind].critical) return true;
    endAlarm(s, false);
    return false;
  }
  if (al.kind === 'pressure') {
    for (const [n, p] of al.sites.entries()) p.hands = living(s).filter((a) => a.hold?.key === 'fix' + n).length;
    al.t = al.sites.every((p) => p.hands > 0) ? al.t + dt : Math.max(0, al.t - dt * 2);
    if (al.t >= HOLD.valves) {
      for (const a of living(s)) if (a.hold?.key.startsWith('fix')) note(s, 'fix', a.i);
      endAlarm(s, true);
    }
  } else if (al.kind === 'blackout') al.sites[0].hands = living(s).filter((a) => a.hold?.key.startsWith('fix')).length;
  else if (al.kind === 'kraken') {
    const p = al.sites[0];
    p.hands = living(s).filter((a) => dist(a, p) < REACH.kraken).length;
    if (s.now >= al.slapAt) {
      al.slapAt = s.now + SABOTAGES.kraken.slapEvery * 1000;
      for (const a of living(s)) {
        const d = dist(a, p);
        if (d > SABOTAGES.kraken.slapRange || a.hatch >= 0) continue;
        const k = SABOTAGES.kraken.slapPush / Math.max(0.2, d), to = planOf(s).slide(a.x, a.y, a.x + (a.x - p.x) * k, a.y + (a.y - p.y) * k + 0.01);
        moveTo(a, to.x, to.y);
        a.stuck = s.now + 500;
        setPose(a, 'slapped', s.now + 600);
        fx(s, 'slap', p.x, p.y, a.i, 12);
        note(s, 'slap', a.i);
      }
    }
  }
  return false;
}

/** What a body does while the big button is held. Same order as sim/reach.js. */
export function stepHolds(s, dt) {
  const pushers = {};
  for (const a of living(s)) {
    const next = a.holding && a.hatch < 0 && a.aboard < 0 && a.stuck <= s.now ? holdTarget(s, a) : null;
    if (!next) {
      a.hold = null;
      continue;
    }
    if (a.hold?.key !== next.key) a.hold = { ...next, t: 0 };
    a.hold.t += dt;
    if (next.key.startsWith('door')) (pushers[next.key] ??= []).push(a);
    else if (a.hold.t >= a.hold.need && next.done) {
      a.hold = null;
      next.done();
    }
  }
  for (const [key, list] of Object.entries(pushers)) {
    s.push ??= {};
    s.push[key] = (s.push[key] ?? 0) + dt / (list.length > 1 ? HOLD.doorPair : HOLD.doorAlone);
    for (const a of list) (a.hold.need = 1), (a.hold.t = Math.min(1, s.push[key]));
    if (s.push[key] < 1) continue;
    const index = Number(key.slice(4)), d = deckOf(s).doors[index];
    s.lab.shut = s.lab.shut.filter((x) => x[0] !== index);
    delete s.push[key];
    fx(s, 'groan', d.cx, d.cy, -1, HEAR.door);
    for (const a of list) (note(s, 'door', a.i), (a.hold = null));
  }
}
function holdTarget(s, a) {
  if (s.round.phase === 'run') {
    if (a.side === 'lurker') return null;
    const id = s.run.exits.findIndex((e) => e.open && dist(a, e) <= REACH.board);
    return id < 0 ? null : { key: 'board' + id, need: HOLD.board, done: () => board(s, a, id) };
  }
  if (s.round.phase !== 'tide') return null;
  const victim = living(s).find((o) => o !== a && o.swell && o.swell.at <= s.now && dist(a, o) <= REACH.burp + 0.3);
  if (victim)
    return {
      key: 'burp' + victim.i, need: HOLD.burp,
      done() {
        victim.swell = null;
        victim.stuck = s.now + 900;
        setPose(victim, 'balloon', s.now + 900);
        fx(s, 'burp', victim.x, victim.y, victim.i, 20);
        note(s, 'burp', a.i, { o: victim.i });
      },
    };
  const al = s.alarm;
  if (al && (al.kind === 'pressure' || al.kind === 'blackout')) {
    const n = al.sites.findIndex((p) => dist(a, p) <= REACH.use);
    if (n >= 0 && al.kind === 'pressure') return { key: 'fix' + n, need: HOLD.valves };
    if (n >= 0)
      return {
        key: 'fix' + n, need: HOLD.breaker,
        done() {
          fx(s, 'spark', a.x, a.y, a.i, 8);
          // Lurkers can stand here and only pretend.
          if (a.side === 'lurker') return;
          note(s, 'fix', a.i);
          if (--al.hp <= 0) endAlarm(s, true);
        },
      };
  }
  for (const [index] of s.lab.shut) {
    const d = deckOf(s).doors[index];
    if (Math.hypot(Math.max(d.x1, Math.min(d.x2, a.x)) - a.x, Math.max(d.y1, Math.min(d.y2, a.y)) - a.y) <= REACH.door) return { key: 'door' + index, need: 1 };
  }
  return null;
}
export function board(s, a, id) {
  s.run.exits[id].aboard.push(a.i);
  a.aboard = id;
  a.holding = false;
  a.hold = null;
  fx(s, 'board', a.x, a.y, a.i, 60);
  note(s, 'board', a.i);
}
export const lurkersAlive = (s) => team(s, 'lurker').length;
