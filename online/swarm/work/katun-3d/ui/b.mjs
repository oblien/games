// UI. The Family Book: one small document in game.storage, and the page that shows it with the hats and the settings.
import { HATS } from '../data/villagers.js';
import { hatArt, svg } from './icons.js';
import { appear, bump, el, flag, html, leave, shake, text } from './dom.js';
import { addYear, BOOK_KEY, canWear, familyGeneration, HINT_TIMES, nextHat, readBook } from './logic.js';
import { ARIA, BOOK, fill, SETTINGS } from '../strings.js';

/**
 * The document. Without storage it lives until the page is closed, the game never waits for it.
 * @param {any} game @param {(book:any)=>void} onChange after loading and after every change
 */
export function createStore(game, onChange) {
  const { storage } = game ?? {};
  let book = readBook(null), revision = null, timer = 0, busy = false, again = false, tries = 0, touched = false, wore = false;
  /** Two pages of the same family: more of everything wins, what was changed here stays */
  function merge(raw) {
    const other = readBook(raw), more = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, Math.max(a[k] ?? 0, b[k] ?? 0)]));
    const out = { ...other, stars: Math.max(book.stars, other.stars), years: Math.max(book.years, other.years), wins: Math.max(book.wins, other.wins), gen: Math.max(book.gen, other.gen), seen: more(book.seen, other.seen), awards: more(book.awards, other.awards) };
    if (book.last) out.last = book.last;
    if (touched) out.set = book.set;
    if (wore) out.hat = book.hat;
    return readBook(out);
  }
  async function read() {
    try {
      const doc = await storage?.get?.(BOOK_KEY);
      if (doc) (revision = doc.revision ?? null), (book = merge(doc.value));
    } catch {} // a book that cannot be read is an empty book
    onChange(book);
  }
  async function write() {
    if (!storage?.set) return;
    if (busy) return void (again = true);
    busy = true;
    try {
      revision = (await storage.set(BOOK_KEY, JSON.parse(JSON.stringify(book)), revision))?.revision ?? revision;
      tries = 0;
    } catch {
      // Another page wrote in the meantime: read, join, write once more.
      if (tries++ < 3) {
        await read();
        again = true;
      }
    }
    busy = false;
    if (again) (again = false), save(900);
  }
  function save(ms = 1200) {
    clearTimeout(timer);
    timer = setTimeout(write, ms);
    onChange(book);
  }
  void read();
  return {
    get book() {
      return book;
    },
    set(key, value) {
      touched = true;
      book.set[key] = value;
      save();
    },
    wear(hat) {
      if (!canWear(book, hat)) return false;
      wore = true;
      book.hat = hat;
      save();
      return true;
    },
    /** A hint was understood once more */
    saw(id) {
      if ((book.seen[id] ?? 0) >= HINT_TIMES) return;
      book.seen[id] = (book.seen[id] ?? 0) + 1;
      save(4000);
    },
    forget() {
      book.seen = {};
      save();
    },
    /** @returns {{stars:number,hats:any[]}|null} */
    year(o) {
      const gain = addYear(book, o);
      if (gain) save(300);
      return gain;
    },
    flush: () => (clearTimeout(timer), write()),
  };
}

/**
 * A page above everything: the book or the settings.
 * @param {{layer:HTMLElement, store:ReturnType<typeof createStore>, sound:any, onSet:(key:string,value:any)=>void, onWear:(hat:number)=>void}} o
 */
export function createBook({ layer, store, sound, onSet, onWear }) {
  let page = null, before = null;
  function close() {
    if (!page) return;
    removeEventListener('keydown', keys, true);
    leave(page, 160);
    page = null;
    sound.ui('close');
    if (before?.isConnected) before.focus({ preventScroll: true });
  }
  function keys(e) {
    if (!page) return;
    e.stopPropagation();
    if (e.key === 'Escape') close();
    if (e.key !== 'Tab') return;
    const list = [...page.querySelectorAll('button:not(:disabled),input')], i = list.indexOf(document.activeElement);
    e.preventDefault();
    list[(i + (e.shiftKey ? -1 : 1) + list.length) % list.length]?.focus();
  }
  function open(name, title) {
    if (!page) before = document.activeElement;
    else page.remove();
    page = el('k-modal', layer);
    page.dataset.page = name;
    page.setAttribute('role', 'dialog');
    page.setAttribute('aria-modal', 'true');
    page.setAttribute('aria-label', title);
    page.addEventListener('click', (e) => e.target === page && close());
    const sheet = el('k-sheet k-paper', page), x = el('k-x', sheet, 'button');
    x.setAttribute('aria-label', BOOK.close);
    html(x, svg('cross'));
    x.addEventListener('click', close);
    text(el('k-sheet-h', sheet, 'h2'), title);
    addEventListener('keydown', keys, true);
    appear(sheet, 'translateY(26px) scale(.96)');
    sound.ui('open');
    x.focus({ preventScroll: true });
    return el('k-sheet-b', sheet);
  }
  function showBook() {
    const { book } = store, body = open('book', BOOK.title);
    if (!book.years) text(el('k-book-e', body, 'p'), BOOK.empty);
    else text(el('k-book-e', body, 'p'), fill(BOOK.generation, { n: familyGeneration(book.years) }));
    const facts = el('k-facts', body);
    for (const [icon, label, value] of [['star', BOOK.stars, book.stars], ['sun', BOOK.years, book.years], ['crown', BOOK.wins, book.wins], ['fire', BOOK.gen, book.gen || '–']]) {
      const f = el('k-fact', facts);
      html(el('', f, 'i'), svg(icon));
      text(el('', f, 'b'), String(value));
      text(el('', f, 'span'), label);
    }
    const next = nextHat(book.stars);
    if (next) {
      const from = HATS.filter((h) => h.at <= book.stars).at(-1)?.at ?? 0, way = el('k-way', body), bar = el('', el('k-way-b', way), 'i');
      text(el('k-way-t', way, 'span'), fill(BOOK.next, { n: next.at - book.stars, hat: next.name }));
      bar.style.transform = 'scaleX(' + Math.max(0.02, (book.stars - from) / (next.at - from)).toFixed(3) + ')';
    }
    text(el('k-sheet-s', body, 'h3'), BOOK.hats);
    const grid = el('k-hats', body), all = HATS.map((hat, i) => {
      const b = el('k-hat', grid, 'button'), can = canWear(book, i);
      html(el('k-hat-a', b), hatArt(i) + (can ? '' : '<span class="k-hat-l">' + svg('lock') + '</span>'));
      text(el('k-hat-n', b, 'b'), hat.name);
      const line = el('k-hat-w', b, 'span');
      b.setAttribute('aria-label', fill(ARIA.hat, { name: hat.name }) + (can ? '' : '. ' + fill(BOOK.locked, { n: hat.at })));
      flag(b, 'data-locked', !can);
      b.addEventListener('click', () => {
        if (!store.wear(i)) {
          sound.ui('nope');
          return void shake(b);
        }
        sound.ui('pick');
        bump(b, 1.06);
        onWear(i);
        mark();
      });
      return { b, line, i, hat, can };
    });
    function mark() {
      for (const { b, line, i, hat, can } of all) {
        const on = store.book.hat === i;
        flag(b, 'aria-pressed', String(on));
        flag(b, 'data-on', on);
        text(line, on ? BOOK.wearing : can ? '' : fill(BOOK.at, { n: hat.at }));
      }
    }
    mark();
    const awards = Object.entries(book.awards).sort((a, b) => b[1] - a[1]).slice(0, 12);
    if (awards.length) {
      text(el('k-sheet-s', body, 'h3'), BOOK.awards);
      const list = el('k-old', body);
      for (const [name, n] of awards) text(el('k-old-i', list, 'span'), n > 1 ? name + ' ×' + n : name);
    }
    const more = el('k-link', body, 'button');
    html(more, svg('gear') + '<span>' + SETTINGS.title + '</span>');
    more.addEventListener('click', showSettings);
  }
  function showSettings() {
    const body = open('settings', SETTINGS.title), { set } = store.book;
    const change = (key, value) => {
      store.set(key, value);
      onSet(key, value);
    };
    for (const [key, label, hint] of [['left', SETTINGS.left, SETTINGS.leftHint], ['walk', SETTINGS.walk, SETTINGS.walkHint], ['hints', SETTINGS.hints, SETTINGS.hintsHint], ['shake', SETTINGS.shake, '']]) {
      const row = el('k-set', body, 'button'), t = el('k-set-t', row, 'span');
      row.setAttribute('role', 'switch');
      row.setAttribute('aria-label', label);
      text(el('', t, 'b'), label);
      if (hint) text(el('', t, 'small'), hint);
      el('k-switch', row, 'i');
      const draw = () => flag(row, 'aria-checked', String(!!store.book.set[key]));
      draw();
      row.addEventListener('click', () => {
        change(key, !store.book.set[key]);
        sound.ui('tap');
        draw();
      });
    }
    for (const [key, label] of [['music', SETTINGS.music], ['sfx', SETTINGS.sfx]]) {
      const row = el('k-set k-set-r', body, 'label'), t = el('k-set-t', row, 'span'), value = el('k-set-v', t, 'em'), input = el('k-range', row, 'input');
      t.prepend(Object.assign(document.createElement('b'), { textContent: label }));
      Object.assign(input, { type: 'range', min: 0, max: 1, step: 0.05, value: set[key] });
      input.setAttribute('aria-label', label);
      const draw = () => {
        text(value, Math.round(store.book.set[key] * 100) + '%');
        input.style.setProperty('--v', String(store.book.set[key]));
      };
      draw();
      input.addEventListener('input', () => (change(key, +input.value), draw()));
      input.addEventListener('change', () => key === 'sfx' && sound.ui('pick'));
    }
    const again = el('k-link', body, 'button');
    html(again, svg('tap') + '<span>' + SETTINGS.again + '</span>');
    again.addEventListener('click', () => {
      store.forget();
      sound.ui('pick');
      flag(again, 'data-done', true);
      html(again, svg('check') + '<span>' + SETTINGS.again + '</span>');
    });
  }
  return {
    book: showBook, settings: showSettings, close,
    get open() {
      return !!page;
    },
  };
}
