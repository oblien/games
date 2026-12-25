p='/home/games/online/shared/stage-css.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:110]); s=s.replace(a,b)
rep(".st-small{min-height:44px;",".st-small{min-height:max(44px,calc(42*var(--u)));")
rep(":is([data-skin=arcade],[data-skin=neon]) .st-join{min-height:44px;margin-block:-3px}",":is([data-skin=arcade],[data-skin=neon]) .st-join{min-height:max(44px,calc(38*var(--u)));margin-block:-3px}")
open(p,'w',encoding='utf8').write(s)

p='/home/games/online/shared/docs/stage.md'
s=open(p,encoding='utf8').read()
rep("""  const ui = () => stage.flow({
    net, def: lobby.def,
""","""  let screen = null;
  const ui = () => net && stage.flow({                     // net callbacks can run before net exists
    net, def: lobby.def,
    onScreen(now) { screen = now; input.enabled(now === 'play'); },
""")
rep("""    onEvent(name, d) {
      if (name === 'steal') stage.feed({ left: who(d.by), icon: 'hand', right: who(d.from) });
      if (name === 'go') stage.countdown('GO!');
    },
""","""    onEvent(name, d) {
      if (name === 'steal') stage.feed({ left: who(d.by), icon: 'hand', right: who(d.from) });
    },
""")
a=s.index("`stage.flow()` returns what is on screen:"); b=s.index("The host's round end is one line:")
s=s[:a]+"""`stage.flow()` shows the right screen for the state and wires everything between two rounds:

- It returns and reports `'loading' | 'title' | 'joining' | 'lobby' | 'countdown' | 'play' | 'results'`. **Use `onScreen(now, before)`**, not
  only the return value: "Practice with bots" and "back" change the screen without a call from you. Switch controls, camera and music there.
- The title exists only in solo. As soon as a room is joining or open it is gone, and it returns when the room ends.
- It never covers a loading screen. While `stage.loading()` is up it answers `'loading'`, and it continues by itself after `stage.loading(null)`.
- 3, 2, 1 and GO! run by themselves in the lobby's countdown. Turn them off with `lobby: { numbers: false }`.
- A refusal of the host written for people ("That team is full") becomes a toast. Codes such as `not_ready` stay silent.
- `soloLobby: false` starts practice without the lobby and returns to the title afterwards.

"""+s[b:]
rep("""| `fonts` | `{ display, body }`. A CSS family, `{ family, src }` for a font file (a `data:` URL works in both packagings), or `{ make: 'round' }` for a built-in generated typeface |""","""| `fonts` | `{ display, body }`. A CSS family, `{ family, src }` for a font file (a `data:` URL works in both packagings), or `{ make: 'round', weight, width, slant }` for a built-in face, see Type |""")
rep("| `flow({ net, def, state, title, lobby, results, soloLobby })` | all menus from one call |","| `flow({ net, def, state, title, lobby, results, soloLobby, onScreen })` | all menus from one call, see above |")
rep("total, me, isHost, autoIn, endsAt, now, onRematch, onLobby, id, confetti, backdrop })`","total, me, isHost, autoIn, endsAt, now, after, onRematch, onLobby, id, confetti, backdrop })`")
rep("People may be given by `id` when `players` is passed |","People may be given by `id` when `players` is passed. `after: 'lobby'` changes \"Next round in\" to \"Lobby in\" |")
rep("Without `picks` the roster becomes a grid of big player cards, without `options` the rules column disappears.","Without `picks` the roster becomes a grid of big player cards, without `options` the rules column disappears. Pictures and emoji of\n`picks` are also the portraits of the players in the roster and on the podium. Open seats are drawn as empty frames.")
rep("| `confetti({ x, y, colors, count, ms })` | a burst at a point, or a shower without one |","| `confetti({ x, y, colors, count, ms, until })` | a burst at a point, or a shower without one. Fades early once `until()` is true |")
rep("Exports: `createStage SKINS PALETTE STRINGS ICONS icon(name) face(seed, { mood, bot }) inkOn(color) clockText(seconds, tenths)`.","""Exports of `stage.js`: `createStage SKINS PALETTE STRINGS ICONS icon(name) face(seed, { mood, bot }) inkOn(color) clockText(seconds, tenths)`.
Exports of `stage-css.js`: `css` (everything), `cssOf(skin)` (what a stage inserts), `skins`, `loadTypeface(spec)`, `drawTypeface(name, options)`.""")
rep("## Pitfalls\n","""### Type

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
""")
rep("4. `state.startsAt` and `endsAt` from `lobby.js` are simulation time: pass `now: net.time`. `flow` does it for you.","4. `state.startsAt` and `endsAt` from `lobby.js` are simulation time: pass `now: () => net.time()`. `flow` does it for you.")
rep("stage.lobby({ def, state, players, me, isHost, act, now: net.time });","stage.lobby({ def, state, players, me, isHost, act, now: () => net.time() });")
rep("onRematch, onLobby, endsAt, now: net.time });","onRematch, onLobby, endsAt, now: () => net.time() });")
rep("9. In the `script` packaging only `data:` images load, and font files must be given as `data:` URLs.","""9. In the `script` packaging only `data:` images load, and font files must be given as `data:` URLs.
10. A small phone cannot carry every HUD part at once. Map, feed, combo, banner and player strip together are too much at 320 px: leave
    something out when `stage.safe.height < 560`.
11. In tests, buttons that pulse never count as "stable" for Playwright's own `click()`. Use `player.click('Start game')` of the lab.

## Tests

`node --test online/shared/test/stage.test.mjs` (no browser: exports, texts, icons, style sheets, generated typefaces).""")
open(p,'w',encoding='utf8').write(s)
