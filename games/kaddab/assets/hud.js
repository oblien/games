// Everything that is not 3D: the buttons, the names over the heads, what people say, and the
// pages. It knows no rules. main.js tells it what to show, and it tells main.js what was
// pressed (`on`). My cards are real cards in my hand: stage.js draws them.
import { CROWD, PLACES_ } from './crowd.js';
import { PLACES } from './rules.js';
import { LANGS, claim, lang, raw, spoken, t } from './words.js';

function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k === 'on' ? node.addEventListener('click', v) : k in node && k !== 'list' ? (node[k] = v) : node.setAttribute(k, v);
  node.append(...kids.filter((x) => x !== null && x !== undefined && x !== false));
  return node;
}
// Writes only what has changed, so that the browser has nothing to do most of the time.
const put = (node, text) => node.textContent !== text && (node.textContent = text),
  set = (node, name, on) => node.classList.contains(name) !== !!on && node.classList.toggle(name, !!on),
  hide = (node, yes) => node.hidden !== !!yes && (node.hidden = !!yes),
  again = (node, name) => (node.classList.remove(name), node.offsetWidth, node.classList.add(name));
const ICON = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/>',
  cards: '<rect x="3.5" y="5.5" width="11" height="15" rx="2.2" fill="#a8631a" stroke="none" transform="rotate(-12 9 13)"/><rect x="9" y="3.5" width="12" height="16.5" rx="2.2" fill="currentColor" stroke="none" transform="rotate(7 15 12)"/>',
};
const svg = (inner, box = 24, more = '') => {
  const s = el('span', { className: 'icon' });
  s.innerHTML = `<svg viewBox="0 0 ${box} ${box}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${more}>${inner}</svg>`;
  return s;
};
const icon = (name) => svg(ICON[name]);
// The six places of a revolver. The ones that were empty light up.
const drum = () => {
  const holes = Array.from({ length: PLACES }, (_, i) => { const a = (i / PLACES) * 2 * Math.PI - Math.PI / 2; return `<circle class="hole" cx="${(20 + 11.3 * Math.cos(a)).toFixed(1)}" cy="${(20 + 11.3 * Math.sin(a)).toFixed(1)}" r="4.4"/>`; }).join('');
  const s = svg(`<circle cx="20" cy="20" r="18.6" class="steel"/>${holes}<circle cx="20" cy="20" r="2.6" class="pin"/>`, 40);
  s.className = 'drum';
  return s;
};
// Small pictures of a card: k times the same one.
const minis = (k, kind) => el('span', { className: 'minis', dir: 'ltr' }, ...Array.from({ length: k }, () => el('i', { className: 'mini', style: `--k:${kind}` })));
const face = (look) => el('span', { className: 'face', style: `--l:${look}` });
const SIGNS = [['laugh', '😂'], ['slam', '👊'], ['point', '👉'], ['nod', '🙂']];

export class Hud {
  // rooms: only for friends. Then nothing here is about playing alone or typing a name.
  constructor(root, on, rooms = false) {
    Object.assign(this, { root, on, rooms });
    this.model = {};
    this.plates = [];
    this.insets = { top: 0, bottom: 0, left: 0, right: 0 };
    this.#build();
    this.texts();
  }

  /* ---- Building the page ---- */

  #build() {
    const { on } = this, r = this.root;
    this.menuButton = el('button', { className: 'round', on: () => this.open('menu') }, icon('menu'));
    this.soundButton = el('button', { className: 'round', on: () => on.sound() }, icon('sound'));
    this.top = el('div', { className: 'top' }, this.menuButton, this.soundButton);
    // In the room: names, the verdict. The card everybody has to play stands on the table in the first round (stage.js, ask()). After that its name is written there, for whoever forgets.
    this.askedText = el('span');
    this.askedKind = el('b', { dir: 'auto' });
    this.askedNode = el('div', { className: 'reminder', role: 'status', hidden: true }, this.askedText, this.askedKind);
    this.world = el('div', { className: 'world' });
    // What the newest cards on the table are supposed to be, right where they lie
    this.claimText = el('b', { dir: 'auto' });
    this.claimCards = el('span');
    this.claim = el('div', { className: 'claimed', role: 'status', hidden: true }, this.claimText, this.claimCards);
    this.shoutBig = el('b');
    this.shoutSmall = el('span');
    this.shout = el('div', { className: 'shout', role: 'status', hidden: true }, this.shoutBig, this.shoutSmall);
    // My side of the table
    this.mine = this.#plate(true);
    this.prompt = el('div', { className: 'prompt', role: 'status' });
    this.playText = el('b');
    this.playInfo = el('small');
    this.playButton = el('button', { className: 'button play', on: () => on.play() }, el('span', {}, this.playText, this.playInfo));
    this.liarText = el('b');
    this.liarInfo = el('small');
    this.liarButton = el('button', { className: 'liar', on: () => on.call() }, el('span', {}, this.liarText, this.liarInfo));
    this.gunText = el('b');
    this.gunInfo = el('small');
    this.gunButton = el('button', { className: 'trigger', hidden: true, on: () => on.pull() }, el('i', { className: 'ring' }), el('span', {}, this.gunText, this.gunInfo));
    this.signs = el('div', { className: 'signs', role: 'group' }, ...SIGNS.map(([what, sign]) => el('button', { 'data-sign': what, on: () => (set(this.signs, 'open', false), on.sign(what)) }, sign)), el('button', { className: 'more', 'aria-expanded': 'false', on: () => set(this.signs, 'open', !this.signs.classList.contains('open')) }, '😜'));
    this.acts = el('div', { className: 'acts' }, this.playButton, this.liarButton);
    this.dock = el('div', { className: 'dock' }, this.mine.node, this.prompt, this.acts, this.gunButton);
    this.flashBox = el('div', { className: 'flash' });
    this.nightBig = el('b');
    this.nightSmall = el('span');
    this.night = el('div', { className: 'night', hidden: true }, this.nightBig, this.nightSmall);
    this.toastBox = el('div', { className: 'toasts', role: 'status' });
    // Who is still on the way: a line that fills up.
    this.lateText = el('span');
    this.late = el('div', { className: 'late', role: 'status', hidden: true }, this.lateText, el('i'));
    this.trouble = el('div', { className: 'trouble', role: 'status' });
    // Home
    this.logo = el('h1');
    this.tag = el('p', { className: 'tag' });
    this.nameLabel = el('span');
    this.nameBox = this.#nameBox();
    this.playersLabel = el('span');
    this.playerButtons = [2, 3, 4].map((n) => el('button', { on: () => on.players(n) }, String(n)));
    this.aloneText = el('b');
    this.aloneInfo = el('small');
    this.friendsText = el('b');
    this.friendsInfo = el('small');
    this.friendsButton = el('button', { className: this.rooms ? 'button go lit' : 'button quiet', on: () => on.friends() }, el('span', {}, this.friendsText, this.friendsInfo));
    this.howButton = el('button', { className: 'button quiet', on: () => this.open('how') });
    [this.whereHome, this.faceHome] = [this.#where(), this.#faces()];
    const fields = el('div', { className: 'fields' }, el('label', { className: 'field' }, this.nameLabel, this.nameBox), el('div', { className: 'field' }, this.playersLabel, el('div', { className: 'pick', dir: 'ltr' }, ...this.playerButtons)));
    this.home = el('div', { className: 'panel home' }, this.#langs(), el('div', { className: 'title' }, this.logo, this.tag), el('div', { className: 'choose' }, this.whereHome.node, this.faceHome.node, this.rooms ? null : fields), el('div', { className: 'begin' }, this.rooms ? this.friendsButton : el('button', { className: 'button go lit', on: () => on.alone() }, el('span', {}, this.aloneText, this.aloneInfo)), el('div', { className: 'two' }, this.rooms ? null : this.friendsButton, this.howButton)));
    // Room
    this.roomTitle = el('h2');
    this.seats = el('div', { className: 'seats' });
    this.roomNews = el('p', { className: 'news', role: 'status' });
    this.startButton = el('button', { className: 'button go', on: () => on.start() });
    this.inviteButton = el('button', { className: 'button quiet', on: () => on.friends() });
    this.roomHow = el('button', { className: 'link', on: () => this.open('how') });
    [this.whereRoom, this.faceRoom] = [this.#where(), this.#faces()];
    this.room = el('div', { className: 'panel room' }, el('div', { className: 'title' }, this.roomTitle, this.seats), el('div', { className: 'choose' }, this.whereRoom.node, this.faceRoom.node), el('div', { className: 'begin' }, this.roomNews, el('div', { className: 'two' }, this.startButton, this.inviteButton), el('div', { className: 'links' }, this.roomHow, this.#langs())));
    // The end
    this.overTitle = el('h1');
    this.overInfo = el('p');
    this.overList = el('div', { className: 'result' });
    this.againButton = el('button', { className: 'button go lit', on: () => on.again() });
    this.homeButton = el('button', { className: 'button quiet', on: () => on.lobby() });
    this.over = el('div', { className: 'panel over' }, this.overTitle, this.overInfo, this.overList, el('div', { className: 'two' }, this.againButton, this.homeButton));
    // Menu and rules
    this.sheetBox = el('div', { className: 'sheet' });
    this.sheet = el('div', { className: 'cover', on: (e) => e.target === this.sheet && this.close() }, this.sheetBox);
    r.append(this.askedNode, this.claim, this.world, this.shout, this.dock, this.signs, this.flashBox, this.night, this.home, this.room, this.over, this.top, this.trouble, this.toastBox, this.late, this.sheet);
    for (const x of [this.home, this.room, this.over, this.sheet, this.trouble, this.top, this.dock, this.signs]) x.hidden = true;
    addEventListener('keydown', (e) => this.#key(e));
    // After a click the keys belong to the game again, not to the button that was clicked.
    r.addEventListener('click', (e) => e.detail && document.activeElement?.tagName === 'BUTTON' && document.activeElement.blur());
  }
  // 1 to 5: a card. Enter: play. Space or L: liar, or the trigger. Only when no button and no text has the keyboard.
  #key(e) {
    if (e.key === 'Escape') return this.sheet.hidden ? undefined : this.close();
    if (this.now !== 'game' || !this.sheet.hidden || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.activeElement !== document.body) return;
    if (/^Digit[1-5]$/.test(e.code)) return this.on.pick(+e.code[5] - 1);
    const press = e.code === 'Space' || e.code === 'KeyL' ? (this.gunButton.hidden ? this.liarButton : this.gunButton) : e.key === 'Enter' ? this.playButton : null;
    if (!press) return;
    e.preventDefault();
    if (!press.disabled && !press.hidden) press.click();
  }
  #nameBox() {
    const b = el('input', { type: 'text', maxLength: 14, autocomplete: 'off', enterKeyHint: 'done', spellcheck: false });
    b.addEventListener('input', () => this.on.name(b.value));
    b.addEventListener('keydown', (e) => e.key === 'Enter' && b.blur());
    return b;
  }
  #langs() {
    return el('div', { className: 'langs', role: 'group', dir: 'ltr' }, ...LANGS.map(([key, name]) => el('button', { lang: key, 'data-lang': key, on: () => key !== lang && this.on.lang(key) }, name)));
  }
  // Two pictures: where do we sit?
  #where() {
    const label = el('span'), buttons = PLACES_.map((p, i) => el('button', { className: 'spot', style: `--p:${i}`, on: () => this.on.place(p) }, el('b')));
    return { label, buttons, node: el('div', { className: 'field' }, label, el('div', { className: 'where' }, ...buttons)) };
  }
  // Six faces: who are you?
  #faces() {
    const label = el('span'), who = el('b'), buttons = CROWD.map((_, i) => el('button', { on: () => this.on.look(i) }, face(i)));
    return { label, who, buttons, node: el('div', { className: 'field' }, el('span', { className: 'head' }, label, who), el('div', { className: 'faces', dir: 'ltr' }, ...buttons)) };
  }
  // What somebody says belongs to the name, so it can never cover one.
  #plate(mine) {
    const pic = face(0), name = el('b', { dir: 'auto' }), count = el('span'), gun = drum(), said = el('span', { className: 'said', hidden: true, dir: 'auto' }),
      cards = el('span', { className: 'count' }, icon('cards'), count);
    const node = el('div', { className: 'plate' + (mine ? ' mine' : '') }, pic, el('span', { className: 'who' }, name, el('span', { className: 'has' }, cards, gun)), said);
    return { node, pic, name, count, cards, gun, said, until: 0, pulls: 0 };
  }

  // All texts that do not change during a game. Called again when the language changes.
  texts() {
    const r = document.documentElement;
    ((r.lang = lang), (this.root.dir = lang === 'ar' ? 'rtl' : 'ltr'));
    document.title = t('title');
    if (this.askedOf != null) this.asked(this.askedOf);
    for (const [node, key] of [[this.logo, 'title'], [this.tag, 'tag'], [this.nameLabel, 'name'], [this.playersLabel, 'players'], [this.aloneText, 'alone'], [this.aloneInfo, 'aloneInfo'], [this.friendsText, 'friends'], [this.friendsInfo, 'friendsInfo'], [this.howButton, 'how'], [this.roomHow, 'how'], [this.roomTitle, 'room'], [this.startButton, 'start'], [this.inviteButton, 'invite'], [this.againButton, 'again'], [this.liarText, 'check'], [this.gunText, 'trigger']]) put(node, t(key));
    for (const x of [this.whereHome, this.whereRoom]) (put(x.label, t('where')), x.buttons.forEach((b, i) => put(b.firstChild, raw('places')[PLACES_[i]])));
    for (const x of [this.faceHome, this.faceRoom]) (put(x.label, t('face')), x.buttons.forEach((b, i) => b.setAttribute('aria-label', raw('names')[i])));
    for (const b of r.querySelectorAll('.langs button')) (set(b, 'on', b.dataset.lang === lang), b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    for (const b of this.signs.children) ((b.title = raw('signs')[b.dataset.sign ?? 'more']), b.setAttribute('aria-label', b.title));
    this.menuButton.setAttribute('aria-label', t('menu'));
    this.nameBox.placeholder = t('name');
    this.roomSign = '';
    this.sheetKind && this.open(this.sheetKind);
  }

  /* ---- Which page is open ---- */

  // name: 'home', 'room', 'game', 'over' or '' (only the stage).
  page(name) {
    if (this.now === name) return;
    this.now = name;
    const game = name === 'game';
    hide(this.home, name !== 'home');
    hide(this.room, name !== 'room');
    hide(this.over, name !== 'over');
    hide(this.dock, !game);
    hide(this.signs, !game);
    hide(this.world, !game);
    hide(this.top, name === '');
    if (!game) (this.claimed(null), this.asked(null), hide(this.shout, true), this.black(false));
    this.root.dataset.page = name;
  }
  // The middle of what the panel leaves free, in px away from the middle of the screen.
  free() {
    const panel = { home: this.home, room: this.room, over: this.over }[this.now];
    if (!panel) return [0, 0];
    const b = panel.getBoundingClientRect(), w = innerWidth, h = innerHeight;
    if (this.now === 'over' || b.width > w * 0.8) return [0, -Math.round((h - b.top) / 2)];
    return [Math.round((b.left < w - b.right ? b.right : b.left - w) / 2), 0];
  }

  /* ---- The game ---- */

  // m: { people: [{ name, look, count, pulls, turn, away, dead }] (0 is me), kind, watching, picked, lie,
  //      canPlay, canCall, must, accused, prompt, think: 0…1 or null, gun: null, or { left: 0…1, chance } when it is my finger }
  show(m) {
    this.model = m;
    const { people } = m;
    while (this.plates.length < people.length - 1) {
      const p = this.#plate(false);
      this.plates.push(p);
      this.world.append(p.node);
    }
    this.plates.forEach((p, i) => hide(p.node, i + 1 >= people.length));
    [this.mine, ...this.plates].forEach((p, i) => {
      const x = people[i];
      if (!x) return;
      put(p.name, i || m.watching ? x.name : t('you'));
      if (p.look !== x.look) p.pic.style.setProperty('--l', (p.look = x.look));
      put(p.count, String(x.count));
      hide(p.cards, x.dead);
      set(p.node, 'turn', x.turn);
      set(p.node, 'away', x.away);
      set(p.node, 'dead', x.dead);
      if (p.pulls !== x.pulls) ((p.pulls = x.pulls), [...p.gun.querySelectorAll('.hole')].forEach((h, k) => h.classList.toggle('used', k < x.pulls)), x.pulls && again(p.gun, 'hit'));
      set(p.gun, 'hot', x.pulls >= 3);
      const ring = x.turn && m.think !== null ? m.think.toFixed(2) : '1';
      if (p.ring !== ring) p.node.style.setProperty('--left', (p.ring = ring));
      set(p.node, 'hurry', x.turn && m.think !== null && m.think < 0.27);
    });
    put(this.prompt, m.prompt);
    set(this.prompt, 'now', m.canPlay || m.canCall);
    const armed = !!m.gun;
    hide(this.acts, armed || !(m.canPlay || m.canCall));
    hide(this.playButton, !m.canPlay);
    const ready = m.canPlay && m.picked > 0;
    this.playButton.disabled = !ready;
    // Only I see whether I am about to lie.
    (set(this.playButton, 'lit', ready), set(this.playButton, 'lie', ready && m.lie));
    put(this.playText, ready ? t('play') + ': ' + claim(m.picked, m.kind) : t('choose'));
    put(this.playInfo, ready ? t(m.lie ? 'aLie' : 'truth') : '');
    hide(this.liarButton, !m.canCall);
    set(this.liarButton, 'must', m.must);
    put(this.liarInfo, m.canCall ? t('checkInfo', { name: m.accused }) : '');
    if (armed !== !this.gunButton.hidden) this.trigger(armed);
    if (armed) (this.gunButton.style.setProperty('--time', m.gun.left.toFixed(3)), put(this.gunInfo, m.gun.chance > 1 ? t('chance', { n: m.gun.chance }) : t('sure')), set(this.gunButton, 'sure', m.gun.chance === 1));
    set(this.root, 'gun', m.gunUp);
    set(this.root, 'out', m.watching || !!people[0]?.dead);
  }
  trigger(yes) {
    hide(this.gunButton, !yes);
  }
  // Puts the names over the people, on every frame. An upright phone has them in a row instead.
  follow(stage) {
    if (this.now !== 'game') return;
    const w = innerWidth, h = innerHeight, strip = w < h * 0.95;
    if (this.strip !== strip) (set(this.root, 'strip', (this.strip = strip)), this.plates.forEach((p) => ((p.node.style.translate = ''), (p.x = null))));
    if (!strip)
      this.plates.forEach((p, i) => {
        if (p.node.hidden || !stage.people[i + 1]) return;
        const at = stage.above(i + 1, 0.3), half = (p.wide ||= p.node.offsetWidth) / 2, tall = (p.tall ||= p.node.offsetHeight), show = !!at;
        set(p.node, 'off', !show);
        if (!show) return;
        const low = h < 480, rtl = this.root.dir === 'rtl', signs = low && at[1] < this.insets.top + tall + 62 ? 120 : low || Math.abs(at[1] - h / 2) < 150 ? 66 : 14;   // on a sideways phone a name moves next to the round buttons, not down over the face
        const x = Math.round(Math.min(w - half - (rtl ? 8 : signs), Math.max(half + (rtl ? signs : 8), at[0])) * 2) / 2, corner = rtl ? x - half < 118 : x + half > w - 118, y = Math.round(Math.max(this.insets.top + tall + (corner ? 62 : 10), Math.min(h * 0.62, at[1])) * 2) / 2;
        if (p.x !== x || p.y !== y) p.node.style.translate = `calc(${(p.x = x)}px - 50%) calc(${(p.y = y)}px - 100%)`;
        if (p.said.hidden) return;
        // What they say stays on the screen, and beside the round buttons.
        const wide = (p.saidWide ||= p.said.offsetWidth) / 2, high = y - tall - 44 < this.insets.top + 62, from = high && rtl ? 118 : 8, to = w - (high && !rtl ? 118 : 8);
        const dx = Math.round(x - wide < from ? from - x + wide : Math.min(0, to - x - wide));
        if (p.dx !== dx) p.said.style.setProperty('--dx', (p.dx = dx) + 'px');
      });
    this.#beside(stage, w, h);
    this.#remind(stage, w);
    const now = performance.now();
    for (const p of [this.mine, ...this.plates]) if (p.until < now && !p.said.hidden) hide(p.said, true);
    if (this.shoutOff < now) hide(this.shout, true);
  }
  // The claim stands beside the cards it is about: on their right, or on their left when there is no room.
  #beside(stage, w) {
    const c = this.claim;
    if (c.hidden) return;
    const at = stage.claimAt();
    if (!at) return;
    const wide = (c.wide ||= c.offsetWidth), right = at[1] + 8 + wide < w - 6, x = Math.round(Math.max(6, right ? at[1] + 8 : Math.min(at[0] - 8, w - 6) - wide) * 2) / 2, y = Math.round(at[2] * 2) / 2;
    if (c.at !== x + ' ' + y) ((c.at = x + ' ' + y), (c.style.translate = `${x}px calc(${y}px - 62%)`));
  }
  // “This round: KINGS”, in the middle of the table.
  #remind(stage, w) {
    const c = this.askedNode;
    if (c.hidden) return;
    const at = stage.askedAt();
    set(c, 'off', !at);
    if (!at) return;
    const half = (c.wide ||= c.offsetWidth) / 2, x = Math.round(Math.max(half + 6, Math.min(w - half - 6, at[0])) * 2) / 2, y = Math.round(at[1] * 2) / 2;
    if (c.at !== x + ' ' + y) ((c.at = x + ' ' + y), (c.style.translate = `calc(${x}px - 50%) calc(${y}px - 104%)`));
  }
  sized() {
    this.claim.wide = this.askedNode.wide = 0;
    for (const p of this.plates) p.wide = p.tall = p.saidWide = 0;
  }

  /* ---- What people say, and the big words (acts.js calls these) ---- */

  words = (key) => t(key);
  // kind: '', 'red', 'gold' or 'claim'. time in seconds.
  say(p, text, kind = '', time = 1.9) {
    const b = p ? this.plates[p - 1] : this.mine;
    if (!b) return;
    b.said.className = 'said ' + kind;
    put(b.said, text);
    b.saidWide = 0;
    b.until = performance.now() + time * 1000;
    b.said.style.animation = 'none';
    b.said.hidden = false;
    b.said.offsetWidth;
    b.said.style.animation = '';
  }
  // Somebody puts cards down and says what they are.
  said(p, k) {
    for (const x of [this.mine, ...this.plates]) if (x.said.classList.contains('claim')) hide(x.said, true);
    const kind = this.model.kind ?? 0;
    this.say(p, claim(k, kind) + '!', 'claim', 1.7);
    (p ? this.plates[p - 1] : this.mine).said.prepend(minis(k, kind));
    this.claimed(p, k, kind);
  }
  // “Pasha: 2 × King” lies beside the cards until somebody calls it or plays on top of it.
  claimed(p, k, kind) {
    if (p === null) return hide(this.claim, true);
    put(this.claimText, p || this.model.watching ? t('says', { name: this.#name(p) }) : t('saysMe'));
    this.claimCards.replaceChildren(minis(k, kind), el('b', {}, claim(k, kind)));
    hide(this.claim, false);
    again(this.claim, 'new');
    ((this.claim.at = null), (this.claim.wide = 0));
  }
  // Which card everybody has to play, as a small text on the table. null: no text.
  asked(kind) {
    this.askedOf = kind;
    if (kind === null) return hide(this.askedNode, true);
    (put(this.askedText, t('round')), put(this.askedKind, raw('kinds')[kind]));
    ((this.askedNode.at = null), (this.askedNode.wide = 0));
    hide(this.askedNode, false);
    again(this.askedNode, 'new');
  }
  // Somebody shouts “Liar!”: who, and at whom.
  called(by, of) {
    const me = this.model.watching ? -1 : 0;
    this.claimed(null);
    this.#big('call', t('check'), by === me ? t('callMe', { name: this.#name(of) }) : of === me ? t('calledMe', { by: this.#name(by) }) : t('callInfo', { by: this.#name(by), name: this.#name(of) }), 720);
  }
  // It is my turn.
  turn(small) {
    this.#big('turn', t('turnBig'), small, 1100);
  }
  silence() {
    this.claimed(null);
    this.asked(null);
    for (const p of [this.mine, ...this.plates]) hide(p.said, true);
    this.verdict(null);
    this.black(false);
  }
  #big(kind, big, small, time) {
    this.shout.className = 'shout ' + kind;
    (put(this.shoutBig, big), put(this.shoutSmall, small));
    hide(this.shout, false);
    again(this.shout, 'in');
    this.shoutOff = performance.now() + time;
  }
  // A new round: everybody plays Kings.
  sign(kind) {
    this.#big('asks', raw('kinds')[kind], t('asks'), 1050);
  }
  // what: 'lie', 'true' or null.
  verdict(what, loser) {
    if (!what) return hide(this.shout, true);
    for (const x of [this.mine, ...this.plates]) if (x.said.classList.contains('claim')) hide(x.said, true);
    this.#big(what, t(what === 'lie' ? 'isLie' : 'isTrue'), loser || this.model.watching ? t(what + 'Info', { name: this.#name(loser) }) : t(what + 'Me'), 1400);
  }
  #name = (p) => this.model.people?.[p]?.name ?? '';
  black(on, seed) {
    if (on) (put(this.nightBig, t('out')), put(this.nightSmall, spoken.outInfo(seed)));
    hide(this.night, !on);
  }
  flash() {
    again(this.flashBox, 'on');
  }
  // k: 0 to 1, or null when everybody is here. waits: a game waits for them.
  coming(k, waits) {
    hide(this.late, k === null);
    if (k === null) return;
    set(this.late, 'waits', waits);
    put(this.lateText, t('loadPeople'));
    this.late.style.setProperty('--far', Math.max(0.04, k).toFixed(3));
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

  /* ---- Pages ---- */

  #choices(where, faces, m) {
    where.buttons.forEach((b, i) => (set(b, 'on', PLACES_[i] === m.place), b.setAttribute('aria-pressed', String(PLACES_[i] === m.place)), (b.disabled = m.fixed)));
    put(faces.who, raw('names')[m.look]);
    faces.buttons.forEach((b, i) => (set(b, 'on', i === m.look), set(b, 'taken', m.taken?.includes(i)), b.setAttribute('aria-pressed', String(i === m.look)), (b.disabled = !!m.taken?.includes(i))));
  }
  // m: { name, look, place, players, online }
  showHome(m) {
    if (document.activeElement !== this.nameBox && this.nameBox.value !== m.name) this.nameBox.value = m.name;
    this.playerButtons.forEach((b, i) => (set(b, 'on', i + 2 === m.players), b.setAttribute('aria-pressed', String(i + 2 === m.players))));
    this.#choices(this.whereHome, this.faceHome, { ...m, fixed: false });
    set(this.friendsButton, 'dim', !m.online);
  }
  // m: { who: [{ name, look, me, host, away, wins }], host, canStart, news, look, place, taken }
  showRoom(m) {
    const sign = JSON.stringify([m, lang]);
    if (sign === this.roomSign) return;
    this.roomSign = sign;
    const rows = m.who.map((x) => el('div', { className: 'seat' + (x.away ? ' away' : '') }, face(x.look), el('b', { dir: 'auto' }, x.name), el('small', {}, [x.me ? t('you') : '', x.host ? t('host') : '', x.wins ? '🏆 ' + x.wins : ''].filter(Boolean).join(' · '))));
    for (let i = rows.length; i < 4; i++) rows.push(el('div', { className: 'seat empty' }, el('span', { className: 'chair' }, '🪑'), el('b', {}, t('empty'))));
    this.seats.replaceChildren(...rows);
    this.#choices(this.whereRoom, this.faceRoom, { ...m, fixed: !m.host });
    hide(this.startButton, !m.host);
    this.startButton.disabled = !m.canStart;
    set(this.startButton, 'lit', m.canStart);
    put(this.roomNews, m.news);
    set(this.roomNews, 'good', m.canStart);
  }
  // m: { title, info, list: [{ name, look, pulls, wins, won }], host, solo, hostName }
  showOver(m) {
    put(this.overTitle, m.title);
    put(this.overInfo, m.info);
    this.overList.replaceChildren(...m.list.map((x) => el('div', { className: 'seat' + (x.won ? ' won' : ' lost') }, face(x.look), el('b', { dir: 'auto' }, x.name), el('small', {}, x.won ? '🏆 ' + (x.wins || 1) : `💥 ${x.pulls}/${PLACES}`))));
    hide(this.againButton, !m.host);
    put(this.homeButton, m.host ? t(m.solo ? 'menu' : 'toLobby') : t('waitAgain', { name: m.hostName }));
    this.homeButton.disabled = !m.host;
  }
  open(kind) {
    this.sheetKind = kind;
    const x = el('button', { className: 'button go', on: () => this.close() }, t(kind === 'how' ? 'close' : 'done'));
    if (kind === 'how')
      this.sheetBox.replaceChildren(el('h2', {}, t('how')), ...raw('howSteps').map(([sign, head, text]) => el('div', { className: 'step' }, el('span', {}, sign), el('div', {}, el('b', {}, head), el('p', {}, text)))), x);
    else if (kind === 'menu') {
      const s = this.on.settings(), line = (key, value, run) => el('button', { className: 'line', on: () => (run(), this.open('menu')) }, el('b', {}, key), el('span', {}, value));
      this.sheetBox.replaceChildren(
        el('h2', {}, t('menu')),
        line(t('soundLabel'), s.sound ? t('yes') : t('no'), () => this.on.sound()),
        line(t('musicLabel'), s.music ? t('yes') : t('no'), () => this.on.music()),
        line(t('pictures'), raw('levels')[s.quality], () => this.on.quality()),
        el('div', { className: 'line' }, el('b', {}, t('language')), this.#langs()),
        el('button', { className: 'line', on: () => this.open('how') }, el('b', {}, t('how')), el('span', {}, '›')),
        ...(s.canLeave ? [el('button', { className: 'button quiet', on: () => this.open('leave') }, t(s.leaveKey))] : []),
        x,
        el('p', { className: 'credits' }, 'Animals: JALdMIC (CC BY). Movements: mocap.cs.cmu.edu, funded by NSF EIA-0196217. People: MakeHuman. Materials: Poly Haven.'),
      );
    } else if (kind === 'leave')
      this.sheetBox.replaceChildren(el('h2', {}, t('leave')), el('div', { className: 'two' }, el('button', { className: 'button bad', on: () => (this.close(), this.on.leave()) }, t('leaveYes')), el('button', { className: 'button go', on: () => this.close() }, t('leaveNo'))));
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
