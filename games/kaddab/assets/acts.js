// Everything that happens on the stage: dealing, laying cards, passing, and above all the
// jokes when somebody is caught, or accuses an honest player.
//
// A scene is a generator: `yield 0.4` waits 0.4 seconds. A player can skip a scene, and then
// it runs to its end at once. Every scene ends in `settle`, which puts all people and cards
// where the referee says they are. So a mistake in a joke can never stop the game.
//
// The seed comes from the referee: everybody sees the same joke.
import { Mesh, Vector3 } from './three.js';
import { TOP } from './cards.js';
import { at, ball, box, clay, dome, melt, pill, tube } from './clay.js';
import { CAUGHT, FLIP, HONEST, REVEAL, jokeFor } from './timing.js';
import { rankOf } from './rules.js';

const V = new Vector3(), W = new Vector3(), X = new Vector3();
const easeOut = (k) => 1 - (1 - k) ** 3,
  easeIn = (k) => k * k * k,
  easeBack = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2,
  swing = (k) => Math.sin(k * Math.PI);
export const dice = (seed) => {
  let s = (seed * 7919 + 13) >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
};

export class Acts {
  // say(person, text, how) shows a speech bubble. words: the texts. sound: see sound.js.
  // seen(event): from now on the numbers on the screen may show what happened.
  constructor(stage, { say, sound, words, flash = () => {}, seen = () => {} }) {
    Object.assign(this, { stage, say, sound, words, flash, seen });
    this.queue = [];
    this.scene = null;
    this.wait = 0;
    this.idle = null;
    this.nextIdle = 4;
    this.props = {};
    this.sulking = new Map(); // who is still angry, and until when
    stage.before.push((dt) => this.#step(dt));
  }
  get busy() {
    return !!this.scene || this.queue.length > 0;
  }

  /* ---- Playing scenes one after the other ---- */

  // done() runs when the scene is over, whatever happens.
  add(run, done = () => {}) {
    this.queue.push({ run, done });
  }
  // Goes on much faster until everything is shown.
  skip() {
    if (this.scene) this.fast = true;
  }
  #step(dt) {
    if (!this.scene && this.queue.length) {
      const { run, done } = this.queue.shift();
      this.#noIdle();
      this.fast = false;
      this.wait = 0;
      try {
        this.scene = { steps: run(), done };
      } catch (error) {
        console.error(error);
        done();
      }
    }
    if (this.scene) {
      // Several scenes are waiting: catch up with the others.
      this.stage.speed = this.fast ? 7 : this.queue.length > 1 ? 2.2 : this.queue.length ? 1.35 : 1;
      this.wait -= dt;
      for (let guard = 0; this.scene && this.wait <= 0 && guard < 50; guard++) {
        let step;
        try {
          step = this.scene.steps.next();
        } catch (error) {
          console.error(error);
          step = { done: true };
        }
        if (step.done) {
          const { done } = this.scene;
          this.scene = null;
          this.stage.speed = 1;
          this.fast = false;
          this.stage.finish();
          done();
        } else this.wait += Math.max(0.001, step.value || 0);
      }
    } else this.#idling(dt);
    this.#moods(dt);
  }
  // Stops everything and forgets it, for example when the room changes.
  stop() {
    this.queue = [];
    this.scene = null;
    this.stage.speed = 1;
    this.stage.tweens = [];
    this.#noIdle();
    this.settle();
  }

  // Everybody back to normal. mood: a function that gives the mood of a person.
  settle() {
    const { stage } = this;
    stage.finish();
    for (const p of stage.people) {
      p.settle(p.base);
      p.cross = 0;
      p.fanTilt = 0;
    }
    for (const k in this.props) this.props[k].visible = false;
    for (const c of stage.cafe.cups) c.away = null;
    stage.deck.hide(false);
    const cat = stage.cafe.cat;
    if (cat.busy) Object.assign(cat, { busy: false, paw: 0, look: undefined, tilt: 0, path: null, wait: 6 }), (cat.root.visible = false);
  }
  sulk(p, mood, seconds) {
    this.sulking.set(p, { mood, left: seconds });
    if (this.stage.people[p]) this.stage.people[p].base = this.stage.people[p].mood = mood;
  }
  #moods(dt) {
    for (const [p, s] of this.sulking) {
      if ((s.left -= dt) > 0) continue;
      this.sulking.delete(p);
      const person = this.stage.people[p];
      if (person) (person.base === person.mood && (person.mood = 'calm'), (person.base = 'calm'));
    }
  }
  forget() {
    this.sulking.clear();
    for (const p of this.stage.people) p.base = p.mood = 'calm';
  }

  /* ---- Small helpers ---- */

  #prop(name, build) {
    let m = this.props[name];
    if (!m) {
      m = this.props[name] = new Mesh(build(), (this.paint ??= clay()));
      m.castShadow = true;
      m.frustumCulled = false;
      this.stage.scene.add(m);
    }
    m.visible = true;
    m.scale.setScalar(1);
    m.rotation.set(0, 0, 0);
    return m;
  }
  // Repeats something for a while, `every` seconds.
  #during(seconds, every, run) {
    let next = 0, t = 0;
    return this.stage.tween(seconds, (k) => {
      t = k * seconds;
      for (let guard = 0; t >= next && guard < 4; guard++) (run(k), (next += every));
      if (t >= next) next = t + every;
    });
  }
  #everybody(run, except = []) {
    this.stage.people.forEach((p, i) => except.includes(i) || run(p, i));
  }
  #voice(p) {
    return this.stage.people[p].look.voice;
  }
  // HA HA HA with everything that belongs to it.
  #laugh(p, seconds, { hands = true, loud = 1 } = {}) {
    const person = this.stage.people[p];
    person.mood = 'laugh';
    person.shake = 1.5;
    person.shakeSpeed = 26;
    this.sound.laugh(this.#voice(p), seconds, loud);
    this.#during(seconds, 0.24, () => this.stage.effects.laugh(person));
    this.stage.tween(seconds, (k) => {
      const b = Math.sin(k * seconds * 13);
      person.pose.lean = -0.14 + b * 0.05;
      person.pose.up = Math.max(0, b) * 0.05;
      if (hands) person.reach(1, -0.1, 0.92 + b * 0.05, 0.32, { shape: 'open', dir: [0.9, 0.1, -0.3], stiff: 260 });
    });
  }
  #cry(p, seconds) {
    const person = this.stage.people[p];
    person.mood = 'cry';
    person.shake = 1.1;
    person.shakeSpeed = 17;
    this.sound.cry(this.#voice(p), seconds);
    this.#during(seconds, 0.045, () => this.stage.effects.tears(person));
  }
  #point(p, target, { hand = 1, size = 1.25, near = 0.62 } = {}) {
    const person = this.stage.people[p], other = this.stage.people[target];
    person.hands[hand].free = true;
    const from = person.root.localToWorld(X.set(person.hands[hand].side * 0.2, 1.1, 0.1)),
      to = other.face(W);
    const goal = from.lerp(to, near * 0.6);
    person.reach(hand, goal.x, goal.y, goal.z, { world: true, shape: 'point', size, stiff: 260 });
    const dir = V.copy(to).applyMatrix4(person.inverse).sub(person.hands[hand].want).normalize();
    person.hands[hand].wantDir.copy(dir);
    person.gaze = other.face();
  }
  #look(p, target) {
    this.stage.people[p].gaze = this.stage.people[target].face();
  }

  /* ---- The ordinary moments ---- */

  *deal(e, counts) {
    const { stage, sound } = this;
    this.settle();
    stage.effects.clear();
    stage.goHome(2.4);
    stage.deck.deal(counts, e.first);
    sound.shuffle();
    this.#everybody((p) => ((p.mood = 'grin'), (p.gaze = new Vector3(0, TOP, 0))));
    yield 2.45;
    this.#everybody((p) => ((p.mood = 'sly'), (p.gaze = null), (p.pose.pitch = 0.22)));
    yield 0.45;
    this.settle();
  }

  *play(e) {
    const { stage, sound } = this,
      p = stage.people[e.p],
      r = dice(e.seed), style = Math.floor(r() * 4),
      // A nervous look means nothing: honest people have it as often as liars.
      nervous = r() < 0.3;
    p.base = 'calm';
    this.sulking.delete(e.p);
    p.gaze = new Vector3(0, TOP, 0);
    p.mood = nervous ? 'innocent' : ['smug', 'calm', 'sly', 'grin'][style];
    const fan = p.hand(0, new Vector3());
    p.reach(1, fan.x, fan.y + 0.1, fan.z, { world: true, shape: 'hold', stiff: 300 });
    yield 0.2;
    if (style === 1) {
      // Slams them on the table.
      p.pose.up = 0.12;
      p.reach(1, -0.1, 1.55, 0.35, { shape: 'flat', stiff: 260 });
      yield 0.2;
      stage.deck.lay(e.p, e.k, { style });
      p.pose.up = 0;
      p.pose.lean = 0.3;
      p.reach(1, 0, 0.88, 0.95, { shape: 'flat', dir: [0, -0.1, 1], stiff: 460 });
      yield 0.18;
      sound.slam(0.8);
      stage.shake(0.05);
      stage.cafe.jump(0.7);
      stage.effects.burst('dust', new Vector3(0, TOP + 0.05, 0), 6, 0.9, { size: 0.12, life: 0.4, grow: 1.5, alpha: 0.4 });
    } else if (style === 2) {
      // Pushes them over very, very quietly.
      p.pose.squash = 0.86;
      p.pose.lookX = r() < 0.5 ? -0.9 : 0.9;
      stage.deck.lay(e.p, e.k, { style });
      p.reach(1, -0.05, 0.86, 1.0, { shape: 'flat', dir: [0, -0.1, 1], stiff: 90 });
      sound.slide();
      yield 0.42;
      p.pose.lookX *= -1;
    } else {
      stage.deck.lay(e.p, e.k, { style });
      p.pose.lean = 0.16;
      p.reach(1, -0.05, 1.05, 0.85, { shape: 'open', dir: [0, -0.2, 1], stiff: 330 });
      sound.toss(e.k);
      yield 0.34;
      sound.tap(1);
    }
    this.seen(e);
    this.say(e.p, this.words.claim(e.k, e.r), { kind: 'claim' });
    this.sound.mumble(this.#voice(e.p), e.k);
    this.#everybody((q, i) => ((q.gaze = p.face()), (q.mood = i % 2 ? 'suspect' : 'think')), [e.p]);
    if (nervous) this.#during(0.8, 0.22, () => stage.effects.sweat(p));
    yield 0.3 + e.k * 0.09;
    this.settle();
    if (nervous) p.mood = 'innocent';
  }

  *pass(e) {
    const { stage, sound } = this, p = stage.people[e.p], style = Math.floor(dice(e.seed)() * 3);
    p.base = 'calm';
    this.sulking.delete(e.p);
    this.seen(e);
    this.say(e.p, this.words.pass(e.seed), { kind: 'quiet' });
    if (style === 0) {
      (p.reach(0, 0.5, 1.12, 0.3, { shape: 'open', dir: [0.5, 0.8, 0.2] }), p.reach(1, -0.5, 1.12, 0.3, { shape: 'open', dir: [-0.5, 0.8, 0.2] }));
      p.hands[0].free = false;
      p.mood = 'innocent';
      p.pose.headY = -0.05;
      sound.pop(0.8);
    } else if (style === 1) {
      p.mood = 'think';
      for (let i = 0; i < 2; i++) {
        p.reach(1, -0.25, 0.97, 0.62, { shape: 'fist', dir: [0, -0.3, 1], stiff: 420 });
        yield 0.1;
        p.reach(1, -0.25, 0.86, 0.62, { shape: 'fist', dir: [0, -0.3, 1], stiff: 420 });
        yield 0.1;
        sound.knock();
      }
    } else {
      p.mood = 'sulk';
      p.pose.yaw = 0.6;
      p.reach(1, -0.2, 1.25, 0.45, { shape: 'flat', dir: [0.4, 0.9, 0.2] });
      sound.pop(0.6);
    }
    yield 0.55;
    this.settle();
  }

  // Everybody passed. Mishmish the cat throws the pile off the table.
  *clear(e) {
    const { stage, sound } = this, cat = stage.cafe.cat;
    cat.busy = true;
    cat.root.visible = true;
    cat.path = null;
    cat.walk = 0;
    this.#everybody((p) => ((p.mood = 'shock'), (p.gaze = new Vector3(0, TOP + 0.2, 0))));
    const start = new Vector3(1.9, 0, -1.9), spot = new Vector3(0.36, TOP, -0.1);
    cat.root.rotation.y = -Math.PI / 2;
    sound.meow();
    stage.tween(0.42, (k) => {
      cat.root.position.lerpVectors(start, spot, k);
      cat.root.position.y += Math.sin(k * Math.PI) * 0.75;
    });
    yield 0.44;
    stage.cafe.jump(0.35);
    sound.tap(0.7);
    cat.look = 0.9;
    yield 0.26;
    stage.tween(0.2, (k) => (cat.paw = -1.7 * swing(k)));
    yield 0.1;
    stage.deck.sweep(-1, 0.25);
    this.seen(e);
    sound.toss(4);
    this.#everybody((p) => (p.mood = 'fear'));
    yield 0.35;
    cat.look = 1.3; // looks into the camera: so what?
    cat.tilt = 0.2;
    sound.meow(1.25);
    yield 0.34;
    const away = new Vector3(2.4, 0, 1.8);
    cat.root.rotation.y = 0.9;
    stage.tween(0.3, (k) => {
      cat.root.position.lerpVectors(spot, away, k);
      cat.root.position.y += Math.sin(k * Math.PI) * 0.5;
    });
    yield 0.3;
    this.settle();
  }

  /* ---- "Liar!" ---- */

  *check(e, g) {
    const { stage, sound, words } = this,
      judge = stage.people[e.by], accused = stage.people[e.of],
      loser = e.lie ? e.of : e.by, right = e.lie ? e.by : e.of;
    for (const p of stage.people) p.base = 'calm';
    this.sulking.clear();
    // 1. The hand comes down on the table.
    stage.two(e.by, e.of, { cut: true });
    judge.mood = 'angry';
    judge.pose.up = 0.24;
    judge.pose.lean = -0.1;
    judge.reach(1, -0.25, 1.75, 0.25, { shape: 'open', stiff: 300 });
    this.#look(e.by, e.of);
    accused.mood = 'innocent';
    this.#look(e.of, e.by);
    this.#everybody((p) => ((p.mood = 'shock'), (p.gaze = judge.face())), [e.by, e.of]);
    yield 0.26;
    judge.mood = 'roar';
    judge.pose.lean = 0.28;
    judge.reach(1, -0.12, 0.87, 0.8, { shape: 'flat', dir: [0, -0.1, 1], stiff: 480 });
    yield 0.13;
    sound.slam(1);
    sound.shout(this.#voice(e.by));
    stage.shake(0.16);
    stage.cafe.jump(1.2);
    this.say(e.by, words.liar(), { kind: 'shout', time: 1.1 });
    this.flash('check');
    accused.kick('up', 1.6);
    accused.kick('squash', 3);
    yield 0.4;
    this.#point(e.by, e.of, { size: 1.6 });
    accused.mood = 'fear';
    this.#during(1.6, 0.14, () => stage.effects.sweat(accused));
    yield 0.35;

    // 2. The cards rise, and turn over one after the other.
    stage.table();
    const V0 = new Vector3(0, 1.12, 0);
    stage.deck.stand.copy(V0);
    stage.deck.show(e.cards.length);
    sound.drum(REVEAL / 1000 - 1.05 + (e.cards.length * FLIP) / 1000);
    this.#everybody((p) => ((p.gaze = V0.clone()), (p.pose.headZ = 0.12), (p.pose.lean = 0.12)));
    yield REVEAL / 1000 - 1.14;
    for (let i = 0; i < e.cards.length; i++) {
      const good = rankOf(e.cards[i]) === e.r;
      stage.deck.turn(i, e.cards[i]);
      yield 0.17;
      sound.reveal(good, i);
      const at3 = V.copy(V0).addScaledVector(stage.deck.view.right, (i - (e.cards.length - 1) / 2) * 0.27);
      stage.effects.burst('spark', at3, 7, 1.1, { size: 0.1, life: 0.45, tint: good ? '#7dff9c' : '#ff5a5a', drag: 2 });
      if (!good) stage.shake(0.07);
      yield FLIP / 1000 - 0.17;
    }
    yield 0.16;

    // 3. The joke.
    this.say(right, e.lie ? words.gotcha(e.seed) : words.honest(e.seed), { kind: e.lie ? 'shout' : 'claim', time: 1.7 });
    const [name] = (e.lie ? CAUGHT : HONEST)[jokeFor(g, e.i, e.lie)];
    stage.two(right, loser, { cut: true, high: { rain: 2.3, angel: 2.4, balloon: 2.15, fallsOff: 1.95, slipper: 1.95 }[name] });
    this.#everybody((p, i) => ((p.pose = {}), (p.gaze = stage.people[loser].face()), (p.mood = i % 2 ? 'grin' : 'joy')), [right, loser]);
    this.rest(right);
    this.rest(loser);
    stage.effects.clear();
    yield* this[name](right, loser, dice(e.seed + 5), e);

    // 4. The loser takes the table.
    stage.goHome(3);
    this.say(loser, e.lie ? words.sorry(e.seed) : words.oops(e.seed), { kind: 'quiet', time: 1.8 });
    this.settle();
    const sad = stage.people[loser];
    sad.mood = 'sad';
    stage.people[right].mood = 'smug';
    stage.deck.hide(false);
    stage.deck.take(loser);
    sound.sweep(e.k);
    yield 0.5;
    this.seen(e);
    yield 0.45;
    this.settle();
    this.sulk(loser, e.lie ? 'sulk' : 'sad', 11);
    this.sulk(right, 'smug', 7);
  }
  rest(p) {
    const person = this.stage.people[p];
    person.pose = {};
    person.shake = 0;
    (person.rest(0), person.rest(1));
  }

  /* ---- Jokes for a liar. a: who caught him. b: the liar. ---- */

  // The whole pile, one card after the other, right into the face.
  *cardsInFace(a, b, r) {
    const { stage, sound } = this, A = stage.people[a], B = stage.people[b], deck = stage.deck;
    A.mood = 'sly';
    B.mood = 'fear';
    (this.#look(a, b), this.#look(b, a));
    A.reach(1, -0.05, 0.95, 0.9, { shape: 'hold', stiff: 240 });
    sound.shuffle(0.5);
    yield 0.4;
    deck.hide(true);
    A.mood = 'grin';
    const total = 15, stuck = [];
    for (let i = 0; i < total; i++) {
      const up = i % 2;
      A.reach(i % 2, A.hands[i % 2].side * 0.3, up ? 1.3 : 1.15, 0.62, { shape: 'open', stiff: 520 });
      const from = A.hand(i % 2, new Vector3()), to = B.face(new Vector3()).add(V.set((r() - 0.5) * 0.24, (r() - 0.5) * 0.26, (r() - 0.5) * 0.24)),
        time = 0.2, card = Math.floor(r() * 52),
        speed = to.clone().sub(from).divideScalar(time);
      speed.y += 0.5 * 5.2 * time;
      const flying = deck.throwOne(from, speed, { face: card, life: time + 1.3, spin: 22, drag: 0 });
      sound.toss(1);
      stage.tween(time, () => {}).run = (k) => {
        if (k < 1 || flying.done) return;
        flying.done = true;
        sound.slap(0.5 + r() * 0.5);
        B.kick('pitch', -2.6);
        B.kick('roll', (r() - 0.5) * 7);
        B.kick('headZ', -1.1);
        B.kick('squash', -1.2);
        if (stuck.length < 4 && i % 4 === 1) {
          // This one stays on the face.
          flying.stick = { to: B.head, turn: (r() - 0.5) * 1.4, point: new Vector3([-0.12, 0.13, 0.02, -0.02][stuck.length], [0.17, 0.05, 0.27, -0.16][stuck.length], 0.36 + stuck.length * 0.008) };
          flying.life = 4.2 - i * 0.12;
          flying.grow = 0.8;
          stuck.push(flying);
        } else flying.speed.set((r() - 0.5) * 2.4, 1.2 + r() * 1.4, (r() - 0.5) * 2.4);
      };
      B.mood = i > 6 ? 'dizzy' : 'shock';
      yield 0.115;
    }
    yield 0.25;
    this.#laugh(a, 1.9, { hands: false });
    this.#point(a, b, { size: 1.9, near: 1.05 });
    yield 0.35;
    this.#cry(b, 1.5);
    B.reach(1, -0.16, 1.32, 0.36, { shape: 'open', dir: [0.4, 0.9, 0] });
    for (let i = 0; i < 4; i++) {
      this.#point(a, b, { size: 1.9, near: i % 2 ? 0.95 : 1.12 });
      yield 0.29;
    }
    yield 0.2;
  }

  // The flying slipper, every mother's weapon. It misses, turns around, and does not miss.
  *slipper(a, b) {
    const { stage, sound } = this, A = stage.people[a], B = stage.people[b];
    const shoe = this.#prop('slipper', () => melt([
      [pill(0.075, 0.2, 14, 6), '#2f7fd6', at(0, 0, 0, Math.PI / 2, 0, 0, 1, 1, 0.34)],
      [pill(0.07, 0.19, 14, 6), '#f4efe4', at(0, 0.018, 0, Math.PI / 2, 0, 0, 1, 1, 0.24)],
      [dome(0.083, 0.5, 14, 6), '#e8413b', at(0, 0.012, 0.075, 0, 0, 0, 1, 0.85, 0.75)],
    ]));
    shoe.scale.setScalar(1.15);
    (this.#look(a, b), this.#look(b, a));
    A.mood = 'angry';
    B.mood = 'fear';
    B.shake = 0.8;
    A.pose.lean = 0.5;
    A.reach(1, -0.25, 0.3, 0.35, { shape: 'hold', stiff: 200 });
    const inHand = () => shoe.position.copy(A.hand(1, V)).add(W.set(0, 0.07, 0));
    let held = true;
    stage.tween(1.1, () => held && inHand());
    yield 0.4;
    A.pose.lean = -0.2;
    A.pose.up = 0.15;
    A.reach(1, -0.42, 1.7, -0.25, { shape: 'hold', stiff: 300 });
    this.say(a, this.words.slipper(), { kind: 'claim', time: 1.1 });
    yield 0.5;
    held = false;
    A.pose.lean = 0.35;
    A.reach(1, -0.05, 1.35, 0.75, { shape: 'open', stiff: 520 });
    sound.whoosh();
    const from = shoe.position.clone(), face = B.face(new Vector3()),
      way = face.clone().sub(from), past = face.clone().addScaledVector(way.clone().setY(0).normalize(), 1.0).add(V.set(0, 0.9, 0));
    // The liar ducks.
    B.pose.squash = 0.62;
    B.pose.up = -0.16;
    B.shake = 0;
    stage.tween(0.42, (k) => {
      shoe.position.lerpVectors(from, past, k);
      shoe.position.y += swing(k) * 0.35;
      shoe.rotation.set(k * 14, k * 3, 0);
    });
    yield 0.42;
    B.rest(1);
    B.pose = {};
    B.mood = 'smug';
    B.reach(1, -0.4, 1.5, 0.3, { shape: 'fist' });
    this.#everybody((p) => (p.gaze = past.clone()), [b]);
    yield 0.5;
    // It comes back like a boomerang, from behind.
    sound.whoosh(1.3);
    const back = B.head.localToWorld(new Vector3(0, 0.1, -0.3));
    stage.tween(0.36, (k) => {
      shoe.position.lerpVectors(past, back, easeIn(k));
      shoe.rotation.set(6 + k * 16, k * 2, 0);
    });
    yield 0.36;
    sound.slap(1.3);
    sound.bonk();
    stage.shake(0.14);
    stage.effects.burst('star', back, 12, 1.7, { size: 0.16, life: 0.8, fall: 3, spin: 6 });
    B.mood = 'dizzy';
    B.cross = 0.8;
    B.pose.lean = 0.5;
    B.kick('headZ', 5);
    B.kick('pitch', 6);
    B.kick('squash', -5);
    B.rest(1);
    // The slipper stays on the head.
    stage.tween(2.2, () => {
      B.head.updateWorldMatrix(true, false);
      shoe.position.copy(V.set(0.03, 0.47, 0).applyMatrix4(B.head.matrixWorld));
      B.head.getWorldQuaternion(shoe.quaternion);
    });
    stage.effects.dizzy(B, 2.1);
    yield 0.3;
    B.pose.lean = 0;
    this.#laugh(a, 1.85);
    this.#look(a, b);
    stage.tween(1.9, (k) => (B.pose.roll = Math.sin(k * 16) * 0.3));
    yield 1.9;
  }

  // Pinocchio. The nose grows over the whole table.
  *nose(a, b, r) {
    const { stage, sound } = this, A = stage.people[a], B = stage.people[b];
    (this.#look(a, b), this.#look(b, a));
    A.mood = 'sly';
    B.mood = 'innocent';
    B.reach(1, -0.42, 1.35, 0.3, { shape: 'open', dir: [-0.3, 0.9, 0.3] });
    yield 0.45;
    const far = A.face(new Vector3()).distanceTo(B.face(W)), long = Math.min(60, (far - 0.24) / (0.085 * B.head.getWorldScale(X).z));
    B.mood = 'shock';
    B.cross = 1;
    B.rest(1);
    const steps = [0.18, 0.45, 1];
    for (const s of steps) {
      sound.grow(s);
      B.pose.nose = 1 + long * s;
      B.kick('nose', long * 2.4);
      yield 0.36;
    }
    A.mood = 'shock';
    A.pose.headZ = -0.1;
    yield 0.3;
    // Taps on it: boing.
    A.mood = 'grin';
    A.pose = {};
    for (let i = 0; i < 2; i++) {
      const tip = B.nose.localToWorld(new Vector3(0, 0, 0.085));
      A.reach(1, tip.x, tip.y + 0.2, tip.z, { world: true, shape: 'point', dir: [0.2, -0.9, 0.2], stiff: 420 });
      yield 0.15;
      A.reach(1, tip.x, tip.y + 0.04, tip.z, { world: true, shape: 'point', dir: [0.2, -0.9, 0.2], stiff: 520 });
      yield 0.1;
      sound.boing(1 + i * 0.25);
      stage.tween(0.4, (k) => (B.pose.pitch = -0.12 + Math.sin(k * 26) * 0.14 * (1 - k)));
      yield 0.22;
    }
    // And hangs the tea on it.
    const cup = stage.cafe.cups[a];
    cup.away = new Vector3().copy(A.hand(1, V));
    A.mood = 'sly';
    stage.tween(0.4, (k) => {
      const tip = B.nose.localToWorld(W.set(0, 0, 0.076));
      cup.away.lerpVectors(A.hand(1, V), tip.add(X.set(0, -0.13, 0)), easeOut(k));
    });
    yield 0.42;
    sound.clink();
    stage.tween(1.9, () => cup.away.copy(B.nose.localToWorld(W.set(0, 0, 0.076))).add(X.set(Math.sin(stage.time * 6) * 0.03, -0.13, 0)));
    B.mood = 'cry';
    B.pose.pitch = 0.02;
    this.#during(1.6, 0.07, () => stage.effects.tears(B));
    this.sound.cry(this.#voice(b), 1.4);
    this.#laugh(a, 1.7);
    this.#look(a, b);
    yield 1.7;
    B.pose.nose = 1;
    B.cross = 0;
    sound.pop(1.4);
    yield 0.12;
  }

  // The head fills with anger, steam comes out, and off it goes.
  *balloon(a, b, r) {
    const { stage, sound } = this, A = stage.people[a], B = stage.people[b];
    (this.#look(a, b), this.#look(b, a));
    A.mood = 'grin';
    this.#laugh(a, 1.5, { loud: 0.7 });
    this.#point(a, b, { size: 1.5 });
    B.mood = 'sulk';
    yield 0.3;
    B.mood = 'roar';
    B.pose.red = 1.25;
    B.shake = 1;
    B.shakeSpeed = 40;
    sound.kettle(1.75);
    this.#during(1.7, 0.05, () => stage.effects.steam(B));
    this.#during(1.6, 0.4, () => stage.effects.add('anger', B.top(V).add(W.set((r() - 0.5) * 0.7, 0, 0)), [0, 0.35, 0], { size: 0.2, life: 0.6, grow: 0.5 }));
    stage.tween(1.75, (k) => {
      B.pose.headS = 1 + easeOut(k) * 0.85 + Math.sin(k * 40) * 0.04;
      B.pose.headY = easeOut(k) * 0.24;
      B.pose.pop = k * 0.8;
      B.pose.eye = 1 + k * 0.2;
    });
    yield 1.2;
    A.mood = 'fear';
    A.rest(1);
    A.pose.squash = 0.7;
    this.#everybody((p) => (p.mood = 'fear'), [a, b]);
    yield 0.6;
    // Pffffffrrrt! The head flies around on its long neck.
    sound.deflate(1.35);
    B.mood = 'dizzy';
    B.shake = 0;
    B.pose.red = 0.2;
    B.pose.pop = 0;
    stage.tween(1.4, (k) => {
      const s = 1 - k, t = k * 21;
      B.pose.headS = 1 + s * 0.8;
      B.pose.headX = Math.sin(t) * 0.75 * swing(Math.min(1, k * 1.15));
      B.pose.headY = 0.1 + Math.abs(Math.sin(t * 0.7)) * 0.75 * s;
      B.pose.headZ = Math.cos(t * 0.8) * 0.45 * s;
      B.pose.roll = Math.sin(t) * 1.4 * s;
    });
    this.#during(1.2, 0.05, () => stage.effects.add('steam', B.head.localToWorld(V.set(0, -0.1, 0.35)), [(r() - 0.5) * 2, r(), (r() - 0.5) * 2], { size: 0.13, grow: 2, life: 0.4, alpha: 0.8 }));
    this.#everybody((p) => (p.gaze = B.top(new Vector3())), [b]);
    yield 1.42;
    B.pose = { headS: 0.62, squash: 0.8, pale: 0.6 };
    B.mood = 'sad';
    sound.squeak();
    yield 0.25;
    this.#laugh(a, 1.5);
    this.#look(a, b);
    yield 1.35;
    B.pose = {};
    sound.pop(1.2);
    yield 0.2;
  }

  // A private cloud for the liar, and it rains cards.
  *rain(a, b, r) {
    const { stage, sound } = this, A = stage.people[a], B = stage.people[b], deck = stage.deck;
    const cloud = this.#prop('cloud', () => melt([[0, 0, 0, 0.26], [0.24, -0.03, 0.02, 0.19], [-0.25, -0.02, 0.03, 0.2], [0.1, 0.13, -0.04, 0.19], [-0.13, 0.12, 0.02, 0.17], [0.38, -0.06, 0, 0.12], [-0.4, -0.06, 0, 0.12]].map(([x, y, z, s]) => [ball(s, 14, 10), '#7d86a8', at(x, y, z), (a1, b1, c1, c) => c.multiplyScalar(0.8 + Math.max(0, b1) * 1.4)])));
    (this.#look(a, b), this.#look(b, a));
    A.mood = 'smug';
    B.mood = 'innocent';
    const place = () => B.root.localToWorld(V.set(0, 1.98, 0.08));
    stage.tween(5, () => cloud.position.copy(place()).add(W.set(Math.sin(stage.time * 2) * 0.05, Math.sin(stage.time * 3) * 0.03, 0)));
    stage.tween(0.4, (k) => cloud.scale.setScalar(Math.max(0.01, easeBack(k))));
    A.reach(1, -0.3, 1.5, 0.45, { shape: 'point', dir: [0, 0.9, 0.3] });
    sound.pop(0.5);
    yield 0.55;
    B.pose.pitch = -0.7;
    B.mood = 'fear';
    sound.thunder();
    stage.shake(0.12);
    this.flash('lightning');
    yield 0.3;
    deck.hide(true);
    this.#during(2.3, 0.075, () => {
      const x = (r() - 0.5) * 0.7, z = (r() - 0.5) * 0.5;
      const c = deck.throwOne(place().add(W.set(x, -0.15, z)), X.set(0, -2.6, 0), { life: 1.5, drag: 0.2 });
      stage.tween(0.2, () => {}).run = (k) => k === 1 && (sound.slap(0.35), B.kick('squash', -1.0), B.kick('headY', -0.6), c.speed.set((r() - 0.5) * 2.6, 1.3, (r() - 0.5) * 2.6));
    });
    this.#during(2.4, 0.05, () => stage.effects.add('drop', place().add(W.set((r() - 0.5) * 0.8, -0.2, (r() - 0.5) * 0.5)), [0, -2.5, 0], { size: 0.05, life: 0.5, tint: '#8fd0ff', fall: 3 }));
    yield 0.5;
    B.mood = 'cry';
    B.pose.pitch = 0.15;
    this.sound.cry(this.#voice(b), 2.2);
    // Smaller and smaller, until only the eyes look over the table.
    stage.tween(1.9, (k) => ((B.pose.up = -0.62 * easeOut(k)), (B.pose.squash = 1 - 0.25 * k)));
    B.reach(1, -0.2, 0.86, 0.72, { shape: 'hold', dir: [0, -0.2, 1] });
    this.#laugh(a, 2.9);
    this.#look(a, b);
    // The winner dances on the chair.
    stage.tween(3, (k) => ((A.pose.sway = Math.sin(k * 34) * 0.24), (A.pose.up = 0.12 + Math.abs(Math.sin(k * 34)) * 0.1)));
    yield 1.9;
    B.mood = 'fear';
    B.pose.lookX = 0;
    yield 0.95;
    stage.tween(0.2, (k) => cloud.scale.setScalar(Math.max(0.01, 1 - k)));
    yield 0.2;
  }

  // The longest finger in Egypt.
  *finger(a, b, r) {
    const { stage, sound } = this, A = stage.people[a], B = stage.people[b];
    (this.#look(a, b), this.#look(b, a));
    A.mood = 'grin';
    B.mood = 'innocent';
    A.reach(1, -0.35, 1.4, 0.1, { shape: 'point', dir: [0.2, 0.9, 0.2], size: 1 });
    yield 0.35;
    sound.grow(0.7);
    A.reach(1, -0.35, 1.5, 0.15, { shape: 'point', dir: [0.2, 0.9, 0.3], size: 3.6 });
    B.mood = 'shock';
    yield 0.5;
    const poke = (deep) => {
      const nose = B.head.localToWorld(new Vector3(0, -0.02, 0.62 - deep)), h = A.hands[1];
      A.reach(1, nose.x, nose.y, nose.z, { world: true, shape: 'point', size: 3.3, stiff: 460 });
      h.wantDir.copy(B.face(V).applyMatrix4(A.inverse)).sub(h.want).normalize();
      // The hand stops one finger before the face.
      h.want.addScaledVector(h.wantDir, -0.66);
    };
    for (let i = 0; i < 4; i++) {
      poke(-0.35);
      yield 0.15;
      poke(0.14);
      yield 0.1;
      sound.squeak(1 + i * 0.12);
      B.kick('headZ', -2.6);
      B.kick('pitch', -3.2);
      B.pose.nose = 0.4;
      B.pose.headW = 1.2;
      B.mood = i % 2 ? 'angry' : 'dizzy';
      B.cross = 1;
      yield 0.14;
      B.pose.nose = 1;
      B.pose.headW = 1;
    }
    poke(0.05);
    // Pushes the whole person over.
    B.mood = 'fear';
    stage.tween(0.7, (k) => {
      poke(0.05 + k * 0.32);
      B.pose.lean = -0.55 * easeOut(k);
      B.reach(1, -0.55, 1.35 + Math.sin(k * 40) * 0.2, 0.1, { shape: 'open', stiff: 400 });
      B.reach(0, 0.55, 1.35 - Math.sin(k * 40) * 0.2, 0.1, { shape: 'open', stiff: 400 });
    });
    yield 0.75;
    A.reach(1, -0.3, 1.3, 0.4, { shape: 'point', dir: [0, 0.7, 0.4], size: 1.2 });
    sound.boing();
    B.pose = {};
    B.kick('lean', 6);
    B.rest(0);
    this.#cry(b, 1.3);
    this.#laugh(a, 1.5);
    this.#look(a, b);
    yield 1.45;
    B.cross = 0;
  }

  // The chair has enough of the lies.
  *fallsOff(a, b, r) {
    const { stage, sound } = this, A = stage.people[a], B = stage.people[b], chair = stage.cafe.chairs[b];
    (this.#look(a, b), this.#look(b, a));
    A.mood = 'suspect';
    B.mood = 'innocent';
    B.reach(1, -0.3, 1.5, -0.1, { shape: 'flat', dir: [0.8, 0.5, -0.2] }); // hand behind the head
    B.pose.lean = -0.12;
    yield 0.5;
    sound.creak();
    stage.tween(0.5, (k) => (B.pose.sway = Math.sin(k * 22) * 0.12));
    B.mood = 'fear';
    yield 0.5;
    // Hangs in the air for a moment, as in every cartoon.
    B.pose = { up: 0.16, lookY: 1 };
    B.mood = 'shock';
    (B.reach(1, -0.6, 1.4, 0.2, { shape: 'open', stiff: 400 }), B.reach(0, 0.6, 1.4, 0.2, { shape: 'open', stiff: 400 }));
    chair.visible = false;
    sound.pop(1.5);
    yield 0.45;
    sound.fall(0.35);
    stage.tween(0.28, (k) => (B.pose.up = 0.16 - 1.15 * easeIn(k)));
    yield 0.3;
    B.reach(0, 0.35, 0.5, 0.45, { shape: 'hold' });
    sound.bonk();
    sound.slam(1);
    stage.shake(0.2);
    stage.cafe.jump(1);
    const floor = B.root.localToWorld(new Vector3(0, 0.12, 0.1));
    stage.effects.burst('dust', floor, 16, 1.6, { size: 0.35, life: 0.8, grow: 1.6, alpha: 0.6, drag: 2 });
    stage.effects.burst('star', floor.clone().setY(0.9), 9, 1.6, { size: 0.15, life: 0.9, fall: 3, spin: 5 });
    // Only a hand is left. It waves a white flag.
    const flag = this.#prop('flag', () => melt([[tube(0.011, 0.011, 0.5, 6), '#8a5a30', at(0, 0.25, 0)], [box(0.26, 0.17, 0.008), '#ffffff', at(0.14, 0.42, 0)]]));
    flag.visible = false;
    A.mood = 'shock';
    A.pose.headZ = 0.2;
    A.pose.lean = 0.25;
    yield 0.4;
    flag.visible = true;
    B.reach(1, -0.1, 1.02, 0.42, { shape: 'fist', dir: [0, 0.95, 0.2], stiff: 240 });
    stage.tween(2.4, (k) => {
      B.hands[1].want.x = -0.1 + Math.sin(k * 34) * 0.1;
      B.hand(1, flag.position);
      flag.rotation.z = Math.sin(k * 34 - 0.6) * 0.35;
      flag.rotation.y = B.root.rotation.y;
    });
    A.pose = {};
    this.#laugh(a, 2.1);
    this.#point(a, b, { hand: 0, size: 1.4 });
    yield 1.5;
    B.mood = 'dizzy';
    stage.tween(0.4, (k) => (B.pose.up = -1 + 0.62 * easeBack(k)));
    B.rest(0);
    stage.effects.dizzy(B, 1);
    yield 0.75;
    chair.visible = true;
    flag.visible = false;
    B.pose.up = 0;
    sound.pop(1);
  }

  /* ---- Jokes for a wrong accusation. a: the honest one. b: who accused. ---- */

  // The glasses fall from the sky and fit perfectly.
  *glasses(a, b) {
    const { stage, sound } = this, A = stage.people[a], B = stage.people[b];
    (this.#look(a, b), this.#look(b, a));
    A.mood = 'smug';
    A.pose.lid = 0.7;
    B.mood = 'shock';
    yield 0.35;
    stage.close(a, { far: 1.4 });
    sound.fall(0.6);
    A.pose.shades = 1;
    A.now.shades = 0.06;
    A.speed.shades = 0;
    yield 0.62;
    sound.cool();
    A.kick('squash', -1.5);
    A.pose.pitch = -0.2;
    A.pose.smile = 1.1;
    stage.effects.burst('spark', A.face(new Vector3()), 9, 1, { size: 0.16, life: 0.6, drag: 1.5 });
    A.reach(1, -0.27, 1.6, 0.38, { shape: 'point', dir: [0.75, 0.4, -0.3] });
    yield 1.05;
    stage.two(a, b, { cut: true });
    A.reach(1, -0.25, 1.2, 0.6, { shape: 'open', dir: [0, 0.2, 1], stiff: 360 }); // blows it off the hand
    stage.effects.burst('heart', A.hand(1, new Vector3()), 6, 0.8, { size: 0.12, life: 1 });
    sound.pop(1.3);
    yield 0.3;
    // The accuser melts.
    B.mood = 'cry';
    sound.slide(0.6);
    this.#during(1.6, 0.05, () => stage.effects.tears(B));
    this.sound.cry(this.#voice(b), 1.6);
    stage.tween(1.5, (k) => ((B.pose.squash = 1 - 0.5 * easeOut(k)), (B.pose.headW = 1 + 0.35 * k), (B.pose.headY = -0.12 * k)));
    A.pose.sway = 0.1;
    stage.tween(2, (k) => (A.pose.roll = Math.sin(k * 25) * 0.12));
    yield 2.0;
    B.kick('squash', 5);
  }

  // Whoever accuses honest people is a clown.
  *clown(a, b, r) {
    const { stage, sound } = this, A = stage.people[a], B = stage.people[b];
    (this.#look(a, b), this.#look(b, a));
    A.mood = 'smug';
    B.mood = 'shock';
    yield 0.35;
    stage.close(b, { far: 1.5 });
    B.mood = 'sad';
    sound.drum(0.7);
    yield 0.75;
    sound.tada();
    B.pose.clown = 1;
    B.kick('clown', 9);
    B.kick('squash', -3);
    B.mood = 'shock';
    stage.effects.burst('paper', B.top(new Vector3()), 34, 2.1, { size: 0.09, life: 1.9, fall: 2.4, drag: 1.2 });
    yield 0.6;
    B.cross = 1;
    B.mood = 'sulk';
    yield 0.35;
    stage.two(a, b, { cut: true });
    // Honk, honk.
    A.mood = 'grin';
    for (let i = 0; i < 3; i++) {
      const nose = B.head.localToWorld(new Vector3(0, -0.075, 0.5));
      A.reach(1, nose.x, nose.y, nose.z, { world: true, shape: 'open', stiff: 330, size: 1.4 });
      yield i ? 0.16 : 0.3;
      A.hands[1].shape = 'fist';
      sound.honk(1 + i * 0.12);
      B.kick('headZ', -1.6);
      B.kick('headW', 1.6);
      B.mood = i < 2 ? 'angry' : 'cry';
      A.reach(1, nose.x, nose.y, nose.z, { world: true, shape: 'fist', stiff: 330, size: 1.4 });
      yield 0.16;
    }
    this.#laugh(a, 1.3);
    this.#cry(b, 1.2);
    this.#look(a, b);
    yield 1.35;
    B.cross = 0;
  }

  // The chin falls on the table and breaks a glass.
  *jawDrop(a, b, r) {
    const { stage, sound } = this, A = stage.people[a], B = stage.people[b];
    (this.#look(a, b), this.#look(b, a));
    A.mood = 'smug';
    A.reach(1, -0.42, 1.25, 0.35, { shape: 'open', dir: [-0.3, 0.8, 0.4] });
    B.mood = 'shock';
    yield 0.35;
    stage.close(b, { far: 1.6, side: 0.6 });
    sound.fall(0.4);
    B.pose.pop = 1.0;
    B.pose.pupil = 0.5;
    B.pose.eye = 1.35;
    B.pose.browY = 1.5;
    B.reach(0, 0.5, 0.86, 0.5, { shape: 'hold' }); // the cards must not hide the mouth
    stage.tween(0.4, (k) => (B.pose.open = 0.6 + easeIn(k) * 1.75));
    B.pose.mouthW = 0.75;
    B.pose.pitch = -0.1;
    yield 0.42;
    sound.slam(0.9);
    sound.clink();
    stage.cafe.jump(1);
    stage.shake(0.12);
    B.kick('squash', -3);
    yield 0.8;
    // A fly goes in, looks around and comes out again.
    sound.fly(1.0);
    const mouth = () => B.head.localToWorld(X.set(0, -0.32, 0.3));
    const fly = stage.effects.add('dust', mouth(), [0, 0, 0], { size: 0.05, tint: '#111111', life: 1.15, alpha: 1 });
    fly.orbit = { r: 0, speed: 0, start: 0, to: (v) => v.copy(mouth()).add(W.set(Math.sin(fly.age * 19) * 0.16 + Math.sin(fly.age * 7) * 0.12, Math.cos(fly.age * 23) * 0.12, 0.3 - Math.sin(Math.min(1, fly.age) * Math.PI) * 0.25)) };
    stage.tween(1.05, (k) => ((B.pose.lookX = Math.sin(k * 14) * 0.8), (B.pose.lookY = -0.5)));
    yield 1.05;
    stage.two(a, b, { cut: true });
    // The honest one closes the mouth again, politely.
    A.mood = 'sly';
    const chin = B.head.localToWorld(new Vector3(0, -0.62, 0.42));
    A.reach(1, chin.x, chin.y, chin.z, { world: true, shape: 'flat', dir: [0, 0.6, 0.8], stiff: 260 });
    yield 0.35;
    A.hands[1].want.y += 0.4;
    stage.tween(0.2, (k) => (B.pose.open = 2.35 * (1 - k)));
    yield 0.2;
    sound.pop(0.7);
    B.pose = { pale: 0.6 };
    B.mood = 'sad';
    B.rest(0);
    B.kick('headY', 2);
    this.#laugh(a, 1.2);
    yield 1.25;
  }

  // Ears grow. Long ones.
  *donkey(a, b, r) {
    const { stage, sound } = this, A = stage.people[a], B = stage.people[b];
    (this.#look(a, b), this.#look(b, a));
    A.mood = 'smug';
    B.mood = 'think';
    B.reach(1, -0.12, 1.24, 0.42, { shape: 'hold', dir: [0.4, 0.8, 0] });
    yield 0.45;
    stage.close(b, { far: 1.55 });
    B.rest(1);
    B.mood = 'shock';
    sound.grow(0.8);
    B.pose.ears = 1;
    B.kick('ears', 12);
    B.kick('squash', -2);
    yield 0.55;
    B.mood = 'fear';
    B.pose.lookY = 1;
    // Feels what is there.
    B.reach(0, 0.42, 0.88, 0.45, { shape: 'hold' });
    B.reach(1, -0.32, 1.9, 0.04, { shape: 'open', dir: [0.2, 0.9, 0], stiff: 240 });
    yield 0.75;
    B.pose.open = 0.9;
    B.mood = 'roar';
    B.pose.red = 0;
    B.pose.pitch = -0.4;
    sound.bray();
    stage.tween(1.15, (k) => ((B.pose.headZ = Math.sin(k * 25) * 0.12), (B.pose.open = 0.5 + Math.sin(k * 25) * 0.4)));
    yield 0.55;
    stage.two(a, b, { cut: true });
    this.#everybody((p) => (p.mood = 'laugh'), [a, b]);
    this.#laugh(a, 2.2, { hands: false });
    this.#point(a, b, { size: 1.7, near: 0.9 });
    yield 0.65;
    B.pose.open = undefined;
    this.#cry(b, 1.45);
    yield 1.5;
    B.pose.ears = 0;
  }

  // An angel does not lie.
  *angel(a, b, r) {
    const { stage, sound } = this, A = stage.people[a], B = stage.people[b];
    (this.#look(a, b), this.#look(b, a));
    B.mood = 'shock';
    A.mood = 'innocent';
    const wings = this.#prop('wings', () => melt([-1, 1].flatMap((s) => Array.from({ length: 6 }, (_, i) => [ball(0.16 - i * 0.012, 12, 8), i % 2 ? '#ffffff' : '#e8efff', at(s * (0.2 + i * 0.075), 0.12 + Math.sin(i * 0.55) * 0.16 - i * 0.012, -0.02, 0, 0, s * (0.5 - i * 0.16), 0.62, 1.35, 0.32)]))));
    wings.visible = false;
    yield 0.3;
    A.pose.halo = 1;
    sound.choir(2.4);
    wings.visible = true;
    stage.tween(4.4, () => {
      A.body.updateWorldMatrix(true, false);
      wings.position.copy(V.set(0, 0.24, -0.24).applyMatrix4(A.body.matrixWorld));
      A.body.getWorldQuaternion(wings.quaternion);
      wings.scale.set(1.25 * (0.8 + Math.sin(stage.time * 9) * 0.2), 1.25, 1.25);
    });
    this.#during(2.4, 0.13, () => stage.effects.add(r() < 0.6 ? 'feather' : 'spark', A.top(V).add(W.set((r() - 0.5) * 1.1, 0.1, (r() - 0.5) * 0.6)), [(r() - 0.5) * 0.4, 0.2, 0], { size: 0.12, life: 1.5, fall: 0.5, spin: 1.5 }));
    // Floats off the chair, hands folded.
    A.pose.lid = 1;
    A.pose.smile = 0.9;
    A.reach(0, 0.42, 0.92, 0.42, { shape: 'hold' });
    A.reach(1, -0.04, 1.05, 0.36, { shape: 'flat', dir: [0.7, 0.6, 0.1] }); // a hand on the heart
    stage.tween(2.3, (k) => {
      A.pose.up = 0.34 * easeOut(Math.min(1, k * 2)) + Math.sin(k * 12) * 0.03;
      ((A.hands[0].want.y = 0.92 + A.pose.up), (A.hands[1].want.y = 1.05 + A.pose.up));
    });
    yield 1.2;
    B.mood = 'cry';
    // Bows down again and again.
    stage.tween(1.5, (k) => {
      const d = Math.abs(Math.sin(k * 9.5));
      B.pose.lean = 0.12 + d * 0.62;
      (B.reach(0, 0.25, 1.35 - d * 0.5, 0.6, { shape: 'open', dir: [0, 0.3, 1], stiff: 300 }), B.reach(1, -0.25, 1.35 - d * 0.5, 0.6, { shape: 'open', dir: [0, 0.3, 1], stiff: 300 }));
    });
    this.sound.cry(this.#voice(b), 1.4);
    yield 1.2;
    // One eye opens. Heh.
    A.pose.lid = 0.4;
    A.mood = 'sly';
    yield 0.35;
    // Bonk, on the head, with one finger.
    const head = B.top(new Vector3());
    A.reach(1, head.x, head.y + 0.35, head.z, { world: true, shape: 'fist', size: 2.2, stiff: 300, dir: [0, -0.9, 0.3] });
    yield 0.3;
    A.reach(1, head.x, head.y - 0.12, head.z, { world: true, shape: 'fist', size: 2.2, stiff: 560, dir: [0, -0.9, 0.3] });
    yield 0.1;
    sound.bonk();
    stage.shake(0.1);
    B.pose = { squash: 0.5, up: -0.12 };
    B.mood = 'dizzy';
    B.cross = 1;
    stage.effects.dizzy(B, 1.3);
    stage.effects.burst('star', head, 8, 1.5, { size: 0.14, life: 0.7, fall: 3 });
    yield 0.35;
    (A.rest(0), A.rest(1));
    this.#laugh(a, 1.1);
    yield 1.05;
    B.cross = 0;
  }

  /* ---- The end ---- */

  *win(e) {
    const { stage, sound, words } = this, A = stage.people[e.p];
    this.sulking.clear();
    for (const p of stage.people) p.base = 'calm';
    this.settle();
    stage.close(e.p, { far: 2.1, up: 0.42, side: 0.25, cut: false });
    sound.fanfare();
    this.say(e.p, words.won(e.seed), { kind: 'shout', time: 3.4 });
    A.mood = 'joy';
    this.#during(3.6, 0.22, () => stage.effects.burst('paper', A.top(new Vector3()).add(V.set((Math.random() - 0.5) * 2, 0.8, (Math.random() - 0.5) * 2)), 12, 1.4, { size: 0.09, life: 2.3, fall: 1.6, drag: 1.4 }));
    this.#everybody((p, i) => ((p.mood = i % 2 ? 'cry' : 'sulk'), (p.gaze = A.face()), (p.shake = i % 2 ? 0.8 : 0)), [e.p]);
    stage.tween(4.0, (k) => {
      const t = k * 34, up = Math.abs(Math.sin(t / 2));
      A.pose.up = 0.36 + up * 0.22;
      A.pose.sway = Math.sin(t / 2) * 0.26;
      A.pose.turn = Math.sin(t / 4) * 0.5;
      A.pose.roll = -Math.sin(t / 2) * 0.3;
      (A.reach(0, 0.42, 1.95 + Math.sin(t) * 0.16, 0.1, { shape: 'fist', stiff: 300 }), A.reach(1, -0.42, 1.95 - Math.sin(t) * 0.16, 0.1, { shape: 'fist', stiff: 300 }));
    });
    this.sound.laugh(this.#voice(e.p), 1.4, 0.7);
    yield 4.0;
    stage.goHome(2);
    this.settle();
    A.base = A.mood = 'joy';
    this.#everybody((p) => (p.base = p.mood = 'sad'), [e.p]);
  }

  /* ---- Teasing: a player throws something at another one, just for fun ---- */

  tease(from, to, what) {
    const { stage, sound } = this, A = stage.people[from], B = stage.people[to];
    if (!A || !B || from === to || this.scene || this.queue.length) return false;
    this.#noIdle();
    const kinds = {
      tomato: () => melt([[ball(0.075, 14, 10), '#e23b2e', at(0, 0, 0, 0, 0, 0, 1.1, 0.95, 1.1)], [tube(0.0, 0.035, 0.03, 6), '#3f8f4f', at(0, 0.075, 0)]]),
      slipper2: () => melt([[pill(0.075, 0.2, 14, 6), '#e85f8a', at(0, 0, 0, Math.PI / 2, 0, 0, 1, 1, 0.34)], [dome(0.083, 0.5, 14, 6), '#ffd24a', at(0, 0.012, 0.075, 0, 0, 0, 1, 0.85, 0.75)]]),
    };
    if (what === 'kiss') {
      A.mood = 'smug';
      A.gaze = B.face();
      A.reach(1, -0.1, 1.3, 0.55, { shape: 'open', dir: [0, 0.2, 1] });
      const start = A.face(new Vector3()), end = B.face(new Vector3());
      for (let i = 0; i < 4; i++) {
        const h = stage.effects.add('heart', start, [0, 0, 0], { size: 0.13 + i * 0.01, life: 0.8 + i * 0.1 });
        h.orbit = { r: 0, speed: 0, start: 0, to: (v) => v.lerpVectors(start, end, Math.min(1, h.age / 0.75)).add(W.set(0, Math.sin(Math.min(1, h.age / 0.75) * Math.PI) * 0.35 + Math.sin(i * 2) * 0.08, 0)) };
      }
      sound.pop(1.5);
      stage.tween(1.4, (k) => k > 0.55 && ((B.mood = 'grin'), (B.pose.red = 0.7)));
    } else {
      const m = this.#prop(what === 'slipper' ? 'slipper2' : 'tomato', kinds[what === 'slipper' ? 'slipper2' : 'tomato']);
      m.scale.setScalar(1.4);
      A.mood = 'sly';
      A.gaze = B.face();
      A.reach(1, -0.25, 1.45, 0.5, { shape: 'open', stiff: 380 });
      const start = A.hand(1, new Vector3()).setY(1.45), end = B.face(new Vector3());
      sound.whoosh(1.4);
      let hit = false;
      stage.tween(1.5, (k) => {
        const f = Math.min(1, k * 3.2);
        m.position.lerpVectors(start, end, f);
        m.position.y += swing(f) * 0.55;
        m.rotation.set(f * 9, f * 4, 0);
        if (f < 1 || hit) return void (hit && (m.visible = false));
        hit = true;
        m.visible = false;
        if (what === 'slipper') (sound.slap(1), stage.effects.burst('star', end, 6, 1.2, { size: 0.12, life: 0.6, fall: 3 }));
        else (sound.splat(), stage.effects.burst('drop', end, 16, 1.4, { size: 0.075, life: 0.7, fall: 4, tint: '#e23b2e' }), (B.pose.red = 0.9));
        B.mood = 'angry';
        B.kick('headZ', -2.4);
        B.kick('pitch', -3);
      });
    }
    this.idle = { left: 1.6 };
    return true;
  }

  /* ---- Small things while everybody thinks ---- */

  #noIdle() {
    if (!this.idle) return;
    this.idle = null;
    this.settle();
  }
  #idling(dt) {
    const { stage } = this;
    if (this.idle) {
      if ((this.idle.left -= dt) <= 0) (this.#noIdle(), (this.nextIdle = 2.5 + Math.random() * 4));
      return;
    }
    if (!stage.people.length || (this.nextIdle -= dt) > 0) return;
    const i = Math.floor(Math.random() * stage.people.length), p = stage.people[i],
      j = (i + 1 + Math.floor(Math.random() * Math.max(1, stage.people.length - 1))) % stage.people.length, q = stage.people[j],
      acts = ['tea', 'scratch', 'nose', 'yawn', 'drum', 'whistle', ...(j !== i ? ['peek', 'stare'] : [])],
      what = acts[Math.floor(Math.random() * acts.length)],
      cup = stage.cafe.cups[i];
    let time = 2;
    if (what === 'tea' && cup.on) {
      time = 2.6;
      const from = new Vector3(cup.x, TOP + 0.01, cup.z);
      p.reach(1, cup.x, TOP + 0.08, cup.z, { world: true, shape: 'hold', stiff: 200 });
      stage.tween(time, (k) => {
        if (k < 0.18 || k > 0.92) return void (cup.away = null);
        const mouth = p.head.localToWorld(X.set(-0.02, -0.17, 0.4)), up = k < 0.35 ? (k - 0.18) / 0.17 : k > 0.75 ? (0.92 - k) / 0.17 : 1;
        cup.away = (cup.away ?? new Vector3()).lerpVectors(from, mouth, Math.min(1, Math.max(0, easeOut(up))));
        p.reach(1, cup.away.x, cup.away.y + 0.05, cup.away.z, { world: true, shape: 'hold', stiff: 420 });
        p.pose.pitch = up === 1 ? -0.35 : -0.1;
        p.pose.lid = up === 1 ? 0.9 : undefined;
      });
      this.sound.sip();
    } else if (what === 'scratch') {
      p.mood = 'think';
      stage.tween(time, (k) => p.reach(1, -0.17 + Math.sin(k * 60) * 0.025, 1.93 + Math.cos(k * 60) * 0.015, 0.1, { shape: 'hold', dir: [0.5, 0.5, -0.4], stiff: 420 }));
    } else if (what === 'nose') {
      p.mood = 'innocent';
      stage.tween(time, (k) => {
        const n = p.head.localToWorld(X.set(-0.02, -0.07, 0.37 + (k > 0.8 ? (k - 0.8) * 1.6 : 0)));
        p.reach(1, n.x, n.y - 0.1, n.z, { world: true, shape: 'point', dir: [0.12, 1, -0.2], stiff: 420 });
        p.pose.nose = k < 0.8 ? 1 + Math.sin(k * 40) * 0.12 : 1;
      });
    } else if (what === 'yawn') {
      p.pose = { open: 0.85, lid: 1, pitch: -0.4, browY: 0.8 };
      p.reach(1, -0.1, 1.38, 0.5, { shape: 'flat', dir: [0.6, 0.6, -0.1] });
    } else if (what === 'drum') {
      p.mood = 'think';
      stage.tween(time, (k) => p.reach(1, -0.3, 0.87 + Math.abs(Math.sin(k * 40)) * 0.045, 0.6, { shape: 'flat', dir: [0.2, -0.1, 1], stiff: 500 }));
    } else if (what === 'whistle') {
      p.pose = { mouthW: 0.02, open: 0.16, lookY: 1, browY: 0.7, pitch: -0.25, smile: 0 };
      stage.tween(time, (k) => (p.pose.sway = Math.sin(k * 12) * 0.08));
      this.#during(time, 0.45, () => stage.effects.add('note', p.face(V), [(Math.random() - 0.5) * 0.5, 0.5, 0], { size: 0.12, life: 1.2, tint: '#ffe27a' }));
    } else if (what === 'peek') {
      // A very long neck, on the way to the cards of the neighbour.
      p.mood = 'sly';
      const cards = q.hand(0, new Vector3()).applyMatrix4(p.inverse), x = cards.x * 0.42, z = (cards.z - 0.4) * 0.42;
      stage.tween(time, (k) => {
        const out = k < 0.35 ? easeOut(k / 0.35) : k < 0.72 ? 1 : 1 - easeOut((k - 0.72) / 0.28);
        ((p.pose.headX = x * out), (p.pose.headZ = z * out), (p.pose.headY = 0.16 * out));
        p.gaze = q.hand(0, new Vector3());
        if (k > 0.45 && k < 0.95) ((q.mood = 'angry'), (q.gaze = p.face()), (q.fanTilt = 0.9), (q.pose.lean = -0.18));
      });
    } else if (what === 'stare') {
      ((p.mood = 'suspect'), (p.gaze = q.face()), (q.gaze = p.face()), (q.mood = 'innocent'));
    } else time = 0.1;
    this.idle = { left: time };
  }
  // The person thinks: used for the player whose turn it is.
  thinking(p) {
    const person = this.stage.people[p];
    if (person && !this.busy && !this.idle && person.mood === 'calm') person.mood = 'think';
  }
}
