// The action buttons: round under the thumbs on touch, a bar with key caps on desktop. Same elements, two layouts.
// Every press answers at once: the button dips and flashes before anybody else knows about it.
import { ability } from '../data/abilities.js';
import { MARKS } from '../data/marks.js';
import { CHICKEN, HYPE } from '../data/rules.js';
import { TEXT } from '../data/strings.js';
import { DENY, has, LINES } from '../protocol.js';
import { faceAt, glyphHtml, iconAt } from './art.js';
import { attr, css, el, replay, text } from './dom.js';
import { touchLayout } from './layout.js';

export const ACTIONS = {
  mark: { keys: 'KeyE', pad: 'Y' }, smash: { mouse: 2, keys: 'KeyG', pad: 'X' }, big: { keys: 'KeyQ', pad: 'B' }, dash: { keys: 'Space', pad: 'A' }, hush: { keys: 'KeyF', pad: 'LB' }, ult: { keys: 'KeyR', pad: 'RB' },
  strike: { mouse: 0, pad: 'RT' }, flex: { keys: 'KeyT', pad: 'Up' }, next: { keys: 'Tab', pad: 'R3' }, ...Object.fromEntries(LINES.map((_, i) => ['say' + i, { keys: 'Digit' + (i + 1) }])),
};
const ORDER = ['mark', 'smash', 'big', 'dash', 'hush', 'ult', 'flex'];
const KEYS = { mark: 'E', smash: glyphHtml('rmb'), big: 'Q', dash: 'Space', hush: 'F', ult: 'R', flex: 'T' };
/** The same four fingers as poultry. */
const POULTRY = { mark: ['egg', TEXT.buttons.egg, CHICKEN.egg.cd], smash: ['peck', TEXT.buttons.peck, CHICKEN.peck.every], dash: ['wing', TEXT.buttons.flutter, CHICKEN.flutter.cd], hush: ['bawk', TEXT.buttons.bawk, CHICKEN.bawk.cd] };
const HOLD = 190; // ms: shorter is a tap (quick lines), longer is a flex

/** What each button shows for this moment. Pure, so that it can be tested. */
export function buttonState(name, me, target, range) {
  const chicken = me.form === 'chicken' || me.form === 'egg', controlled = me.form === 'fighter' && (has(me, 'stun') || has(me, 'root') || has(me, 'down'));
  if (chicken) {
    const row = POULTRY[name];
    if (!row) return { on: false };
    return { on: true, glyph: row[0], label: row[1], left: me.cd[name] ?? 0, total: row[2], dim: me.form === 'egg' || has(me, 'dizzy') };
  }
  if (name === 'flex') return { on: true, icon: 'krigsbrol', label: TEXT.buttons.flex, left: 0, total: HYPE.flexCd };
  const a = ability(me.cls, name), near = target ? Math.hypot(target.x - me.x, target.z - me.z) : 99;
  if (name === 'ult') return { on: me.hype >= 100 && !has(me, 'ult'), face: me.cls, label: a.name, left: 0, total: 1, glow: 'ult' };
  if (name === 'dash' && controlled) return { on: true, icon: 'brytfri', label: TEXT.buttons.break, left: me.cd.break ?? 0, total: 30, free: !(me.cd.break > 0) };
  const s = { on: true, icon: a.icon, label: TEXT.buttons[name], left: me.cd[name] ?? 0, total: a.cd, dim: controlled };
  if (name === 'hush' && !controlled && target?.act === 'cast' && near <= a.range + 1.2) s.glow = 'hush';
  if (name === 'smash' && !controlled && target && target.mark !== 'none' && near <= Math.max(a.range, 4) + 1.5) s.glow = 'mark', (s.color = MARKS[target.mark]?.color);
  if (name === 'big' && ['cast', 'channel'].includes(me.act)) s.active = true;
  if (range) s.far = a.shape === 'target' && !!target && near > a.range + 1.6;
  return s;
}

export function createButtons({ layer, input, say, sound }) {
  const bar = el('abar', layer), menu = el('say', layer), parts = {}, spots = {};
  bar.dataset.mode = 'keys';
  let mode = 'keys', open = false, holdTimer = 0, flexing = false;

  for (const name of ORDER) {
    const button = el('ab', bar, 'button'), glow = el('ab-g', button, 'span'), frame = el('ab-f', button, 'span'), pic = el('ic ab-i', frame, 'i'), portrait = el('fc ab-p', frame, 'i'), drawn = el('gl ab-d', frame, 'span'), pie = el('ab-pie', frame, 'span');
    const r = el('', el('ab-r', pie, 'span'), 'i'), l = el('', el('ab-l', pie, 'span'), 'i'), shine = el('ab-w', frame, 'span'), secs = el('ab-s', button, 'b'), key = el('ab-k', button, 'kbd'), label = el('ab-n', button, 'span');
    button.dataset.b = name;
    button.tabIndex = -1;
    if (name === 'smash') key.innerHTML = KEYS.smash;
    else key.textContent = KEYS[name];
    parts[name] = { button, glow, pic, portrait, drawn, r, l, shine, secs, label, was: 0 };
    if (name !== 'flex') input.attach(button, name);
  }

  // The crown button: tap for a quick line, hold to flex.
  const crown = parts.flex.button;
  crown.dataset.ui = '';
  const release = () => {
    clearTimeout(holdTimer);
    if (flexing) input.release('flex');
    flexing = false;
    attr(crown, 'data-down', false);
  };
  crown.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    crown.setPointerCapture?.(e.pointerId);
    attr(crown, 'data-down', true);
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => ((flexing = true), show(false), input.press('flex')), HOLD);
  });
  crown.addEventListener('pointerup', () => {
    const tapped = !flexing && crown.hasAttribute('data-down');
    release();
    if (tapped) show(!open);
  });
  crown.addEventListener('pointercancel', release);
  crown.addEventListener('lostpointercapture', release);
  function show(on) {
    open = on;
    attr(menu, 'data-on', on);
    if (on) sound?.('open');
  }
  LINES.forEach((line, i) => {
    const b = el('say-b', menu, 'button');
    b.dataset.ui = '';
    b.innerHTML = '<span></span><kbd>' + (i + 1) + '</kbd>';
    b.firstChild.textContent = line.text;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      show(false);
      say(line.id);
    });
  });

  function lay(view) {
    const plan = touchLayout(view);
    for (const [name, at] of Object.entries(plan.buttons)) {
      const n = parts[name].button;
      css(n, '--x', at.x.toFixed(1) + 'px');
      css(n, '--y', at.y.toFixed(1) + 'px');
      css(n, '--d', at.d.toFixed(1) + 'px');
      spots[name] = at;
    }
    const at = plan.buttons.flex;
    css(menu, '--x', at.x.toFixed(1) + 'px');
    css(menu, '--y', (at.y - at.d / 2 - 10).toFixed(1) + 'px');
    return plan;
  }

  return {
    parts,
    spots,
    lay,
    get open() {
      return open;
    },
    close: () => open && show(false),
    mode(next) {
      if (next === mode) return;
      mode = next;
      bar.dataset.mode = menu.dataset.mode = next;
    },
    visible: (on) => (attr(bar, 'data-off', !on), attr(menu, 'data-off', !on), !on && open && show(false)),
    /** @param {object} me @param {object|null} target */
    update(me, target) {
      attr(bar, 'data-form', me.form);
      for (const name of ORDER) {
        const p = parts[name], s = buttonState(name, me, target, true), b = p.button;
        attr(b, 'data-hide', !s.on);
        if (!s.on) {
          p.was = 0;
          if (s.face) attr(b, 'data-pic', 'face'), css(p.portrait, 'background-position', faceAt(s.face));
          continue;
        }
        attr(b, 'data-pic', s.face ? 'face' : s.glyph ? 'glyph' : 'icon');
        if (s.face) css(p.portrait, 'background-position', faceAt(s.face));
        else if (s.glyph) {
          if (p.drawn.__g !== s.glyph) p.drawn.innerHTML = glyphHtml((p.drawn.__g = s.glyph));
        } else css(p.pic, 'background-position', iconAt(s.icon));
        text(p.label, s.label);
        if (b.__aria !== s.label) b.setAttribute('aria-label', (b.__aria = s.label));
        const left = Math.max(0, s.left), share = left > 0 ? Math.min(1, left / Math.max(s.total, left, 0.1)) : 0, turn = Math.round((1 - share) * 90) * 4;
        attr(b, 'data-cool', left > 0.04);
        if (left > 0.04) {
          css(p.r, 'transform', 'rotate(' + Math.min(180, turn) + 'deg)');
          css(p.l, 'transform', 'rotate(' + Math.max(0, turn - 180) + 'deg)');
        }
        text(p.secs, left > 1 ? Math.ceil(left) : left > 0.04 && s.total > 1.6 ? left.toFixed(1) : '');
        if (p.was > 0.04 && left <= 0.04 && s.total > 1.6) replay(b, 'ready');
        p.was = left;
        attr(b, 'data-glow', s.glow && left <= 0.04 ? s.glow : false);
        css(b, '--g', s.color ?? '#ff7a2e');
        attr(b, 'data-free', !!s.free);
        attr(b, 'data-dim', !!s.dim);
        attr(b, 'data-far', !!s.far && left <= 0.04);
        attr(b, 'data-active', !!s.active);
      }
    },
    /** The button answers a press, also when it is refused. */
    answer(name, why) {
      const p = parts[name];
      if (!p) return;
      replay(p.button, why ? 'nope' : 'hit');
    },
    reason: (why) => DENY[why] ?? '',
    dispose() {
      clearTimeout(holdTimer);
      bar.remove();
      menu.remove();
    },
  };
}
