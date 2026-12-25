# stage.js

The complete UI layer of an online party game: title, lobby with teams, characters and options, countdown, HUD, kill feed,
toasts, scoreboard, results with podium and awards, emotes, speech bubbles, connection overlays, tutorial cards, settings.
Six very different skins, all of them themeable. Plain DOM on top of your canvas, no dependencies, no side effects on import,
works in both packagings (`html` and the strict `script` format).

You send data, the stage draws it. **Every call is idempotent**: call it again with new data and only what changed touches the
DOM. Focus, scroll position and running animations survive.

## Copy and paste: a whole game with net.js and lobby.js

This runs as it is (tap the button faster than the others). Replace the rules and draw your own scene.

```js
import { createNet } from '../../shared/net.js';
import { createLobby } from '../../shared/lobby.js';
import { createStage } from '../../shared/stage.js';

const lobby = createLobby({
  minPlayers: 2, maxPlayers: 8, bots: { fill: 4 },
  options: [
    { key: 'len', label: 'Round length', default: 20, values: [{ value: 20, label: '20 s' }, { value: 60, label: '1 min' }] },
    { key: 'mode', label: 'Mode', values: [{ value: 'ffa', label: 'Free for all', hint: 'Everyone alone', icon: 'sword' }, { value: 'duo', label: 'Teams', hint: 'Red against blue', icon: 'flag' }] },
    { key: 'power', label: 'Power-ups', hint: 'Every tenth tap counts double', type: 'toggle', default: true, icon: 'bolt' },
  ],
  teams: (opts) => (opts.mode === 'duo' ? [{ name: 'Red Foxes', color: '#ff4b5c' }, { name: 'Blue Whales', color: '#2f8dff' }] : null),
  picks: [
    { id: 'fox', name: 'Finn', blurb: 'Fast and rude.', icon: '🦊', color: '#ff8a2b', stats: { Speed: 5, Power: 2 } },
    { id: 'bear', name: 'Bruno', blurb: 'Takes his time.', icon: '🐻', color: '#b07a4a', stats: { Speed: 2, Power: 5 } },
  ],
});

export function mount(root, game) {
  const stage = createStage(root, {
    game, title: 'Fox Rush', tagline: 'Steal the henhouse',
    skin: 'comic', vars: { '--st-accent': '#ffd54a' },
    // art: { background: 'scene' },                       // your canvas behind the menus instead of the skin's own background
    // sound: (name) => sfx.ui(name),
  });
  let screen = null;

  const ui = () => stage.flow({
    net, def: lobby.def,
    title: { meta: ['2-8 players', 'Quick rounds'], how: [{ icon: 'hand', title: 'Tap', text: 'Every tap steals a hen.', keys: '[Space] Steal', touch: 'Tap the big button' }] },
    results: (r) => ({ ...r, columns: [{ key: 'score', label: 'Hens' }] }),
    onScreen(now) {                                        // the one place to switch controls, camera and music
      screen = now;
      if (now !== 'play') stage.hud.clear();
    },
  });

  const net = createNet(game, {
    init: (ctx) => ({ lobby: lobby.init(ctx), hens: {}, ends: 0 }),
    restore: (saved, ctx, last) => ({ hens: {}, ends: 0, ...saved, lobby: lobby.restore(saved?.lobby, last.shared?.lobby, ctx) }),
    join: (s, seat, ctx) => { lobby.join(s.lobby, seat, ctx); s.hens[seat.id] ??= 0; },
    leave: (s, seat, ctx) => { lobby.leave(s.lobby, seat, ctx); delete s.hens[seat.id]; },
    action(s, seat, name, data, ctx) {
      if (lobby.owns(name)) return lobby.action(s.lobby, seat, name, data, ctx);
      if (name === 'steal' && s.lobby.phase === 'play') {
        const n = ++s.hens[seat.id];
        if (s.lobby.opts.power && n % 10 === 0) s.hens[seat.id]++;
        if (n % 10 === 0) ctx.broadcast('streak', { id: seat.id, n });
      }
    },
    step(s, dt, ctx) {
      if (lobby.step(s.lobby, ctx) === 'play') {
        for (const id in s.hens) s.hens[id] = 0;
        s.ends = Math.round(ctx.time + s.lobby.opts.len * 1000);
      }
      if (s.lobby.phase !== 'play') return;
      for (const seat of ctx.seats) if (seat.isBot && ctx.tick % (9 + seat.index * 3) === 0) s.hens[seat.id]++;
      if (ctx.time < s.ends) return;
      const rows = ctx.seats.map((x) => ({ id: x.id, score: s.hens[x.id] })).sort((a, b) => b.score - a.score);
      lobby.finish(s.lobby, {
        title: ctx.seat(rows[0].id).name + ' wins!', rows,
        awards: [{ icon: 'fire', title: 'Quickest paws', player: rows[0].id, text: rows[0].score + ' hens' }],
      }, ctx);
    },
    snapshot: () => null,
    shared: (s) => ({ lobby: lobby.view(s.lobby), hens: s.hens, ends: s.ends }),
    onShared: () => ui(), onPlayers: () => ui(), onPhase: () => ui(),
    onEvent(name, d) {
      const who = net.players.find((p) => p.id === d.id);
      if (name === 'streak' && who) stage.feed({ left: who, icon: 'fire', right: d.n + ' hens', me: who.id === net.me?.id });
    },
  });
  ui();

  const steal = () => net.act('steal');
  const key = (e) => e.code === 'Space' && !e.repeat && screen === 'play' && steal();
  addEventListener('keydown', key);

  let frame = requestAnimationFrame(function draw() {      // cheap: the stage writes only what changed
    frame = requestAnimationFrame(draw);
    if (screen !== 'play') return;
    const { hens, ends } = net.shared;
    stage.hud.timer(Math.max(0, (ends - net.time()) / 1000));
    stage.hud.score({ list: net.players.map((p) => ({ id: p.id, name: p.name, color: p.color, score: hens[p.id] ?? 0, me: p.id === net.me?.id })).sort((a, b) => b.score - a.score) });
    stage.hud.ability('steal', { icon: 'hand', key: 'Space', label: 'Steal', big: true, onPress: steal });
    stage.hint({ key: '[Space] Steal a hen', touch: 'Tap the button to steal a hen' });
  });

  return {
    ...net.handlers,
    viewport: (view) => stage.viewport(view),              // required: keeps everything out of the ONVO bar and the notch
    dispose() { cancelAnimationFrame(frame); removeEventListener('keydown', key); net.dispose(); stage.dispose(); },
  };
}
```

`stage.flow()` shows the right screen for the state and wires everything between two rounds:

- It returns and reports `'loading' | 'title' | 'joining' | 'lobby' | 'countdown' | 'play' | 'results'`. **Use `onScreen(now, before)`**, not
  only the return value: "Practice with bots" and "back" change the screen without a call from you. Switch controls, camera and music there.
- The title exists only in solo. As soon as a room is joining or open it is gone, and it returns when the room ends.
- It never covers a loading screen. While `stage.loading()` is up it answers `'loading'`, and it continues by itself after `stage.loading(null)`.
- 3, 2, 1 and GO! run by themselves in the lobby's countdown. Turn them off with `lobby: { numbers: false }`.
- A refusal of the host written for people ("That team is full") becomes a toast. Codes such as `not_ready` stay silent.
- `soloLobby: false` starts practice without the lobby and returns to the title afterwards.

The host's round end is one line: `lobby.finish(s.lobby, { title: 'Mia wins!', rows: [{ id, score }], awards: [{ icon: 'fire', title: 'Hot streak', player: id, text: '7 in a row' }] }, ctx)`.

## Without flow

```js
if (stage.title({ onSolo: practise, how: cards })) return;           // returns false (and hides) unless connection is 'solo'
stage.lobby({ def, state, players, me, isHost, act, now: () => net.time() });
stage.countdown(3); stage.countdown('GO!');
stage.play();                                                        // leave all menus, show the HUD
stage.results({ title, rows, awards, votes, isHost, onRematch, onLobby, endsAt, now: () => net.time() });
```

## createStage(root, options)

| Option | Meaning |
| --- | --- |
| `game` | the ONVO context. Gives the invite buttons, the "title only in solo" rule and automatic connection overlays |
| `title`, `tagline` | drawn as animated lettering in the type of the skin |
| `skin` | `'glass'` `'comic'` `'parchment'` `'arcade'` `'soft'` `'neon'` |
| `vars` | CSS variables, see Theming |
| `fonts` | `{ display, body }`. A CSS family, `{ family, src }` for a font file (a `data:` URL works in both packagings), or `{ make: 'round', weight, width, slant }` for a built-in face, see Type |
| `art` | `{ logo, background }`. URL, SVG string or element. `background: 'scene'` shows your canvas behind the menus, `'skin'` (default) the animated background of the skin, a CSS gradient also works |
| `strings` | override any text of `STRINGS` |
| `sound(name)` | hook for UI sounds: `tap pick ready start open close tick go toast announce win emote warn` |
| `colors` | player palette for numeric colours, default `PALETTE` |
| `auto` | `false` stops the automatic connection overlays |
| `touch` | force the touch layout on or off. Detected and updated by default |
| `zIndex` | default 10. Put your canvas and touch controls below it |

## Screens

| Call | Notes |
| --- | --- |
| `title({ onSolo, onFriends, onHow, how, soloLabel, meta, extra, align, backdrop })` | "Play with friends" calls `game.openRoom()` inside the click. `how` takes cards for `howTo`. `extra: [{ icon, label, onClick }]` adds small buttons |
| `lobby({ def, state, players, me, isHost, act, now, note, onBack, numbers, backdrop })` | see below |
| `flow({ net, def, state, title, lobby, results, soloLobby, onScreen })` | all menus from one call, see above |
| `play()` | close menus, show the HUD |
| `countdown(n \| 'GO!' \| null)` | call it with every whole second. The lobby does this itself while `state.phase` is `'countdown'` |
| `results({ title, subtitle, winners, rows, columns, awards, mvp, players, votes, voted, total, me, isHost, autoIn, endsAt, now, after, onRematch, onLobby, id, confetti, backdrop })` | podium, awards, table, vote dots, confetti. Call it again to update votes, the animation does not restart. A new `id` replays it. Several `winners` stand together on one step (team win). People may be given by `id` when `players` is passed. `after: 'lobby'` changes "Next round in" to "Lobby in" |
| `loading(0..1, label, { tips, backdrop })` | `1` or `null` fades it out |
| `howTo(cards, { onClose })` | cards `{ title, text, icon \| image, keys, touch }`. `[E]` becomes a key cap |
| `settings({ items, onChange, onClose, title })` | items `{ key, label, hint, type: 'toggle' \| 'range' \| 'choice', value, min, max, step, values, format }`. ONVO already owns sound, graphics and fullscreen |
| `connection(net \| snapshot, { waiting, sub })` | overlays for joining, reconnecting, host away with countdown. Automatic when `game` was given. `waiting: true` shows "Waiting for players" with an invite button and does not block the view |
| `scoreboard(data \| null)` or `scoreboard(() => data, { key: 'Tab', button: true })` | `data = { rows, columns, title, subtitle }`. The second form is hold-to-view on a key and a touch button |

### Lobby data

```js
def = {
  options: [{ key, label, type: 'choice' | 'toggle', default, hint, icon, values: [{ value, label, hint, icon, image, locked }] }],
  teams: [{ name, color, icon }] | (opts) => teams | null,
  picks: [{ id, name, blurb, icon, image, color, locked, stats: { Speed: 4 } }],   // icon for small places, image for the big preview
  colors: ['#ff5a4f', ...],      // adds a colour picker
  uniquePicks: true,             // taken characters are blocked
  bots: false | { fill, allowed }, minPlayers, maxPlayers, statMax,
}
state = { phase, opts: { [key]: value }, seats: { [seatId]: { team, pick, color, ready } }, startsAt, round }
players = [{ id, index, name, color, connected, isHost, isBot }]
```

`act(name, data)` receives `pick {pick}`, `color {color, index}`, `team {team}`, `ready {ready}` and from the host
`option {key, value}`, `start`, `cancel`, `shuffleTeams`, `addBot`, `removeBot {id}`. That is exactly what `lobby.js` accepts.

Without `picks` the roster becomes a grid of big player cards, without `options` the rules column disappears. Pictures and emoji of
`picks` are also the portraits of the players in the roster and on the podium. Open seats are drawn as empty frames.

## Moments

| Call | Notes |
| --- | --- |
| `announce(text, { sub, tone, ms, icon })` | big lettering in the upper third. At most three wait in line |
| `toast(text, { icon, tone, ms })` | repeats of the same text are counted |
| `feed({ left, icon, right, tone, me, ms })` | `left` and `right`: text or `{ name, color }`. `me: true` highlights your own lines |
| `hint(text \| { key, touch } \| null)` | one line at the bottom, e.g. `'[E] Pick up the bomb'` |
| `banner(text \| null, { icon, sub, progress, tone })` | current objective under the clock |
| `confetti({ x, y, colors, count, ms, until })` | a burst at a point, or a shower without one. Fades early once `until()` is true |
| `emotes({ items, onEmote, key: 'KeyT', button, every })` | wheel: hold the key and flick, press a digit, or tap the button. Without `items` you get eight drawn faces |
| `bubble(x, y, content, { id, ms, color })` | returns `{ move(x, y), close() }`. For a received emote: `stage.bubble(x, y, stage.emote(id), { id: seatId })` |
| `pop(x, y, '+10', { tone, big })` | floating numbers, pooled |

`tone`: `'good' 'bad' 'warn' 'info' 'accent'` or any CSS colour. Positions are CSS pixels relative to `root`.

## HUD

All of `stage.hud`. Call them every frame if you like, they compare first and write only differences. Pass `null` instead of the data to remove a part.

| Call | Notes |
| --- | --- |
| `timer(seconds, { warnAt: 10, tenths, up, label })` | |
| `score({ teams: [{ name, color, score, icon, me }] })` | sits left and right of the clock |
| `score({ list: [{ id, name, color, score, me, dead }], max: 5 })` | live ranking, rows slide. You are always in it |
| `bar(key, { value, max, label, icon, tone, text, low, pips, at })` | the lost part fades behind. `pips: true` draws hearts |
| `counter(key, { value, icon, label, tone, at })` | coins, kills, ammo |
| `ability(key, { icon, label, key, cooldown, seconds, count, active, disabled, tone, big, onPress, onRelease, at })` | `cooldown` runs from 1 to 0. Works as a multitouch button |
| `cooldown(key, ms)` | lets the sweep run by itself |
| `minimap({ size, shape, at })` | returns the canvas. Draw in CSS pixels after `ctx.setTransform(canvas.scale, 0, 0, canvas.scale, 0, 0)` |
| `players(list, { at })` | row of faces, `{ id, name, color, alive, away, score, icon, me, isBot }` |
| `pointer(id, { x, y, behind, color, icon, label, always })` | arrow at the screen edge towards something off screen |
| `tag(id, { x, y, name, color, hp, scale, alpha, me })` | name tags |
| `crosshair('dot' \| 'cross' \| 'circle', { spread, x, y, color })`, `hit('hit' \| 'crit' \| 'kill')` | |
| `flash('damage' \| 'heal' \| 'gold' \| colour, { strength, angle })` | `angle` points at the attacker, 0 is up |
| `vignette(0..1, color)` | lasting tint at the edges |
| `combo(n, { label, ms, at })`, `progress(key, { value, label, icon, tone, at })` | |
| `add(id, element, at)` | your own element in a slot |
| `set(model)` | declarative form: `{ timer, score, bars: {}, counters: {}, abilities: {}, players, progress: {}, crosshair, vignette, banner, hint }`. Parts that disappear from the model are removed |
| `show(on)`, `remove(id)`, `clear()` | `clear()` between rounds |

Slots for `at`: `top-left top top-right left center right bottom-left bottom bottom-right`.

## The rest

`stage.root`, `stage.layer('world' | 'hud' | 'top')` (world lies under the HUD, put touch controls there), `stage.vars({...})` to
recolour later, `stage.safe` (the free rectangle), `stage.unit` (one UI pixel, multiply your canvas text by it), `stage.touch`,
`stage.screen`, `stage.openRoom()` (only inside a click handler), `stage.dispose()`.

Exports of `stage.js`: `createStage SKINS PALETTE STRINGS ICONS icon(name) face(seed, { mood, bot }) inkOn(color) clockText(seconds, tenths)`.
Exports of `stage-css.js`: `css` (everything), `cssOf(skin)` (what a stage inserts), `skins`, `loadTypeface(spec)`, `drawTypeface(name, options)`.

**Icons** everywhere: a name from `ICONS`, an emoji, an image URL, an SVG string, a canvas or an element.

## Theming: make it yours

Two games with the same skin must not look alike. Change at least the accent, the background and one shape value.

| Variable | Meaning |
| --- | --- |
| `--st-accent`, `--st-on` | main colour and the text on it |
| `--st-accent2` | second colour |
| `--st-bg`, `--st-bg2` | menu background |
| `--st-panel`, `--st-panel2`, `--st-line` | panels, rows inside them, thin lines |
| `--st-ink`, `--st-dim` | text and quiet text |
| `--st-hud`, `--st-hud-ink` | HUD plates and their text |
| `--st-good`, `--st-bad`, `--st-warn`, `--st-info` | tones |
| `--st-r`, `--st-r2`, `--st-rb` | radius of panels, rows, buttons. Use `calc(12*var(--u))` |
| `--st-scrim` | the veil over your art or scene behind menus |
| `--st-display`, `--st-body`, `--st-dw`, `--st-ds`, `--st-dt`, `--st-dk` | display family, body family, weight, letter spacing, text-transform, size factor of the lettering |

| Skin | Surface, shape, type, motion | Suits |
| --- | --- | --- |
| `glass` | frosted panels, soft light, clean sans, calm springs | sport, racing, sci-fi, modern |
| `comic` | thick ink outlines, halftone, hard shadows, fat lettering, bouncing | cartoon action, brawlers |
| `parchment` | paper, burnt edges, ornaments, serif, unrolling | history, medieval, fantasy, pirates |
| `arcade` | square pixels, inverted selection, scanlines, stepped motion | retro, puzzles, score chasers |
| `soft` | pastel clay, fat rounded type, jelly motion | cosy, animals, kids, cooking |
| `neon` | cut corners, glowing tubes, grid horizon, glitch cuts | night races, cyber, rhythm |

Everything scales with `--u` (one UI pixel). Use it in your own CSS: `font-size: calc(18*var(--u))`.

### Type

No font file is needed. Seven display faces are drawn at run time and handed to the browser as bytes, so they also work in the strict
`script` packaging, where font URLs are blocked. All contain A to Z, a to z, figures of equal width, punctuation and the accented Latin
letters (Č Ć Ž Š Đ Ä É Ñ Ł ...). Other scripts fall back to the system font.

| `make` | Look | Default of |
| --- | --- | --- |
| `sans` | clean geometric sans | `glass` |
| `sport` | wide, heavy, leaning | |
| `comic` | fat, tight, hand-cut capitals | `comic` |
| `nib` | broad pen with small capitals | `parchment` |
| `pixel` | 7 pixel bitmap | `arcade` |
| `round` | fat marker with round ends | `soft` |
| `tech` | thin cut corners | `neon` |

`weight` 0.6 to 1.3, `width` 0.8 to 1.4, `slant` 0 to 0.25 (all relative, 1, 1 and 0 are normal, `pixel` ignores them):
`fonts: { display: { make: 'sport', weight: 1.15, width: 0.9 } }`. The drawing takes 15 to 90 ms of processor time in slices of 5 ms. Large
lettering waits for it up to 0.9 s, so it never flashes in another font. For canvas text use
`const family = await loadTypeface({ make: 'sport' })`.

## Pitfalls

1. Pass `viewport` through. Without it the ONVO bar covers your clock.
2. Call `stage.flow()` or `stage.play()` when the round runs. While a menu is open the HUD is hidden.
3. `openRoom` works only inside a real click. The stage does that for its own buttons.
4. `state.startsAt` and `endsAt` from `lobby.js` are simulation time: pass `now: () => net.time()`. `flow` does it for you.
5. Icon strings, SVG and art must come from your code, never from another player. Names and texts are always inserted as plain text.
6. Player and character colours should be `#rrggbb`, so that the stage can pick readable text on them.
7. Text over 90 characters in a bubble is cut. Titles over 24 characters become small on phones.
8. The stage swallows `pointerdown` and `click` on its own controls only. Everything else reaches your canvas.
9. In the `script` packaging only `data:` images load, and font files must be given as `data:` URLs.
10. A small phone cannot carry every HUD part at once. Map, feed, combo, banner and player strip together are too much at 320 px: leave
    something out when `stage.safe.height < 560`.
11. In tests, buttons that pulse never count as "stable" for Playwright's own `click()`. Use `player.click('Start game')` of the lab.

## Tests

`node --test online/shared/test/stage.test.mjs` (no browser: exports, texts, icons, style sheets, generated typefaces).
