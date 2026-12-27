// Everything that is not 3D: my cards, the buttons, the name plates, speech bubbles and the
// menus. It knows no rules. main.js tells it what to show, and it tells main.js what was
// pressed (`on`).
import { MOST, RANKS, rankOf } from './rules.js';
import { LANGS, cardCount, claim, lang, nameOf, rankName, raw, t } from './words.js';
import { TOP } from './cards.js';
import { Vector3 } from './three.js';

const V = new Vector3();
function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k === 'on' ? node.addEventListener('click', v) : k in node && k !== 'list' ? (node[k] = v) : node.setAttribute(k, v);
  node.append(...kids.filter(Boolean));
  return node;
}
// Writes only what has changed, so that the browser has nothing to do most of the time.
const put = (node, text) => node.textContent !== text && (node.textContent = text),
  set = (node, name, on) => node.classList.contains(name) !== !!on && node.classList.toggle(name, !!on),
  hide = (node, yes) => node.hidden !== !!yes && (node.hidden = !!yes);
const ICON = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  cards: '<rect x="8" y="4" width="12" height="16" rx="2"/><path d="M5 6.5 3 18"/>',
};
const icon = (name) => {
  const s = el('span', { className: 'icon' });
  s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;
  return s;
};
const FACES = [0, 10, 11, 12], letter = (r) => (FACES.includes(r) ? 'AJQK'[FACES.indexOf(r)] : rankName(r));
const TEASE = [['slipper', '🩴'], ['tomato', '🍅'], ['kiss', '😘']];

export class Hud {
  // rooms: only for friends. Then nothing here is about playing alone or typing a name.
  constructor(root, on, rooms = false) {
    Object.assign(this, { root, on, rooms });
    this.cards = new Map(); // card → its button
    this.hand = [];
    this.picked = [];
    this.rank = null; // the number the player has chosen for a new round
    this.model = {};
    this.plates = [];
    this.lastWord = -1; // who has said the newest number, as long as it can be checked
    this.free = { top: 0, bottom: 0, left: 0, right: 0 };
    this.insets = { top: 0, bottom: 0, left: 0, right: 0 };
    this.#build();
    this.texts();
    new ResizeObserver(() => ((this.measured = false), this.#layout())).observe(this.handBox);
    new ResizeObserver(() => (this.measured = false)).observe(this.home);
    new ResizeObserver(() => (this.measured = false)).observe(this.room);
  }

  /* ---- Building the page ---- */

  #build() {
    const { on } = this, r = this.root;
    // Over the stage: the number on the table, the verdict and the name plates
    this.signRank = el('b');
    this.signName = el('span', { className: 'sign-name' });
    this.signPile = el('span', { className: 'sign-pile' });
    this.sign = el('div', { className: 'table-sign', hidden: true }, this.signRank, el('div', {}, this.signName, this.signPile));
    this.reveal = el('div', { className: 'reveal', role: 'status', hidden: true });
    this.bannerBox = el('div', { className: 'banner', hidden: true });
    this.world = el('div', { className: 'world' }, this.sign);
    // Top
    this.menuButton = el('button', { className: 'round', on: () => this.open('menu') }, icon('menu'));
    this.soundButton = el('button', { className: 'round', on: () => on.sound() }, icon('sound'));
    this.top = el('div', { className: 'top' }, this.menuButton, this.soundButton);
    // Bottom: my side of the table
    this.prompt = el('div', { className: 'prompt', role: 'status' });
    this.ranks = el('div', { className: 'ranks', role: 'group' });
    this.rankButtons = Array.from({ length: RANKS }, (_, i) => el('button', { on: () => (on.click(), (this.rank = i), (this.chose = true), this.#choice()) }));
    this.ranks.append(...this.rankButtons);
    this.mine = this.#plate(true);
    this.passButton = el('button', { className: 'button pass', on: () => on.pass() });
    this.playText = el('b');
    this.playInfo = el('small');
    this.playButton = el('button', { className: 'button play', on: () => this.#play() }, el('span', {}, this.playText, this.playInfo));
    this.believeButton = el('button', { className: 'button pass', on: () => on.believe() });
    this.liarText = el('b');
    this.liarName = el('small');
    this.liarButton = el('button', { className: 'liar', on: () => on.check() }, el('i', { className: 'ring' }), el('span', {}, this.liarText, this.liarName));
    this.handBox = el('div', { className: 'hand', role: 'group', dir: 'ltr' });
    this.bar = el('div', { className: 'bar' }, this.prompt, el('div', { className: 'wishes' }, this.passButton, this.believeButton, this.playButton));
    this.dock = el('div', { className: 'dock' }, this.ranks, this.bar, this.mine.node, this.liarButton, this.handBox);
    this.flashBox = el('div', { className: 'flash' });
    this.toastBox = el('div', { className: 'toasts', role: 'status' });
    this.trouble = el('div', { className: 'trouble', role: 'status' });
    // Home
    this.logo = el('h1');
    this.tag = el('p', { className: 'tag' });
    this.nameLabel = el('span');
    this.nameBox = el('input', { type: 'text', maxLength: 14, autocomplete: 'off', enterKeyHint: 'done', spellcheck: false });
    this.nameBox.addEventListener('input', () => on.name(this.nameBox.value));
    this.nameBox.addEventListener('keydown', (e) => e.key === 'Enter' && this.nameBox.blur());
    this.lookName = el('b');
    this.playersLabel = el('span');
    this.playerButtons = [2, 3, 4].map((n) => el('button', { on: () => on.players(n) }, String(n)));
    this.aloneText = el('b');
    this.aloneInfo = el('small');
    this.friendsText = el('b');
    this.friendsInfo = el('small');
    this.friendsButton = el('button', { className: this.rooms ? 'button go lit' : 'button quiet friends', on: () => on.friends() }, el('span', {}, this.friendsText, this.friendsInfo));
    this.howButton = el('button', { className: 'button quiet', on: () => this.open('how') });
    this.lookBox = el('div', { className: 'look', dir: 'ltr' }, el('button', { className: 'round', 'aria-label': '←', on: () => on.look(-1) }, icon('left')), this.lookName, el('button', { className: 'round', 'aria-label': '→', on: () => on.look(1) }, icon('right')));
    this.home = this.rooms ? el('div', { className: 'panel home' }, this.#langs(), this.logo, this.tag, this.friendsButton, el('div', { className: 'two' }, this.howButton)) : el('div', { className: 'panel home' }, this.#langs(), this.logo, this.tag, el('div', { className: 'fields' }, el('label', { className: 'field' }, this.nameLabel, this.nameBox), el('div', { className: 'field' }, this.playersLabel, el('div', { className: 'pick', dir: 'ltr' }, ...this.playerButtons))), el('button', { className: 'button go lit', on: () => on.alone() }, el('span', {}, this.aloneText, this.aloneInfo)), el('div', { className: 'two' }, this.friendsButton, this.howButton));
    // Room
    this.roomTitle = el('h2');
    this.seats = el('div', { className: 'seats' });
    this.roomNews = el('p', { className: 'news', role: 'status' });
    this.startButton = el('button', { className: 'button go', on: () => on.start() });
    this.inviteButton = el('button', { className: 'button friends', on: () => on.friends() });
    this.roomHow = el('button', { className: 'link', on: () => this.open('how') });
    this.roomNameLabel = el('span');
    this.roomNameBox = el('input', { type: 'text', maxLength: 14, autocomplete: 'off', enterKeyHint: 'done', spellcheck: false });
    this.roomNameBox.addEventListener('input', () => on.name(this.roomNameBox.value));
    this.roomNameBox.addEventListener('keydown', (e) => e.key === 'Enter' && this.roomNameBox.blur());
    this.roomLook = el('div', { className: 'look', dir: 'ltr' }, el('button', { className: 'round', 'aria-label': '←', on: () => on.look(-1) }, icon('left')), (this.roomLookName = el('b')), el('button', { className: 'round', 'aria-label': '→', on: () => on.look(1) }, icon('right')));
    this.room = el('div', { className: 'panel room' }, this.roomTitle, el('div', { className: 'field' }, this.roomNameLabel, this.rooms ? null : this.roomNameBox, this.roomLook), this.seats, this.roomNews, el('div', { className: 'two' }, this.startButton, this.inviteButton), el('div', { className: 'links' }, this.roomHow, this.#langs()));
    // The end
    this.overTitle = el('h1');
    this.overInfo = el('p');
    this.overList = el('div', { className: 'result' });
    this.againButton = el('button', { className: 'button go lit', on: () => on.again() });
    this.homeButton = el('button', { className: 'button pass', on: () => on.lobby() });
    this.over = el('div', { className: 'panel over' }, this.overTitle, this.overInfo, this.overList, el('div', { className: 'two' }, this.againButton, this.homeButton));
    // Menu and rules
    this.sheetBox = el('div', { className: 'sheet' });
    this.sheet = el('div', { className: 'cover', on: (e) => e.target === this.sheet && this.close() }, this.sheetBox);
    this.teaseBox = el('div', { className: 'tease' });
    r.append(this.world, this.reveal, this.bannerBox, this.flashBox, this.top, this.dock, this.home, this.room, this.over, this.trouble, this.toastBox, this.teaseBox, this.sheet);
    for (const x of [this.home, this.room, this.over, this.sheet, this.teaseBox, this.trouble, this.top, this.dock]) x.hidden = true;
    addEventListener('keydown', (e) => this.#key(e));
    // After a click the keys belong to the game again, not to the button that was clicked.
    r.addEventListener('click', (e) => e.detail && document.activeElement?.tagName === 'BUTTON' && document.activeElement.blur());
    r.addEventListener('pointerdown', (e) => this.teaseBox.hidden || this.teaseBox.contains(e.target) || e.target.closest?.('.plate') || hide(this.teaseBox, true));
  }
  // Space: liar. Enter: play. P: pass. Only when no button and no text has the keyboard.
  #key(e) {
    if (e.key === 'Escape') return this.sheet.hidden ? hide(this.teaseBox, true) : this.close();
    if (this.now !== 'game' || !this.sheet.hidden || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.activeElement !== document.body) return;
    const press = { ' ': this.liarButton, Enter: this.believeButton.hidden ? this.playButton : this.believeButton, p: this.passButton }[e.key.length > 1 ? e.key : e.code === 'KeyP' ? 'p' : e.key];
    if (!press) return;
    e.preventDefault();
    if (!press.hidden && !press.disabled) press.click();
  }
  #langs() {
    return el('div', { className: 'langs', role: 'group', dir: 'ltr' }, ...LANGS.map(([key, name]) => el('button', { lang: key, 'data-lang': key, on: () => key !== lang && this.on.lang(key) }, name)));
  }
  // What somebody says belongs to the name plate, so it can never cover one.
  #plate(mine) {
    const photo = el('canvas', { width: 144, height: 144 }), name = el('b', { dir: 'auto' }), count = el('span', { className: 'count' }), plus = el('span', { className: 'plus', hidden: true }), said = el('span', { className: 'said', hidden: true });
    const node = el(mine ? 'div' : 'button', { className: 'plate' + (mine ? ' mine' : '') }, el('span', { className: 'photo' }, photo, count), el('span', { className: 'who' }, name), plus, said);
    return { node, photo, name, count, plus, said, until: 0 };
  }

  // All texts that do not change during a game. Called again when the language changes.
  texts() {
    const r = document.documentElement;
    ((r.lang = lang), (this.root.dir = lang === 'ar' ? 'rtl' : 'ltr'));
    document.title = t('title');
    for (const [node, key] of [[this.logo, 'title'], [this.tag, 'tag'], [this.nameLabel, 'name'], [this.roomNameLabel, this.rooms ? 'face' : 'name'], [this.playersLabel, 'players'], [this.aloneText, 'alone'], [this.aloneInfo, 'aloneInfo'], [this.friendsText, 'friends'], [this.friendsInfo, this.rooms ? 'friendsMany' : 'friendsInfo'], [this.howButton, 'how'], [this.roomHow, 'how'], [this.roomTitle, 'room'], [this.startButton, 'start'], [this.inviteButton, 'invite'], [this.againButton, 'again'], [this.passButton, 'pass'], [this.believeButton, 'believe'], [this.liarText, 'check']]) put(node, t(key));
    for (const b of r.querySelectorAll('.langs button')) (set(b, 'on', b.dataset.lang === lang), b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    this.rankButtons.forEach((b, i) => (put(b, lang === 'ar' ? rankName(i) : letter(i)), b.setAttribute('aria-label', rankName(i))));
    this.menuButton.setAttribute('aria-label', t('menu'));
    this.nameBox.placeholder = this.roomNameBox.placeholder = t('name');
    for (const [card, b] of this.cards) b.setAttribute('aria-label', rankName(rankOf(card)));
    this.sheetKind && this.open(this.sheetKind);
    this.measured = false;
    this.#choice();
  }

  /* ---- Which page is open ---- */

  // Behind the waiting screen: shows everything of the game once, because browsers need a
  // moment for the first shadow, the first glow … Gives back a function that ends it.
  rehearse() {
    const parts = [this.dock, this.world].flatMap((x) => [x, ...x.querySelectorAll('[hidden]')]).filter((x) => x.hidden), off = [...this.root.querySelectorAll('button:disabled')];
    this.root.classList.add('ingame');
    parts.forEach((x) => (x.hidden = false));
    off.forEach((x) => (x.disabled = false));
    this.mine.node.classList.add('turn');
    this.setHand(Array.from({ length: 13 }, (_, i) => i * 4));
    this.say(0, '!', { kind: 'shout', time: 0.3 });
    return () => {
      parts.forEach((x) => (x.hidden = true));
      off.forEach((x) => (x.disabled = true));
      this.root.classList.remove('ingame');
      this.mine.node.classList.remove('turn');
      this.setHand([]);
      this.silence();
      this.measured = false;
    };
  }
  // name: 'home', 'room', 'game', 'over' or '' (only the stage).
  page(name) {
    if (this.now === name) return;
    this.now = name;
    hide(this.home, name !== 'home');
    hide(this.room, name !== 'room');
    hide(this.over, name !== 'over');
    hide(this.dock, name !== 'game');
    hide(this.top, name === '');
    if (name !== 'game') (hide(this.reveal, true), hide(this.bannerBox, true));
    set(this.root, 'ingame', name === 'game' || name === 'over');
    set(this.root, 'atend', name === 'over');
    set(this.root, 'athome', name === 'home' || name === 'room');
    hide(this.teaseBox, true);
    this.measured = false;
    if (name === 'game') this.#layout();
  }
  // What the buttons cover, in CSS pixels, for the camera.
  covered() {
    if (this.measured) return this.free;
    this.measured = true;
    const w = innerWidth, h = innerHeight, i = this.insets, wide = w > h * 1.05, f = { top: i.top + 8, bottom: i.bottom + 8, left: i.left, right: i.right };
    const panel = { home: this.home, room: this.room, over: this.over }[this.now];
    if (panel) {
      const b = panel.getBoundingClientRect();
      if (this.now === 'over') f.bottom = h - b.top;
      else if (wide) b.left < w - b.right ? (f.left = b.right) : (f.right = w - b.left);
      else f.bottom = h - b.top;
    } else if (this.now === 'game') {
      // Only my cards count, not the buttons above them: those come and go, and the picture
      // must not jump. They cover nothing but my own back.
      const hand = this.handBox.offsetHeight + i.bottom + 8;
      f.top = i.top + (h < 460 ? 50 : 104);
      f.bottom = wide ? hand + (h < 460 ? 0 : 26) : hand + 96;
    }
    return (this.free = f);
  }

  /* ---- My cards ---- */

  // pics: the picture with all cards.
  pictures(canvas) {
    this.atlas = canvas;
  }
  // Every card is painted once and kept, so new cards never stop the game.
  #picture(card) {
    const all = (this.painted ??= new Map()), width = Math.min(200, Math.round((parseFloat(this.root.style.getPropertyValue('--cw')) || 66) * Math.min(3, devicePixelRatio || 1)));
    let c = all.get(card);
    if (c?.width === width && !c.isConnected) return c;
    c = el('canvas', { width, height: Math.round(width * 1.4) });
    const x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(this.atlas, (card % 9) * 200, Math.floor(card / 9) * 280, 200, 280, 0, 0, c.width, c.height);
    all.set(card, c);
    return c;
  }
  // slow: cards come one after the other, as when they are dealt.
  setHand(hand, slow = false) {
    if (hand.length === this.hand.length && hand.every((c, i) => c === this.hand[i])) return;
    this.hand = [...hand];
    this.picked = this.picked.filter((c) => hand.includes(c));
    if (!this.picked.length) this.chose = false;
    for (const [card, b] of this.cards)
      if (!hand.includes(card)) {
        this.cards.delete(card);
        b.classList.add('gone');
        b.disabled = true;
        setTimeout(() => b.remove(), 320);
      }
    let fresh = 0;
    for (const card of hand) {
      if (this.cards.has(card)) continue;
      const b = el('button', { className: 'card fresh', 'aria-label': rankName(rankOf(card)), 'aria-pressed': 'false', on: () => this.#pick(card) });
b.append(this.#picture(card));
      b.style.transitionDelay = (fresh++ * (slow ? 75 : 22)) + 'ms';
      this.cards.set(card, b);
      this.handBox.append(b);
      setTimeout(() => (b.style.transitionDelay = ''), 500 + fresh * (slow ? 75 : 22));
    }
    this.#layout();
    if (fresh) {
      this.handBox.offsetWidth; // so that the new cards start from above
      for (const b of this.cards.values()) b.classList.remove('fresh');
    }
    this.#choice();
  }
  #pick(card) {
    const i = this.picked.indexOf(card);
    if (i >= 0) this.picked.splice(i, 1);
    else if (this.picked.length >= MOST) {
      this.on.click();
      const b = this.cards.get(card);
      (b.classList.remove('no'), b.offsetWidth, b.classList.add('no'));
      return this.toast(t('four'), 1600);
    } else this.picked.push(card);
    this.on.pick(i < 0);
    if (!this.picked.length) this.chose = false;
    this.#choice();
  }
  unpick() {
    ((this.picked = []), (this.chose = false), this.#choice());
  }
  #layout() {
    const box = this.handBox, w = box.clientWidth;
    if (!w || this.dock.hidden) return;
    const n = this.hand.length, touch = matchMedia('(pointer: coarse)').matches, h = innerHeight, low = h < 460,
      cw = Math.round(Math.max(low ? 46 : 54, Math.min(low ? 58 : 92, innerWidth * (innerWidth < h ? 0.172 : 0.135), h * 0.115))), ch = Math.round(cw * 1.4),
      least = Math.min(touch ? 29 : 24, cw * 0.55), up = Math.round(cw * 0.3);
    // Groups with the same number stay together.
    const groups = [];
    for (const c of this.hand) groups.at(-1)?.[0] !== undefined && rankOf(groups.at(-1)[0]) === rankOf(c) ? groups.at(-1).push(c) : groups.push([c]);
    let rows = [], step = 0, gap = 0;
    for (let count = 1; count <= (low ? 3 : 5); count++) {
      const most = Math.ceil(n / count);
      rows = [[]];
      for (const g of groups) {
        const row = rows.at(-1), have = row.reduce((a, x) => a + x.length, 0);
        if (have && have + g.length / 2 > most && rows.length < count) rows.push([g]);
        else row.push(g);
      }
      const long = Math.max(...rows.map((r) => r.reduce((a, x) => a + x.length, 0)));
      gap = Math.min(10, (w * 0.12) / 13);
      const spare = w - cw - gap * (Math.max(...rows.map((r) => r.length)) - 1);
      step = Math.min(cw * 0.72, spare / Math.max(1, long - 1));
      if (step >= least) break;
    }
    const over = Math.round(ch * (low ? 0.44 : 0.5)), tall = Math.round(ch + (rows.length - 1) * over + up + (rows.length === 1 && !low ? cw * 0.14 : 0));
    // One row bends a little, like cards in a hand.
    const fan = rows.length === 1 && !low && n > 1, bend = fan ? Math.min(1.5, 13 / n) : 0;
    box.style.height = tall + 'px';
    this.root.style.setProperty('--cw', cw + 'px');
    let z = 1;
    rows.forEach((row, y) => {
      const count = row.reduce((a, x) => a + x.length, 0), wide = cw + (count - 1) * step + (row.length - 1) * gap;
      let x = (w - wide) / 2, i = 0;
      for (const g of row) {
        for (const c of g) {
          const b = this.cards.get(c);
          if (!b) continue;
          b.style.setProperty('--x', x.toFixed(1) + 'px');
          const off = i++ - (count - 1) / 2;
          b.style.setProperty('--y', (up + y * over + (fan ? (off / n) ** 2 * cw * 0.55 : 0)).toFixed(1) + 'px');
          b.style.setProperty('--r', (off * bend).toFixed(2) + 'deg');
          b.style.zIndex = z++;
          x += step;
        }
        x += gap;
      }
    });
  }
  #choice() {
    const m = this.model, open = m.canPlay && m.rank === null, k = this.picked.length;
    for (const [card, b] of this.cards) {
      const up = this.picked.includes(card);
      set(b, 'up', up);
      if (b.getAttribute('aria-pressed') !== String(up)) b.setAttribute('aria-pressed', String(up));
      set(b, 'match', m.canPlay && m.rank !== null && rankOf(card) === m.rank);
    }
    // For a new round the game offers the number that was picked most often.
    if (open && k && !this.chose) {
      const count = (r) => this.picked.filter((c) => rankOf(c) === r).length;
      this.rank = this.picked.map(rankOf).sort((a, b) => count(b) - count(a))[0];
    }
    const rank = open ? (k ? this.rank : null) : m.rank;
    hide(this.ranks, !open || !k);
    this.rankButtons.forEach((b, i) => set(b, 'on', open && k && i === this.rank));
    const ready = m.canPlay && k > 0 && rank !== null && rank !== undefined, lie = ready && this.picked.some((c) => rankOf(c) !== rank);
    this.playButton.disabled = !ready;
    // Only I see whether I am about to lie.
    (set(this.playButton, 'lit', ready), set(this.playButton, 'lie', lie));
    put(this.playText, ready ? t('playAs', { claim: claim(k, rank) }) : t('choose'));
    put(this.playInfo, ready ? t(lie ? 'aLie' : 'truth') : '');
    this.saying = ready ? { cards: [...this.picked], r: rank } : null;
  }
  #play() {
    if (!this.saying) return;
    const { cards, r } = this.saying;
    ((this.picked = []), (this.chose = false));
    this.on.play(cards, r);
  }

  /* ---- The game ---- */

  // m: { people: [{ name, look, count, turn, away, bot, wins, note }] (0 is me), rank, pile,
  //      canPlay, canPass, canCheck, canBelieve, accused, prompt, think: 0…1, chance: 0…1 or null }
  show(m) {
    this.model = m;
    const { people } = m;
    while (this.plates.length < people.length - 1) {
      const p = this.#plate(false), i = this.plates.length + 1;
      p.node.addEventListener('click', () => this.#tease(i, p.node));
      this.plates.push(p);
      if (this.faces?.[i]) p.photo.getContext('2d').drawImage(this.faces[i], 0, 0, 144, 144);
      this.world.append(p.node);
    }
    this.plates.forEach((p, i) => hide(p.node, i + 1 >= people.length || m.quiet));
    [this.mine, ...this.plates].forEach((p, i) => {
      const x = people[i];
      if (!x) return;
      put(p.name, i || m.watching ? x.name : t('you'));
      put(p.count, String(x.count));
      set(p.node, 'turn', x.turn);
      set(p.node, 'away', x.away);
      set(p.node, 'few', x.count <= 3);
      set(p.node, 'accused', m.canCheck && i === this.lastWord);
      const ring = x.turn && m.think !== null ? m.think.toFixed(2) : '1';
      if (p.ring !== ring) p.node.style.setProperty('--left', (p.ring = ring));
      set(p.node, 'hurry', x.turn && m.think !== null && m.think < 0.27);
    });
    hide(this.mine.node, m.watching);
    hide(this.sign, m.rank === null || !this.reveal.hidden);
    if (m.rank !== null) (put(this.signRank, letter(m.rank)), put(this.signName, lang === 'ar' ? rankName(m.rank) : raw('many')[m.rank]));
    put(this.signPile, cardCount(m.pile));
    put(this.prompt, m.prompt);
    set(this.prompt, 'mine', m.canPlay);
    hide(this.passButton, !m.canPlay || m.rank === null);
    hide(this.playButton, !m.canPlay);
    hide(this.believeButton, !m.canBelieve);
    if (this.liarButton.disabled !== !m.canCheck) this.liarButton.disabled = !m.canCheck;
    put(this.liarName, m.canCheck ? m.accused : '');
    // The ring around the button: how long the cards can still be checked.
    const time = m.canCheck && m.chance !== null ? m.chance.toFixed(2) : '';
    if (this.liarTime !== time) (this.liarButton.style.setProperty('--time', (this.liarTime = time) || 0), set(this.liarButton, 'timed', time !== ''));
    set(this.dock, 'my-turn', m.canPlay);
    this.#choice();
  }
  photos(list) {
    this.faces = list;
    [this.mine, ...this.plates].forEach((p, i) => list[i] && p.photo.getContext('2d').drawImage(list[i], 0, 0, 144, 144));
  }

  // Puts the plates over the people. Runs on every frame, so it measures only what is new.
  follow(stage) {
    if (this.now !== 'game') return;
    const w = innerWidth, h = innerHeight, top = this.insets.top + 6, low = h < 460;
    this.plates.forEach((p, i) => {
      const person = stage.people[i + 1], spot = stage.spots[i + 1];
      if (!person || !spot || p.node.hidden) return;
      const s = stage.spot(V.set(spot.x * 1.02, 1.79, spot.z * 1.02)), half = (p.wide ||= p.node.offsetWidth) / 2, tall = (p.tall ||= p.node.offsetHeight),
        x = Math.round(Math.min(w - half - 6, Math.max(half + 6, s.x)) * 2) / 2, y = Math.round(Math.max(top + tall + (low ? 0 : 40), s.y) * 2) / 2;
      if (p.x === x && p.y === y) return;
      p.node.style.transform = `translate(${(p.x = x)}px, ${(p.y = y)}px) translate(-50%, -100%)`;
      const side = x < w / 2 - 50 ? 'start' : x > w / 2 + 50 ? 'end' : low ? 'beside' : 'middle';
      if (p.side !== side) p.node.dataset.side = p.side = side;
    });
    // The sign lies on the table behind the pile, and the verdict stands over it.
    const s = stage.spot(V.set(0, TOP, -0.47)), x = Math.round(s.x), y = Math.round(s.y);
    if (this.signX !== x || this.signY !== y) this.sign.style.transform = `translate(${(this.signX = x)}px, ${(this.signY = y)}px) translate(-50%, -50%)`;
    if (this.reveal.hidden) {
      const c = stage.spot(V.set(0, TOP + 0.12, 0.1));
      this.middle = { x: Math.round(Math.min(w - 90, Math.max(90, c.x))), y: Math.round(Math.max(low ? 120 : 190, c.y)) };
    }
    const now = performance.now();
    for (const p of [this.mine, ...this.plates]) if (p.until < now && !p.said.hidden) hide(p.said, true);
  }
  sized() {
    for (const p of this.plates) p.wide = p.tall = 0;
    this.measured = false;
    this.#layout();
  }

  /* ---- What people say, and the verdict (acts.js calls these) ---- */

  // kind: 'claim' or 'quiet'. time in seconds.
  say(p, text, { kind = 'claim', time = 1.7 } = {}) {
    const b = p ? this.plates[p - 1] : this.mine;
    if (!b) return;
    if (this.lastWord === p && kind !== 'claim') this.lastWord = -1;
    b.said.className = 'said ' + kind;
    put(b.said, text);
    b.until = performance.now() + time * 1000;
    b.said.style.animation = 'none';
    b.said.hidden = false;
    b.said.offsetWidth;
    b.said.style.animation = '';
  }
  // “Two Kings” stays over the player as long as it can be checked.
  claim(p, k, r) {
    this.quiet();
    this.say(p, claim(k, r), { time: 1e6 });
    this.lastWord = p;
    ((this.sign.style.animation = 'none'), this.sign.offsetWidth, (this.sign.style.animation = ''));
  }
  // The number is no longer on the table.
  quiet() {
    const b = this.lastWord > 0 ? this.plates[this.lastWord - 1] : this.lastWord === 0 ? this.mine : null;
    if (b) hide(b.said, true);
    this.lastWord = -1;
  }
  silence() {
    for (const p of [this.mine, ...this.plates]) hide(p.said, true);
    this.lastWord = -1;
    hide(this.reveal, true);
    hide(this.bannerBox, true);
  }
  #name = (p) => (p ? this.model.people?.[p]?.name ?? '' : t('you'));
  // Somebody calls the newest cards a lie: { by, of, cards, r }.
  accuse(e) {
    this.quiet();
    clearTimeout(this.gone);
    const { x = innerWidth / 2, y = innerHeight / 2 } = this.middle ?? {},
      face = el('canvas', { width: 96, height: 96, className: 'face' });
    if (this.faces?.[e.by]) face.getContext('2d').drawImage(this.faces[e.by], 0, 0, 96, 96);
    this.leaves = e.cards.map((card) => {
      const c = el('canvas', { width: 200, height: 280 });
      c.getContext('2d').drawImage(this.atlas, (card % 9) * 200, Math.floor(card / 9) * 280, 200, 280, 0, 0, 200, 280);
      return el('div', { className: 'flip' }, el('div', { className: 'leaf' }, el('i'), c));
    });
    this.stamp = el('b', { className: 'stamp', hidden: true });
    this.fate = el('span', { className: 'fate', hidden: true });
    this.reveal.className = 'reveal';
    this.reveal.replaceChildren(
      el('div', { className: 'quote' }, el('span', {}, t('said', { name: this.#name(e.of) })), el('b', {}, t('playAs', { claim: claim(e.cards.length, e.r) }))),
      el('div', { className: 'flips', dir: 'ltr' }, ...this.leaves),
      el('div', { className: 'call' }, face, el('b', {}, t('check'))),
      el('div', { className: 'end' }, this.stamp, this.fate),
    );
    this.reveal.style.setProperty('--rx', x + 'px');
    this.reveal.style.setProperty('--ry', y + 'px');
    hide(this.sign, true);
    hide(this.teaseBox, true);
    hide(this.reveal, false);
  }
  turn(i, good) {
    this.reveal.classList.add('open');
    this.leaves[i]?.classList.add('turned', good ? 'good' : 'bad');
  }
  verdict(lie, loser, k) {
    this.reveal.classList.add(lie ? 'lie' : 'true');
    put(this.stamp, t(lie ? 'isLie' : 'isTrue'));
    put(this.fate, t('fate', { name: this.#name(loser), n: k }));
    (hide(this.stamp, false), hide(this.fate, false));
    this.flash(loser === 0 ? 'bad' : lie ? 'good' : '');
  }
  // The cards fly to the plate of the loser, and the number there jumps.
  give(loser, k) {
    const p = loser ? this.plates[loser - 1] : this.mine;
    if (!p) return void hide(this.reveal, true);
    const to = p.node.getBoundingClientRect(), { x = 0, y = 0 } = this.middle ?? {};
    this.reveal.style.setProperty('--gx', Math.round(to.left + to.width / 2 - x) + 'px');
    this.reveal.style.setProperty('--gy', Math.round(to.top + to.height / 2 - y) + 'px');
    this.reveal.classList.add('going');
    this.gone = setTimeout(() => hide(this.reveal, true), 300);
    put(p.plus, '+' + k);
    hide(p.plus, false);
    p.node.classList.remove('hit');
    p.node.offsetWidth;
    p.node.classList.add('hit');
    clearTimeout(p.calm);
    p.calm = setTimeout(() => (hide(p.plus, true), p.node.classList.remove('hit')), 1100);
  }
  banner(text) {
    put(this.bannerBox, text);
    hide(this.bannerBox, false);
  }
  flash(kind) {
    const f = this.flashBox;
    f.className = 'flash';
    f.offsetWidth;
    f.className = 'flash ' + kind;
  }
  toast(text, time = 2600) {
    if (this.toastBox.lastChild?.textContent === text) this.toastBox.lastChild.remove();
    const x = el('div', {}, text);
    this.toastBox.append(x);
    while (this.toastBox.children.length > 3) this.toastBox.firstChild.remove();
    setTimeout(() => x.remove(), time);
  }
  wrong(text) {
    hide(this.trouble, !text);
    if (text) put(this.trouble, text);
  }

  #tease(i, node) {
    const same = !this.teaseBox.hidden && this.teased === i;
    if (same || !this.model.canTease) return hide(this.teaseBox, true);
    this.teased = i;
    this.teaseBox.replaceChildren(...TEASE.map(([what, sign]) => el('button', { 'aria-label': raw('tease')[what], on: () => (hide(this.teaseBox, true), this.on.tease(i, what)) }, sign)));
    hide(this.teaseBox, false);
    const b = node.getBoundingClientRect(), w = this.teaseBox.offsetWidth;
    this.teaseBox.style.transform = `translate(${Math.max(6, Math.min(innerWidth - w - 6, b.left + b.width / 2 - w / 2))}px, ${b.bottom + 6}px)`;
  }

  /* ---- Pages ---- */

  // m: { name, look (the name of the character), players, online }
  showHome(m) {
    if (document.activeElement !== this.nameBox && this.nameBox.value !== m.name) this.nameBox.value = m.name;
    put(this.lookName, m.look);
    this.playerButtons.forEach((b, i) => (set(b, 'on', i + 2 === m.players), b.setAttribute('aria-pressed', String(i + 2 === m.players))));
    if (this.lookBox.parentNode !== this.root) this.root.append(this.lookBox);
    set(this.friendsButton, 'dim', !m.online);
  }
  // m: { who: [{ name, look, me, host, away, wins }], host, canStart, news, name }
  showRoom(m) {
    const sign = JSON.stringify([m, lang]);
    if (sign === this.roomSign) return;
    this.roomSign = sign;
    if (document.activeElement !== this.roomNameBox && this.roomNameBox.value !== m.name) this.roomNameBox.value = m.name;
    put(this.roomLookName, m.look);
    const rows = m.who.map((x, i) =>
      el('div', { className: 'seat' + (x.away ? ' away' : '') }, this.#face(x.look), el('b', { dir: 'auto' }, x.name), el('small', {}, [x.me ? t('you') : '', x.host ? t('host') : '', x.wins ? '🏆 ' + x.wins : ''].filter(Boolean).join(' · '))),
    );
    for (let i = rows.length; i < 4; i++) rows.push(el('div', { className: 'seat empty' }, el('span', { className: 'chair' }, '🪑'), el('b', {}, t('empty'))));
    this.seats.replaceChildren(...rows);
    hide(this.startButton, !m.host);
    this.startButton.disabled = !m.canStart;
    set(this.startButton, 'lit', m.canStart);
    put(this.roomNews, m.news);
    set(this.roomNews, 'good', m.canStart);
    this.measured = false;
  }
  #face(look) {
    const c = el('canvas', { width: 96, height: 96, className: 'face' }), from = this.album?.get(look);
    if (from) c.getContext('2d').drawImage(from, 0, 0, 96, 96);
    return c;
  }
  // m: { title, info, list: [{ name, look, left, wins, won }], host, hostName }
  showOver(m) {
    put(this.overTitle, m.title);
    put(this.overInfo, m.info);
    this.overList.replaceChildren(...m.list.map((x) => el('div', { className: 'seat' + (x.won ? ' won' : '') }, this.#face(x.look), el('b', { dir: 'auto' }, x.name), el('small', {}, x.won ? '🏆 ' + (x.wins ?? 1) : cardCount(x.left)))));
    hide(this.againButton, !m.host);
    put(this.homeButton, m.host ? t(m.solo ? 'menu' : 'toLobby') : t('waitAgain', { name: m.hostName }));
    this.homeButton.disabled = !m.host;
  }
  open(kind) {
    this.sheetKind = kind;
    const x = el('button', { className: 'button go', on: () => this.close() }, t(kind === 'how' ? 'close' : 'done'));
    if (kind === 'how')
      this.sheetBox.replaceChildren(el('h2', {}, t('how')), ...raw('howSteps').map(([sign, head, text]) => el('div', { className: 'step' }, el('span', { className: 'sign' }, sign), el('div', {}, el('b', {}, head), el('p', {}, text)))), x, el('p', { className: 'credits' }, t('credits')));
    else if (kind === 'menu') {
      const s = this.on.settings(), line = (key, value, run) => el('button', { className: 'line', on: () => (run(), this.open('menu')) }, el('b', {}, key), el('span', {}, value));
      this.sheetBox.replaceChildren(
        el('h2', {}, t('menu')),
        line(t('soundLabel'), s.sound ? t('yes') : t('no'), () => this.on.sound()),
        line(t('musicLabel'), s.music ? t('yes') : t('no'), () => this.on.music()),
        line(t('pictures'), raw('levels')[s.quality], () => this.on.quality()),
        el('div', { className: 'line' }, el('b', {}, t('language')), this.#langs()),
        el('button', { className: 'line', on: () => this.open('how') }, el('b', {}, t('how')), el('span', {}, '›')),
        ...(s.canLeave ? [el('button', { className: 'button pass', on: () => this.open('leave') }, t(s.leaveKey))] : []),
        x,
      );
    } else if (kind === 'leave')
      this.sheetBox.replaceChildren(el('h2', {}, t('leave')), el('div', { className: 'two' }, el('button', { className: 'button liar-flat', on: () => (this.close(), this.on.leave()) }, t('leaveYes')), el('button', { className: 'button go', on: () => this.close() }, t('leaveNo'))));
    for (const b of this.sheetBox.querySelectorAll('.langs button')) set(b, 'on', b.dataset.lang === lang);
    hide(this.sheet, false);
    this.sheetBox.scrollTop = 0;
  }
  close() {
    this.sheetKind = null;
    hide(this.sheet, true);
    this.on.closed?.();
  }
  soundIcon(on) {
    this.soundButton.replaceChildren(icon(on ? 'sound' : 'mute'));
    this.soundButton.setAttribute('aria-label', t('soundLabel') + ': ' + (on ? t('yes') : t('no')));
  }
}
export { nameOf, TOP };
