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
import { CROWD, LOOKS } from './crowd.js';
import { loadCards } from './cards.js';
import { loadFigures } from './figures.js';
import { prepare } from './people.js';
import { cleanName, present } from './table.js';
import { CHANCE, CHANCE_ROOM, LAST } from './timing.js';
import { before, follow, from } from './watch.js';
import { cardCount, lang, nameOf, rankName, raw, setLang, spoken, t } from './words.js';

const $ = (id) => document.getElementById(id);
// The copy for ONVO is only for friends: no bots, and every person has the name from ONVO.
// Its build script writes `true` here. In this folder you can also play alone, to try things.
const ROOMS = globalThis.ONLY_ROOMS === true;

/* ---- What this player likes. ONVO's storage, or the browser's own ---- */

const likes = { name: '', look: Math.floor(Math.random() * LOOKS), players: 4, lang: '', sound: true, music: true, quality: 'auto', seen: false };
let onvo = null, revision, likesTimer = 0, likesKnown = false;
const local = {
  get() {
    try {
      return JSON.parse(localStorage.getItem('kaddab') ?? 'null');
    } catch {
      return null;
    }
  },
  set(x) {
    try {
      localStorage.setItem('kaddab', JSON.stringify(x));
    } catch {
      // A page without storage: the likes hold until it is closed.
    }
  },
};
function take(x) {
  if (!x || typeof x !== 'object') return;
  if (typeof x.name === 'string') likes.name = cleanName(x.name);
  if (Number.isInteger(x.look) && x.look >= 0 && x.look < LOOKS) likes.look = x.look;
  if ([2, 3, 4].includes(x.players)) likes.players = x.players;
  if (['en', 'ar'].includes(x.lang)) likes.lang = x.lang;
  if (['auto', 'high', 'balanced', 'low'].includes(x.quality)) likes.quality = x.quality;
  if (x.pace && typeof x.pace === 'object') likes.pace = { ratio: +x.pace.ratio, shadows: x.pace.shadows !== false };
  for (const k of ['sound', 'music', 'seen']) if (typeof x[k] === 'boolean') likes[k] = x[k];
}
function remember() {
  clearTimeout(likesTimer);
  likesTimer = setTimeout(async () => {
    local.set(likes);
    if (!onvo?.storage) return;
    try {
      if (revision === undefined) revision = (await onvo.storage.get('likes'))?.revision ?? null;
      revision = (await onvo.storage.set('likes', { ...likes }, revision)).revision;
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
let locked = false; // a scene runs in which nobody can play
let hands = []; // my cards as the referee told them: { g, n, c }, the newest last
let pending = null; // cards I have just played, before the referee has said yes
let checking = 0; // the number of the play that I am checking just now
let newest = null; // the last cards I played: the next host may ask for them
let believed = 0;
let turnAt = 0, turnKey = '';
let landed = { n: 0, at: 0 }; // since when the newest cards lie on the table
let seated = '';
let page = '';
let teaseAt = 0, late = 0;

const me = () => net?.me ?? -1;
const base = () => Math.max(0, me());
const count = () => state?.who.length ?? 0;
// The referee counts the players in his way. On the stage I am always number 0.
const place = (p) => (p - base() + count()) % count();
const turned = (list) => list.map((_, i) => list[(i + base()) % list.length]);
const title = (p) => nameOf(state?.who[p]);

/* ---- News from the referee ---- */

const view = {
  wants: () => ({ name: ROOMS ? onvo.player?.name ?? onvo.player?.displayName ?? '' : likes.name, look: likes.look }),
  mine: () => {
    const h = hands.at(-1);
    return { g: h?.g ?? 0, c: h?.c ?? [], l: newest };
  },
  state(s) {
    const was = state;
    state = s;
    if (s.phase === 'lobby') {
      if (was?.phase !== 'lobby') clear();
      return seatPeople();
    }
    const g = s.game;
    if (shown?.g !== s.g) {
      clear();
      const whole = g.log[0]?.n === 1 && g.n < 4;
      shown = whole ? before(s.g, s.who.length) : from(s.g, g);
      queued = shown.n;
      seatPeople();
      if (!whole) return jump();
    }
    if (me() !== view.me) ((view.me = me()), jump());
    // Another device is the referee now and has not heard of the last move. So it did not happen.
    if (g.n < queued || g.n < shown.n) return ((hands = hands.filter((h) => h.n <= g.n)), jump());
    // Somebody was faster: my cards come back to me, and I see why.
    if (pending && g.log.some((e) => e.n === pending.n + 1 && !(e.t === 'play' && e.p === me()))) ((pending = null), myCards());
    const news = g.log.filter((e) => e.n > queued);
    // Too much has happened, or this page was asleep: show how it is now.
    if (document.hidden || (news.length && news[0].n !== queued + 1) || acts.queue.length + news.length > 5) return jump();
    for (const e of news) scene(e);
  },
  hand(m) {
    if (hands.at(-1)?.g !== m.g) hands = [];
    hands.push(m);
    if (hands.length > 12) hands.shift();
    if (pending && m.n > pending.n) pending = null;
    myCards();
  },
  refused(m, why) {
    if (m.t === 'check') checking = 0;
    if (m.t !== 'play' && m.t !== 'pass' && m.t !== 'check') return;
    if (m.t === 'play') pending = null;
    myCards();
    if (why === 'late' || why === 'nothing') hud.toast(t(m.t === 'check' ? 'tooLate' : 'late'), 1800);
  },
  tease(p, m) {
    if (!state || state.phase === 'lobby' || !(m.to >= 0 && m.to < count()) || document.hidden) return;
    acts.tease(place(p), place(m.to), ['slipper', 'tomato', 'kiss'].includes(m.what) ? m.what : 'kiss');
  },
  left() {
    if (net === room) goHome();
  },
  draw() {},
};

function clear() {
  acts.stop();
  acts.forget();
  hud.silence();
  hud.unpick();
  ((shown = null), (queued = 0), (locked = false), (pending = null), (checking = 0), (newest = null), (believed = 0));
  stage.goHome();
  stage.deck.set([0], 0);
  stage.deck.own = null;
  hud.setHand([]);
}

// Shows the newest state without any scene.
function jump() {
  acts.stop();
  hud.silence();
  shown = from(state.g, state.game);
  queued = shown.n;
  ((locked = false), (checking = 0));
  if (pending && shown.n > pending.n) pending = null;
  seatPeople();
  stage.goHome();
  stage.deck.set(turned(shown.counts), shown.pile);
  if (shown.last) hud.claim(place(shown.last.p), shown.last.k, shown.last.r);
  myCards();
}

function scene(e) {
  queued = e.n;
  const g = state.g, mine = { ...e };
  for (const k of ['p', 'by', 'of', 'first']) if (e[k] !== undefined) mine[k] = place(e[k]);
  acts.add(
    function* () {
      begin(e);
      if (e.t === 'deal') yield* acts.deal(mine, turned(shown.counts));
      else yield* acts[e.t](mine, g);
    },
    () => finish(e, g),
  );
}
// A scene begins.
function begin(e) {
  if (e.t === 'deal') {
    locked = true;
    follow(shown, e);
    myCards(true);
  } else if (e.t === 'check') {
    locked = true; // the cards I have picked already stay picked
  } else if (e.t === 'win') {
    locked = true;
    follow(shown, e);
  }
}
// The moment when the numbers change. The scene says when.
function seen(raw) {
  const e = state?.game?.log.find((x) => x.n === raw.n) ?? null;
  if (!shown || !e || !follow(shown, e)) return;
  if (pending && e.n > pending.n + 1) pending = null;
  if (e.t === 'check') locked = false;
  if (e.n >= checking) checking = 0;
  myCards();
}
// The scene is over, also when it was skipped or went wrong.
function finish(e, g) {
  if (!shown || shown.g !== g) return;
  if (shown.n < e.n) {
    // The event is no longer in the list of the referee, or the scene has not said it.
    follow(shown, e);
    myCards();
  }
  if (e.n >= checking) checking = 0;
  locked = false;
  const counts = turned(shown.counts);
  if (!stage.deck.same(counts, shown.pile)) stage.deck.set(counts, shown.pile);
}

// My cards as they were at the event that was shown last.
function myCards(slow = false) {
  if (me() < 0 || !shown) return void (hud.setHand([]), (stage.deck.own = null));
  const h = hands.filter((x) => x.g === shown.g && x.n <= shown.n).at(-1);
  let cards = h?.c ?? [];
  if (pending) cards = cards.filter((c) => !pending.cards.includes(c));
  else if (cards.length > shown.counts[me()] && newest) cards = cards.filter((c) => !newest.includes(c));
  hud.setHand(cards, slow);
  stage.deck.own = [0, cards];
}

function seatPeople() {
  if (!state || state.who.length < 1) return;
  const looks = turned(state.who).map((w) => w.look), sign = looks.join();
  if (sign === seated) return;
  // Not in the middle of a scene: it holds on to the people.
  if (acts.busy && looks.length === stage.people.length) return;
  seated = sign;
  if (stage.seat(looks)) photos();
  if (shown) stage.deck.set(turned(shown.counts), shown.pile);
}
function photos() {
  const list = stage.photos();
  hud.album = stage.album;
  hud.photos(list);
  hud.roomSign = '';
}

/* ---- What the player presses ---- */

const wish = (m) => net?.wish(m);
const on = {
  click: () => (sound.wake(), sound.click()),
  pick: (up) => (sound.wake(), sound.pick(up)),
  sound() {
    likes.sound = !likes.sound;
    (sound.wake(), sound.set(likes.sound), hud.soundIcon(likes.sound), remember());
  },
  music: () => ((likes.music = sound.music = !likes.music), sound.wake(), remember()),
  quality() {
    const all = ['auto', 'high', 'balanced', 'low'];
    likes.quality = all[(all.indexOf(likes.quality) + 1) % all.length];
    (stage.quality(likes.quality), remember());
  },
  lang(to) {
    likes.lang = to;
    (setLang(to), hud.texts(), hud.soundIcon(likes.sound), remember(), sound.click());
    if (page === 'over') over();
  },
  settings: () => ({ sound: likes.sound, music: likes.music, quality: likes.quality, canLeave: page === 'game' && !!net?.host, leaveKey: net === room ? 'toLobby' : 'toHome' }),
  name(x) {
    likes.name = cleanName(x);
    remember();
  },
  look(step) {
    sound.wake();
    const taken = net === room && state ? state.who.filter((w, i) => !w.bot && (w.liked || w.gone) && i !== me()).map((w) => w.look) : [];
    do likes.look = (likes.look + step + LOOKS) % LOOKS;
    while (taken.includes(likes.look));
    remember();
    if (net === room && room) return room.again();
    homePeople();
    greet();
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
  play(cards, r) {
    if (!mayPlay()) return;
    pending = { n: state.game.n, cards, at: performance.now() };
    newest = cards;
    wish({ t: 'play', n: state.game.n, cards, r });
    myCards();
  },
  pass() {
    if (!mayPlay() || shown.rank === null) return;
    hud.unpick();
    wish({ t: 'pass', n: state.game.n });
  },
  check() {
    if (!mayCheck()) return;
    sound.wake();
    checking = shown.last.n;
    late = performance.now();
    navigator.vibrate?.(30);
    wish({ t: 'check', n: shown.last.n });
  },
  believe() {
    if (!shown?.final) return;
    believed = shown.last.n;
    wish({ t: 'ok', n: shown.last.n });
  },
  tease(i, what) {
    const now = performance.now();
    if (now - teaseAt < 2500 || acts.busy || !state) return;
    teaseAt = now;
    wish({ t: 'tease', to: (i + base()) % count(), what });
  },
  again: () => wish({ t: 'start' }),
  lobby: () => (net === room ? wish({ t: 'lobby' }) : goHome()),
  leave: () => on.lobby(),
};
const quiet = () => shown && state?.game && shown.g === state.g && shown.n === state.game.n;
const mayPlay = () => !!quiet() && !locked && !pending && !checking && !shown.final && shown.winner === null && shown.turn === me() && me() >= 0;
const mayCheck = () => !!shown?.last && !locked && !checking && shown.winner === null && me() >= 0 && shown.last.p !== me() && state.game?.last?.n === shown.last.n;

/* ---- Pages ---- */

// I sit there with three friends, and the camera looks at me.
const homeLooks = () => [likes.look, ...[3, 6, 9].map((x) => (likes.look + x) % LOOKS)];
function homePeople() {
  state = null;
  seated = '';
  acts.stop();
  stage.seat(homeLooks());
  photos();
  stage.deck.set([9, 9, 9, 9], 6);
  stage.deck.own = null;
  stage.close(0, { far: 2.3, up: 0.16, side: 0.42, cut: true });
}
function greet() {
  const p = stage.people[0], moods = ['laugh', 'smug', 'joy', 'sly', 'innocent', 'grin'];
  p.mood = moods[Math.floor(Math.random() * moods.length)];
  p.kick('squash', 2.4);
  p.kick('up', 1.2);
  sound.pop(1.1);
  if (p.mood === 'laugh') sound.laugh(p.look.voice, 0.8, 0.6);
  else sound.mumble(p.look.voice, 2);
  acts.nextIdle = 3.5;
}
function goHome() {
  if (net && net !== room) net.close();
  net = null;
  hands = [];
  clear();
  homePeople();
}
// Shows the rules once, and then goes on.
function rules(then) {
  ((likes.seen = true), remember());
  hud.open('how');
  on.closed = () => ((on.closed = null), then?.());
}
function startAlone() {
  if (ROOMS) return;
  net?.close?.();
  hands = [];
  clear();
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
    if (next === 'room') stage.goHome();
    else if (next === 'game' && hud.sheetKind === 'how') hud.close(); // the game does not wait
    if (next === 'over') over();
  }
  const bad = net?.trouble;
  hud.wrong(bad && (bad.what === 'hostGone' ? t('hostGone', { name: hostName() }) + (bad.left ? ' ' + bad.left : '') : t(bad.what)));
  if (next === 'home') hud.showHome({ name: likes.name, look: raw('names')[likes.look], players: likes.players, online: !!onvo?.openRoom || window.parent === window ? !!onvo?.openRoom : true });
  else if (next === 'room') drawRoom();
  else if (next === 'game') drawGame();
}
const hostName = () => {
  const w = state?.who.find((x) => present(x) && x.seat === onvo?.snapshot.host);
  return w ? nameOf(w) : t('host');
};
function drawRoom() {
  const who = state?.who ?? [], host = !!net.host, ready = who.length >= 2;
  // Somebody who came by an invitation has never seen the first page with the rules.
  if (ROOMS && likesKnown && !likes.seen && who.length && !hud.sheetKind) rules();
  hud.showRoom({
    who: who.map((w, i) => ({ name: nameOf(w), look: w.look, me: i === me(), host: w.seat === onvo.snapshot.host, away: !net.here(w), wins: w.wins })),
    host,
    canStart: host && ready,
    name: likes.name,
    look: raw('names')[(who[me()] ?? likes).look],
    news: !host ? t('waitHost', { name: hostName() }) : !ready ? t('waitPlayers') + ' ' + t('waitPlayersInfo') : who.length === 2 ? t('joined', { name: nameOf(who.find((w, i) => i !== me())) }) : t('ready', { n: who.length }),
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
  const now = performance.now(), i = me(), n = count(), canPlay = mayPlay(), canCheck = mayCheck(), final = shown.final && shown.last,
    key = shown.g + '.' + shown.n + '.' + shown.turn + locked;
  if (key !== turnKey) {
    ((turnKey = key), (turnAt = now));
  }
  if (canPlay && drawGame.mine !== shown.n) {
    drawGame.mine = shown.n;
    sound.turn();
    navigator.vibrate?.(18);
  }
  if (shown.last?.n !== believed && believed) believed = 0;
  const think = state.think > 0 && !final && quiet() && !locked ? Math.max(0, 1 - (now - turnAt) / state.think) : null,
    active = shown.winner !== null || final || locked ? -1 : shown.turn;
  // How much time is left to check: until the next cards may land, or somebody has won.
  if (shown.last && !acts.busy && landed.n !== shown.last.n) landed = { n: shown.last.n, at: now };
  const chance = canCheck && (final || shown.turn !== i) && landed.n === shown.last.n ? Math.max(0, 1 - (now - landed.at) / (final ? LAST : net === room ? CHANCE_ROOM : CHANCE)) : null;
  let prompt = '';
  if (i < 0) prompt = t('watching');
  else if (shown.winner !== null || locked) prompt = '';
  else if (final) prompt = shown.last.p === i ? t('lastMine') : t('lastOf', { name: title(shown.last.p) });
  else if (canPlay) prompt = shown.rank === null ? t(hud.picked.length ? 'sayWhat' : 'yourTurnOpen') : t('yourTurn', { rank: lang === 'ar' ? rankName(shown.rank) : raw('many')[shown.rank] });
  else if (pending) prompt = t('sent');
  else if (shown.turn >= 0 && shown.turn !== i) prompt = t('turnOf', { name: title(shown.turn) });
  hud.show({
    people: Array.from({ length: n }, (_, k) => {
      const p = (k + base()) % n, w = state.who[p];
      return { name: nameOf(w), look: w.look, count: p === i && pending ? shown.counts[p] - pending.cards.length : shown.counts[p], turn: p === active, away: net.here && !net.here(w), bot: !!w.bot };
    }),
    rank: shown.rank,
    pile: shown.pile,
    watching: i < 0,
    canPlay,
    canCheck,
    canBelieve: !!final && final.p !== i && i >= 0 && !locked && believed !== final.n,
    canTease: !acts.busy && i >= 0,
    accused: shown.last ? title(shown.last.p) : '',
    prompt,
    think,
    chance: chance || null,
  });
}
function over() {
  const g = state.game, i = me(), won = g.winner === i;
  hud.showOver({
    title: won ? t('winYou') : t('win', { name: title(g.winner) }),
    info: won ? t('winInfo') : i >= 0 ? t('loseInfo', { cards: cardCount(g.counts[i]) }) : '',
    list: state.who.map((w, p) => ({ name: p === i ? t('you') : nameOf(w), look: w.look, left: g.counts[p], wins: w.wins, won: p === g.winner })).sort((a, b) => b.won - a.won || a.left - b.left),
    host: net.host,
    solo: net !== room,
    hostName: hostName(),
  });
}

/* ---- ONVO ---- */

function meet(x) {
  if (onvo || !x) return;
  onvo = x;
  Promise.resolve(onvo.storage?.get?.('likes')).then((doc) => {
    revision = doc?.revision ?? null;
    if (!doc) return;
    const old = likes.look;
    take(doc.value);
    ((sound.music = likes.music), sound.set(likes.sound));
    if (likes.lang) setLang(likes.lang);
    if (hud) (hud.texts(), hud.soundIcon(likes.sound), stage.quality(likes.quality), !net && old !== likes.look && homePeople());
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
  stage.size(innerWidth, innerHeight);
  hud.sized();
}
let lastTime = 0, drawAt = 0;
function frame(time) {
  requestAnimationFrame(frame);
  const real = Math.min(0.3, Math.max(0.001, (time - lastTime) / 1000 || 0.016));
  lastTime = time;
  beat(time);
  stage.frame(real);
}
function beat(time) {
  try {
    hud.follow(stage);
    stage.cover(hud.covered());
    roomOrNot();
    if (net && net !== room) net.beat();
    if (net !== room && net && quiet() && !acts.busy) net.shown();
    // The answer of ONVO got lost? Then the buttons must come back.
    if (pending && time - pending.at > 6000) ((pending = null), myCards(), hud.toast(t('late')));
    if (checking && time - late > 6000) checking = 0;
    if (!acts.busy && state && state.phase !== 'lobby') seatPeople();
    if (state?.phase === 'lobby') seatPeople();
    if (time > drawAt) {
      drawAt = time + 60;
      whoCame();
      draw();
      if (shown && !locked && !acts.busy && shown.turn >= 0 && shown.winner === null) {
        const p = place(shown.turn);
        stage.cafe.shine(stage.spots[p] ?? null);
        acts.thinking(p);
      } else stage.cafe.shine(null);
    }
  } catch (error) {
    // Whatever it was: show the newest state and go on.
    console.error(error);
    if (time - beat.fixed > 2000 || !beat.fixed) {
      beat.fixed = time;
      if (state?.game) jump();
    }
  }
}

// While somebody looks at the first page, the other people get dressed, one by one. Then a game
// starts without a stop.
async function dressRest() {
  sound.build();
  for (let l = 0; l < LOOKS; l++) {
    await new Promise((go) => setTimeout(go, 450));
    while (acts.busy || document.hidden) await new Promise((go) => setTimeout(go, 400));
    await prepare([l]);
    stage.photo(l);
  }
}

async function begin_() {
  const wait = $('wait'), canvas = $('stage');
  const post = window.onvoMail,
    fonts = Promise.race([Promise.all(['700 40px Fredoka', '400 40px "Bagel Fat One"', '500 40px "Baloo Bhaijaan 2"', '700 40px "Baloo Bhaijaan 2"', '400 40px Lalezar'].map((f) => document.fonts.load(f, 'AKQJ10 كداب'))), new Promise((ok) => setTimeout(ok, 2500))]).catch(() => {});
  let far = 0;
  const bar = (k) => wait.style.setProperty('--far', (far = Math.max(far, k)).toFixed(3));
  for (let there = false; !there; ) {
    $('waitText').textContent = t('loading');
    try {
      await Promise.all([loadFigures((k) => bar(k * 0.6)), loadCards(), fonts]);
      await prepare(homeLooks(), () => bar(far + 0.1));
      there = true;
    } catch (error) {
      // No internet for a moment. One tap tries again.
      console.error(error);
      $('waitText').textContent = t('noLoad');
      await new Promise((go) => wait.addEventListener('click', go, { once: true }));
    }
  }
  try {
    stage = new Stage(canvas, { signText: 'قهوة الكدابين' });
  } catch (error) {
    console.error(error);
    $('waitText').textContent = t('noGraphics');
    return;
  }
  hud = new Hud($('ui'), on, ROOMS);
  $('ui').inert = true; // no keyboard while everything loads
  acts = new Acts(stage, { say: (...a) => hud.say(...a), board: hud, sound, words: spoken, flash: (kind) => hud.flash(kind), seen });
  hud.soundIcon(likes.sound);
  hud.pictures(stage.pictures);
  stage.quality(likes.quality);
  stage.begin(likes.pace);
  stage.slower = (pace) => ((likes.pace = pace), local.set(likes));
  hud.insets = { top: 0, right: 0, bottom: 0, left: 0 };
  resize();
  addEventListener('resize', resize);
  homePeople();
  const done = hud.rehearse();
  await new Promise((go) => setTimeout(go, 350));
  done();
  hud.page('home');
  page = 'home';
  draw();
  // The first tap may start the sound.
  for (const kind of ['pointerdown', 'keydown']) addEventListener(kind, () => sound.wake(), { passive: true });
  canvas.addEventListener('pointerdown', () => acts.skip());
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
  stage.cover(hud.covered());
  stage.warm();
  stage.frame(0.016); // paints everything once, which takes the longest
  requestAnimationFrame((time) => ((lastTime = time), requestAnimationFrame(frame)));
  dressRest();
  $('ui').inert = false;
  setTimeout(() => (wait.classList.add('done'), setTimeout(() => wait.remove(), 600)), 120);
  // For the tests on this computer.
  window.kaddab = { get stage() { return stage; }, get acts() { return acts; }, get hud() { return hud; }, get net() { return net; }, get state() { return state; }, get shown() { return shown; }, get hands() { return hands; }, on, likes, sound, info: () => ({ page, locked, pending, checking, queued, busy: acts.busy, mayPlay: !!mayPlay(), mayCheck: !!mayCheck() }) };
}
begin_();
