// The interface: decides from frame.screen what is on the screen, turns input into actions and events into callouts.
// The parts live in hud.js, modes.js, markers.js, moments.js, hints.js, lobby.js, results.js, title.js and sheets.js. OWNER: ui.
import { createStage } from '../../../../shared/stage.js';
import { AWARDS, CARDS, COLORS, GARDENERS, ITEMS, LAWN, MOWERS, PICKS, TITLES } from '../content.js';
import { BEDS, SHOP } from '../content-garden.js';
import { ARENAS, GARDENS } from '../sim/arenas.js';
import { F, MOVERS } from '../protocol.js';
import { FEUD, RUMBLE } from '../tune.js';
import { START_LOOK } from '../profile.js';
import { T } from '../strings.js';
import { createControls } from './controls.js';
import { el, drawn, flag, picture, play, render, setCalm, style } from './dom.js';
import { createHints } from './hints.js';
import { createHud } from './hud.js';
import { icon } from './icons.js';
import { lobbyScreen } from './lobby.js';
import { createMarkers } from './markers.js';
import { createFeud, createGarden } from './modes.js';
import { createMoments } from './moments.js';
import { createNav } from './nav.js';
import { createPortraits } from './people.js';
import { resultsScreen, plan } from './results.js';
import { looksSheet, settingsSheet, TABLES } from './sheets.js';
import { titleScreen } from './title.js';
import { nick, paintOf, percent, short, teamOf } from './util.js';

const EMOTES = ['laugh', 'love', 'wow', 'cool', 'angry', 'sad', 'wink', 'dead'];

export function createUI(root, { game, client, view, sound, profile }) {
  const net = client.net, settings = profile.data.settings;
  const stage = createStage(root, {
    game, skin: 'comic', sound: sound.ui, art: { background: 'scene' },
    fonts: { display: { family: 'Lilita One', src: './fonts/lilita.woff2' }, body: { family: 'Nunito', src: './fonts/nunito-800.woff2' } },
    vars: { '--st-accent': '#ffd23a' },
  });
  const box = stage.root;
  box.classList.add('rm');
  const world = el('div', 'rm-world'), hudBox = el('div', 'rm-hud'), menus = el('div', 'rm-menus'), sheets = el('div', 'rm-sheets'), edge = el('div', 'edge');
  stage.layer('world').append(edge, world);
  stage.layer('hud').classList.add('rm-layer');
  stage.layer('hud').append(hudBox);
  stage.layer('screens').append(menus, sheets);

  let frame = null, screen = '', sheet = '', shownLook = null, dirty = true, drawnAt = 0, movedAt = -9, slim = false, moving = false, focused = true;
  let results = null, resultsAt = 0, gain = null, voted = -1, wanted = false, cheered = false, arrivedWorld = 0, said = new Set(), titleWanted = true, note = '', beat = 0, watching = '', leftSeen = '', lookTimer = 0;

  const input = createControls(view.canvas, stage.layer('world'));
  const nav = createNav({
    host: stage.layer('screens'), sound: sound.ui,
    active: () => (sheet ? 'menu' : screen === 'title' || screen === 'results' ? 'menu' : screen === 'lobby' ? 'drive' : ''),
    first: () => sheets.querySelector('[data-modal] .picker button, [data-modal] .set') ?? menus.querySelector('#rm-play, #rm-again, #rm-start'),
    main: () => (sheet ? closeSheet() : menus.querySelector('#rm-play, #rm-again, #rm-start')?.click()),
    back: () => {
      if (sheet) return closeSheet(), true;
      if (screen === 'lobby' && isSolo()) return toTitle(), true;
      return false;
    },
  });
  const moments = createMoments(world, { calm: () => !settings.motion });
  const hud = createHud(hudBox, { client, input, sound, moments });
  const markers = createMarkers(world, { view, client, settings });
  const feud = createFeud(hudBox, { client, input, sound, toast });
  const garden = createGarden(hudBox, hud.top, { client, input, sound, toast });
  const hints = createHints(world, { profile, input, moments });
  const gear = el('button', 'btn white gear', drawn(icon('gear')));
  gear.setAttribute('aria-label', T.settings);
  hudBox.append(gear);
  input.attach(gear, 'gear');
  const note2 = el('div', 'watching');
  note2.hidden = true;
  world.append(note2);
  const portrait = createPortraits(view);
  stage.emotes({ onEmote: (e) => emote(EMOTES.indexOf(e?.id ?? e)), key: 'KeyT', button: false });

  const isSolo = () => !!frame && frame.link === 'solo';
  const inkable = (e) => (typeof e === 'string' ? e : e?.message) || T.oops;
  function toast(e) {
    stage.toast(inkable(e), { icon: 'info' });
    sound.ui('deny');
  }
  const act = (name, data) => client.act(name, data).catch((e) => toast(e)).finally(() => (dirty = true));
  function emote(id) {
    if (id >= 0) client.act('emote', { id }).catch(() => {});
  }
  const look = () => profile.data.look;

  // ---- settings and looks -------------------------------------------------------------------------------------------
  function applySettings() {
    setCalm(!settings.motion);
    flag(box, 'data-calm', !settings.motion);
    flag(box, 'data-patterns', settings.patterns);
    flag(box, 'data-left', settings.left);
    input.mirror(settings.left);
    dirty = true;
  }
  function openSheet(name) {
    sheet = name;
    shownLook = [...look()];
    sound.ui('open');
    input.enabled(false);
    dirty = true;
  }
  function closeSheet() {
    if (!sheet) return;
    sheet = '';
    sound.ui('close');
    input.enabled(true);
    dirty = true;
  }
  /** Locked things may be looked at, only free ones are worn. */
  function changeLook(slot, by) {
    const list = TABLES[slot], next = (shownLook ?? [...look()]).slice();
    next[slot] = (next[slot] + by + list.length) % list.length;
    shownLook = next;
    if (profile.has({ level: list[next[slot]].level ?? 1 })) wear(slot, next[slot]);
    if (slot === 4) sound.ui('horn' + next[slot]);
    dirty = true;
  }
  function wear(slot, index) {
    const next = [...look()];
    if (next[slot] === index) return;
    next[slot] = index;
    profile.save({ look: next });
    clearTimeout(lookTimer);
    lookTimer = setTimeout(() => client.act('look', { look: look() }).catch(() => {}), 120);
    dirty = true;
  }

  // ---- from screen to screen ----------------------------------------------------------------------------------------
  function toTitle() {
    if (!isSolo()) return;
    sound.ui('close');
    titleWanted = true;
    if (frame.lobby?.phase !== 'lobby') client.act('toLobby').catch(() => {});
    client.title(true);
    dirty = true;
  }
  async function begin(mode) {
    titleWanted = false;
    client.title(false);
    try {
      if (frame?.lobby?.phase && frame.lobby.phase !== 'lobby') await client.act('toLobby');
      if (mode && frame?.lobby?.opts?.mode !== mode) await client.act('option', { key: 'mode', value: mode });
      await client.act('start');
    } catch (e) {
      toast(e);
    }
    dirty = true;
  }
  const leave = () => {
    closeSheet();
    if (isSolo()) return toTitle();
    act('toLobby');
  };

  function drawMenus() {
    dirty = false;
    drawnAt = performance.now();
    const f = frame;
    if (!f) return;
    const mine = f.mowers[f.me]?.info ?? f.shared.slots?.[f.me], color = mine?.color ?? 0;
    let body = null;
    if (screen === 'title')
      body = titleScreen({
        progress: profile.progress, note,
        onPlay: () => begin('rumble'), onGarden: () => begin('garden'), onFriends: () => stage.openRoom(),
        onCustom: () => ((titleWanted = false), client.title(false), sound.ui('open')), onLooks: () => openSheet('looks'), onSettings: () => openSheet('settings'),
      });
    else if (screen === 'lobby' && f.lobby)
      body = lobbyScreen({
        frame: f, players: net.players ?? [], me: net.me?.id ?? Object.keys(f.lobby.seats)[0], host: net.isHost || isSolo(), solo: isSolo(), slim, portrait, look: look(), act,
        onInvite: () => stage.openRoom(), onLooks: () => openSheet('looks'), onSettings: () => openSheet('settings'), onBack: toTitle,
        onLook: wear, onOpen: () => ((movedAt = -9), (slim = false), (dirty = true)), onEmote: wheel,
      });
    else if (screen === 'results' && results)
      body = resultsScreen({
        frame: f, results, age: (performance.now() - resultsAt) / 1000, left: (f.lobby.endsAt - net.time()) / 1000, solo: isSolo(), host: net.isHost, portrait, gain, voted, wanted,
        onVote: (i) => ((voted = i), sound.ui('pick'), act('vote', { arena: i })),
        onAgain: () => ((wanted = !wanted), sound.ui('ready'), act('rematch', { vote: wanted }), (dirty = true)),
        onLobby: () => (isSolo() ? toTitle() : act('toLobby')), onLooks: () => openSheet('looks'),
      });
    render(menus, body);
    render(sheets,
      sheet === 'looks' ? looksSheet({ look: shownLook, progress: profile.progress, color, portrait, onMove: changeLook, onClose: closeSheet }) : null,
      sheet === 'settings' ? settingsSheet({
        settings, onClose: closeSheet, onToggle: (k) => (profile.save({ settings: { [k]: !settings[k] } }), sound.ui('tap'), applySettings()),
        keys: input.device === 'touch' ? null : [['WASD', 'drive'], [input.hint('boost'), 'boost'], [input.hint('item'), 'item'], [input.hint('honk'), 'honk'], ['T', 'emotes']],
        note: profile.status === 'off' ? T.notSaved : '',
        onLeave: (screen === 'play' || screen === 'countdown') && isSolo() ? leave : null, leaveLabel: T.menu,
      }) : null);
  }
  const wheel = () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT', key: 't', bubbles: true }));
  };

  function enter(next, f) {
    const before = screen;
    screen = next;
    dirty = true;
    flag(box, 'data-view', next);
    nav.leave();
    hints.hide();
    if (next !== 'play') hud.reset();
    if (next !== 'results') {
      results = gain = null;
      voted = -1;
      wanted = cheered = false;
    }
    if (next === 'title' || next === 'lobby') {
      moments.clear();
      said = new Set();
    }
    if (next === 'lobby' && before !== 'title' && !isSolo()) moments.arrive({ key: 'lobby', title: youAre(f), color: colorOf(f), sub: T.practice, ms: 2600 });
    if (next === 'countdown') moments.clear(), arrive(f);
    if (next === 'play' && before === 'countdown') {
      moments.arrive(null);
      if (f.t < 1.2) moments.count(T.mow), sound.ui('mow');
    }
    if (next === 'play' && before !== 'countdown') lateArrival(f);
    if (next === 'results') {
      results = f.lobby.results;
      moments.clear();
      closeSheet();
      const showFor = 16, left = (f.lobby.endsAt - net.time()) / 1000;
      resultsAt = performance.now() - Math.max(0, Math.min(showFor, showFor - left)) * 1000;
      if (results)
        gain = profile.finish({ results, slot: f.me, id: f.shared.world?.id ?? 0, at: f.lobby.endsAt, arena: f.shared.world?.arena, feud: f.mode === 'feud' ? f.shared.mode : null });
      if (gain) for (const u of gain.unlocked) said.add('u' + u.item.id);
    }
  }
  const mineOf = (f) => f.mowers[f.me];
  const paint = (f) => paintOf(f.mode, mineOf(f)?.info ?? f.shared.slots?.[f.me]);
  const colorOf = (f) => (f.me >= 0 ? paint(f).tip : '#ffd23a');
  const youAre = (f) => (f.me < 0 ? T.nextRound : f.mode === 'feud' ? teamOf(mineOf(f)?.info.team === 1 ? 1 : 0).name.toUpperCase() : T.youAre(paint(f).word));
  const placeOf = (f) => (ARENAS[f.shared.world?.arena] ?? GARDENS[f.shared.world?.arena])?.name ?? '';
  function arrive(f) {
    arrivedWorld = f.worldId;
    const round = f.mode === 'feud' ? ', ' + T.feud.round(f.shared.mode?.round ?? 1) : '';
    moments.arrive({ key: 'c' + f.worldId + round, title: youAre(f), color: colorOf(f), place: placeOf(f) + round, icon: { rumble: 'crown', feud: 'fence', garden: 'flower' }[f.mode], sub: f.mode === 'garden' ? T.together : f.mode === 'feud' ? T.defend(paint(f).word) : T.paint(paint(f).word) });
  }
  /** The match was already running when this page came in. */
  function lateArrival(f) {
    if (arrivedWorld === f.worldId || f.me < 0) return;
    arrivedWorld = f.worldId;
    const m = mineOf(f);
    if (!m || f.t < 3) return;
    const sub = f.mode === 'garden' ? T.joinedGarden : T.tookOver(watching, percent(f.share[m.value]), m.bales);
    moments.arrive({ key: 'late' + f.worldId, title: youAre(f), color: colorOf(f), place: placeOf(f), icon: 'mower', sub, ms: 3400 });
    sound.ui('join');
  }

  // ---- events to callouts and feed, DESIGN 6.8 ----------------------------------------------------------------------
  const who = (f, slot) => {
    const m = f.mowers[slot]?.info ?? f.shared.slots?.[slot];
    return { name: slot === f.me ? T.you : nick(m), color: m ? paintOf(f.mode, m).tip : '#fff' };
  };
  const nameOf = (f, slot) => nick(f.mowers[slot]?.info ?? f.shared.slots?.[slot]).toUpperCase();
  const spot = (x, z, y = 1) => view.project(x, y, z);
  const C = T.call;
  const EVENTS = {
    loop(e, f) {
      const gain = Math.round((e.count / Math.max(1, f.arena.mowable)) * 100), p = spot(e.x, e.z);
      if (e.me && gain >= 1) moments.call(C.loop, { sub: '+' + gain + '%', tone: 'rainbow', level: 1, icon: 'loop' });
      else if (e.me) moments.pop(p.x, p.y, C.loop, { tone: 'good' });
      else if (gain >= 3) moments.feed([who(f, e.slot), { icon: 'loop' }, T.feed.loop(gain)]);
    },
    looped(e, f) {
      if (e.me && e.slot === f.me) moments.call(C.looped(nameOf(f, e.by)), { tone: 'bad', level: 1 });
    },
    ram(e, f) {
      const p = spot(e.x, e.z, 1.6);
      if (e.by === f.me && e.lost > 0) {
        const revenge = mineOf(f)?.info.revenge === e.to && !said.has('rev' + e.to);
        if (revenge) said.add('rev' + e.to), moments.call(C.revenge, { sub: T.bales(e.lost) + ' from ' + nick(f.mowers[e.to]?.info), tone: 'gold', level: 2, icon: 'revenge' });
        else if (e.rear) moments.call(C.rear, { sub: T.bales(e.lost), tone: 'gold', level: 1 });
        else moments.pop(p.x, p.y, C.rammed(nick(f.mowers[e.to]?.info)), { tone: 'gold', big: e.lost >= 4 });
      } else if (e.to === f.me && e.lost > 0) {
        moments.call(e.rear ? C.rear : C.robbed(nameOf(f, e.by)), { sub: T.lost(e.lost), tone: 'bad', level: 1 });
        hurt();
      } else if (e.lost >= 6) moments.feed([who(f, e.by), T.feed.robbed, who(f, e.to), { icon: 'pack' }]);
    },
    clang(e, f) {
      if (e.me && f.time - (clangAt ?? -9) > 1.5) (clangAt = f.time), moments.call(C.clang, { level: 0, tone: 'white' });
    },
    blocked(e, f) {
      if (e.by === f.me) moments.pop(spot(e.x, e.z, 1.6).x, spot(e.x, e.z, 1.6).y, C.blocked, { tone: 'info' });
    },
    sold(e, f) {
      if (!e.me) return;
      const m = mineOf(f), p = m ? spot(m.x, m.z, view.top(m.slot)) : null;
      if (p && !p.behind) moments.pop(p.x, p.y, '+' + e.coins, { tone: 'gold', icon: 'coin', big: e.coins >= 60 }), hud.fly(Math.ceil(e.count / 2), p.x, p.y);
    },
    take(e) {
      const p = spot(e.x, e.z);
      if (e.me) moments.pop(p.x, p.y, '+' + e.count, { tone: e.gold ? 'gold' : 'white', icon: 'pack' });
    },
    item(e, f) {
      if (!e.me) return;
      const it = ITEMS[e.item], p = spot(e.x, e.z, 2.4);
      moments.pop(p.x, p.y, it.name, { tone: it.color, big: true });
      if (!said.has('i' + it.id)) said.add('i' + it.id), stage.toast(it.text, { icon: null, ms: 2600, tone: it.color });
    },
    use(e, f) {
      if (e.me && ITEMS[e.item]?.id === 'cash') moments.call(ITEMS[e.item].name, { tone: 'gold', level: 0 });
      if (e.to === f.me && ITEMS[e.item]?.id === 'goose') moments.call(C.hunted, { tone: 'bad', level: 2, icon: 'goose' });
    },
    blast(e, f) {
      const p = spot(e.x, e.z, 1.4);
      if (!p.behind) moments.pop(p.x, p.y, C.boom, { tone: '#ff8a3d', big: true });
    },
    fire(e, f) {
      if (!e.me) moments.feed([who(f, e.slot), { icon: 'flame' }, T.combo[3]], { tone: '#ff8a1f' });
    },
    frenzy(e, f) {
      if (!e.on) return;
      if (e.me) moments.call(T.frenzy, { tone: 'rainbow', level: 2, icon: 'flame' });
      else moments.feed([who(f, e.slot), { icon: 'rainbow' }, T.feed.frenzy]);
    },
    boost(e) {
      if (!e.me) return;
      hud.kick();
      if (e.rocket) moments.call(C.rocket, { tone: 'rainbow', level: 1 });
    },
    gold(e) {
      if (e.state === 0) moments.call(C.goldSoon, { tone: 'gold', level: 0, icon: 'star' });
      if (e.state === 1) moments.call(C.golden, { tone: 'gold', level: 1, icon: 'star' });
    },
    rent(e, f) {
      const mine = e.coins?.[f.me];
      moments.call(C.rent, { sub: mine ? '+' + mine : '', tone: 'gold', level: 2, icon: 'coins' });
    },
    goose(e, f) {
      if (e.state === 0 && e.to !== f.me) moments.feed([{ icon: 'goose' }, 'HONK!'], { tone: '#fff' });
      if (e.state <= 1 && e.to === f.me) moments.call(e.state ? C.passed : C.hunted, { tone: 'bad', level: 2, icon: 'goose' });
      else if (e.state === 1 && e.by >= 0) moments.feed([who(f, e.by), T.feed.passed, who(f, e.to), { icon: 'goose' }], { me: e.by === f.me });
      if (e.state === 2) e.to === f.me ? (moments.call(C.bitten, { tone: 'bad', level: 2, icon: 'goose' }), hurt()) : moments.feed([{ icon: 'goose' }, who(f, e.to), T.feed.bitten]);
      if (e.state === 3) moments.call(C.egg, { tone: 'gold', level: 1, icon: 'egg' });
    },
    rush() {
      moments.call(C.rush, { sub: T.call.rushSub, tone: 'rainbow', level: 2, ms: 1700, icon: 'rainbow' });
    },
    arena(e) {
      const text = C.arena[e.name] ?? C.arena[String(e.name).replace(/s$/, '')];
      if (text && !e.state) moments.call(text[0], { sub: text[1], tone: 'info', level: 1, ms: 1500 });
    },
    whistle(e, f) {
      if (f.mode !== 'garden') moments.call(C.whistle, { tone: 'white', level: 2 });
    },
    auto(e, f) {
      if (e.me && e.on) stage.toast(T.autopilot, { icon: null });
      else if (e.on && f.shared.slots?.[e.slot]?.seat) moments.feed([who(f, e.slot), T.feed.auto]);
    },
    seat(e, f) {
      if (e.me) return;
      moments.feed([who(f, e.slot), [T.feed.joined, T.feed.took, T.feed.left][e.how] ?? '']);
    },
    emote(e, f) {
      const m = f.mowers[e.slot];
      if (!m) return;
      const p = spot(m.x, m.z, view.top(e.slot) + 0.6), art = stage.emote(EMOTES[e.id]);
      if (art && !p.behind) stage.bubble(p.x, p.y, art, { id: 'e' + e.slot, ms: 2200, color: paintOf(f.mode, m.info).tip });
      sound.ui('emote');
    },
    // Neighbour Feud
    fence() {
      moments.call(C.fence, { tone: 'gold', level: 2, icon: 'fence' });
    },
    draft(e, f) {
      feud.event(e, f);
      const card = CARDS[e.card] ?? CARDS.find((c) => c.id === e.card);
      if (card && e.team >= 0) moments.feed([{ name: teamOf(e.team).name, color: teamOf(e.team).tip }, { icon: card.icon }, card.name]);
    },
    sweep(e, f) {
      const mine = mineOf(f)?.info.team === e.team;
      moments.call(C.sweep, { sub: teamOf(e.team).name, tone: mine ? 'gold' : 'bad', level: 2 });
    },
    round(e) {
      moments.call(e.winner >= 0 ? T.feud.won(teamOf(e.winner).name).toUpperCase() : T.feud.draw.toUpperCase(), { tone: e.winner >= 0 ? teamOf(e.winner).tip : 'white', level: 2, ms: 2200, icon: 'trophy' });
    },
    // Big Garden
    gate(e, f) {
      garden.event(e, f);
      const bed = BEDS[e.bed] ?? BEDS[e.bed - 1];
      if (bed) moments.call(C.gate(bed.name), { tone: 'rainbow', level: 2, ms: 1700, icon: 'gate' });
    },
    buy(e, f) {
      garden.event(e, f);
      const s = SHOP[e.id] ?? SHOP.find((q) => q.id === e.id);
      if (s) moments.feed(e.slot >= 0 && f.mowers[e.slot] ? [who(f, e.slot), T.feed.bought, { icon: s.icon }, s.name + ' ' + e.level] : [T.feed.upgrade, { icon: s.icon }, s.name], { tone: s.color });
      if (s && !e.me) moments.call(s.name.toUpperCase() + ' ' + T.crew.level(e.level).toUpperCase(), { tone: s.color, level: 0, icon: s.icon });
    },
    mole(e, f) {
      if (e.state === 1) moments.call(C.moleRob, { tone: 'bad', level: 1, icon: 'mole' });
      if (e.state === 3) e.me ? moments.call(C.caught, { tone: 'gold', level: 1, icon: 'mole' }) : e.slot >= 0 && moments.feed([who(f, e.slot), T.feed.mole]);
    },
    weed(e) {
      if (e.state === 0) moments.call(C.weed, { tone: '#c98bff', level: 1, icon: 'weed' });
      if (e.state === 2) moments.call(C.popped.replace('BRAMBLE', 'WEED'), { tone: 'good', level: 1, icon: 'weed' });
    },
    bramble(e) {
      if (e.state === 0) moments.call(C.bramble, { tone: 'bad', level: 2, ms: 1800 });
      if (e.state === 2) moments.call(C.sneeze, { tone: 'info', level: 2 });
      if (e.state === 3) moments.call(C.popped, { tone: 'rainbow', level: 2, ms: 1700 });
    },
    rope(e, f) {
      if (e.state === 2 && (e.a === f.me || e.b === f.me || e.me)) moments.call(C.twang, { tone: 'gold', level: 1 });
    },
    tough(e) {
      if (!e.me) return;
      const p = spot(e.x, e.z, 1.8);
      moments.pop(p.x, p.y, C.power, { tone: 'bad', icon: 'lock' });
    },
    clock(e) {
      if (e.seconds > 0) moments.call(C.time(Math.round(e.seconds)), { tone: 'good', level: 0, icon: 'clock' });
    },
    star(e) {
      moments.call(C.star, { tone: 'gold', level: 1, icon: 'star' });
    },
  };
  let clangAt = -9;
  const hurt = () => play(edge, [{ opacity: 1 }, { opacity: 0 }], 420);

  // ---- every frame --------------------------------------------------------------------------------------------------
  /** Where the mouse points, seen from the own mower. */
  function pointed(f) {
    const p = f.pointer, m = frame && mineOf(frame);
    if (!p?.down || p.type === 'touch' || !m) return null;
    const at = view.project(m.x, 0.6, m.z), dx = p.x - at.x, dy = (p.y - at.y) * 1.15, d = Math.hypot(dx, dy);
    const mag = Math.min(1, Math.max(0, (d - 14) / 70));
    return mag ? { x: (dx / d) * mag, z: (dy / d) * mag } : { x: 0, z: 0 };
  }
  function poll(dt) {
    const usedByMenu = nav.poll(dt), f = input.poll(dt);
    if (sheet || !frame) return void client.steer(0, 0);
    const drives = (screen === 'play' || screen === 'lobby' || screen === 'countdown') && !(screen === 'lobby' && nav.active);
    let x = 0, z = 0;
    if (drives && focused) {
      const mouse = pointed(f);
      x = mouse ? mouse.x : f.move.x;
      z = mouse ? mouse.z : f.move.y;
    }
    moving = Math.hypot(x, z) > 0.2;
    if (moving) movedAt = frame.time;
    client.steer(x, z);
    if (f.pressed('gear')) return openSheet('settings');
    if (!drives || usedByMenu) return;
    if (f.pressed('boost')) mineOf(frame)?.charges > 0 || screen !== 'play' ? client.boost() : (hud.nope('boost'), sound.ui('deny'));
    if (f.pressed('honk')) client.honk();
    if (screen !== 'play') return;
    if (f.pressed('item')) mineOf(frame)?.item ? client.item() : hud.nope('item');
    ['left', 'right', 'third', 'four', 'five'].forEach((name, k) => {
      if (!f.pressed(name)) return;
      if (garden.open) garden.buy(k, frame);
      else if (feud.open) feud.choose(k, frame);
      else if (k < 2) hud.choose(k);
    });
    for (let k = 0; k < 5; k++) if (f.pressed('buy' + (k + 1))) garden.buy(k, frame);
  }

  function drawFrame(f) {
    frame = f;
    f.viewWidth = box.clientWidth;
    f.viewHeight = box.clientHeight;
    f.hush = f.mode === 'rumble' && f.screen === 'play' && f.left <= RUMBLE.rushFor;
    if (f.link === 'solo' && titleWanted !== (f.screen === 'title') && (f.screen === 'title' || f.screen === 'lobby')) client.title(titleWanted);
    if (f.link !== 'solo') titleWanted = true;
    if (f.screen !== screen) enter(f.screen, f);
    if (f.screen === 'lobby') {
      const now = f.time - movedAt < 1.1;
      if (now !== slim) (slim = now), (dirty = true);
      watching = '';
    } else if (f.screen === 'countdown') {
      if (arrivedWorld !== f.worldId) arrive(f);
      const n = Math.ceil(f.startsIn);
      if (n >= 1 && n <= 3) {
        moments.count(n);
        if (beat !== n) (beat = n), sound.ui('count' + n);
      }
    } else if (f.screen === 'play') {
      const last = Math.ceil(f.left);
      if (f.left > 0 && last <= 5 && f.mode !== 'garden') moments.count(last, { faint: true, tone: last <= 3 ? 'bad' : 'white' });
      if (last !== beat) {
        beat = last;
        if (last > 0 && last <= 10) sound.ui(last <= 3 ? 'late' : 'tick');
      }
    }
    // The page of a late joiner sees the seat change: remember who drove before.
    if (f.me >= 0) {
      const info = f.shared.slots?.[f.me];
      if (info && !info.seat) watching = nick(info);
    }
    const playing = f.screen === 'play' || f.screen === 'countdown', m = mineOf(f);
    hud.top.hidden = !playing;
    gear.hidden = !playing;
    hud.pads.hidden = !(playing || f.screen === 'lobby') || f.me < 0 || (f.screen === 'lobby' && !slim && box.dataset.form !== 'wide');
    if (!hud.pads.hidden) hud.buttons(f, true);
    if (playing) hud.frame(f);
    feud.frame(f);
    garden.frame(f);
    hints.frame(f, { moving });
    const spectator = f.me < 0 && playing;
    note2.hidden = !spectator;
    if (spectator) {
      const name = T.watching(short(f.mowers[f.view]?.info.name ?? '', 14));
      if (note2.__name !== name) note2.replaceChildren(drawn(icon('eye')), el('b', '', (note2.__name = name)), el('small', '', T.nextRound));
    }
    const r = stage.safe, u = stage.unit, shape = box.dataset.form, topRoom = playing ? (shape === 'tall' ? 118 : 74) * u : 60 * u, low = shape === 'tall' ? 176 * u : 24 * u, side = shape === 'tall' ? 0 : 150 * u;
    markers.frame(f, { x: r.x + side, y: r.y + topRoom, w: r.width - 2 * side, h: r.height - topRoom - low }, { playing, garden: { goal: garden.target } });
    flag(edge, 'data-hunted', !!(m && f.screen === 'play' && m.flags & F.HUNTED));
    flag(edge, 'data-frenzy', !!(m && f.screen === 'play' && m.flags & F.FRENZY));
    if (f.screen === 'results' && results) {
      const age = (performance.now() - resultsAt) / 1000, show = plan(results.rows, results.mode);
      if (!cheered && age >= show.done) {
        cheered = true;
        const won = results.winners?.includes(f.me) || (results.mode === 'garden' && results.stars > 0);
        sound.ui(results.mode === 'garden' ? (results.stars ? 'jingleWin' : 'jingleLast') : won ? 'jingleWin' : results.rows.at(-1)?.slot === f.me && results.rows.length > 2 ? 'jingleLast' : 'jinglePodium');
        if (settings.motion && age < show.done + 2) stage.confetti({ colors: results.winners?.length ? results.winners.map((s) => LAWN[f.shared.slots?.[s]?.color ?? 0].tip).concat('#ffffff', '#ffd23a') : undefined, count: won ? 130 : 60 });
      }
      results.rows.forEach((q, i) => {
        if (age >= show.at[i] && !said.has('r' + i) && age < show.at[i] + 1.5) said.add('r' + i), sound.ui(i ? 'row' : 'rowLast');
      });
      if (age < show.next + 1 || performance.now() - drawnAt > 250) dirty = true;
      if (f.lobby.results && f.lobby.results !== results) results = f.lobby.results;
    }
    if (dirty || (performance.now() - drawnAt > 500 && (screen === 'lobby' || screen === 'title'))) drawMenus();
  }

  // ---- once ---------------------------------------------------------------------------------------------------------
  applySettings();
  const offProfile = profile.on((what) => {
    if (what === 'off') stage.toast(T.notSaved, { icon: 'info', ms: 4000 });
    applySettings();
  });
  client.title(true);
  void [AWARDS, COLORS, GARDENERS, MOWERS, PICKS, TITLES, MOVERS, FEUD, START_LOOK, picture, style];

  return {
    poll,
    frame: drawFrame,
    event(e, f) {
      if (f.screen === 'title') return;
      hints.event(e, f);
      EVENTS[e.type]?.(e, f);
    },
    refresh() {
      dirty = true;
      if (net.leaveReason === 'host_timeout' && leftSeen !== 'host') (leftSeen = 'host'), (note = T.hostLeft), stage.toast(T.hostLeft, { icon: 'info', ms: 6000 });
      if (net.phase === 'live') (leftSeen = ''), (note = '');
    },
    loading: (part, label) => stage.loading(part, label),
    viewport(v) {
      stage.viewport(v);
      input.viewport(v);
      hud.relayout();
      dirty = true;
    },
    focus(on) {
      focused = on;
      input.focus(on);
      if (!on) client.steer(0, 0), profile.flush();
    },
    /** For tests and the demo page */
    debug: { openSheet, closeSheet, moments, stage, input, redraw: () => (dirty = true), results: (age) => ((resultsAt = performance.now() - age * 1000), (dirty = true)) },
    dispose() {
      offProfile();
      profile.dispose();
      nav.dispose();
      input.dispose();
      stage.dispose();
    },
  };
}
