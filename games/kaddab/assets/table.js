// The referee. It runs on one device only: the host's, or yours when you try the game alone.
// It deals, checks every wish, moves for people who fell asleep (and for the bots when you play
// alone; a room with friends never has any), and hands out two things: `save(state)` is what
// everybody may see, `hand(seat, message)` goes to one person and holds only that person's own
// cards. Where the bullets are never leaves this device.
import { call, deal, drop, fits, leave, mustCall, newGame, open, play, pull, rebuild, stuck, whyNotCall, whyNotPlay, whyNotPull } from './rules.js';
import { decide, jumps, pickTemper } from './bots.js';
import { NERVE, lasts } from './timing.js';
import { FIRST, LOOKS, PLACES_ } from './crowd.js';

export const SEATS = 4;
export const WAIT = 25000; // how long a person may think when friends are waiting
const HURRY = 8000; // after two missed turns
export const PATIENCE = 40000; // so long the chair of somebody who has left stays theirs
// A person who is in the room, not a bot and not the empty chair of somebody who left.
export const present = (w) => !w.bot && !w.gone;

// One line, no signs that turn the writing direction, 14 letters. A long name ends with a whole
// word when it can: “Abdelrahman”, not “Abdelrahman Mo”.
export const cleanName = (x) => {
  if (typeof x !== 'string') return '';
  const all = [...x.replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069<>]/g, ' ').replace(/\s+/g, ' ').trim()];
  if (all.length <= 14) return all.join('');
  const end = all.slice(0, 15).lastIndexOf(' ');
  return all.slice(0, end >= 3 ? end : 14).join('');
};
const cleanLook = (x) => (Number.isInteger(x) && x >= 0 && x < LOOKS ? x : null);

export class Table {
  // secret(data): keeps the hidden things on this device, for the case that the page is loaded
  // again. alone: no friends are waiting, so nobody is hurried. bots: may bots play?
  constructor({ save, hand, secret = () => {}, ask = () => {}, now = () => performance.now(), random = Math.random, alone = false, bots = alone }) {
    Object.assign(this, { save, hand, secret, ask, now, random, alone, bots });
    this.state = null; // for everybody
    this.game = null; // secret
    this.view = null;
    this.asleep = [];
    this.left = []; // since when somebody is away
    this.mine = []; // what each bot has played in this round
    this.doubt = { n: 0 }; // which bot shouts at the newest cards although it is not its turn
    this.jobs = [];
    this.free = 0;
    this.frozen = 0; // alone: wait until the stage is ready, but not longer than this
  }

  /* ---- Begin, or take over ---- */

  load(data, secret, place = PLACES_[0]) {
    this.state = data?.v === 3 && Array.isArray(data.who) ? structuredClone(data) : { v: 3, phase: 'lobby', g: this.#number(), place: PLACES_.includes(place) ? place : PLACES_[0], who: [], game: null, think: 0 };
    this.game = null;
    this.free = this.now() + 800;
    const s = this.state;
    if (s.phase === 'lobby' || !s.game) return void ((s.phase = 'lobby'), (s.game = null));
    this.#fresh();
    if (secret?.g === s.g && secret.game?.n === s.game.n) {
      this.game = structuredClone(secret.game);
      this.#plan();
      return;
    }
    // The secrets are not here. Every player still knows the own hand, so ask for them.
    this.collect = { hands: s.who.map(() => null), played: s.who.map(() => null), until: this.now() + 2500 };
    this.ask({ t: 'give', g: s.g });
  }
  #fresh() {
    this.asleep = this.state.who.map(() => 0);
    this.left = this.state.who.map((w) => (w.gone ? this.now() : 0));
    this.mine = this.state.who.map(() => []);
  }
  // A player answers `give` with { g, n, c: the own hand, l: the own newest cards }.
  given(from, m) {
    const s = this.state,
      p = this.#who(from);
    if (!this.collect || p < 0 || m.g !== s.g) return;
    this.collect.hands[p] = m.c;
    if (s.game.laid[p] && Array.isArray(m.l)) this.collect.played[p] = m.l;
    if (s.who.every((w, i) => !present(w) || this.collect.hands[i])) this.collect.until = Math.min(this.collect.until, this.now() + 300);
  }
  #rebuilt() {
    const { hands, played } = this.collect;
    this.collect = null;
    this.game = rebuild(this.state.game, hands, played, this.random);
    this.state.who.forEach((w, p) => (w.gone ? this.#away(p) : this.#give(p)));
    this.free = this.now() + 600;
    this.#plan();
    this.#tell();
  }

  #number = () => 1 + Math.floor(this.random() * 1e9);
  #who = (seat) => this.state.who.findIndex((w) => present(w) && w.seat === seat);
  #tell() {
    const s = this.state;
    s.game = this.game ? open(this.game) : s.game;
    if (this.game) this.secret({ g: s.g, game: this.game });
    this.save(structuredClone(s));
  }
  #give(p) {
    const w = this.state.who[p];
    if (this.game && w && present(w)) this.hand(w.seat, { t: 'hand', g: this.state.g, n: this.game.n, c: [...this.game.hands[p]] });
  }

  /* ---- Who is here ---- */

  // view: { players, seats, owners, names }. Seats people who came, keeps the chairs of those who left.
  people(view) {
    this.view = view;
    const s = this.state,
      playing = s.phase !== 'lobby',
      came = [];
    let changed = false;
    if (playing)
      s.who.forEach((w, p) => {
        if (!present(w) || view.seats.includes(w.seat)) return;
        s.who[p] = { gone: 1, name: w.name, look: w.look, liked: w.liked, owner: w.owner, wins: w.wins };
        this.left[p] = this.now();
        this.#away(p);
        changed = true;
      });
    else {
      const stay = s.who.filter((w) => w.bot || (!w.gone && view.seats.includes(w.seat)));
      if (stay.length !== s.who.length) ((s.who = stay), (changed = true));
    }
    for (const seat of view.players) {
      if (this.#who(seat) >= 0) continue;
      const owner = view.owners?.[seat] ?? seat;
      let p = s.who.findIndex((w) => w.gone && w.owner === owner);
      if (p >= 0) s.who[p] = { seat, owner, name: s.who[p].name, look: s.who[p].look, liked: s.who[p].liked, wins: s.who[p].wins, own: 1 };
      else if (!playing && s.who.length < SEATS) p = s.who.push({ seat, owner, name: cleanName(view.names?.[seat]) || 'Player', look: this.#freeLook(), wins: 0 }) - 1;
      else continue; // who comes in the middle watches, and plays in the next game
      ((this.asleep[p] = 0), (this.left[p] = 0));
      came.push(p);
      changed = true;
    }
    if (!changed) return;
    came.forEach((p) => this.#give(p));
    this.#plan();
    this.#tell();
  }
  #away(p) {
    if (this.state.phase === 'play' && this.game && !this.collect) this.#did(() => drop(this.game, p));
  }
  #freeLook() {
    const taken = this.state.who.map((w) => w.look);
    return FIRST[this.state.place].find((x) => !taken.includes(x)) ?? 0;
  }
  #bot() {
    const look = this.#freeLook();
    return { bot: 1, name: '#' + look, look, wins: 0 };
  }

  /* ---- What people want ---- */

  // from: the seat of the person, as ONVO says it. host: this person may change the table.
  // Gives '' when it is done, otherwise the reason why not.
  act(from, m, host = false) {
    const s = this.state;
    if (!s || !m || typeof m !== 'object') return 'bad';
    const p = this.#who(from);
    if (m.t === 'mine') return (this.given(from, m), '');
    if (m.t === 'hand?') return p < 0 ? 'who' : (this.#give(p), '');
    if (['play', 'call', 'pull'].includes(m.t)) return p < 0 ? 'who' : this.#move(p, m);
    if (m.t === 'me' && p >= 0) {
      const w = s.who[p],
        name = cleanName(m.name),
        look = cleanLook(m.look);
      if (name) ((w.name = name), (w.own = 1));
      // Two people can not have the same face. Whoever only got it by chance changes it.
      if (look !== null && s.phase !== 'play' && !s.who.some((o, i) => i !== p && !o.bot && o.liked && o.look === look)) {
        const old = w.look,
          twin = s.who.find((o, i) => i !== p && o.look === look);
        ((w.look = look), (w.liked = 1));
        if (twin) ((twin.look = old), twin.bot && (twin.name = '#' + old));
      }
    } else if (!host) return 'host';
    else if (!this.bots && m.t === 'bots') return 'bad';
    else if (m.t === 'bots' && s.phase !== 'play' && m.count >= 1 && m.count < SEATS) {
      s.who = s.who.filter((w) => !w.bot);
      while (s.who.length < Math.min(SEATS, m.count + 1)) s.who.push(this.#bot());
    } else if (m.t === 'place' && s.phase !== 'play' && PLACES_.includes(m.place)) {
      s.place = m.place;
      // Whoever has not chosen a face gets one that belongs there.
      const wild = s.who.filter((w) => !w.liked);
      for (const w of wild) w.look = -1;
      for (const w of wild) ((w.look = this.#freeLook()), w.bot && (w.name = '#' + w.look));
    } else if (m.t === 'start' && s.phase !== 'play') return this.#start();
    else if (m.t === 'lobby') this.#lobby();
    else return 'bad';
    this.#plan();
    this.#tell();
    return '';
  }
  #lobby() {
    const s = this.state;
    s.phase = 'lobby';
    s.game = this.game = null;
    s.who = s.who.filter((w) => !w.gone);
    if (this.view) this.people(this.view);
  }
  #start() {
    const s = this.state;
    this.#lobby(); // who left gets no chair, and who waited gets one
    if (s.who.length < 2) return (this.#plan(), this.#tell(), 'two');
    s.phase = 'play';
    s.g = this.#number();
    this.game = newGame(s.who.length, this.random);
    this.#fresh();
    this.free = this.now();
    this.#happened(0);
    s.who.forEach((_, p) => this.#give(p));
    this.#tell();
    return '';
  }

  // Everything a player does in the game. m.n is what the person had seen: an old or a
  // doubled wish does nothing.
  #move(p, m) {
    const g = this.game;
    if (!g || this.state.phase !== 'play' || this.collect) return 'over';
    // “Liar!” can come at any time, also while others go on playing. So it says at which cards: m.of is the person, m.at
    // the number of the event with which they came. The first one who shouts is the one who counts.
    if (m.t === 'call' ? g.gun !== null || g.done || !m.at || !Number.isInteger(m.of) || g.laid[m.of]?.n !== m.at : m.n !== g.n) return 'late';
    const why = m.t === 'play' ? whyNotPlay(g, p, m.cards) : m.t === 'call' ? whyNotCall(g, p, m.of) : whyNotPull(g, p);
    if (why) return why;
    this.asleep[p] = 0;
    return this.#do(() => (m.t === 'play' ? this.#lay(p, m.cards) : m.t === 'call' ? call(g, p, m.of) : pull(g, p)));
  }
  #lay(p, cards) {
    if (this.state.who[p].bot) this.mine[p].push(...cards);
    return play(this.game, p, cards);
  }
  #did(run) {
    const g = this.game,
      n = g.n,
      had = g.hands.map((h) => h.join());
    if (!run()) return false;
    this.#happened(n);
    g.hands.forEach((h, p) => h.join() !== had[p] && this.#give(p));
    return true;
  }
  #do(run) {
    if (!this.#did(run)) return 'bad';
    this.#tell();
    return '';
  }
  #happened(n) {
    const g = this.game,
      s = this.state,
      time = g.log.filter((e) => e.n > n).reduce((sum, e) => sum + lasts(e), 0);
    this.free = Math.max(this.free, this.now()) + time;
    if (g.winner !== null && s.phase === 'play') {
      s.phase = 'over';
      s.who[g.winner].wins = (s.who[g.winner].wins ?? 0) + 1;
    }
    if (this.alone) this.frozen = this.now() + time + 6000;
    this.#plan();
  }
  #deal() {
    this.mine = this.state.who.map(() => []);
    return this.#do(() => (deal(this.game, this.random, this.state.who.flatMap((w, p) => (w.gone ? [p] : []))), true));
  }

  /* ---- The clock ---- */

  // Alone the stage says when it has shown everything, so nothing happens too early.
  ready() {
    if (!this.frozen) return;
    this.frozen = 0;
    this.free = this.now();
    this.#plan();
  }
  #plan() {
    const s = this.state,
      g = this.game;
    this.jobs = [];
    s.think = 0;
    if (s.phase !== 'play' || !g || this.frozen || this.collect) return;
    const from = Math.max(this.free, this.now()),
      after = (ms, what, run) => this.jobs.push({ at: from + ms, what, run }),
      r = this.random,
      here = s.who.filter((w, p) => !w.gone && g.alive[p]).length;
    // Who has been away for too long is out.
    s.who.forEach((w, p) => w.gone && g.alive[p] && this.jobs.push({ at: this.left[p] + PATIENCE, what: 'out', run: () => this.#do(() => leave(g, p)) }));
    if (g.gun !== null) {
      const w = s.who[g.gun], p = g.gun;
      s.think = w.bot || w.gone ? 0 : NERVE;
      return after(w.bot ? 700 + r() * 1700 : w.gone ? 900 : NERVE, 'pull', () => this.#do(() => pull(g, p)));
    }
    if (here < 2) return; // only one is left: wait a little for the others
    if (stuck(g)) return after(0, 'deal', () => this.#deal());
    this.#shouts(after);
    const p = g.turn,
      w = s.who[p];
    if (w.bot)
      return after(900 + r() * 1300, 'turn', () => {
        const wish = decide(open(g), p, g.hands[p], this.mine[p], pickTemper(w.look), r);
        return this.#do(() => (wish.call ? call(g, p, wish.of) : this.#lay(p, wish.cards)));
      });
    if (this.alone) return;
    s.think = this.asleep[p] > 1 ? HURRY : WAIT;
    after(s.think, 'turn', () => {
      this.asleep[p]++;
      if (mustCall(g)) return this.#do(() => call(g, p));
      return this.#do(() => this.#lay(p, [g.hands[p].find((c) => fits(c, g.kind)) ?? g.hands[p][0]])); // one card, and it is true when it can be
    });
  }
  // Bots shout too when it is not their turn, but not often: people want to be first. Every bot thinks once about new cards.
  #shouts(after) {
    const g = this.game, s = this.state, r = this.random;
    if (!g.last || !s.who.some((w) => w.bot)) return;
    if (this.doubt.n !== g.last.n) {
      this.doubt = { n: g.last.n, by: null, wait: 700 + r() * 1100 };
      const all = s.who.flatMap((w, p) => (w.bot && p !== g.turn && !whyNotCall(g, p) && jumps(open(g), p, g.hands[p], this.mine[p], pickTemper(w.look), r) ? [p] : []));
      if (all.length) this.doubt.by = all[Math.floor(r() * all.length)];
    }
    const { by, n, wait } = this.doubt;
    if (by !== null) after(wait, 'shout', () => (g.last?.n === n && !whyNotCall(g, by) ? this.#do(() => call(g, by)) : ''));
  }
  tick() {
    const now = this.now();
    if (this.collect && now >= this.collect.until) this.#rebuilt();
    if (this.frozen && now >= this.frozen) this.ready();
    if (!this.jobs.length) return;
    const job = this.jobs.reduce((a, b) => (b.at < a.at ? b : a));
    if (now < job.at) return;
    this.jobs = this.jobs.filter((j) => j !== job);
    job.run();
  }
}
