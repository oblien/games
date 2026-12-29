// Puts everything together: the stage (3D), the page (hud.js), the sounds and the referee,
// who is on this device (Solo) or in an ONVO room (Room).
//
// The way of every move:  a button → wish() → referee → state() → a scene for every new
// event → the numbers on the screen follow the scene. If anything does not fit, `jump`
// shows the newest state at once. So the game can always go on.
import { Stage } from './stage.js';
import { Acts } from './acts.js';
import { Hud } from './hud.js';
import { Sound } from './sound.js';
import { Room, Solo } from './net.js';
import { CROWD, FIRST, LOOKS, PLACES_ } from './crowd.js';
import { MOST, PLACES, fits, kindOf } from './rules.js';
import { faceOf } from './cards.js';
import { cleanName, present } from './table.js';
import { before, follow, from } from './watch.js';
import { kindMany, lang, nameOf, raw, setLang, setTown, spoken, t } from './words.js';

const $ = (id) => document.getElementById(id);
// The copy for ONVO is only for friends: no bots, and every person has the name from ONVO.
// Its build script writes `true` here. In this folder you can also play alone, to try things.
const ROOMS = globalThis.ONLY_ROOMS === true;

/* ---- What this player likes. ONVO's storage, or the browser's own ---- */

const KEY = 'kaddab-night';
const likes = { name: '', look: Math.floor(Math.random() * 4), place: PLACES_[0], players: 4, lang: '', sound: true, music: true, quality: 'auto', level: 0, seen: false, shouts: false, blood: true };
let onvo = null, revision, likesTimer = 0, likesKnown = false;
const local = {
  get() {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? 'null');
    } catch {
      return null;
    }
  },
  set(x) {
    try {
      localStorage.setItem(KEY, JSON.stringify(x));
    } catch {
      // A page without storage: the likes hold until it is closed.
    }
  },
};
function take(x) {
  if (!x || typeof x !== 'object') return;
  if (typeof x.name === 'string') likes.name = cleanName(x.name);
  if (Number.isInteger(x.look) && x.look >= 0 && x.look < LOOKS) likes.look = x.look;
  if (PLACES_.includes(x.place)) likes.place = x.place;
  if ([2, 3, 4].includes(x.players)) likes.players = x.players;
  if (['en', 'ar'].includes(x.lang)) likes.lang = x.lang;
  if (['auto', 'high', 'low'].includes(x.quality)) likes.quality = x.quality;
  if (Number.isInteger(x.level) && x.level >= 0 && x.level < 6) likes.level = x.level;
  for (const k of ['sound', 'music', 'seen', 'shouts', 'blood']) if (typeof x[k] === 'boolean') likes[k] = x[k];
}
function remember() {
  clearTimeout(likesTimer);
  likesTimer = setTimeout(async () => {
    local.set(likes);
    if (!onvo?.storage) return;
    try {
      if (revision === undefined) revision = (await onvo.storage.get(KEY))?.revision ?? null;
      revision = (await onvo.storage.set(KEY, { ...likes }, revision)).revision;
    } catch {
      revision = undefined;
    }
  }, 900);
}
take(local.get());
setLang(likes.lang || (navigator.language?.startsWith('ar') ? 'ar' : 'en'));

/* ---- The parts ---- */

const sound = new Sound();
sound.on = likes.sound;
sound.music = likes.music;
let stage, acts, hud;
let net = null; // Solo or Room
let room = null; // stays there as long as the page lives, when ONVO is there
let state = null; // the newest state of the referee
let shown = null; // what the pictures have shown so far
let queued = 0; // the number of the last event that waits for its scene
let hands = []; // my cards as the referee told them: { g, n, c }, the newest last
let cards = []; // my cards as they are in my hand just now, sorted
let picked = []; // the ones I want to put down
let pending = null; // what I have just done, before the referee has said yes: { t, n, cards, at }
let newest = null; // the last cards I played: the next host may ask for them
let turnAt = 0, turnKey = '', myTurn = 0;
let seated = '', sitting = false, placed = '';
let lasted = null; // the round in which I was out
let page = '', signAt = 0, beatAt = 0, idleAt = 0, tensed = 0;

const me = () => net?.me ?? -1;
const base = () => Math.max(0, me());
const count = () => state?.who.length ?? 0;
// The referee counts the players in his way. On the stage I am always number 0.
const place = (p) => (p - base() + count()) % count();
const turned = (list) => list.map((_, i) => list[(i + base()) % list.length]);
const title = (p) => nameOf(state?.who[p]);

/* ---- News from the referee ---- */

const view = {
  wants: () => ({ name: ROOMS ? onvo.player?.name ?? onvo.player?.displayName ?? '' : likes.name, look: likes.look, place: likes.place }),
  mine: () => {
    const h = hands.at(-1);
    return { g: h?.g ?? 0, c: h?.c ?? [], l: newest };
  },
  state(s) {
    const was = state;
    state = s;
    if (s.phase === 'lobby') {
      if (was?.phase !== 'lobby') clear();
      return;
    }
    const g = s.game;
    if (shown?.g !== s.g) {
      clear();
      const whole = g.log[0]?.n === 1 && g.n < 4;
      shown = whole ? before(s.g, s.who.length) : from(s.g, g);
      queued = shown.n;
      ((view.me = me()), (seated = '')); // a new game: the first deal is a scene too, it says which card is asked
      seatPeople();
      if (!whole) return jump();
    }
    if (me() !== view.me) ((view.me = me()), (seated = ''), jump());
    // Another device is the referee now and has not heard of the last move. So it did not happen.
    if (g.n < queued || g.n < shown.n) return ((hands = hands.filter((h) => h.n <= g.n)), jump());
    // Somebody was faster, for example with a “Liar!”: my cards come back to me. My own “Liar!” waits, it still counts
    // when somebody has only put cards down in between.
    if (pending && g.log.some((e) => (pending.t === 'call' ? e.n > pending.n && e.t !== 'play' && e.by !== me() : e.n === pending.n + 1 && !(e.t === pending.t && (e.p ?? e.by) === me())))) takeBack();
    const news = g.log.filter((e) => e.n > queued);
    // Too much has happened, or this page was asleep: show how it is now.
    if (document.hidden || (news.length && news[0].n !== queued + 1) || acts.queue.length + news.length > 4) return jump();
    for (const e of news) scene(e);
  },
  hand(m) {
    if (hands.at(-1)?.g !== m.g) hands = [];
    hands.push(m);
    if (hands.length > 12) hands.shift();
    if (stage) myCards();
  },
  refused(m, why) {
    if (!['play', 'call', 'pull'].includes(m.t)) return;
    // Too late is nothing bad: somebody has shouted or played first, and that scene is on its way.
    if (why === 'late' || why === 'gun') {
      if (pending?.t === m.t) takeBack();
      return void (m.t !== 'pull' && hud.toast(t('faster'), 1500));
    }
    pending = null;
    if (shown) jump();
  },
  sign(p, m) {
    if (!state || state.phase !== 'play' || !shown || document.hidden || sitting || !raw('signs')[m.what]) return;
    const to = Number.isInteger(m.to) && m.to >= 0 && m.to < count() ? place(m.to) : null;
    acts.gesture(place(p), m.what, to);
  },
  // Where a friend looks just now.
  glance(p, yaw, pitch) {
    const x = !sitting && state?.phase !== 'lobby' && p !== me() ? stage.people[place(p)] : null;
    if (x) ((x.eyes = [yaw, -pitch]), (x.eyesAt = stage.time));
  },
  left() {
    if (net === room) goHome();
  },
  draw() {},
};

function clear() {
  acts.stop();
  hud.silence();
  ((shown = null), (queued = 0), (pending = null), (newest = null), (cards = []), (picked = []));
  stage.clear();
}

// What I have just done does not count. Cards that are on their way to the table fly back into my hand.
function takeBack() {
  const was = pending;
  pending = null;
  if (was?.t === 'play' && !sitting) (stage.back(was.cards.length), myCards());
}
// Shows the newest state without any scene.
function jump() {
  acts.stop();
  hud.silence();
  shown = from(state.g, state.game);
  queued = shown.n;
  if (pending && shown.n > pending.n) pending = null;
  seatPeople();
  restore();
}
// Everybody and every card where they belong.
function restore() {
  if (!shown || sitting) return;
  stage.clear();
  sort();
  const asked = shown.round && shown.winner === null ? shown.kind : null, first = shown.round === 1;   // the first round has the card on the table, the others its name
  stage.set({ counts: turned(shown.counts), pile: shown.pile + (shown.last?.k ?? 0), laid: shown.laid.flatMap((l, p) => (l ? [{ p: place(p), ...l }] : [])).sort((a, b) => a.n - b.n), dead: turned(shown.alive).map((a) => !a), pulls: turned(shown.pulls), mine: cards.map(faceOf), asked: first ? asked : null });
  show();
  hud.asked(first ? null : asked);
  if (shown.last) hud.claimed(place(shown.last.p), shown.last.k, shown.kind);
  if (shown.gun !== null) acts.raise(place(shown.gun));
}

function scene(e) {
  queued = e.n;
  const g = state.g, mine = { ...e };
  for (const k of ['p', 'by', 'of', 'first']) if (e[k] !== undefined) mine[k] = place(e[k]);
  if (e.counts) mine.counts = turned(e.counts);
  const own = e.t === 'play' && e.p === me() && pending?.t === 'play' && pending.n === e.n - 1;
  acts.add(mine, { mine: () => (sort(e.n), cards.map(faceOf)), get left() { return shown ? Math.max(0, shown.counts[e.p] - e.k) : 0; }, done: own }, () => {
    // The scene is over. If it has not changed the numbers, they change now.
    if (shown?.g === g && shown.n < e.n) (follow(shown, e), myCards());
  });
}
// The moment when the numbers change. The scene says when.
function seen(mine) {
  const e = state?.game?.log.find((x) => x.n === mine.n);
  if (!shown || !e || !follow(shown, e)) return;
  if (pending && e.n > pending.n) pending = null;
  if (e.t === 'deal') picked = [];
  if (e.t === 'pull' && e.bang && e.p === me()) lasted = { g: shown.g, n: shown.round };
  if (e.t !== 'deal') myCards();
}

// My cards as they were at the event that was shown last.
function sort(n = shown?.n ?? 0) {
  const had = cards.join();
  if (me() < 0 || !shown) cards = [];
  else {
    const h = hands.filter((x) => x.g === shown.g && x.n <= n).at(-1);
    cards = [...(h?.c ?? [])].sort((a, b) => kindOf(a) - kindOf(b) || a - b);
    if (pending?.t === 'play') cards = cards.filter((c) => !pending.cards.includes(c));
  }
  picked = picked.filter((c) => cards.includes(c));
  return cards.join() !== had;
}
function myCards() {
  if (sitting || !stage.people.length) return;
  const changed = sort(), faces = cards.map(faceOf);
  if (stage.dealing) return void (stage.dealing.mine = faces);
  const x = stage.people[0];
  if (me() < 0 || !x || !shown) return;
  const n = Math.min(cards.length, shown.counts[me()]);
  if (changed || x.held !== n) x.hold(n, faces);
  show();
}
// The picked cards stand a little higher.
function show() {
  if (me() < 0) return;
  const g = eye.drag, asked = shown?.round && shown.winner === null ? shown.kind : null;
  stage.people[0]?.cards.forEach((c, i) => {
    const mine = i < cards.length, on_ = picked.includes(cards[i]), up = g?.card === i && !on_ ? Math.max(0, -(g.up ?? 0)) : 0;
    c.userData.want = (on_ ? 0.03 : i === hovered ? 0.016 : 0) + (on_ && g?.card >= 0 ? Math.max(0, -(g.up ?? 0)) : up);
    c.mark(!mine || stage.dealing ? '' : on_ ? 'pick' : asked !== null && fits(cards[i], asked) ? 'true' : '');
  });
}

/* ---- Who sits where ---- */

async function seatPeople() {
  const s = state;
  let looks, mode, where;
  if (net && s?.who.length) ((looks = turned(s.who).map((w) => w.look)), (mode = me() >= 0 ? 'mine' : 'watch'), (where = s.place));
  else {
    // The first page waits for nobody. Whoever is dressed sits down, my own face first.
    ((looks = stage.has(likes.look) ? guests(2).filter(stage.has) : stage.home ? stage.looks : []), (mode = 'home'), (where = likes.place));
  }
  const sign = [looks, mode, where].join('|');
  if (sign === seated) return;
  // Not in the middle of a scene: it holds on to the people.
  if (acts.busy && !sitting && looks.length === stage.people.length && page === 'game') return;
  ((seated = sign), (sitting = true));
  try {
    await Promise.all([placed === where ? null : stage.place.go(where), Promise.all(looks.map((l) => stage.dress(l)))]);
    placed = stage.place.name;
    setTown((sound.town = placed));
    if (seated !== sign) return; // something newer is on its way
    // Somebody new says hello: wait a moment for the voice, but never long.
    const heard = looks.map((l) => voiceOf(l).catch(() => {}));
    if (greeted && mode === 'home') await Promise.race([heard[0], new Promise((ok) => setTimeout(ok, 700))]);
    if (!(await stage.seat(looks, mode))) return;
    sitting = false;
    bring();
    if (mode === 'home') greet();
    else if (shown) restore();
  } catch (error) {
    // No internet for a moment: try again soon.
    console.error(error);
    if (seated === sign) setTimeout(() => ((seated = ''), seatPeople()), 1500);
  }
}
// Me and n others, in the order in which the referee gives out the chairs.
const guests = (n) => [likes.look, ...FIRST[likes.place].filter((l) => l !== likes.look).slice(0, n)];
// Everything the first page does not need comes in the background, one after the other: first what one can see.
let bringing = false, starting = false;
const here = new Set(), voiceOf = (look) => sound.bring(CROWD[look].id).then(() => here.add('voice ' + look));
async function bring() {
  if (bringing) return;
  bringing = true;
  for (let bad = 0; bad < 40; ) {
    const other = PLACES_.filter((p) => p !== likes.place), [me_, ...rest] = guests(LOOKS - 1),
      next = [me_, 'sharp ' + likes.place, ...rest.flatMap((l, i) => (i === 1 ? [l, ...[me_, rest[0], l].map((x) => 'voice ' + x)] : i > 1 ? [l, 'voice ' + l] : [l])), ...other.flatMap((p) => ['load ' + p, 'sharp ' + p])].find((x) => (typeof x === 'number' ? !stage.has(x) : !here.has(x)));
    if (next === undefined) break;
    try {
      if (typeof next === 'number') await stage.dress(next);
      else {
        const [how, where] = next.split(' ');
        if (how === 'voice') await voiceOf(+where);
        else (await stage.place[how](where), here.add(next));
      }
    } catch {
      // No internet for a moment.
      bad++;
      await new Promise((ok) => setTimeout(ok, 1500));
    }
  }
  bringing = false;
}
// How far the people are whom somebody is waiting for. null: they are all here.
function coming() {
  const looks = starting ? guests(likes.players - 1) : net ? (sitting && state ? state.who.map((w) => w.look) : []) : guests(2);
  return looks.every(stage.has) ? null : stage.coming(looks);
}
function greet() {
  const p = stage.people[0];
  if (!p) return;
  stage.gaze(0);
  stage.people.slice(1).forEach((x) => (x.held || x.hold(5), (x.watch = p.head())));
  // The lamp blinks, and somebody new sits there.
  if (stage.people.length > sat && !matchMedia('(prefers-reduced-motion: reduce)').matches) stage.place.dark = 0.12;
  const known = sat > 0 && p === stage.greeted;
  ((sat = stage.people.length), (stage.greeted = p));
  if (known) return;
  p.watch = stage.cam.position.clone();
  p.feel(['laugh', 'smug'][Math.floor(Math.random() * 2)], 2.4, 'smug');
  if (greeted) (acts.voice(0, 'laugh', 0.6), (p.nod = 0.8));
  greeted = true;
}
let greeted = false, sat = 0, tipped = false;

/* ---- What the player presses ---- */

const wish = (m) => net?.wish(m);
const quiet = () => !!shown && !!state?.game && !sitting && !acts.busy && !stage.dealing && shown.g === state.g && shown.n === state.game.n;
const myMove = () => quiet() && !pending && shown.winner === null && shown.gun === null && me() >= 0 && shown.turn === me() && shown.alive[me()];
const must = () => !!shown.last && shown.counts.every((c, p) => p === me() || !c);
const mayPlay = () => myMove() && cards.length > 0 && !must();
// “Liar!” is possible as long as nobody else has played, not only when it is my turn: while the next one thinks, too.
const loud = () => !!shown && !!state?.game && !sitting && !stage.dealing && !pending && shown.g === state.g && shown.gun === null && shown.winner === null && state.game.gun === null && !state.game.done && state.phase === 'play' && me() >= 0 && shown.alive[me()] && [acts.now, ...acts.queue].every((x) => !x || x.e.t === 'play');
const mayCall = (p = shown?.last?.p) => loud() && p !== undefined && p !== me() && shown.alive[p] && !!shown.laid[p];
const mayPull = () => quiet() && !pending && shown.gun !== null && shown.gun === me();

const on = {
  click: () => (sound.wake(), sound.click()),
  pick(i) {
    if (!cards[i] && cards[i] !== 0) return;
    if (me() < 0 || !shown || shown.gun !== null || stage.dealing || pending) return;
    sound.wake();
    const c = cards[i], at = picked.indexOf(c);
    if (at >= 0) picked.splice(at, 1);
    else if (picked.length >= MOST) return (hud.toast(t('pickFirst'), 1500), sound.tap());
    else picked.push(c);
    sound.pick(at < 0);
    show();
  },
  sound() {
    likes.sound = !likes.sound;
    (sound.wake(), sound.set(likes.sound), hud.soundIcon(likes.sound), remember());
  },
  music: () => ((likes.music = sound.music = !likes.music), sound.wake(), remember()),
  blood: () => ((likes.blood = stage.blood = !likes.blood), remember()), // from the next shot on
  quality() {
    const all = ['auto', 'high', 'low'];
    likes.quality = all[(all.indexOf(likes.quality) + 1) % all.length];
    (stage.quality(likes.quality, likes.level), remember());
  },
  lang(to) {
    likes.lang = to;
    (setLang(to), hud.texts(), hud.soundIcon(likes.sound), remember(), sound.click());
    if (shown?.last && !acts.busy && page === 'game') hud.claimed(place(shown.last.p), shown.last.k, shown.kind);
    if (page === 'over') over();
  },
  settings: () => ({ sound: likes.sound, music: likes.music, blood: likes.blood, quality: likes.quality, canLeave: (page === 'game' || page === 'over') && !!net?.host, leaveKey: net === room ? 'toLobby' : 'toHome' }),
  name(x) {
    likes.name = cleanName(x);
    remember();
  },
  look(i) {
    on.click();
    likes.look = i;
    remember();
    if (net === room && room) room.again();
  },
  place(p) {
    on.click();
    if (net === room && room) return void (likes.place = p, remember(), wish({ t: 'place', place: p }));
    if (likes.place === p) return;
    likes.place = p;
    remember();
  },
  players: (n) => ((likes.players = n), on.click(), remember()),
  alone() {
    sound.wake();
    if (!likes.seen) return rules(startAlone);
    startAlone();
  },
  friends() {
    sound.wake();
    if (!onvo?.openRoom) return hud.toast(t('offline'), 3600);
    if (ROOMS && !likes.seen) return rules(() => onvo.openRoom());
    onvo.openRoom();
  },
  start: () => (sound.wake(), wish({ t: 'start' })),
  play() {
    if (!mayPlay() || !picked.length) return;
    sound.wake();
    const k = picked.length, at = picked.map((c) => cards.indexOf(c)), faces = cards.filter((c) => !picked.includes(c)).map(faceOf);
    pending = { t: 'play', n: state.game.n, cards: picked, at: performance.now() };
    newest = picked;
    picked = [];
    stage.lay(0, k, faces.length, at, faces);
    sound.toss(k);
    cards = cards.filter((c) => !pending.cards.includes(c));
    wish({ t: 'play', n: pending.n, cards: newest });
  },
  // p: whom, as the referee counts. It is always whoever has put cards down last.
  call(p = shown?.last?.p) {
    if (!mayCall(p)) return;
    sound.wake();
    picked = [];
    pending = { t: 'call', n: state.game.n, cards: [], at: performance.now() };
    navigator.vibrate?.(30);
    show();
    wish({ t: 'call', n: pending.n, of: p, at: shown.laid[p].n });
  },
  shout: () => on.call(),
  pull() {
    if (!mayPull()) return;
    sound.wake();
    pending = { t: 'pull', n: state.game.n, cards: [], at: performance.now() };
    navigator.vibrate?.(40);
    wish({ t: 'pull', n: pending.n });
  },
  sign(what) {
    const now = performance.now();
    if (now < signAt || me() < 0 || !shown?.alive[me()] || shown.gun !== null) return;
    signAt = now + 1500;
    sound.wake();
    wish({ t: 'sign', what, to: aim() });
  },
  again: () => (sound.click(), wish({ t: 'start' })),
  lobby: () => (sound.click(), net === room ? wish({ t: 'lobby' }) : goHome()),
  leave: () => on.lobby(),
};
// Whom do I point at? Whoever is closest to the middle of my view.
function aim() {
  let best = shown.last?.p ?? shown.turn, near = Infinity;
  for (let i = 1; i < stage.people.length; i++) {
    const a = stage.above(i, 0), d = a ? Math.abs(a[0] - innerWidth / 2) : 1e9;
    if (d < near && !stage.people[i].dead) ((near = d), (best = (i + base()) % count()));
  }
  return best;
}

/* ---- Looking around, and picking cards with the finger ---- */

// The mouse only chooses cards. The view turns by itself (see mood), or when somebody pulls it to one side.
const eye = { x: 0, y: 0, drag: null, back: 0 };
let hovered = -1; // the card under the mouse
const bend = (x) => x * Math.abs(x); // in the middle the picture hardly moves
function watchPointer(canvas) {
  canvas.addEventListener('pointerdown', (e) => {
    sound.wake();
    if (e.pointerType === 'mouse' && e.button) return;
    const touch = e.pointerType !== 'mouse', card = page === 'game' && me() >= 0 && mayPlay() ? stage.card(e.clientX, e.clientY, touch ? 34 : 0) : -1;
    eye.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: [eye.x, eye.y], far: 0, touch, card, up: 0 };
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    const d = eye.drag;
    if (e.pointerType === 'mouse') {
      if (page !== 'game') return void ((eye.x = bend((e.clientX / innerWidth) * 2 - 1)), (eye.y = -bend((e.clientY / innerHeight) * 2 - 1) * 0.8));
      if (!d) {
        const over = me() >= 0 && !acts.busy ? stage.card(e.clientX, e.clientY) : -1;
        if (over !== hovered) ((hovered = over), (canvas.style.cursor = over >= 0 ? 'pointer' : ''), show());
      }
    }
    if (!d || d.id !== e.pointerId) return;
    d.far = Math.max(d.far, Math.hypot(e.clientX - d.x, e.clientY - d.y));
    // Pushing a card puts it on the table. Pulling anywhere else turns my head.
    if (d.card >= 0) return void ((d.up = (Math.min(0, e.clientY - d.y) / innerHeight) * 0.28), show());
    if (page === 'game' && d.far > 9) {
      const k = 2.4 / Math.min(innerWidth, innerHeight);
      ((eye.x = Math.max(-1, Math.min(1, d.from[0] - (e.clientX - d.x) * k))), (eye.y = Math.max(-1, Math.min(1, d.from[1] + (e.clientY - d.y) * k))));
    }
  });
  const end = (e) => {
    const d = eye.drag;
    if (!d || d.id !== e.pointerId) return;
    eye.drag = null;
    if (page === 'game') eye.back = performance.now() + 900;
    if (e.type === 'pointerup' && d.far < 10 && page === 'game') {
      const i = d.card >= 0 ? d.card : stage.card(e.clientX, e.clientY, d.touch ? 34 : 0);
      if (i >= 0) on.pick(i);
    } else if (e.type === 'pointerup' && d.card >= 0 && page === 'game') {
      // Pushed up far enough: this card goes on the table, together with the ones already picked.
      const y = e.clientY - d.y, x = Math.abs(e.clientX - d.x);
      if (y < -Math.max(46, innerHeight * 0.07) && -y > x * 0.7 && mayPlay()) {
        if (!picked.includes(cards[d.card])) picked.length >= MOST ? hud.toast(t('pickFirst'), 1500) : picked.push(cards[d.card]);
        on.play();
      }
    }
    show();
  };
  for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, end);
  canvas.addEventListener('pointerleave', () => hovered >= 0 && ((hovered = -1), show()));
}

/* ---- Pages ---- */

function goHome() {
  if (net && net !== room) net.close();
  net = null;
  hands = [];
  clear();
  ((state = null), (seated = ''), (view.me = undefined));
  seatPeople();
}
// Shows the rules once, and then goes on.
function rules(then) {
  ((likes.seen = true), remember());
  hud.open('how');
  on.closed = () => ((on.closed = null), then?.());
}
async function startAlone() {
  if (ROOMS || starting) return;
  // The game begins when everybody is dressed. Then nobody loses time.
  for (starting = true; ; ) {
    const late = guests(likes.players - 1).find((l) => !stage.has(l));
    if (late === undefined) break;
    await stage.dress(late).catch(() => new Promise((ok) => setTimeout(ok, 1500)));
  }
  starting = false;
  if (net && net === room) return; // a room with friends has opened meanwhile
  net?.close?.();
  hands = [];
  clear();
  ((state = null), (seated = ''));
  net = new Solo(view, likes.players - 1);
  net.start();
}

// The page follows from the state, on every beat.
function draw() {
  const s = state;
  let next = 'home';
  if (net === room && room) next = !s || s.phase === 'lobby' ? 'room' : 'game';
  else if (net) next = 'game';
  if (next === 'game' && s?.phase === 'over' && shown?.winner !== null && !acts.busy) next = 'over';
  if (next !== page) {
    page = next;
    hud.page(next);
    if (next === 'game' && hud.sheetKind === 'how') hud.close(); // the game does not wait
    if (next === 'game') ((eye.x = eye.y = eye.back = 0), (hovered = -1));
    if (next === 'over') over();
    stage.over = next === 'over';
    if (next === 'home') stage.gaze(0);
    else if (next === 'room') stage.gaze(null);
  }
  const bad = net?.trouble;
  hud.wrong(bad && (bad.what === 'hostGone' ? t('hostGone', { name: hostName() }) + (bad.left ? ' ' + bad.left : '') : t(bad.what)));
  if (next === 'home') hud.showHome({ name: likes.name, look: likes.look, place: likes.place, players: likes.players, online: !!onvo?.openRoom });
  else if (next === 'room') drawRoom();
  else if (next === 'game') drawGame();
}
const hostName = () => {
  const w = state?.who.find((x) => present(x) && x.seat === onvo?.snapshot.host);
  return w ? nameOf(w) : t('host');
};
function drawRoom() {
  const who = state?.who ?? [], host = !!net.host, ready = who.length >= 2, i = me();
  // Somebody who came by an invitation has never seen the first page with the rules.
  if (ROOMS && likesKnown && !likes.seen && who.length && !hud.sheetKind) rules();
  hud.showRoom({
    who: who.map((w, p) => ({ name: nameOf(w), look: w.look, me: p === i, host: w.seat === onvo.snapshot.host, away: !net.here(w), wins: w.wins })),
    host,
    canStart: host && ready,
    look: (who[i] ?? likes).look,
    place: state?.place ?? likes.place,
    taken: who.filter((w, p) => p !== i && w.liked).map((w) => w.look),
    news: !host ? t('waitHost', { name: hostName() }) : !ready ? t('waitPlayers') : who.length === 2 ? t('joined', { name: nameOf(who.find((w, p) => p !== i)) }) : t('ready', { n: who.length }),
  });
}
let cameKnown = null;
function whoCame() {
  // Tells who has come and who has left, in a room.
  if (net !== room || !state) return void (cameKnown = null);
  const now = new Map(state.who.filter(present).map((w) => [w.seat, nameOf(w)]));
  if (cameKnown && onvo.snapshot.connection === 'connected') {
    for (const [seat, name] of now) if (!cameKnown.has(seat) && seat !== onvo.snapshot.self) (hud.toast(t('came', { name })), sound.pop(1.2));
    for (const [seat, name] of cameKnown) if (!now.has(seat) && state.phase !== 'lobby') hud.toast(t('left', { name }));
  }
  cameKnown = now;
}
function drawGame() {
  if (!shown || !state) return;
  const now = performance.now(), i = me(), n = count(), canPlay = mayPlay(), canCall = myMove() && mayCall(), key = [shown.g, shown.n, shown.turn, shown.gun, quiet()].join();
  if (key !== turnKey) ((turnKey = key), (turnAt = now));
  if ((canPlay || canCall) && myTurn !== shown.n) {
    myTurn = shown.n;
    sound.turn();
    hud.turn(canPlay ? t(canCall ? 'turnBoth' : 'turnPlay', { kind: kindMany(shown.kind) }) : t('turnCall'));
    if (canPlay && !tipped && matchMedia('(pointer: coarse)').matches) ((tipped = true), setTimeout(() => mayPlay() && hud.toast(t('swipe'), 2600), 1500));
    navigator.vibrate?.(18);
  }
  if (!likes.shouts && !canCall && mayCall() && !acts.busy) ((likes.shouts = true), remember(), hud.toast(t('anyTime'), 4200));
  const left = state.think > 0 && quiet() ? Math.max(0, 1 - (now - turnAt) / state.think) : null,
    up = shown.gun, active = shown.winner !== null || shown.round === 0 ? -1 : up ?? shown.turn, wait = !quiet();
  let prompt = '';
  if (i < 0) prompt = t('watching');
  else if (shown.winner !== null) prompt = '';
  else if (!shown.alive[i] && !acts.busy) prompt = t('ghost');
  else if (wait) prompt = '';
  else if (up !== null) prompt = up === i ? '' : t('gunOf', { name: title(up) });
  else if (canCall && !canPlay) prompt = t('must');
  else if (canCall) prompt = t('yourTurn2', { kind: kindMany(shown.kind) });
  else if (canPlay) prompt = t('yourTurn', { kind: kindMany(shown.kind) });
  else if (shown.turn >= 0 && shown.turn !== i) prompt = t('turnOf', { name: title(shown.turn), kind: kindMany(shown.kind) });
  hud.show({
    people: Array.from({ length: n }, (_, k) => {
      const p = (k + base()) % n, w = state.who[p];
      return { name: nameOf(w), look: w.look, count: p === i ? cards.length : shown.counts[p], pulls: shown.pulls[p], turn: p === active, away: net.here && !net.here(w), dead: !shown.alive[p] };
    }),
    kind: shown.round && shown.winner === null ? shown.kind : null,
    watching: i < 0,
    picked: picked.length,
    lie: picked.some((c) => !fits(c, shown.kind)),
    canPlay,
    // Whom I can call a liar just now: only whoever has played last.
    liar: mayCall() ? { name: title(shown.last.p), look: state.who[shown.last.p].look, k: shown.last.k, n: shown.last.n } : null,
    must: canCall && !canPlay,
    prompt,
    think: left,
    gun: mayPull() ? { left: left ?? 1, chance: PLACES - shown.pulls[i] } : null,
    gunUp: up !== null,
  });
}
function over() {
  const g = state.game, i = me(), won = g.winner === i;
  hud.showOver({
    title: won ? t('winYou') : t('win', { name: title(g.winner) }),
    info: won ? t('winInfo') : i >= 0 ? t('loseInfo', { n: lasted?.g === state.g ? lasted.n : g.round }) : '',
    list: state.who.map((w, p) => ({ name: p === i ? t('you') : nameOf(w), look: w.look, pulls: g.pulls[p], wins: w.wins, won: p === g.winner })).sort((a, b) => b.won - a.won),
    host: net.host,
    solo: net !== room,
    hostName: hostName(),
  });
}

/* ---- ONVO ---- */

function meet(x) {
  if (onvo || !x) return;
  onvo = x;
  Promise.resolve(onvo.storage?.get?.(KEY)).then((doc) => {
    revision = doc?.revision ?? null;
    if (!doc) return;
    take(doc.value);
    ((sound.music = likes.music), sound.set(likes.sound));
    if (likes.lang) setLang(likes.lang);
    if (hud) (hud.texts(), hud.soundIcon(likes.sound), stage.quality(likes.quality, likes.level));
  }).catch(() => {}).finally(() => (likesKnown = true));
  if (onvo.emit && onvo.onConnectionChanged) {
    room = new Room(onvo, view);
    room.look();
  }
}
// The room comes and goes when ONVO says so.
function roomOrNot() {
  if (!room) return;
  if (room.inside && net !== room) {
    if (net) net.close();
    // The cards can be here before the page has turned to the room.
    ((net = room), (hands = room.cards.g ? [room.cards] : []));
    clear();
    ((state = null), (seated = ''));
    if (room.state) view.state(room.state);
  }
}
const mail = {
  event: (from, data) => room?.event(from, data),
  change: () => room?.look(),
  data() {},
  viewport(x) {
    const i = x?.insets ?? {};
    for (const side of ['top', 'right', 'bottom', 'left']) {
      const px = Number(i[side]) || 0;
      hud.insets[side] = px;
      document.documentElement.style.setProperty('--in-' + side, px + 'px');
    }
    resize();
  },
  sound: (yes) => sound.allow(yes !== false),
};

/* ---- The loop ---- */

function resize() {
  stage.size();
  hud.sized();
}
let lastTime = 0, drawAt = 0, late = 0, step_ = 0.016;
function frame(time) {
  requestAnimationFrame(frame);
  const real = Math.max(0.001, (time - lastTime) / 1000 || 0.016);
  lastTime = time;
  // Pictures never come perfectly evenly. The game walks in even steps and catches up softly.
  late += real;
  step_ = late > 0.12 ? late : step_ + (real - step_) * 0.2 + (late - step_) * 0.05;
  step_ = Math.max(0.001, Math.min(late, step_));
  late -= step_;
  tick(Math.min(0.1, step_));
  stage.pace(real);
  stage.draw();
}
function tick(dt) {
  const time = performance.now();
  try {
    roomOrNot();
    if (net && net !== room) net.beat();
    if (!sitting) acts.tick(dt);
    if (net !== room && net && quiet()) net.shown();
    // The answer got lost? Then the buttons must come back.
    if (pending && time - pending.at > 6000) ((pending = null), shown && restore(), hud.toast(t('late')));
    if (!acts.busy || !net) seatPeople();
    if (time > drawAt) {
      drawAt = time + 50;
      whoCame();
      draw();
      hud.coming(coming(), starting || !!net);
    }
    if (!sitting) mood(time);
    if (!eye.drag && eye.back && time > eye.back) ((eye.x *= Math.exp(-3 * dt)), (eye.y *= Math.exp(-3 * dt)), Math.abs(eye.x) + Math.abs(eye.y) < 0.01 && (eye.x = eye.y = eye.back = 0));
    page === 'home' ? stage.look(eye.x * 0.25, eye.y * 0.25) : stage.look(eye.x, eye.y);
    stage.middle(hud.free());
    if (net === room && room && page === 'game' && me() >= 0) room.glance(stage.yaw, stage.pitch);
  } catch (error) {
    // Whatever it was: show the newest state and go on.
    console.error(error);
    if (time - (tick.fixed ?? -9999) > 2000) {
      tick.fixed = time;
      if (state?.game && !sitting) jump();
    }
  }
  stage.tick(dt);
  hud.follow(stage);
}
// What everybody does while nothing happens: they look at each other, think, and get nervous.
function mood(time) {
  const all = stage.people;
  if (!all.length) return;
  // My cards come up when it is my turn, or when the mouse is on them. Otherwise they leave the view to the others.
  all[0].sink = page !== 'game' || myMove() || pending || stage.dealing || hovered >= 0 || eye.drag?.card >= 0 ? 0 : 0.06;
  if (page === 'game' && shown && !acts.busy) {
    const up = shown.gun, p = up !== null ? place(up) : shown.turn >= 0 ? place(shown.turn) : -1;
    if (up !== null) {
      // A heart. The more empty places are behind it, the faster it beats.
      if (time > beatAt) ((beatAt = time + 900 - 95 * shown.pulls[up]), sound.heart(p ? 0.35 : 0.9));
    } else if (shown.winner === null && !sitting) {
      // I look at whoever is playing. My own turn: at the table and my cards.
      stage.gaze(p > 0 ? p : null, 0.1);
      if (tensed !== shown.n) {
        tensed = shown.n;
        if (p > 0) (all[p].feel('think', 3.5), all[p].do('ready'));
      }
    }
  }
  if (time < idleAt) return;
  idleAt = time + 1100 + Math.random() * 1500;
  if (acts.busy || page === 'home') return;
  const turn = shown && shown.winner === null ? place(shown.gun ?? shown.turn) : -1;
  all.forEach((x, i) => {
    if (x.dead || !i) return;
    const r = Math.random(), other = all[Math.floor(Math.random() * all.length)];
    x.watch = i === turn ? (r < 0.5 ? null : other.head()) : turn >= 0 && r < 0.55 ? all[turn].head() : r < 0.8 ? all[0].own ? stage.cam.position.clone() : all[0].head() : null;
    if (x.mood === 'calm' && Math.random() < 0.16) x.feel(['nervous', 'smug', 'think'][Math.floor(Math.random() * 3)], 2 + Math.random() * 2);
  });
}

async function begin() {
  const wait = $('wait'), canvas = $('stage'), post = window.onvoMail,
    fonts = Promise.race([Promise.all((lang === 'ar' ? ['500 40px "Baloo Bhaijaan 2"', '700 40px "Baloo Bhaijaan 2"', '400 40px Lalezar'] : ['700 40px Fredoka', '400 40px "Bagel Fat One"']).map((f) => document.fonts.load(f, 'AKQJ10 كداب'))), new Promise((ok) => setTimeout(ok, 2500))]).catch(() => {});
  let far = 0;
  const bar = (k) => wait.style.setProperty('--far', (far = Math.min(1, far + k)).toFixed(3));
  document.documentElement.lang = lang;
  try {
    stage = new Stage(canvas);
  } catch (error) {
    console.error(error);
    $('waitText').textContent = t('noGraphics');
    return;
  }
  for (let there = false; !there; ) {
    $('waitText').textContent = t('loading');
    try {
      // Only the place and the letters. The people come while somebody looks at the first page.
      bar(0.4);
      await Promise.all([stage.place.go(likes.place).then(() => bar(0.4)), fonts.then(() => bar(0.2))]);
      there = true;
    } catch (error) {
      // No internet for a moment. One tap tries again.
      console.error(error);
      $('waitText').textContent = t('noLoad');
      await new Promise((go) => wait.addEventListener('click', go, { once: true }));
      far = 0;
    }
  }
  placed = likes.place;
  setTown((sound.town = placed));
  hud = new Hud($('ui'), on, ROOMS);
  acts = new Acts(stage, { hud, sound, words: spoken, seen });
  hud.soundIcon(likes.sound);
  stage.quality(likes.quality, likes.level);
  stage.blood = likes.blood;
  stage.found = (n) => ((likes.level = n), remember());
  hud.insets = { top: 0, right: 0, bottom: 0, left: 0 };
  resize();
  addEventListener('resize', resize);
  watchPointer(canvas);
  await seatPeople();
  draw();
  // The first tap may start the sound.
  for (const kind of ['pointerdown', 'keydown']) addEventListener(kind, () => sound.wake(), { passive: true });
  document.addEventListener('visibilitychange', () => {
    sound.hidden();
    lastTime = performance.now();
    if (!document.hidden && net === room && state?.game && shown && state.game.n > shown.n + 1) jump();
  });
  document.addEventListener('contextmenu', (e) => e.target.tagName !== 'INPUT' && e.preventDefault());
  // What ONVO has said while the game was loading.
  if (window.onvo) meet(window.onvo);
  addEventListener('onvo:ready', (e) => meet(e.detail ?? window.onvo), { once: true });
  if (post) {
    const read = (what, ...args) => mail[what]?.(...args);
    post.hear = read;
    for (const m of post.mail.splice(0)) read(...m);
  }
  for (let i = 0; i < 40; i++) stage.middle(hud.free());
  stage.tick(0.016);
  stage.draw(); // paints everything once, which takes the longest
  if (!new URLSearchParams(location.search).has('still')) requestAnimationFrame((time) => ((lastTime = time), requestAnimationFrame(frame)));
  setTimeout(() => (wait.classList.add('done'), setTimeout(() => wait.remove(), 500)), 100);
  // For the tests on this computer.
  window.kaddab = { stage, acts, hud, on, likes, sound, tick, get net() { return net; }, get state() { return state; }, get shown() { return shown; }, get cards() { return cards; }, get picked() { return picked; }, coming, info: () => ({ page, pending, queued, sitting, busy: acts.busy, dealing: !!stage.dealing, quiet: quiet(), mayPlay: mayPlay(), mayCall: myMove() && mayCall(), mayPull: mayPull(), shouts: shown ? shown.laid.flatMap((_, p) => (mayCall(p) ? [p] : [])) : [] }) };
}
begin();
