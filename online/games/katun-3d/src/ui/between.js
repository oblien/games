// UI. What fills the screen between the seasons: who you are, the count, the four contests, the three cards. Everything short,
// readable from the sofa, and out of the way of the picture. Lives in the HUD layer, under the board with the houses.
import { HOUSES } from '../data/rules.js';
import { VILLAGERS } from '../data/villagers.js';
import { CONTESTS } from '../data/contests.js';
import { BLUEPRINTS } from '../data/blueprints.js';
import { GENERATIONS, THIEVES } from '../data/modes.js';
import { SEASONS } from '../data/seasons.js';
import { DRAWN, shield, svg } from './icons.js';
import { appear, bump, css, el, flag, html, icon, play, shake, text } from './dom.js';
import { CONTEST_ICON, DEMAND_ICON, flockIn, foldMax, goldOf, swing } from './logic.js';
import { ARIA, CONTEST, COUNT, DEMAND, fill, HUD, INTRO, PICK, SEASON_CARD } from '../strings.js';

const crest = (h) => '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + DRAWN[HOUSES[h]?.crest ?? 'star'] + '</svg>';
const CARD_ICON = { dairy: 'cheese', kennel: 'dog', fountain: 'wave', shed: 'hay', firs: 'clover', woodshed: 'logs', wall: 'fold', campfire: 'fire', barn: 'house' };

/**
 * @param {{layer:HTMLElement, sound:any, act:(name:string,data?:any)=>Promise<any>, pictures:{get(path:string):string|null}, input:any}} o
 */
export function createBetween({ layer, sound, act, pictures, input }) {
  const root = el('k-between', layer);
  let shown = '', page = null, seg = -1;
  const pages = {};
  /** Build a page once per segment, throw the old one away */
  function open(kind, key, make) {
    if (shown === key) return;
    shown = key;
    page?.root.remove();
    page = make ? make() : null;
    if (page) {
      page.root.dataset.kind = kind;
      root.append(page.root);
    }
  }

  // ---- you are ------------------------------------------------------------------------------------------------
  pages.intro = (view) => {
    const { me, match } = view, v = VILLAGERS[me?.info.v ?? 0], n = el('k-plate k-intro');
    const art = el('k-intro-a', n), copy = el('k-intro-t', n), mates = [...view.bodies.values()].filter((b) => me && b.id !== me.id && b.info.house === me.info.house).map((b) => b.info.name);
    portrait(art, v.id);
    if (me) {
      css(n, '--c', HOUSES[me.info.house]?.color ?? '#a5301f');
      html(el('k-intro-c', n), shield(HOUSES[me.info.house] ?? HOUSES[0]));
      text(el('k-intro-h', copy, 'h2'), v.name);
      text(el('k-intro-l', copy, 'p'), v.talent);
      const big = el('k-intro-b', copy, 'p');
      html(el('', big, 'i'), svg({ slipper: 'slipper', lift: 'lift', dash: 'dash', dog: 'dog', salt: 'salt', gusle: 'gusle' }[v.big.id]));
      text(el('', big, 'span'), INTRO.big + ': ' + v.big.name);
      if (mates.length) text(el('k-intro-m', copy, 'p'), fill(HUD.house, { h: HOUSES[me.info.house]?.name }) + ' ' + fill(INTRO.with, { names: mates.join(', ') }));
    } else text(el('k-intro-h', copy, 'h2'), fill(HUD.year, { n: match.year }));
    text(el('k-intro-g', copy, 'p'), match.mode === 'village' ? INTRO.village : match.mode === 'thieves' ? INTRO.thieves : INTRO.go);
    appear(n, 'translateY(40px)');
    return { root: n };
  };
  function portrait(n, id) {
    const url = pictures.get('./assets/portraits/' + id + '.webp');
    if (url) n.append(Object.assign(new Image(), { src: url, alt: '' }));
    else html(n, svg('walk'));
  }

  // ---- season title ---------------------------------------------------------------------------------------------
  function season(view) {
    const s = SEASONS[view.match.season], c = SEASON_CARD[s.id], n = el('k-title', root);
    n.dataset.season = s.id;
    html(el('k-title-i', n, 'i'), svg(c.icon));
    text(el('k-title-n', n, 'span'), s.name);
    text(el('k-title-v', n, 'b'), c.verb);
    text(el('k-title-l', n, 'p'), view.match.mode === 'village' && view.shared.demand ? COUNT.need + ' ' + view.shared.demand.need + ' ' + (DEMAND[view.shared.demand.id] ?? '') : c.line);
    const a = play(n, [{ opacity: 0, transform: 'translateX(-50%) translateY(20px) scale(.7)' }, { opacity: 1, transform: 'translateX(-50%) scale(1.04)', offset: 0.08 }, { opacity: 1, transform: 'translateX(-50%)', offset: 0.86 }, { opacity: 0, transform: 'translateX(-50%) translateY(-24px)' }], { duration: 3400, easing: 'ease-out' });
    if (a) a.onfinish = () => n.remove();
    else setTimeout(() => n.remove(), 3000);
  }

  // ---- the count ------------------------------------------------------------------------------------------------
  pages.count = (view) => {
    const { match, shared } = view, n = el('k-plate k-count'), village = match.mode === 'village', h1 = el('k-count-h', n, 'h2');
    text(h1, match.last ? COUNT.last : match.mode === 'thieves' ? fill(COUNT.thieves, { n: Math.min(THIEVES.bells, Math.ceil(match.seg / 2)), m: THIEVES.bells }) : COUNT.title);
    const body = el('k-count-b', n), rows = [];
    if (village && shared.demand) {
      const d = shared.demand, box = el('k-count-d', body), kept = d.have >= d.need;
      html(el('k-count-i', box, 'i'), svg(DEMAND_ICON[d.id] ?? 'heart'));
      const num = el('k-count-n', box, 'b');
      text(el('k-count-l', box, 'span'), DEMAND[d.id] ?? '');
      const out = el('k-count-o', n, 'p');
      rows.push({ num, from: 0, to: d.have, tail: ' / ' + d.need, out, words: kept ? COUNT.kept : COUNT.missed, tone: kept ? 'good' : 'bad' });
    } else {
      const top = Math.max(...match.count.slice(0, match.houses)), best = Math.max(...shared.houses.slice(0, match.houses).map((h) => h.banked));
      for (let h = 0; h < match.houses; h++) {
        const col = el('k-count-c', body), got = match.count[h] ?? 0, homes = shared.homes.map((x, p) => (x.house === h ? p : -1)).filter((p) => p >= 0), flock = homes.reduce((s, p) => s + flockIn(view, p).n, 0);
        css(col, '--c', HOUSES[h].color);
        flag(col, 'data-me', view.me?.info.house === h);
        flag(col, 'data-top', got > 0 && got === top);
        html(el('k-count-s', col, 'i'), shield(HOUSES[h]));
        const num = el('k-count-n', col, 'b'), line = el('k-count-l', col, 'span');
        text(line, flock + ' ' + COUNT.sheep);
        const sum = el('k-count-t', col, 'span');
        html(sum, svg('star') + '<em></em>');
        rows.push({ num, from: 0, to: got, tail: '', plus: true, col, sum: sum.lastChild, total: shared.houses[h].banked, crown: best > 0 && shared.houses[h].banked === best });
      }
    }
    appear(n, 'translateY(60px)');
    let ticked = -1;
    return {
      root: n,
      update(v) {
        // The numbers climb for two seconds, one tick per step, then the crown lands.
        const k = Math.min(1, Math.max(0, (v.t - 500) / 1900)), soft = 1 - (1 - k) ** 2, step = Math.floor(k * 16);
        for (const r of rows) {
          const val = Math.round(r.from + (r.to - r.from) * soft);
          text(r.num, (r.plus ? '+' : '') + val + r.tail);
          if (r.sum) text(r.sum, String(r.total - r.to + val));
          if (k >= 1 && !r.done) {
            r.done = true;
            bump(r.num, 1.4);
            if (r.crown) {
              const c = el('k-count-k', r.col, 'i');
              html(c, svg('crown'));
              play(c, [{ transform: 'translate(-50%,-70px) rotate(-20deg)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.4,1.6,.6,1)' });
            }
            if (r.out) {
              text(r.out, r.words);
              flag(r.out, 'data-tone', r.tone);
              bump(r.out, 1.4);
            }
          }
        }
        if (step !== ticked && k > 0) {
          ticked = step;
          sound.ui(k >= 1 ? 'countEnd' : 'countTick');
        }
      },
    };
  };

  // ---- contests -------------------------------------------------------------------------------------------------
  pages.contest = (view) => {
    const c = view.shared.contest, rule = CONTESTS.find((x) => x.id === c.id), n = el('k-contest'), n0 = view.match.houses;
    n.dataset.id = c.id;
    const card = el('k-plate k-contest-c', n);
    html(el('k-contest-i', card, 'i'), svg(CONTEST_ICON[c.id] ?? 'star'));
    text(el('k-contest-h', card, 'h2'), rule.name);
    text(el('k-contest-p', card, 'p'), rule.how);
    appear(card, 'scale(.5)');
    // Bars of the houses: metres, seconds, wool that is off
    const table = el('k-bars', n), bars = Array.from({ length: n0 }, (_, h) => {
      const row = el('k-bar-r', table);
      css(row, '--c', HOUSES[h].color);
      row.dataset.pattern = HOUSES[h].collar;
      flag(row, 'data-me', view.me?.info.house === h);
      html(el('k-bar-i', row, 'i'), crest(h));
      const track = el('k-bar-t', row, 'span'), fillBar = el('', track, 'i');
      return { row, fillBar, num: el('k-bar-n', row, 'b') };
    });
    const line = el('k-contest-l', n), gauge = c.id === 'stone' ? makeGauge(n) : null;
    const end = el('k-plate k-rank', n);
    end.hidden = true;
    let phase = '';
    return {
      root: n, gauge,
      update(v) {
        const now = v.shared.contest;
        if (!now) return;
        const d = now.data ?? {}, me = v.me;
        flag(n, 'data-phase', now.phase);
        if (now.phase !== phase) {
          phase = now.phase;
          if (phase === 'play') play(card, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-60px) scale(.7)' }], { duration: 240, fill: 'forwards' }) ?? (card.hidden = true);
          if (phase === 'end') {
            end.hidden = false;
            text(el('k-rank-h', end, 'h2'), rule.name);
            const list = el('k-rank-l', end);
            const pay = now.pay ?? [];
            (now.rank ?? []).forEach((h, i) => {
              const row = el('k-rank-r', list);
              css(row, '--c', HOUSES[h]?.color ?? '#6d4a22');
              flag(row, 'data-me', me?.info.house === h);
              text(el('k-rank-p', row, 'b'), String(i + 1));
              html(el('k-rank-s', row, 'i'), shield(HOUSES[h] ?? HOUSES[0]));
              text(el('k-rank-n', row, 'span'), HOUSES[h]?.name ?? '');
              const stars = el('k-rank-g', row, 'span');
              html(stars, '<em>+' + (Number(pay[h]) || 0) + '</em>' + svg('star'));
              play(row, [{ opacity: 0, transform: 'translateX(-40px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 120 * i, fill: 'backwards', easing: 'cubic-bezier(.2,1.4,.4,1)' });
            });
            appear(end, 'scale(.6)');
          }
        }
        flag(table, 'hidden', now.phase !== 'play' || now.id === 'ring');
        flag(line, 'hidden', now.phase !== 'play');
        if (now.phase !== 'play') return void gauge?.hide();
        const set = (h, share, words) => {
          const b = bars[h];
          if (!b) return;
          css(b.fillBar, 'transform', 'scaleX(' + Math.max(0, Math.min(1, share)).toFixed(3) + ')');
          if (b.num.__t !== undefined && b.num.__t !== words) bump(b.num, 1.25);
          text(b.num, words);
        };
        let say = '', tone = null;
        if (now.id === 'ring') {
          const all = [...v.bodies.values()].length, out = d.out ?? [];
          say = me && out.includes(me.id) ? CONTEST.out : d.target === me?.id && me ? CONTEST.you : fill(CONTEST.in, { n: Math.max(0, all - out.length) });
          tone = me && d.target === me.id && !out.includes(me.id) ? 'bad' : null;
        } else if (now.id === 'stone') {
          (d.best ?? []).forEach((m, h) => set(h, m / 15, m ? fill(CONTEST.metres, { n: m }) : '0 m'));
          const marks = me ? (d.marks?.[me.id] ?? []) : [], open = me && v.now >= d.from && v.now < d.to && marks.length <= d.round;
          gauge.update(v, open);
          say = gauge.said || (open ? (input.device === 'touch' ? CONTEST.throwNow : CONTEST.throwKey) : fill(CONTEST.round, { n: (d.round ?? 0) + 1, m: 2 }));
          tone = gauge.tone;
        } else if (now.id === 'shear') {
          for (const e of d.ewes ?? []) set(e.h, 1 - e.wool / 12, e.wool <= 0 ? CONTEST.bare : Math.round((1 - e.wool / 12) * 100) + '%');
          say = CONTEST.shear;
        } else if (now.id === 'cheese') {
          const top = Math.max(4, ...(d.held ?? []));
          (d.held ?? []).forEach((q, h) => set(h, q / top, (Math.round(q * 10) / 10).toFixed(1) + ' s'));
          const by = d.by >= 0 ? v.bodies.get(d.by) : null;
          say = by ? fill(CONTEST.has, { b: by.info.name }) : CONTEST.free;
          tone = by && me && by.info.house === me.info.house ? 'good' : by ? 'bad' : 'warn';
        }
        text(line, say);
        flag(line, 'data-tone', tone);
      },
    };
  };
  /** The bar of Stone Throw. It runs on this screen only, so it feels the same with every connection. */
  function makeGauge(parent) {
    const n = el('k-gauge', parent), gold = el('k-gauge-g', n, 'i'), mark = el('k-gauge-m', n, 'i'), [a, b] = goldOf();
    css(gold, 'left', a * 100 + '%');
    css(gold, 'width', (b - a) * 100 + '%');
    n.hidden = true;
    let since = 0, power = 0, saidAt = -1e9;
    const g = {
      said: '', tone: null,
      hide() {
        flag(n, 'hidden', true);
        since = 0;
      },
      update(v, open) {
        if (v.now - saidAt > 1700) (g.said = ''), (g.tone = null);
        flag(n, 'hidden', !open && !since && !g.said);
        if (!open) since = 0;
        if (since) {
          power = swing(performance.now() - since);
          css(mark, 'left', (power * 100).toFixed(1) + '%');
          flag(n, 'data-hot', power >= a && power <= b);
        } else if (open) css(mark, 'left', '0%');
        flag(n, 'data-hold', !!since);
      },
      down(v) {
        const d = v.shared.contest?.data;
        if (!d || v.now < d.from || v.now >= d.to || (d.marks?.[v.myId]?.length ?? 0) > d.round) return false;
        since = performance.now();
        sound.ui('swing');
        return true;
      },
      up(v) {
        if (!since) return;
        power = swing(performance.now() - since);
        since = 0;
        act('release', { power: Math.round(power * 1000) / 1000 })?.then?.((r) => {
          if (!r) return;
          saidAt = v.now;
          g.said = r.fall ? CONTEST.fall : (r.gold ? CONTEST.gold + ' ' : '') + fill(CONTEST.metres, { n: r.metres });
          g.tone = r.fall ? 'bad' : r.gold ? 'good' : null;
          bump(n, 1.08);
        }).catch(() => shake(n));
      },
    };
    return g;
  }

  // ---- three cards ----------------------------------------------------------------------------------------------
  pages.pick = (view) => {
    const { vote } = view.shared, n = el('k-pick'), head = el('k-pick-h', n);
    text(el('', head, 'h2'), view.match.houses === 1 || view.match.mode === 'village' ? PICK.title : PICK.title1);
    const timer = el('k-pick-t', head, 'span'), sand = el('', timer, 'i'), row = el('k-cards', n);
    const cards = vote.cards.map((id, i) => {
      const b = BLUEPRINTS.find((x) => x.id === id), card = el('k-card', row, 'button'), art = el('k-card-a', card);
      card.setAttribute('aria-label', fill(ARIA.card, b));
      const url = pictures.get('./assets/cards/' + id + '.webp');
      if (url) art.append(Object.assign(new Image(), { src: url, alt: '' }));
      else html(art, svg(CARD_ICON[id] ?? 'house'));
      const copy = el('k-card-t', card);
      text(el('k-card-n', copy, 'b'), b.name);
      text(el('k-card-g', copy, 'span'), b.gain);
      const cost = el('k-card-c', copy, 'span');
      cost.innerHTML = (b.wood ? '<i>' + svg('log') + '</i>' + b.wood : '') + (b.stone ? '<i>' + svg('stone') + '</i>' + b.stone : '');
      const votes = el('k-card-v', card, 'span');
      text(el('k-card-k', card, 'kbd'), String(i + 1));
      card.addEventListener('click', () => choose(i));
      play(card, [{ opacity: 0, transform: 'translateY(90px) rotate(' + (i - 1) * 6 + 'deg)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 90 * i, fill: 'backwards', easing: 'cubic-bezier(.2,1.3,.4,1)' });
      return { id, card, votes };
    });
    let mine = null;
    function choose(i) {
      const c = cards[i];
      if (!c || !latest?.me || latest.shared.vote?.done?.[latest.me.info.house]) return;
      mine = c.id;
      sound.ui('card');
      bump(c.card, 1.05);
      act('vote', { card: c.id })?.catch?.(() => shake(c.card));
    }
    let latest = view, over = false;
    return {
      root: n, choose,
      update(v) {
        latest = v;
        const now = v.shared.vote;
        if (!now) return;
        const h = v.me?.info.house ?? 0, done = now.done?.[h], own = v.me ? (now.votes?.[v.me.id] ?? mine) : null;
        css(sand, 'transform', 'scaleX(' + Math.max(0, Math.min(1, (now.until - v.now) / Math.max(1, v.match.t1 - v.match.t0))).toFixed(3) + ')');
        for (const c of cards) {
          flag(c.card, 'data-mine', own === c.id);
          flag(c.card, 'aria-pressed', String(own === c.id));
          flag(c.card, 'data-won', done === c.id);
          flag(c.card, 'data-lost', !!done && done !== c.id);
          const who = Object.entries(now.votes ?? {}).filter(([id, card]) => card === c.id && v.bodies.get(+id)?.info.house === h).map(([id]) => v.bodies.get(+id));
          html(c.votes, who.map((b) => '<i style="--c:' + (HOUSES[b.info.house]?.color ?? '#6d4a22') + '">' + initial(b.info.name) + '</i>').join(''));
        }
        if (done && !over) {
          over = true;
          const c = cards.find((x) => x.id === done);
          if (c) {
            bump(c.card, 1.08);
            text(el('k-card-w', c.card, 'span'), PICK.picked);
          }
          sound.ui('picked');
        }
      },
    };
  };

  return {
    root,
    /** Every frame. kind '' hides everything. */
    update(view, active) {
      const m = view.match, kind = active && m ? m.kind : '';
      if (kind === 'season') {
        open('', '');
        if (seg !== m.seg) {
          seg = m.seg;
          if (view.t < 4000) season(view);
        }
        return;
      }
      if (m && kind) seg = m.seg;
      const has = { intro: view.bodies.size > 0, count: !!view.shared.houses, contest: !!view.shared.contest, pick: !!view.shared.vote }[kind];
      if (!has) return open('', '');
      open(kind, kind + m.seg + (kind === 'contest' ? view.shared.contest.id : ''), () => pages[kind](view));
      page?.update?.(view);
    },
    /** Number keys on the cards. @returns {boolean} they were used here */
    digit(i, view) {
      if (view.match?.kind !== 'pick' || !page?.choose) return false;
      page.choose(i);
      return true;
    },
    /** USE belongs to the bar of Stone Throw while that contest runs */
    use(down, view) {
      if (view.match?.kind !== 'contest' || view.shared.contest?.id !== 'stone' || !page?.gauge) return false;
      if (down) page.gauge.down(view);
      else page.gauge.up(view);
      return true;
    },
    generation: (gen) => GENERATIONS[gen - 1]?.name ?? '',
    max: foldMax, icon,
  };
}
/** First letter of a name, safe to put into markup */
const initial = (name) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[[...String(name ?? '?')][0]] ?? [...String(name || '?')][0];
