// Runs a match between people: passes for whoever can do nothing else, watches the clock, skips an empty chair, and starts the
// next round. It lives on the device of the host. With too few people at the table it waits.
import * as R from './rules.js';

// seats: [{ name, char, key, away }]   step(events): something happened; ask view(seat) for what each player may see
// before(): between two rounds, the last chance to change who sits where. Answers false when the round cannot start
export function makeReferee({ cfg, seats, match, step, limit = 0, breaks = 0, before = () => true }) {
  let m = match ?? null, timer = 0, stopped = true, round = 0, deadline = 0, late = [];
  const later = (ms, fn) => { clearTimeout(timer); const n = m.n, r = round; timer = setTimeout(() => { if (!stopped && m.n === n && r === round) fn(); }, Math.max(0, ms)); };
  // A match needs people on two sides
  const enough = () => new Set(seats.flatMap((s, i) => (s.away ? [] : [m ? R.sideOf(m, i) : i]))).size > 1;
  const dealing = () => 1900 + 34 * m.players * R.handSize(m.cfg, m.players);

  function next(wait = 0) { // what has to happen without anybody pressing something
    clearTimeout(timer); deadline = 0;
    if (stopped || !m || m.phase === 'match' || !enough()) return;
    if (m.phase === 'round') { if (breaks) { deadline = Date.now() + breaks + wait; later(breaks + wait, start); } return; }
    const s = m.turn;
    if (seats[s].away) return later(wait + 650, () => act(s, { t: 'pass', gone: true }));
    if (R.mustPass(m)) return later(wait + 850, () => act(s, { t: 'pass' }));
    if (limit) { // whoever thinks too long: the rules still ask for a tile, so the heaviest one that fits is played. Whoever sleeps twice gets less time
      const time = ((late[s] ?? 0) >= 2 ? limit / 3 : limit) + wait;
      deadline = Date.now() + time;
      later(time, () => { late[s] = (late[s] ?? 0) + 1; const o = R.options(m).sort((a, b) => R.pips(b[0]) - R.pips(a[0]))[0]; act(s, o ? { t: 'play', tile: o[0], arm: o[1] } : { t: 'draw', i: 0 }, true); });
    }
  }
  function done(events, wait) { next(wait); step(events); }
  function act(seat, a, auto) {
    const events = R.act(m, seat, a);
    if (!events) return false;
    if (auto) events[0].auto = true; else if (!a.gone) late[seat] = 0;
    done(events, events[0].t === 'play' ? 420 : events[0].t === 'draw' ? 120 : 200);
    return true;
  }
  function start() {
    if (m.phase !== 'round' || !before() || !enough()) return false;
    round++; late = [];
    done(R.newRound(m), dealing());
    return true;
  }

  return {
    begin() { stopped = false; if (!m) { m = R.newMatch(cfg, seats.length); round++; done([{ t: 'deal', s: m.turn, must: true }], dealing()); } else next(600); },
    // n is the number of the state the player was looking at: a second press for the same state does nothing
    act: (seat, a, n) => !stopped && !!m && (n === undefined || n === m.n) && act(seat, a),
    nextRound: () => !stopped && start(),
    redeal() { m.phase = 'round'; m.lead = m.turn; m.no--; return start(); },
    pause(on) { if (on === stopped) return; stopped = on; if (on) clearTimeout(timer); else next(300); },
    again() { next(300); }, // somebody left or came back
    stop() { stopped = true; clearTimeout(timer); round++; },
    get waiting() { return !!m && m.phase !== 'match' && !enough(); },
    view(seat) { return { ...R.view(m, seat), wait: m.phase !== 'match' && !enough(), left: deadline ? Math.max(0, deadline - Date.now()) : 0, limit, seats: seats.map(({ name, char, away }) => ({ name, char, away: !!away })) }; },
    seats, get match() { return m; }, get cfg() { return cfg; },
  };
}
