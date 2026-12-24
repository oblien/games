// menu.js: every screen that is not the fight itself, as DOM over the canvas (styles: ui.css, classes .m-).
// Title, main menu, offline and online setup, lobby, the deploy screen with the gunsmith, pause, settings,
// the end of a round, credits, errors. The screens are panes of glass over the live map (menuscene.js draws
// the picture, the blur under each .m-glass pane, light and grain); intro.js plays the way in; previews.js
// the map cards' moving pictures; weaponart.js (handed in with setArt) the weapons' pictures and turntable.
// The gunsmith reads sim/weapons.js itself (wp_slotsFor, wp_fitted, wp_withPart...): every weapon and part
// of the table appears by itself. Everything else comes in through deps and the calls below.
//
// Exported API
//   registerScreen(id, def) -> unregister()      the same as menu.registerScreen; works before createMenu too
//     A screen of another module: an entry on the main menu (its icon, label and hint, between Create custom match and
//     Settings) that opens a rack in this file's style, titled with the label, with Back in its foot.
//     id      the screen's name: a-z, 0-9 and '-' ('leaderboard'). menu.show(id) opens it as well. The menu's own
//             names are refused, and registering an id again replaces the first.
//     def     { label, hint?, icon?, render(el, api) }
//       label   the entry's text and the screen's title ('Leaderboard')
//       hint    the small line under the entry ('The best players this week')
//       icon    an SVG string: a whole <svg>, or the inside of one drawn on a 24 x 24 box (viewBox 0 0 24 24).
//               It is drawn in the menu's line: currentColor, 1.75 wide, round ends (class m-ico; classes dot
//               and sl fill a shape). Without one the entry gets a plain square.
//       render(el, api)  fills el, the screen's body (emptied first), every time the screen opens. It may
//               return a function, called when the screen closes. Controls in el work with the keys, the pad
//               and the pointer like the menu's own when they are <button>, <input> or [tabindex="0"]; the
//               first one gets the focus. The menu's classes give them its look: m-btn, m-play, m-item, m-h2,
//               m-note, m-lede, m-scroll (a scrolling column), m-ico (a picture). A row of people's own words
//               (names) takes data-name="1", so recordings mask it.
//               It may also return { close, back }: back() then answers Esc and B instead of the way to the main menu.
//       hint    may be a function: asked again whenever the main menu opens
//       top     true: the entry stands first and large, with the ways to play
//       order   where its entry stands among the other modules' (0); lower is higher
//       hidden  true: no entry; the screen opens by menu.show(id) only
//       bare    a class name: no rack; render fills the whole screen, over the darkened picture
//       a control with data-first takes the focus when the screen opens
//       api   { back(), setTitle(text), setStatus(text), toast(text, ms), foot(node) }
//               foot(node)       puts a control at the right end of the screen's foot
//               back()           closes the screen to the main menu (Esc and the pad's B do the same)
//               setTitle(text)   the title in the screen's head (the label until then)
//               setStatus(text)  the small readout right of the title
//   createMenu(root, deps) -> menu
//     root   the element the menus fill (#menu). If it already holds the boot screen (index.html draws it before
//            any script runs) that element is adopted, and the menu starts on 'boot'.
//     deps   { settings, input, mb, audio, catalog, maps, onlineAvailable, version, titleHold?, scene? }
//       settings   from settings.js: get, set, onChange, stats (may be null: nothing is saved)
//       input      from input.js: binds, rebind, resetBinds, captureNext, isTouch, device (may be null)
//       mb         MB from mb.js: viewer, onViewer, soundOn, setSound, onSound, build (may be null)
//       audio      may be null; audio.ui(name) when it has it ('hover', 'click', 'back', 'whoosh', 'intro_hit',
//                  'intro_swell'), else played: 'ui_hover', 'ui_click', 'ui_back', 'ui_deploy', 'ui_error'
//       scene      menuscene.js object (may be null: the menus then stand on the bare picture)
//       catalog    { weapons, parts, armour, supply }: plain data of the weapon table
//         weapons  [{ id, name, kind, slot: 'main' | 'second', cost, defaultParts: [partId], model?, type?,
//                     damage, pellets, firerate (s a shot), range, pen, kickV, kickH, recoil, spread, adsSpeed,
//                     reloadSpeed, mobility, clip, calibre?, muzzle? }]   range and mobility in cm or in m (cm/s or m/s)
//         parts    [{ id, place: 'sight' | 'foregrip' | ..., cost, name?, desc?, scope?, aimSpeed?, mobility?,
//                     recoil?, kick?, spread?, reload?, clip? }]           missing names come from the spec's list
//         armour   [{ name, cost, health, pace, desc? }]                  index = armour level
//         supply   { start, most, perKill }
//       maps       [{ id, name, blurb, players }]
//       onlineAvailable   false: the online screen says so and offers offline play
//       version    text for the corner of the main menu
//       titleHold  optional: seconds the title waits after its reveal (tune.json's title_hold_seconds), at most 1:
//                  unattended, the reveal, the hold and the power-on together stay under 4 s
//       bindLabel  optional: input.js's bindLabel(code) -> text for the keys list (a plain table is used without it)
//       settingSpec  optional: settings.js's settingSpec(key), for the sliders' real limits (the documented
//                  ranges are used without it). A setting that settings.all() does not list gets no control.
//
//   menu.show(screen, data?)   screens and their data:
//       'boot'      { p, text }                      as setProgress
//       'title'                                       any key, click or the hold time: 'titleDone', then 'main'
//       'main'
//       'offline'
//       'online'                                      the list of matches (setRooms fills it), Create match, Join match
//       'create'                                      the form for a match of one's own
//       'join'      { room }                          the password of a locked room (from the list or a link)
//       <id>                                          a screen of registerScreen
//       'lobby'     { refusal? }                     refusal: a sentence to show; the rest comes from setLobby
//       'deploy'    info as setDeploy                opens on the bar (no armoury page)
//       'pause'     { online? }                      online: adds the line that the match goes on
//       'settings'  { tab? }                         tab: 'video' | 'audio' | 'game' | 'mouse' | 'controls' (default 'video')
//       'roundend'  info as setScore
//       'credits'
//       'error'     { text, title? } or a string
//   menu.hide()                no screen; the root lets the pointer through to the canvas
//   menu.screen                the screen shown now, or ''
//   menu.on(event, fn) -> off()
//   menu.setProgress(p, text)  p 0..1 (null: unknown, the bar sweeps); text: what is being made
//   menu.setLobby(state)       { room, seats, present: [{ seat, username, mine }], link, refused, refusal? }
//                              room: a name or { name }; refused: the host's { reason } or a sentence
//   menu.setDeploy(info)       any of { supply, loadout: { primary, secondary, sight, armour }, respawnMs, canPlay,
//                              camName, camIndex, camCount, map, mode }
//                              camIndex counts from 0 and is shown as CAM 01; camName is the text after the map's
//                              name on the line under the clock ('following Name'); map is the map's title;
//                              mode a short label under the score ('Endless', 'First to 30', 'Online').
//                              respawnMs counts down by itself; PLAY works when canPlay is true, the count is over
//                              and the loadout fits the supply.
//   menu.setWaiting(byPool)    { pool: number | list }   people waiting in a public match ('<map>' or '<map>-ffa');
//                              kept for its callers: no screen shows it since the quick match left the online screen
//   menu.setRooms(list)        { state: 'ok' | 'guest' | 'unavailable' | 'error', rooms, text?, at? } ('guest': not signed
//                              in, the rooms are the public matches, people -1 not known), rooms as
//                              world.js lists them: { pool, title, host, map, mode, seats, locked, people, full, mine,
//                              bots, quick } (quick: a public match, listed with the rest as 'Public match')
//   menu.setStanding(info)     { percent } (0..100): a line under the main menu's record, 'You are better than
//                              N% of players in Special Ops: Insurgent'; null hides it (as it starts). It shows only
//                              while the record does (after the first match).
//   menu.setRank(info)         { index, name, note, frac }: the player's rank (rank.js index, 0 unranked): the card at
//                              the top of the main menu, and the badge by their name in a lobby
//   menu.setLeaveCost(text)    '' or what leaving this match costs: the pause menu says it and asks twice
//   menu.setArt(art)           weaponart.js object, once the materials exist: the armoury's pictures and turntable
//   menu.setScore(info)        { teams: [{ name, score, rows: [{ name, k, d, pts, me, bot }] }], winner, nextInMs }
//                              feeds the round-end board and the score over the deploy screen. winner: a team
//                              index, a team name, or null for a draw.
//   menu.setVote(v)            the vote on the next round, on the round-end screen (up to five cards, each with its
//                              map's moving picture): { options: [[map, md, hl], ...] (md 0 team deathmatch, 1
//                              free-for-all; hl the health level, 0 headshots only), counts, mine (-1 none),
//                              current: [map, md, hl] } or null (no vote: the cards go)
//   menu.toast(text, ms = 2600)
//   menu.update(dt, uiSnap)    once a frame with input.frame(): uiX, uiY, uiAccept, uiBack, any.
//                              While snapshots arrive the menu takes arrows, Esc and the pad from them; without
//                              them (a page with no input module) it reads the keyboard itself. Enter and Space
//                              on the control in hand are always read from the keyboard here. For 120 ms after a
//                              screen comes up the snapshot is ignored, so the press that opened it does not
//                              also act on it. The caller must ignore input's own `pause` edge while a screen is
//                              shown: the same Esc reaches the menu as uiBack (on 'pause' that emits 'resume').
//   menu.maskRects() -> [{ x, y, width, height }]   what people's names cover on the screen shown, CSS pixels
//   menu.registerScreen(id, def) -> unregister()   see registerScreen above
//   menu.destroy()
//
// Focus: one control is always in hand and drawn so (class .cur): the first of a screen, then whatever the
// arrows, the pad or the pointer move to. It does not depend on the page having the browser's focus, so it
// shows inside a frame that was never clicked. On the deploy screen the control in hand counts as bought: the
// supply and the numbers panel show what would change.
//
// Events
//   'titleDone'     {}
//   'playOffline'   { map, mode, teamSize, botSkill, goal, health }   mode 'tdm' | 'ffa' | 'bomb' (goal: rounds, 4 | 7), teamSize 2..6 (ffa: twice as many
//                                                         players, each on their own), botSkill 0..3, goal 0 (endless) | 30 | 50,
//                                                         health 25 | 50 | 100 | 150 | 200 | 300 | 0 (headshots only)
//   'createRoom'    { title, map, mode, rounds, seats, password, bots, health } seats 2..12; password '' for an open room;
//                                                         bots false: people only; health as for playOffline
//   'vote'          { option }                            the person's vote on the next round (an index of setVote's options)
//   'joinRoom'      { room, password }                    room as setRooms listed it (a locked one only with a
//                                                         password: the menu asks for it first)
//   'refreshRooms'  {}
//   'invite'        { room }
//   'copyLink'      { link }                              the menu has already tried the clipboard
//   'leaveRoom'     {}
//   'deploy'        { primary, secondary, sight, armour, parts, lo }   weapons.js's saved form (wp_toSaved: sight ''
//                                                         is iron sights, parts { weaponId: [partId] }) and lo, the array
//   'camPrev', 'camNext'   {}
//   'mapPreview'    { map }                               a map card was chosen (offline or online screen)
//   'resume', 'leaveMatch' {}
//   'back'          { from, to }                          the person went back; the menu has already shown `to`
//                                                         (to is '' when the menu has nowhere to go: the deploy bar)

import { boxOf, pointX } from '../engine/turn.js';
import { createBoard } from './hud.js';
import { createIntro } from './intro.js';
import { rankBadge, setBadge } from './rankart.js';
import { createPreview, loadPreviews } from './previews.js';
import { payStrip, coinIcon, coinText } from './coins.js';
import * as W from '../sim/weapons.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const TITLE_HOLD = 1;                 // seconds the title waits for a press after its reveal (tune can only shorten it)
const TITLE_FADE_MS = 1100;
const SNAP_FRESH_MS = 400;
const SAVE_AFTER_MS = 400;        // the original saves the loadout 0.4 s after a change

const BOT_SKILLS = ['Recruit', 'Regular', 'Veteran', 'Elite'];
const TIERS = [['auto', 'Auto'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['ultra', 'Ultra']];
const GOALS = [[0, 'Endless'], [30, 'First to 30'], [50, 'First to 50']];
const MODES = [['bomb', 'Bomb', true], ['tdm', 'Team deathmatch'], ['ffa', 'Free for all']];      // true: new
const ROUNDS = [[4, 'Short, first to 4'], [7, 'Long, first to 7']];
const ROUNDS_NOTE = [
  'One side plants the bomb at A or B, the other stops it. One life a round; the sides change at half time. 3 : 3 goes on to 5.',
  'One side plants the bomb at A or B, the other stops it. One life a round; the sides change at half time. 6 : 6 goes on to 8.',
];
// A match's health: % of the usual (five times the original game's), 0 headshots only.
const HEALTHS = [[25, '25%'], [50, '50%'], [100, '100%'], [150, '150%'], [200, '200%'], [300, '300%'], [0, 'Head only']];
const healthName = (hl) => (hl === 0 ? 'Headshots only' : (HEALTHS.find((h) => h[0] === hl) || [100, '100%'])[1] + ' health');
const modeNameOf = (mode) => (MODES.find((m) => m[0] === mode) || ['', 'Team deathmatch'])[1];
const MODE_SHORT = { tdm: 'TDM', ffa: 'FFA', bomb: 'BOMB' };
const LOCK_SVG = '<path d="M3.2 6.4V4.2a2.8 2.8 0 0 1 5.6 0v2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="1" y="6.4" width="10" height="7.6"/>';

const ACTIONS = {
  forward: 'Move forward', back: 'Move back', left: 'Move left', right: 'Move right', turnL: 'Turn left',
  turnR: 'Turn right', fire: 'Fire', ads: 'Aim', sprint: 'Sprint', jump: 'Jump', crouch: 'Crouch',
  leanL: 'Lean left', leanR: 'Lean right', reload: 'Reload', swap: 'Swap weapon', slot1: 'Main weapon',
  slot2: 'Secondary weapon', use: 'Use', light: 'Flashlight', melee: 'Melee', score: 'Scoreboard', pause: 'Pause',
};
const KEY_NAMES = {
  Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Right Shift', ControlLeft: 'Ctrl', ControlRight: 'Right Ctrl',
  AltLeft: 'Alt', AltRight: 'Right Alt', Tab: 'Tab', Enter: 'Enter', Backspace: 'Backspace', CapsLock: 'Caps Lock',
  ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', Mouse0: 'Left Mouse',
  Mouse1: 'Middle Mouse', Mouse2: 'Right Mouse', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5', WheelUp: 'Wheel Up',
  WheelDown: 'Wheel Down',
};

// Names and descriptions of the original's parts, for a catalogue that carries only ids and numbers.
const PART_TEXT = {
  sight_reflex: ['Reflex sight', 'A small open red dot. Both eyes open and nothing in the way: the quickest sight to find a target with.'],
  sight_holo: ['Holographic sight', 'A square window with a ring and a dot that stays on the target even when the eye is off its centre.'],
  sight_arch: ['Arch reflex sight', 'A reflex sight under a steel hoop: the same dot, harder to knock out of true.'],
  sight_circle: ['Circle reflex sight', 'A red dot in a short tube. A little less to see round it, a calmer picture inside it.'],
  sight_alien: ['Alien sight', 'Not from here. A cyan lens and a reticle nobody on the range can read, and it still shoots straight.'],
  grip_vertical: ['Vertical foregrip', 'A handle under the barrel for the support hand. The muzzle climbs less and wanders less through a burst.'],
  sight_tube: ['Tube red dot', 'A full tube with a lens at each end and a small dot in it. A touch closer than the open sights.'],
  sight_prism: ['Prism sight 3x', 'Three times closer through etched glass. For streets and courtyards, not for stairwells.'],
  sight_scope: ['Scope 6x', 'Six times closer. Slow to bring up, and the far end of any street is yours.'],
  grip_stubby: ['Stubby foregrip', 'A short handle that stays out of the way. Some of the control of the long one, none of its weight.'],
  grip_angled: ['Angled foregrip', 'A sloped rest for the support hand. The weapon comes up to the eye sooner.'],
  grip_bipod: ['Bipod', 'Folding legs under the barrel. The steadiest of them all, and the slowest to carry.'],
  muzzle_suppressor_rifle: ['Rifle suppressor', 'A long can that swallows most of the shot. You are heard from a third of the distance.'],
  muzzle_brake: ['Muzzle brake', 'Ports that push back against the kick. Everybody near you hears it.'],
  muzzle_hider: ['Flash hider', 'Open prongs that break the flame up and keep the group a little tighter.'],
  laser_rifle: ['Aiming laser', 'A green point where the barrel looks. Shots from the hip land closer together.'],
  laser_module: ['Laser module', 'A small laser under the barrel. Shots from the hip land closer together.'],
  magazine_extended: ['Extended magazine', 'More rounds before the next reload, and a little more weight to change.'],
  magazine_fast: ['Quick-pull magazine', 'A loop on the floor plate to rip it out by. The reload is done sooner.'],
  magazine_drum: ['Drum magazine', 'More than twice the rounds. Heavy, slow to change, hard to argue with.'],
  magazine_pistol: ['Extended magazine', 'A longer magazine below the grip.'],
  magazine_fast_pistol: ['Quick-pull magazine', 'A wide floor plate to pull it out by. The reload is done sooner.'],
  stock_light: ['Skeleton stock', 'Only the frame of a stock. Quick to the shoulder, and it kicks for it.'],
  stock_heavy: ['Precision stock', 'A heavy stock with a raised cheek rest. The kick goes into the weight.'],
  muzzle_suppressor: ['Suppressor', 'A can for the pistol. You are heard from a third of the distance.'],
  muzzle_compensator: ['Compensator', 'A block with ports on top. The muzzle stays down between shots.'],
  optic_minidot: ['Mini red-dot', 'A window the size of a coin on the slide, with a dot in it.'],
};
const IRON_TEXT = ['Iron sights', 'Nothing on the rail. Free, light, and as quick up as the weapon allows.'];
const ARMOUR_TEXT = [
  'Shirt sleeves. The quickest you can be.',
  'Soft vest, chest plate. Twice the body hits, a little slower.',
  'Full carrier, side plates. Three times the body hits, and you feel it running.',
];
// The voices, as the original's credits panel names them (docs/spec/deploy_cctv_menu.md section 20).
const CREDIT_ROWS = [
  'Amacnaughton: Sci-Fi Trooper Voice Pack, CC BY 4.0',
  'DocKarl: Male voice lines for strategy games, CC BY 4.0',
  'Charlotte Duckett 2012, editing Iwan Gabovitch (qubodup.net): Soldier voice, CC BY 3.0',
  'EagleGamer: Arabic shouts, CC BY 3.0',
  'VOiD1 Gaming: Military Voice Pack 1 and 2',
  'Kenney, mieki256, mujtaba-io: CC0',
];

// Side views, muzzle to the right, in a 360 x 144 box. Drawn as outlines: the page ships no pictures.
const GUNS = {
  shade: {
    body: 'M20 48h70v-9h112l14 6h49v20h-65l-10 28h-10l-5-25h-35l6 36h-21l-6-36H95L27 62v17h-7Z',
    barrel: 'M262 48h70v14h-70Z', line: 'M98 46h98M136 79h33l4-13M220 50h39M219 59h40',
    box: '12 20 330 96', sight: [146, 39],
  },
  rook: {
    body: 'M12 35h67v7h85v-5h98v28h-90v9h-12a23 23 0 1 1-38 0v-9H99l-8 33H76l8-35H59L18 80h-6ZM178 40V24h53v16h-6V30h-41v10Z',
    barrel: 'M262 47h60v8h-60ZM322 44h22v14h-22Z', line: 'M178 50h78M178 57h78M216 68l64 7M126 88a15 15 0 1 0 30 0a15 15 0 1 0-30 0',
    box: '0 8 355 113', sight: [121, 42],
  },
  m4a1: {
    body: 'M10 51H56l6 4h30v10H62L46 83H14ZM92 44h84v28h-26l-4 6h-34l-8-8H92ZM96 39h78v5H96ZM111 78h17l-5 31-18-2ZM150 72h20l8 40-20 4ZM176 46h80v22h-80ZM176 41h80v5h-80ZM262 46h10v8h-10Z',
    barrel: 'M256 54h62v6h-62ZM318 52h14v10h-14Z',
    line: 'M128 79q3 9 13 9h7M24 57h30M24 76h18M100 58h70M140 50h22v6h-22M186 52h8M200 52h8M214 52h8M228 52h8M242 52h8M186 62h8M200 62h8M214 62h8M228 62h8M242 62h8M154 80l16 0M156 92l17-1M158 104l18-2',
    box: '0 10 360 112',
    sight: [134, 39],
    grip: 'M204 68h15l-3 29h-9Z',
    variants: { m4a1_dmr: { barrel: 'M256 54h74v6h-74ZM330 52h16v10h-16Z' } },
  },
  tsr9: {
    body: 'M16 50h54v9H30l-4 25h-9ZM70 44h150v26H70ZM78 39h134v5H78ZM94 70h18l-5 34-18-2Z',
    barrel: 'M140 70h18l-2 44h-18ZM220 48h48v18h-48ZM268 54h28v6h-28Z',
    line: 'M112 71q3 9 13 9h15M82 57h126M150 49h30v6h-30M228 53h6M240 53h6M252 53h6M228 61h6M240 61h6M252 61h6M96 82l14 1M95 92l13 1',
    box: '0 10 360 110',
    sight: [130, 39],
    grip: 'M232 66h14l-3 27h-8Z',
    variants: {
      tsr9_shotgun: { barrel: 'M134 70h30l-2 38h-30ZM220 46h60v22h-60ZM280 51h42v12h-42Z' },
      tsr9_long: { barrel: 'M140 70h18l-2 30h-18ZM220 48h48v18h-48ZM268 54h70v6h-70ZM338 52h12v10h-12Z', line: 'M252 66l-9 30M258 66l9 30' },
    },
  },
  falcon: {
    body: 'M104 38h150v26H104ZM254 45h7v11h-7ZM108 64h140v11h-66l-9 9h-25v-9h-40ZM112 64h38l-13 58-37-6ZM108 33h11v5h-11ZM243 34h6v4h-6Z',
    barrel: '',
    line: 'M150 75q3 23 25 19l8-19M114 43v17M120 43v17M126 43v17M132 43v17M178 44h34v8h-34M112 70h134M110 84l30 5M107 97l30 5M104 110l30 5',
    box: '84 24 196 124',
    sight: null,
  },
};
// Sights, drawn from the middle of their foot on the rail.
const SIGHTS = {
  '': 'M-12 0h6v-7h-6ZM8 0h4v-5h-4Z',
  sight_reflex: 'M-12 0h24v-4h-24ZM6-4v-13h5v13',
  sight_holo: 'M-14 0h28v-5h-28ZM-6-5h18v-15h-18Z',
  sight_arch: 'M-12 0h24v-4h-24ZM-9-4q0-16 9-16t9 16',
  sight_circle: 'M-12 0h24v-4h-24ZM-9-13a9 9 0 1 0 18 0a9 9 0 1 0-18 0',
  sight_alien: 'M-12 0h24v-4h-24ZM-10-4L0-22L10-4ZM-3-10a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
};
const TORSO = '<rect x="-22" y="-8" width="44" height="28"/><rect x="-88" y="16" width="176" height="28"/>'
  + '<rect x="-66" y="44" width="132" height="166"/><rect x="-104" y="24" width="28" height="126"/><rect x="76" y="24" width="28" height="126"/>';
const TORSO_LIGHT = '<rect class="pl" x="-46" y="48" width="92" height="100"/><rect class="pl" x="-50" y="14" width="16" height="34"/><rect class="pl" x="34" y="14" width="16" height="34"/>';
const TORSO_HEAVY = '<rect class="pl" x="-46" y="154" width="92" height="52"/><rect class="pl" x="-68" y="72" width="16" height="118"/><rect class="pl" x="52" y="72" width="16" height="118"/>'
  + '<rect class="pl" x="-106" y="22" width="32" height="48"/><rect class="pl" x="74" y="22" width="32" height="48"/>';

// ---- screens of other modules (registerScreen) ------------------------------------------------------------------
const OWN_SCREENS = ['boot', 'title', 'main', 'offline', 'online', 'create', 'join', 'lobby', 'deploy', 'pause', 'settings', 'roundend', 'credits', 'error'];
const EXTRA = new Map();            // id -> def, in the order they came
const extraWatchers = new Set();    // each live menu, told of every change
export function registerScreen(id, def) {
  const name = String(id || '');
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name) || OWN_SCREENS.includes(name)) throw new Error('registerScreen: "' + name + '" cannot be a screen name');
  if (!def || typeof def.render !== 'function') throw new Error('registerScreen: ' + name + ' needs render(el, api)');
  EXTRA.delete(name);
  EXTRA.set(name, def);
  for (const fn of extraWatchers) fn(name);
  return () => {
    if (EXTRA.get(name) !== def) return;
    EXTRA.delete(name);
    for (const fn of extraWatchers) fn(name);
  };
}

// ---- pictograms ----------------------------------------------------------------------------------------------------
// One hand draws the picture of every choice: lines 1.75 wide with round ends and joins in currentColor (.m-ico in
// ui.css), people as solid figures, the two sides in the score's colours (.ta blue, .tb orange). Each is
// [viewBox, markup]; ico() makes the element.
const f2 = (v) => String(Math.round(v * 100) / 100);
// A person, (x, y) the middle of the shoulders, s times full size (14 high), facing dir (1 right, -1 left, 0 neither):
// a head, the shoulders, and a rifle held the way they face.
function person(x, y, s, cls, dir) {
  return '<g class="fg' + (cls ? ' ' + cls : '') + '" transform="translate(' + f2(x) + ' ' + f2(y) + ') scale(' + f2(s) + ')">'
    + '<circle cx="0" cy="-6.3" r="2.5"/><path d="M-3.6 5V.4a3.6 3.6 0 0 1 7.2 0V5Z"/>'
    + (dir ? '<path class="gn" d="M' + f2(dir * 2) + ' 1.4h' + f2(dir * 6.5) + '"/>' : '') + '</g>';
}
// One side of a team picture: a front rank of up to three nearest the middle, rifles up, the rest behind it.
function rank(n, cls, dir, x) {
  const front = n <= 3 ? n : n === 4 ? 2 : 3;
  let m = '';
  const col = (count, cx, armed) => {
    for (let i = 0; i < count; i++) m += person(cx, 15.1 + (i - (count - 1) / 2) * 8.6, 0.6, cls, armed ? dir : 0);
  };
  col(front, x, true);
  if (n > front) col(n - front, x - dir * 7, false);
  return m;
}
const teamsPic = (a, b) => ['0 0 40 28', '<path class="fl" d="M20 2.5v23"/>' + rank(a, 'ta', 1, 12) + rank(b, 'tb', -1, 28)];
// Everyone on their own: figures about the box, each facing a way of its own.
const SCATTER = [[8, 8.5, 1], [31, 9.5, -1], [19, 17, 1], [6, 23, 1], [33, 24, -1], [21, 6, -1], [12, 15.5, -1], [27, 16.5, 1],
  [14, 24.5, 1], [36, 16, -1], [3.5, 15, 1], [26, 24.6, -1]];
const ffaPic = (n) => ['0 0 40 28', SCATTER.slice(0, Math.max(2, Math.min(12, n))).map(([x, y, dir]) => person(x, y, 0.6, '', dir)).join('')];
const seatsPic = (n, mode) => (mode === 'ffa' ? ffaPic(n) : teamsPic(Math.ceil(n / 2), Math.floor(n / 2)));
// The charge: its blocks, the strap, the display, the aerial.
const BOMB_PIC = ['0 0 40 28', '<rect x="8" y="9" width="24" height="14" rx="1.8"/><path d="M16 9v14M24 9v14M29 9V4.5M8 16h8M24 16h8"/><rect class="dot" x="17.6" y="12" width="4.8" height="3.4"/><circle class="dot" cx="29" cy="3.6" r="1.5"/>'];
const modePic = (mode) => (mode === 'bomb' ? BOMB_PIC : mode === 'ffa' ? ffaPic(5) : teamsPic(2, 2));
// Rank chevrons, one to four.
function rankPic(k) {
  const gap = 4.6;
  const top = 12 - ((k - 1) * gap + 5) / 2;
  let m = '';
  for (let i = 0; i < k; i++) { const y = top + i * gap; m += '<path class="th" d="M5.5 ' + f2(y + 5) + 'L12 ' + f2(y) + 'l6.5 5"/>'; }
  return ['0 0 24 24', m];
}
// Health: a cross filled to the level, a pip on its right for every 50% over 100; headshots only is a head in the sights.
const CROSS = 'M7 4.5h6v5h5v6h-5v5H7v-5H2v-6h5z';
const healthPic = (hl) => {
  if (hl === 0) {
    return ['0 0 24 24', '<circle cx="12" cy="12" r="9.2"/><path d="M12 .8v4.4M12 18.8v4.4M.8 12h4.4M18.8 12h4.4"/>'
      + '<circle class="dot" cx="12" cy="10.6" r="2.7"/><path d="M7.6 17.2c.9-2.3 2.5-3.4 4.4-3.4s3.5 1.1 4.4 3.4"/>'];
  }
  const share = Math.min(1, hl / 100);
  const top = 20.5 - 16 * share;
  let m = '<path d="' + CROSS + '"/>'
    + '<clipPath id="hc' + hl + '"><rect x="0" y="' + f2(top) + '" width="24" height="24"/></clipPath>'
    + '<path class="dot" clip-path="url(#hc' + hl + ')" d="' + CROSS + '"/>';
  const pips = hl > 100 ? Math.round((hl - 100) / 50) : 0;
  for (let i = 0; i < pips; i++) m += '<circle class="dot" cx="21.3" cy="' + f2(19 - i * 4.3) + '" r="1.55"/>';
  return ['0 0 24 24', m];
};
const goalPic = (n) => (n > 0
  ? ['0 0 24 24', '<circle cx="12" cy="12" r="9.8"/><path d="M12 .4v3.4M12 20.2v3.4M.4 12h3.4M20.2 12h3.4"/><text x="12" y="15.4" text-anchor="middle">' + (n | 0) + '</text>']
  : ['0 0 24 24', '<path class="th" d="M12 12c-1.9-2.8-3.8-4.2-5.6-4.2a4.2 4.2 0 1 0 0 8.4c1.8 0 3.7-1.4 5.6-4.2s3.8-4.2 5.6-4.2a4.2 4.2 0 1 1 0 8.4c-1.8 0-3.7-1.4-5.6-4.2Z"/>']);
const ROBOT = '<rect x="5" y="8.5" width="14" height="11" rx="2.6"/><path d="M12 8.5V5.2M3 12.5v3.4M21 12.5v3.4M9.4 16.6h5.2"/>'
  + '<circle class="dot" cx="12" cy="4.2" r="1.4"/><circle class="dot" cx="9.2" cy="12.9" r="1.45"/><circle class="dot" cx="14.8" cy="12.9" r="1.45"/>';
const botsPic = (on) => ['0 0 24 24', ROBOT + (on ? '' : '<path class="x" d="M3 3.5l18 17"/>')];
const lockPic = (closed) => ['0 0 24 24', '<rect x="5" y="10.5" width="14" height="10" rx="1.8"/><path d="M12 14.3v2.6"/>'
  + (closed ? '<path d="M8.2 10.5V7.6a3.8 3.8 0 0 1 7.6 0v2.9"/>' : '<path d="M8.2 10.5V6.6a3.8 3.8 0 0 1 7.6 0v.8"/>')];
const SKILL_PICS = [1, 2, 3, 4].map(rankPic);
// The menus' own entries, the settings' tabs, the armoury's tabs, the states of the match list.
const PIC = {
  offline: ['1.5 1 26 17.5', person(6.5, 11.5, 0.95, '', 1) + '<g transform="translate(13.6 5.2) scale(.6)" style="stroke-width:2.9">' + ROBOT + '</g>'],
  online: ['0 0 24 24', '<circle cx="12" cy="12" r="9.3"/><ellipse cx="12" cy="12" rx="4" ry="9.3"/><path d="M2.7 12h18.6M4.3 7.2h15.4M4.3 16.8h15.4"/>'],
  settings: ['0 0 24 24', '<path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17"/><circle class="dot" cx="8.3" cy="6.5" r="2.4"/><circle class="dot" cx="15.6" cy="12" r="2.4"/><circle class="dot" cx="10.6" cy="17.5" r="2.4"/>'],
  credits: ['0 0 24 24', '<rect x="3.5" y="10" width="17" height="10.5" rx="1.3"/><path d="M3.5 10 2.9 6.5l16.8-2.9.6 3.5Z"/><path d="M7.5 5.8l2.4 3.4M12 5l2.4 3.4M16.4 4.3l2.4 3.4"/>'],
  resume: ['0 0 24 24', '<path d="M8 5.2v13.6L19 12Z"/>'],
  leave: ['0 0 24 24', '<path d="M13.5 4.5H6.2v15h7.3"/><path d="M10.5 12h9.5M16.8 8.6 20 12l-3.2 3.4"/>'],
  town: ['0 0 24 24', '<path d="M2.5 20.5h19M4 20.5v-7.8L8.5 9l4.5 3.7v7.8M13 20.5V5.5h7.5v15"/><path d="M7.3 20.5v-3.7h2.4v3.7M15.6 9h2.3M15.6 12.5h2.3M15.6 16h2.3"/>'],
  controls: ['0 0 24 24', '<rect x="2.5" y="6.5" width="19" height="11" rx="1.8"/><path class="th" d="M6.2 10h.1M9.5 10h.1M12.8 10h.1M16.1 10h.1M7.5 14h9"/>'],
  mouse: ['0 0 24 24', '<path d="M7.6 7.5h8.8a5 5 0 0 1 4.9 4.1l.7 4a2.4 2.4 0 0 1-4.1 2.1l-2.1-2.2H8.2l-2.1 2.2A2.4 2.4 0 0 1 2 15.6l.7-4a5 5 0 0 1 4.9-4.1Z"/><path d="M7.5 10.2v3.2M5.9 11.8h3.2"/><circle class="dot" cx="15.6" cy="10.8" r="1.1"/><circle class="dot" cx="17.7" cy="12.9" r="1.1"/>'],
  video: ['0 0 24 24', '<rect x="3" y="4.5" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16.5V20"/>'],
  audio: ['0 0 24 24', '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/>'],
  game: ['0 0 24 24', '<circle cx="12" cy="12" r="7.5"/><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5"/><circle class="dot" cx="12" cy="12" r="1.3"/>'],
  armour: ['0 0 24 24', '<path d="M8.5 3.5h7l1 2.5 3.5 1v13.5H4V7l3.5-1Z"/><path d="M8.5 3.5a3.5 3.5 0 0 0 7 0M8 11h8M8 15h8"/>'],
  wait: ['0 0 24 24', '<circle cx="12" cy="12" r="9"/><circle class="fn" cx="12" cy="12" r="4.8"/><path class="sweep" d="M12 12l6.4-6.4"/><circle class="dot" cx="12" cy="12" r="1.4"/>'],
  lock: ['0 0 24 24', '<rect class="fi" x="4.5" y="10.5" width="15" height="10" rx="1.5"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/>'],
  signedout: ['0 0 24 24', person(10, 12.5, 1, '', 0) + '<rect x="15" y="14.5" width="7" height="6" rx="1"/><path d="M16.6 14.5v-1.6a1.9 1.9 0 0 1 3.8 0v1.6"/>'],
  unavailable: ['0 0 24 24', '<circle cx="12" cy="12" r="9.3"/><ellipse cx="12" cy="12" rx="4" ry="9.3"/><path d="M2.7 12h18.6"/><path class="x" d="M3.5 3.5l17 17"/>'],
  error: ['0 0 24 24', '<path d="M12 3.5 21.5 20h-19Z"/><path d="M12 9.8v4.6M12 17.2v.1"/>'],
  empty: ['0 0 24 24', '<rect class="gh" x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M12 8v8M8 12h8"/>'],
  people: ['0 0 24 24', person(12, 12.5, 1, '', 0)],
  trophy: ['0 0 24 24', '<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0Z"/><path d="M7.5 5.8H4.6a3 3 0 0 0 3.2 4.1M16.5 5.8h2.9a3 3 0 0 1-3.2 4.1M12 13.5v3.5M9 20.5h6M9.8 17h4.4v3.5H9.8Z"/>'],
  draw: ['0 0 24 24', '<circle cx="12" cy="12" r="9"/><path d="M8 10h8M8 14h8"/>'],
  square: ['0 0 24 24', '<rect x="5" y="5" width="14" height="14" rx="2"/>'],
};
// The parts of the gunsmith, drawn where the weapon's own pictures are not there (no WebGL, or before they are made).
// The sights stand on a rail from the SIGHTS table; a place with nothing fitted shows the place itself.
function partPic(place, id) {
  const rail = '<path class="fn" d="M5 18.5h38"/>';
  const top = '<path class="fn" d="M5 6.5h38"/>';
  const vb = '0 0 48 24';
  if (place === 'sight') return [vb, rail + '<path class="sl" transform="translate(24 18.5) scale(.78)" d="' + (SIGHTS[id] || SIGHTS[id ? 'sight_reflex' : '']) + '"/>'];
  if (place === 'optic') return [vb, rail + (id ? '<path class="sl" d="M17 18.5h14v-3h-2.2v-5.5h-9.6v5.5H17Z"/><circle class="dot" cx="24" cy="12.8" r="1"/>' : '<path class="th" d="M15 18.5v-3.5M33 18.5v-3.5"/>')];
  if (place === 'muzzle') {
    if (!id) return [vb, '<path class="th" d="M4 12h22"/><path d="M26 9.5v5"/>'];
    if (/suppress/.test(id)) return [vb, '<path class="th" d="M4 12h9"/><rect class="sl" x="13" y="7.5" width="30" height="9" rx="2.5"/>'];
    return [vb, '<path class="th" d="M4 12h15"/><rect class="sl" x="19" y="8" width="13" height="8" rx="1.2"/><path class="cut" d="M23 8v3.4M27.5 8v3.4"/>'];
  }
  if (place === 'foregrip') return [vb, top + '<path class="' + (id ? 'sl' : 'gh') + '" d="M20 7h8l-1.2 13.5h-5.6Z"/>'];
  if (place === 'rail') return [vb, top + (id ? '<rect class="sl" x="13" y="7.5" width="13" height="7" rx="1.2"/><path class="bm" d="M26.5 11h18"/>' : '<rect class="gh" x="13" y="7.5" width="13" height="7" rx="1.2"/>')];
  if (place === 'magazine') return [vb, top + (id ? '<path class="sl" d="M19.5 7h9l1.6 15h-9.4Z"/><path class="cut" d="M21.5 18.5h7"/>' : '<path class="sl" d="M19.8 7h8.4l.9 9h-9.4Z"/>')];
  if (place === 'stock') return [vb, '<path class="th" d="M4 9h10"/>' + (id ? '<path class="sl" d="M14 7h22l6-1.5v15l-5 1L30 13.5H14Z"/>' + (id === 'stock_light' ? '<path class="cut" d="M31 10.5h8v7Z"/>' : '<path class="cut" d="M20 7V4.8h11V7"/>') : '<path class="sl" d="M14 7h24v12h-5l-5-7H14Z"/>')];
  return [vb, id ? '<path d="M24 4l7.5 4.2v8.6L24 21l-7.5-4.2V8.2Z"/><circle cx="24" cy="12.6" r="2.6"/>' : '<rect class="gh" x="16" y="5" width="16" height="15" rx="2"/>'];
}
function ico(p, cls) {
  return svg(p[0], 'm-ico' + (cls ? ' ' + cls : ''), p[1]);
}
// An icon handed in by another module: a whole <svg> or the inside of one on a 24 x 24 box.
function foreignIcon(icon) {
  const text = typeof icon === 'string' ? icon.trim() : '';
  if (!text) return ico(PIC.square);
  if (!/^<svg[\s>]/i.test(text)) return ico(['0 0 24 24', text]);
  const box = document.createElement('div');
  box.innerHTML = text;                 // code of the page's own modules, never text from a person
  const s = box.querySelector('svg');
  if (!s) return ico(PIC.square);
  s.classList.add('m-ico');
  s.setAttribute('aria-hidden', 'true');
  return s;
}

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}
function svg(viewBox, cls, markup, align) {
  const s = document.createElementNS(SVG_NS, 'svg');
  s.setAttribute('viewBox', viewBox);
  s.setAttribute('class', cls);
  s.setAttribute('aria-hidden', 'true');
  if (align) s.setAttribute('preserveAspectRatio', align);
  s.innerHTML = markup;             // drawing data from the tables above, never text from a person
  return s;
}
function put(node, text) {
  if (node.__t !== text) { node.__t = text; node.textContent = text; }
}
function flag(node, name, on) {
  const key = '__c' + name;
  on = !!on;
  if (node[key] !== on) { node[key] = on; node.classList.toggle(name, on); }
}
function show(node, on) {
  on = !!on;
  if (node.__on !== on) { node.__on = on; node.hidden = !on; }
}
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const two = (n) => (n < 10 ? '0' : '') + n;
const num = (v, def) => (typeof v === 'number' && Number.isFinite(v) ? v : def);
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const upperFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function keyName(code) {
  if (!code) return '';
  if (KEY_NAMES[code]) return KEY_NAMES[code];
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return 'Num ' + code.slice(6);
  return code.replace(/([a-z])([A-Z0-9])/g, '$1 $2');
}

// The catalogue as this file uses it: tolerant of the two spellings a weapon table may use.
function readCatalog(c) {
  const src = c || {};
  const list = (v) => (Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.keys(v).map((id) => ({ id, ...v[id] })) : []));
  const parts = list(src.parts).filter((p) => p && p.id).map((p) => {
    const place = p.place === 'optic' ? 'sight' : (p.place === 'underbarrel' || p.place === 'grip' ? 'foregrip' : String(p.place || ''));
    const text = PART_TEXT[p.id] || [];
    return { ...p, id: String(p.id), place, cost: num(p.cost, 0), name: String(p.name || text[0] || p.id), desc: String(p.desc || text[1] || '') };
  });
  const weapons = list(src.weapons).filter((w) => w && w.id).map((w) => {
    const id = String(w.id);
    const model = w.model || (id.startsWith('tsr9') ? 'tsr9' : id.startsWith('falcon') ? 'falcon' : 'm4a1');
    return {
      raw: w, id, model, name: String(w.name || id), kind: String(w.kind || ''), cost: num(w.cost, 0),
      slot: w.slot === 'main' || w.slot === 'primary' ? 'primary' : 'secondary',
      parts: Array.isArray(w.defaultParts) ? w.defaultParts.map(String) : [],
    };
  });
  const armour = list(src.armour).map((a, i) => ({
    name: String(a.name || 'Armour ' + i), cost: num(a.cost, 0), health: num(a.health, 1), pace: num(a.pace, 1),
    desc: String(a.desc || ARMOUR_TEXT[i] || ''),
  }));
  if (!armour.length) armour.push({ name: 'No armour', cost: 0, health: 1, pace: 1, desc: ARMOUR_TEXT[0] });
  const s = src.supply || {};
  return { weapons, parts, armour, supply: { start: num(s.start, 14), most: num(s.most, 30) } };
}

export function createMenu(root, deps) {
  const d = deps || {};
  const settings = d.settings || null;
  const input = d.input || null;
  const mb = d.mb || null;
  const cat = readCatalog(d.catalog);
  const maps = (Array.isArray(d.maps) ? d.maps : []).filter((m) => m && m.id);
  const partById = new Map(cat.parts.map((p) => [p.id, p]));
  const weaponById = new Map(cat.weapons.map((w) => [w.id, w]));
  const sights = cat.parts.filter((p) => p.place === 'sight');
  const primaries = cat.weapons.filter((w) => w.slot === 'primary');
  const secondaries = cat.weapons.filter((w) => w.slot === 'secondary');
  const armouryReady = primaries.length > 0 && secondaries.length > 0;

  const sget = (key, def) => { try { const v = settings ? settings.get(key) : undefined; return v === undefined || v === null ? def : v; } catch { return def; } };
  const sset = (key, value) => { try { return settings ? settings.set(key, value) : value; } catch { return value; } };
  // audio.ui(name) when the sound module has it ('hover', 'click', 'back', 'whoosh', 'intro_hit', 'intro_swell'),
  // else the older 'ui_' sounds by name.
  const UI_SOUNDS = { hover: 1, click: 1, back: 1, whoosh: 1, intro_hit: 1, intro_swell: 1 };
  const sound = (name) => {
    try {
      const a = d.audio;
      if (!a) return;
      if (typeof a.ui === 'function' && UI_SOUNDS[name]) a.ui(name);
      else if (typeof a.play === 'function') a.play('ui_' + name);
    } catch { /* sound is never worth a broken menu */ }
  };
  const scene = d.scene || null;
  const reducedMotion = () => !!(scene ? scene.reduced : (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches));
  const intro = createIntro({ scene, sound, reduced: reducedMotion });
  loadPreviews();

  // ---- events ------------------------------------------------------------------------------------------------
  const listeners = new Map();
  function on(event, fn) {
    let set = listeners.get(event);
    if (!set) { set = new Set(); listeners.set(event, set); }
    set.add(fn);
    return () => set.delete(fn);
  }
  function emit(event, data) {
    const set = listeners.get(event);
    if (!set) return;
    for (const fn of [...set]) {
      // A listener that throws must not take the menu with it; the error still reaches the console.
      try { fn(data || {}); } catch (err) { setTimeout(() => { throw err; }, 0); }
    }
  }

  // ---- root, shared layers ---------------------------------------------------------------------------------
  root.classList.add('m-root');
  root.classList.toggle('lens', !!scene);   // without the scene's glass, the panes get a plain dark fill (ui.css)
  root.dataset.nav = 'pointer';
  const touchNow = () => !!(input && (input.isTouch || input.device === 'touch'))
    || (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches);
  root.dataset.touch = touchNow() ? '1' : '0';

  const feed = el('div', 'm-feed');
  feed.append(el('div', 'm-shade-top'));
  // The frame's corners sit over the screens (their shades would hide them), the shade under them.
  const frame = el('div', 'm-frame');
  frame.append(el('i', 'm-br tl'), el('i', 'm-br tr'), el('i', 'm-br bl'), el('i', 'm-br br'));
  // The coins, over every screen; a press opens the shop.
  const purse = button('m-purse', null, () => { sound('click'); showScreen('shop'); });
  const purseN = el('b', '', '0');
  const purseUp = el('span', 'up');
  purse.append(coinIcon(), purseN, purseUp);
  let purseWas = -1;
  function paintPurse(gain) {
    const n = arms ? arms.coins : 0;
    const name = cur ? cur.name : '';
    const on = !!arms && !!name && name !== 'boot' && name !== 'title' && name !== 'shop' && name !== 'error';
    show(purse, on);
    purse.disabled = !BUILD.shop || name === 'pause' || name === 'deploy' || name === 'roundend' || name === 'found' || name === 'after';
    purse.setAttribute('aria-label', coinText(n) + ' coins');
    purse.title = purse.disabled ? 'Coins' : 'Coins: open the shop';
    if (n === purseWas) return;
    if (gain && purseWas >= 0 && n > purseWas) {
      purseUp.textContent = '+' + coinText(n - purseWas);
      purse.classList.remove('gain');
      void purse.offsetWidth;
      purse.classList.add('gain');
    }
    purseWas = n;
    put(purseN, coinText(n));
  }
  const slate = el('div', 'm-slate');
  const slateRow = el('div', 'm-slate-row');
  const camText = el('span', 'm-cam');
  const camOf = el('small');
  const camNum = document.createTextNode('CAM 01');
  camText.append(camNum, camOf);
  const live = el('span', 'm-live');
  live.append(el('i'), document.createTextNode('LIVE'));
  const camNav = el('span', 'm-camnav');
  const camPrev = el('button', 'prev');
  const camNext = el('button', 'next');
  camPrev.type = camNext.type = 'button';
  camPrev.setAttribute('aria-label', 'Previous camera');
  camNext.setAttribute('aria-label', 'Next camera');
  camNav.append(camPrev, camNext);
  slateRow.append(camText, live, camNav);
  const clock = el('div', 'm-clock');
  const place = el('div', 'm-place');
  // On the main menus the camera reads as a recording: REC and a running timecode over its number.
  const rec = el('div', 'm-rec');
  const recTc = document.createTextNode('00:00:00:00');
  const recTcBox = el('span', 'tc');
  recTcBox.append(recTc);
  rec.append(el('i'), el('b', '', 'REC'), recTcBox);
  slate.append(rec, slateRow, clock, place);
  const toastBox = el('div', 'm-toast');
  toastBox.setAttribute('role', 'status');

  const adopted = root.querySelector('.m-screen[data-screen="boot"]');
  root.prepend(feed);
  root.append(frame, slate, purse, toastBox);

  // ---- state -------------------------------------------------------------------------------------------------
  const screens = {};
  let cur = null;
  let lastSnapAt = -1e9;
  let capturing = false;
  let swallowUntil = 0;
  let ticker = 0;
  let toastTimer = 0;
  let titleTimer = 0;
  let titleOpen = false;
  let lastSec = -1;
  let settingsFrom = 'main';
  let pauseOnline = false;
  let hoverAt = 0;
  let saveTimer = 0;
  let marked = null;
  let quietUntil = 0;

  const dep = {
    supply: cat.supply.start, respawnAt: 0, canPlay: true, camName: '', camIndex: 0, camCount: 0, map: '', mode: '',
    page: '', preview: null,
  };
  let lo = [];                      // the loadout, weapons.js's array (see the gunsmith below)
  const sightMem = {};
  let scoreInfo = null;
  let voteInfo = null;
  let nextRoundAt = 0;
  let lobby = { room: '', seats: 0, present: [], link: '', refusal: '' };
  let waiting = {};
  let roomList = { state: 'wait', rooms: [], at: 0 };
  let rankInfo = null;             // setRank: the player's own rank
  let leaveCost = '';              // setLeaveCost: what leaving this match costs
  let standingPct = null;           // setStanding: the share of players this one is better than, or null
  const offline = {
    // a new player: Night Terminal, free for all, 6 players, Regular bots, first to 30
    map: '', mode: MODES.some((m) => m[0] === sget('offlineMode', 'ffa')) ? sget('offlineMode', 'ffa') : 'ffa', rounds: sget('bombRounds', 4) === 7 ? 7 : 4, teamSize: clamp(sget('teamSize', 3) | 0, 2, 6),
    botSkill: clamp(sget('botSkill', 1) | 0, 0, 3), goal: sget('endless', false) ? 0 : 30,
    health: HEALTHS.some((h) => h[0] === sget('offlineHealth', 100)) ? sget('offlineHealth', 100) : 100,
  };
  const online = { map: '', mode: 'tdm' };
  const create = { title: '', map: '', mode: 'tdm', rounds: 4, seats: 8, password: '', bots: true, health: 100 };
  {
    const last = sget('lastMap', '');
    const first = maps.find((m) => m.id === last) || maps[0];
    offline.map = online.map = create.map = first ? first.id : '';
  }
  const mapName = (id) => { const m = maps.find((x) => x.id === id); return m ? String(m.name || m.id) : String(id || ''); };
  const viewerNow = () => { try { return mb && mb.viewer ? mb.viewer() : null; } catch { return null; } };

  // ---- small builders ----------------------------------------------------------------------------------------
  // Every control is a real button: the keyboard, the pad and a finger all end in its click.
  function button(cls, label, fn) {
    const b = el('button', cls, label);
    b.type = 'button';
    if (fn) press(b, fn);
    return b;
  }
  function press(node, fn) {
    node.addEventListener('click', (e) => {
      // The mouse press that ended a key capture also clicks whatever is under it: not meant for us.
      if (capturing || performance.now() < swallowUntil) { e.preventDefault(); return; }
      fn(e);
    });
  }
  // A row of choices, one lit. options: [value, label, picture?] (a pictogram's [viewBox, markup]); with pictures
  // each choice is the picture over its label, and setPic(button, picture) draws another one.
  function segment(options, get, set, tight) {
    const pics = options.some((o) => o[2]);
    const box = el('div', 'm-seg' + (tight ? ' tight' : '') + (pics ? ' pics' : '') + (pics && options.length <= 7 ? ' even' : ''));
    if (pics) box.style.setProperty('--n', String(options.length));
    const buttons = options.map(([value, label, pic, isNew]) => {
      const b = button('m-opt' + (pics ? ' pic' : ''), pics ? null : label, () => { sound('click'); set(value); paint(); });
      if (pics) {
        b.__lb = el('span', 'ol', label);
        b.append(pic ? ico(pic) : el('i', 'm-ico'), b.__lb);
      }
      if (isNew) b.append(el('i', 'm-new', 'New'));
      b.__v = value;
      box.append(b);
      return b;
    });
    function paint() {
      const v = get();
      for (const b of buttons) b.setAttribute('aria-pressed', String(b.__v === v));
    }
    paint();
    const setPic = (b, pic) => {
      const key = pic[0] + pic[1];
      if (b.__pk === key) return;
      b.__pk = key;
      b.replaceChild(ico(pic), b.firstChild);
    };
    const setLabel = (b, text) => put(b.__lb || b, text);
    return { el: box, paint, buttons, setPic, setLabel };
  }
  function slider(min, max, step, get, set) {
    const s = el('div', 'm-slider');
    s.tabIndex = 0;
    s.setAttribute('role', 'slider');
    s.setAttribute('aria-valuemin', String(min));
    s.setAttribute('aria-valuemax', String(max));
    const fill = el('i');
    const thumb = el('b');
    s.append(fill, thumb);
    const keyStep = step * Math.max(1, Math.round((max - min) / step / 20));
    let v = min;
    function paint() {
      v = clamp(num(Number(get()), min), min, max);
      const p = ((v - min) / (max - min)) * 100;
      fill.style.width = p + '%';
      thumb.style.left = p + '%';
      s.setAttribute('aria-valuenow', String(v));
    }
    function to(next) {
      const snapped = clamp(Math.round((next - min) / step) * step + min, min, max);
      if (Math.abs(snapped - v) < step / 1000) return;
      set(Number(snapped.toFixed(4)));
      paint();
    }
    s.__step = (dir) => to(v + dir * keyStep);
    const fromPointer = (e) => {
      const r = boxOf(s);
      if (r.width > 0) to(min + clamp((pointX(e) - r.left) / r.width, 0, 1) * (max - min));
    };
    s.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      try { s.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
      s.__drag = true;
      s.focus({ preventScroll: true });
      fromPointer(e);
      e.preventDefault();
    });
    s.addEventListener('pointermove', (e) => { if (s.__drag) fromPointer(e); });
    const end = () => { s.__drag = false; };
    s.addEventListener('pointerup', end);
    s.addEventListener('pointercancel', end);
    paint();
    return { el: s, paint };
  }
  function screenEl(name, cls) {
    const e = el('div', 'm-screen ' + cls);
    e.dataset.screen = name;
    root.insertBefore(e, frame);
    return e;
  }
  // The lettering: two rows on a drawn rule, and the line under them on the title.
  function logo(tagline) {
    const l = el('div', 'm-logo');
    l.append(el('div', 'r1', 'SPECIAL OPS'), el('i', 'rl'), el('div', 'r2', 'INSURGENT'));
    if (tagline) l.append(el('div', 'r3', 'Two sides. One town.'));
    return l;
  }
  function devLine() {
    const p = el('div', 'm-devline');
    p.append(document.createTextNode('Developed with '), el('b', '', 'Mindblown.ai'));
    return p;
  }
  // A page: heading (a title or tabs), a body, a foot with BACK on the left and the action on the right.
  function page(host, title) {
    const p = el('div', 'm-page m-glass');
    const head = el('div', 'm-page-head');
    if (title) head.append(el('div', 'm-pagetitle', title));
    const body = el('div', 'm-page-body');
    const foot = el('div', 'm-page-foot');
    p.append(head, body, foot);
    host.append(p);
    return { el: p, head, body, foot };
  }
  function goBack(to) {
    const from = cur ? cur.name : '';
    sound('back');
    if (to) showScreen(to);
    emit('back', { from, to: to || '' });
  }
  // A rack: the panel the menu screens are built on, docked to the left edge over the camera picture.
  // size: 'narrow' (a column of entries) or 'wide' (a form or a list). Head: the screen's name and a readout;
  // foot: Back on the left, the screen's action on the right.
  function rack(host, title, size) {
    const r = el('section', 'm-rack m-glass ' + (size || 'wide'));
    const head = el('header', 'm-rack-head');
    const name = el('h1', 'm-rack-title', title);
    const status = el('div', 'm-status');
    head.append(name, status);
    const body = el('div', 'm-rack-body');
    const foot = el('footer', 'm-rack-foot');
    r.append(head, body, foot);
    host.append(r);
    return { el: r, head, name, status, body, foot };
  }
  // The key that does the same thing, for the device in hand (ui.css shows one of the two by data-dev).
  function keyCap(kb, pad) {
    const s = el('span', 'm-cap');
    s.append(el('kbd', 'kb', kb), el('kbd', 'pad', pad));
    return s;
  }
  function backBtn(fn, label) {
    const b = button('m-btn back', null, fn);
    b.append(keyCap('Esc', 'B'), el('span', '', label || 'Back'));
    return b;
  }
  // A labelled row of a form: the label in the left column, the control and an optional note in the right.
  function field(label, control, note) {
    const r = el('div', 'm-field');
    const c = el('div', 'm-field-c');
    c.append(control);
    if (note) c.append(note);
    r.append(el('div', 'm-field-l', label), c);
    return r;
  }
  function textInput(placeholder, max) {
    const i = el('input', 'm-input');
    i.type = 'text';
    i.maxLength = max;
    i.placeholder = placeholder || '';
    i.autocomplete = 'off';
    i.spellcheck = false;
    i.setAttribute('autocapitalize', 'off');
    i.setAttribute('autocorrect', 'off');
    i.setAttribute('enterkeyhint', 'go');
    return i;
  }

  // ---- boot ----------------------------------------------------------------------------------------------------
  // The camera powering up while the game is made: the body camera's own readout (REC, its clock, its number), a sight
  // turning over the name, the log of what has been made (each step ticks OK when the next begins), the bar in
  // segments with the share done, and a tip every few seconds.
  const BOOT_TIPS = [
    'A hit to the head does three times the damage.',
    'Hit markers: white a hit, yellow the head, red a kill.',
    'Lean round a corner with Q and E: less of you shows.',
    'The red arc round the dot points at whoever is shooting you.',
    'The fallen stay where they fell for five of their lives.',
    'Health comes back three seconds after the last hit.',
    'Bodycam footage: faces are covered by the lens.',
    'Choose the match\'s health offline or when you create a room: 25% to 300%, or headshots only.',
    'At the end of a round, vote for how the next one is played.',
  ];
  function buildBoot() {
    let e = adopted;
    if (!e) {
      e = screenEl('boot', 'm-boot');
      const osd = el('div', 'm-boot-osd');
      const rec = el('span', 'rec');
      rec.append(el('i'), document.createTextNode('REC'));
      osd.append(rec, el('span', 'clk', '00:00:00'), el('span', 'dev', 'BODYCAM 01  X5A2-10417'));
      const mark = el('div', 'm-boot-mark');
      for (const c of ['r1', 'r2', 'sw', 'cx']) mark.append(el('i', c));
      const at = el('h1', 'm-boot-name', 'Special Ops: Insurgent');
      const dock = el('div', 'm-dock');
      const read = el('div', 'm-dock-read');
      read.append(el('span', 'phase', 'Starting'), el('span', 'pct'));
      const bar = el('div', 'm-load unknown');
      bar.append(el('i'));
      dock.append(el('ol', 'm-boot-log'), read, bar, el('div', 'm-dock-note', 'Every model, texture and sound is made on this machine. Nothing is downloaded.'), el('div', 'm-boot-tip'));
      e.append(osd, mark, at, dock, devLine());
    } else {
      root.insertBefore(e, frame);
    }
    const phase = e.querySelector('.phase');
    const pct = e.querySelector('.pct');
    const bar = e.querySelector('.m-load');
    const fill = bar ? bar.querySelector('i') : null;
    const log = e.querySelector('.m-boot-log');
    const clk = e.querySelector('.m-boot-osd .clk');
    const tip = e.querySelector('.m-boot-tip');
    const startedAt = performance.now();
    let step = '';
    let tipAt = 0;
    let tipN = (Math.random() * BOOT_TIPS.length) | 0;
    let shownPct = 0;
    let wantPct = 0;
    // a new step: the one before it is done, and goes into the log (the step under way is the readout below it)
    function logStep(text) {
      if (!log || !text || text === step) return;
      if (step) {
        const li = el('li', 'ok');
        li.append(el('span', 't', step), el('span', 'd'), el('span', 's'));
        log.append(li);
        while (log.children.length > 4) log.firstElementChild.remove();
      }
      step = text;
    }
    const api = {
      el: e,
      set(p, text) {
        if (text !== undefined && text !== null) {
          if (phase) put(phase, String(text));
          logStep(String(text).replace(/\s*\.+$/, ''));
        }
        if (!bar || !fill) return;
        const known = typeof p === 'number' && Number.isFinite(p);
        flag(bar, 'unknown', !known);
        if (known) {
          const v = clamp(p, 0, 1);
          fill.style.width = (v * 100).toFixed(1) + '%';
          wantPct = Math.round(v * 100);
          api.tick();
        } else {
          fill.style.width = '';
          api.tick();
        }
      },
      // The camera's clock runs from the moment the page opened; the share done counts up to the figure (with no
      // figure, the readout is the time since the page opened, as on the original's cover); a tip every 4.5 s.
      tick() {
        const ms = performance.now() - startedAt;
        const s = Math.floor(ms / 1000);
        if (clk) put(clk, two(Math.floor(s / 3600)) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60));
        if (tip && ms >= tipAt) {
          tipAt = ms + 4500;
          tip.classList.remove('on');
          void tip.offsetWidth;
          tip.textContent = BOOT_TIPS[tipN % BOOT_TIPS.length];
          tipN++;
          tip.classList.add('on');
        }
        if (!pct || !bar) return;
        if (bar.classList.contains('unknown')) {
          put(pct, s < 60 ? s + ' s' : Math.floor(s / 60) + ':' + two(s % 60));
        } else {
          shownPct = shownPct < wantPct ? Math.min(wantPct, shownPct + Math.max(1, Math.ceil((wantPct - shownPct) / 3))) : wantPct;
          put(pct, shownPct + '%');
        }
      },
      enter(data) { if (data && (data.p !== undefined || data.text !== undefined)) api.set(data.p, data.text); },
    };
    api.tick();
    return api;
  }

  // ---- title -----------------------------------------------------------------------------------------------------
  function titleDone() {
    if (!titleOpen) return;
    titleOpen = false;
    clearTimeout(titleTimer);
    emit('titleDone', {});
    if (cur && cur.name === 'title') showScreen('main');
  }

  // Numbers that count to a new value instead of jumping (supply, scores), on the wall clock.
  // A node may carry __fmt(whole number) -> text for a figure that is not written as a plain count.
  const counting = new Set();
  const figText = (node, v) => (node.__fmt ? node.__fmt(v) : String(v));
  function countTo(node, value, ms, delay) {
    const v = Math.round(num(value, 0));
    if (node.__nv === undefined || reducedMotion() || !cur || root.hidden) {
      node.__nv = node.__to = v;
      counting.delete(node);
      put(node, figText(node, v));
      return;
    }
    if (node.__to === v) return;
    node.__from = node.__nv;
    node.__to = v;
    node.__t0 = performance.now() + (delay || 0);
    node.__ms = ms || 340;
    put(node, figText(node, node.__nv));
    counting.add(node);
  }
  function tickNumbers() {
    if (!counting.size) return;
    const now = performance.now();
    for (const n of counting) {
      const f = Math.max(0, Math.min(1, (now - n.__t0) / n.__ms));
      n.__nv = Math.round(n.__from + (n.__to - n.__from) * (1 - (1 - f) ** 3));
      put(n, figText(n, n.__nv));
      if (f >= 1) counting.delete(n);
    }
  }
  function buildTitle() {
    const e = screenEl('title', 'm-title');
    const at = el('div', 'm-logo-at');
    at.append(logo(true));
    const press = el('div', 'm-press');
    press.append(el('span', 'kb', touchNow() ? 'Tap to start' : 'Press any key'), el('span', 'pad', 'Press any button'));
    e.append(at, press, devLine());
    e.addEventListener('click', titleDone);
    return {
      el: e,
      enter() {
        titleOpen = true;
        clearTimeout(titleTimer);
        // The whole way in stays under 4 s when nobody presses: the reveal, a short hold, the power-on.
        const revealMs = intro.reveal(e);
        titleTimer = setTimeout(titleDone, revealMs + Math.min(TITLE_HOLD, Math.max(0.2, num(d.titleHold, TITLE_HOLD))) * 1000);
      },
      leave() { titleOpen = false; clearTimeout(titleTimer); },
    };
  }

  // ---- main ------------------------------------------------------------------------------------------------------
  // The way to Mindytown, the town of mindblown: the last entry of the main menu.
  function townItem(item) {
    const b = item('Go to Mindytown', 'The town of mindblown', () => emit('goTown', { from: 'main' }), ico(PIC.town), true);
    b.dataset.trip = 'mindytown';
    return b;
  }
  function buildMain() {
    const e = screenEl('main', 'm-main');
    const r = rack(e, '', 'narrow');
    r.head.replaceChildren(logo(false));
    // An entry: its picture, its name, the line under it. sm: one of the smaller entries under the two ways to play.
    const item = (label, sub, fn, pic, sm) => {
      const b = button('m-item ic' + (sm ? ' sm' : ''), null, () => { sound('click'); fn(); });
      b.append(pic, el('span', 'lb', label));
      if (sub) b.append(el('small', '', sub));
      return b;
    };
    const first = item('Practice with bots', 'Offline, on any map', () => showScreen('offline'), ico(PIC.offline));
    const list = el('nav', 'm-items');
    const settingsItem = item('Settings', 'Controls, picture and sound', () => showScreen('settings', { from: 'main' }), ico(PIC.settings), true);
    const items = [
      first,
      item('Create custom match', 'Make your own, or join one from the list', () => showScreen('online'), ico(PIC.online)),
      settingsItem,
      item('Credits', 'Who made the voices and the game', () => showScreen('credits'), ico(PIC.credits), true),
      townItem(item),
    ];
    list.append(...items);
    // The screens of other modules, between Create custom match and Settings, in the order they were registered.
    let extraItems = [];
    let topItem = null;
    const hintOf = (def) => { try { return String((typeof def.hint === 'function' ? def.hint() : def.hint) || ''); } catch { return ''; } };
    function syncEntries() {
      for (const b of extraItems) b.remove();
      topItem = null;
      extraItems = [...EXTRA.entries()].filter(([, def]) => !def.hidden).sort((a, b) => (a[1].order || 0) - (b[1].order || 0)).map(([id, def]) => {
        const b = item(String(def.label || id), hintOf(def), () => showScreen(id), foreignIcon(def.icon), !def.top);
        b.dataset.extra = id;
        if (def.isNew) b.append(el('i', 'm-new', 'New'));
        if (def.top) { topItem = b; b.classList.add('lead'); }
        return b;
      });
      for (const b of extraItems) list.insertBefore(b, b === topItem ? first : settingsItem);
      flag(list, 'many', extraItems.length > 0);
    }
    function paintHints() {
      for (const b of extraItems) {
        const def = EXTRA.get(b.dataset.extra);
        const s = b.querySelector('small');
        if (def && s && typeof def.hint === 'function') put(s, hintOf(def));
      }
    }
    syncEntries();
    // The player's record on this device: figures that count up as the menu arrives.
    const record = el('div', 'm-record');
    const fig = (label) => {
      const c = el('div', 'fig');
      const v = el('b', '', '0');
      c.append(v, el('span', '', label));
      record.append(c);
      return v;
    };
    const recKills = fig('Kills');
    const recHeads = fig('Headshots');
    const recMatches = fig('Matches');
    const recKd = fig('K/D');
    const recRate = fig('Headshot rate');
    const recTime = fig('Time played');
    const recNote = el('p', 'm-recnote', 'Your record starts with your first match.');
    // Where the record stands among everyone's (setStanding), under it: shown only with the record.
    const standing = el('p', 'm-standing');
    const standingPctEl = el('b');
    standing.append(document.createTextNode('You are better than '), standingPctEl, document.createTextNode(' of players in Special Ops: Insurgent'));
    show(standing, false);
    // The player's rank (setRank): the badge, its name, the way to the next one. A press opens Find a match.
    const rankCard = button('m-rankcard', null, () => { sound('click'); if (EXTRA.has('play')) showScreen('play'); });
    const rankPic = rankBadge(0);
    const rankName = el('b');
    const rankNote = el('small');
    const rankBar = el('i');
    const rankTrack = el('span', 'tr');
    rankTrack.append(rankBar);
    const rankWords = el('span', 'wd');
    rankWords.append(rankName, rankNote, rankTrack);
    rankCard.append(rankPic, rankWords);
    function paintRank() {
      show(rankCard, !!rankInfo);
      if (!rankInfo) return;
      setBadge(rankPic, rankInfo.index);
      put(rankName, rankInfo.name);
      put(rankNote, rankInfo.note || '');
      rankBar.style.transform = 'scaleX(' + clamp(num(rankInfo.frac, 0), 0, 1).toFixed(3) + ')';
    }
    paintRank();
    r.body.append(rankCard, record, standing, recNote, list);
    let recordShown = false;
    function paintStanding() {
      const on = recordShown && standingPct !== null;
      show(standing, on);
      if (on) put(standingPctEl, standingPct + '%');
    }
    function paintRecord() {
      let st = null;
      try { st = settings && settings.stats ? settings.stats() : null; } catch { st = null; }
      const any = !!st && (st.kills > 0 || st.matches > 0 || st.deaths > 0);
      show(record, any);
      show(recNote, !any);
      recordShown = any;
      paintStanding();
      if (!any) return;
      const late = intro.running || !intro.played ? 900 : 250;
      const kills = Math.max(0, st.kills | 0);
      const deaths = Math.max(0, st.deaths | 0);
      const mins = Math.floor(Math.max(0, num(st.secondsPlayed, 0)) / 60);
      // K/D with two decimals (the kills themselves with no deaths), the share of kills that were headshots, the
      // time in hours and minutes: each counts up as a whole number and is written by its own format.
      recKd.__fmt = (v) => (deaths > 0 ? (v / 100).toFixed(2) : String(v));
      recRate.__fmt = (v) => v + '%';
      recTime.__fmt = (v) => (v >= 60 ? Math.floor(v / 60) + 'h ' + two(v % 60) + 'm' : v + 'm');
      const figs = [[recKills, kills], [recHeads, st.headshots], [recMatches, st.matches],
        [recKd, deaths > 0 ? Math.round(kills / deaths * 100) : kills],
        [recRate, kills > 0 ? Math.round(Math.min(1, Math.max(0, num(st.headshots, 0)) / kills) * 100) : 0], [recTime, mins]];
      figs.forEach(([node, v], i) => {
        node.__nv = 0;
        node.__to = undefined;
        countTo(node, v | 0, 900, late + i * 70);
      });
    }
    const wordmark = r.head.querySelector('.m-logo');
    const who = el('div', 'm-who');
    const whoName = el('b');
    whoName.dataset.name = '1';
    const ver = el('div', 'm-ver');
    r.foot.append(who, ver);
    function paintWho(v) {
      who.textContent = '';
      if (v && v.signedIn && v.username) {
        whoName.textContent = v.username;          // a person's name: text, never markup
        who.append(document.createTextNode('Signed in as '), whoName);
      } else {
        whoName.textContent = (v && v.name) || 'Guest';
        who.append(document.createTextNode('Playing as '), whoName);
      }
    }
    try { paintWho(mb && mb.viewer ? mb.viewer() : null); } catch { paintWho(null); }
    try { if (mb && mb.onViewer) mb.onViewer(paintWho); } catch { /* the host's problem */ }
    let build = '';
    try { build = mb && mb.build ? mb.build() : ''; } catch { build = ''; }
    ver.textContent = build ? 'Build ' + build : (d.version ? String(d.version) : '');
    return {
      el: e, first: () => topItem || first, back() {}, enter() { paintRecord(); paintHints(); paintRank(); }, syncEntries, hints: paintHints, standing: paintStanding, rank: paintRank,
      parts: () => [wordmark, rankCard, record, standing, recNote].concat([...list.children], [r.foot]),
    };
  }

  // ---- a screen of another module (registerScreen) ------------------------------------------------------------------
  function buildExtra(id) {
    const def = EXTRA.get(id) || { label: id, render() {} };
    const e = screenEl(id, 'm-extra' + (def.bare ? ' bare ' + def.bare : ''));
    if (def.bare) return bareExtra(id, e);
    const r = rack(e, String(def.label || id), 'wide');
    r.name.prepend(foreignIcon(def.icon));
    const title = el('span', '', String(def.label || id));
    r.name.replaceChildren(r.name.firstChild, title);
    const body = el('div', 'm-extra-body m-scroll');
    r.body.append(body);
    const back = backBtn(() => goBack('main'));
    const footEnd = el('div', 'm-footend');
    r.foot.append(back, el('div', 'mid'), footEnd);
    let closer = null;
    let onBack = null;
    const api = {
      back: () => { if (cur && cur.name === id) goBack('main'); },
      setTitle: (text) => put(title, String(text === undefined || text === null ? '' : text)),
      setStatus: (text) => put(r.status, String(text === undefined || text === null ? '' : text)),
      toast: (text, ms) => toast(text, ms),
      foot: (node) => footEnd.append(node),
    };
    return {
      el: e,
      first: () => e.querySelector('[data-first]') || body.querySelector('button, input, [tabindex="0"]') || back,
      enter(data) {
        const now = EXTRA.get(id) || def;
        body.textContent = '';
        footEnd.textContent = '';
        put(title, String(now.label || id));
        put(r.status, '');
        try {
          const out = now.render(body, api, data || {});
          closer = typeof out === 'function' ? out : (out && out.close) || null;
          onBack = (out && out.back) || null;
        } catch (err) {
          body.append(el('p', 'm-lede', 'This screen did not open.'), el('p', 'm-note', String((err && err.message) || err)));
          setTimeout(() => { throw err; }, 0);
        }
      },
      leave() {
        const fn = closer;
        closer = null;
        if (fn) try { fn(); } catch (err) { setTimeout(() => { throw err; }, 0); }
      },
      back() { if (onBack) onBack(); else goBack('main'); },
    };
  }
  // A screen of another module without the rack (def.bare): all of it is the module's.
  function bareExtra(id, e) {
    e.append(el('div', 'm-scrim'));
    const body = el('div', 'm-bare');
    e.append(body);
    let out = null;
    const api = { back: () => goBack('main'), setTitle() {}, setStatus() {}, toast: (text, ms) => toast(text, ms), foot: (node) => body.append(node) };
    return {
      el: e,
      first: () => e.querySelector('[data-first]') || body.querySelector('button'),
      enter(data) {
        body.textContent = '';
        out = EXTRA.get(id).render(body, api, data || {}) || null;
      },
      leave() {
        const fn = typeof out === 'function' ? out : out && out.close;
        if (fn) try { fn(); } catch (err) { setTimeout(() => { throw err; }, 0); }
      },
      back() { if (out && out.back) out.back(); else goBack('main'); },
    };
  }
  // A registration came or went: its screen is built afresh the next time it opens, and the main menu's entries follow.
  function syncExtra(id) {
    const s = screens[id];
    if (s) {
      if (cur === s) showScreen('main');
      s.el.remove();
      delete screens[id];
    }
    if (EXTRA.has(id)) {
      BUILD[id] = () => buildExtra(id);
      if (EXTRA.get(id).bare) OVER_FEED[id] = 0;
      else { OVER_FEED[id] = FILM[id] = 1; RACK[id] = 'wide'; }
    } else {
      delete BUILD[id]; delete OVER_FEED[id]; delete FILM[id]; delete RACK[id];
    }
    if (screens.main) screens.main.syncEntries();
  }

  // ---- map lists (offline and online) ------------------------------------------------------------------------------
  // state: { map, mode? }. With waiting, each row says how many people wait in that map's public match of the mode.
  function mapCards(state, withWaiting) {
    const box = el('div', 'm-maps');
    // Each card: the map's moving picture (a still until it is hovered, focused or chosen), its name and line.
    const cards = maps.map((m) => {
      const b = button('m-map', null, () => {
        sound('click');
        state.map = m.id;
        paint();
        emit('mapPreview', { map: m.id });
      });
      const players = typeof m.players === 'number' ? 'Up to ' + m.players : String(m.players || '');
      const pv = createPreview(m.id);
      const pic = el('span', 'pic');
      pic.append(pv.el, el('i', 'sel'));
      if (m.isNew) pic.append(el('i', 'm-new', 'New'));
      b.append(pic, el('span', 'nm', String(m.name || m.id)), el('span', 'pl', players), el('span', 'bl', String(m.blurb || '')));
      const wt = withWaiting ? el('span', 'wt') : null;
      if (wt) b.append(wt);
      b.__id = m.id;
      b.__wt = wt;
      b.__prev = pv;
      b.__near = false;
      const near = (on) => { b.__near = on; b.__prev.play(on || b.__id === state.map); };
      b.addEventListener('pointerenter', () => near(true));
      b.addEventListener('pointerleave', () => near(false));
      b.addEventListener('focus', () => near(true));
      b.addEventListener('blur', () => near(false));
      box.append(b);
      return b;
    });
    function paint() {
      for (const b of cards) {
        b.setAttribute('aria-pressed', String(b.__id === state.map));
        b.__prev.play(b.__near || b.__id === state.map);
        if (b.__wt) {
          const w = waiting[state.mode === 'tdm' ? b.__id : b.__id + '-' + state.mode];
          const n = Array.isArray(w) ? w.length : (num(w, 0) | 0);
          put(b.__wt, n === 0 ? 'Nobody waiting' : (n === 1 ? '1 waiting' : n + ' waiting'));
          flag(b.__wt, 'none', n === 0);
        }
      }
    }
    paint();
    const stop = () => { for (const b of cards) { b.__near = false; b.__prev.play(false); } };
    return { el: box, paint, stop, current: () => cards.find((b) => b.__id === state.map) || cards[0] };
  }

  // ---- offline -----------------------------------------------------------------------------------------------------
  function buildOffline() {
    const e = screenEl('offline', 'm-offline');
    const r = rack(e, 'Practice with bots', 'wide');
    const grid = el('div', 'm-split m-scroll');
    const left = el('div', 'm-pane');
    const right = el('div', 'm-pane');
    const cards = mapCards(offline, false);
    left.append(el('h2', 'm-h2', 'Map'), cards.el);

    const sizeLabel = (n) => (offline.mode === 'ffa' ? (n * 2) + ' players' : n + 'v' + n);
    const sizePic = (n) => (offline.mode === 'ffa' ? ffaPic(n * 2) : teamsPic(n, n));
    const mode = segment(MODES.map(([v, l, isNew]) => [v, l, modePic(v), isNew]), () => offline.mode, (v) => {
      if (v === 'bomb' && offline.mode !== 'bomb') offline.teamSize = 5;      // five a side is what it is made for
      offline.mode = v;
      sset('offlineMode', v);
      relabel();
      size.paint();
    });
    const size = segment([2, 3, 4, 5, 6].map((n) => [n, sizeLabel(n), sizePic(n)]), () => offline.teamSize, (v) => { offline.teamSize = v; sset('teamSize', v); }, true);
    const skill = segment(BOT_SKILLS.map((name, i) => [i, name, SKILL_PICS[i]]), () => offline.botSkill, (v) => { offline.botSkill = v; sset('botSkill', v); });
    const goal = segment(GOALS.map(([v, l]) => [v, l, goalPic(v)]), () => offline.goal, (v) => { offline.goal = v; sset('endless', v === 0); });
    const rounds = segment(ROUNDS.map(([v, l]) => [v, l, goalPic(v)]), () => offline.rounds, (v) => { offline.rounds = v; sset('bombRounds', v); relabel(); });
    const roundsNote = el('p', 'm-note');
    const goalRow = field('Ends', goal.el);
    const roundsRow = field('Length', rounds.el, roundsNote);
    const health = segment(HEALTHS.map(([v, l]) => [v, l, healthPic(v)]), () => offline.health, (v) => { offline.health = v; sset('offlineHealth', v); paintHealthNote(); }, true);
    const healthNote = el('p', 'm-note');
    const paintHealthNote = () => put(healthNote, offline.health === 0
      ? 'Only a hit to the head counts, and it kills.'
      : 'How much everybody can take. A hit to the head does three times the damage.');
    paintHealthNote();
    const sizeName = el('div', 'm-field-l', 'Teams');
    function relabel() {
      size.buttons.forEach((b) => { size.setLabel(b, sizeLabel(b.__v)); size.setPic(b, sizePic(b.__v)); });
      put(sizeName, offline.mode === 'ffa' ? 'Players' : 'Teams');
      show(goalRow, offline.mode !== 'bomb');
      show(roundsRow, offline.mode === 'bomb');
      put(roundsNote, ROUNDS_NOTE[offline.rounds === 7 ? 1 : 0]);
      put(r.status, mapName(offline.map));
    }
    const sizeRow = field('', size.el);
    sizeRow.replaceChild(sizeName, sizeRow.firstChild);
    right.append(el('h2', 'm-h2', 'Match'), field('Mode', mode.el), sizeRow, field('Bots', skill.el), goalRow, roundsRow,
      field('Health', health.el, healthNote));
    grid.append(left, right);
    r.body.append(grid);

    const go = button('m-play', 'Deploy', () => {
      sound('deploy');
      sset('lastMap', offline.map);
      emit('playOffline', { map: offline.map, mode: offline.mode, teamSize: offline.teamSize, botSkill: offline.botSkill, goal: offline.mode === 'bomb' ? offline.rounds : offline.goal, health: offline.health });
    });
    r.foot.append(backBtn(() => goBack('main')), el('div', 'mid'), go);
    return {
      el: e,
      first: () => go,
      enter() {
        offline.botSkill = clamp(sget('botSkill', offline.botSkill) | 0, 0, 3);
        cards.paint(); mode.paint(); size.paint(); skill.paint(); goal.paint(); rounds.paint(); health.paint(); paintHealthNote(); relabel();
        if (offline.map) emit('mapPreview', { map: offline.map });
      },
      leave() { cards.stop(); },
      tick() { if (r.status.textContent !== mapName(offline.map)) put(r.status, mapName(offline.map)); },
      back() { goBack('main'); },
    };
  }

  // ---- online: the list of matches ---------------------------------------------------------------------------------------
  // Every match open now, each row with its map's moving picture. A row is chosen with a click, or by moving onto it
  // with the keys or the pad; Join match, a double click, or Enter or A on the chosen row joins it (through its
  // password first when it has one). Create match opens the form.
  function buildOnline() {
    const e = screenEl('online', 'm-online');
    const r = rack(e, 'Custom matches', 'wide');
    const backB = backBtn(() => goBack('main'));

    if (!d.onlineAvailable) {
      const box = el('div', 'm-pane one');
      box.append(ico(PIC.unavailable, 'big'), el('p', 'm-lede', 'Online play works when this page is opened on mindblown.ai, where the matches run.'),
        el('p', 'm-note', 'Practice with bots has the same maps and weapons.'));
      r.body.append(box);
      const go = button('m-play', 'Practice with bots', () => { sound('click'); showScreen('offline'); });
      r.foot.append(backB, el('div', 'mid'), go);
      return { el: e, first: () => go, back() { goBack('main'); } };
    }

    const head = el('div', 'm-h2row');
    const count = el('span', 'm-readout');
    const refreshB = button('m-btn sm', 'Refresh', () => { sound('click'); emit('refreshRooms', {}); });
    const side = el('div', 'm-h2side');
    side.append(count, refreshB);
    head.append(el('h2', 'm-h2', 'Matches'), side);
    const table = el('div', 'm-rooms');
    const cols = el('div', 'm-room hd');
    cols.append(el('span', 'pv'), el('span', 'ti', 'Match'), el('span', 'mp', 'Map and mode'), el('span', 'pp', 'Players'), el('span', 'lk'));
    const rowsBox = el('div', 'm-roomrows m-scroll');
    rowsBox.setAttribute('role', 'listbox');
    rowsBox.setAttribute('aria-label', 'Matches');
    const empty = el('div', 'm-empty pic');
    const emptyPic = el('div', 'ep');
    const emptyH = el('b');
    const emptyP = el('span');
    const emptyText = el('div');
    emptyText.append(emptyH, emptyP);
    empty.append(emptyPic, emptyText);
    table.append(cols, rowsBox, empty);
    // A guest (not signed in) cannot read the list of matches, but may take a seat in any public match, and make one.
    const guestBar = el('div', 'm-guestbar');
    guestBar.append(ico(PIC.signedout), el('span', '', 'You are playing as a guest. The public matches below are open to you, and you can create your own. Sign in on mindblown.ai to see every match and keep a record of your rounds.'));
    show(guestBar, false);
    r.body.append(head, guestBar, table);

    const hint = el('div', 'mid');
    const createB = button('m-btn', null, () => {
      if (createB.getAttribute('aria-disabled') === 'true') {
        sound('error');
        toast('Matches are made where this page runs on mindblown.ai.');
        return;
      }
      sound('click');
      showScreen('create');
    });
    createB.append(ico(['0 0 24 24', '<path d="M12 5v14M5 12h14"/>']), el('span', '', 'Create match'));
    const joinB = button('m-play', 'Join match', () => join());
    r.foot.append(backB, hint, createB, joinB);

    let sel = '';                     // the pool of the chosen match
    let live = false;                 // the screen is up: the pictures play
    let settle = false;               // the list came after the screen: the focus goes to its first match, once
    const rows = new Map();           // pool -> row
    const listed = () => (roomList.state === 'ok' || roomList.state === 'guest' ? roomList.rooms.filter((rm) => maps.some((m) => m.id === rm.map)) : []);
    const chosen = () => { const row = rows.get(sel); return row && row.b.isConnected ? row.b.__room : null; };
    const modeName = (mode) => (MODES.find((m) => m[0] === mode) || ['', 'Team deathmatch'])[1];
    function choose(pool) {
      if (sel === pool) return;
      sel = pool;
      for (const [p, row] of rows) row.b.setAttribute('aria-selected', String(p === pool));
      paintFoot();
    }
    function join() {
      const rm = chosen();
      if (!rm) { sound('error'); toast('Choose a match from the list first.'); return; }
      if (rm.full) { sound('error'); toast('That match is full.'); return; }
      if (rm.locked) { sound('click'); showScreen('join', { room: rm }); return; }
      sound('deploy');
      emit('joinRoom', { room: rm, password: '' });
    }
    function rowFor(room) {
      let row = rows.get(room.pool);
      if (!row) {
        const b = button('m-room', null, () => {
          const rm = b.__room;
          if (rm.full) { sound('error'); toast('That match is full.'); return; }
          const again = sel === rm.pool;
          choose(rm.pool);
          // The keys and the pad chose the row by moving onto it, so their Enter or A joins it; the pointer joins with
          // a double click or with Join match.
          if (again && root.dataset.nav === 'keys') join(); else sound('click');
        });
        b.setAttribute('role', 'option');
        b.addEventListener('dblclick', () => { if (sel === b.__room.pool && !b.__room.full) join(); });
        b.addEventListener('focus', () => { if (root.dataset.nav === 'keys' && !b.__room.full) choose(b.__room.pool); });
        row = {
          b, prev: null, map: '', mode: '', pv: el('span', 'pv'),
          nm: el('b', 'nm'), pub: el('em', 'pub', 'Public'), bt: el('em', 'bt', 'Bots'), hl: el('em', 'hl'), me: el('em', 'me', 'Yours'),
          ho: el('span', 'ho'), hoText: document.createTextNode(''), hn: el('span'),
          mp: el('span', 'mpn'), md: el('span'), mdPic: el('span', 'mdp'), pp: el('b'), lk: el('span', 'lk'),
        };
        row.lk.append(ico(lockPic(true)));
        const l1 = el('span', 'l1');
        l1.append(row.nm, row.pub, row.bt, row.hl, row.me);
        row.ho.append(row.hoText, row.hn);
        const ti = el('span', 'ti');
        ti.append(l1, row.ho);
        const l2 = el('span', 'l2');
        l2.append(row.mdPic, row.md);
        const mp = el('span', 'mp');
        mp.append(row.mp, l2);
        const pp = el('span', 'pp');
        pp.append(ico(PIC.people), row.pp);
        b.append(row.pv, ti, mp, pp, row.lk);
        rows.set(room.pool, row);
      }
      const quick = !!room.quick;
      row.b.__room = room;
      if (row.map !== room.map) {
        row.map = room.map;
        if (row.prev) row.prev.dispose();
        row.prev = createPreview(room.map);
        row.pv.replaceChildren(row.prev.el);
      }
      put(row.nm, quick ? 'Public match' : room.title || 'Match');
      if (quick) delete row.nm.dataset.name; else row.nm.dataset.name = '1';   // people's own words: masked like a name
      row.hoText.data = quick ? 'Open to everyone, no password' : room.host ? 'Hosted by ' : '';
      put(row.hn, quick ? '' : String(room.host || ''));
      if (!quick && room.host) row.hn.dataset.name = '1'; else delete row.hn.dataset.name;
      show(row.pub, quick);
      show(row.bt, !!room.bots);
      show(row.me, !!room.mine);
      const hl = typeof room.health === 'number' ? room.health : 100;
      show(row.hl, hl !== 100);
      put(row.hl, hl === 0 ? 'Headshots only' : hl + '% health');
      put(row.mp, mapName(room.map));
      put(row.md, modeName(room.mode));
      if (row.mode !== room.mode) { row.mode = room.mode; row.mdPic.replaceChildren(ico(modePic(room.mode))); }
      const known = room.people >= 0;
      put(row.pp, known ? (room.people | 0) + ' / ' + (room.seats | 0) : 'Open');
      flag(row.lk, 'on', !!room.locked);
      flag(row.b, 'full', !!room.full);
      row.b.setAttribute('aria-disabled', String(!!room.full));
      row.b.setAttribute('aria-selected', String(sel === room.pool));
      row.b.setAttribute('aria-label', (quick ? 'Public match' : room.title || 'Match') + ', ' + mapName(room.map) + ', ' + modeName(room.mode)
        + (hl !== 100 ? ', ' + healthName(hl) : '')
        + (known ? ', ' + (room.people | 0) + ' of ' + (room.seats | 0) + ' players' : ', open to everyone') + (room.bots ? ', bots fill empty places' : '')
        + (room.locked ? ', password' : '') + (room.full ? ', full' : ''));
      return row;
    }
    function paint() {
      const L = roomList;
      const list = listed();
      const known = new Set();
      const had = held();
      list.forEach((rm, i) => {
        const row = rowFor(rm);
        known.add(rm.pool);
        if (rowsBox.children[i] !== row.b) rowsBox.insertBefore(row.b, rowsBox.children[i] || null);
        row.prev.play(live);
      });
      let lost = false;
      for (const [pool, row] of rows) {
        if (known.has(pool)) continue;
        if (row.b === had) lost = true;
        if (row.prev) row.prev.dispose();
        row.b.remove();
        rows.delete(pool);
      }
      if (sel && !rows.has(sel)) sel = '';
      const guest = L.state === 'guest';
      createB.setAttribute('aria-disabled', String(L.state === 'unavailable'));
      show(guestBar, guest);
      show(cols, list.length > 0);
      show(rowsBox, list.length > 0);
      show(empty, list.length === 0);
      let pic = PIC.wait;
      if (L.state === 'ok' || guest) {
        pic = PIC.empty;
        put(emptyH, 'No matches yet. Create one.');
        put(emptyP, 'A match you create is listed here for everyone, and the list keeps itself up to date.');
      } else if (L.state === 'unavailable') {
        pic = PIC.unavailable;
        put(emptyH, 'No list of matches here');
        put(emptyP, 'Matches are listed when this page runs on mindblown.ai.');
      } else if (L.state === 'error') {
        pic = PIC.error;
        put(emptyH, 'The list did not load');
        put(emptyP, L.text || 'It tries again by itself.');
      } else {
        put(emptyH, 'Reading the list of matches');
        put(emptyP, 'One moment.');
      }
      if (emptyPic.__k !== pic) { emptyPic.__k = pic; emptyPic.replaceChildren(ico(pic)); }
      flag(empty, 'wait', pic === PIC.wait);
      readout();
      paintFoot();
      if (lost) focusOn(rowsBox.firstChild || createB);
      else if (settle && live && list.length) {
        settle = false;
        const h = held();
        const target = rowsBox.querySelector('.m-room:not(.full)');
        if (target && (!h || h === createB || h === backB)) focusOn(target);
      }
    }
    function paintFoot() {
      const rm = chosen();
      joinB.setAttribute('aria-disabled', String(!rm || !!rm.full));
      put(hint, rm ? '' : listed().length ? 'Choose a match, then Join match. Or make your own.' : '');
    }
    function readout() {
      const L = roomList;
      if (L.state === 'guest') { put(count, 'Public matches'); return; }
      if (L.state !== 'ok') { put(count, ''); return; }
      const n = listed().length;
      const ago = L.at > 0 ? Math.max(0, Math.round((performance.now() - L.at) / 1000)) : -1;
      put(count, (n === 1 ? '1 match' : n + ' matches') + (ago >= 0 ? ', updated ' + (ago < 2 ? 'now' : ago + ' s ago') : ''));
    }
    function paintWho() {
      const v = viewerNow();
      put(r.status, v && v.signedIn && v.username ? 'Signed in as ' + v.username : 'Playing as ' + ((v && v.name) || 'a guest'));
    }
    return {
      el: e,
      first() {
        const row = rows.get(sel);
        if (row && row.b.isConnected) return row.b;
        return rowsBox.querySelector('.m-room:not(.full)') || (createB.getAttribute('aria-disabled') === 'true' ? backB : createB);
      },
      enter() { live = true; settle = !rowsBox.querySelector('.m-room'); paint(); paintWho(); },
      leave() { live = false; for (const row of rows.values()) if (row.prev) row.prev.play(false); },
      paint() {},
      rooms: paint,
      tick() { readout(); paintWho(); },
      back() { goBack('main'); },
    };
  }

  // ---- create a match -------------------------------------------------------------------------------------------------
  function buildCreate() {
    const e = screenEl('create', 'm-create');
    const r = rack(e, 'Create match', 'wide');
    const grid = el('div', 'm-split m-scroll');
    const left = el('div', 'm-pane');
    const right = el('div', 'm-pane');
    const name = textInput('', 32);
    name.addEventListener('input', () => { create.title = name.value; });
    const cards = mapCards(create, false);
    const SEATS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const modeSeg = segment(MODES.map(([v, l, isNew]) => [v, l, modePic(v), isNew]), () => create.mode, (v) => {
      if (v === 'bomb' && create.mode !== 'bomb') create.seats = 10;
      create.mode = v;
      paintSeats();
      seatSeg.paint();
      show(createRounds, v === 'bomb');
    });
    const roundSeg = segment(ROUNDS.map(([v, l]) => [v, l, goalPic(v)]), () => create.rounds, (v) => { create.rounds = v; put(createRoundsNote, ROUNDS_NOTE[v === 7 ? 1 : 0]); });
    const createRoundsNote = el('p', 'm-note', ROUNDS_NOTE[0]);
    const createRounds = field('Length', roundSeg.el, createRoundsNote);
    show(createRounds, create.mode === 'bomb');
    const seatSeg = segment(SEATS.map((n) => [n, String(n), seatsPic(n, create.mode)]), () => create.seats, (v) => { create.seats = v; }, true);
    const paintSeats = () => { for (const b of seatSeg.buttons) seatSeg.setPic(b, seatsPic(b.__v, create.mode)); };
    const botSeg = segment([[true, 'Allow bots', botsPic(true)], [false, 'People only', botsPic(false)]], () => create.bots, (v) => { create.bots = v; paintBotNote(); });
    const botNote = el('p', 'm-note');
    const paintBotNote = () => put(botNote, create.bots
      ? 'Bots fill every place nobody has taken, and step aside when someone joins.'
      : 'Only people play. The match waits until at least two are in.');
    paintBotNote();
    const healthSeg = segment(HEALTHS.map(([v, l]) => [v, l, healthPic(v)]), () => create.health, (v) => { create.health = v; paintCreateHealth(); }, true);
    const createHealthNote = el('p', 'm-note');
    const paintCreateHealth = () => put(createHealthNote, create.health === 0
      ? 'Only a hit to the head counts, and it kills.'
      : 'How much everybody can take. A hit to the head does three times the damage.');
    paintCreateHealth();
    const guestNote = el('p', 'm-note guest');
    const pass = textInput('No password', 24);
    pass.type = 'password';
    pass.autocomplete = 'new-password';
    const lockBox = el('span', 'lkp');
    const passRow = el('div', 'm-passrow');
    passRow.append(lockBox, pass);
    const paintLock = () => {
      const closed = !!pass.value;
      if (lockBox.__c === closed) return;
      lockBox.__c = closed;
      lockBox.replaceChildren(ico(lockPic(closed)));
      flag(lockBox, 'on', closed);
    };
    pass.addEventListener('input', () => { create.password = pass.value; paintLock(); });
    left.append(field('Name', name, el('p', 'm-note', 'Everyone sees it in the list.')), el('h2', 'm-h2', 'Map'), cards.el);
    right.append(
      el('h2', 'm-h2', 'Match'),
      field('Mode', modeSeg.el),
      createRounds,
      field('Players', seatSeg.el),
      field('Bots', botSeg.el, botNote),
      field('Health', healthSeg.el, createHealthNote),
      field('Password', passRow, el('p', 'm-note', 'Optional. With one, the match shows a lock in the list and asks for it.')),
      guestNote,
    );
    grid.append(left, right);
    r.body.append(grid);
    const mid = el('div', 'mid');
    const go = button('m-play', 'Create match', submit);
    r.foot.append(backBtn(() => goBack('online')), mid, go);
    function submit() {
      sound('deploy');
      const v = viewerNow();
      const title = name.value.trim() || ((v && v.username ? v.username : 'My') + '\'s match');
      emit('createRoom', { title, map: create.map, mode: create.mode, rounds: create.rounds, seats: create.seats, password: pass.value, bots: create.bots !== false, health: create.health });
    }
    name.__enter = submit;
    pass.__enter = submit;
    return {
      el: e,
      first: () => name,
      enter() {
        const v = viewerNow();
        name.placeholder = (v && v.username ? v.username : 'My') + '\'s match';
        name.value = create.title;
        pass.value = create.password;
        cards.paint(); modeSeg.paint(); seatSeg.paint(); botSeg.paint(); healthSeg.paint(); paintSeats(); paintBotNote(); paintLock(); paintCreateHealth();
        // A guest may make a match too (a public seat needs no account); only the list needs one.
        const guest = roomList.state === 'guest' || !(v && v.signedIn);
        go.setAttribute('aria-disabled', 'false');
        put(mid, '');
        put(guestNote, guest ? 'You are playing as a guest. Your match is listed once a signed-in player is in it; until then, share its link from the pause menu.' : '');
        show(guestNote, guest);
        put(r.status, v && v.signedIn && v.username ? 'Hosted by ' + v.username : 'Hosted by ' + ((v && v.name) || 'a guest'));
      },
      leave() { cards.stop(); },
      back() { goBack('online'); },
    };
  }

  // ---- the password of a locked match --------------------------------------------------------------------------------------
  function buildJoin() {
    const e = screenEl('join', 'm-join');
    const r = rack(e, 'Join match', 'narrow');
    const card = el('div', 'm-joincard');
    const pic = el('span', 'pic');
    const title = el('h2', 'm-h2');
    title.dataset.name = '1';
    const meta = el('p', 'm-note');
    card.append(pic, title, meta);
    const pass = textInput('Password', 24);
    pass.type = 'password';
    pass.autocomplete = 'off';
    const passRow = el('div', 'm-passrow');
    const lockBox = el('span', 'lkp on');
    lockBox.append(ico(lockPic(true)));
    passRow.append(lockBox, pass);
    r.body.append(card, field('Password', passRow, el('p', 'm-note', 'This match has a password. Ask the person who made it.')));
    let room = null;
    let prev = null;
    const go = button('m-play', 'Join', submit);
    r.foot.append(backBtn(() => goBack('online')), el('div', 'mid'), go);
    function submit() {
      if (!room) return;
      if (!pass.value) { sound('error'); toast('Type the match\'s password first.'); focusOn(pass); return; }
      sound('deploy');
      emit('joinRoom', { room, password: pass.value });
    }
    pass.__enter = submit;
    return {
      el: e,
      first: () => pass,
      enter(data) {
        room = data && data.room ? data.room : null;
        pass.value = '';
        if (prev) prev.dispose();
        prev = room && room.map ? createPreview(room.map) : null;
        pic.replaceChildren(...(prev ? [prev.el] : []));
        if (prev) prev.play(true);
        put(title, room ? room.title || 'Match' : '');
        put(meta, room ? [mapName(room.map), (MODES.find((m) => m[0] === room.mode) || ['', ''])[1], room.people > 0 || room.seats > 0 ? (room.people | 0) + ' of ' + (room.seats | 0) + ' places taken' : '',
          room.bots === true ? 'bots fill the empty places' : room.bots === false ? 'people only' : ''].filter(Boolean).join(', ') : '');
        put(r.status, room && room.host ? 'Hosted by ' + room.host : '');
        if (room && room.host) r.status.dataset.name = '1'; else delete r.status.dataset.name;
      },
      leave() { if (prev) prev.play(false); },
      back() { goBack('online'); },
    };
  }

  // ---- lobby: a named room that waits for its people (a link to one) -------------------------------------------------
  function buildLobby() {
    const e = screenEl('lobby', 'm-lobby');
    const r = rack(e, 'Room', 'wide');
    const count = r.status;
    const grid = el('div', 'm-split m-scroll');
    const left = el('div', 'm-pane');
    const right = el('div', 'm-pane');
    const seatBox = el('div', 'm-seats');
    left.append(el('h2', 'm-h2', 'Who is here'), seatBox);

    const linkText = el('div', 'm-link');
    const copy = button('m-btn', 'Copy link', () => {
      sound('click');
      const link = lobby.link;
      const fail = () => toast('Copying did not work here. Select the link and copy it by hand.');
      try {
        if (link && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(() => toast('Link copied.'), fail);
        else fail();
      } catch { fail(); }
      emit('copyLink', { link });
    });
    const invite = button('m-btn', 'Invite', () => { sound('click'); emit('invite', { room: lobby.room }); });
    const row = el('div', 'm-acts');
    row.append(copy, invite);
    const refusal = el('div', 'm-refusal');
    right.append(el('h2', 'm-h2', 'Link to this room'), linkText, row,
      el('p', 'm-note', 'The match starts when every place is taken. Anyone who opens the link takes one.'), refusal);
    grid.append(left, right);
    r.body.append(grid);
    const leave = backBtn(() => { sound('back'); emit('leaveRoom', {}); }, 'Leave');
    leave.classList.add('warn');
    r.foot.append(leave, el('div', 'mid'));

    const rows = [];
    function paint() {
      const seats = Math.max(lobby.seats | 0, lobby.present.length);
      put(count, lobby.present.length + ' of ' + seats + ' here');
      for (let i = 0; i < seats; i++) {
        let rw = rows[i];
        if (!rw) {
          const box = el('div', 'm-seat');
          const no = el('span', 'no');
          const nm = el('span', 'nm');
          const tg = el('span', 'tg');
          const rb = rankBadge(0);
          box.append(no, ico(PIC.people), rb, nm, tg);
          seatBox.append(box);
          rw = rows[i] = { box, no, nm, tg, rb };
        }
        const who = lobby.present.find((s) => s && (s.seat | 0) === i + 1);
        show(rw.box, true);
        put(rw.no, two(i + 1));
        put(rw.nm, who ? String(who.username || (who.mine && viewerNow() && viewerNow().name) || 'Guest ' + (i + 1)) : 'Open place');     // textContent: a person's name
        if (who) rw.nm.dataset.name = '1'; else delete rw.nm.dataset.name;
        flag(rw.box, 'me', !!(who && who.mine));
        show(rw.rb, !!(who && who.mine && rankInfo && rankInfo.index));
        if (rankInfo) setBadge(rw.rb, rankInfo.index);
        flag(rw.box, 'here', !!who);
        flag(rw.box, 'open', !who);
      }
      for (let i = seats; i < rows.length; i++) show(rows[i].box, false);
      put(linkText, lobby.link || 'The link is on its way.');
      copy.setAttribute('aria-disabled', String(!lobby.link));
      put(refusal, lobby.refusal);
      show(refusal, !!lobby.refusal);
    }
    return {
      el: e,
      first: () => copy,
      enter(data) {
        if (data && typeof data.refusal === 'string') lobby.refusal = data.refusal;
        else if (data && typeof data.text === 'string') lobby.refusal = data.text;
        paint();
      },
      paint,
      back() {},
    };
  }

  // ---- the loadout ----------------------------------------------------------------------------------------------------
  // Held in weapons.js's own form, [primary, secondary, sight, armour, bits, secondary bits], and changed only through
  // its gunsmith (wp_slotsFor, wp_fitted, wp_withPart): every weapon and every part of the table shows up here by
  // itself. Without those functions (an older weapons.js) the screen still offers the weapons and the armour.
  const smith = {
    valid: (l) => (typeof W.wp_validLoadout === 'function' ? W.wp_validLoadout(l, 1e9) : l),
    cost: (l) => (typeof W.wp_cost === 'function' ? W.wp_cost(l) : 0),
    slots: (id) => (typeof W.wp_slotsFor === 'function' ? W.wp_slotsFor(id) : []),
    fitted: (l, s) => (typeof W.wp_fitted === 'function' ? W.wp_fitted(l, s) : (s === 0 && l[2] ? [l[2]] : [])),
    withPart: (l, s, place, id) => (typeof W.wp_withPart === 'function' ? W.wp_withPart(l, s, place, id) : l),
    fromSaved: (o) => (typeof W.wp_fromSaved === 'function' ? W.wp_fromSaved(o)
      : [o.primary, o.secondary, typeof o.sight === 'string' ? o.sight : '', o.armour | 0, 0, 0]),
    toSaved: (l, parts) => (typeof W.wp_toSaved === 'function' ? W.wp_toSaved(l, parts)
      : { primary: l[0], secondary: l[1], sight: l[2] || '', armour: l[3] | 0, parts: parts || {} }),
    stats: (l, s) => (typeof W.wp_stats === 'function' ? W.wp_stats(l, s) : null),
  };
  const partCost = (id) => (id && partById.has(id) ? partById.get(id).cost : 0);
  const partName = (id) => (id && partById.has(id) ? partById.get(id).name
    : (W.wp_part && W.wp_part(id) ? String(W.wp_part(id).name || id) : String(id || '')));
  const costOf = (l) => smith.cost(l);
  const slotOf = (kind) => (kind === 'secondary' ? 1 : 0);
  const defaultSight = (w) => (w ? w.parts.find((id) => partById.has(id) && partById.get(id).place === 'sight') || '' : '');
  let savedParts = {};
  // What is bought and worn (armoury.js, setArmoury). Without it everything is there.
  let arms = null;
  let armsOff = null;
  const lockedKind = (kind, value) => {
    if (!arms) return false;
    if (kind === 'primary' || kind === 'secondary') return !arms.owns('weapon', value);
    return kind === 'part' && !!value && !!value.id && !arms.owns('part', value.id);
  };
  const skinOn = (id) => (arms ? arms.skinOf(id) : '');
  function withChange(kind, value) {
    if (kind === 'primary' || kind === 'secondary') {
      const saved = smith.toSaved(lo, savedParts);
      saved[kind] = value;
      if (kind === 'primary') saved.sight = sightMem[value] !== undefined ? sightMem[value] : defaultSight(weaponById.get(value));
      return smith.valid(smith.fromSaved(saved));
    }
    if (kind === 'armour') { const n = lo.slice(); n[3] = value; return n; }
    if (kind === 'part' && value) return smith.withPart(lo, value.slot, value.place, value.id);
    return lo;
  }
  // What a saved loadout becomes: known ids, then cut down to the supply in weapons.js's own order.
  function adopt(saved) {
    const src = saved && typeof saved === 'object' ? saved : {};
    if (!Array.isArray(saved) && src.parts && typeof src.parts === 'object') savedParts = { ...src.parts };
    let out = Array.isArray(saved) ? smith.valid(saved) : smith.valid(smith.fromSaved({ ...src, parts: savedParts }));
    if (arms) out = arms.allowed(out);
    if (costOf(out) > dep.supply && typeof W.wp_validLoadout === 'function') out = W.wp_validLoadout(out, dep.supply);
    return out;
  }
  function choose(kind, value) {
    if (lockedKind(kind, value)) {
      sound('error');
      const name = kind === 'part' ? partName(value.id) : (weaponById.get(value) || { name: 'This weapon' }).name;
      toast(name + ' is locked. Buy it in the Shop in the main menu.', 3600);
      return false;
    }
    let next = withChange(kind, value);
    if (arms) next = arms.allowed(next);
    if (costOf(next) > dep.supply) { sound('error'); return false; }
    lo = next;
    sightMem[lo[0]] = lo[2];
    savedParts = smith.toSaved(lo, savedParts).parts || savedParts;
    sound('click');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveLoadout, SAVE_AFTER_MS);
    paintDeploy();
    return true;
  }
  const saveLoadout = () => sset('loadout', smith.toSaved(lo, savedParts));
  // A weapon and what is fitted to it, as one price.
  const kitCost = (l, slot) => {
    const w = weaponById.get(l[slot]);
    return (w ? w.cost : 0) + smith.fitted(l, slot).reduce((n, id) => n + partCost(id), 0);
  };
  const costText = (node, cost) => { put(node, cost > 0 ? String(cost) : 'free'); flag(node, 'free', !(cost > 0)); };

  // The numbers panel, from weapons.js's own stats of a loadout (parts and armour applied). Bars are measured
  // against the strongest weapon of the table, so a new weapon is scaled with the rest.
  // Headshot, shots and time to kill: weapons.js's own damage of a hit 10 m off (falloff included) on a target without
  // plates (WP_HEALTH), every pellet of a shot on it; the time is those shots at the weapon's cycle.
  const KILL_AT = 10;
  const HEALTH = typeof W.WP_HEALTH === 'number' ? W.WP_HEALTH : 100;
  const hitDamage = (s, zone) => (typeof W.wp_damage === 'function' ? W.wp_damage(s, zone, KILL_AT) : NaN);
  const shotsToKill = (s) => {
    const d = hitDamage(s, 1) * Math.max(1, s.pellets | 0);
    return d > 0 ? Math.max(1, Math.ceil(HEALTH / d - 1e-9)) : NaN;
  };
  const GSTATS = [
    { l: 'Fire rate', f: (s) => (s.shot > 0 ? 60 / s.shot : 0), t: (v) => Math.round(v) + ' rpm', better: 1 },
    { l: 'Damage', f: (s) => s.dmg * Math.max(1, s.pellets | 0), t: (v, s) => (s.pellets > 1 ? Math.round(s.dmg) + ' x ' + s.pellets : String(Math.round(v))), better: 1 },
    { l: 'Headshot', f: (s) => Math.min(hitDamage(s, 0) * Math.max(1, s.pellets | 0), HEALTH), t: (v) => (v >= HEALTH ? 'One-shot kill' : Math.round(v) + ' of ' + HEALTH), better: 1 },
    { l: 'Shots to kill', f: shotsToKill, t: (v) => v + (v === 1 ? ' shot' : ' shots'), better: -1 },
    { l: 'Time to kill', f: (s) => (shotsToKill(s) - 1) * num(s.cycleMs, s.shot * 1000), t: (v) => (v > 0 ? Math.round(v) + ' ms' : 'One shot'), better: -1 },
    { l: 'Range', f: (s) => s.range, t: (v) => Math.round(v) + ' m', better: 1 },
    { l: 'Penetration', f: (s) => s.pen, t: (v) => String(Math.round(v)), better: 1 },
    { l: 'Vertical recoil', f: (s) => s.kickV, t: (v) => v.toFixed(2), better: -1 },
    { l: 'Sideways recoil', f: (s) => s.kickH, t: (v) => v.toFixed(2), better: -1 },
    { l: 'Spread', f: (s) => s.spread * 1000, t: (v) => v.toFixed(1) + ' cm at 10 m', better: -1 },
    { l: 'Aiming speed', f: (s) => s.ads, t: (v) => v.toFixed(2), better: 1 },
    { l: 'Reload', f: (s) => s.reload, t: (v) => v.toFixed(1) + ' s', better: -1 },
    { l: 'Pace', f: (s, a) => s.mob * a, t: (v) => v.toFixed(1) + ' m/s', better: 1 },
    { l: 'Heard from', f: (s) => s.noise, t: (v) => Math.round(v) + ' m', better: -1 },
    { l: 'Magazine', f: (s) => s.mag, t: (v) => v + ' rounds', better: 1 },
  ];
  const statMax = GSTATS.map((g) => {
    let m = 0;
    for (const w of cat.weapons) {
      const st = smith.stats(w.slot === 'primary' ? [w.id, secondaries[0] ? secondaries[0].id : '', '', 0, 0, 0]
        : [primaries[0] ? primaries[0].id : '', w.id, '', 0, 0, 0], w.slot === 'primary' ? 0 : 1);
      if (!st) continue;
      const v = g.f(st, 1);
      if (Number.isFinite(v) && v > m) m = v;
    }
    return m > 0 ? m * 1.12 : 1;
  });
  const modeText = (s) => (s.mode === 'auto' ? 'Full automatic' : s.mode === 'burst' ? 'Burst of ' + (s.burst | 0) : 'Semi-automatic');
  // What a part does, in words, from its own factors.
  const EFFECT = [
    ['recoil', 'recoil', -1], ['kick', 'kick', -1], ['spread', 'spread', -1], ['ads', 'aiming speed', 1], ['mob', 'pace', 1],
    ['reload', 'reload speed', 1], ['mag', 'rounds in the magazine', 1], ['noise', 'heard from', -1], ['range', 'range', 1],
    ['hip', 'spread from the hip', -1], ['aim', 'sway while aiming', -1],
  ];
  function partWords(id) {
    const p = W.wp_part ? W.wp_part(id) : null;
    const text = PART_TEXT[id] ? PART_TEXT[id][1] : '';
    if (!p) return text;
    const bits = [];
    for (const [k, label] of EFFECT) {
      const f = p[k];
      if (typeof f !== 'number' || !(f > 0) || Math.abs(f - 1) < 0.005) continue;
      const pct = Math.round(Math.abs(f - 1) * 100);
      bits.push((f > 1 ? 'more ' : 'less ') + label + ' (' + (f > 1 ? '+' : '-') + pct + '%)');
    }
    const line = bits.length ? upperFirst(bits.join(', ')) + '.' : '';
    return [text, line].filter(Boolean).join(' ');
  }

  // Pictures of a weapon: the game's own model under studio light when the art is there, the drawing otherwise.
  function gunMarkup(w, sightId) {
    const g = GUNS[w.id] || GUNS[w.model] || GUNS.m4a1;
    const v = (g.variants && g.variants[w.id]) || {};
    let s = '<path d="' + g.body + (v.barrel !== undefined ? v.barrel : g.barrel) + '"/><path class="ln" d="' + g.line + (v.line || '') + '"/>';
    if (g.sight) s += '<path class="pt" transform="translate(' + g.sight[0] + ' ' + g.sight[1] + ')" d="' + (SIGHTS[sightId] || SIGHTS['']) + '"/>';
    return s;
  }
  function picture(box, w, parts, pw, ph) {
    const key = w.id + '|' + parts.join(',') + '|' + (art ? 'a' : 's') + skinOn(w.id);
    if (box.__gun === key) return;
    box.__gun = key;
    box.textContent = '';
    if (art) box.append(art.thumb(w.id, parts, pw || 480, ph || 200, skinOn(w.id)));
    else box.append(svg((GUNS[w.id] || GUNS[w.model] || GUNS.m4a1).box, 'm-gun', gunMarkup(w, parts.find((id) => partById.has(id) && partById.get(id).place === 'sight') || ''), 'xMidYMid meet'));
  }

  function supplyBlock() {
    const box = el('div', 'm-supply');
    const ln = el('div', 'ln');
    const lb = el('span', 'lb');
    const nu = el('span', 'nu');
    ln.append(lb, nu);
    const mk = el('div', 'mk');
    box.append(ln, mk);
    const marks = [];
    return {
      el: box,
      // spent: what the loadout costs now; would: what it would cost with the thing under the pointer.
      paint(supply, spent, would) {
        while (marks.length < supply) { const m = el('i'); mk.append(m); marks.push(m); }
        flag(mk, 'many', supply > 22);
        for (let i = 0; i < marks.length; i++) {
          show(marks[i], i < supply);
          flag(marks[i], 'on', i < would);
          flag(marks[i], 'was', i >= would && i < spent);
        }
        put(lb, 'supply left of ' + supply);
        countTo(nu, Math.max(0, supply - would));
        flag(nu, 'over', would > supply);
      },
    };
  }

  // ---- deploy ------------------------------------------------------------------------------------------------------
  let deployUi = null;
  let art = null;
  function playState() {
    if (!armouryReady) return { word: 'Stand by', sub: '', ok: false };
    if (costOf(lo) > dep.supply) return { word: 'Play', sub: '', ok: false };
    if (dep.edit) return { word: 'Done', sub: '', ok: true };
    const left = dep.respawnAt - performance.now();
    if (left > 0) return { word: 'Play', sub: 'ready in ' + Math.ceil(left / 1000) + ' s', ok: false };
    if (!dep.canPlay) return { word: 'Stand by', sub: '', ok: false };
    return { word: 'Play', sub: '', ok: true };
  }
  function playButton() {
    const b = button('m-play', null, () => {
      if (!playState().ok) { sound('error'); return; }
      sound('deploy');
      clearTimeout(saveTimer);
      const saved = smith.toSaved(lo, savedParts);
      sset('loadout', saved);
      emit(dep.edit ? 'editDone' : 'deploy', { ...saved, lo: lo.slice() });
    });
    const word = document.createTextNode('Play');
    const sub = el('small');
    const wrap = el('span');
    wrap.append(word, sub);
    b.append(wrap);
    return {
      el: b,
      paint(st) {
        if (word.data !== st.word) word.data = st.word;
        put(sub, st.sub);
        show(sub, !!st.sub);
        if (b.__ok !== st.ok) { b.__ok = st.ok; b.setAttribute('aria-disabled', String(!st.ok)); }
      },
    };
  }

  function buildDeploy() {
    const e = screenEl('deploy', 'm-deploy');
    // -- the bar page
    const bar = el('div');
    const scoreBox = el('div', 'm-score m-glass');
    const scoreA = el('b', 'a', '0');
    const scoreB = el('b', 'b', '0');
    const scoreLa = el('span', 'la', 'YOUR TEAM');
    const scoreLb = el('span', 'lb', 'ENEMY');
    scoreBox.append(el('i', 'ba'), el('i', 'bb'), scoreLa, scoreA, el('i', 'dv'), scoreB, scoreLb);
    const modeLine = el('div', 'm-mode');
    const row = el('div', 'm-bar');
    function card(cls, title, pageName) {
      const b = button('m-card m-glass ' + cls, null, () => { if (!armouryReady) return; sound('click'); openPage(pageName); });
      b.__glassR = 2;
      const o = { el: b, t: el('span', 't m-label', title), c: el('span', 'c'), p: el('span', 'p'), n: el('span', 'n'), s: el('span', 's'), mod: el('span', 'mod', 'Modify') };
      if (armouryReady) b.append(o.p, o.t, o.c, o.n, o.s, o.mod);
      else b.append(o.t, el('span', 'wait', 'waiting for the armoury'));
      row.append(b);
      return o;
    }
    const cMain = card('w1', 'Main weapon', 'primary');
    const cSecond = card('w2', 'Secondary', 'secondary');
    const cParts = card('', 'Attachments', 'primary');
    cParts.p.classList.add('parts');
    const cArmour = card('', 'Armour', 'armour');
    const plates = el('span', 'm-plates');
    const plateEls = [];
    for (let i = 1; i < Math.max(cat.armour.length, 3); i++) { const pl = el('i'); plates.append(pl); plateEls.push(pl); }
    cArmour.p.append(plates);
    const playCol = el('div', 'm-playcol');
    const barSupply = supplyBlock();
    const barPlay = playButton();
    playCol.append(barSupply.el, barPlay.el);
    show(barSupply.el, armouryReady);
    row.append(el('div', 'gap'), playCol);
    bar.append(el('div', 'm-shade-bot'), scoreBox, modeLine, row, el('div', 'm-small', 'Developed with Mindblown.ai'));

    // -- the armoury pages: the gunsmith
    const pageBox = el('div');
    pageBox.append(el('div', 'm-scrim'));
    const pg = page(pageBox, '');
    const tabs = el('div', 'm-tabs');
    tabs.setAttribute('role', 'tablist');
    const gunPic = (model) => { const g = GUNS[model]; return [g.box, '<path d="' + g.body + g.barrel + '"/>']; };
    const tabPics = { primary: gunPic('m4a1'), secondary: gunPic('falcon'), armour: PIC.armour };
    const tabEls = [['primary', 'Main weapon'], ['secondary', 'Secondary'], ['armour', 'Armour']].map(([name, label]) => {
      const b = button('m-tab ic', null, () => { sound('click'); openPage(name); });
      b.append(ico(tabPics[name], name === 'armour' ? '' : 'solid'), el('span', '', label));
      b.setAttribute('role', 'tab');
      b.__page = name;
      tabs.append(b);
      return b;
    });
    const pageSupply = supplyBlock();
    pg.head.append(tabs, pageSupply.el);
    const arm = el('div', 'm-arm');
    pg.body.append(arm);
    const pagePlay = playButton();
    pg.foot.append(backBtn(() => closePage()), el('div', 'mid'), pagePlay.el);

    const list = el('div', 'm-list m-scroll');
    const bench = el('div', 'm-bench');
    const gunBox = el('div', 'gun');
    const spinNote = el('div', 'spin', 'Drag to turn');
    bench.append(gunBox, spinNote);
    const strip = el('div', 'm-strip');
    const stats = el('div', 'm-stats');
    const acards = el('div', 'm-acards');
    const headnote = el('div', 'm-headnote', 'Head hits bypass all plates.');

    // The control the pointer or the keys are on counts as bought: mark() reads __pv.
    const hover = (node, kind, value) => { node.__pv = { kind, value }; };
    const rowsOf = {};
    for (const [kind, ws] of [['primary', primaries], ['secondary', secondaries]]) {
      rowsOf[kind] = ws.map((w) => {
        const b = button('m-wrow', null, () => choose(kind, w.id));
        const o = { el: b, w, n: el('span', 'n', w.name), k: el('span', 'k', w.kind), c: el('span', 'c'), p: el('span', 'p') };
        o.l = el('span', 'lk');
        o.l.append(ico(PIC.lock), el('span', '', 'Shop'));
        b.append(o.p, o.n, o.k, o.c, o.l);
        hover(b, kind, w.id);
        return o;
      });
    }
    // The places of the weapon on the bench, each a row of parts: built again when the weapon changes.
    // Every tile has a picture: the drawing of its part at once, then, with the art, the part itself on the weapon
    // (weaponart.js partShots), one place a frame so opening the page never stalls on it.
    let stripKey = '';
    let tileEls = [];
    let shotJobs = [];
    function buildStrip(kind) {
      const slot = slotOf(kind);
      const id = lo[slot];
      const key = kind + '|' + id;
      if (key === stripKey) return;
      stripKey = key;
      strip.textContent = '';
      tileEls = [];
      shotJobs = [];
      const places = smith.slots(id);
      if (!places.length) { strip.append(el('p', 'm-note', 'This weapon takes no parts.')); return; }
      for (const pl of places) {
        const group = el('div', pl.parts.length > 1 ? 'm-slot wide' : 'm-slot');
        const tiles = el('div', 'm-tiles');
        group.append(el('h3', '', pl.name || upperFirst(String(pl.place))), tiles);
        const job = { key, weapon: id, ids: pl.parts.slice(), tiles: [] };
        for (const pid of [''].concat(pl.parts)) {
          const v = { slot, place: pl.place, id: pid };
          const b = button('m-tile', null, () => choose('part', v));
          const label = pid ? partName(pid) : (pl.place === 'sight' ? IRON_TEXT[0] : 'None');
          const o = { el: b, v, p: el('span', 'p'), c: el('span', 'c'), f: el('span', 'f', 'Fitted') };
          o.p.append(ico(partPic(pl.place, pid)));
          o.l = el('span', 'lk');
          o.l.append(ico(PIC.lock), el('span', '', 'Shop'));
          b.append(o.p, el('span', 'n', label), o.c, o.f, o.l);
          costText(o.c, partCost(pid));
          hover(b, 'part', v);
          tiles.append(b);
          tileEls.push(o);
          job.tiles.push(o);
        }
        if (art && typeof art.partShots === 'function') shotJobs.push(job);
        strip.append(group);
      }
    }
    function runShots(job) {
      if (job.key !== stripKey) return;
      let shots = null;
      try { shots = art.partShots(job.weapon, job.ids, 256, 128); } catch (err) { console.warn('menu: part pictures: ' + (err && err.message)); }
      if (!shots) return;
      for (const o of job.tiles) {
        const c = shots[o.v.id];
        if (!c) continue;
        o.p.replaceChildren(c);
        flag(o.el, 'shot', true);
      }
    }
    // the stats panel
    const stName = el('div', 'n');
    const stKind = el('div', 'k');
    const stRows = el('div', 'rows');
    const stDesc = el('div', 'desc');
    stats.append(stName, stKind, stRows, stDesc);
    const modeRow = el('div', 'm-st');
    const modeV = el('span', 'v');
    modeRow.append(el('span', 'l', 'Fire mode'), modeV);
    stRows.append(modeRow);
    const statEls = GSTATS.map((def, i) => {
      const r = el('div', 'm-st');
      const o = { r, def, max: statMax[i], v: el('span', 'v'), base: el('i'), diff: el('i', 'd') };
      const b = el('span', 'b');
      b.append(o.base, o.diff);
      r.append(el('span', 'l', def.l), o.v, b);
      stRows.append(r);
      return o;
    });
    // the armour cards
    const armourEls = cat.armour.map((a, i) => {
      const b = button('m-acard', null, () => choose('armour', i));
      const torso = el('div', 'torso');
      torso.append(svg('-116 -12 232 226', 'm-torso', TORSO + (i >= 1 ? TORSO_LIGHT : '') + (i >= 2 ? TORSO_HEAVY : '')));
      const hd = el('div', 'hd');
      const c = el('span', 'c');
      hd.append(el('span', 'n', a.name), c);
      costText(c, a.cost);
      const ft = el('div', 'ft');
      const worn = el('span', 'w', 'Worn');
      ft.append(el('span', '', Math.round(a.pace * 100) + '% of the pace'), worn);
      b.append(torso, hd, el('div', 'd', a.desc), ft);
      hover(b, 'armour', i);
      acards.append(b);
      return { el: b, worn };
    });

    // dragging the weapon on the bench turns it
    let dragX = null;
    bench.addEventListener('pointerdown', (ev) => { dragX = pointX(ev); try { bench.setPointerCapture(ev.pointerId); } catch { /* gone */ } });
    bench.addEventListener('pointermove', (ev) => { if (dragX === null || !art) return; art.turntable.drag(pointX(ev) - dragX); dragX = pointX(ev); });
    const endDrag = () => { dragX = null; };
    bench.addEventListener('pointerup', endDrag);
    bench.addEventListener('pointercancel', endDrag);

    e.append(bar, pageBox);

    function openPage(name) {
      const was = dep.page;
      dep.page = name;
      dep.preview = null;
      arm.textContent = '';
      if (name === 'armour') arm.append(acards, headnote, stats);
      else {
        list.textContent = '';
        for (const o of rowsOf[name]) list.append(o.el);
        stripKey = '';
        arm.append(list, bench, strip, stats);
      }
      paintDeploy();
      applyChrome();
      if (was !== name) focusFirst();
    }
    function closePage() {
      if (!dep.page) return;
      sound('back');
      dep.page = '';
      dep.preview = null;
      if (scene) scene.setGun(null);
      paintDeploy();
      applyChrome();
      focusFirst();
    }

    function paintStats(subject) {
      const slot = dep.page === 'secondary' ? 1 : 0;
      const base = smith.stats(lo, slot);
      const next = smith.stats(subject, slot);
      if (!base || !next) return;
      const wNext = weaponById.get(subject[slot]);
      put(stName, wNext ? wNext.name : '');
      put(stKind, wNext ? wNext.kind : '');
      put(modeV, modeText(next));
      // Another weapon under the pointer is read on its own; a part or an armour against what is on now.
      const compare = subject[slot] === lo[slot];
      const paceA = (cat.armour[lo[3]] || cat.armour[0]).pace;
      const paceB = (cat.armour[subject[3]] || cat.armour[0]).pace;
      for (const o of statEls) {
        const vb = o.def.f(next, paceB);
        const va = compare ? o.def.f(base, paceA) : vb;
        const has = Number.isFinite(vb);
        show(o.r, has);
        if (!has) continue;
        put(o.v, o.def.t(vb, next));
        const a = clamp(va / o.max, 0.02, 1);
        const b = clamp(vb / o.max, 0.02, 1);
        const changed = Math.abs(a - b) > 1e-4;
        const good = (b - a) * o.def.better > 0;
        const low = Math.min(a, b);
        o.base.style.transform = 'scaleX(' + low.toFixed(4) + ')';
        o.diff.style.transform = 'translateX(' + (low * 100).toFixed(2) + '%) scaleX(' + (changed ? Math.abs(a - b) : 0).toFixed(4) + ')';
        flag(o.diff, 'dn', changed && !good);
        flag(o.v, 'up', changed && good);
        flag(o.v, 'dn', changed && !good);
      }
      const pv = dep.preview;
      let desc = '';
      if (pv && pv.kind === 'part') desc = pv.value.id ? partWords(pv.value.id) : (pv.value.place === 'sight' ? IRON_TEXT[1] : 'Nothing in this place.');
      else if (dep.page !== 'armour') desc = smith.fitted(subject, slot).map(partName).join(', ');
      if (pv && lockedKind(pv.kind, pv.value)) desc = 'Locked: buy it in the Shop in the main menu. ' + desc;
      put(stDesc, desc);
      show(stDesc, !!desc);
    }

    // What changes with the thing under the pointer: the supply and the numbers.
    function paintPreview() {
      const pv = dep.preview;
      const subject = pv ? withChange(pv.kind, pv.value) : lo;
      const spent = costOf(lo);
      const would = costOf(subject);
      barSupply.paint(dep.supply, spent, spent);
      if (dep.page) { pageSupply.paint(dep.supply, spent, would); paintStats(subject); }
    }

    function paint() {
      const st = playState();
      barPlay.paint(st);
      pagePlay.paint(st);
      show(bar, !dep.page);
      show(pageBox, !!dep.page);
      const pw = weaponById.get(lo[0]);
      const sw = weaponById.get(lo[1]);
      const armour = cat.armour[lo[3]] || cat.armour[0];
      if (!dep.page && armouryReady && pw && sw) {
        const f0 = smith.fitted(lo, 0);
        const f1 = smith.fitted(lo, 1);
        const partsWord = (n) => (n === 0 ? 'no parts' : n === 1 ? '1 part' : n + ' parts');
        put(cMain.n, pw.name);
        put(cMain.s, upperFirst(pw.kind || '') + ', ' + partsWord(f0.length));
        costText(cMain.c, kitCost(lo, 0));
        picture(cMain.p, pw, f0, 520, 200);
        put(cSecond.n, sw.name);
        put(cSecond.s, upperFirst(sw.kind || '') + ', ' + partsWord(f1.length));
        costText(cSecond.c, kitCost(lo, 1));
        picture(cSecond.p, sw, f1, 420, 200);
        const all = f0.concat(f1);
        put(cParts.n, all.length ? all.length + ' fitted' : 'None fitted');
        put(cParts.s, 'Main ' + f0.length + ', secondary ' + f1.length);
        const pkey = all.join(',');
        if (cParts.p.__k !== pkey) {
          cParts.p.__k = pkey;
          cParts.p.replaceChildren(...all.map((pid) => ico(partPic(partById.has(pid) ? partById.get(pid).place : '', pid))));
        }
        costText(cParts.c, all.reduce((n, id) => n + partCost(id), 0));
        put(cArmour.n, armour.name);
        put(cArmour.s, armour.health > 1 ? armour.health.toFixed(0) + ' times the body hits' : 'nothing in the way');
        costText(cArmour.c, armour.cost);
        for (let i = 0; i < plateEls.length; i++) flag(plateEls[i], 'on', i < lo[3]);
      }
      if (dep.page) {
        for (const t of tabEls) t.setAttribute('aria-selected', String(t.__page === dep.page));
        if (dep.page !== 'armour') {
          const slot = slotOf(dep.page);
          for (const o of rowsOf[dep.page]) {
            const locked = lockedKind(dep.page, o.w.id);
            const cand = withChange(dep.page, o.w.id);
            costText(o.c, kitCost(cand, slot));
            show(o.c, !locked);
            show(o.l, locked);
            flag(o.el, 'lock', locked);
            flag(o.el, 'on', o.w.id === lo[slot]);
            flag(o.el, 'no', !locked && costOf(cand) > dep.supply);
            picture(o.p, o.w, [], 300, 120);
          }
          buildStrip(dep.page);
          const fitted = smith.fitted(lo, slot);
          for (const o of tileEls) {
            const on = o.v.id ? fitted.includes(o.v.id) : !smith.slots(lo[slot]).some((pl) => pl.place === o.v.place && pl.parts.some((id) => fitted.includes(id)));
            flag(o.el, 'on', on);
            show(o.f, on);
            const locked = lockedKind('part', o.v);
            show(o.c, !locked);
            show(o.l, locked);
            flag(o.el, 'lock', locked);
            flag(o.el, 'no', !locked && !on && costOf(withChange('part', o.v)) > dep.supply);
          }
          const w = weaponById.get(lo[slot]);
          show(spinNote, !!art);
          if (!art && w) {
            const key = w.id + '|' + fitted.join(',');
            if (gunBox.__gun !== key) {
              gunBox.__gun = key;
              gunBox.textContent = '';
              gunBox.append(svg((GUNS[w.id] || GUNS[w.model] || GUNS.m4a1).box, 'm-gun', gunMarkup(w, slot === 0 ? lo[2] : ''), 'xMidYMid meet'));
            }
          } else if (art && gunBox.firstChild) { gunBox.textContent = ''; gunBox.__gun = ''; }
        } else {
          for (let i = 0; i < armourEls.length; i++) {
            flag(armourEls[i].el, 'on', i === lo[3]);
            show(armourEls[i].worn, i === lo[3]);
            flag(armourEls[i].el, 'no', costOf(withChange('armour', i)) > dep.supply);
          }
        }
      }
      paintPreview();
      // the score over the cameras
      const sc = sides();
      countTo(scoreA, sc.mine);
      countTo(scoreB, sc.foe);
      const ffa = !!(scoreInfo && scoreInfo.ffa);
      put(scoreLa, ffa ? 'YOUR KILLS' : 'YOUR TEAM');
      put(scoreLb, ffa ? 'LEADER' : 'ENEMY');
      put(modeLine, dep.mode ? String(dep.mode) : '');
    }

    // Each frame while a weapon page is open: the weapon on its turntable, on the bench.
    const gunRect = { x: 0, y: 0, w: 0, h: 0 };
    function frame() {
      if (art && shotJobs.length && (dep.page === 'primary' || dep.page === 'secondary')) runShots(shotJobs.shift());
      if (!scene) return;
      if (!art || (dep.page !== 'primary' && dep.page !== 'secondary')) { scene.setGun(null); return; }
      const slot = slotOf(dep.page);
      const pv = dep.preview;
      // the weapon under the pointer goes on the bench, with what it would carry
      const subject = pv && (pv.kind === dep.page || pv.kind === 'part') ? withChange(pv.kind, pv.value) : lo;
      art.turntable.set(subject[slot], smith.fitted(subject, slot), skinOn(subject[slot]));
      const r = boxOf(gunBox);
      if (r.width < 8 || r.height < 8) { scene.setGun(null); return; }
      const tex = art.turntable.render(r.width, r.height);
      gunRect.x = r.left; gunRect.y = r.top; gunRect.w = r.width; gunRect.h = r.height;
      scene.setGun(tex, tex ? gunRect : null);
    }

    pageBox.addEventListener('contextmenu', (ev) => { ev.preventDefault(); closePage(); });

    return {
      el: e,
      first() {
        if (!dep.page) return barPlay.el;
        if (dep.page === 'armour') return armourEls[lo[3]] ? armourEls[lo[3]].el : pagePlay.el;
        const o = rowsOf[dep.page].find((x) => x.w.id === lo[slotOf(dep.page)]);
        return o ? o.el : pagePlay.el;
      },
      enter(data) {
        dep.page = '';
        dep.preview = null;
        dep.edit = !!(data && data.edit);      // opened from the pause menu, in the middle of a round
        flag(e, 'edit', dep.edit);
        if (data && Object.keys(data).length) setDeploy(data); else paint();
      },
      leave() { if (scene) scene.setGun(null); },
      paint,
      frame,
      preview: paintPreview,
      art() { for (const o of [cMain, cSecond]) o.p.__gun = ''; for (const k of Object.keys(rowsOf)) for (const o of rowsOf[k]) o.p.__gun = ''; stripKey = ''; paint(); },
      tick() { const st = playState(); barPlay.paint(st); pagePlay.paint(st); },
      back() {
        if (dep.page) closePage();
        else if (dep.edit) {
          clearTimeout(saveTimer);
          const saved = smith.toSaved(lo, savedParts);
          sset('loadout', saved);
          sound('back');
          emit('editDone', { ...saved, lo: lo.slice(), stay: true });
        } else goBack('');
      },
      accept() { (dep.page ? pagePlay.el : barPlay.el).click(); },
    };
  }
  function setArt(a) {
    art = a || null;
    if (deployUi) deployUi.art();
  }
  // a: armoury.js. What is not owned shows a lock and cannot be put on; the skins show in the pictures.
  function setArmoury(a) {
    if (armsOff) armsOff();
    arms = a || null;
    const again = () => {
      lo = adopt(sget('loadout', null));
      sightMem[lo[0]] = lo[2];
      if (deployUi) deployUi.art();
    };
    armsOff = arms ? arms.on((what) => { paintPurse(what === 'coins'); if (what !== 'coins') again(); if (screens.main && screens.main.syncEntries) screens.main.hints(); }) : null;
    again();
  }
  // For the shop: puts an owned weapon or part on, as a press in the gunsmith would; '' or why not.
  function fit(kind, id) {
    if (kind === 'weapon') {
      const w = weaponById.get(id);
      if (!w || lockedKind('primary', id)) return 'locked';
      return choose(w.slot === 'secondary' ? 'secondary' : 'primary', id) ? '' : 'supply';
    }
    const p = partById.get(id);
    if (!p) return 'unknown';
    for (const slot of [0, 1]) {
      const pl = smith.slots(lo[slot]).find((x) => x.parts.includes(id));
      if (pl) return choose('part', { slot, place: pl.place, id }) ? '' : 'supply';
    }
    return 'nofit';
  }
  const fitted = () => ({ weapons: [lo[0], lo[1]], parts: [smith.fitted(lo, 0), smith.fitted(lo, 1)] });
  // the pay of the match that ended, on the result's screen: { coins, rows } or null
  let payInfo = null;
  function setPay(p) { payInfo = p || null; if (screens.roundend && screens.roundend.pay) screens.roundend.pay(); }
  function paintDeploy() {
    if (deployUi) deployUi.paint();
  }
  function sides() {
    const teams = scoreInfo && Array.isArray(scoreInfo.teams) ? scoreInfo.teams : [];
    const mine = teams.findIndex((t) => t && Array.isArray(t.rows) && t.rows.some((r) => r && r.me));
    const total = (t) => (t ? (Number.isFinite(t.score) ? t.score : (t.rows || []).reduce((n, r) => n + (r.k | 0), 0)) : 0);
    const a = teams[mine === 1 ? 1 : 0];
    const b = teams[mine === 1 ? 0 : 1];
    return { mine: total(a), foe: total(b), mineIndex: mine, a, b };
  }

  // ---- pause -------------------------------------------------------------------------------------------------------
  function buildPause() {
    const e = screenEl('pause', 'm-pause');
    const r = rack(e, 'Paused', 'narrow');
    const item = (label, pic, fn) => { const b = button('m-item ic', null, fn); b.append(ico(pic), el('span', 'lb', label)); return b; };
    const resume = item('Resume', PIC.resume, () => { sound('click'); emit('resume', {}); });
    // where leaving costs something the entry asks once more before it does it
    let asked = false;
    const cost = el('p', 'm-leavecost');
    const leave = item('Leave match', PIC.leave, () => {
      if (leaveCost && !asked) {
        asked = true;
        sound('error');
        put(leave.querySelector('.lb'), 'Leave anyway');
        put(cost, leaveCost);
        show(cost, true);
        return;
      }
      sound('back');
      emit('leaveMatch', {});
    });
    // bomb: the loadout, near the spawn point only; elsewhere it says where to go
    let kit = null;
    const edit = item('Edit loadout', PIC.armour, () => {
      if (!kit || !kit.ok) { sound('error'); return; }
      sound('click');
      emit('editLoadout', {});
    });
    const editNote = el('small');
    edit.append(editNote);
    edit.classList.add('kit');
    // At the large size of this menu, 'Go to Mindytown' is wider than the panel on a desktop; 'To Mindytown' fits.
    let askedTown = false;
    const town = item('To Mindytown', PIC.town, () => {
      if (leaveCost && !askedTown) {
        askedTown = true;
        sound('error');
        put(town.querySelector('.lb'), 'Go anyway');
        put(cost, leaveCost);
        show(cost, true);
        return;
      }
      sound('back');
      emit('goTown', { from: 'pause' });
    });
    town.dataset.trip = 'mindytown';
    const list = el('nav', 'm-items');
    list.append(
      resume,
      edit,
      item('Settings', PIC.settings, () => { sound('click'); showScreen('settings', { from: 'pause' }); }),
      leave,
      town,
    );
    r.body.append(cost, list);
    const note = el('div', 'm-who');
    r.foot.append(note);
    return {
      el: e,
      first: () => resume,
      enter(data) {
        if (data && data.online !== undefined) pauseOnline = !!data.online;
        if (data && data.kit !== undefined) kit = data.kit;
        show(edit, !!kit);
        edit.setAttribute('aria-disabled', String(!(kit && kit.ok)));
        put(editNote, kit ? kit.note : '');
        put(r.name, pauseOnline ? 'Menu' : 'Paused');
        asked = false;
        askedTown = false;
        put(leave.querySelector('.lb'), 'Leave match');
        put(town.querySelector('.lb'), 'To Mindytown');
        show(cost, false);
        put(note, pauseOnline ? 'The match goes on while this menu is open.' : 'The match waits for you.');
      },
      back() { sound('click'); emit('resume', {}); },
    };
  }

  // ---- settings ------------------------------------------------------------------------------------------------------
  function buildSettings() {
    const e = screenEl('settings', 'm-settings');
    e.append(el('div', 'm-scrim'));
    const pg = page(e, '');
    const tabs = el('div', 'm-tabs');
    tabs.setAttribute('role', 'tablist');
    pg.head.append(tabs);
    const listBox = el('div', 'm-setlist m-scroll');
    pg.body.append(listBox);
    const foot = el('div', 'mid');
    pg.foot.append(backBtn(() => goBack(settingsFrom)), foot);
    if (!settings) put(foot, 'Settings are not saved on this page.');

    const painters = [];
    const known = (() => { try { return settings && settings.all ? settings.all() : {}; } catch { return {}; } })();
    const has = (key) => !settings || key in known;
    const spec = (key, min, max, step) => {
      // The real limits when the caller hands over settingSpec; the header's ranges otherwise.
      try { const s = d.settingSpec ? d.settingSpec(key) : null; if (s && typeof s.min === 'number') return [s.min, s.max, s.step || step]; } catch { /* fall through */ }
      return [min, max, step];
    };
    function rowEl(label, hint, wide) {
      const r = el('div', 'm-set' + (wide ? ' wide' : ''));
      const lb = el('div', 'lb', label);
      if (hint) lb.append(el('small', '', hint));
      r.append(lb);
      return r;
    }
    function range(key, label, hint, min, max, step, fmt) {
      if (!has(key)) return null;
      const [lo2, hi2, st2] = spec(key, min, max, step);
      const r = rowEl(label, hint, false);
      const vl = el('div', 'vl');
      const s = slider(lo2, hi2, st2, () => sget(key, lo2), (v) => { sset(key, v); put(vl, fmt(sget(key, v))); });
      const paint = () => { s.paint(); put(vl, fmt(sget(key, lo2))); };
      painters.push(paint);
      paint();
      r.append(s.el, vl);
      return r;
    }
    function pick(key, label, hint, options) {
      if (!has(key)) return null;
      const r = rowEl(label, hint, true);
      const seg = segment(options, () => sget(key, options[0][0]), (v) => sset(key, v));
      painters.push(seg.paint);
      r.append(seg.el);
      return r;
    }
    const onOff = (key, label, hint, names) => pick(key, label, hint, [[false, names ? names[0] : 'Off'], [true, names ? names[1] : 'On']]);
    const pct = (v) => Math.round(v * 100) + '%';
    const x2 = (v) => Number(v).toFixed(2);

    // Controls: the keys, two for each action.
    const bindRows = [];
    function controlsTab() {
      const box = el('div');
      if (!input || !input.binds) {
        box.append(el('p', 'm-note', 'The keys cannot be changed on this page.'));
        return box;
      }
      if (touchNow()) {
        const p = el('p', 'm-note', 'The touch controls are on the screen during play. The keys below are for a keyboard and mouse.');
        p.style.margin = '0 0 1em';
        box.append(p);
      }
      for (const action of Object.keys(input.binds)) {
        const r = rowEl(ACTIONS[action] || action, '', false);
        const keys = el('div', 'm-binds');
        const slots = [0, 1].map((slot) => {
          const b = button('m-key', '', () => capture(action, slot, b));
          keys.append(b);
          return b;
        });
        r.append(keys);
        box.append(r);
        bindRows.push({ action, slots });
      }
      const ft = el('div', 'm-setfoot');
      ft.append(button('m-btn sm', 'Reset the keys', () => {
        sound('click');
        try { input.resetBinds(); } catch { /* nothing to reset */ }
        paintBinds();
        toast('The keys are back to the defaults.');
      }));
      box.append(ft);
      painters.push(paintBinds);
      paintBinds();
      return box;
    }
    function paintBinds() {
      const binds = (input && input.binds) || {};
      for (const row of bindRows) {
        const codes = binds[row.action] || [];
        row.slots.forEach((b, slot) => {
          if (b.classList.contains('wait')) return;
          const code = codes[slot];
          put(b, code ? (d.bindLabel ? d.bindLabel(code) : keyName(code)) : 'Not set');
          flag(b, 'none', !code);
        });
      }
    }
    async function capture(action, slot, b) {
      if (capturing || !input || !input.captureNext) return;
      capturing = true;
      b.classList.add('wait');
      put(b, 'Press a key');
      let code = null;
      try { code = await input.captureNext(); } catch { code = null; }
      capturing = false;
      swallowUntil = performance.now() + 250;
      b.classList.remove('wait');
      if (code) {
        let res = null;
        try { res = input.rebind(action, code, slot); } catch { res = null; }
        if (!res || !res.ok) { sound('error'); toast('That key cannot be used.'); }
        else {
          sound('click');
          if (res.took && res.took !== action) toast(keyName(code) + ' was on ' + (ACTIONS[res.took] || res.took) + '. The two keys were swapped.');
        }
      }
      paintBinds();
    }

    function tabBody(name) {
      const box = el('div');
      const add = (...rows) => { for (const r of rows) if (r) box.append(r); };
      if (name === 'mouse') {
        if (touchNow()) {
          // the finger's own first
          add(
            range('touchSens', 'Look speed', 'How far the view turns when your thumb slides', 0.2, 3, 0.05, x2),
            range('sensAds', 'Look speed while aiming', 'A share of the look speed', 0.1, 2, 0.05, x2),
            range('touchScale', 'Size of the buttons', '', 0.7, 1.4, 0.05, pct),
            onOff('invertY', 'Look up and down', '', ['Normal', 'Inverted']),
            range('gamepadSens', 'Gamepad turn speed', '', 0.2, 3, 0.05, x2),
          );
        } else add(
          range('sens', 'Mouse sensitivity', '', 0.05, 4, 0.05, x2),
          range('sensAds', 'While aiming', 'A share of the sensitivity above', 0.1, 2, 0.05, x2),
          onOff('invertY', 'Look up and down', '', ['Normal', 'Inverted']),
          range('gamepadSens', 'Gamepad turn speed', '', 0.2, 3, 0.05, x2),
          range('touchSens', 'Touch look speed', '', 0.2, 3, 0.05, x2),
          range('touchScale', 'Size of the touch controls', '', 0.7, 1.4, 0.05, pct),
        );
      } else if (name === 'video') {
        add(
          pick('tier', 'Quality', 'Auto measures this machine and picks one', TIERS),
          range('fov', 'Field of view', '120 is the body camera\'s own lens', 80, 120, 1, (v) => Math.round(v) + '°'),
          range('lens', 'Lens strength', 'Bend, fringes and grain of the body camera', 0, 1, 0.05, pct),
          range('camMotion', 'Camera motion', 'How much the camera sways and jolts on the body', 0, 1, 0.05, pct),
          onOff('motionBlur', 'Motion blur', ''),
          onOff('minimap', 'Map in the corner', 'Your side, the enemies it sees, and the charge'),
          onOff('showFps', 'Show frames a second', ''),
          pick('hitMarkers', 'Hit markers', 'A mark at the dot when your shots land: white a hit, yellow the head, red a kill',
            [['off', 'Off'], ['marker', 'On']]),
          onOff('killBadges', 'Kill badges', 'Show medals, names and match points for your kills'),
          onOff('hurtEdges', 'Red edges when hit', 'The picture reddens at the edges, most on the side the shots come from'),
          onOff('hitDirection', 'Hit direction', 'A red arc round the dot points at whoever is shooting you'),
          pick('blood', 'Blood', 'Spatter, wounds, bleeding and pools under the fallen',
            [['full', 'Full'], ['less', 'Less'], ['off', 'Off']]),
        );
      } else if (name === 'audio') {
        add(
          range('volMaster', 'Master volume', '', 0, 1, 0.01, pct),
          range('volSfx', 'Weapons and movement', '', 0, 1, 0.01, pct),
          range('volAmbience', 'Ambience', '', 0, 1, 0.01, pct),
          range('voiceVolume', 'Voices', 'Soldiers\' callouts and radio', 0, 1, 0.01, pct),
          range('musicVolume', 'Music', 'Full in the menus, lower in a match', 0, 1, 0.01, pct),
          range('volUi', 'Menus and kill confirmations', '', 0, 1, 0.01, pct),
        );
        if (mb && mb.soundOn && mb.setSound) {
          const r = rowEl('Sound', 'The same switch as the one on the page around the game', true);
          const seg = segment([[false, 'Off'], [true, 'On']], () => { try { return !!mb.soundOn(); } catch { return true; } }, (v) => { try { mb.setSound(v); } catch { /* the host's problem */ } });
          painters.push(seg.paint);
          try { if (mb.onSound) mb.onSound(() => seg.paint()); } catch { /* */ }
          r.append(seg.el);
          box.append(r);
        }
      } else if (name === 'game') {
        add(
          pick('botSkill', 'Bot skill', 'For offline matches', BOT_SKILLS.map((n, i) => [i, n])),
          onOff('adsToggle', 'Aim', '', ['Hold', 'Toggle']),
          onOff('crouchToggle', 'Crouch', '', ['Hold', 'Toggle']),
        );
        if (settings && settings.reset) {
          const ft = el('div', 'm-setfoot');
          ft.append(button('m-btn sm', 'Reset every setting', () => {
            sound('click');
            try { settings.reset(); } catch { /* */ }
            repaint();
            toast('Every setting is back to its default.');
          }));
          box.append(ft);
        }
      }
      return box;
    }

    const TABS = [['video', 'Video'], ['audio', 'Audio'], ['game', 'Game'], ['mouse', touchNow() ? 'Touch and gamepad' : 'Mouse and gamepad'], ['controls', 'Controls']];
    const bodies = {};
    let tab = 'video';
    const tabEls = TABS.map(([name, label]) => {
      const b = button('m-tab ic', null, () => { sound('click'); open(name); focusOn(b); });
      b.append(ico(PIC[name] || PIC.game), el('span', '', label));
      b.setAttribute('role', 'tab');
      b.__tab = name;
      tabs.append(b);
      return b;
    });
    function open(name) {
      tab = TABS.some((t) => t[0] === name) ? name : 'video';
      if (!bodies[tab]) bodies[tab] = tab === 'controls' ? controlsTab() : tabBody(tab);
      listBox.textContent = '';
      listBox.append(bodies[tab]);
      listBox.scrollTop = 0;
      for (const b of tabEls) b.setAttribute('aria-selected', String(b.__tab === tab));
      repaint();
    }
    function repaint() { for (const fn of painters) fn(); }
    try { if (settings && settings.onChange) settings.onChange(() => { if (cur && cur.name === 'settings') repaint(); }); } catch { /* */ }

    return {
      el: e,
      first: () => tabEls.find((b) => b.__tab === tab) || tabEls[0],
      enter(data) {
        if (data && data.from) settingsFrom = data.from;
        open((data && data.tab) || tab);
      },
      back() { goBack(settingsFrom); },
    };
  }

  // ---- round end -----------------------------------------------------------------------------------------------------
  function buildRound() {
    const e = screenEl('roundend', 'm-roundend');
    e.append(el('div', 'm-scrim'));
    const box = el('div', 'm-round');
    const h = el('h2');
    const badge = el('span', 'bg');
    const hText = el('span');
    h.append(badge, hText);
    const nx = el('div', 'nx');
    // the vote on the next round: one card for each way the room offers (mode and health), the votes for each
    const vote = el('div', 'm-vote');
    const vr = el('div', 'vr');
    vote.append(el('div', 'vh', 'Vote for the next round'), vr);
    // five cards: the map's moving picture, its name, the mode (with its picture), the health, the votes
    const vcards = [];
    for (let i = 0; i < 5; i++) {
      const b = button('m-vcard', null, () => { sound('click'); emit('vote', { option: i }); });
      const c = {
        b, pv: el('span', 'pv'), prev: null, map: '', mp: el('span', 'mp'), pic: el('span', 'pp'), mn: el('span', 'mn'), hl: el('span', 'hl'),
        now: el('span', 'now', 'Now'), mine: el('span', 'mine', 'Your vote'), vb: el('span', 'vb'), vbi: el('i'), vc: el('span', 'vc'), key: '',
      };
      c.vb.append(c.vbi);
      const md = el('span', 'md');
      md.append(c.pic, c.mn);
      c.pv.append(c.now, c.mine);
      b.append(c.pv, c.mp, md, c.hl, c.vb, c.vc);
      vr.append(b);
      vcards.push(c);
    }
    show(vote, false);
    const bd = el('div', 'bd');
    const board = createBoard();
    bd.append(board.el);
    // what the match paid (setPay)
    const payBox = el('div', 'm-paybox');
    const payNow = () => { payBox.replaceChildren(...(payInfo ? [payStrip(payInfo)] : [])); show(payBox, !!payInfo); };
    payNow();
    box.append(h, nx, payBox, vote, bd);
    e.append(box);
    function paintVote() {
      const v = voteInfo;
      const on = !!(v && Array.isArray(v.options) && v.options.length);
      show(vote, on);
      if (!on) return;
      const counts = Array.isArray(v.counts) ? v.counts : [];
      let total = 0;
      let best = 0;
      for (const n of counts) { total += n | 0; best = Math.max(best, n | 0); }
      for (let i = 0; i < vcards.length; i++) {
        const c = vcards[i];
        const o = v.options[i];
        show(c.b, !!o);
        if (!o) continue;
        const map = String(o[0]);
        const mode = o[1] === 2 ? 'bomb' : o[1] === 1 ? 'ffa' : 'tdm';
        const hl = o[2];
        const key = mode + ':' + hl;
        if (c.key !== key) { c.key = key; c.pic.replaceChildren(ico(modePic(mode))); put(c.mn, modeNameOf(mode)); }
        if (c.map !== map) {
          c.map = map;
          if (c.prev) c.prev.dispose();
          c.prev = createPreview(map);
          c.pv.replaceChildren(c.prev.el, c.now, c.mine);
          put(c.mp, mapName(map));
        }
        if (c.prev) c.prev.play(!vote.hidden && cur && cur.name === 'roundend');
        put(c.hl, hl === 100 ? 'Usual health' : healthName(hl));
        flag(c.hl, 'odd', hl !== 100);
        show(c.now, !!(v.current && v.current[0] === o[0] && v.current[1] === o[1] && v.current[2] === o[2]));
        show(c.mine, v.mine === i);
        c.b.setAttribute('aria-pressed', String(v.mine === i));
        const n = counts[i] | 0;
        put(c.vc, n === 1 ? '1 vote' : n + ' votes');
        const w = (total > 0 ? Math.round(n / total * 100) : 0) + '%';
        if (c.vbi.__w !== w) { c.vbi.__w = w; c.vbi.style.width = w; }
        flag(c.b, 'lead', n > 0 && n === best);
        c.b.setAttribute('aria-label', mapName(map) + ', ' + modeNameOf(mode) + ', ' + (hl === 100 ? 'usual health' : healthName(hl)) + ', ' + n + (n === 1 ? ' vote' : ' votes') + (v.mine === i ? ', your vote' : ''));
      }
    }
    function stopPreviews() { for (const c of vcards) if (c.prev) c.prev.play(false); }
    function paint() {
      const info = scoreInfo || { teams: [] };
      board.set(info);
      const s = sides();
      const teams = Array.isArray(info.teams) ? info.teams : [];
      let win = -1;
      if (typeof info.winner === 'number') win = info.winner;
      else if (typeof info.winner === 'string') win = teams.findIndex((t) => t && t.name === info.winner);
      let text = 'Draw';
      let won = false;
      if (info.ffa) {
        won = !!info.winnerMe;
        text = won ? 'You win' : (info.winnerName ? info.winnerName + ' wins' : 'Draw');
      } else if (win === 0 || win === 1) {
        if (s.mineIndex >= 0) { won = win === s.mineIndex; text = won ? 'Your team wins' : 'Enemy team wins'; }
        else text = String((teams[win] && teams[win].name) || 'Team ' + (win + 1)) + ' wins';
      }
      put(hText, text);
      flag(h, 'won', won);
      // the cup for a win (dim when the other side has it), two bars for a draw
      const pic = text === 'Draw' ? PIC.draw : PIC.trophy;
      if (badge.__k !== pic) { badge.__k = pic; badge.replaceChildren(ico(pic)); }
      tick();
    }
    function tick() {
      const left = nextRoundAt - performance.now();
      put(nx, nextRoundAt > 0 ? (left > 0 ? 'Next round in ' + Math.ceil(left / 1000) + ' s' : 'Next round starting') : '');
    }
    return {
      el: e, board, paint, tick, paintVote, pay: payNow,
      first: () => (vote.hidden ? null : vcards[0].b),
      enter(data) { if (data && data.teams) setScore(data); else paint(); paintVote(); },
      leave() { stopPreviews(); },
      back() {},
    };
  }

  // ---- credits, error --------------------------------------------------------------------------------------------------
  function buildCredits() {
    const e = screenEl('credits', 'm-credits-screen');
    const pg = rack(e, 'Credits', 'wide');
    const box = el('div', 'm-credits m-scroll');
    const p = (cls, text) => el('p', cls, text);
    const ol = el('ol');
    for (const row of CREDIT_ROWS) ol.append(el('li', '', row));
    // What the credits say, and only that (the user's words, 6 Dec 2026): the game designer, the voices,
    // and where it was built.
    box.append(
      p('dim', 'Game designer'),
      p('', 'Viktar Syanau'),
      p('dim', 'Voices'),
      ol,
      p('dim', 'Built on mindblown.ai'),
    );
    pg.body.append(box);
    const back = backBtn(() => goBack('main'));
    pg.foot.append(back, el('div', 'mid'));
    return { el: e, first: () => back, back() { goBack('main'); } };
  }
  function buildError() {
    const e = screenEl('error', 'm-error-screen');
    const r = rack(e, '', 'narrow');
    const p = el('p', 'm-lede');
    r.body.append(p);
    const back = backBtn(() => goBack('main'), 'Back to the menu');
    r.foot.append(back);
    return {
      el: e,
      first: () => back,
      enter(data) {
        const o = typeof data === 'string' ? { text: data } : (data || {});
        put(r.name, String(o.title || 'The game stopped'));
        put(p, String(o.text || 'Something went wrong. Going back to the menu usually clears it.'));
      },
      back() { goBack('main'); },
    };
  }

  const BUILD = {
    boot: buildBoot, title: buildTitle, main: buildMain, offline: buildOffline, online: buildOnline, lobby: buildLobby,
    create: buildCreate, join: buildJoin, deploy: buildDeploy, pause: buildPause, settings: buildSettings, roundend: buildRound, credits: buildCredits, error: buildError,
  };
  // Which screens sit over the live camera picture and carry its frame and its marks.
  const OVER_FEED = { main: 1, offline: 1, online: 1, create: 1, join: 1, lobby: 1, deploy: 1 };
  // The menus filmed like a recording (REC and timecode); deploy keeps the surveillance camera's own marks.
  const FILM = { main: 1, offline: 1, online: 1, create: 1, join: 1, lobby: 1, credits: 1, error: 1 };
  // Which screens stand on a rack, and how wide: the camera's marks move to the right of it.
  const RACK = { main: 'narrow', pause: 'narrow', join: 'narrow', error: 'narrow', offline: 'wide', online: 'wide', create: 'wide', lobby: 'wide', credits: 'wide' };

  function get(name) {
    if (!screens[name]) {
      const s = BUILD[name]();
      s.name = name;
      screens[name] = s;
      if (name === 'deploy') deployUi = s;
    }
    return screens[name];
  }

  function applyChrome() {
    const name = cur ? cur.name : '';
    if (root.dataset.screen !== name) root.dataset.screen = name;
    const feedOn = !!OVER_FEED[name] && !(name === 'deploy' && (dep.page || dep.edit));
    flag(root, 'feed-on', feedOn);
    flag(root, 'slate-on', feedOn);
    flag(root, 'camnav-on', name === 'deploy' && !dep.page && !dep.edit);
    flag(root, 'film', !!FILM[name]);
    if (root.dataset.rack !== (RACK[name] || '')) root.dataset.rack = RACK[name] || '';
    if (scene) scene.setScreen(name === 'deploy' && dep.page ? 'armoury' : name);
    glassDirty = true;
  }

  // ---- glass: the panels whose picture the scene blurs ------------------------------------------------------------
  // Every .m-glass element of the screen up is a pane of smoked glass: the scene draws the picture behind it
  // blurred, at its place on the screen (transforms included, so a panel sliding in carries its glass).
  let glassEls = [];
  let glassDirty = true;
  const glassPool = [];
  const glassOut = [];
  function paintGlass() {
    if (!scene) return;
    if (glassDirty) {
      glassDirty = false;
      glassEls = cur && !root.hidden ? [...cur.el.querySelectorAll('.m-glass')] : [];
    }
    glassOut.length = 0;
    for (const n of glassEls) {
      if (glassOut.length >= 10) break;
      if (!n.isConnected || n.offsetParent === null) continue;
      const r = boxOf(n);
      if (r.width < 2 || r.height < 2) continue;
      const g = glassPool[glassOut.length] || (glassPool[glassOut.length] = { x: 0, y: 0, w: 0, h: 0, r: 0, a: 1 });
      g.x = r.left; g.y = r.top; g.w = r.width; g.h = r.height;
      g.r = n.__glassR || 0;
      const op = intro.running || root.classList.contains('entering') ? Number(getComputedStyle(n).opacity) : 1;
      g.a = Number.isFinite(op) ? op : 1;
      glassOut.push(g);
    }
    scene.setGlass(glassOut);
  }

  // The camera's own readout on the menus: REC and a timecode that runs from the moment the camera came on.
  let osdT0 = performance.now();
  let osdText = '';
  function paintOsd() {
    if (!cur || !FILM[cur.name]) return;
    const ms = Math.max(0, performance.now() - osdT0);
    const f = Math.floor(ms / (1000 / 30));
    const text = two(Math.floor(f / 108000) % 100) + ':' + two(Math.floor(f / 1800) % 60) + ':' + two(Math.floor(f / 30) % 60) + ':' + two(f % 30);
    if (text !== osdText) { osdText = text; recTc.data = text; }
  }

  // The way a screen comes in: the full intro after the title, a quick one on a return to the main menu from
  // outside the menus, and a short slide between two menu screens.
  let enterTimer = 0;
  function entrance(prev, next) {
    const parts = next.parts ? next.parts() : [];
    const arriving = (ms) => {
      root.classList.add('arriving');
      clearTimeout(enterTimer);
      enterTimer = setTimeout(() => root.classList.remove('arriving'), ms);
    };
    if (prev && prev.name === 'title' && next.name === 'main') {
      osdT0 = performance.now();
      arriving(reducedMotion() ? 0 : 560);
      intro.press(prev.el, parts.concat([slate]));
      return;
    }
    if (next.name === 'main' && !(prev && (FILM[prev.name] || prev.name === 'boot'))) {
      osdT0 = performance.now();
      arriving(reducedMotion() ? 0 : 120);
      intro.arrive(parts.concat([slate]), 'quick');
      return;
    }
    if (next.name === 'title' || next.name === 'boot') return;
    // straight from loading to a room's lobby or a password (a link): the picture simply comes on
    if (prev && prev.name === 'boot') intro.arrive([], 'none');
    if (reducedMotion()) return;
    root.classList.remove('entering');
    void root.offsetWidth;          // restart the entrance keyframes
    root.classList.add('entering');
    clearTimeout(enterTimer);
    enterTimer = setTimeout(() => root.classList.remove('entering'), 700);
  }

  // ---- showing a screen ----------------------------------------------------------------------------------------------
  function showScreen(name, data) {
    if (!BUILD[name]) { data = { text: 'There is no screen called ' + name + '.' }; name = 'error'; }
    const prev = cur;
    const next = get(name);
    if (prev && prev !== next) {
      prev.el.classList.remove('on');
      if (prev.leave) prev.leave();
      if (prev.name === 'title' && name !== 'boot') {
        // The title stays up while the intro flies its lettering to the menu (intro.js fades the rest).
        const t = prev.el;
        t.classList.add('leaving');
        setTimeout(() => t.classList.remove('leaving'), TITLE_FADE_MS + 300);
      }
    }
    cur = next;
    // The press that brought this screen up is still in input.js's next snapshot: it is not for this screen.
    quietUntil = performance.now() + 120;
    root.hidden = false;
    next.el.classList.remove('leaving');
    next.el.classList.add('on');
    if (next.enter) next.enter(typeof data === 'string' ? data : (data || {}));
    applyChrome();
    paintSlate();
    paintPurse(false);
    startTicker();
    focusFirst();
    fitNow();
    if (prev !== next) entrance(prev, next);
  }

  // Everything on these screens has to fit: what does not is made smaller in steps (ui.css, [data-fit]: the notes go,
  // then the spacing, then the pictures), at last all of it together. Only then may it scroll.
  const FIT = { main: 1, offline: 1, create: 1, play: 1, leaderboard: 1 };
  const FIT_LEAST = 0.82;
  let fitKey = '';
  let fitOf = null;
  function fitNow() {
    const s = cur;
    if (!s || !FIT[s.name]) return;
    const box = s.el.querySelector('.m-rack-body .m-scroll') || s.el.querySelector('.m-rack-body');
    if (!box || !box.clientHeight) return;
    const inner = box.classList.contains('m-scroll') ? [...box.children] : [...box.children];
    const over = () => box.scrollHeight > box.clientHeight + 1;
    const zoom = (z) => { for (const n of inner) n.style.zoom = z === 1 ? '' : String(z); };
    const top = box.scrollTop;
    zoom(1);
    let level = 0;
    s.el.dataset.fit = '0';
    while (over() && level < 3) s.el.dataset.fit = String(++level);
    for (let z = 0.97; over() && z >= FIT_LEAST; z -= 0.03) zoom(Math.round(z * 100) / 100);
    if (top) box.scrollTop = top;
    fitOf = box;
    fitKey = fitSig(box);
  }
  const fitSig = (box) => box.clientWidth + ':' + box.clientHeight + ':' + box.scrollHeight;
  // data that came, a window that changed
  function fitTick() {
    if (!cur || !FIT[cur.name]) return;
    if (!fitOf || !fitOf.isConnected || !cur.el.contains(fitOf) || fitSig(fitOf) !== fitKey) fitNow();
  }
  root.addEventListener('click', () => requestAnimationFrame(fitNow));
  function hide() {
    if (cur) {
      cur.el.classList.remove('on');
      if (cur.leave) cur.leave();
    }
    cur = null;
    mark(null);
    root.dataset.screen = '';
    root.hidden = true;
    intro.skip();
    if (scene) { scene.setScreen(''); scene.setGun(null); }
    glassDirty = true;
    clearInterval(ticker);
    ticker = 0;
    const a = document.activeElement;
    if (a && root.contains(a) && a.blur) a.blur();
  }

  // ---- the camera's marks, the clock, the countdowns ----------------------------------------------------------------
  function paintSlate() {
    const n = (dep.camIndex | 0) + 1;
    const text = 'CAM ' + two(clamp(n, 1, 99));
    if (camNum.data !== text) camNum.data = text;
    put(camOf, dep.camCount > 0 ? '/ ' + two(dep.camCount | 0) : '');
    const where = [dep.map ? String(dep.map).toUpperCase() : '', dep.camName ? String(dep.camName) : ''].filter(Boolean).join(', ');
    put(place, where);
    show(place, !!where);
    if (dep.camName) place.dataset.name = '1'; else delete place.dataset.name;
  }
  function tick() {
    const now = new Date();
    const sec = Math.floor(now.getTime() / 1000);
    if (sec !== lastSec) {
      lastSec = sec;
      put(clock, now.getFullYear() + '-' + two(now.getMonth() + 1) + '-' + two(now.getDate()) + '  '
        + two(now.getHours()) + ':' + two(now.getMinutes()) + ':' + two(now.getSeconds()));
    }
    if (!cur) return;
    if (cur.tick) cur.tick();
    fitTick();
    tickNumbers();                      // figures still reach their value where frames are held back (a hidden tab)
    const touch = touchNow();
    if (root.__touch !== touch) { root.__touch = touch; root.dataset.touch = touch ? '1' : '0'; }
    const dev = input && input.device === 'pad' ? 'pad' : 'kb';
    if (root.dataset.dev !== dev) root.dataset.dev = dev;
  }
  function startTicker() {
    tick();
    if (!ticker) ticker = setInterval(tick, 200);
  }

  // ---- focus: one way through every screen for keys, pad and pointer ------------------------------------------------
  function setNav(mode) {
    if (root.dataset.nav !== mode) root.dataset.nav = mode;
  }
  function focusables() {
    if (!cur) return [];
    const list = [...cur.el.querySelectorAll('button, input, [tabindex="0"]')];
    if (root.classList.contains('camnav-on')) list.push(camPrev, camNext);
    return list.filter((n) => n.offsetParent !== null && !n.closest('[hidden]'));
  }
  // The menu keeps its own mark of the control in hand. :focus alone would not do: a page in a frame that
  // has not been clicked yet has no focus to show, and the pad works there all the same.
  function mark(node) {
    if (node === marked) return;
    if (marked) marked.classList.remove('cur');
    marked = node || null;
    if (marked) marked.classList.add('cur');
    const pv = (marked && marked.__pv) || null;
    if (dep.preview !== pv) { dep.preview = pv; if (deployUi && cur === deployUi) deployUi.preview(); }
  }
  function focusOn(node) {
    if (!node || !node.focus) return;
    mark(node);
    node.focus({ preventScroll: true });
    if (node.scrollIntoView && node.closest('.m-scroll')) node.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function focusFirst() {
    if (!cur) return;
    let target = cur.first ? cur.first() : null;
    if (!target || target.offsetParent === null) target = focusables()[0];
    if (target) focusOn(target);
    else {
      mark(null);
      if (document.activeElement && root.contains(document.activeElement)) document.activeElement.blur();
    }
  }
  function move(dx, dy) {
    setNav('keys');
    const list = focusables();
    const a = held();
    if (!a || !list.includes(a)) { focusFirst(); return; }
    if (dx && a.__step) { a.__step(dx); return; }
    const r = boxOf(a);
    const ax = r.left + r.width / 2;
    const ay = r.top + r.height / 2;
    let best = null;
    let bestScore = Infinity;
    // Sideways keeps to the row first, up and down to the column; with nothing there, the nearest control that
    // way (the other pane of a two-pane screen) is reached instead of nothing.
    for (let pass = 0; pass < 2 && !best; pass++) for (const c of list) {
      if (c === a) continue;
      const q = boxOf(c);
      const cx = q.left + q.width / 2;
      const cy = q.top + q.height / 2;
      const along = dx ? (cx - ax) * dx : (cy - ay) * dy;
      if (along < 3) continue;
      const gap = Math.max(0, dx ? (dx > 0 ? q.left - r.right : r.left - q.right) : (dy > 0 ? q.top - r.bottom : r.top - q.bottom));
      const apart = Math.max(0, dx ? Math.max(q.top - r.bottom, r.top - q.bottom) : Math.max(q.left - r.right, r.left - q.right));
      // Sideways stays in the row: a control further over but on another line is reached with up or down.
      if (dx && pass === 0 && (apart > r.height * 0.6 || (dx > 0 ? cx <= r.right : cx >= r.left))) continue;
      if (dy && pass === 0 && apart > 0) continue;            // up and down keep to the column first
      if (pass === 1 && (dx > 0 ? q.left < r.right - 1 : q.right > r.left + 1)) continue;
      const off = dx ? Math.abs(cy - ay) : Math.abs(cx - ax);
      const score = gap + apart * 4 + off * 0.3 + along * 0.05;
      if (score < bestScore) { bestScore = score; best = c; }
    }
    if (best) { focusOn(best); sound('hover'); }
  }
  // The control in hand: the focused one, or the marked one when the page itself has no focus.
  function held() {
    const a = document.activeElement;
    if (a && a !== document.body && root.contains(a)) return a;
    return marked && marked.isConnected && marked.offsetParent !== null ? marked : null;
  }
  function accept() {
    if (!cur) return;
    const a = held();
    setNav('keys');
    if (a && a.click) { a.click(); return; }
    if (cur.accept) { cur.accept(); return; }
    const first = cur.first ? cur.first() : null;
    if (first) first.click();
  }
  function back() {
    if (cur && cur.back) cur.back();
  }

  const fed = () => performance.now() - lastSnapAt < SNAP_FRESH_MS;
  function onKeyDown(e) {
    if (!cur || root.hidden || capturing) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const code = e.code;
    if (cur.name === 'title') { if (!e.repeat) titleDone(); return; }
    if (intro.running) intro.skip();
    const a = document.activeElement;
    if (a && a.tagName === 'INPUT' && root.contains(a)) {
      // Typing: the keys are the field's, except the ones that leave it.
      if (e.repeat) return;
      if (code === 'Enter' || code === 'NumpadEnter') { e.preventDefault(); if (a.__enter) a.__enter(); }
      else if (code === 'Escape') { e.preventDefault(); back(); }
      else if (code === 'ArrowUp' || code === 'ArrowDown') { e.preventDefault(); move(0, code === 'ArrowUp' ? -1 : 1); }
      return;
    }
    const inMenu = !!a && a !== document.body && root.contains(a);
    if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') {
      if (inMenu) {
        // The press is ours: the browser's own click on Enter must not make a second one.
        e.preventDefault();
        if (!e.repeat) { setNav('keys'); a.click(); }
      } else if (!fed()) {
        e.preventDefault();
        if (!e.repeat) accept();
      }
      return;
    }
    if (code === 'Tab') { setNav('keys'); return; }
    if (fed()) return;                  // input.js reports arrows and Esc through update()
    if (code === 'ArrowUp') { e.preventDefault(); move(0, -1); }
    else if (code === 'ArrowDown') { e.preventDefault(); move(0, 1); }
    else if (code === 'ArrowLeft') { e.preventDefault(); move(-1, 0); }
    else if (code === 'ArrowRight') { e.preventDefault(); move(1, 0); }
    else if (code === 'Escape' && !e.repeat) { e.preventDefault(); back(); }
  }
  function onKeyUp(e) {
    // A button clicks on the release of Space: that click was already made on the press.
    if (cur && e.code === 'Space' && document.activeElement && root.contains(document.activeElement)) e.preventDefault();
  }
  function onPointer(e) {
    setNav('pointer');
    if (e && e.type === 'pointerdown' && intro.running && cur && cur.name !== 'title') intro.skip();
  }
  function onFocusIn(e) {
    const n = e.target && e.target.closest ? e.target.closest('button, input, [tabindex="0"]') : null;
    if (n && root.contains(n)) mark(n);
  }
  function onOver(e) {
    const b = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!b || b === root.__hover) return;
    root.__hover = b;
    if (e.pointerType !== 'mouse' || capturing) return;
    // The pointer moves the focus, so there is one highlighted control however it was reached.
    if (b !== marked && root.contains(b)) { mark(b); b.focus({ preventScroll: true }); }
    const now = performance.now();
    if (now - hoverAt > 70) { hoverAt = now; sound('hover'); }
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  root.addEventListener('pointerdown', onPointer);
  root.addEventListener('pointermove', onPointer);
  root.addEventListener('pointerover', onOver);
  root.addEventListener('focusin', onFocusIn);
  press(camPrev, () => { sound('click'); emit('camPrev', {}); });
  press(camNext, () => { sound('click'); emit('camNext', {}); });

  function update(dt, snap) {
    intro.update();
    if (cur && !root.hidden) {
      paintGlass();
      paintOsd();
      tickNumbers();
      if (cur.frame) cur.frame(dt);
    }
    if (!snap) return;
    lastSnapAt = performance.now();
    if (!cur || root.hidden || capturing || lastSnapAt < quietUntil) return;
    const shown = cur;
    if (cur.name === 'title') { if (snap.any || snap.uiAccept) titleDone(); return; }
    if (intro.running && (snap.any || snap.uiAccept || snap.uiBack)) intro.skip();
    if (snap.uiBack) { back(); if (cur !== shown) return; }
    if (snap.uiY) move(0, snap.uiY > 0 ? 1 : -1);
    else if (snap.uiX) move(snap.uiX > 0 ? 1 : -1, 0);
    if (snap.uiAccept && cur === shown) accept();
  }

  // ---- data in -------------------------------------------------------------------------------------------------------
  function setProgress(p, text) {
    get('boot').set(p, text);
  }
  function setLobby(state) {
    const s = state || {};
    const room = typeof s.room === 'string' ? s.room : ((s.room && s.room.name) || '');
    let refusal = lobby.refusal;
    if (typeof s.refusal === 'string') refusal = s.refusal;
    else if (typeof s.refused === 'string') refusal = s.refused;
    else if (s.refused && typeof s.refused === 'object') refusal = s.refused.text || ('This room could not be joined' + (s.refused.reason ? ' (' + s.refused.reason + ').' : '.'));
    else if (s.refused === null || s.refused === false) refusal = '';
    lobby = {
      room,
      seats: num(s.seats, (s.room && s.room.seats) || lobby.seats) | 0,
      present: Array.isArray(s.present) ? s.present.filter(Boolean) : [],
      link: typeof s.link === 'string' ? s.link : '',
      refusal,
    };
    if (screens.lobby) screens.lobby.paint();
  }
  function setDeploy(info) {
    const i = info || {};
    if (typeof i.supply === 'number') dep.supply = clamp(i.supply | 0, 0, Math.max(cat.supply.most, i.supply | 0));
    if (typeof i.respawnMs === 'number') dep.respawnAt = i.respawnMs > 0 ? performance.now() + i.respawnMs : 0;
    if (i.canPlay !== undefined) dep.canPlay = !!i.canPlay;
    if (i.camName !== undefined) dep.camName = i.camName || '';
    if (typeof i.camIndex === 'number') dep.camIndex = i.camIndex;
    if (typeof i.camCount === 'number') dep.camCount = i.camCount;
    if (i.map !== undefined) dep.map = i.map || '';
    if (i.mode !== undefined) dep.mode = i.mode || '';
    if (i.loadout) { lo = adopt(i.loadout); sightMem[lo[0]] = lo[2]; }
    else if (typeof i.supply === 'number' && costOf(lo) > dep.supply) lo = adopt(lo);
    paintSlate();
    paintDeploy();
  }
  function setWaiting(byPool) {
    waiting = byPool && typeof byPool === 'object' ? byPool : {};
    if (screens.online && screens.online.paint) screens.online.paint();
  }
  function setRooms(list) {
    const l = list && typeof list === 'object' ? list : {};
    roomList = { state: String(l.state || 'wait'), rooms: Array.isArray(l.rooms) ? l.rooms.filter((r) => r && typeof r.pool === 'string') : [], text: l.text ? String(l.text) : '', at: num(l.at, performance.now()) };
    if (screens.online && screens.online.rooms) screens.online.rooms();
  }
  function setRank(info) {
    rankInfo = info && typeof info === 'object' ? info : null;
    if (screens.main) screens.main.rank();
  }
  function setLeaveCost(text) { leaveCost = text ? String(text) : ''; }
  function setStanding(info) {
    const p = info && typeof info === 'object' ? Number(info.percent) : NaN;
    standingPct = Number.isFinite(p) ? clamp(Math.round(p), 0, 100) : null;
    if (screens.main) screens.main.standing();
  }
  function setScore(info) {
    scoreInfo = info || null;
    nextRoundAt = info && info.nextInMs > 0 ? performance.now() + info.nextInMs : 0;
    if (screens.roundend) screens.roundend.paint();
    paintDeploy();
  }
  // The vote on the next round: { options: [[map, md, hl], ...], counts, mine (-1 none), current: [map, md, hl] } or null.
  function setVote(v) {
    voteInfo = v && Array.isArray(v.options) ? v : null;
    if (screens.roundend) screens.roundend.paintVote();
  }
  function toast(text, ms) {
    put(toastBox, String(text === undefined || text === null ? '' : text));
    flag(toastBox, 'on', !!text);
    clearTimeout(toastTimer);
    if (text) toastTimer = setTimeout(() => flag(toastBox, 'on', false), ms > 0 ? ms : 2600);
  }
  function maskRects() {
    const out = [];
    if (!cur || root.hidden) return out;
    const o = boxOf(root);
    if (cur.name === 'roundend' && cur.board) cur.board.nameRects(o.left, o.top, out);
    const marked = [...cur.el.querySelectorAll('[data-name]')];
    if (root.classList.contains('slate-on') && place.dataset.name) marked.push(place);
    for (const n of marked) {
      const b = boxOf(n);
      if (b.width > 0 && b.height > 0) out.push({ x: b.left - o.left, y: b.top - o.top, width: b.width, height: b.height });
    }
    return out;
  }

  // ---- start ---------------------------------------------------------------------------------------------------------
  lo = adopt(sget('loadout', null));
  sightMem[lo[0]] = lo[2];
  for (const id of EXTRA.keys()) syncExtra(id);
  extraWatchers.add(syncExtra);
  if (adopted) {
    cur = get('boot');
    cur.el.classList.add('on');
    root.hidden = false;
    applyChrome();
    startTicker();
  } else {
    root.hidden = true;
  }

  return {
    show: showScreen,
    hide,
    get screen() { return cur ? cur.name : ''; },
    get scene() { return scene; },
    get intro() { return intro; },
    setArt,
    refreshArt() { if (deployUi) deployUi.art(); },
    setArmoury,
    setPay,
    get pay() { return payInfo; },
    fit,
    fitted,
    partWords,
    partPic: (place, id) => ico(partPic(place, id)),
    weaponStats: (id) => smith.stats(weaponById.get(id) && weaponById.get(id).slot === 'secondary' ? [lo[0], id, '', 0, 0, 0] : [id, lo[1], '', 0, 0, 0], weaponById.get(id) && weaponById.get(id).slot === 'secondary' ? 1 : 0),
    on,
    setProgress,
    setLobby,
    setDeploy,
    setWaiting,
    setRooms,
    setScore,
    setVote,
    setStanding,
    setRank,
    setLeaveCost,
    toast,
    update,
    maskRects,
    registerScreen,
    destroy() {
      extraWatchers.delete(syncExtra);
      hide();
      clearTimeout(toastTimer); clearTimeout(titleTimer); clearTimeout(saveTimer);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      for (const name of Object.keys(screens)) if (screens[name].el !== adopted) screens[name].el.remove();
      feed.remove(); frame.remove(); slate.remove(); toastBox.remove();
    },
  };
}
