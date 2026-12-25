// UI. Everything that hangs in the picture: names, thoughts, speech, the bracket around your target, the golden arrow to where
// your load pays, small boards at home, and chips at the edge for what matters outside. All positions come from world.project.
import { HOUSES } from '../data/rules.js';
import { ANIMALS, BODY } from '../data/rules.js';
import { SPAN, WINTER, AUTUMN, SUMMER } from '../data/seasons.js';
import { BLUEPRINTS } from '../data/blueprints.js';
import { JOBS, SAY } from '../protocol.js';
import { DRAWN, shield, svg } from './icons.js';
import { appear, at, bump, css, el, flag, html, icon, leave, play, pool, text } from './dom.js';
import { edge, flockIn, foldMax, homeOf, JOB_ICON, siteOf, SPOT, THING, useButton, vatOf } from './logic.js';
import { HUD } from '../strings.js';

const RING = '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.500"/><circle class="v" cx="18" cy="18" r="15.500" pathLength="100"/></svg>';
const crest = (h) => '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + DRAWN[HOUSES[h]?.crest ?? 'star'] + '</svg>';

/**
 * @param {{layer:HTMLElement, world:any, actors:any}} o layer: the stage layer under the board
 */
export function createLabels({ layer, world, actors }) {
  const root = el('k-labels', layer), spot = {}, head = {}, mark = {}, p2 = {};
  const says = new Map();
  let flocks = [], counted = -1e9;

  // ---- people
  const people = pool(() => {
    const n = el('k-man', root), say = el('k-say', n, 'span'), job = el('k-job', n, 'span'), tag = el('k-tag', n, 'span'), i = el('k-tag-i', tag, 'i'), name = el('k-tag-n', tag, 'bdi');
    say.hidden = job.hidden = true;
    return { root: n, say, job, tag, i, name, fact: el('k-man-f', n, 'span') };
  });
  // ---- boards at places: icon, number, small bar
  const boards = pool(() => {
    const n = el('k-board', root), i = el('k-board-i', n, 'i'), t = el('k-board-t', n, 'b'), s = el('k-board-s', n, 'small'), ring = el('k-board-r', n, 'span');
    html(ring, RING);
    return { root: n, i, t, s, ring, v: ring.querySelector('.v') };
  });
  function board(key, x, y, z, o) {
    world.project(x, y, z, spot);
    if (spot.behind || spot.x < -60 || spot.y < -60 || spot.x > root.clientWidth + 60 || spot.y > root.clientHeight + 60) return;
    const b = boards.get(key);
    at(b.root, spot.x, spot.y, '-50%,-50%');
    icon(b.i, o.icon);
    if (b.last !== undefined && b.last !== o.text && !o.calm) bump(b.root, 1.18);
    b.last = o.text;
    text(b.t, o.text ?? '');
    text(b.s, o.small ?? '');
    flag(b.root, 'data-tone', o.tone);
    flag(b.root, 'data-far', o.far);
    flag(b.ring, 'hidden', o.share === undefined);
    if (o.share !== undefined) css(b.v, 'stroke-dashoffset', String(Math.round(100 - o.share * 100)));
    css(b.root, '--c', o.color ?? '#d9ac58');
  }
  // ---- wishes on the cart
  const cart = el('k-cart', root), goods = [0, 1].map(() => {
    const n = el('k-wish', cart), i = el('k-wish-i', n, 'i');
    return { n, i, t: el('k-wish-t', n, 'b') };
  });
  // ---- target, arrow, goal
  const target = el('k-aim', root), word = el('k-aim-w', target), progress = el('k-aim-p', target);
  target.insertAdjacentHTML('afterbegin', '<i></i><i></i><i></i><i></i>');
  html(progress, RING);
  const bar = progress.querySelector('.v');
  const arrow = el('k-arrow', root);
  html(arrow, '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4 43 25H32v19H16V25H5z"/></svg>');
  const pays = el('k-pays', root), paysIcon = el('k-pays-i', pays, 'i');
  pays.insertAdjacentHTML('beforeend', '<svg class="k-pays-a" viewBox="0 0 24 14" aria-hidden="true"><path d="M12 13 1 1h22z"/></svg>');
  const goalMark = el('k-goal', root);
  // ---- chips at the rim
  const chips = pool(() => {
    const n = el('k-chip', root), a = el('k-chip-a', n, 'i');
    html(a, '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12 8 3.500v17z"/></svg>');
    return { root: n, a, i: el('k-chip-i', n, 'span'), t: el('k-chip-t', n, 'b') };
  });

  /** What deserves a chip when it is outside of the picture. Most urgent first, three at most. */
  function wanted(view, home) {
    const out = [], { me, now, shared, match } = view, mine = me?.info.house ?? -1;
    if (match.kind === 'golden') for (const a of view.animals.values()) if (a.info.name === 'Zlatka') out.push({ key: 'gold', x: a.x, z: a.z, icon: 'lamb', tone: 'good' });
    if (match.kind !== 'season') return out;
    for (const [key, a] of alarms) if (a.until > now) out.push({ key, x: a.x, z: a.z, icon: a.icon, tone: a.tone, text: a.text });
      else alarms.delete(key);
    if (home >= 0 && match.season === WINTER && shared.homes[home].fire <= 1) out.push({ key: 'fire', ...view.ground.map.homes[home].fire, icon: 'fire', tone: 'bad' });
    for (const b of view.beasts.values()) if (b.kind === 'grey' && b.mode !== 'flee') out.push({ key: 'grey', x: b.x, z: b.z, icon: 'wolf', tone: 'bad' });
    for (const a of view.animals.values()) if (a.mode === 'drag' && a.collar === mine + 1) out.push({ key: 'drag' + a.id, x: a.x, z: a.z, icon: 'wolf', tone: 'bad' });
    const c = shared.caravan;
    if (c && now >= c.from && now < c.to && c.wishes.some((w) => w.left > 0)) out.push({ key: 'cart', ...view.ground.map.caravan, icon: 'caravan', tone: 'good' });
    for (const b of view.beasts.values()) if (b.kind === 'bear' && b.mode !== 'flee') out.push({ key: 'bear', x: b.x, z: b.z, icon: 'bear', tone: 'warn' });
    return out;
  }
  const alarms = new Map();

  return {
    root,
    /**
     * @param {any} view @param {{x0:number,y0:number,x1:number,y1:number, corner:{w:number,h:number,left:boolean}|null}} rim where chips may sit
     * @param {{key:string, goal:any, names:boolean, play:boolean, mode?:string, hint?:string|null}} o key: cap of the use key, empty on touch. play: a season is running
     */
    update(view, rim, o) {
      const { me, shared, now, match, ground } = view, el0 = view.el, mine = me?.info.house ?? -1, home = homeOf(view), use = useButton(view);
      const y = (x, z) => ground.walk(x, z, el0);
      // ---- people
      if (o.names) for (const b of view.bodies.values()) {
        actors.head(b, view, head);
        world.project(head.x, head.y, head.z, spot);
        if (spot.behind || spot.x < -80 || spot.y < -40 || spot.x > root.clientWidth + 80 || spot.y > root.clientHeight + 80) continue;
        const m = people.get(b.id), own = b.id === view.myId, cousin = !b.info.seat;
        at(m.root, spot.x, spot.y, '-50%,-100%');
        text(m.name, b.info.name);
        if (m.house !== b.info.house) {
          m.house = b.info.house;
          css(m.root, '--c', HOUSES[m.house]?.color ?? '#6d4a22');
          html(m.i, crest(m.house));
        }
        flag(m.root, 'data-me', own);
        flag(m.root, 'data-cousin', cousin);
        const job = b.nap ? null : JOB_ICON[JOBS[b.info.job]];
        flag(m.job, 'hidden', !(b.nap || (cousin && job && !own && o.play)));
        if (b.nap) html(m.job, svg('zzz'));
        else if (job) icon(m.job, job);
        flag(m.job, 'data-nap', b.nap);
        const say = says.get(b.id);
        flag(m.say, 'hidden', !say || say.until < now);
        if (say && say.until >= now) {
          if (m.said !== say.at) {
            m.said = say.at;
            text(m.say, say.text);
            appear(m.say, 'translateY(12px) scale(.4)');
          }
        } else if (say) says.delete(b.id);
        // What a body can do about being held, above everybody who is held.
        const fact = b.mode === 'lifted' ? 'free' : b.mode === 'tug' ? 'tug' : '';
        flag(m.fact, 'hidden', !fact || !own);
        if (fact && own) text(m.fact, fact === 'free' ? (o.key ? HUD.free3Key : HUD.free3) : o.key ? HUD.tugKey : HUD.tug);
      }
      people.sweep(16);

      // ---- target in front of me
      const aim = me && o.play ? view.aim : null, busy = me && me.prog > 0 && ['work', 'milk', 'chop', 'mine', 'hammer', 'saw', 'tug', 'mow', 'shear', 'lifted'].includes(me.mode);
      const show = !!aim && !(aim.what === 'mow' && me.mode === 'mow' && !busy) && !['down', 'dazed', 'float', 'air'].includes(me.mode);
      flag(target, 'hidden', !show);
      if (show) {
        const a = aim.a >= 0 ? view.animals.get(aim.a) : null, x = a?.x ?? aim.x, z = a?.z ?? aim.z;
        world.project(x, y(x, z) + (a ? 0.45 : 0.5), z, mark);
        at(target, mark.x, mark.y, '0,0');
        text(word, o.key ? o.key + ' ' + use.word : use.word);
        flag(target, 'data-warn', use.warn);
        flag(target, 'data-touch', !o.key);
        flag(progress, 'hidden', !busy);
        if (busy) css(bar, 'stroke-dashoffset', String(Math.round(100 - me.prog * 100)));
      }

      // ---- where my load pays
      const to = me && o.play && me.n > 0 ? view.pays : null;
      flag(arrow, 'hidden', !to);
      flag(pays, 'hidden', true);
      if (to) {
        world.project(me.x, y(me.x, me.z) + 0.1, me.z, spot);
        const tx = to.x, tz = to.z, d = Math.hypot(tx - me.x, tz - me.z);
        world.project(tx, y(tx, tz) + 0.9, tz, mark);
        const a = Math.atan2(mark.behind ? 1 : mark.y - spot.y, mark.behind ? 0 : mark.x - spot.x), r = 50;
        const close = d < 3.2;
        flag(arrow, 'hidden', close);
        if (!close) at(arrow, spot.x + Math.cos(a) * r, spot.y + Math.sin(a) * r * 0.8, '-50%,-50%', ' rotate(' + Math.round((a * 180) / Math.PI + 90) + 'deg)');
        icon(paysIcon, SPOT[to.spot] ?? 'fold');
        const e = edge(mark.x, mark.y, mark.behind, rim, p2);
        if (!e.out) {
          flag(pays, 'hidden', false);
          at(pays, mark.x, mark.y - 26, '-50%,-100%');
        }
      }
      // ---- walk goal
      flag(goalMark, 'hidden', !o.goal);
      if (o.goal) {
        world.project(o.goal.x, y(o.goal.x, o.goal.z), o.goal.z, spot);
        at(goalMark, spot.x, spot.y);
      }

      // ---- boards at the homes
      if (now - counted > 250 || now < counted) {
        counted = now;
        flocks = (shared.homes ?? []).map((_, p) => flockIn(view, p));
      }
      if (o.play && shared.homes) {
        const max = foldMax(match.houses);
        shared.homes.forEach((h, p) => {
          const place = ground.map.homes[p], own = h.house === mine && !h.dark, d = me ? Math.hypot(place.fold.x - me.x, place.fold.z - me.z) : 0, close = d < 13, color = HOUSES[h.house]?.color;
          if (h.house < 0 || h.dark) return;
          if (own || close) {
            const f = flocks[p] ?? { n: 0 }, hungry = match.season === WINTER && h.stack <= 0 && f.n > 0;
            board('fold' + p, place.fold.x, place.fold.h ?? y(place.fold.x, place.fold.z) + 1.2, place.fold.z - place.fold.hz, { icon: hungry && own ? 'hay' : 'sheep', text: f.n + '/' + max, small: hungry && own ? HUD.hungry : f.stars ? '+' + f.stars : '', tone: hungry && own ? 'bad' : f.n >= max ? 'good' : null, color, far: !own });
          }
          if (!own && !(close && d < 10)) return;
          if (match.season >= AUTUMN && (h.stack > 0 || own)) board('stack' + p, place.stack.x, y(place.stack.x, place.stack.z) + 1.5, place.stack.z, { icon: 'hay', text: String(h.stack), color, far: !own, tone: match.season === WINTER && own && h.stack <= 1 ? 'warn' : null });
          if (match.season === WINTER) {
            const burn = SPAN.logBurn, share = h.fire > 0 ? Math.max(0, Math.min(1, (h.fireAt - now) / burn)) : 0;
            board('fire' + p, place.fire.x, y(place.fire.x, place.fire.z) + 1.9, place.fire.z, { icon: 'fire', text: h.fire > 0 ? String(h.fire) : '', small: h.fire > 0 ? '' : HUD.fireOut, share: own && h.fire > 0 ? share : undefined, tone: h.fire <= 1 ? 'bad' : h.fire <= 2 ? 'warn' : null, color, far: !own, calm: true });
          }
          if (own && h.pile > 0 && match.season !== SUMMER) board('pile' + p, place.pile.x, y(place.pile.x, place.pile.z) + 1.1, place.pile.z, { icon: 'logs', text: String(h.pile), color });
          const v = vatOf(h, now);
          if (match.season === SUMMER || v.share || v.rack) {
            if (v.share > 0) board('vat' + p, place.vat.x, y(place.vat.x, place.vat.z) + 1.6, place.vat.z, { icon: 'vat', text: '', share: v.share, color, far: !own });
            else if (own || v.milk) board('vat' + p, place.vat.x, y(place.vat.x, place.vat.z) + 1.6, place.vat.z, { icon: 'milk', text: v.milk + '/' + v.need, color, far: !own });
            if (v.rack > 0) board('rack' + p, place.rack.x, y(place.rack.x, place.rack.z) + 1.5, place.rack.z, { icon: 'cheese', text: String(v.rack), tone: own ? 'good' : null, color, far: !own });
          }
          const s = siteOf(h.site), plot = h.site && place.plots[(BLUEPRINTS.find((b) => b.id === h.site.id)?.season ?? 1) - 1];
          if (s && plot) {
            const parts = [];
            if (s.needWood) parts.push(s.wood + '/' + s.needWood + ' ' + HUD.wood);
            if (s.needStone) parts.push(s.stone + '/' + s.needStone + ' ' + HUD.stone);
            board('site' + p, plot.x, y(plot.x, plot.z) + 1.7, plot.z, { icon: 'hammer', text: s.name, small: s.done ? HUD.build : parts.join('  '), color, far: !own, tone: s.done ? 'good' : null });
          }
        });
        // Milk drops over the fat ones, when it helps to know
        if (me && match.season === SUMMER && (me.load === 'none' || me.load === 'milk')) {
          for (const a of view.animals.values()) {
            if (!a.full || Math.hypot(a.x - me.x, a.z - me.z) > 8 || (aim && aim.a === a.id)) continue;
            board('milk' + a.id, a.x, y(a.x, a.z) + 1.5, a.z, { icon: 'milk', text: '', calm: true, tone: 'drop' });
          }
        }
        for (const b of view.beasts.values()) if (b.kind === 'grey' && b.mode !== 'star' && b.hp > 0) board('grey' + b.id, b.x, y(b.x, b.z) + 2, b.z, { icon: 'wolf', text: String(b.hp), share: Math.min(1, b.hp / SPAN.greyHits), tone: 'bad', calm: true });
      }
      boards.sweep(60);

      // ---- the cart
      const c = o.play ? shared.caravan : null, here = c && now >= c.from && now < c.to;
      let cartShown = false;
      if (here) {
        const q = ground.map.caravan;
        world.project(q.x, y(q.x, q.z) + 2.9, q.z, spot);
        cartShown = !spot.behind && spot.x > -40 && spot.x < root.clientWidth + 40 && spot.y > 0 && spot.y < root.clientHeight + 40;
        at(cart, spot.x, spot.y, '-50%,-100%');
        goods.forEach((g, i) => {
          const w = c.wishes[i];
          flag(g.n, 'hidden', !w);
          if (!w) return;
          icon(g.i, w.left > 0 ? THING[w.kind] : 'check');
          text(g.t, w.left > 0 ? String(w.left) : '');
          flag(g.n, 'data-done', w.left <= 0);
          css(g.n, '--c', HOUSES[w.by]?.color ?? '#4c8a35');
        });
      }
      flag(cart, 'hidden', !cartShown);

      // ---- the rim
      let n = 0;
      if (me) for (const w of wanted(view, home)) {
        if (n >= 3) break;
        world.project(w.x, y(w.x, w.z) + 0.8, w.z, spot);
        const e = edge(spot.x, spot.y, spot.behind, rim, p2);
        if (!e.out) continue;
        // Never under a thumb.
        const k = rim.corner;
        if (k && e.y > rim.y1 - k.h && (k.left ? e.x < rim.x0 + k.w : e.x > rim.x1 - k.w)) e.y = Math.max(rim.y0, rim.y1 - k.h);
        const chip = chips.get(w.key);
        n++;
        at(chip.root, e.x, e.y);
        css(chip.a, 'transform', 'rotate(' + Math.round((e.angle * 180) / Math.PI) + 'deg) translateX(24px)');
        icon(chip.i, w.icon);
        text(chip.t, w.text ?? '');
        flag(chip.root, 'data-tone', w.tone);
      }
      chips.sweep(12);
    },
    /** A cousin or a friend says something */
    say(id, phrase, now) {
      const line = SAY[phrase];
      if (line) says.set(id, { text: line, at: now, until: now + 2600 });
    },
    /** Something happens at a place: a chip points at it for a while when it is out of the picture */
    alarm(key, x, z, now, o) {
      alarms.set(key, { x, z, icon: o.icon, tone: o.tone ?? 'bad', until: now + (o.ms ?? 5000), text: o.text });
    },
    /** A short word that rises from a point of the valley, such as +4 */
    pop(x, z, words, view, o = {}) {
      world.project(x, view.ground.walk(x, z, view.el) + (o.up ?? 1.6), z, spot);
      if (spot.behind) return;
      const holder = el('k-pop', root), n = el('k-pop-n', holder);
      if (o.icon) html(el('k-pop-i', n, 'i'), svg(o.icon));
      text(el('', n, 'span'), words);
      flag(n, 'data-tone', o.tone);
      at(holder, spot.x, spot.y);
      const a = play(n, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'translateY(-14px) scale(1.15)', opacity: 1, offset: 0.2 }, { transform: 'translateY(-26px)', opacity: 1, offset: 0.7 }, { transform: 'translateY(-52px)', opacity: 0 }], { duration: 1100, easing: 'ease-out' });
      if (a) a.onfinish = () => holder.remove();
      else setTimeout(() => holder.remove(), 900);
      const all = root.querySelectorAll('.k-pop');
      if (all.length > 8) all[0].remove();
    },
    clear() {
      alarms.clear();
      says.clear();
    },
    shield, leave, reach: BODY.reach, animals: ANIMALS,
  };
}
