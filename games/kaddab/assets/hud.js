// Everything that is not 3D: my cards, the buttons, the name plates, speech bubbles and the
// menus. It knows no rules. main.js tells it what to show, and it tells main.js what was
// pressed (`on`).
import { MOST, RANKS, rankOf } from './rules.js';
import { cardCount, claim, lang, nameOf, rankName, raw, t } from './words.js';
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
const TEASE = [['slipper', '🩴'], ['tomato', '🍅'], ['kiss', '😘']];

export class Hud {
  constructor(root, on) {
    Object.assign(this, { root, on });
    this.cards = new Map(); // card → its button
    this.hand = [];
    this.picked = [];
    this.rank = null; // the number the player has chosen for a new round
    this.model = {};
    this.plates = [];
    this.bubbles = [];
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
    // Over the stage
    this.world = el('div', { className: 'world' });
    this.pileTag = el('div', { className: 'pile-tag' });
    this.slash = el('div', { className: 'slash', hidden: true });
    this.world.append(this.pileTag, this.slash);
    // Top
    this.menuButton = el('button', { className: 'round', on: () => this.open('menu') }, icon('menu'));
    this.soundButton = el('button', { className: 'round', on: () => on.sound() }, icon('sound'));
    this.claimRank = el('b');
    this.claimName = el('span', { className: 'claim-name' });
    this.claimPile = el('span', { className: 'claim-pile' });
    this.claim = el('div', { className: 'claim' }, this.claimRank, el('div', {}, this.claimName, this.claimPile));
    this.top = el('div', { className: 'top' }, this.menuButton, this.claim, this.soundButton);
    // Bottom: my side of the table
    this.prompt = el('div', { className: 'prompt', role: 'status' });
    this.ranks = el('div', { className: 'ranks', role: 'group' });
    this.rankButtons = Array.from({ length: RANKS }, (_, i) => el('button', { on: () => (on.click(), (this.rank = i), (this.chose = true), this.#choice()) }));
    this.ranks.append(...this.rankButtons);
    this.mine = this.#plate(true);
    this.passButton = el('button', { className: 'button pass', on: () => on.pass() });
    this.playButton = el('button', { className: 'button play', on: () => this.#play() });
    this.believeButton = el('button', { className: 'button pass', on: () => on.believe() });
    this.liarText = el('b');
    this.liarName = el('small');
    this.liarButton = el('button', { className: 'liar', on: () => on.check() }, el('span', {}, this.liarText, this.liarName));
    this.handBox = el('div', { className: 'hand', role: 'group', dir: 'ltr' });
    this.dock = el('div', { className: 'dock' }, this.prompt, this.ranks, el('div', { className: 'acts' }, this.mine.node, (this.wishes = el('div', { className: 'wishes' }, this.passButton, this.believeButton, this.playButton)), this.liarButton), this.handBox);
    this.skipText = el('div', { className: 'skip' });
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
    this.friendsButton = el('button', { className: 'button friends', on: () => on.friends() }, el('span', {}, this.friendsText, this.friendsInfo));
    this.howButton = el('button', { className: 'link', on: () => this.open('how') });
    this.langButton = el('button', { className: 'link', on: () => on.lang() });
    this.lookBox = el('div', { className: 'look', dir: 'ltr' }, el('button', { className: 'round', 'aria-label': '←', on: () => on.look(-1) }, icon('left')), this.lookName, el('button', { className: 'round', 'aria-label': '→', on: () => on.look(1) }, icon('right')));
    this.home = el('div', { className: 'panel home' }, this.logo, this.tag, el('label', { className: 'field' }, this.nameLabel, this.nameBox), el('div', { className: 'field' }, this.playersLabel, el('div', { className: 'pick', dir: 'ltr' }, ...this.playerButtons)), el('div', { className: 'two' }, el('button', { className: 'button go lit', on: () => on.alone() }, el('span', {}, this.aloneText, this.aloneInfo)), this.friendsButton), el('div', { className: 'links' }, this.howButton, this.langButton));
    // Room
    this.roomTitle = el('h2');
    this.seats = el('div', { className: 'seats' });
    this.roomNews = el('p', { className: 'news', role: 'status' });
    this.startButton = el('button', { className: 'button go', on: () => on.start() });
    this.inviteButton = el('button', { className: 'button friends', on: () => on.friends() });
    this.roomLang = el('button', { className: 'link', on: () => on.lang() });
    this.roomHow = el('button', { className: 'link', on: () => this.open('how') });
    this.roomNameLabel = el('span');
    this.roomNameBox = el('input', { type: 'text', maxLength: 14, autocomplete: 'off', enterKeyHint: 'done', spellcheck: false });
    this.roomNameBox.addEventListener('input', () => on.name(this.roomNameBox.value));
    this.roomNameBox.addEventListener('keydown', (e) => e.key === 'Enter' && this.roomNameBox.blur());
    this.roomLook = el('div', { className: 'look', dir: 'ltr' }, el('button', { className: 'round', 'aria-label': '←', on: () => on.look(-1) }, icon('left')), (this.roomLookName = el('b')), el('button', { className: 'round', 'aria-label': '→', on: () => on.look(1) }, icon('right')));
    this.room = el('div', { className: 'panel room' }, this.roomTitle, el('div', { className: 'field' }, this.roomNameLabel, this.roomNameBox, this.roomLook), this.seats, this.roomNews, el('div', { className: 'two' }, this.startButton, this.inviteButton), el('div', { className: 'links' }, this.roomHow, this.roomLang));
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
    r.append(this.world, this.skipText, this.flashBox, this.top, this.dock, this.home, this.room, this.over, this.trouble, this.toastBox, this.teaseBox, this.sheet);
    for (const x of [this.home, this.room, this.over, this.sheet, this.teaseBox, this.trouble, this.top, this.dock, this.skipText]) x.hidden = true;
    addEventListener('keydown', (e) => e.key === 'Escape' && (this.sheet.hidden ? hide(this.teaseBox, true) : this.close()));
    r.addEventListener('pointerdown', (e) => this.teaseBox.hidden || this.teaseBox.contains(e.target) || e.target.closest?.('.plate') || hide(this.teaseBox, true));
  }
  #plate(mine) {
    const photo = el('canvas', { width: 144, height: 144 }), name = el('b'), count = el('span', { className: 'count' }), note = el('small');
    const node = el(mine ? 'div' : 'button', { className: 'plate' + (mine ? ' mine' : '') }, el('span', { className: 'photo' }, photo, count), el('span', { className: 'who' }, name, note));
    return { node, photo, name, count, note };
  }

  // All texts that do not change during a game. Called again when the language changes.
  texts() {
    const r = document.documentElement;
    ((r.lang = lang), (this.root.dir = lang === 'ar' ? 'rtl' : 'ltr'));
    document.title = t('title');
    for (const [node, key] of [[this.logo, 'title'], [this.tag, 'tag'], [this.nameLabel, 'name'], [this.roomNameLabel, 'name'], [this.playersLabel, 'players'], [this.aloneText, 'alone'], [this.aloneInfo, 'aloneInfo'], [this.friendsText, 'friends'], [this.friendsInfo, 'friendsInfo'], [this.howButton, 'how'], [this.roomHow, 'how'], [this.langButton, 'other'], [this.roomLang, 'other'], [this.roomTitle, 'room'], [this.startButton, 'start'], [this.inviteButton, 'invite'], [this.againButton, 'again'], [this.passButton, 'pass'], [this.believeButton, 'believe'], [this.liarText, 'check'], [this.skipText, 'skip'], [this.playButton, 'choose']]) put(node, t(key));
    this.rankButtons.forEach((b, i) => (put(b, [0, 10, 11, 12].includes(i) ? (lang === 'ar' ? rankName(i) : 'AJQK'['0,10,11,12'.split(',').indexOf(String(i))]) : rankName(i)), b.setAttribute('aria-label', rankName(i))));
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
    const parts = [this.dock, this.world].flatMap((x) => [x, ...x.querySelectorAll('[hidden]')]).filter((x) => x.hidden && x !== this.slash), off = [...this.root.querySelectorAll('button:disabled')];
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
    set(this.root, 'ingame', name === 'game' || name === 'over');
    set(this.root, 'athome', name === 'home' || name === 'room');
    hide(this.teaseBox, true);
    this.measured = false;
    if (name === 'game') this.#layout();
  }
  // During a joke the buttons go away, and the whole picture is for the people.
  cinema(on) {
    if (this.film === on) return;
    this.film = on;
    set(this.root, 'film', on);
    hide(this.teaseBox, true);
    this.measured = false;
    clearTimeout(this.skipTimer);
    hide(this.skipText, true);
    if (on) this.skipTimer = setTimeout(() => hide(this.skipText, !this.film), 1400);
  }
  // What the buttons cover, in CSS pixels, for the camera.
  covered() {
    if (this.measured) return this.free;
    this.measured = true;
    const w = innerWidth, h = innerHeight, i = this.insets, wide = w > h * 1.05, f = { top: i.top + 8, bottom: i.bottom + 8, left: i.left, right: i.right };
    const panel = this.now === 'home' ? this.home : this.now === 'room' ? this.room : null;
    if (panel) {
      const b = panel.getBoundingClientRect();
      if (wide) b.left < w - b.right ? (f.left = b.right) : (f.right = w - b.left);
      else f.bottom = h - b.top;
    } else if (this.now === 'game' && !this.film) {
      // Only my cards count, not the buttons above them: those come and go, and the picture
      // must not jump. They cover nothing but my own back.
      const hand = this.handBox.offsetHeight + i.bottom + 8;
      f.top = i.top + (h < 460 ? 34 : 66);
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
    const over = Math.round(ch * (low ? 0.44 : 0.5)), tall = ch + (rows.length - 1) * over + up;
    box.style.height = tall + 'px';
    this.root.style.setProperty('--cw', cw + 'px');
    let z = 1;
    rows.forEach((row, y) => {
      const count = row.reduce((a, x) => a + x.length, 0), wide = cw + (count - 1) * step + (row.length - 1) * gap;
      let x = (w - wide) / 2;
      for (const g of row) {
        for (const c of g) {
          const b = this.cards.get(c);
          if (!b) continue;
          b.style.setProperty('--x', x.toFixed(1) + 'px');
          b.style.setProperty('--y', up + y * over + 'px');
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
    // For a new round the game offers the number of the first card that was chosen.
    if (open && k && !this.chose) this.rank = rankOf(this.picked[0]);
    const rank = open ? (k ? this.rank : null) : m.rank;
    hide(this.ranks, !open);
    this.rankButtons.forEach((b, i) => set(b, 'on', open && k && i === this.rank));
    const ready = m.canPlay && k > 0 && rank !== null && rank !== undefined;
    this.playButton.disabled = !ready;
    set(this.playButton, 'lit', ready);
    put(this.playButton, ready ? t('playAs', { claim: claim(k, rank) }) : t('choose'));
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
  //      canPlay, canPass, canCheck, canBelieve, accused, prompt, think: 0…1 }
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
      put(p.note, x.note ?? '');
      set(p.node, 'turn', x.turn);
      set(p.node, 'away', x.away);
      set(p.node, 'few', x.count <= 3);
      const ring = x.turn && m.think !== null ? m.think.toFixed(2) : '1';
      if (p.ring !== ring) p.node.style.setProperty('--left', (p.ring = ring));
      set(p.node, 'hurry', x.turn && m.think !== null && m.think < 0.27);
    });
    hide(this.mine.node, m.watching);
    hide(this.claim, m.rank === null && !m.pile);
    if (m.rank !== null) (put(this.claimRank, [0, 10, 11, 12].includes(m.rank) ? 'AJQK'[[0, 10, 11, 12].indexOf(m.rank)] : rankName(m.rank)), put(this.claimName, lang === 'ar' ? rankName(m.rank) : raw('many')[m.rank]));
    put(this.claimPile, cardCount(m.pile));
    put(this.prompt, m.prompt);
    set(this.prompt, 'mine', m.canPlay);
    hide(this.passButton, !m.canPlay || m.rank === null);
    hide(this.playButton, !m.canPlay);
    hide(this.believeButton, !m.canBelieve);
    if (this.liarButton.disabled !== !m.canCheck) this.liarButton.disabled = !m.canCheck;
    put(this.liarName, m.canCheck ? t('checkInfo', { name: m.accused }) : '');
    set(this.dock, 'my-turn', m.canPlay);
    this.#choice();
  }
  photos(list) {
    this.faces = list;
    [this.mine, ...this.plates].forEach((p, i) => list[i] && p.photo.getContext('2d').drawImage(list[i], 0, 0, 144, 144));
  }

  // Puts plates and bubbles next to the people. Runs on every frame.
  follow(stage) {
    if (this.now !== 'game' && this.now !== 'over') return void (hide(this.slash, true), this.bubbles.forEach((b) => hide(b.node, true)));
    const w = innerWidth, top = this.insets.top;
    hide(this.slash, !stage.view.split);
    if (!this.film)
      this.plates.forEach((p, i) => {
        const person = stage.people[i + 1];
        if (!person || p.node.hidden) return;
        const s = stage.spot(V.set(stage.spots[i + 1].x * 1.04, 1.98, stage.spots[i + 1].z * 1.04)), half = (p.wide ||= p.node.offsetWidth) / 2;
        const x = Math.round(Math.min(w - half - 6, Math.max(half + 6, s.x)) * 2) / 2, roof = innerHeight > 460 && Math.abs(x - w / 2) < half + 60 ? 62 : 6, y = Math.round(Math.max(top + (p.tall ||= p.node.offsetHeight) + roof, s.y) * 2) / 2;
        if (p.x !== x || p.y !== y) p.node.style.transform = `translate(${(p.x = x)}px, ${(p.y = y)}px) translate(-50%, -100%)`;
      });
    const now = performance.now();
    for (const b of this.bubbles) {
      if (!b) continue; // nobody has spoken on this chair yet
      if (b.until < now) {
        hide(b.node, true);
        continue;
      }
      if (b.node.hidden) continue;
      const person = stage.people[b.p];
      if (!person || !person.root.visible) {
        b.node.style.visibility = 'hidden';
        continue;
      }
      const s = stage.spot(person.top(V)), half = b.node.offsetWidth / 2, tall = b.node.offsetHeight;
      const x = Math.min(w - half - 8, Math.max(half + 8, s.x)), y = Math.min(innerHeight - this.free.bottom - 6, Math.max((s.roof || top) + tall + 10, s.y - 4));
      b.node.style.visibility = '';
      b.node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      b.node.style.setProperty('--tail', Math.max(-half + 22, Math.min(half - 22, s.x - x)).toFixed(0) + 'px');
    }
  }
  sized() {
    for (const p of this.plates) p.wide = p.tall = 0;
    this.measured = false;
    this.#layout();
  }

  // kind: 'claim', 'quiet' or 'shout'. time in seconds.
  say(p, text, { kind = 'claim', time = 1.7 } = {}) {
    let b = this.bubbles[p];
    if (!b) {
      b = this.bubbles[p] = { p, inner: el('span') };
      b.node = el('div', { className: 'bubble' }, b.inner);
      this.world.append(b.node);
    }
    b.node.className = 'bubble ' + kind;
    put(b.inner, text);
    b.until = performance.now() + time * 1000;
    b.inner.style.animation = 'none';
    b.node.hidden = false;
    b.inner.offsetWidth;
    b.inner.style.animation = '';
  }
  silence() {
    for (const b of this.bubbles) b && hide(b.node, true);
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
  // m: { who: [{ name, look, me, host, bot, away, wins }], host, hostName, canStart, joined, name }
  showRoom(m) {
    const sign = JSON.stringify([m, lang]);
    if (sign === this.roomSign) return;
    this.roomSign = sign;
    if (document.activeElement !== this.roomNameBox && this.roomNameBox.value !== m.name) this.roomNameBox.value = m.name;
    put(this.roomLookName, m.look);
    const rows = m.who.map((x, i) =>
      el('div', { className: 'seat' + (x.away ? ' away' : '') }, this.#face(x.look), el('b', {}, x.name), el('small', {}, [x.me ? t('you') : '', x.host ? t('host') : '', x.bot ? t('bot') : '', x.wins ? '🏆 ' + x.wins : ''].filter(Boolean).join(' · ')), m.host && x.bot ? el('button', { className: 'round small', 'aria-label': '×', on: () => this.on.nobot(i) }, '×') : null),
    );
    for (let i = rows.length; i < 4; i++) rows.push(el('div', { className: 'seat empty' }, el('span', { className: 'chair' }, '🪑'), m.host ? el('button', { className: 'link', on: () => this.on.bot() }, t('addBot')) : el('b', {}, t('empty'))));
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
    this.overList.replaceChildren(...m.list.map((x) => el('div', { className: 'seat' + (x.won ? ' won' : '') }, this.#face(x.look), el('b', {}, x.name), el('small', {}, x.won ? '🏆 ' + (x.wins ?? 1) : cardCount(x.left)))));
    hide(this.againButton, !m.host);
    put(this.homeButton, m.host ? t(m.solo ? 'menu' : 'toLobby') : t('waitAgain', { name: m.hostName }));
    this.homeButton.disabled = !m.host;
  }
  open(kind) {
    this.sheetKind = kind;
    const x = el('button', { className: 'button go', on: () => this.close() }, t('close'));
    if (kind === 'how')
      this.sheetBox.replaceChildren(el('h2', {}, t('how')), ...raw('howSteps').map(([sign, head, text]) => el('div', { className: 'step' }, el('span', { className: 'sign' }, sign), el('div', {}, el('b', {}, head), el('p', {}, text)))), x, el('p', { className: 'credits' }, t('credits')));
    else if (kind === 'menu') {
      const s = this.on.settings(), line = (key, value, run, icons) => el('button', { className: 'line', on: () => (run(), this.open('menu')) }, el('b', {}, key), el('span', {}, value));
      this.sheetBox.replaceChildren(
        el('h2', {}, t('menu')),
        line(t('soundLabel'), s.sound ? t('yes') : t('no'), () => this.on.sound()),
        line(t('musicLabel'), s.music ? t('yes') : t('no'), () => this.on.music()),
        line(t('pictures'), raw('levels')[s.quality], () => this.on.quality()),
        line(t('language'), lang === 'ar' ? 'العربية' : 'English', () => this.on.lang()),
        el('button', { className: 'line', on: () => this.open('how') }, el('b', {}, t('how')), el('span', {}, '›')),
        ...(s.canLeave ? [el('button', { className: 'button pass', on: () => this.open('leave') }, t(s.leaveKey))] : []),
        x,
      );
    } else if (kind === 'leave')
      this.sheetBox.replaceChildren(el('h2', {}, t('leave')), el('div', { className: 'two' }, el('button', { className: 'button liar-flat', on: () => (this.close(), this.on.leave()) }, t('leaveYes')), el('button', { className: 'button go', on: () => this.close() }, t('leaveNo'))));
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
