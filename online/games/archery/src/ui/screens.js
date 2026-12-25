// Menus over the living scene: title, lobby, countdown, results, match options. The rules live in shared/lobby.js, here are only pictures and buttons.
import { TEAMS } from '../config.js';
import { AWARDS } from '../data/awards.js';
import { HEROES, HERO } from '../data/heroes.js';
import { HATS, HAT_INDEX } from '../data/hats.js';
import { DECREES, HEIST, LOBBY, MODES, MODE_IDS, ROAD, fieldSize, mapFor } from '../data/modes.js';
import { getMap } from '../data/maps.js';
import { clear, cssVar, fill, flag, h, html, kick, show, text } from './dom.js';
import { crest, hatIcon, heroFace, icon, picture } from './icons.js';
import { bestMode, crowdNote, rematchLabel } from './logic.js';
import { HOW, LEVEL_GIFTS, LOOKS, T, TIPS, TIPS_LOADING, TRAILS, clock, plural, say } from './strings.js';

const AWARD = Object.fromEntries(AWARDS.map((a) => [a.id, a]));
const WEARABLE = HATS.map((x, k) => ({ ...x, k })).filter((x) => x.from !== 'match');
const btn = (cls, label, pic, onclick, extra) => h('button.ar-b' + (cls ? '.' + cls : ''), { type: 'button', onclick, ...extra }, pic && h('i', { html: icon(pic) }), h('span', {}, label));

/**
 * @param {HTMLElement} layer the screens layer of the stage
 * @param {{net:any, profile:any, act:(name:string,data?:any)=>void, sound:(name:string)=>void, go:Record<string,()=>void>, how:()=>void, settings:()=>void, wear:()=>void}} o
 *   go: solo() play alone at once, friends() open the room, options() lobby without a room, back() to the title, hide() close the lobby panel
 */
export function createScreens(layer, { net, profile, act, sound, go, how, settings, wear }) {
  const root = h('div.ar-screens', { hidden: true }), S = { name: '', sig: '', sheet: null, details: false, summary: null, seenResult: null };
  layer.append(root);
  const click = (fn, name = 'tap') => (e) => { sound(name); fn(e); };
  const lobbyState = () => net.shared?.lobby;
  const opts = () => lobbyState()?.opts ?? { mode: 'heist', map: 'auto', size: 0, level: 0, score: 'hats', decrees: true };
  const boss = () => !net.online || net.isHost;
  const option = (key, value) => { act('option', { key, value }); profileMode(key, value); };
  const profileMode = () => {};
  const people = () => (net.players ?? []).filter((p) => !p.isBot && p.connected !== false);
  const me = () => (net.players ?? []).find((p) => p.id === net.me?.id);
  const myHero = () => lobbyState()?.seats?.[net.me?.id]?.pick ?? profile.d.profile.hero;
  function pick(id) {
    profile.choose('hero', id);
    act('pick', { pick: id });
    wear();
    sound('pick');
  }

  // ---- parts used by several screens ---------------------------------------------------------------------------------
  const levelChip = () => {
    const l = profile.level;
    return h('div.ar-level', { title: l.need ? l.into + ' of ' + l.need + ' XP' : 'Top level' }, h('b', {}, say(T.level, { n: l.level })), h('s', {}, h('u', { style: '--v:' + (l.need ? l.into / l.need : 1) })));
  };
  /** < picture  name > */
  function chooser(label, list, at, draw, change) {
    const go2 = (d) => click(() => change(list[(at + d + list.length) % list.length], d), 'pick'), it = draw(list[at]);
    return h('div.ar-choose', { data: { kind: label } }, h('button', { type: 'button', 'aria-label': 'Previous ' + label, onclick: go2(-1), html: icon('left') }), it.pic && h('i', { html: it.pic, data: it.locked ? { locked: '' } : {} }), h('div', {}, h('small', {}, label), h('b', {}, it.name), it.note && h('em', {}, it.note)), h('button', { type: 'button', 'aria-label': 'Next ' + label, onclick: go2(1), html: icon('right') }));
  }
  let peek = { hat: null, trail: null, look: null, tip: null }; // something locked is only looked at
  function wardrobe() {
    const p = profile.d.profile, level = profile.level.level, hero = myHero(), at = (list, id) => Math.max(0, list.findIndex((x) => x.id === id));
    const choose = (key, ok, id) => {
      peek[key] = ok ? null : id;
      if (ok) profile.choose(key, id, hero), wear();
      draw();
    };
    const levelled = (key, label, list, now, pic) => chooser(label, list, at(list, peek[key] ?? now), (x) => ({ name: x.name, pic, locked: level < x.level, note: level < x.level ? 'Level ' + x.level : '' }), (x) => choose(key, level >= x.level, x.id));
    return h('div.ar-wardrobe', {},
      chooser('Hero', HEROES, at(HEROES, hero), (x) => ({ name: x.name, note: x.role, pic: heroFace(x.id) }), (x) => { peek = {}; pick(x.id); draw(); }),
      chooser('Hat', WEARABLE, at(WEARABLE, peek.hat ?? p.hat), (x) => ({ name: x.name, pic: hatIcon(x.k), locked: !profile.owns(x.id), note: profile.howToGet(x.id) }), (x) => choose('hat', profile.owns(x.id), x.id)),
      levelled('look', 'Outfit', LOOKS, p.looks[hero] ?? 0, icon('shield')),
      levelled('trail', 'Trail', TRAILS, p.trail, icon('arrow')),
      levelled('tip', 'Hat tip', TIPS, p.tip, icon('hat')));
  }
  const modeCard = (id, on, extra) => h('button.ar-mode', { type: 'button', 'aria-pressed': String(on), data: { id }, onclick: click(() => option('mode', id), 'pick') }, h('i', { html: picture(id, 'mode') }), h('div', {}, h('b', {}, MODES[id].name), h('small', {}, extra ?? MODES[id].text)));
  const best = (id) => { const [a, b] = MODES[id].best; return id === 'road' ? 'Alone against eight rivals' : 'Best for ' + (a === b ? a : a + ' to ' + b); };

  // ---- title ------------------------------------------------------------------------------------------------------------
  function title() {
    const o = opts(), beaten = profile.d.rivals.beaten, goal = profile.goal();
    return h('div.ar-title', {},
      h('header', {}, h('h1', {}, h('span', {}, T.title), h('em', {}, T.shout)), h('p', {}, T.tagline)),
      h('nav.ar-modes', {}, MODE_IDS.map((id) => modeCard(id, o.mode === id, id === 'road' ? 'Beat each hero, win his hat. ' + beaten + ' of ' + ROAD.length : undefined))),
      h('aside', {}, levelChip(), wardrobe(), h('p.ar-goal', { data: goal.done ? { done: '' } : {} }, h('i', { html: icon(goal.done ? 'check' : 'star') }), h('span', {}, goal.done ? 'Today’s goal is done' : 'Today: ' + goal.text + (goal.n > 1 ? ' (' + goal.have + ')' : '')))),
      h('footer', {}, btn('gold.big', T.friends, 'users', click(go.friends, 'start')), btn('big', o.mode === 'road' ? 'Start the road' : T.play, 'play', click(go.solo, 'start')),
        h('div.ar-row', {}, btn('small', T.options, 'gear', click(go.options, 'open')), btn('small', T.how, 'help', click(how, 'open')), btn('small.square', T.settings, 'list', click(settings, 'open'), { 'aria-label': T.settings }))));
  }

  // ---- lobby --------------------------------------------------------------------------------------------------------------
  function person(p, seat, team) {
    const mine = p.id === net.me?.id, cast = (net.shared?.cast ?? []).find((c) => c.id === p.id), level = mine ? profile.level.level : cast?.wear?.level, hat = cast?.hat;
    return h('div.ar-person', { data: { ...(mine ? { me: '' } : {}), ...(seat?.ready && !p.isBot ? { ready: '' } : {}), ...(p.connected === false ? { away: '' } : {}) } },
      h('i', { html: heroFace(seat?.pick ?? 'fox') }), h('div', {}, h('b', {}, p.isBot ? HERO[seat?.pick]?.name ?? p.name : p.name, mine && h('em', {}, T.you), p.isHost && net.online && h('i', { html: icon('crown'), title: T.host })), h('small', {}, p.isBot ? T.bot : (HERO[seat?.pick]?.name ?? '') + (level > 1 ? ', ' + say(T.level, { n: level }) : ''))),
      p.isBot ? boss() && h('button', { type: 'button', 'aria-label': 'Remove bot', onclick: click(() => act('removeBot', { id: p.id })), html: icon('x') }) : hat !== undefined && !mine ? h('u', { html: hatIcon(hat) }) : seat?.ready ? h('u.ok', { html: icon('check') }) : null, void team);
  }
  function side(team, state, count, size) {
    const list = (net.players ?? []).filter((p) => state.seats?.[p.id]?.team === team), mine = state.seats?.[net.me?.id]?.team === team, free = Math.max(0, size - list.length);
    return h('section.ar-team', { data: { team } }, h('h3', {}, h('i', { html: crest(team) }), TEAMS[team].name), list.map((p) => person(p, state.seats[p.id], team)),
      !mine && list.length < 4 && h('button.ar-join', { type: 'button', onclick: click(() => act('team', { team }), 'pick') }, h('i', { html: icon('plus') }), say(T.joinSide, { team: TEAMS[team].name })),
      free > 0 && opts().level >= 0 && h('p.ar-free', {}, h('i', { html: icon('bot') }), plural(free - (!mine && list.length < 4 ? 0 : 0), 'bot') + ' will fill in'));
  }
  function heroLine(id) {
    const x = HERO[id] ?? HEROES[0];
    return h('div.ar-heroline', { style: '--c:' + x.color }, h('b', {}, x.name), h('span', {}, x.role), h('p', {}, h('i', { html: icon(x.special.id) }), h('b', {}, x.special.name), ' ' + x.special.text), h('p', {}, h('i', { html: icon(x.ult.id) }), h('b', {}, x.ult.name), ' ' + x.ult.text));
  }
  function heroStrip(mine) {
    return h('div.ar-heroes', {}, HEROES.map((x) => h('button', { type: 'button', 'aria-pressed': String(x.id === mine), style: '--c:' + x.color, onclick: click(() => pick(x.id), 'pick') }, h('i', { html: heroFace(x.id) }), h('span', {}, x.name))));
  }
  function lobby(state) {
    const o = state.opts, mode = MODES[o.mode] ?? MODES.heist, n = people().length, total = fieldSize(o, n), map = mapFor(o, total), teams = mode.teams && state.seats, mine = state.seats?.[net.me?.id], per = Math.ceil(total / 2), host = (net.players ?? []).find((p) => p.isHost);
    const waiting = people().filter((p) => !state.seats?.[p.id]?.ready), ready = !!mine?.ready, target = o.mode === 'heist' ? (o.score === 'defeats' ? HEIST.defeats + ' defeats' : 'first to ' + HEIST.target[Math.min(4, per)]) : o.mode === 'showdown' ? 'best of 8 rounds' : o.mode === 'festival' ? 'four events' : 'round by round';
    const wish = bestMode(n), hint = net.online && o.mode !== wish && o.mode !== 'road' ? plural(n, 'friend') + '? Try ' + MODES[wish].name : crowdNote(n);
    const note = !net.online ? T.alone : waiting.length === 0 ? T.allReady : ready ? (waiting.length > 2 ? say(T.readyCount, { n: n - waiting.length, total: n }) : say(T.waitReady, { names: waiting.map((p) => p.name).join(' and ') })) : T.pickReady;
    return h('div.ar-lobby', { data: teams ? {} : { ffa: '' } },
      h('header', {}, h('button.ar-what', { type: 'button', onclick: click(() => sheet(true), 'open') }, h('i', { html: picture(o.mode, 'mode') }), h('div', {}, h('b', {}, mode.name), h('small', {}, [mode.teams ? per + 'v' + per : total + ' archers', getMap(map).name, target].join(' · '))), h('span', {}, boss() ? 'Change' : 'Details')),
        h('p.ar-crowd', { data: net.online && o.mode !== wish && o.mode !== 'road' && boss() ? { go: '' } : {}, onclick: () => boss() && net.online && o.mode !== wish && option('mode', wish) }, h('i', { html: icon('users') }), hint),
        h('div.ar-tools', {}, !net.online && btn('small', T.back, 'left', click(go.back, 'close')), net.online && btn('small', T.invite, 'users', click(go.friends)), teams && boss() && n > 1 && btn('small', T.shuffle, 'swap', click(() => act('shuffleTeams'))), btn('small.square', T.settings, 'list', click(settings, 'open'), { 'aria-label': T.settings }))),
      teams ? h('div.ar-sides', {}, side(0, state, n, per), h('div.ar-gapmid'), side(1, state, n, per))
        : h('div.ar-sides.all', {}, h('section.ar-team', {}, h('h3', {}, T.everyone), (net.players ?? []).map((p) => person(p, state.seats?.[p.id])), total > (net.players ?? []).length && h('p.ar-free', {}, h('i', { html: icon('bot') }), plural(total - net.players.length, 'bot') + ' will fill in'))),
      h('div.ar-picker', {}, heroLine(mine?.pick ?? 'fox'), heroStrip(mine?.pick)),
      h('footer', {}, btn('', T.warmup, 'target', click(go.hide, 'close'), { title: T.warmupHint }), h('p', {}, note),
        net.online && btn(ready ? 'on' : 'gold', ready ? T.ready : T.readyUp, 'check', click(() => act('ready', { ready: !ready }), 'ready')),
        boss() ? btn(net.online ? (waiting.length ? '' : 'gold') : 'gold', net.online && waiting.length > 1 ? T.startNow : T.start, 'play', click(() => act('start'), 'start')) : h('small', {}, say(T.waitHost, { name: host?.name ?? T.host }))));
  }

  // ---- match options: a sheet above the lobby -----------------------------------------------------------------------------
  function sheet(on) {
    S.sheet?.remove();
    S.sheet = null;
    if (!on) return void (S.sheetOpen = false);
    S.sheetOpen = true;
    const o = opts(), can = boss(), mode = MODES[o.mode] ?? MODES.heist, n = people().length, auto = mapFor({ ...o, map: 'auto' }, fieldSize(o, n));
    const seg = (key, use = (v) => v) => {
      const def = LOBBY.options.find((x) => x.key === key);
      return h('section', {}, h('h4', {}, def.label), h('div.ar-seg', {}, (def.values ?? [{ value: true, label: 'On' }, { value: false, label: 'Off' }]).filter(use).map((v) => h('button', { type: 'button', disabled: !can, 'aria-pressed': String(o[key] === v.value), onclick: click(() => option(key, v.value), 'pick') }, v.label))));
    };
    const maps = [{ id: 'auto', name: 'Best fit', text: 'Now: ' + getMap(auto).name }, ...mode.maps.map((id) => ({ id, name: getMap(id).name, text: getMap(id).text }))];
    S.sheet = h('div.ar-sheet', { onclick: (e) => e.target === S.sheet && (sound('close'), sheet(false)) }, h('div', {}, h('header', {}, h('h2', {}, T.options), !can && h('small', {}, T.hostOnly), btn('small.square', 'Close', 'x', click(() => sheet(false), 'close'), { 'aria-label': 'Close' })),
      h('div.ar-scroll', {},
        h('div.ar-cards', {}, MODE_IDS.filter((id) => !net.online || id !== 'road').map((id) => { const c = modeCard(id, o.mode === id); c.querySelector('small').textContent = MODES[id].text; c.querySelector('div').append(h('em', { data: bestMode(n) === id ? { best: '' } : {} }, best(id))); c.disabled = !can; return c; })),
        o.mode !== 'festival' && o.mode !== 'road' && h('section', {}, h('h4', {}, T.map), h('div.ar-cards.maps', {}, maps.map((m) => h('button.ar-mode', { type: 'button', disabled: !can, 'aria-pressed': String(o.map === m.id), onclick: click(() => option('map', m.id), 'pick') }, h('i', { html: picture(m.id === 'auto' ? auto : m.id, 'map') }), h('div', {}, h('b', {}, m.name), h('small', {}, m.text)))))),
        o.mode === 'festival' && h('p.ar-text', {}, 'Target Fair, Last Hat Standing, King of the Keep and the Royal Rumble. Hats you win stay on your head.'),
        o.mode === 'road' && h('ol.ar-road', {}, ROAD.map((r, i) => h('li', { data: { ...(i < profile.d.rivals.beaten ? { won: '' } : {}), ...(i === profile.d.rivals.beaten ? { now: '' } : {}) } }, h('i', { html: heroFace(r.hero) }), HERO[r.hero].name))),
        mode.teams && !mode.solo && seg('size'), o.mode !== 'road' && seg('level'), o.mode === 'heist' && seg('score'), o.mode !== 'road' && seg('decrees'),
        o.decrees && o.mode !== 'road' && h('p.ar-text', {}, 'Decrees: the king changes the rules now and then. ' + Object.values(DECREES).map((d) => d.name).join(', ') + '.')),
      h('footer', {}, btn('gold', 'Done', 'check', click(() => sheet(false), 'close')))));
    root.append(S.sheet);
  }

  // ---- countdown ----------------------------------------------------------------------------------------------------------
  function countdown(state) {
    const mode = MODES[state.opts.mode] ?? MODES.heist, team = state.seats?.[net.me?.id]?.team;
    return h('div.ar-soon', {}, h('div', {}, h('i', { html: picture(state.opts.mode, 'mode') }), h('div', {}, h('h2', {}, mode.name), h('p', {}, mode.text), mode.teams && (team === 0 || team === 1) && h('p.ar-myside', { data: { team } }, h('i', { html: crest(team) }), say(T.yourSide, { team: TEAMS[team].name })))), boss() && btn('small', T.cancel, 'x', click(() => act('cancel'), 'close')));
  }

  // ---- results --------------------------------------------------------------------------------------------------------------
  function results(state) {
    const r = state.results ?? {}, rows = r.rows ?? [], id = net.me?.id, label = rematchLabel(r, id), nameOf2 = (seat) => rows.find((x) => x.id === seat)?.name ?? '';
    const debt = (r.debt ?? []).find((d) => d.from === id), owed = (r.debt ?? []).filter((d) => d.to === id), sum = S.summary;
    const awards = [...(r.awards ?? [])].sort((a, b) => (b.player === id) - (a.player === id) || !!rows.find((x) => x.slot === a.slot)?.bot - !!rows.find((x) => x.slot === b.slot)?.bot);
    const list = S.details
      ? h('div.ar-table', {}, h('div', {}, h('span', {}, T.board.name), ...['hats', 'banked', 'robbed', 'saved', 'defeats', 'downs', 'heads'].map((k) => h('small', { data: { k } }, T.board[k]))), rows.map((x) => h('div', { data: x.id === id ? { me: '' } : {}, style: '--c:' + x.color }, h('span', {}, h('i', { html: heroFace(x.hero) }), x.name), ...['hats', 'banked', 'robbed', 'saved', 'defeats', 'downs', 'heads'].map((k) => h('b', { data: { k } }, String(x[k] ?? 0))))))
      : h('div.ar-awards', {}, awards.map((a, i) => {
        const x = rows.find((q) => q.slot === a.slot), def = AWARD[a.id];
        return def && x && h('div', { style: '--c:' + x.color + ';--i:' + i, data: x.id === id ? { me: '' } : {} }, h('i', { html: heroFace(x.hero) }), h('div', {}, h('small', {}, x.id === id ? T.you : x.name), h('b', {}, def.name), h('p', {}, say(def.line, { n: a.n }))));
      }));
    const line = debt?.to ? nameOf2(debt.to) + ' goes home with your ' + HATS[debt.k]?.name + '.' : owed.length ? 'You wear ' + (owed.length === 1 ? nameOf2(owed[0].from) + '’s ' + HATS[owed[0].k]?.name : plural(owed.length, 'stolen hat')) + ' until the next match.' : '';
    return h('div.ar-results', { data: { win: r.score && (r.win === 0 || r.win === 1) ? String(r.win) : 'x' } },
      h('header', {}, r.score && h('b', { data: { team: '0' } }, h('i', { html: crest(0) }), String(r.score[0])), h('div', {}, h('h2', {}, r.title ?? T.draw), h('p', {}, line || r.sub || '')), r.score && h('b', { data: { team: '1' } }, String(r.score[1]), h('i', { html: crest(1) }))),
      h('div.ar-podgap'),
      h('div.ar-lower', {}, list,
        h('div.ar-gain', {}, sum && h('div.ar-xp', {}, h('b', {}, say(T.xp, { n: sum.xp })), h('span', {}, say(T.level, { n: sum.after.level })), h('s', {}, h('u', { style: `--a:${sum.levels ? 0 : sum.before.need ? sum.before.into / sum.before.need : 1};--v:${sum.after.need ? sum.after.into / sum.after.need : 1}` })), sum.alone && h('small', {}, 'more with friends')),
          sum?.levels > 0 && h('p.ar-news', {}, h('i', { html: icon('up') }), say(T.levelUp, { n: sum.after.level }) + (LEVEL_GIFTS[sum.after.level] ? ' You get ' + LEVEL_GIFTS[sum.after.level] + '.' : '')),
          sum?.hats.map((x) => h('p.ar-news', {}, h('i', { html: hatIcon(HAT_INDEX[x]) }), say(T.gotHat, { hat: HATS[HAT_INDEX[x]].name }))), sum?.sewn.filter((x) => x.n < x.of).slice(0, 2).map((x) => h('p.ar-stitch', {}, h('i', { html: hatIcon(HAT_INDEX[x.hat]) }), h('span', {}, HATS[HAT_INDEX[x.hat]].name), h('em', {}, Array.from({ length: x.of }, (_, i) => h('u', { data: i < x.n ? { on: '' } : {} }))))), sum?.daily && h('p.ar-news', {}, h('i', { html: icon('star') }), 'Today’s goal done: ' + sum.daily.text)),
        h('footer', {}, btn('gold.big', label.text, label.kind === 'defend' ? 'shield' : label.kind === 'back' ? 'hat' : 'play', click(() => act('rematch', { vote: !state.votes?.[id] }), 'ready'), { 'aria-pressed': String(!!state.votes?.[id]) }), S.vote = h('p.ar-vote'), h('div.ar-row', {}, btn('small', S.details ? T.hideDetails : T.details, 'list', click(() => { S.details = !S.details; draw(true); })), boss() && btn('small', T.toLobby, 'home', click(() => act('toLobby'), 'close'))))));
  }

  // ---- drawing ----------------------------------------------------------------------------------------------------------------
  /** Everything a screen depends on. Drawn again only when this text changes, so hover, focus and scrolling survive. */
  function signature(name, state) {
    const players = (net.players ?? []).map((p) => [p.id, p.name, p.isBot, p.connected, p.isHost]), cast = (net.shared?.cast ?? []).map((c) => [c.id, c.hat, c.wear?.level]);
    if (name === 'title') return JSON.stringify([name, state?.opts, myHero(), profile.d.profile, profile.d.hats, profile.d.rivals, peek, profile.goal()]);
    if (name === 'lobby') return JSON.stringify([name, state?.opts, state?.seats, players, cast, net.isHost, net.online, profile.level]);
    if (name === 'countdown') return JSON.stringify([name, state?.opts, state?.seats?.[net.me?.id], net.isHost]);
    if (name === 'results') return JSON.stringify([name, state?.round, state?.votes?.[net.me?.id], S.details, S.summary, net.isHost, net.online]);
    return name;
  }
  function draw(force) {
    const state = lobbyState(), name = S.name;
    if (!name) return;
    const sig = signature(name, state);
    if (!force && sig === S.sig) return;
    const fresh = S.drawn !== name, keep = fresh ? null : [...root.querySelectorAll('[data-keep]')].map((n) => n.scrollLeft);
    S.sig = sig;
    S.drawn = name;
    const node = name === 'title' ? title() : name === 'lobby' ? lobby(state) : name === 'countdown' ? countdown(state) : results(state);
    if (fresh) node.classList.add('fresh');
    const scroll = root.querySelector('.ar-heroes')?.scrollLeft, body = root.firstElementChild?.scrollTop, tall = root.querySelector('.ar-lower,.ar-sides')?.scrollTop;
    fill(root, node);
    void keep;
    if (!fresh) {
      const strip = root.querySelector('.ar-heroes');
      if (strip && scroll) strip.scrollLeft = scroll;
      if (body) node.scrollTop = body;
      const l = root.querySelector('.ar-lower,.ar-sides');
      if (l && tall) l.scrollTop = tall;
    }
    if (S.sheetOpen) sheet(true);
  }

  return {
    root,
    /** @param {''|'title'|'lobby'|'countdown'|'results'} name */
    show(name) {
      if (name !== S.name) {
        S.name = name;
        S.sig = '';
        if (name !== 'lobby') sheet(false);
        if (name !== 'results') S.details = false;
        show(root, !!name);
        root.dataset.screen = name;
        if (!name) clear(root), (S.drawn = '');
      }
      draw();
    },
    draw,
    /** What the match brought: result of profile.finish(). */
    summary(sum) { S.summary = sum; draw(); },
    /** Clock and votes of the result screen, a few times a second. */
    tick(state) {
      if (S.name !== 'results' || !S.vote) return;
      const total = people().length, wish = people().filter((p) => state.votes?.[p.id]).length, left = Math.max(0, (state.endsAt - net.time()) / 1000);
      text(S.vote, !net.online ? 'Lobby in ' + clock(left) : wish ? say(T.votes, { n: wish, total }) + (wish * 2 > total ? ', starts in ' : ', lobby in ') + clock(left) : say(T.closing, { n: clock(left) }));
    },
    get sheetOpen() { return !!S.sheetOpen; },
    closeSheet: () => sheet(false),
    dispose: () => root.remove(),
  };
}

/** Key art, a gold bar, one line. Only until the first 5 MB are here. */
export function createLoading(layer) {
  let node = null, bar = null, label = null;
  return {
    get open() { return !!node; },
    set(part, note) {
      if (part === null || part === undefined) {
        if (!node) return;
        const old = node;
        node = null;
        old.dataset.off = '';
        setTimeout(() => old.remove(), 420);
        return;
      }
      if (!node) {
        bar = h('u');
        label = h('small', {}, TIPS_LOADING[Math.floor(Math.random() * TIPS_LOADING.length)]);
        node = h('div.ar-loading', {}, h('div.art'), h('div', {}, h('h1', {}, h('span', {}, T.title), h('em', {}, T.shout)), h('p', {}, T.tagline), h('s', {}, bar), label));
        layer.append(node);
      }
      cssVar(bar, '--v', Math.max(0.03, Math.min(1, part)).toFixed(3));
      if (note) text(label, note);
    },
  };
}
