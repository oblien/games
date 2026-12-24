// news.js: what is new, shown once over the main menu after an update. First a message across the whole screen, over a
// film of the new map; "Continue" brings three large panels, each with a film taken from the game (tools/gen_news.mjs ->
// assets/news/: <id>.mp4, a small <id>.webp where the film will not play, and <id>.jpg until it does).
//
// Exported API
//   createNews({ menu, armoury, sound(name), still }) -> news
//     news.offer()      shows it if this person has not seen this update's yet (armoury.js keeps the mark)
//   NEWS_KEY            the mark of this update: change it with the words below when there is something new to tell

export const NEWS_KEY = 'news-2026-12-ranked-b';

const BASE = new URL('../../assets/news/', import.meta.url);
const MESSAGE = {
  pic: 'hero', title: 'Ranked is here', lines: ['Ranked', 'is here'],
  text: 'Five against five on a new desert map, one life a round. Soldiers and weapons are rebuilt, and matches now pay for new gear.',
};
const PARTS = [
  {
    pic: 'ranked', title: 'Ranked matches',
    text: 'Plant the bomb or stop it on the new map, Qanat. First to 4 rounds, or 7 in a long match. Friendly fire is on.',
    note: 'Needs a mindblown account. Casual is open to guests.',
    go: 'Find a match', to: 'play',
  },
  {
    pic: 'kit', title: 'Rebuilt soldiers',
    text: 'Every soldier, weapon and hand is rebuilt in far more detail, and they run, turn and reload more smoothly.',
    note: 'Fit sights, drums, stocks, grips and lasers.',
    go: 'Try them offline', to: 'offline',
  },
  {
    pic: 'shop', title: 'The shop',
    text: 'Matches pay coins. Spend them on weapons, attachments and over 60 skins.',
    note: 'You start with 1 000 coins.',
    go: 'Open the shop', to: 'shop',
  },
];

function h(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function createNews(d) {
  const { menu, armoury } = d;

  // A moving picture: its first frame at once, the film over it as soon as it runs.
  // `after`: the download this one waits for, so that the film on the screen comes first.
  function film(id, loop, after) {
    const box = h('div', 'pic');
    const img = h('img');
    img.alt = '';
    img.draggable = false;
    img.src = new URL(id + '.jpg', BASE).href;
    box.append(img);
    if (d.still) return { box, play() {}, stop() {} };
    const v = h('video');
    v.muted = true;
    v.loop = loop;
    v.playsInline = true;
    v.preload = 'auto';
    v.disablePictureInPicture = true;
    v.tabIndex = -1;
    v.setAttribute('aria-hidden', 'true');
    v.addEventListener('playing', () => v.classList.add('on'));
    let gone = false;
    let wanted = false;
    let blob = '';
    const stopLoad = typeof AbortController === 'function' ? new AbortController() : null;
    const free = () => { if (blob) { URL.revokeObjectURL(blob); blob = ''; } };
    const instead = () => {
      if (gone) return;
      gone = true;
      v.remove();
      free();
      if (loop) img.src = new URL(id + '.webp', BASE).href;
    };
    v.addEventListener('error', instead);
    const run = () => { const p = v.play(); if (p && p.catch) p.catch((e) => { if (e && e.name !== 'AbortError') instead(); }); };
    // The whole film is fetched first and played from memory: Safari (every browser on an iPhone) plays a film from
    // an address only if the server answers requests for a part of the file, and the page's host sends it all each time.
    const ready = Promise.resolve(after)
      .then(() => { if (gone) throw new Error('closed'); return fetch(new URL(id + '.mp4', BASE).href, stopLoad ? { signal: stopLoad.signal } : undefined); })
      .then((r) => { if (!r.ok) throw new Error('film ' + r.status); return r.blob(); })
      .then((b) => {
        if (gone) return;
        blob = URL.createObjectURL(b.type === 'video/mp4' ? b : new Blob([b], { type: 'video/mp4' }));
        v.src = blob;
        if (wanted) run();
      })
      .catch(instead);
    box.append(v);
    return {
      box,
      ready,
      play() { wanted = true; if (!gone && blob) run(); },
      stop() {
        if (gone) return;
        gone = true;
        if (stopLoad) stopLoad.abort();
        v.pause();
        v.removeAttribute('src');
        v.load();
        free();
      },
    };
  }

  menu.registerScreen('news', {
    label: 'What is new', hidden: true, bare: 'm-news',
    render(body, api) {
      const films = [];
      const timers = [];
      const done = (to) => { armoury.mark(NEWS_KEY); if (to) { d.sound('click'); menu.show(to); } else { d.sound('back'); api.back(); } };
      const btn = (cls, text, fn) => { const b = h('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
      const box = h('div', 'n-box' + (d.still ? ' still' : ''));
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-label', 'What is new');

      // ---- the message
      const msg = h('section', 'n-msg');
      const hero = film(MESSAGE.pic, false);
      films.push(hero);
      const words = h('div', 'wd');
      const title = h('h1');
      title.setAttribute('aria-label', MESSAGE.title);
      let n = 0;
      for (const w of MESSAGE.lines) {
        const word = h('span', 'w');
        word.setAttribute('aria-hidden', 'true');
        for (const c of w) { const l = h('i', '', c === ' ' ? '\u00a0' : c); l.style.setProperty('--n', n++); word.append(l); }
        title.append(word);
      }
      const next = btn('m-play', 'Continue', () => toParts());
      next.dataset.first = '1';
      words.append(title, h('b', 'rule'), h('p', '', MESSAGE.text), next);
      msg.append(hero.box, words, h('div', 'sh a'), h('div', 'sh b'), h('div', 'ln'));

      // ---- the three panels
      const show = h('section', 'n-show');
      const parts = h('div', 'n-parts m-scroll');
      const clips = [];
      PARTS.forEach((p, i) => {
        const a = h('article', 'n-part ' + p.pic);
        a.style.setProperty('--n', i);
        const f = film(p.pic, true, hero.ready);
        films.push(f);
        clips.push(f);
        const wd = h('div', 'wd');
        wd.append(h('h2', '', p.title), h('p', '', p.text), h('p', 'nt', p.note));
        if (p.go) wd.append(btn('m-btn', p.go, () => done(p.to)));
        a.append(f.box, wd);
        parts.append(a);
      });
      const ok = btn('m-play', 'To the menu', () => done(''));
      const foot = h('div', 'n-foot');
      foot.append(ok);
      show.append(parts, foot);
      show.hidden = true;

      function toParts() {
        if (!show.hidden) return;
        d.sound('whoosh');
        next.disabled = true;
        msg.classList.add('out');
        show.hidden = false;
        delete next.dataset.first;
        ok.dataset.first = '1';
        for (const c of clips) c.play();
        ok.focus({ preventScroll: true });
        timers.push(setTimeout(() => { msg.remove(); hero.stop(); }, d.still ? 0 : 900));
      }

      box.append(msg, show);
      body.append(box);
      hero.play();
      if (!d.still) timers.push(setTimeout(() => d.sound('intro_hit'), 420));
      return {
        back: () => done(''),
        close() { for (const t of timers) clearTimeout(t); for (const f of films) f.stop(); },
      };
    },
  });
  return {
    offer() {
      armoury.ready.then(() => { if (!armoury.seen(NEWS_KEY) && menu.screen === 'main') menu.show('news'); });
    },
  };
}
