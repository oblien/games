// The Break Room as a screen: notice board with mode, store and rules, the crew, and the three big buttons. The middle stays free, because the room is a playground.
import { TEXT, fill } from '../data/strings.js';
import { MODES, crewSize, lobby } from '../data/lobby.js';
import { MAPS } from '../data/maps.js';
import { TEAMS } from '../data/people.js';
import { DAYS, DAY_OF_MAP } from '../data/shift.js';
import { attr, button, bump, css, el, html, on, rows, set, show, slam } from './dom.js';
import { badge, head, icon } from './icons.js';
import { createModal } from './modal.js';
import { floorplan } from './floorplan.js';
import { stepIn, storeFor, storesOf } from './logic.js';

const OPTION = Object.fromEntries(lobby.def.options.map((o) => [o.key, o]));
const MODE_ICON = { team: 'users', rival: 'flag', month: 'crown' };

export function createBreakRoom(ctx) {
  const { model, net, root, act, stage } = ctx;
  const box = el('div', 'sc-room', root);
  const opts = () => model.lobby?.opts ?? { mode: 'team', store: 'auto', length: 'week', helpers: 'auto', skill: 'regular', fire: true, calm: false };
  const pick = (key, value) => net.isHost && act('option', { key, value });

  // ---- notice board
  const board = el('section', 'sc-board', box);
  const tabs = el('div', 'sc-tabs', board);
  attr(tabs, 'role', 'radiogroup');
  MODES.forEach((m) => {
    const b = button('sc-tab', tabs, { icon: icon(MODE_ICON[m.value]), text: m.short, label: m.label + '. ' + m.hint, sound: 'pick', click() {
      if (!net.isHost || opts().mode === m.value) return;
      const store = opts().store;
      pick('mode', m.value);
      if (store !== 'auto' && !MAPS[store]?.modes.includes(m.value)) pick('store', 'auto');
    } });
    b.mode = m.value;
    attr(b, 'role', 'radio');
  });
  const card = el('div', 'sc-storecard', board);
  const prev = button('sc-step', card, { icon: icon('lefts'), label: TEXT.store + ' -', click: () => step(-1) });
  const pic = el('div', 'sc-plan', card), photo = el('img', '', pic), stars = el('span', 'sc-beststars', pic);
  attr(photo, 'alt', '');
  const nextB = button('sc-step', card, { icon: icon('rights'), label: TEXT.store + ' +', click: () => step(1) });
  const words = el('div', 'sc-storewords', board), storeName = el('b', '', words), storeSub = el('small', '', words);
  const step = (d) => pick('store', stepIn(storesOf(opts().mode), opts().store, d));
  const foot = el('div', 'sc-boardfoot', board), long = el('div', 'sc-seg', foot);
  for (const v of OPTION.length.values) {
    const b = button('', long, { text: v.label, sound: 'pick', click: () => pick('length', v.value) });
    b.val = v.value;
  }
  const rulesB = button('sc-mini', foot, { icon: icon('rules'), text: TEXT.rules, label: TEXT.rules, sound: '', click: () => rules.show() });
  const hostLine = el('p', 'sc-hostline', board);

  // ---- crew
  const crew = el('section', 'sc-crew', box), list = el('div', 'sc-crewlist', crew);
  const teamBar = el('div', 'sc-teambar', crew);
  const switchB = button('sc-mini', teamBar, { icon: icon('swap'), text: TEXT.switchTeam, sound: 'pick', click: () => act('team', { team: 1 - myTeam() }) });
  const shuffleB = button('sc-mini', teamBar, { icon: icon('dots'), text: TEXT.shuffle, sound: 'pick', click: () => act('shuffleTeams') });
  const myTeam = () => Number(model.people.get(model.meId)?.team ?? 0);

  // ---- buttons
  const bar = el('div', 'sc-actions', box);
  const inviteB = button('sc-btn white', bar, { icon: icon('users'), text: TEXT.invite, sound: '', click: () => stage.openRoom() });
  const lockerB = button('sc-btn sky', bar, { icon: icon('hangers'), text: TEXT.locker, sound: '', click: () => ctx.locker.show() });
  const clockB = button('sc-btn lime', bar, { icon: icon('timecard'), text: TEXT.clockIn, sound: '', click() {
    const ready = !seat()?.ready;
    ctx.sound(ready ? 'stamp' : 'pop');
    ctx.guess = { ready, until: performance.now() + 900 };
    ctx.learned('ready');
    act('ready', { ready });
  } });
  const openB = button('sc-btn sun big', bar, { icon: icon('door'), text: TEXT.open, sound: 'start', click: () => act('start') });
  const seat = () => model.lobby?.seats?.[model.people.get(model.meId)?.seat ?? net.me?.id];

  // ---- countdown and wait
  const count = el('div', 'sc-count', box), countText = el('small', '', count, TEXT.opening), countN = el('b', '', count);
  const cancelB = button('sc-btn berry', count, { text: TEXT.cancel, icon: icon('hand'), sound: 'back', click: () => act('cancel') });
  void countText;
  let lastN = -1;

  // ---- house rules
  const rules = createModal(ctx, 'sc-rulesheet', TEXT.rules), ruleRows = [];
  for (const key of ['helpers', 'skill', 'fire', 'calm']) {
    const o = OPTION[key], row = el('div', 'sc-rule', rules.body), text = el('span', 'sc-ruletext', row);
    el('b', '', text, o.label);
    if (o.hint) el('small', '', text, o.hint);
    const seg = el('div', 'sc-seg', row);
    for (const v of o.type === 'toggle' ? [{ value: true, label: 'On' }, { value: false, label: 'Off' }] : o.values) {
      const b = button('', seg, { text: v.label, sound: 'pick', click: () => pick(key, v.value) });
      b.val = v.value;
    }
    ruleRows.push([key, seg]);
  }
  const guestNote = el('p', 'sc-note', rules.body, TEXT.hostPicks);
  const ruleFoot = el('div', 'sc-rulefoot', rules.body);
  button('sc-btn white', ruleFoot, { icon: icon('gear'), text: TEXT.settings, sound: '', click: () => (rules.close(), ctx.openSettings()) });
  button('sc-btn sun', ruleFoot, { icon: icon('check'), text: TEXT.done, sound: '', click: () => rules.close() });

  function draw() {
    const L = model.lobby, o = opts(), host = !!net.isHost, room = net.phase !== 'solo', busy = L?.phase === 'countdown';
    attr(box, 'data-mode', o.mode);
    on(box, 'guest', !host), on(box, 'busy', busy);
    for (const b of tabs.children) attr(b, 'aria-checked', String(b.mode === o.mode)), on(b, 'on', b.mode === o.mode), (b.disabled = (!host && b.mode !== o.mode) || busy);
    const map = storeFor(o), best = ctx.profile.data.best[map], day = DAY_OF_MAP[map];
    if (photo._src !== map) (photo._src = map), (photo.src = floorplan(map, 260, 170)), bump(photo, 1.12, 260);
    set(storeName, o.store === 'auto' && o.mode !== 'rival' ? DAYS[0].name + '  ' + MAPS[map].name : MAPS[map].name);
    set(storeSub, o.store === 'auto' ? (o.length === 'week' && o.mode !== 'month' ? (o.mode === 'rival' ? fill(TEXT.bestOf, { n: 3 }) : fill(TEXT.firstDay, { day: DAYS[0].title.toLowerCase() })) : TEXT.autoStore) : MODES.find((m) => m.value === o.mode).hint.split('.')[0]);
    show(stars, o.mode === 'team');
    attr(stars, 'aria-label', best ? TEXT.bestStars + ' ' + best.stars : TEXT.noBest);
    rows(stars, [0, 1, 2], (i) => i, () => html(el('i', ''), icon('star')), (n, i) => on(n, 'got', (best?.stars ?? 0) > i));
    for (const b of [prev, nextB]) b.disabled = !host || busy, attr(b, 'data-off', !host);
    for (const b of long.children) on(b, 'on', b.val === o.length), attr(b, 'aria-pressed', String(b.val === o.length)), (b.disabled = !host || busy);
    for (const [key, seg] of ruleRows) for (const b of seg.children) on(b, 'on', b.val === o[key]), attr(b, 'aria-pressed', String(b.val === o[key])), (b.disabled = !host);
    show(guestNote, !host);
    const hostP = net.players.find((p) => p.isHost);
    show(hostLine, room);
    set(hostLine, host ? TEXT.youHost : fill(TEXT.hostLine, { name: hostP?.name ?? 'Somebody' }));

    // crew: people first, then helpers, then free places as buttons for a bot
    const teams = o.mode === 'rival', people = [...model.people.entries()].map(([id, p]) => ({ id, ...p }));
    if (teams) people.sort((a, b) => a.team - b.team || a.id - b.id);
    const want = crewSize(o, people.filter((p) => !p.bot).length), free = Math.max(0, Math.min(8, Math.max(want, people.length + (host ? 1 : 0))) - people.length);
    const cells = [...people.map((p) => ({ k: 'p' + p.id, p })), ...Array.from({ length: Math.min(free, 1) }, (_, i) => ({ k: 'f' + i }))];
    const mates = teams ? [0, 1].map((t) => people.filter((p) => p.team === t).length) : null;
    attr(crew, 'data-n', people.length);
    rows(list, cells, (c) => c.k, (c) => {
      if (!c.p) return button('sc-mate free', null, { icon: icon('bot'), text: TEXT.addBot, sound: 'pick', click: () => act('addBot') });
      const n = el('div', 'sc-mate'), face = el('span', 'sc-face', n);
      n.pic = html(el('span', 'sc-head', face), ''), n.badge = el('i', 'sc-badge', face), n.name = el('bdi', 'sc-name', n), n.tag = el('small', '', n), n.stamp = html(el('span', 'sc-ready', n), icon('check'));
      n.kick = button('sc-kick', n, { icon: icon('cross'), label: fill(TEXT.removeBot, { name: c.p.name }), sound: 'back', click: () => act('removeBot', { id: model.people.get(c.p.id)?.seat }) });
      return n;
    }, (n, c) => {
      if (!c.p) return void ((n.disabled = !host || busy), show(n, host));
      const s = L?.seats?.[c.p.seat], me = c.p.id === model.meId, guess = me && ctx.guess && performance.now() < ctx.guess.until, ready = guess ? ctx.guess.ready : !!s?.ready || c.p.bot, np = net.byIndex?.(c.p.id);
      html(n.pic, ctx.portrait(c.p.id, 96) ?? head(ctx.who(c.p.id)));
      html(n.badge, badge(ctx.colorIndex(c.p.color), c.p.color));
      css(n, '--c', c.p.color);
      set(n.name, c.p.name);
      set(n.tag, me ? TEXT.you : c.p.bot ? TEXT.bot : np?.isHost ? TEXT.host : '');
      if (ready !== n.wasReady && n.wasReady !== undefined && ready) slam(n.stamp, -12);
      n.wasReady = ready;
      show(n.stamp, ready && room);
      on(n, 'ready', ready), on(n, 'me', me), on(n, 'away', np?.connected === false);
      attr(n, 'data-team', teams ? c.p.team : null);
      show(n.kick, host && c.p.bot && !busy);
    });
    show(teamBar, teams), show(shuffleB, host);
    switchB.disabled = busy || (mates && mates[1 - myTeam()] >= 4);
    css(box, '--mine', TEAMS[myTeam()].color);

    // the big buttons
    const ready = ctx.guess && performance.now() < ctx.guess.until ? ctx.guess.ready : !!seat()?.ready;
    show(clockB, room), on(clockB, 'on', ready), set(clockB.text, ready ? TEXT.clockOut : TEXT.clockIn), attr(clockB, 'aria-pressed', String(ready)), html(clockB.icon, icon(ready ? 'check' : 'timecard'));
    show(openB, host), set(openB.text, room ? TEXT.open : TEXT.soloOpen);
    set(inviteB.text, room ? TEXT.invite : TEXT.friends);
    const idle = people.filter((p) => !p.bot && !L?.seats?.[p.seat]?.ready).length;
    on(openB, 'hot', host && room && idle === 0);
    attr(openB, 'data-idle', host && room && idle ? fill(TEXT.needClock, { n: idle }) : host && room ? TEXT.allIn : null);
  }

  let every = 0;
  return {
    el: box, rules, get modal() { return rules.open; },
    update(dt, screen) {
      const shown = screen === 'break';
      show(box, shown);
      if (!shown) {
        rules.close();
        lastN = -1;
        return;
      }
      if ((every -= dt) <= 0) (every = 0.12), draw();
      const L = model.lobby, busy = L?.phase === 'countdown';
      show(count, busy);
      if (busy) {
        const n = Math.max(1, Math.ceil((L.startsAt - (net.time?.() ?? model.clock)) / 1000 - 0.3));
        if (n !== lastN) (lastN = n), set(countN, n), bump(countN, 1.6, 380), ctx.sound('tick'), show(cancelB, !!net.isHost);
      }
    },
    redraw: () => (every = 0),
    dispose: () => rules.dispose(),
  };
}
