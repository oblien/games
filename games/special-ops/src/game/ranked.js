// ranked.js: Ranked and Casual. It keeps the player's profile (rank.js) in a private save, runs a search through
// the matchmaker (operatives.js), makes the match out of who was found, and rates it when it ends.
// The others in these matches are the emulated players of operatives.js; real people are under Create custom match,
// and those rounds never touch this rating (a browser's word is not proof in a room of strangers).
// No DOM here: screens_ranked.js draws it, main.js plays the match it hands over.
//
//   createRanked({ mb, maps, now?, clock?, rng? }) -> ranked
//     ranked.ready                  resolves when the save was read; a result before that waits for it
//     ranked.profile                rank.js's profile (read only)
//     ranked.me()                   { index, shown, rank, placing, played, rp, place, total }
//     ranked.estimate(queue, mode)  seconds a search would take now      ranked.average(queue)  the person's own, or null
//     ranked.choose({ queue, mode, len, map })   len 'short' | 'long' (the bomb), map '' for any
//     Ranked is the bomb, five a side, on RANKED_MAP and nothing else; Casual plays every mode on every map.
//                                                                       what the Play screen has picked (kept)
//     ranked.allowed                         false for a guest (opts.allowed): search() refuses the ranked queue
//     ranked.search({ queue, mode, len, map })   ranked.cancel()         start and stop a search
//     ranked.now                    null | { phase: 'search' | 'found', queue, mode, len, map, t, est, need, joined: [...], match, left }
//     ranked.go()                   the found match starts now, not at the end of its count
//     ranked.finish(match, result)  -> report      once, at the end of a match; ranked.abandon(match, result) on leaving
//     ranked.last                   the last { match, result, report }
//     ranked.on(fn) -> off()        fn(what): 'profile' | 'search' | 'join' | 'found' | 'start' | 'stop' | 'tick'
//     ranked.onStart = (match) => {}                                     main.js: play it
//   match = { id, queue, rated, mode, map, teamSize, goal, rounds, skill, mates, foes: [{ op, rp, rank }], mine, theirs, roster }

import { cleanProfile, newProfile, rate, casual, rankOf, shownRank, placing, skillOf, averageWait, addWait, PLACEMENTS } from './rank.js';
import { planSearch, estimateWait, makeTeams, settle, ladder, census } from './operatives.js';

const SAVE = 'ranked';
export const FOUND_S = 8;             // the match-found screen's count
export const RANKED_MAP = 'qanat';
export const RANKED_HEALTH = 125;     // % of the usual
const sideOf = (mode) => (mode === 'bomb' ? 5 : 4);      // five a side with the bomb, else four; eight in free for all
const CASUAL = ['tdm', 'ffa', 'bomb', 'any'];
const roundsOf = (len) => (len === 'long' ? 7 : 4);
const GOAL = { tdm: 30, ffa: 15 };
const GOAL_SQUAD = { tdm: 40, ffa: 30 };                 // what a squad's room on the server plays to (sim/match.js)
const avg = (list) => (list.length ? list.reduce((n, x) => n + x, 0) / list.length : 0);

export function createRanked(opts) {
  const mb = opts.mb;
  const maps = opts.maps;
  const now = opts.now || (() => Date.now());
  const clock = opts.clock || (() => performance.now());
  const rng = opts.rng || Math.random;
  const squad = opts.squad || (() => []);            // the others of the player's squad: [{ name, rank, rp }]
  const allowed = opts.allowed || (() => true);      // Ranked needs an account: a guest plays Casual
  const fns = new Set();
  let profile = newProfile();
  let loaded = false;
  let s = null;
  let timer = 0;
  let ladderAt = 0;
  let ladderKey = '';
  let ladderNow = null;
  let serial = 0;
  const done = new Set();
  const est = new Map();

  const emit = (what) => { for (const fn of [...fns]) { try { fn(what); } catch (err) { console.warn(err); } } };
  const save = () => { if (loaded) { try { mb.save(SAVE, profile); } catch { /* kept for this visit */ } } };

  const ready = Promise.resolve().then(() => mb.load(SAVE)).catch(() => null).then((v) => {
    // a match finished before the save came is kept on top of what was saved: it cannot happen in practice (the
    // save is read while the game loads), so the save simply wins unless something was played
    if (!profile.games && !profile.casual.games) profile = cleanProfile(v);
    loaded = true;
    emit('profile');
  });

  function board() {
    const t = now();
    const key = profile.rp + ':' + profile.games;
    if (!ladderNow || key !== ladderKey || t - ladderAt > 60000) { ladderNow = ladder(t, profile); ladderAt = t; ladderKey = key; }
    return ladderNow;
  }
  function me() {
    const b = board();
    return { index: rankOf(profile.rp).index, shown: shownRank(profile), rank: rankOf(profile.rp), placing: placing(profile), played: profile.games,
      of: PLACEMENTS, rp: profile.rp, place: b.mine.place, total: b.total };
  }
  // a squad of five plays five a side in every mode
  const sizeOf = (mode, k) => Math.max(sideOf(mode), k + 1);
  const need = (queue, mode) => { const k = squad().length; return (queue === 'ranked' ? 5 : sizeOf(mode, k)) * 2 - 1 - k; };
  function estimate(queue, mode) {
    const n = need(queue, mode || profile.mode);
    const slot = Math.floor(now() / 60000);
    const key = queue + n + ':' + slot + ':' + profile.rp;
    if (!est.has(key)) { if (est.size > 8) est.clear(); est.set(key, estimateWait({ queue, rp: profile.rp, need: n, at: now(), drift: profile.drift })); }
    return est.get(key);
  }

  function choose(c) {
    if (c.queue === 'ranked' || c.queue === 'casual') profile.queue = c.queue;
    if (CASUAL.includes(c.mode)) profile.mode = c.mode;
    if (c.len === 'short' || c.len === 'long') profile.len = c.len;
    if (c.map === '' || maps.includes(c.map)) profile.map = c.map;
    save();
  }

  function search(c) {
    if (s || (opts.may && !opts.may())) return false;
    const queue = c.queue === 'casual' ? 'casual' : 'ranked';
    if (queue === 'ranked' && !allowed()) return false;
    const rated = queue === 'ranked';
    const mode = rated ? 'bomb' : CASUAL.includes(c.mode) ? c.mode : 'tdm';
    const len = c.len === 'long' ? 'long' : 'short';
    const map = rated ? RANKED_MAP : maps.includes(c.map) ? c.map : '';
    // 'any' is settled now, not at the end: it decides how many have to be found
    const pick = mode === 'any' ? ['tdm', 'ffa', 'bomb'][Math.floor(rng() * 3) % 3] : mode;
    const others = need(queue, pick);
    const plan = planSearch({ queue, rp: profile.rp, need: others, at: now(), drift: profile.drift, rng });
    s = { phase: 'search', queue, mode, pick, len, map, t0: clock(), t: 0, est: estimate(queue, mode), need: others + 1 + squad().length, squad: squad().map((m) => ({ op: { name: m.name }, rp: m.rp || profile.rp, rank: m.rank | 0, real: true })), joined: [], plan, match: null, left: 0 };
    clearInterval(timer);
    timer = setInterval(step, 100);
    emit('search');
    return true;
  }
  function stop() {
    clearInterval(timer);
    timer = 0;
    s = null;
  }
  function cancel() {
    if (!s) return false;
    stop();
    emit('stop');
    return true;
  }

  function build() {
    const mode = s.mode === 'any' ? s.pick : s.mode;
    const rounds = mode === 'bomb' ? roundsOf(s.len) : 0;
    const others = maps.filter((m) => m !== profile.lastMap);
    const list = others.length ? others : maps;
    const map = s.map || list[Math.floor(rng() * list.length) % list.length];
    const found = s.plan.joins.map((j) => ({ op: j.op, rp: j.rp, rank: rankOf(j.rp).index }));
    const rp = profile.rp;
    const t = mode === 'ffa' ? { mates: [], foes: s.squad.concat(found) } : makeTeams(rp, found, s.squad);
    profile.lastMap = map;
    return {
      id: ++serial, queue: s.queue, rated: s.queue === 'ranked', mode, map, teamSize: sizeOf(mode, s.squad.length), goal: rounds || (s.squad.length ? GOAL_SQUAD : GOAL)[mode], squad: s.squad.length, rounds, skill: skillOf(rp), health: s.queue === 'ranked' ? RANKED_HEALTH : 100,
      mates: t.mates, foes: t.foes, mine: avg([rp, ...t.mates.map((f) => f.rp)]), theirs: avg(t.foes.map((f) => f.rp)),
      roster: [...t.mates, ...t.foes].map((f) => ({ name: f.op.name, skill: skillOf(f.rp), rank: f.rank })),
    };
  }

  function step() {
    if (!s) return;
    s.t = (clock() - s.t0) / 1000;
    if (s.phase === 'search') {
      let joined = false;
      while (s.joined.length < s.plan.joins.length && s.plan.joins[s.joined.length].t <= s.t) {
        const j = s.plan.joins[s.joined.length];
        s.joined.push({ op: j.op, rp: j.rp, rank: rankOf(j.rp).index });
        joined = true;
      }
      if (joined) emit('join');
      if (s.joined.length >= s.plan.joins.length && s.t >= s.plan.wait) {
        addWait(profile, s.queue, s.plan.wait);
        s.match = build();
        s.phase = 'found';
        s.foundAt = clock();
        s.left = FOUND_S;
        save();
        emit('found');
        return;
      }
    } else {
      s.left = Math.max(0, FOUND_S - (clock() - s.foundAt) / 1000);
      if (s.left <= 0) { go(); return; }
    }
    emit('tick');
  }
  function go() {
    if (!s || s.phase !== 'found') return false;
    const m = s.match;
    stop();
    emit('start');
    if (api.onStart) api.onStart(m);
    return true;
  }

  // result: { outcome 1 | .5 | 0, place, n, pts, avgPts, k, d }
  // What the leader's page tells the squad of a found match, and the match as another page of the squad has it.
  function pack(m) {
    const f = (x) => [x.op.name, x.rp, x.rank, x.real ? 1 : 0];
    return { q: m.queue, mode: m.mode, map: m.map, size: m.teamSize, goal: m.goal, rounds: m.rounds, skill: m.skill, health: m.health, mine: m.mine, theirs: m.theirs,
      me: [opts.name ? opts.name() : '', profile.rp, shownRank(profile), 1], mates: m.mates.map(f), foes: m.foes.map(f) };
  }
  function unpack(p) {
    try {
      const un = (x) => ({ op: { name: String(x[0]).slice(0, 40) }, rp: +x[1] || 0, rank: x[2] | 0, real: !!x[3] });
      const name = opts.name ? opts.name() : '';
      const others = (list) => list.slice(0, 11).map(un).filter((f) => !(f.real && f.op.name === name));
      const lead = [un(p.me)];
      const ffa = p.mode === 'ffa';
      if (!['tdm', 'ffa', 'bomb'].includes(p.mode) || !maps.includes(p.map)) return null;
      return {
        id: ++serial, queue: p.q === 'ranked' ? 'ranked' : 'casual', rated: p.q === 'ranked', mode: p.mode, map: p.map, teamSize: p.size | 0, goal: p.goal | 0, rounds: p.rounds | 0,
        skill: p.skill | 0, health: p.health | 0, mine: +p.mine || 0, theirs: +p.theirs || 0, squad: (ffa ? p.foes : p.mates).filter((x) => x[3]).length,
        mates: ffa ? [] : lead.concat(others(p.mates)), foes: ffa ? lead.concat(others(p.foes)) : others(p.foes), roster: [],
      };
    } catch { return null; }
  }
  // Who the bots of a squad's room are, by slot: the squad fills the first places of the first side.
  function castOf(m) {
    const out = [];
    const bots = (list) => list.filter((f) => !f.real).map((f) => ({ name: f.op.name, rank: f.rank }));
    const people = m.squad + 1;
    if (m.mode === 'ffa') { bots(m.foes).forEach((b, i) => { out[people + i] = b; }); return out; }
    bots(m.mates).forEach((b, i) => { out[people + i] = b; });
    bots(m.foes).forEach((b, i) => { out[m.teamSize + i] = b; });
    return out;
  }

  function finish(m, result, left) {
    if (!m || done.has(m.id)) return null;
    done.add(m.id);
    const r = Object.assign({ mode: m.mode, rounds: m.rounds, map: m.map, mine: m.mine, theirs: m.theirs, at: now(), left: !!left }, result);
    const placeBefore = board().mine.place;
    let report = null;
    if (m.rated) {
      const out = rate(profile, r);
      profile = out.profile;
      report = out.report;
    } else if (!left) {
      profile = casual(profile, r);
    }
    if (m.rated && !left) {
      if (m.mode === 'ffa') profile.drift = settle(profile.drift, r.place > 4 ? m.foes.slice(0, 4) : [], r.place <= 4 ? m.foes.slice(0, 4) : []);
      else if (r.outcome !== 0.5) profile.drift = settle(profile.drift, r.outcome === 1 ? m.mates : m.foes, r.outcome === 1 ? m.foes : m.mates);
    }
    save();
    api.last = { match: m, result: r, report, placeBefore, placeAfter: board().mine.place };
    emit('profile');
    return report;
  }

  const api = {
    ready, onStart: null, last: null,
    get profile() { return profile; },
    get now() { return s; },
    me, estimate, average: (queue) => averageWait(profile, queue), census: () => census(now()), ladder: board,
    get allowed() { return !!allowed(); },
    viewer: () => emit('profile'),       // somebody signed in or out: the screens look again
    pack, unpack, castOf,
    choose, search, cancel, go, finish, abandon: (m, result) => finish(m, result || {}, true),
    on(fn) { fns.add(fn); return () => fns.delete(fn); },
  };
  return api;
}
