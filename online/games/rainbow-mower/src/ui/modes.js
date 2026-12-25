// What only Neighbour Feud and Big Garden show: the card draft, the fence countdown, beds, stars, the workshop.
import { el, drawn, text, style, flag, picture, play } from './dom.js';
import { icon } from './icons.js';
import { CARDS } from '../content.js';
import { BEDS, SHOP, GRASS, GARDEN } from '../content-garden.js';
import { FEUD } from '../tune.js';
import { T } from '../strings.js';
import { clamp, short, teamOf } from './util.js';

// ---- Neighbour Feud ---------------------------------------------------------------------------------------------------

export function createFeud(host, { client, input, sound, toast }) {
  const fence = el('div', 'fence', drawn(icon('fence')), el('b'));
  fence.hidden = true;
  const box = el('div', 'draft'), head = el('div', 'draft-h'), sub = el('small', 'draft-s'), table = el('div', 'draft-c'), ring = el('div', 'deal-ring', el('b'));
  const title = el('b');
  head.append(title, ring);
  const cards = [0, 1, 2].map((k) => {
    const n = el('button', 'card'), pic = el('i', 'card-ic'), name = el('b'), info = el('span'), tag = el('em', 'card-by');
    n.append(pic, name, info, tag, el('kbd', 'key', String(k + 1)));
    table.append(n);
    input.attach(n, ['left', 'right', 'third'][k]);
    return { n, pic, name, info, tag, id: '' };
  });
  box.append(head, table, sub);
  box.hidden = true;
  host.append(fence, box);
  let taken = {}, asked = '';

  const mine = (f) => f.shared.mode?.chooser && f.shared.mode.chooser === client.net.me?.id;
  return {
    get open() {
      return !box.hidden;
    },
    choose(k, f) {
      const c = cards[k], info = f?.shared.mode;
      if (box.hidden || !c.id || c.n.hidden) return;
      if (!mine(f) || !info.cards.includes(c.id) || asked) return void sound.ui('deny');
      asked = c.id;
      flag(c.n, 'data-taken', true);
      sound.ui('pickCard');
      client.act('draft', { card: c.id }).catch((e) => (toast(e), (asked = ''), flag(c.n, 'data-taken', false)));
    },
    event(e) {
      if (e.type !== 'draft' || e.team === undefined) return;
      const id = CARDS[e.card]?.id ?? e.card;
      taken[id] = e.team;
      asked = '';
    },
    frame(f) {
      const info = f.mode === 'feud' ? f.shared.mode : null, playing = f.screen === 'play';
      const wait = info && playing ? FEUD.fenceAt - f.t : 0, near = info?.stage !== 'draft' && wait > 0 && wait <= FEUD.fenceAt && f.t >= 0;
      fence.hidden = !near;
      if (near) {
        text(fence.lastChild, T.fenceIn(Math.ceil(wait)));
        flag(fence, 'data-late', wait < 3.2);
      }
      const drafting = playing && info?.stage === 'draft';
      if (!drafting) {
        if (!box.hidden) (box.hidden = true), (taken = {}), (asked = ''), cards.forEach((c) => (c.id = ''));
        return;
      }
      if (box.hidden) {
        box.hidden = false;
        // The cards keep their places while they are taken away one by one.
        info.cards.slice(0, 3).forEach((id, k) => (cards[k].id = id));
        sound.ui('deal');
      }
      const turn = info.turn, team = teamOf(turn === 1 ? 1 : 0), my = mine(f), who = f.shared.slots.find((s) => s?.seat && s.seat === info.chooser);
      style(box, '--c', team.tip);
      text(title, turn < 0 ? T.feud.keep : my ? T.feud.draftYours : who ? T.feud.draftTheirs(short(who.name)) : T.feud.draftBot(team.name));
      text(sub, T.feud.keep);
      flag(box, 'data-mine', my);
      const left = info.until ? clamp((info.until - client.net.time()) / 1000 / (FEUD.draft / 2)) : 0;
      ring.hidden = turn < 0;
      style(ring, '--v', left.toFixed(2));
      text(ring.firstChild, Math.max(0, Math.ceil((info.until - client.net.time()) / 1000)));
      cards.forEach((c) => {
        const data = CARDS.find((q) => q.id === c.id);
        c.n.hidden = !data;
        if (!data) return;
        picture(c.pic, data.icon, icon(data.icon));
        text(c.name, data.name);
        text(c.info, data.text);
        const by = taken[c.id], gone = by !== undefined || !info.cards.includes(c.id);
        flag(c.n, 'data-lost', gone && by === undefined);
        flag(c.n, 'data-by', by === undefined ? null : by);
        if (by !== undefined) {
          style(c.n, '--by', teamOf(by).tip);
          text(c.tag, teamOf(by).name);
        }
      });
    },
  };
}

// ---- Big Garden --------------------------------------------------------------------------------------------------------

export function createGarden(host, top, { client, input, sound, toast }) {
  const bar = el('div', 'beds'), stars = el('div', 'stars', ...GARDEN.stars.map(() => drawn(icon('star'))));
  const beds = BEDS.map((b) => {
    const g = GRASS[b.grass], n = el('span', 'bed', el('i', 'bed-f'), drawn(icon('lock'), 'ic bed-l'));
    n.style.setProperty('--c', g.tip);
    n.style.setProperty('--d', g.base);
    bar.append(n);
    return n;
  });
  const now = el('div', 'bed-now'), swatch = el('i'), nowT = el('b');
  now.append(swatch, nowT);
  top.append(bar, now, stars);

  const shop = el('div', 'shop'), shopHead = el('div', 'shop-h', drawn(icon('wrench')), el('span', '', el('b', '', T.crew.shop), el('small', '', T.crew.shopHint)));
  shop.append(shopHead);
  const rows = SHOP.map((s, k) => {
    const n = el('button', 'buy'), pic = drawn(icon(s.icon), 'up-ic'), level = el('small'), price = el('span', 'buy-p', drawn(icon('coin')), el('b'));
    n.style.setProperty('--c', s.color);
    n.append(pic, el('span', 'buy-b', el('b', '', s.name), el('span', '', s.text), level), price, el('kbd', 'key', String(k + 1)));
    shop.append(n);
    input.attach(n, 'buy' + (k + 1));
    return { n, level, price: price.lastChild, s };
  });
  shop.hidden = true;
  host.append(shop);
  let open = false, goalUntil = 0, goalBed = 0;

  const current = (g) => {
    const i = BEDS.findIndex((b, k) => g.open & (1 << k) && (g.done[k] ?? 0) < 100);
    let best = -1;
    BEDS.forEach((_, k) => g.open & (1 << k) && (g.done[k] ?? 0) < 99.5 && (best = k));
    return best >= 0 ? best : Math.max(0, i);
  };
  return {
    get open() {
      return open;
    },
    get goal() {
      return this.target;
    },
    target: null,
    buy(k, f) {
      const g = f?.shared.mode, row = rows[k];
      if (!open || !g || !row) return;
      const price = g.price[k];
      if (!price || g.till < price) {
        play(row.n, [{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 160);
        return void sound.ui('deny');
      }
      play(row.n, [{ transform: 'scale(.94)' }, { transform: 'scale(1)' }], 180);
      client.act('buy', { id: row.s.id }).catch(toast);
    },
    event(e, f) {
      if (e.type === 'gate' && e.bed) (goalUntil = f.time + 14), (goalBed = e.bed);
      if (e.type === 'buy') {
        const row = rows[e.id];
        if (row) play(row.n, [{ filter: 'brightness(1.8)' }, { filter: 'none' }], 420);
      }
    },
    frame(f) {
      const g = f.mode === 'garden' ? f.shared.mode : null, playing = f.screen === 'play' && g;
      bar.hidden = now.hidden = stars.hidden = !playing;
      this.target = null;
      if (!playing) {
        open = false;
        shop.hidden = true;
        return;
      }
      const at = current(g);
      beds.forEach((n, k) => {
        const isOpen = !!(g.open & (1 << k)) || k === 0;
        flag(n, 'data-open', isOpen);
        flag(n, 'data-now', k === at);
        flag(n, 'data-done', (g.done[k] ?? 0) >= 100);
        style(n.firstChild, 'transform', `scaleX(${((g.done[k] ?? 0) / 100).toFixed(2)})`);
      });
      const grass = GRASS[BEDS[at].grass];
      style(now, '--c', grass.tip);
      text(nowT, T.crew.bed(BEDS[at].name, Math.floor(g.done[at] ?? 0)));
      // Stars that are still possible with the time that is left.
      const reach = GARDEN.stars.filter((s) => f.left >= s).length;
      [...stars.children].forEach((n, i) => flag(n, 'data-on', i < reach));

      const m = f.mowers[f.me], mat = f.arena.shop;
      const inside = !!(m && mat && Math.abs(m.x - mat.x) < mat.rx + 0.4 && Math.abs(m.z - mat.z) < mat.rz + 0.4);
      if (inside !== open) {
        open = inside;
        shop.hidden = !inside;
        sound.ui(inside ? 'open' : 'close');
      }
      let cheap = Infinity;
      rows.forEach((r, k) => {
        const price = g.price[k] ?? 0, level = g.level[k] ?? 0;
        if (price) cheap = Math.min(cheap, price);
        if (!open) return;
        flag(r.n, 'data-ready', price > 0 && g.till >= price);
        flag(r.n, 'data-max', !price);
        text(r.level, T.crew.level(level));
        text(r.price, price ? (price > 9999 ? Math.round(price / 100) / 10 + 'k' : price) : T.crew.max);
      });
      // One arrow at a time: the new bed first, then money waiting to be spent.
      if (goalUntil > f.time) {
        const gate = f.arena.props.find((p) => p.kind === 'gate' && p.bed === goalBed);
        if (gate) this.target = { x: gate.x, z: gate.z, text: T.goTo.gate, icon: 'gate', color: GRASS[BEDS[goalBed - 1]?.grass ?? 0].tip };
      } else if (mat && !inside && g.till >= cheap && m) this.target = { x: mat.x, z: mat.z, text: T.goTo.shop, icon: 'wrench', color: '#8cf04a' };
    },
  };
}
