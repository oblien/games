// UI. The end of a year: an album page beside the Feast. The winner, every house in order, one award for everybody,
// what goes into the Family Book, and who wants another year. It never covers the whole picture, and it can be folded away to dance.
import { icon as award } from '../../../../shared/stage.js';
import { HOUSES } from '../data/rules.js';
import { VILLAGERS } from '../data/villagers.js';
import { hatArt, shield, svg } from './icons.js';
import { appear, bump, css, el, flag, html, play, shake, text } from './dom.js';
import { albumOf, houseName, nextHat } from './logic.js';
import { portraitPath } from './pictures.js';
import { DEMAND, fill, HUD, RESULTS } from '../strings.js';

/**
 * @param {{layer:HTMLElement, sound:any, act:(name:string,data?:any)=>Promise<any>, pictures:any, store:any, onBook:()=>void}} o
 */
export function createAlbum({ layer, sound, act, pictures, store, onBook }) {
  const root = el('k-album', layer, 'section');
  root.hidden = true;
  let key = '', foot = null, folded = false, wish = false, latest = null;

  function face(n, v) {
    const url = pictures.get(portraitPath(VILLAGERS[v]?.id));
    if (url) n.append(Object.assign(new Image(), { src: url, alt: '' }));
    else html(n, svg('walk'));
  }
  function build(o) {
    const { net, match, results } = o, a = albumOf(results, { seat: net.me?.id, houses: match?.houses ?? 3 }), page = el('k-album-p k-paper', root), year = match?.year ?? 1876;
    const people = (x) => net.players.find((p) => p.id === x.id)?.name ?? x.name;
    root.setAttribute('aria-label', fill(RESULTS.year, { year }));
    // ---- headline
    const head = el('k-album-h', page), won = !a.village && a.mine && a.mine.house === a.winner;
    text(el('k-album-y', head, 'p'), a.village ? fill(HUD.generation, { n: a.reached || match?.gen || 1 }) : fill(RESULTS.year, { year }));
    text(el('k-album-t', head, 'h1'), a.village ? (a.kept === false ? RESULTS.ended : fill(RESULTS.village, { n: a.reached || 1 })) : fill(RESULTS.wins, { h: houseName(a.winner), year }));
    if (!a.village) {
      css(head, '--c', HOUSES[a.winner]?.color ?? '#a5301f');
      html(el('k-album-s', head, 'i'), shield(HOUSES[a.winner] ?? HOUSES[0]));
    }
    const body = el('k-album-b', page), left = el('k-album-l', body), right = el('k-album-r', body);
    // ---- the houses, or the demands of One Village
    if (a.village) {
      const list = el('k-orders', left, 'ul');
      for (const id of ['animals', 'wheels', 'bundles', 'alive']) {
        const missed = a.demandMissed?.includes(id), row = el('k-order k-order-d', list, 'li');
        flag(row, 'data-missed', missed);
        html(el('k-order-s', row, 'i'), svg(missed ? 'cross' : 'check'));
        text(el('k-order-n', row, 'span'), DEMAND[id]);
      }
    } else {
      const list = el('k-orders', left, 'ul');
      a.order.forEach((h, i) => {
        const row = el('k-order', list, 'li'), n = el('', null, 'span');
        css(row, '--c', HOUSES[h.house]?.color ?? '#6d4a22');
        row.dataset.pattern = HOUSES[h.house]?.collar ?? 'plain';
        row.dataset.place = h.place;
        flag(row, 'data-me', h.me);
        text(el('k-order-p', row, 'b'), String(h.place));
        html(el('k-order-s', row, 'i'), shield(HOUSES[h.house] ?? HOUSES[0]));
        n.className = 'k-order-n';
        row.append(n);
        text(el('', n, 'b'), houseName(h.house));
        const who = el('', n, 'small');
        h.people.forEach((x, k) => {
          if (k) who.append(', ');
          text(el('', who, 'bdi'), people(x));
        });
        const sheep = el('k-order-w', row, 'span'), stars = el('k-order-g', row, 'span');
        html(sheep, svg('sheep') + '<em>' + (Number(h.sheep) || 0) + '</em>');
        html(stars, svg('star') + '<em>' + (Number(h.stars) || 0) + '</em>');
        play(row, [{ opacity: 0, transform: 'translateX(-50px)' }, { opacity: 1, transform: 'none' }], { duration: 340, delay: 260 + (a.order.length - 1 - i) * 300, fill: 'backwards', easing: 'cubic-bezier(.2,1.3,.4,1)' });
      });
    }
    // ---- my page of the book
    if (o.gain) {
      const box = el('k-gain', left, 'button'), next = nextHat(store.book.stars), t = el('k-gain-t', box, 'span'), hat = o.gain.hats.at(-1);
      box.setAttribute('aria-label', RESULTS.book);
      html(el('k-gain-i', box, 'i'), hat ? hatArt(store.hatIndex(hat.id)) : svg('book'));
      text(el('', t, 'b'), fill(RESULTS.stars, { n: '+' + o.gain.stars }));
      text(el('', t, 'small'), hat ? fill(RESULTS.hat, { hat: hat.name }) : next ? fill(RESULTS.toHat, { n: next.at - store.book.stars, hat: next.name }) : RESULTS.book);
      flag(box, 'data-new', !!hat);
      box.addEventListener('click', onBook);
    }
    // ---- awards: mine large, the others small
    if (a.award) {
      const box = el('k-medal', right);
      html(el('k-medal-i', box, 'i'), award(a.award.icon) ?? svg('star'));
      const t = el('k-medal-t', box, 'span');
      text(el('', t, 'small'), RESULTS.award);
      text(el('', t, 'b'), a.award.title);
      text(el('', t, 'span'), a.award.text ?? '');
      play(box, [{ opacity: 0, transform: 'scale(.4) rotate(-8deg)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 1300, fill: 'backwards', easing: 'cubic-bezier(.2,1.6,.4,1)' });
    }
    const others = a.awards.filter((x) => x.row);
    if (others.length) {
      const list = el('k-others', right, 'ul');
      others.forEach((x, i) => {
        const row = el('k-other', list, 'li');
        css(row, '--c', HOUSES[x.row.house]?.color ?? '#6d4a22');
        const pic = el('k-other-f', row, 'i');
        face(pic, x.row.v);
        const t = el('k-other-t', row, 'span');
        text(el('', t, 'b'), x.title);
        const small = el('', t, 'small');
        text(el('', small, 'bdi'), people(x.row));
        if (x.text) small.append(', ' + x.text);
        play(row, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 1500 + i * 130, fill: 'backwards' });
      });
    }
    // ---- another year?
    const bar = el('k-album-f k-paper', root), info = el('k-album-i', bar), votes = el('k-album-v', info), time = el('k-album-n', info, 'small'), go = el('k-btn k-btn-go', bar, 'button'), change = el('k-btn', bar, 'button'), fold = el('k-btn k-btn-i', bar, 'button');
    info.setAttribute('role', 'status');
    go.addEventListener('click', () => {
      wish = true;
      sound.ui('ready');
      bump(go, 1.05);
      act('rematch')?.catch?.(() => shake(go));
      if (latest) paint(latest);
    });
    text(change, RESULTS.change);
    change.addEventListener('click', () => (sound.ui('close'), act('toLobby')?.catch?.(() => shake(change))));
    fold.addEventListener('click', () => {
      folded = !folded;
      flag(root, 'data-fold', folded);
      sound.ui(folded ? 'close' : 'open');
      eye();
    });
    const eye = () => {
      html(fold, svg(folded ? 'book' : 'dance'));
      fold.setAttribute('aria-label', folded ? RESULTS.show : RESULTS.feast);
    };
    eye();
    foot = { votes, time, go, change };
    appear(page, 'translateY(60px)');
    appear(bar, 'translateY(40px)');
    return won || (a.village && a.kept !== false);
  }
  /** Votes, clock and buttons */
  function paint(o) {
    latest = o;
    const { net, state } = o, here = net.players.filter((p) => !p.isBot && p.connected !== false), yes = here.filter((p) => state.votes?.[p.id]), mine = wish || !!state.votes?.[net.me?.id];
    text(foot.votes, here.length > 1 ? fill(RESULTS.votes, { n: yes.length, m: here.length }) : RESULTS.solo);
    const left = Math.max(0, Math.ceil(((state.endsAt ?? 0) - net.time()) / 1000));
    text(foot.time, fill(yes.length * 2 > here.length ? RESULTS.nextAt : RESULTS.back, { n: left + ' s' }));
    text(foot.go, mine && here.length > 1 ? RESULTS.nextIn : RESULTS.next);
    flag(foot.go, 'data-on', mine);
    flag(foot.change, 'hidden', !net.isHost);
  }

  return {
    get folded() {
      return folded;
    },
    get open() {
      return !root.hidden;
    },
    /**
     * @param {{net:any, state:any, match:any, results:any, gain:any}} o state: the lobby
     * @returns {boolean|null} true: a reason to celebrate, false: a new page without one, null: nothing new
     */
    show(o) {
      const now = 'r' + o.state.round;
      let party = null;
      if (key !== now) {
        key = now;
        wish = folded = false;
        flag(root, 'data-fold', false);
        root.replaceChildren();
        party = build(o);
      }
      flag(root, 'hidden', false);
      paint(o);
      return party;
    },
    update() {
      if (!root.hidden && latest) paint(latest);
    },
    hide() {
      flag(root, 'hidden', true);
      key = '';
      latest = null;
    },
  };
}
