// Title over the live yard, and the lobby as one panel at the edge, so the yard behind it stays playable.
import { CAPACITY, OPTIONS } from '../core/tables.js';
import { TEXT, fill } from '../strings.js';
import { css, el, flag, html, onTap, rows, show, text } from './dom.js';
import { catFace, icon, lettering } from './icons.js';
import { shorten } from './news.js';

const T = TEXT.play, L = TEXT.lobby;
/** Little pictures of the worlds for the picker */
export const PICTURES = {
  market: 'radial-gradient(circle at 22% 30%,#ffd27a 0 7%,rgb(255 140 60/.55) 9%,transparent 26%),radial-gradient(circle at 52% 20%,#ff8e6b 0 6%,rgb(255 80 90/.5) 8%,transparent 24%),radial-gradient(circle at 82% 34%,#ffc45e 0 7%,rgb(255 120 60/.5) 9%,transparent 28%),linear-gradient(#1c1036,#5a1a4a 55%,#c2416a)',
  village: 'radial-gradient(circle at 78% 24%,#ffe9a8 0 8%,rgb(255 220 140/.4) 11%,transparent 30%),linear-gradient(152deg,transparent 42%,#5b7f8f 43% 57%,transparent 58%),linear-gradient(205deg,transparent 48%,#7fa0a0 49% 62%,transparent 63%),linear-gradient(transparent 62%,#6f9a4e 63% 78%,#4d7a3a 79%),linear-gradient(#8ec7d8,#f4dfae 70%)',
  surprise: 'linear-gradient(105deg,#5a1a4a 0 49%,#f4dfae 50% 52%,#4f8a8f 53%)',
};
/** Values of an option that make sense here. A selector with one value is not drawn. */
export const valuesOf = (option, playable) => (option.key === 'world' ? option.values.filter((v) => playable.includes(v.value) || (v.value === 'surprise' && playable.length > 1)) : option.values).filter((v) => v.ready !== false);
export const visibleOptions = (playable) => OPTIONS.map((o) => ({ ...o, values: valuesOf(o, playable) })).filter((o) => o.values.length > 1);

export function brand(parent, tagline = true) {
  const n = el('rt-brand', parent), word = el('', n, 'div', lettering());
  word.setAttribute('role', 'heading');
  word.setAttribute('aria-level', '1');
  word.setAttribute('aria-label', TEXT.title);
  [...word.querySelectorAll('.rt-word>*')].forEach((c, i) => c.style.setProperty('--n', i));
  const line = tagline ? el('rt-tagline', n) : null;
  return { n, line };
}
const button = (parent, cls, label, name, fn) => {
  const b = el(cls, parent, 'button', name ? icon(name) + '<span></span>' : '<span></span>'), t = b.lastChild;
  t.append(label);
  onTap(b, () => fn(b));
  b.setText = (v) => text(t, v);
  return b;
};
const iconButton = (parent, name, label, fn) => {
  const b = el('rt-bt rt-ic', parent, 'button', icon(name));
  b.setAttribute('aria-label', label);
  return onTap(b, fn);
};

/**
 * @param {{parent:HTMLElement, playable:string[], looks:Record<string, any>, act:(name:string, data?:any) => void, tap:(name?:string) => void, friends:() => void, open:(what:'how'|'looks'|'settings') => void, world:{get:() => string, set:(id:string) => void}}} o
 */
export function createMenus({ parent, playable, looks, act, tap, friends, open, world }) {
  // ---- title ----
  const title = el('rt-title', parent, 'section'), head = brand(title), start = el('rt-start', title), places = el('rt-places', start);
  places.setAttribute('role', 'radiogroup');
  for (const id of playable.length > 1 ? playable : []) {
    const b = el('', places, 'button');
    b.dataset.world = id;
    b.setAttribute('role', 'radio');
    b.append(looks[id].title);
    onTap(b, () => (tap('pick'), world.set(id)));
  }
  if (playable.length < 2) places.remove();
  const go = button(start, 'rt-go', T.solo, 'play', () => (tap('start'), act('start')));
  go.dataset.hot = '';
  button(start, 'rt-bt rt-friends', T.friends, 'users', friends);
  const more = el('rt-row', start);
  button(more, 'rt-bt', T.rules, null, () => open('how'));
  button(more, 'rt-bt', T.looks, null, () => open('looks'));
  button(more, 'rt-bt', T.setup, null, () => (tap('open'), (setup = true)));
  iconButton(more, 'gear', T.settings, () => open('settings'));

  // ---- lobby ----
  const small = brand(parent);
  small.n.classList.add('rt-small-brand');
  const dock = el('rt-dock rt-panel', parent, 'section'), dockH = el('rt-dock-h', dock), dockT = el('', dockH, 'span'), dockN = el('rt-h', dockT, 'b'), dockC = el('rt-dim', dockT, 'small');
  const invite = button(dockH, 'rt-bt', T.invite, 'plus', friends), back = button(dockH, 'rt-bt', T.back, 'left', () => (tap('close'), (setup = false)));
  const seats = el('rt-seats', dock), note = el('rt-note', dock), opts = el('rt-opts', dock), foot = el('rt-foot', dock);
  iconButton(foot, 'hat', T.looks, () => open('looks'));
  iconButton(foot, 'gear', T.settings, () => open('settings'));
  const main = button(foot, 'rt-go', T.start, 'play', () => {
    if (state.host) tap('start'), act('start');
    else tap('ready'), act('ready', { ready: !state.ready });
  });
  const count = el('rt-count rt-panel', parent), countT = el('rt-h', count, 'b'), stop = button(count, 'rt-bt', T.cancel, 'x', () => act('cancel'));
  let setup = false, state = {}, unfolded = false, drawn = '';

  function drawOptions(list, values, editable) {
    const key = JSON.stringify([list.map((o) => [o.key, o.values.length]), values, editable, unfolded]);
    if (key === drawn) return;
    drawn = key;
    const focus = opts.contains(document.activeElement) ? document.activeElement?.dataset.id : null, keep = opts.scrollTop;
    opts.replaceChildren();
    if (!editable) {
      const box = el('rt-summary', opts);
      for (const o of list) {
        const v = o.values.find((x) => x.value === values[o.key]);
        if (v && (o.key === 'world' || v.value !== o.default || o.key === 'fill')) el('', box, 'span').append((o.key === 'fill' ? L.bots + ': ' : o.key === 'length' || o.key === 'whistles' || o.key === 'patrol' ? o.label + ': ' : '') + v.label);
      }
      return;
    }
    const set = (o, v) => () => (tap('pick'), act('option', { key: o.key, value: v.value }));
    const choices = (o, box) => {
      box.setAttribute('role', 'radiogroup');
      box.setAttribute('aria-label', o.label);
      for (const v of o.values) {
        const b = el('rt-pick', box, 'button'), on = v.value === values[o.key];
        b.append(v.label);
        b.dataset.id = o.key + v.value;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(on));
        if (o.key === 'world') b.style.setProperty('--pic', PICTURES[v.value] ?? 'var(--st-panel2)');
        onTap(b, set(o, v));
      }
    };
    for (const o of list) {
      if (o.key === 'world') choices(o, el('rt-worlds', opts));
      else if (o.key === 'mode' || o.key === 'fill' || unfolded) {
        const n = el('rt-opt', opts);
        el('', n, 'span').append(o.label);
        choices(o, el('rt-seg', n));
      }
    }
    if (list.some((o) => !['world', 'mode', 'fill'].includes(o.key))) button(opts, 'rt-bt', unfolded ? T.less : T.more, unfolded ? 'up' : 'down', () => (tap('open'), (unfolded = !unfolded), (drawn = '')));
    flag(dock, 'more', unfolded);
    opts.scrollTop = keep;
    if (focus) opts.querySelector('[data-id="' + CSS.escape(focus) + '"]')?.focus({ preventScroll: true });
  }

  return {
    title, dock,
    get setup() { return setup; },
    set setup(v) { setup = !!v; },
    /** @returns {'title'|'dock'|''} @param {any} f Frame @param {{solo:boolean, host:boolean, now:number, look:any, force?:string}} o */
    update(f, { solo, host, look, force = '' }) {
      const inLobby = f.match.phase === 'lobby', screen = force || (!inLobby ? '' : solo && !setup ? 'title' : 'dock');
      if (!inLobby) setup = false;
      show(title, screen === 'title');
      show(dock, screen === 'dock');
      show(small.n, screen === 'dock');
      text(head.line, TEXT.tagline);
      text(small.line, TEXT.tagline);
      if (screen === 'title') for (const b of places.children) b.setAttribute('aria-checked', String(b.dataset.world === world.get()));
      const lobby = f.match.lobby ?? {}, values = { ...Object.fromEntries(OPTIONS.map((o) => [o.key, o.default])), ...lobby.opts }, left = lobby.phase === 'countdown' ? Math.max(0, f.match.left > 0 && f.match.left < 30 ? f.match.left : (lobby.startsAt - f.time) / 1000) : -1;
      const counting = left >= 0 && inLobby && !force;
      show(count, counting);
      if (counting) {
        text(countT, fill(L.starting, { n: Math.max(1, Math.ceil(left)) }));
        show(stop, host);
      }
      flag(dock, 'count', counting);
      if (screen !== 'dock') return screen;
      const people = f.seats, humans = people.filter((s) => !s.isBot), bots = people.filter((s) => s.isBot), me = people.find((s) => s.me), readyOf = (s) => s.isHost || !!lobby.seats?.[s.id]?.ready, wait = humans.filter((s) => !readyOf(s) && s.connected);
      state = { host, ready: !!lobby.seats?.[me?.id]?.ready };
      text(dockN, L.yard);
      // Bots that will take the empty places, before they are there
      const more = Math.max(0, (Number(values.fill) || 0) - people.length);
      text(dockC, ' ' + fill(L.here, { n: humans.length, max: CAPACITY }) + (more ? ', ' + fill(more === 1 ? L.plusBot : L.plusBots, { n: more }) : ''));
      show(invite, !solo);
      show(back, solo);
      const order = [...humans].sort((a, b) => b.isHost - a.isHost || b.me - a.me).concat(bots);
      rows(seats, order, (s) => s.id ?? s.seat, () => el('rt-seat', null, 'div', '<span class="rt-face"></span><b></b><small></small>'), (n, s) => {
        const [face, name, info] = n.children, ready = readyOf(s) && !s.isBot;
        html(face, faceOf(s));
        text(name, s.me ? L.you : shorten(s.name, 14));
        html(info, s.isBot ? icon('bot') : !s.connected ? '' : s.isHost ? icon('crown') + '<span>' + L.host + '</span>' : ready ? icon('check') + '<span>' + L.ready + '</span>' : '');
        flag(n, 'me', s.me);
        flag(n, 'bot', s.isBot);
        flag(n, 'ready', ready && !s.isHost);
        flag(n, 'off', !s.connected);
      });
      const hostName = people.find((s) => s.isHost)?.name ?? '';
      text(note, humans.length < 2 ? (values.fill ? L.alone : '') : host ? (wait.length ? fill(L.waitFor, { names: wait.slice(0, 3).map((s) => s.name).join(', ') }) : L.allReady) : state.ready ? fill(L.waitHost, { name: hostName }) : L.readyUp);
      show(note, !!note.textContent);
      drawOptions(visibleOptions(playable), values, host);
      main.setText(host ? T.start : state.ready ? T.notReady : T.ready);
      flag(main, 'hot', host ? wait.length === 0 : !state.ready);
      return screen;
    },
  };
}
const faces = new Map();
/** Face of a seat. Cached, because every drawing has its own clip path. */
export function faceOf(s, o = {}) {
  const key = (s.looks?.[0] ?? 0) + '|' + (o.form ?? 'cat') + '|' + (o.mood ?? 'happy') + '|' + !!s.isBot + '|' + (s.seat ?? s.id);
  let svg = faces.get(key);
  if (!svg) {
    if (faces.size > 200) faces.clear();
    faces.set(key, (svg = catFace(s.looks?.[0] ?? 0, { form: 'cat', mood: 'happy', bot: s.isBot, ...o })));
  }
  return svg;
}
export { button, iconButton };
