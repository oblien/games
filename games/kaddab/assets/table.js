// The referee. It runs on one device only: the host's, or yours when you play alone. It
// deals, checks every wish, moves for people who fell asleep (and for the bots when you play
// alone; a room with friends never has any), and hands out two things: `save(state)` is what everybody may see, `hand(seat, message)` goes to one
// person and holds only that person's own cards.
import { accept, away, check, newGame, open, pass, play, rankOf, rebuild, whyNotCheck, whyNotPlay } from './rules.js';
import { pickTemper, wantsToCheck, wantsToPlay } from './bots.js';
import { CHANCE, CHANCE_ROOM, LAST, lasts } from './timing.js';
import { BOTS, LOOKS } from './crowd.js';

export const SEATS = 4;
export const WAIT = 20000; // how long a person may think when friends are waiting
const HURRY = 7000; // after two missed turns
const PATIENCE = 40000; // everybody else has left: so long the last person waits for them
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
  // secret(data): keeps the hidden cards on this device, for the case that the page is
  // loaded again. alone: no friends are waiting, so there is no clock. bots: may bots play?
  constructor({ save, hand, secret = () => {}, ask = () => {}, now = () => performance.now(), random = Math.random, alone = false, bots = alone }) {
    Object.assign(this, { save, hand, secret, ask, now, random, alone, bots, chance: alone ? CHANCE : CHANCE_ROOM });
    this.state = null; // for everybody
    this.game = null; // secret
    this.view = null;
    this.asleep = [];
    this.mine = []; // what each player put into the pile, which only this player remembers
    this.decided = null; // which bots want to check the newest cards, and when
    this.jobs = [];
    this.held = null; // cards that were played too early and wait: { n, at, run }
    this.free = 0;
    this.frozen = 0; // alone: wait until the stage is ready, but not longer than this
    this.oks = new Set();
  }

  /* ---- Begin, or take over ---- */

  load(data, secret) {
    this.state = data?.v === 1 && Array.isArray(data.who) ? structuredClone(data) : { v: 1, phase: 'lobby', g: this.#number(), who: [], game: null, think: 0 };
    this.game = null;
    this.free = this.now() + 800;
    const s = this.state;
    if (s.phase === 'lobby' || !s.game) return void ((s.phase = 'lobby'), (s.game = null));
    this.asleep = s.who.map(() => 0);
    this.mine = s.who.map(() => []);
    if (secret?.g === s.g && secret.game?.n === s.game.n) {
      this.game = structuredClone(secret.game);
      this.#plan();
      return;
    }
    // The cards are not here. Every player still knows the own hand, so ask for them.
    this.collect = { hands: s.who.map(() => null), last: null, until: this.now() + 2500 };
    this.ask({ t: 'give', g: s.g });
  }
  // A player answers `give` with { g, n, c: the own hand, l: the own newest cards }.
  given(from, m) {
    const s = this.state,
      p = this.#who(from);
    if (!this.collect || p < 0 || m.g !== s.g) return;
    this.collect.hands[p] = m.c;
    if (s.game.last?.p === p && Array.isArray(m.l)) this.collect.last = m.l;
    if (s.who.every((w, i) => !present(w) || this.collect.hands[i])) this.collect.until = Math.min(this.collect.until, this.now() + 300);
  }
  #rebuilt() {
    const { hands, last } = this.collect;
    this.collect = null;
    this.game = rebuild(this.state.game, hands, last, this.random);
    this.state.who.forEach((_, p) => this.#give(p));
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

  // view: { players, seats, owners, names }. Seats people who came, replaces those who left.
  people(view) {
    this.view = view;
    const s = this.state,
      playing = s.phase !== 'lobby',
      came = [];
    let changed = false;
    if (playing)
      s.who.forEach((w, p) => {
        // The chair keeps the cards, the name and the face until the person is back or somebody
        // else sits down. Until then it is passed over.
        if (present(w) && !view.seats.includes(w.seat)) ((s.who[p] = { [this.bots ? 'bot' : 'gone']: 1, name: w.name, look: w.look, owner: w.owner, wins: w.wins }), (changed = true));
      });
    else {
      const stay = s.who.filter((w) => (w.bot ? !w.owner : !w.gone && view.seats.includes(w.seat)));
      if (stay.length !== s.who.length) ((s.who = stay), (changed = true));
    }
    for (const seat of view.players) {
      if (this.#who(seat) >= 0) continue;
      const owner = view.owners?.[seat] ?? seat,
        fresh = { seat, owner, name: cleanName(view.names?.[seat]) || 'Player', look: this.#freeLook(), wins: 0 };
      let p = s.who.findIndex((w) => !present(w) && w.owner === owner);
      if (p >= 0) s.who[p] = { ...fresh, name: s.who[p].name, look: s.who[p].look, wins: s.who[p].wins, own: 1 };
      else if (!playing && s.who.length < SEATS) p = s.who.push(fresh) - 1;
      else {
        // Somebody comes in the middle: an empty chair and its cards are free.
        p = s.who.findIndex((w) => w.gone || (w.bot && !w.owner));
        if (p < 0) continue; // all chairs are taken. The next game has room, or nobody leaves
        s.who[p] = { ...fresh, look: s.who[p].gone ? s.who[p].look : fresh.look };
      }
      this.asleep[p] = 0;
      came.push(p);
      changed = true;
    }
    if (!changed) return;
    came.forEach((p) => this.#give(p));
    this.#plan();
    this.#tell();
  }
  #freeLook() {
    const taken = this.state.who.map((w) => w.look),
      free = Array.from({ length: LOOKS }, (_, i) => i).filter((i) => !taken.includes(i));
    return free[Math.floor(this.random() * free.length)];
  }
  #bot() {
    const look = this.#freeLook();
    return { bot: 1, name: '#' + (look % BOTS), look, wins: 0 };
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
    if (['play', 'pass', 'check', 'ok'].includes(m.t)) return p < 0 ? 'who' : this.#move(p, m);
    if (m.t === 'me' && p >= 0) {
      const w = s.who[p],
        name = cleanName(m.name),
        look = cleanLook(m.look);
      if (name) ((w.name = name), (w.own = 1));
      // Two people can not have the same face. A bot changes its own, and so does a person who
      // only got it by chance and has not chosen it.
      if (look !== null && !s.who.some((o, i) => i !== p && (o.gone || (!o.bot && o.liked)) && o.look === look)) {
        const old = w.look,
          twin = s.who.find((o, i) => i !== p && o.look === look);
        ((w.look = look), (w.liked = 1));
        if (twin) ((twin.look = old), !twin.owner && (twin.name = '#' + (old % BOTS)));
      }
    } else if (!host) return 'host';
    else if (!this.bots && ['bot', 'nobot', 'bots'].includes(m.t)) return 'bad';
    else if (m.t === 'bot' && s.phase !== 'play' && s.who.length < SEATS) s.who.push(this.#bot());
    else if (m.t === 'nobot' && s.phase !== 'play' && s.who[m.p]?.bot) s.who.splice(m.p, 1);
    else if (m.t === 'bots' && s.phase !== 'play' && m.count >= 1 && m.count < SEATS) {
      s.who = s.who.filter((w) => !w.bot);
      while (s.who.length < Math.min(SEATS, m.count + 1)) s.who.push(this.#bot());
    } else if (m.t === 'start' && s.phase !== 'play') return this.#start();
    else if (m.t === 'lobby') this.#lobby();
    else return 'bad';
    if (m.t === 'bot' || m.t === 'nobot' || m.t === 'bots') s.phase === 'over' && this.#lobby();
    this.#plan();
    this.#tell();
    return '';
  }
  #lobby() {
    const s = this.state;
    s.phase = 'lobby';
    s.game = this.game = null;
    s.who = s.who.filter((w) => !w.gone && (!w.owner || !w.bot));
    if (this.view) this.people(this.view);
  }
  #start() {
    const s = this.state;
    this.#lobby(); // who left gets no chair, and who waited gets one
    if (s.who.length < 2) return (this.#plan(), this.#tell(), 'two');
    s.phase = 'play';
    s.g = this.#number();
    this.game = newGame(s.who.length, this.random);
    this.asleep = s.who.map(() => 0);
    this.mine = s.who.map(() => []);
    this.held = null;
    this.free = this.now();
    this.#happened(0);
    s.who.forEach((_, p) => this.#give(p));
    this.#tell();
    return '';
  }

  // Everything a player does in the game. m.n is what the person had seen: an old or a
  // doubled wish does nothing.
  #move(p, m) {
    const g = this.game,
      s = this.state;
    if (!g || s.phase !== 'play') return 'over';
    if (m.t === 'check') {
      if (g.last?.n !== m.n) return 'late';
      const why = whyNotCheck(g, p);
      if (why) return why;
      this.asleep[p] = 0;
      return this.#do(() => check(g, p, this.random));
    }
    if (m.t === 'ok') {
      if (!g.final || g.last.p === p) return 'bad';
      this.oks.add(p);
      if (s.who.every((w, i) => !present(w) || i === g.last.p || this.oks.has(i))) {
        // Nobody else has to think. A bot that has already made up its mind still comes first.
        const at = Math.max(this.now() + 150, this.decided?.p >= 0 ? this.decided.at + 50 : 0);
        this.jobs = this.jobs.map((j) => (j.what === 'accept' ? { ...j, at: Math.min(j.at, at) } : j));
      }
      return '';
    }
    if (m.n !== g.n) return 'late';
    if (m.t === 'pass') {
      if (g.turn !== p || g.rank === null || g.final) return 'turn';
      this.asleep[p] = 0;
      return this.#do(() => pass(g, p, this.random));
    }
    const why = whyNotPlay(g, p, m.cards, m.r);
    if (why) return why;
    this.asleep[p] = 0;
    const lay = () => this.#lay(p, m.cards, m.r);
    // The others can still say "liar" about the cards before these.
    const open = this.#landed + this.chance;
    if (g.last && s.who.length > 2 && this.now() < open) {
      this.held = { n: g.n, at: open, what: 'held', run: lay };
      this.#plan();
      return '';
    }
    return lay();
  }
  #landed = 0; // when the newest cards lay on the table
  #lay(p, cards, rank) {
    const fresh = !this.game.last;
    if (fresh) this.mine = this.state.who.map(() => []);
    return this.#do(() => play(this.game, p, cards, rank, this.random) && this.mine[p].push(...cards));
  }
  #do(run) {
    const g = this.game,
      n = g.n,
      before = g.hands.map((h) => h.length);
    if (!run()) return 'bad';
    this.#happened(n);
    g.hands.forEach((h, p) => h.length !== before[p] && this.#give(p));
    this.#tell();
    return '';
  }
  #happened(n) {
    const g = this.game,
      s = this.state,
      news = g.log.filter((e) => e.n > n),
      time = news.reduce((sum, e) => sum + lasts(e), 0);
    this.free = Math.max(this.free, this.now()) + time;
    if (news.some((e) => e.t === 'play')) ((this.#landed = this.free), (this.decided = null), this.oks.clear());
    if (g.winner !== null) {
      s.phase = 'over';
      s.who[g.winner].wins = (s.who[g.winner].wins ?? 0) + 1;
    }
    if (this.alone) this.frozen = this.now() + time + 6000;
    this.#plan();
  }

  /* ---- The clock ---- */

  // Alone the stage says when it has shown everything, so nothing happens too early.
  ready() {
    if (!this.frozen) return;
    this.frozen = 0;
    this.free = this.now();
    // A pass gives nobody more time: the clock belongs to the cards.
    if (this.game?.log.at(-1)?.t === 'play') this.#landed = this.free;
    this.#plan();
  }
  #plan() {
    const s = this.state,
      g = this.game;
    this.jobs = [];
    s.think = 0;
    if (s.phase !== 'play' || !g || this.frozen) return;
    const from = Math.max(this.free, this.now()),
      after = (ms, what, run) => this.jobs.push({ at: from + ms, what, run }),
      r = this.random,
      seen = open(g);
    if (g.last) {
      // Every bot looks at the newest cards once.
      if (this.decided?.n !== g.last.n) {
        const who = s.who.flatMap((w, p) => (w.bot && p !== g.last.p && wantsToCheck(seen, p, g.hands[p], this.mine[p], pickTemper(w.look), r) ? [p] : []));
        this.decided = { n: g.last.n, p: who.length ? who[Math.floor(r() * who.length)] : -1, at: Math.max(from, this.#landed) + 450 + r() * 800 };
      }
      const { p, at, n } = this.decided;
      if (p >= 0 && s.who[p].bot) this.jobs.push({ at, what: 'check', run: () => g.last?.n === n && this.#do(() => check(g, p, r)) });
    }
    const someone = g.last && s.who.some((w, p) => present(w) && p !== g.last.p);
    if (g.final) return after(someone ? LAST : 1700, 'accept', () => this.#do(() => accept(g, r)));
    // Everybody else has left. They may come back, or somebody new. Otherwise: to the table.
    if (!this.bots && s.who.filter(present).length < 2) return after(PATIENCE, 'lobby', () => (this.#lobby(), this.#tell()));
    if (this.held?.n === g.n) return void this.jobs.push(this.held);
    const p = g.turn,
      w = s.who[p];
    if (w.bot) {
      // A person gets a fair chance to call the last player a liar before the next cards. If
      // nobody can, because the cards are the person's own, the bots do not dawdle.
      const chance = g.last ? Math.max(0, this.#landed + (someone ? this.chance : 700) - from) : 0;
      return after(Math.max(chance, g.last ? 300 : 700) + r() * 300, 'turn', () => {
        const wish = wantsToPlay(open(g), p, g.hands[p], pickTemper(w.look), r);
        return wish ? this.#lay(p, wish.cards, wish.rank) : this.#do(() => pass(g, p, r));
      });
    }
    if (w.gone) {
      // Passed over at once. Only the pass that clears the table waits, so that the newest
      // cards can still be called a lie.
      const last = g.rank !== null && g.passed >= s.who.length - 2;
      return after(Math.max(150, last ? this.#landed + this.chance - from : 0), 'turn', () => this.#do(() => (g.rank === null ? away(g, p, r) : pass(g, p, r))));
    }
    if (this.alone) return;
    s.think = this.asleep[p] > 1 ? HURRY : WAIT;
    after(s.think, 'turn', () => {
      this.asleep[p]++;
      if (g.rank !== null) return this.#do(() => pass(g, p, r));
      const card = g.hands[p][0]; // one card, and it is true
      return this.#lay(p, [card], rankOf(card));
    });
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
