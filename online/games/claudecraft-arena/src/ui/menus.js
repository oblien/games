// Everything before and around a fight: loading, title, lobby, rules, how to play, hats, settings.
// The picture is always the real line-up behind these menus, window() tells the camera where it is free.
import { ability, BUTTONS, STRIKE_ICONS, STRIKE_NAMES } from '../data/abilities.js';
import { HATS } from '../data/awards.js';
import { TWISTS } from '../data/boons.js';
import { CLASSES, CLASS_IDS } from '../data/classes.js';
import { FFA, TEAMS } from '../data/palette.js';
import { fill, TAGLINE, TEXT } from '../data/strings.js';
import { fighters, isFfa, lobbyDef, teamSize } from '../lobby.js';
import { face, glyph, hatArt, icon, markArt, wordmark } from './art.js';
import { attr, el, h, render, text } from './dom.js';
import { createGate } from './gate.js';
import { nightLine } from './story.js';

const T = TEXT.lobby, LEVELS = { Easy: 1, Medium: 2, Hard: 3 };
/** The seven moves of a class in the order of the thumbs. */
export const moves = (cls) => [{ button: 'strike', name: STRIKE_NAMES[cls], icon: STRIKE_ICONS[cls], text: T.strike }, ...BUTTONS.map((b) => ability(cls, b))];
const MODE_ICON = { arena: 'sword', ring: 'crown', ringteams: 'flag', rush: 'trophy' };

/** What the big button says and does. Pure. */
export function readyState({ L, me, players, solo, isHost, left }) {
  const people = players.filter((p) => !p.isBot && p.connected !== false), mine = !!L.seats[me?.id]?.ready, lazy = people.filter((p) => p.id !== me?.id && !L.seats[p.id]?.ready);
  if (L.phase === 'countdown') return { label: solo || isHost ? T.cancel : T.isReady, act: solo || isHost ? 'cancel' : null, on: true, line: fill(T.starting, { n: Math.max(1, left) }), count: Math.max(1, left) };
  if (solo) return { label: T.start, act: 'start', on: false, line: T.solo };
  const names = lazy.slice(0, 2).map((p) => p.name).join(', ') + (lazy.length > 2 ? ' +' + (lazy.length - 2) : '');
  return { label: mine ? T.isReady : T.ready, act: 'ready', data: { ready: !mine }, on: mine, line: mine ? (lazy.length ? fill(T.waitReady, { names }) : T.allReady) : T.pressReady, force: isHost && mine && lazy.length > 0 };
}

export function createMenus({ stage, session, profile, act, openRoom, practice, applySettings, sound, device }) {
  const screens = stage.root.querySelector('.st-screens'), gate = createGate(screens), page = el('mn', screens), sheets = el('sh', stage.layer('top')), load = el('ld', screens), mark = el('ld-m', load), track = el('ld-b', load), bar = el('', track, 'i'), info = el('ld-t', load), tip = el('', info, 'span'), pct = el('', info, 'b');
  let screen = '', form = 'wide', view = null, moveShown = null, sheet = null, step = 0, free = null, hold = 0, chosen = null, tipAt = -1, hatShown = null;
  track.setAttribute('role', 'progressbar');
  render(mark, wordmark());

  const tap = (fn, name = 'tap') => (event) => (sound?.(name), fn(event));
  const net = () => session.net, solo = () => !net().online, people = () => net().players.filter((p) => !p.isBot);
  const optionOf = (key, value) => lobbyDef.options.find((o) => o.key === key)?.values.find((v) => v.value === value);
  function open(name, at = 0) {
    sheet = name;
    step = at;
    sound?.(name ? 'open' : 'close');
    draw();
  }

  // ---------------------------------------------------------------- title
  const meter = () => h('span', { class: 'lv' }, h('span', { class: 'lv-n' }, fill(TEXT.title.level, { n: profile.level.level })), h('i', null, h('i', { style: { transform: 'scaleX(' + (profile.level.into / profile.level.need).toFixed(3) + ')' } })));
  const titlePage = () => h('section', { class: 'tt', key: 'title' },
    h('button', { class: 'tt-me', onclick: () => open('hats'), 'aria-label': TEXT.title.hats }, hatArt(profile.data.hat), meter()),
    h('div', { class: 'tt-name' }, wordmark(), h('p', null, TAGLINE)),
    h('div', { class: 'tt-go' },
      h('button', { class: 'bt bt-hot bt-big', onclick: tap(openRoom) }, glyph('users'), h('span', null, TEXT.title.friends)),
      h('button', { class: 'bt bt-big', onclick: tap(() => practice(true)) }, glyph('sword'), h('span', null, TEXT.title.solo)),
      h('div', { class: 'tt-more' },
        h('button', { class: 'bt bt-s', onclick: () => open('how') }, glyph('info'), h('span', null, TEXT.title.how)),
        h('button', { class: 'bt bt-s', onclick: () => open('hats') }, glyph('crown'), h('span', null, TEXT.title.hats)),
        h('button', { class: 'bt bt-s bt-i', onclick: () => open('settings'), 'aria-label': TEXT.title.settings }, glyph('gear'))),
      h('p', { class: 'tt-meta' }, TEXT.title.meta.map((line, i) => [i > 0 && h('i', null, '·'), h('span', null, line)]))));

  // ---------------------------------------------------------------- lobby
  function pick(cls) {
    chosen = cls;
    moveShown = null;
    profile.pick(cls);
    sound?.('pick');
    act('pick', { pick: cls });
    draw();
  }
  function current() {
    return chosen ?? net().shared?.lobby?.seats[net().me?.id]?.pick ?? 'warrior';
  }
  function seatRow(p, L, ffa, i) {
    const row = L.seats[p.id] ?? {}, me = p.id === net().me?.id, color = ffa ? p.color ?? FFA[i % FFA.length] : TEAMS[row.team]?.color ?? '#d3a044';
    return h('li', { class: 'sr', key: p.id, 'data-me': me ? '' : null, 'data-ready': row.ready && !p.isBot ? '' : null, 'data-away': p.connected === false ? '' : null, style: { '--c': color } },
      face(me ? current() : row.pick), h('bdi', null, p.name), p.isHost && people().length > 1 && glyph('crown', 'sr-h'), p.connected === false ? h('small', null, T.away) : p.isBot ? (net().isHost || solo()) && h('button', { class: 'sr-x', 'aria-label': 'Remove ' + p.name, onclick: tap(() => act('removeBot', { id: p.id })) }, glyph('x')) : glyph(row.ready ? 'check' : 'hourglass', 'sr-ok'));
  }
  function teams(L) {
    const { players, me } = net(), ffa = isFfa(L.opts), bots = L.opts.bots !== 'off', all = fighters(L.opts, players.length), ghost = (n, team) => Array.from({ length: Math.max(0, n) }, (_, i) => h('li', { class: 'sr sr-g', key: 'g' + team + i }, glyph('bot'), h('span', null, T.bot)));
    if (ffa) return h('div', { class: 'tm tm-all', key: 'ffa', 'data-rows': all > 6 ? 'many' : null }, h('div', { class: 'tm-c', style: { '--c': '#d3a044' } }, h('header', null, glyph('crown'), h('b', null, T.everyone), h('small', null, all)), h('ul', null, players.map((p, i) => seatRow(p, L, true, i)), bots && ghost(all - players.length, 0))));
    const size = teamSize(L.opts, players.length), mine = L.seats[me?.id]?.team;
    const most = Math.max(size, ...TEAMS.map((t) => players.filter((p) => L.seats[p.id]?.team === t.id).length));
    return h('div', { class: 'tm', key: 'teams', 'data-rows': most > 3 ? 'many' : null }, TEAMS.map((t) => {
      const list = players.filter((p) => L.seats[p.id]?.team === t.id);
      return h('div', { class: 'tm-c', key: t.id, 'data-mine': mine === t.id ? '' : null, style: { '--c': t.color, '--cb': t.bright } },
        h('header', null, glyph(t.shape), h('b', null, form === 'wide' ? t.name : t.short), mine !== t.id && h('button', { class: 'bt bt-s tm-j', disabled: L.phase !== 'lobby', onclick: tap(() => act('team', { team: t.id }), 'pick') }, glyph('swap'), h('span', null, T.join))),
        h('ul', null, list.map((p, i) => seatRow(p, L, false, i)), bots ? ghost(size - list.length, t.id) : list.length === 0 && h('li', { class: 'sr sr-g', key: 'e' }, h('span', null, T.empty))));
    }));
  }
  function rules(L) {
    const boss = net().isHost || solo(), o = L.opts, mode = optionOf('mode', o.mode), size = optionOf('size', o.size), arena = optionOf('arena', o.arena), twist = optionOf('twist', o.twist), bots = optionOf('bots', o.bots);
    return h('button', { class: 'ru', key: 'rules', onclick: () => open('rules'), 'aria-label': T.rules },
      h('span', { class: 'ru-m' }, glyph(MODE_ICON[o.mode] ?? 'sword')),
      h('span', { class: 'ru-t' }, h('b', null, mode?.label), h('small', null, [isFfa(o) ? null : size?.value ? size.label : fill('{n}v{n}', { n: teamSize(o, net().players.length) }), arena?.label, o.bots === 'off' ? null : bots?.label + ' bots', o.twist === 'none' ? null : twist?.label].filter(Boolean).join(' · '))),
      glyph(boss ? 'gear' : 'info', 'ru-e'));
  }
  function lobbyPage(left) {
    const { players, me, isHost, shared } = net(), L = shared.lobby, cls = current(), c = CLASSES[cls], list = moves(cls), shown = list.find((m) => m.button === moveShown), alone = solo(), night = nightLine(shared.night);
    const go = readyState({ L, me, players, solo: alone, isHost, left });
    const others = (id) => players.filter((p) => p.id !== me?.id && !p.isBot && L.seats[p.id]?.pick === id);
    return h('section', { class: 'lb', key: 'lobby', 'data-phase': L.phase, style: { '--k': c.color, '--kd': c.dark } },
      h('header', { class: 'lb-h', key: 'h' },
        alone && h('button', { class: 'bt bt-s bt-i', onclick: tap(() => practice(false), 'close'), 'aria-label': T.back }, glyph('left')),
        night ? h('p', { class: 'lb-night', 'aria-label': night.text }, h('small', null, T.night), [0, 1].map((t) => [t > 0 && h('i', null, ':'), h('span', { class: 'df-team', style: { '--c': TEAMS[t].color } }, !t && glyph(TEAMS[t].shape), h('b', null, shared.night.score[t]), t > 0 && glyph(TEAMS[t].shape))])) : h('p', { class: 'lb-night' }, h('span', null, alone ? T.botsFill : isHost ? T.youPick : fill(T.hostPicks, { name: players.find((p) => p.isHost)?.name ?? T.host }))),
        h('button', { class: 'bt bt-s bt-i', onclick: () => open('settings'), 'aria-label': TEXT.title.settings }, glyph('gear')),
        h('button', { class: 'bt bt-s' + (people().length < 2 ? ' bt-hot' : ''), onclick: tap(openRoom) }, glyph('plus'), h('span', null, T.invite))),
      h('div', { class: 'lb-win', key: 'win' },
        go.count && h('b', { class: 'lb-n', key: 'n' + go.count }, go.count),
        h('div', { class: 'lb-name', key: 'name' + cls }, h('h2', null, c.name))),
      h('div', { class: 'lb-strip', key: 'strip', role: 'radiogroup', 'aria-label': 'Fighter' }, CLASS_IDS.map((id) => h('button', { class: 'fp', key: id, role: 'radio', 'aria-checked': String(id === cls), 'aria-label': CLASSES[id].name, style: { '--c': CLASSES[id].color }, onclick: () => pick(id) }, face(id), h('span', { class: 'fp-n' }, CLASSES[id].name), h('span', { class: 'fp-o' }, others(id).map((p) => h('i', { key: p.id, style: { background: p.color } })))))),
      h('div', { class: 'lb-i', key: 'info' },
        h('div', { class: 'lb-c' }, h('h2', null, c.name), h('p', null, c.line), h('span', { class: 'dl', 'data-l': LEVELS[c.level] }, h('i'), h('i'), h('i'), h('small', null, T.difficulty[c.level]))),
        h('div', { class: 'ab-l' }, list.map((m) => h('button', { class: 'al', key: m.button, 'aria-pressed': String(m.button === moveShown), 'data-b': m.button, onclick: tap(() => ((moveShown = moveShown === m.button ? null : m.button), draw())) }, m.button === 'ult' ? face(cls, 'al-f') : icon(m.icon), m.button === 'mark' && markArt(c.mark, 'al-m'), h('span', { class: 'al-t' }, h('b', null, m.name, h('small', null, TEXT.buttons[m.button])), h('span', null, m.text))))),
        h('p', { class: 'ab-x', key: 'x' + (shown?.button ?? cls) }, shown ? [h('b', null, shown.name), ' ', shown.text] : [h('b', null, form === 'wide' ? c.passive.name : c.line), ' ', c.passive.text])),
      h('div', { class: 'lb-t', key: 't' }, teams(L), rules(L)),
      h('footer', { class: 'lb-f', key: 'f' },
        h('p', { class: 'lb-s' }, go.line),
        go.force && h('button', { class: 'bt lb-now', onclick: tap(() => act('start'), 'start') }, h('span', null, T.startNow)),
        h('button', { class: 'bt bt-ready', 'data-on': go.on ? '' : null, disabled: !go.act, onclick: tap(() => go.act && act(go.act, go.data), 'ready') }, glyph(go.act === 'cancel' ? 'x' : go.on ? 'check' : 'sword'), h('span', null, go.label))));
  }

  // ---------------------------------------------------------------- sheets
  const head = (title) => h('header', { class: 'sh-h' }, h('h2', null, title), h('button', { class: 'bt bt-s bt-i', onclick: () => open(null), 'aria-label': T.closed }, glyph('x')));
  const howArt = {
    mark: () => [h('span', { class: 'ha-1' }, face('mage'), markArt('frozen', 'ha-m')), glyph('plus', 'ha-p'), h('span', { class: 'ha-2' }, icon(ability('warrior', 'smash').icon))],
    hush: () => [h('span', { class: 'ha-1 ha-ring' }, face('shaman')), glyph('right', 'ha-p'), h('span', { class: 'ha-2 ha-y' }, icon(ability('mage', 'hush').icon))],
    dash: () => [h('span', { class: 'ha-2' }, icon(ability('rogue', 'dash').icon)), glyph('swap', 'ha-p'), h('span', { class: 'ha-2 ha-w' }, icon('brytfri'))],
    chicken: () => [h('span', { class: 'ha-1' }, face('paladin', 'ha-g')), glyph('right', 'ha-p'), h('span', { class: 'ha-2 ha-c' }, glyph('chicken'))],
  };
  const SHEETS = {
    how: () => {
      const wide = form === 'wide', card = (row) => h('div', { class: 'ho-c', key: row.icon }, h('div', { class: 'ha' }, howArt[row.icon]()), h('h3', null, row.title), h('p', null, row.text)), end = wide || step >= TEXT.how.length - 1;
      return [head(TEXT.title.how), h('div', { class: 'ho' }, wide ? TEXT.how.map(card) : card(TEXT.how[step])), h('footer', { class: 'sh-f' }, !wide && h('span', { class: 'ho-d' }, TEXT.how.map((_, i) => h('i', { key: i, 'data-on': i === step ? '' : null }))), h('button', { class: 'bt bt-hot', onclick: tap(() => (end ? open(null) : (step++, draw()))) }, h('span', null, end ? TEXT.howDone : TEXT.howNext)))];
    },
    settings: () => {
      const set = profile.data.set, change = (key, value) => (profile.set(key, value), applySettings(), sound?.('tap'), draw()), touch = device() === 'touch', auto = touch ? 'autoStrike' : 'autoKeys';
      const slide = (key, label, glyphName) => h('label', { class: 'se', key }, glyph(glyphName), h('span', null, label), h('input', { type: 'range', min: '0', max: '100', step: '5', value: String(Math.round(set[key] * 100)), style: { '--v': Math.round(set[key] * 100) + '%' }, oninput: (e) => (profile.set(key, Number(e.target.value) / 100), applySettings(), e.target.style.setProperty('--v', e.target.value + '%')), onchange: () => draw() }), h('b', null, Math.round(set[key] * 100)));
      const flip = (key, label, glyphName) => h('button', { class: 'se', key, role: 'switch', 'aria-checked': String(!!set[key]), onclick: () => change(key, !set[key]) }, glyph(glyphName), h('span', null, label), h('i', { class: 'se-s' }));
      return [head(TEXT.settings.title), h('div', { class: 'sh-b' }, slide('music', TEXT.settings.music, 'music'), slide('effects', TEXT.settings.effects, 'sound'), slide('shake', TEXT.settings.shake, 'wave'), flip('flashes', TEXT.settings.flashes, 'sun'), flip('bigText', TEXT.settings.text, 'eye'), flip(auto, TEXT.settings.autoStrike, 'sword')), h('footer', { class: 'sh-f' }, h('button', { class: 'bt bt-hot', onclick: () => open(null) }, h('span', null, TEXT.settings.done)))];
    },
    hats: () => {
      const mine = profile.hats(), now = hatShown ?? profile.data.hat, wear = (id) => {
        hatShown = null;
        if (!profile.wear(id)) return sound?.('warn');
        sound?.('pick');
        act('hat', { hat: id });
        draw();
      };
      return [head(TEXT.hats.title), h('div', { class: 'sh-b' }, h('div', { class: 'hs-l' }, meter(), h('small', null, fill(TEXT.results.toNext, { n: Math.max(0, profile.level.need - profile.level.into) + ' Fame' }))), h('div', { class: 'hs-g', role: 'radiogroup', 'aria-label': TEXT.hats.title }, HATS.map((hat) => {
        const has = mine.includes(hat.id);
        return h('button', { class: 'hs-t', key: hat.id, role: 'radio', 'aria-checked': String(profile.data.hat === hat.id), 'data-new': now === hat.id && profile.data.hat !== hat.id ? '' : null, disabled: !has, onclick: () => wear(hat.id) }, hatArt(hat.id), h('b', null, hat.name), has ? null : h('small', null, glyph('lock'), fill(TEXT.hats.locked, { n: hat.level })));
      }))), h('footer', { class: 'sh-f' }, h('p', null, TEXT.hats.text), h('button', { class: 'bt bt-hot', onclick: () => open(null) }, h('span', null, TEXT.settings.done)))];
    },
    rules: () => {
      const L = net().shared?.lobby;
      if (!L) return null;
      const boss = net().isHost || solo(), idle = !boss || L.phase !== 'lobby', host = net().players.find((p) => p.isHost);
      const picture = (key, v) => {
        if (key === 'mode') return glyph(MODE_ICON[v.value] ?? 'sword', 'op-g');
        if (key === 'arena' && v.value !== 'turns') return h('i', { class: 'op-m', style: { 'background-image': 'var(--img-map-' + v.value + ')' } });
        if (key === 'arena') return glyph('swap', 'op-g');
        if (key === 'twist') return v.value === 'random' ? glyph('dice', 'op-g') : v.value === 'none' ? glyph('x', 'op-g') : icon(TWISTS.find((t) => t.id === v.value)?.icon ?? 'dod');
        return null;
      };
      return [head(T.rules), h('p', { class: 'sh-n' }, boss ? T.youPick : fill(T.hostPicks, { name: host?.name ?? T.host })), h('div', { class: 'sh-b' }, lobbyDef.options.map((o) => {
        const now = o.values.find((v) => v.value === L.opts[o.key]);
        return h('fieldset', { class: 'op', key: o.key, 'data-k': o.key, disabled: idle }, h('legend', null, o.label), h('div', null, o.values.map((v) => h('button', { class: 'op-v', key: String(v.value), 'aria-pressed': String(v === now), disabled: idle && v !== now, onclick: () => idle || v === now || (sound?.('pick'), act('option', { key: o.key, value: v.value })) }, picture(o.key, v), h('span', null, v.label)))), now?.hint && h('p', null, now.hint));
      })), h('footer', { class: 'sh-f' }, boss && !isFfa(L.opts) && h('button', { class: 'bt', disabled: idle, onclick: tap(() => act('shuffleTeams')) }, glyph('swap'), h('span', null, T.shuffle)), h('button', { class: 'bt bt-hot', onclick: () => open(null) }, h('span', null, TEXT.settings.done)))];
    },
  };
  function drawSheet() {
    const body = sheet && SHEETS[sheet]?.();
    render(sheets, body && h('div', { class: 'sh-w', key: sheet, onclick: (e) => e.target === e.currentTarget && open(null) }, h('section', { class: 'sh-p pn', 'data-s': sheet, role: 'dialog', 'aria-label': sheet }, body)));
  }

  // ---------------------------------------------------------------- all together
  function draw() {
    if (!screen) return;
    const left = Math.ceil(hold);
    render(page, screen === 'title' ? titlePage() : (screen === 'lobby' || screen === 'countdown') && net().shared?.lobby ? lobbyPage(left) : null);
    drawSheet();
    measure();
  }
  /** One layout read after a redraw or a resize, never per frame. */
  function measure() {
    free = null;
    if (!view) return;
    const inside = (r) => ({ x0: Math.max(0, r.x0 / view.w), y0: Math.max(0, r.y0 / view.h), x1: Math.min(1, r.x1 / view.w), y1: Math.min(1, r.y1 / view.h) });
    if (screen === 'title') {
      const g = gate.hole, name = page.querySelector('.tt-name')?.getBoundingClientRect(), low = name && form !== 'short' ? Math.min(g.y1, name.top + 14) : g.y1;
      free = inside({ x0: g.x0, x1: g.x1, y0: g.y0, y1: low });
    } else if (screen === 'lobby' || screen === 'countdown') {
      const r = page.querySelector('.lb-win')?.getBoundingClientRect();
      if (r?.width) free = inside({ x0: r.left, x1: r.right, y0: Math.max(view.top, r.top - (form === 'tall' ? 24 : 0)), y1: r.bottom - (form === 'tall' ? r.height * 0.18 : 0) });
    }
  }
  const key = (e) => {
    if (!sheet || e.key !== 'Escape') return;
    e.stopPropagation();
    open(null);
  };
  window.addEventListener('keydown', key, true);

  return {
    get screen() {
      return screen;
    },
    get sheet() {
      return sheet;
    },
    open,
    draw,
    /** @param {number} p 0..1 */
    loading(p, title, tips = []) {
      attr(load, 'data-on', true);
      gate.set('closed');
      gate.raise(p * 0.94);
      bar.style.transform = 'scaleX(' + (0.02 + p * 0.98).toFixed(3) + ')';
      text(pct, Math.round(p * 100) + '%');
      track.setAttribute('aria-valuenow', Math.round(p * 100));
      const n = tips.length ? Math.floor(performance.now() / 4200) % tips.length : -1;
      if (n !== tipAt) (tipAt = n), text(tip, tips[n] ?? title);
    },
    /** Loading is over. */
    opened() {
      attr(load, 'data-on', false);
      gate.raise(1);
    },
    /** 'title' 'lobby' 'countdown' 'other' */
    show(next) {
      if (next !== screen) {
        if (next === 'play') sheet = null;
        if (next !== 'lobby' && next !== 'countdown') moveShown = null;
        screen = next;
        page.dataset.screen = next;
      }
      const seat = net().shared?.lobby?.seats[net().me?.id];
      if (chosen && seat?.pick === chosen) chosen = null;
      gate.set(next === 'title' ? 'open' : 'gone');
      draw();
    },
    /** Seconds of the countdown, every frame. Draws only when the number changes. */
    count(seconds) {
      const before = Math.ceil(hold);
      hold = Math.max(0, seconds);
      if (Math.ceil(hold) !== before && screen === 'countdown') draw(), Math.ceil(hold) > 0 && sound?.('tick');
    },
    layout(next) {
      view = next.view;
      form = next.form;
      gate.layout({ width: view.w, height: view.h, top: view.top });
      draw();
    },
    window: () => free ?? { x0: 0, y0: 0, x1: 1, y1: 1 },
    hat: (id) => ((hatShown = id), open('hats')),
    dispose() {
      window.removeEventListener('keydown', key, true);
      gate.dispose();
      for (const n of [page, sheets, load]) n.remove();
    },
  };
}
