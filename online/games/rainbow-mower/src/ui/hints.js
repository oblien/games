// The first minute (DESIGN section 5): six hints, at most six words, each shown once per profile and only when it matters.
import { el, drawn, flag } from './dom.js';
import { icon } from './icons.js';
import { LAWN } from '../content.js';
import { F } from '../protocol.js';
import { T } from '../strings.js';
import { paintOf } from './util.js';

const SHOW = { drive: 7, paint: 3.6, sell: 9, boost: 6, loop: 6, goose: 6 };
const PIC = { drive: 'hand', paint: 'mower', sell: 'coin', boost: 'dash', loop: 'loop', goose: 'goose' };

export function createHints(host, { profile, input, moments }) {
  const box = el('div', 'hint'), thumb = el('div', 'ghost', el('i'), el('i'));
  box.hidden = thumb.hidden = true;
  host.append(box, thumb);
  let id = '', age = 0, pause = 0, driven = 0;
  const seen = (k) => !!profile.data.hints[k];
  const done = (k) => {
    if (!seen(k)) profile.save({ hints: { [k]: 1 } });
    if (id === k) hide();
  };
  function hide() {
    if (!id) return;
    id = '';
    pause = 2.5;
    flag(box, 'data-out', true);
    thumb.hidden = true;
    setTimeout(() => !id && (box.hidden = true), 240);
  }
  function show(k, f) {
    const touch = input.device === 'touch', c = paintOf(f.mode, f.mowers[f.me].info), t = T.hints;
    const text = { drive: touch ? t.drive : t.driveKeys, paint: t.paint(c.word), sell: t.sell, boost: touch ? t.boost : t.boostKeys, loop: t.loop, goose: t.goose }[k];
    id = k;
    age = 0;
    // [W] becomes a key cap
    box.replaceChildren(drawn(icon(PIC[k])), el('span', '', ...text.split(/\[|\]/).map((s, i) => (i % 2 ? el('kbd', 'key', s) : s))));
    box.style.setProperty('--c', k === 'paint' ? c.tip : k === 'goose' ? '#ff6a7a' : '#ffd23a');
    box.dataset.hint = k;
    box.hidden = false;
    flag(box, 'data-out', false);
    thumb.hidden = !(k === 'drive' && touch);
  }
  return {
    get now() {
      return id;
    },
    event(e) {
      if (!e.me && e.type !== 'pass') return;
      if (e.type === 'sold' && e.count > 0) done('sell');
      if (e.type === 'boost') driven > 2 && id === 'boost' && done('boost');
      if (e.type === 'loop') done('loop');
    },
    frame(f, { moving }) {
      const m = f.mowers[f.me], versus = f.mode === 'rumble' || f.mode === 'feud';
      if (!m || !(f.screen === 'play' || f.screen === 'lobby') || f.t < 0) return hide();
      if (moving) driven += f.dt;
      if (driven > 1.2 && !seen('drive')) done('drive');
      if (id) {
        age += f.dt;
        // Seen means it was readable for a moment, not that it only flashed.
        if (age > 2 && !seen(id) && id !== 'drive') profile.save({ hints: { [id]: 1 } });
        const over = { paint: driven > 4 && age > 2.6, sell: m.bales < m.room * 0.5, goose: !(m.flags & F.HUNTED), loop: !f.gap && age > 3 }[id];
        if (age > SHOW[id] || over || f.left < 12) hide();
        return;
      }
      pause -= f.dt;
      if (pause > 0 || moments.busy || f.left < 15) return;
      if (!seen('drive') && !moving) return show('drive', f);
      if (f.screen !== 'play') return;
      if (!seen('paint') && versus) return show('paint', f);
      if (!seen('goose') && m.flags & F.HUNTED) return show('goose', f);
      if (!seen('sell') && m.bales >= m.room * 0.9) return show('sell', f);
      if (!versus) return;
      if (!seen('loop') && f.gap && f.t > 6) return show('loop', f);
      if (!seen('boost') && f.t > 14 && m.charges > 0 && !(m.flags & F.SAFE)) {
        const near = f.mowers.some((q) => q && q.slot !== m.slot && q.value !== m.value && q.bales >= 3 && Math.hypot(q.x - m.x, q.z - m.z) < 8);
        if (near) show('boost', f);
      }
    },
    hide,
  };
}
void LAWN;
