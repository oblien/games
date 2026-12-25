// The day: phases, the programme, cannon flights, glow. Everything about "what happens next" lives here.
// This first version runs a complete day with whatever events exist. docs/PLAN.md lists what the sim package adds.
import { dur, tempo, DAYS, TEMPO } from '../core/tempo.js';
import { DECK, EVENTS, GLOW, TWISTS } from '../core/content.js';
import { OPTIONS } from '../core/protocol.js';
import { SITES } from '../core/sites.js';
import { near as spots } from '../events/tools.js';
import { createRng, hash } from '../../../../shared/rng.js';

export const newFest = () => ({
  mode: 'island', phase: 'free', t0: 0, t1: 0, no: 0, of: 3, plan: [], next: null, pick: null, twist: null, hour: 'morning',
  opts: Object.fromEntries(Object.entries(OPTIONS).map(([k, o]) => [k, o.default])),
  crown: -1, champ: null, last: null, medals: [], titles: [], call: null, fly: null, votes: [], rivals: [0, 0], speed: 1,
});

export function createDirector(s, master, defs, hooks) {
  const f = s.fest;
  const people = () => master.seats().filter((q) => q.local < 0 && q.here);
  const deck = () => DECK.filter((id) => defs[id]);
  const rng = () => createRng(hash(s.now, f.no, f.plan.join()));

  function enter(phase, ms, patch) {
    Object.assign(f, { phase, t0: Math.round(s.now), t1: ms ? Math.round(s.now + dur(ms)) : 0 }, patch);
    master.fx('phase', phase);
    hooks.save();
  }
  function cannon(targets) {
    // Everybody starts where they stand and lands where the event wants them.
    f.fly = {
      t0: Math.round(s.now), ms: dur('flight'),
      rows: targets.map(([q, x, y, z]) => [q.i, ...[q.body.x, q.body.y, q.body.z, x, y, z].map((v) => +v.toFixed(1))]),
    };
    f.land = targets.map(([q, ...place]) => [q.i, ...place]);
    master.fx('spring', f.fly.ms);
  }
  function landed() {
    // By slot: somebody may have taken over in the air.
    for (const [i, x, y, z, yaw] of f.land ?? []) if (master.at(i)) master.warp(master.at(i), x, z, yaw, y);
    delete f.land;
    f.fly = null;
  }

  function start(id, who = master.seats().map((q) => q.i), patch = {}) {
    enter('call', 'call', { next: id, pick: null, plan: [...f.plan, id].slice(-9), last: null, ...patch });
    f.sent = false;
    master.open(id, { who, t0: f.t1, ms: dur(EVENTS[id].ms) });
  }
  const home = () => {
    const n = master.seats().length;
    return master.seats().map((q, k) => {
      const p = spots.circle(SITES.green, n, 5)[k];
      return [q, p.x, master.g.ground(p.x, p.z), p.z, p.yaw];
    });
  };

  /** Places among people. Locals are listed but take nobody's glow, except in solo. */
  function finish() {
    const id = s.ev.doc.id, result = master.close(), solo = people().length < 2;
    const bonus = id === 'bath' ? DAYS[f.opts.day].finale : f.no === f.of - 1 ? DAYS[f.opts.day].last : 1;
    const ranked = result.rows.filter((r) => solo || (master.at(r.i)?.local ?? 0) < 0), pay = GLOW.place[Math.min(5, ranked.length)] ?? GLOW.place[5];
    // Ties share the better place.
    const places = ranked.map((r, k) => k + 1);
    ranked.forEach((r, k) => k && r.place !== undefined && r.place === ranked[k - 1].place && (places[k] = places[k - 1]));
    const rows = result.rows.map((r) => {
      const place = places[ranked.indexOf(r)] ?? 0, gain = place ? Math.round((pay[place - 1] ?? 5) * bonus) : 0;
      const q = master.at(r.i);
      if (q) q.glow += gain;
      return { i: r.i, place, gain, points: r.points };
    });
    f.last = { event: id, rows, note: result.note };
    f.no += EVENTS[id].type === 'inter' || id === 'bath' ? 0 : 1;
    enter('home', 'home');
    cannon(home());
  }

  function next() {
    if (f.mode === 'island') return enter('free', 0, { next: null, last: null, hour: 'morning' });
    const day = DAYS[f.opts.day];
    if (f.plan.at(-1) === 'bath' || (f.no >= day.events && !defs.bath)) return enter('ceremony', 'ceremony', { next: null, hour: 'night' });
    if (f.no >= day.events) return start('bath', undefined, { hour: 'night' });
    const left = deck().filter((id) => !f.plan.includes(id) && EVENTS[id].type !== EVENTS[f.plan.at(-1)]?.type);
    const pool = left.length ? left : deck();
    start(rng().pick(pool), undefined, { hour: day.hours[f.no] ?? 'golden', of: day.events });
  }

  return {
    f,
    step() {
      f.speed = tempo();
      if (f.phase === 'call' && !f.sent && s.now >= f.t0 + dur('card')) {
        f.sent = true;
        const doc = s.ev.doc, site = SITES[EVENTS[doc.id].site], who = doc.who.map((i) => master.at(i));
        const places = doc.starts ?? spots.circle(site, who.length, Math.min(6, site.r * 0.6));
        cannon(who.map((q, k) => {
          const p = places[k % places.length];
          return [q, p.x, p.y ?? master.g.ground(p.x, p.z), p.z, p.yaw ?? 0];
        }));
      }
      if (f.fly && s.now >= f.fly.t0 + f.fly.ms) landed();
      if (f.phase === 'call' && s.now >= f.t1) enter('play', 0, { t1: 0 });
      if (f.phase === 'play' && s.ev) {
        f.t1 = s.ev.doc.t1;
        if (s.now >= s.ev.doc.t1) finish();
      } else if (f.t1 && s.now >= f.t1 && f.phase !== 'call') {
        if (f.phase === 'home') next();
        else if (f.phase === 'ceremony') enter('results', 0, { votes: [] });
      }
    },
    actions: {
      start(q, d, host) {
        if (!host) throw Error('Only the host can start');
        if (f.mode !== 'island' && !['gather', 'results'].includes(f.phase)) throw Error('Already running');
        for (const o of master.seats()) o.glow = 0;
        hooks.fill();
        Object.assign(f, { mode: 'festival', no: 0, plan: [], medals: [], titles: [], votes: [] });
        next();
      },
      stop(q, d, host) {
        if (!host) throw Error('Only the host can stop');
        if (s.ev) master.close();
        f.fly = null;
        hooks.empty();
        enter('free', 0, { mode: 'island', next: null, pick: null, call: null, last: null, twist: null });
      },
      ring(q, d) {
        if (f.phase !== 'free') throw Error('Wait for the end of this event');
        if (!deck().includes(d?.event)) throw Error('This event is not ready');
        hooks.fill();
        start(d.event);
      },
      option(q, d, host) {
        const o = OPTIONS[d?.key];
        if (!host || !o || !o.values.includes(d.value)) throw Error('Not possible');
        f.opts = { ...f.opts, [d.key]: d.value };
      },
      again(q, d) {
        f.votes = [...new Set([...f.votes.filter((i) => i !== q.i), ...(d?.on === false ? [] : [q.i])])];
      },
      skip(q, d, host) {
        if (!host) throw Error('Only the host');
        if (s.ev && f.phase === 'play') s.ev.doc.t1 = s.now;
        else if (f.t1) f.t1 = s.now;
      },
    },
    twistOk: (id, twist) => !TWISTS[twist]?.not.includes(id),
    TEMPO,
  };
}
