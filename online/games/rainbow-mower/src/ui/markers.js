// What sticks to places in the world: the pack pill over the own tower, names over the others, arrows at the screen edge.
// Moves with transforms only, so eight tags per frame cost no layout.
import { el, drawn, text, style, flag, picture } from './dom.js';
import { icon, emblem } from './icons.js';
import { LAWN } from '../content.js';
import { F } from '../protocol.js';
import { T } from '../strings.js';
import { stallFor, short } from './util.js';

const move = (n, x, y) => style(n, 'transform', `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`);

export function createMarkers(host, { view, client, settings }) {
  const box = el('div', 'markers');
  host.append(box);
  const pill = el('div', 'pill'), fill = el('i', 'pill-fill'), label = el('span', 'pill-t');
  pill.append(drawn(icon('pack'), 'ic pill-ic'), el('span', 'pill-b', fill, label));
  box.append(pill);
  pill.hidden = true;

  const tags = Array.from({ length: 8 }, () => {
    const n = el('div', 'tag'), sign = el('i', 'tag-sign'), name = el('span', 'tag-n'), title = el('small', 'tag-t');
    n.append(sign, el('span', 'tag-b', name, title));
    n.hidden = true;
    box.append(n);
    return { n, sign, name, title };
  });
  const arrows = {};
  function arrow(id, tone, pic) {
    return (arrows[id] ??= (() => {
      const n = el('div', 'arrow'), tip = el('i', 'arrow-tip'), t = el('b', 'arrow-t');
      n.dataset.kind = id;
      n.style.setProperty('--c', tone);
      n.append(tip, drawn(icon(pic), 'ic arrow-ic'), t);
      n.hidden = true;
      box.append(n);
      return { n, tip, t, on: false };
    })());
  }
  const hide = (o) => o && !o.n.hidden && (o.n.hidden = true);
  /** Show where (x, z) is: a badge on the edge of `rect`, or a bouncing marker above it when it is on the screen. */
  function point(o, x, y, z, caption, from, rect, m) {
    o.n.hidden = false;
    text(o.t, caption);
    const p = view.project(x, y, z), here = !p.behind && p.x > rect.x + 8 && p.x < rect.x + rect.w - 8 && p.y > rect.y && p.y < rect.y + rect.h;
    flag(o.n, 'data-here', here);
    if (here) {
      move(o.n, p.x, p.y);
      style(o.tip, 'transform', '');
      return;
    }
    // The camera never turns: world x is screen x and world z runs down the screen.
    const dx = x - m.x, dy = (z - m.z) * 0.86, d = Math.hypot(dx, dy) || 1, pad = 34;
    const cx = Math.min(rect.x + rect.w - pad, Math.max(rect.x + pad, from.x)), cy = Math.min(rect.y + rect.h - pad, Math.max(rect.y + pad, from.y));
    const kx = dx > 0 ? (rect.x + rect.w - pad - cx) / dx : dx < 0 ? (rect.x + pad - cx) / dx : Infinity;
    const ky = dy > 0 ? (rect.y + rect.h - pad - cy) / dy : dy < 0 ? (rect.y + pad - cy) / dy : Infinity;
    const k = Math.min(kx, ky);
    move(o.n, cx + dx * k, cy + dy * k);
    style(o.tip, 'transform', `rotate(${Math.round((Math.atan2(dy / d, dx / d) * 180) / Math.PI)}deg)`);
  }

  function names(f, playing) {
    const mine = f.mowers[f.me], enemy = mine?.info.revenge ?? -1;
    tags.forEach((tag, slot) => {
      const m = f.mowers[slot];
      if (!m || slot === f.me || f.screen === 'title' || !playing) return void (tag.n.hidden = true);
      const p = view.project(m.x, m.y + view.top(slot) + 0.45, m.z);
      const w = f.viewWidth, hh = f.viewHeight;
      if (p.behind || p.x < -40 || p.x > w + 40 || p.y < 30 || p.y > hh + 20) return void (tag.n.hidden = true);
      tag.n.hidden = false;
      move(tag.n, p.x, p.y);
      const hunted = m.flags & F.HUNTED, c = f.mode === 'feud' ? LAWN[m.value - 1] : LAWN[m.info.color];
      text(tag.name, short(m.info.name, 12));
      style(tag.n, '--c', c.tip);
      flag(tag.n, 'data-bot', !!m.info.bot);
      flag(tag.n, 'data-goose', !!hunted);
      const sign = hunted ? 'goose' : slot === enemy ? 'revenge' : m.flags & F.CROWN && f.mode === 'rumble' ? 'crown' : m.flags & F.AUTO ? 'away' : '';
      tag.sign.hidden = !sign;
      if (sign) picture(tag.sign, sign, icon(sign));
      const title = m.info.titleName ?? '';
      tag.title.hidden = !title;
      if (title) text(tag.title, title);
    });
  }

  return {
    box,
    /** rect: the part of the screen that is free for arrows, in CSS pixels */
    frame(f, rect, { playing, garden }) {
      const m = f.mowers[f.me];
      names(f, playing || f.screen === 'lobby' || f.screen === 'countdown');
      const active = playing && m && f.screen === 'play' && f.t >= 0;
      if (!active) {
        pill.hidden = true;
        Object.values(arrows).forEach(hide);
        return;
      }
      // the pill
      const head = view.project(m.x, m.y + view.top(m.slot) + 0.5, m.z), full = m.bales >= m.room, selling = m.flags & F.SELL;
      const show = m.bales > 0 || m.clip > 0.02;
      pill.hidden = !show;
      if (show) {
        move(pill, head.x, Math.max(rect.y + 8, head.y));
        text(label, full && !selling ? T.full : m.bales + '/' + m.room);
        style(fill, 'transform', `scaleX(${Math.min(1, (m.bales + (full ? 0 : m.clip)) / m.room).toFixed(2)})`);
        flag(pill, 'data-full', full && !selling);
        flag(pill, 'data-high', !full && m.bales / m.room > 0.7);
        flag(pill, 'data-double', !!(m.flags & F.DOUBLE));
      }
      // arrows
      const from = view.project(m.x, m.y + 0.8, m.z), far = (x, z) => Math.round(Math.hypot(x - m.x, z - m.z));
      const stall = full && !selling && stallFor(f, m);
      if (stall) point(arrow('stall', '#ff4d6a', 'coin'), stall.x, 2.6, stall.z, T.goTo.stall + ' ' + T.metres(far(stall.x, stall.z)), from, rect, m);
      else hide(arrows.stall);
      const g = f.shared.gold;
      if (g && !full) {
        const wait = Math.ceil((g.at - client.net.time()) / 1000);
        point(arrow('gold', '#ffd23a', 'star'), g.x, 2.2, g.z, T.goTo.gold + ' ' + (wait > 0 ? wait : T.metres(far(g.x, g.z))), from, rect, m);
      } else hide(arrows.gold);
      const goose = m.flags & F.HUNTED && f.movers.find((q) => q.kind === 'goose');
      if (goose) point(arrow('goose', '#ff4d6a', 'goose'), goose.x, 1.8, goose.z, T.goTo.goose, from, rect, m);
      else hide(arrows.goose);
      const egg = !goose && f.movers.find((q) => q.kind === 'egg');
      if (egg) point(arrow('egg', '#ffd23a', 'egg'), egg.x, 1.4, egg.z, T.goTo.egg, from, rect, m);
      else hide(arrows.egg);
      const goal = garden?.goal;
      if (goal && !stall) point(arrow('goal', goal.color, goal.icon), goal.x, 2, goal.z, goal.text, from, rect, m);
      else hide(arrows.goal);
      void settings;
    },
    hide() {
      pill.hidden = true;
      tags.forEach((t) => (t.n.hidden = true));
      Object.values(arrows).forEach(hide);
    },
    emblem,
  };
}
