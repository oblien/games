// The scenes: what everybody sees when something happens. A scene is a list of moments. It is
// never longer than timing.js says. `seen` is the moment when the numbers on the screen change.
import { V } from './folk.js';
import { fits } from './rules.js';
import { faceOf } from './cards.js';
import { CALL, FLIP, HOLD, READ, VERDICT, lasts } from './timing.js';
import { CROWD } from './crowd.js';

export class Acts {
  // hud: say(p, text), verdict(...), sign(kind), black(on). words: funny sentences.
  constructor(stage, { hud, sound, words, seen }) {
    Object.assign(this, { stage, hud, sound, words, seen, queue: [], now: null, t: 0, wild: 0 });
  }
  get busy() {
    return !!this.now || this.queue.length > 0;
  }
  // e: the event with my numbers (0 is me). end: when it is over.
  add(e, more, end) {
    this.queue.push({ e, more, end });
  }
  stop() {
    this.queue = [];
    this.now = null;
  }
  tick(dt) {
    if (!this.now) {
      const next = this.queue.shift();
      if (!next) return;
      const long = lasts(next.e), marks = this[next.e.t](next.e, next.more).sort((a, b) => a[0] - b[0]);
      ((this.now = { ...next, long, marks }), (this.t = 0));
    }
    // Behind? Then a little faster.
    const s = this.now;
    this.t += dt * 1000 * (1 + 0.6 * this.queue.length);
    while (s.marks.length && s.marks[0][0] <= this.t && this.now === s) s.marks.shift()[1]();
    // “Liar!” does not wait until everybody has finished moving.
    if (this.now === s && s.e.t === 'play' && !s.marks.length && this.queue[0]?.e.t === 'call') this.t = s.long;
    if (this.now === s && this.t >= s.long) ((this.now = null), s.end?.());
  }
  // What somebody says: 'liar', 'laugh', 'scared' or only 'say'. It comes from where they sit, and the mouth moves with it.
  voice(p, what, loud = 1) {
    const st = this.stage, x = st.people[p];
    x.talk = this.sound.say(CROWD[st.looks?.[p] ?? 0].id, what, loud, p ? Math.max(-0.6, Math.min(0.6, x.group.position.x * 0.5)) : 0);
  }
  #others = (...not) => this.stage.people.map((_, i) => i).filter((i) => !not.includes(i) && !this.stage.people[i].dead);
  #look(at, ...not) {
    for (const i of this.#others(...not)) this.stage.people[i].watch = at;
  }
  #calm() {
    const st = this.stage;
    ((st.dark = 1), st.gaze(null));
    this.sound.hush(false);
    for (const p of st.people) if (!p.dead) (p.do('rest'), (p.gun.cock = p.gun.squeeze = 0));
  }

  deal(e, { mine }) {
    const st = this.stage;
    return [
      [0, () => {
        this.#calm();
        this.hud.verdict(null);
        this.hud.claimed(null);
        this.hud.asked(null);
        st.ask(null);
        this.sound.shuffle(0.45);
        st.deal(e.counts, mine());
        for (const p of st.people) if (!p.dead && p.mood !== 'relief') p.feel('calm');
        this.#look(V(0, 0.85, 0));
        this.seen(e);
      }],
      [330, () => this.sound.toss(5)],
      // The card of this round: big in front of everybody. In the first round it stands on the table then, later its name is written there.
      [560, () => (st.ask(e.kind, 'show'), this.hud.sign(e.kind), this.sound.pop(0.9))],
      [1420, () => (e.round > 1 ? (st.ask(e.kind, 'away'), this.hud.asked(e.kind)) : st.ask(e.kind, 'stand'))],
    ];
  }
  play(e, { left, done }) {
    const st = this.stage, p = st.people[e.p], k = e.k;
    return [
      [0, () => {
        st.gaze(e.p || null, 0.45);
        if (!done) st.lay(e.p, k, left);
        this.sound.toss(k);
        this.hud.said(e.p, k);
        this.#look(p.head(), e.p);
        // It says nothing about the truth: everybody gets nervous from time to time.
        const r = Math.random();
        p.feel(r < 0.3 ? 'nervous' : r < 0.6 ? 'smug' : 'calm', 2.6);
        if (e.p) this.voice(e.p, 'say');
      }],
      [420, () => this.seen(e)],
      [470, () => st.gaze(null)],
    ];
  }
  call(e) {
    const st = this.stage, by = st.people[e.by], of = st.people[e.of], faces = e.cards.map(faceOf), n = faces.length, done = CALL + (n - 1) * FLIP + VERDICT, loser = e.lie ? e.of : e.by;
    const marks = [
      [0, () => {
        // Whoever shouts. When it is me: whoever I shout at.
        st.gaze(e.by || e.of, 0.85);
        this.hud.called(e.by, e.of, n, e.kind);
        by.feel('shout', 0.9, 'angry');
        by.do('point', 1.5, of.head());
        this.#look(of.head(), e.of);
        of.watch = by.head();
        of.feel('shock', 1.2);
        this.voice(e.by, 'liar');
        this.sound.slam(0.8);
        st.shake = Math.max(st.shake, 0.5);
        this.hud.say(e.by, this.hud.words('check'), 'red', 0.8);
        for (const i of this.#others(e.by, e.of)) st.people[i].feel('shock', 1.1);
      }],
      [CALL - 160, () => st.gaze('cards')],
      [done, () => {
        this.hud.verdict(e.lie ? 'lie' : 'true', loser);
        this.sound.reveal(!e.lie, 0);
        this.seen(e);
        const r = e.n;
        if (e.lie) (of.feel('scared'), by.feel('laugh', 2.2, 'smug'), this.hud.say(e.by, this.words.gotcha(r)), this.voice(e.by, 'laugh'));
        else (by.feel('scared'), of.feel('laugh', 2.2, 'smug'), this.hud.say(e.of, this.words.honest(r)), this.voice(e.of, 'laugh'));
        for (const i of this.#others(e.by, e.of)) st.people[i].feel(Math.random() < 0.6 ? 'laugh' : 'smug', 1.8);
      }],
      [done + READ - 60, () => {
        this.hud.say(loser, (e.lie ? this.words.sorry : this.words.oops)(e.n + 1));
        this.voice(loser, 'scared', 0.85);
        this.hud.verdict(null);
        st.sweep();
        this.raise(loser);
      }],
    ];
    faces.forEach((f, i) => marks.push([CALL + i * FLIP, () => (st.flip(i, f, fits(e.cards[i], e.kind), e.of), this.sound.pick(fits(e.cards[i], e.kind)))]));
    return marks;
  }
  // The gun goes up. Also used when the page opens in the middle of it.
  raise(p) {
    const st = this.stage, x = st.people[p];
    (st.gaze(p, p ? 1 : 0.45), (st.dark = 0.32));
    this.sound.hush(true);
    this.sound.cock();
    x.feel('scared');
    x.do('grab', 0.22);
    x.rightNext = 'gun';
    x.watch = null;
    x.gun.next();
    x.gun.cock = 1;
    this.#look(x.head(), p);
    for (const i of this.#others(p)) if (st.people[i].mood !== 'laugh') st.people[i].feel('nervous');
  }
  pull(e) {
    const st = this.stage, p = st.people[e.p], h = HOLD;
    const marks = [[0, () => ((p.gun.squeeze = 1), p.feel('brace'), st.gaze(e.p, e.p ? 1 : 0.6), (st.dark = 0.2), this.hud.trigger(false))]];
    if (e.bang)
      marks.push(
        [h, () => {
          this.sound.hush(true);
          this.sound.bang(st.blood);
          ((p.gun.cock = 0), p.do('fire', 0.1), (p.since = 0));
          p.group.updateMatrixWorld(true);
          st.bang(e.p, e.at);
          this.hud.flash(st.blood && !e.p && !st.watching);
          if (st.blood) this.hud.blood(!e.p && !st.watching);
          if (e.p === 0 && !st.watching) this.hud.black(true, e.n);
          this.seen(e);
          for (const i of this.#others(e.p)) st.people[i].feel('shock', st.blood ? 1.5 : 1.1, st.blood ? (Math.random() < 0.6 ? 'scared' : 'sad') : Math.random() < 0.55 ? 'laugh' : 'sad');
        }],
        [h + (st.blood ? 640 : 900), () => (st.blood ? this.sound.thud() : this.sound.bonk(), (st.dark = 0.8))],
        // With blood somebody screams, without it they laugh.
        [h + (st.blood ? 330 : 1200), () => { const o = this.#others(e.p, 0); if (o.length) this.voice(o[e.n % o.length], st.blood ? 'scared' : 'laugh', 0.8); }],
        [h + 2300, () => { if (e.p === 0 && !st.watching) (this.hud.black(false), (st.people[0].group.visible = false), st.bangs[0].stop()); }],
      );
    else
      marks.push(
        [h, () => {
          this.sound.empty();
          ((p.gun.cock = 0), (p.gun.squeeze = 0));
          p.feel('relief', 2.4);
          this.seen(e);
        }],
        [h + 260, () => ((st.dark = 1), this.sound.hush(false), p.do('rest'), this.hud.say(e.p, this.words.relief(e.n)), this.voice(e.p, 'say', 1.3))],
        [h + 420, () => { for (const i of this.#others(e.p)) st.people[i].feel(Math.random() < 0.5 ? 'smug' : 'angry', 1.4); }],
      );
    return marks;
  }
  drop(e) {
    return [[0, () => (this.stage.people[e.p].hold(0), this.seen(e))]];
  }
  out(e) {
    return [[0, () => {
      const p = this.stage.people[e.p];
      this.sound.whoosh(0.7);
      p.hold(0);
      p.dead = true;
      p.group.visible = false;
      this.#calm();
      this.seen(e);
    }]];
  }
  win(e) {
    const st = this.stage, p = st.people[e.p];
    return [[0, () => {
      this.#calm();
      st.gaze(e.p || null, 0.7);
      st.ask(null);
      this.hud.asked(null);
      this.seen(e);
      p.feel('laugh');
      p.hold(0);
      p.do('fist');
      this.sound.fanfare();
      this.hud.say(e.p, this.words.won(e.n), 'gold');
      if (e.p) this.voice(e.p, 'laugh');
      st.sweep();
    }], [500, () => p.do('slam', 0.3)], [560, () => (this.sound.slam(0.8), (st.shake = 0.4))]];
  }
  // Nods, laughs and so on, at any time. They never stop the game.
  gesture(p, what, to) {
    const st = this.stage, x = st.people[p];
    if (!x || x.dead || x.right === 'gun' || x.right === 'fire') return;
    if (what === 'nod') x.nod = 1.1;
    else if (what === 'laugh') (x.feel('laugh', 1.6), this.voice(p, 'laugh', 0.8));
    else if (what === 'slam') (x.do('fist', 0.2), (x.rightNext = 'slam'), x.feel('angry', 1.4), setTimeout(() => (this.sound.slam(0.7), (st.shake = Math.max(st.shake, 0.3)), st.people.forEach((q) => (q.jolt = 0.4))), 270));
    else if (what === 'point' && st.people[to] && to !== p) (x.do('point', 1.5, st.people[to].head()), x.feel('smug', 1.6), (x.watch = st.people[to].head()), this.voice(p, 'say', 1.2));
  }
}
