# Swarm brief: make every game a great ONLINE game on ONVO

You are one member of a large team working in parallel on a set of browser games. The owner is asleep and wants to wake
up to impressive, finished, genuinely fun online games. Nobody can answer questions. Decide, write down what you decided, continue.

S = /tmp/claude-0/s/473610495019/scratchpad   (temporary workspace, use for anything that is not a deliverable)

## 1. What "done" means for a game
1. Fun first. Two to eight friends join by link and are laughing within 60 seconds. There is a clear goal, real
   interaction BETWEEN players (not parallel solo play), escalation, comebacks, a climax, a result screen, a rematch.
2. Rich content. Several modes / maps / characters / abilities / upgrades as fits the game. No placeholder, no "coming soon".
3. Truly online. Works in a real ONVO room: create, join by invite, late join, leave, reconnect, host change, rematch.
   Also works alone (`connection === 'solo'`): practice with bots, plus a clear "Play with friends" button (`game.openRoom()`).
4. Looks and feels premium. Coherent art direction, lighting, animation, juice (hit-stop, shake, particles, squash, SFX, music),
   readable HUD, crisp typography. Never programmer art. Screenshots must look like a store page.
5. Smooth. Stable frame time on a mid phone, bounded draw calls, quality scaling, no long hitches. Remote players move smoothly.
6. Phone and desktop. Touch controls that work with two thumbs in portrait and landscape, keyboard+mouse on desktop.
7. Proven. Unit tests for the rules + a real two-or-more-client browser test that plays a full round. No uncaught errors.

## 2. Safety rules (this machine is ALSO a live production server)
- Write ONLY inside your own game folder `/home/games/online/games/<id>/` and inside S. Nothing else on this machine.
- `/home/onvo-new`, `/home/onvo*`, `/home/mosslight`, `/home/rooftails`, `/home/nightfall`, `/home/sunwake`, `/home/games/games`,
  `/home/games/online/{shared,testkit}` are READ-ONLY for you. Other people are editing some of them right now.
- Never touch docker, systemd, databases, nginx, ports in use, crontabs, or processes you did not start. Never `pkill`/`killall` by name.
- No `git commit`, `push`, `checkout`, `stash`, `reset`, `clean`. No publishing, staging or uploading anywhere. No apt.
- Never read or print credentials, tokens, `.env` files or git remote URLs. You do not need any for this work.
- Browsers, Blender and long CPU jobs go through the provided tools (section 6). They queue for a slot, so many teams can share the CPU.
  Keep every test script around one minute. Split long suites into independent parts. Close what you open.
- Downloading third-party assets: only CC0 (Kenney, Quaternius, Poly Haven, ambientCG) and record source + licence in `art/CREDITS.md`.
  Reusing assets from the captured games in this repo is allowed. Keep the original credits/licence notices.
  Never copy a real-world brand, logo or a real person's likeness into a game.

## 3. Where things are
- Captured original games (full copy, read-only): `S/ref/games/games/<folder>/` and screenshots in `S/ref/games/screenshots/`.
  They are delivered browser clients, often minified. `npx --prefix /home/games js-beautify` helps reading. PLAYING.md there lists entry points.
- Existing ONVO games (sources, tests): `/home/games/online/games/{mosslight,rooftails,nightfall}`.
- ONVO docs: `S/onvo-skill/onvo-games/references/*.mdx` (multiplayer, gameplay, performance, storage, channels, mobile, visuals, verification).
- The exact hosted API: `S/onvo-pin/packages/onvo/src/game.ts`. The real player: `S/onvo-pin/packages/onvo/player/`.
- Shared npm packages are already installed in `/home/games/node_modules` (three 0.180, esbuild, playwright, sharp, gltf-transform,
  meshoptimizer, cannon-es, ffmpeg-static, js-beautify). Node resolves them from your folder automatically. Do not npm install.
- Blender 4.5: `S/tools/blender/blender` (use the wrapper in section 6).

## 4. The platform in one page
The game runs in a sandboxed opaque-origin iframe. ONVO owns sign-in, invites, rooms, chat, voice, fullscreen, moderation, the top bar.
Your code gets `game` through `OnvoGame.mount(root, game)` and returns handlers (`change, event, signal, sync, viewport, focus, sound, look, graphics`).
- `game.snapshot`: `connection` ('solo'|'joining'|'connected'|'reconnecting'), `self`, `host`, `players`, `seats`, `data` (checkpoint), `rates`, `session`.
- `game.emit(data, to?)` reliable event, max 8 KB JSON. `game.save(state)` host-only checkpoint, max 8 KB. `game.signal(data)` / `game.sync(name, pose)`
  replaceable motion, max 2 KB per frame, broadcast to everyone else, newest wins.
- Budgets on a FREE room: 15 motion messages/s per player, 120/s for the whole room; 20 events/s per player, 160/s per room. Design for these numbers.
- There is no server code for normal games. The HOST'S BROWSER is the authority. Validate every input on the host.
- A host who leaves or drops is NOT replaced. ONVO holds the room up to 60 s for the same person (`hostReturnAt`, phase 'host-away': freeze, show it),
  then the room closes and everyone is back in solo (`leaveReason: 'host_timeout'`). The host changes only when the host presses ONVO's "Make host".
  `net.js` then hands the exact state to the new host. State must also be restorable from the checkpoint (host page reload).
  Some plans still say "when the host leaves the game continues with a new host". That is a mistake in the plan, not a task: test `lab.host.makeHost(player)` and a short host drop
  (`lab.host.drop()`, returns within seconds) instead, and check that a host who really leaves gives everybody a clear message and a clean way back to solo.
- A player can join mid-game at any time and must be shown something good immediately (spectate, drop in, or join next round).
- No localStorage/cookies (access throws), no network, no `eval`/`new Function`, no external URLs, no `prompt/alert/confirm`.
- Personal progress: `game.storage` (async key/value, 256 KB). Cosmetics, settings, stats go there.
- Keep controls inside the `viewport` insets. ONVO's bar floats over the top of the game.

Packaging (section 6 has the builder):
- `html` format: `index.html` + up to 256 files / 250 MB. Images, fonts, audio elements, wasm and blob workers allowed. Load files with
  `fetch('./assets/x.glb')` using a plain STRING path (a `Request` object or three's loaders by URL do not resolve; use shared `assets.js`).
- `script` format: a single `game.js`. CSP there is stricter: only `data:` images, no fonts, no `<audio>`, no blobs, no workers, no wasm.
Prefer `html` for anything with assets. Aim for a total download under 25 MB (hard stop 60 MB) and first playable frame quickly, with a progress bar.

## 5. Project layout (every game)
```
online/games/<id>/
  onvo.json        manifest: game, title, category, description, online:true, guests:true, capacity, min_players, pointer_lock, player{layout,orientation,room_start}
  package.json     scripts: build, test, test:online ; pinned deps ; private ; type module
  build.mjs        uses ../../shared/build.mjs
  README.md        how to play, modes, controls, architecture, tests, credits
  src/             all game code. Modified copies of original client code live here too, readable and commented
  art/             cover.jpg (1600x900, real gameplay), models/textures/audio, CREDITS.md, blender scripts in art/blender/
  docs/            CODEMAP.md, DESIGN.md, PLAN.md
  test/            *.test.mjs (node --test, no browser) and online.mjs (real room)
  dist/            build output (git-ignored)
```
Large untouched binary assets from a captured game are NOT copied into `src` or `art`. `build.mjs` copies them from the library at build time
(`library('archery/assets/arena/arena.glb')`). The offline library in `/home/games/games` stays unmodified.
No WebSocket/RTCPeerConnection/platform client code, tokens or absolute machine paths in shipped code.

## 6. Shared foundation (read the README in each folder before coding)
`/home/games/online/shared/` — client library, imported with a relative path and bundled by esbuild
- `net.js`     host-authoritative game loop on top of the ONVO context. One code path for solo, host and guest. Fixed-step simulation that keeps
               running in hidden tabs, paced inputs and snapshots within room budgets, reliable actions with replies, private per-seat messages,
               checkpoints, late join, reconnect, host takeover, synced clock.
- `interp.js`  snapshot buffers, interpolation, bounded extrapolation, prediction helpers.
- `pack.js`    quantised binary packing into JSON-safe strings, for many entities in a 2 KB frame.
- `rng.js`     seeded deterministic random + helpers.
- `stage.js`   lobby, teams, options, ready/start, countdown, HUD parts, kill feed, toasts, scoreboard, results + rematch, emotes. Themeable by CSS variables.
- `input.js`   keyboard / mouse / gamepad / multitouch sticks and buttons mapped to actions, focus-safe.
- `audio.js`   WebAudio mixer, music, spatial SFX, a compact synth for generated effects, honours ONVO's sound toggle.
- `assets.js`  package file loading with progress, GLB/texture/audio helpers, localStorage shim for captured code.
- `gfx.js`     three.js helpers: renderer setup, adaptive quality, soft shadows/contact shadows, post stack, particles, instancing, name tags.
- `build.mjs`  builder for both formats, checks limits and forbidden APIs, copies library assets, writes `dist/`.
`/home/games/online/testkit/` — test tooling
- `fake-room.mjs`  in-memory ONVO room for Node tests: N seats, latency, jitter, budgets, reconnect, host change. Runs in milliseconds. Use it heavily.
- `lab.mjs`        the REAL ONVO player and room worker with N Chromium pages. WebGL draw calls are skipped except while taking a
                   screenshot, so tests are cheap. Queues for a machine-wide slot.
- `cli.mjs`        `node /home/games/online/testkit/cli.mjs shot <id>` and friends for quick looks.
- `blender.mjs`    `node /home/games/online/testkit/blender.mjs script.py [-- args]` headless Blender with a slot and CPU limit.
Do not edit shared code. If something is wrong or missing, write `S/swarm/issues/<id>-<topic>.md` (what, minimal repro, workaround) and work around it locally.

## 7. How to build online games that feel good
- Host authority, local prediction for your own avatar, interpolation (~100-150 ms) for others, instant local feedback for every press.
- Send intent, not results. Never trust a client's hit, score, position jump or currency.
- Separate the pure simulation (no DOM, no three.js, seeded random, fixed step) from rendering. That makes it testable in Node and lets bots,
  solo and the host use the same code.
- Fill empty seats with bots that use the same inputs as people. Bots must be beatable, readable and make small groups fun.
- Rounds of 2-6 minutes. Rotate roles/maps. Show who did something great. Give losers a reason to press rematch.
- Everyone must always know: what do I do now, who is winning, what just happened.
- English UI text, short and friendly. Keep strings in one place.

## 7a. Start from the working example
`/home/games/online/shared/example/` is a complete small game on net.js, lobby.js, stage.js and input.js: title, practice with bots, lobby, round, results, rematch,
host change, with a real two-player test (`test/online.mjs`, about 45 s). Read its `src/main.js` before you wire up your own `main.js`.
Three traps it already avoids: list `move` in `axes` or nobody can walk; `net` callbacks can run before your own variables exist, so guard them;
press buttons in tests with `player.click('Start game')`, because Playwright's own click waits forever on pulsing buttons.
Expose `window.__screen` for tests (`if (window.__QA__) ...`).

## 7b. Order of work
DESIGN.md is larger than one night. Finish the priority 1 core to a high standard first: one mode and one map that friends would play for an hour,
complete from title to rematch, beautiful and stable. Then widen in the order of the plan. A small polished game beats a wide unfinished one, a thin game fails too.
Manifest fields for `onvo.json`: `game, title, category, description, online: true, guests: true, capacity, min_players, pointer_lock, player { layout, orientation, room_start },
default_locale: "en", languages: ["en"]`. A second listing from the same source uses `onvo.<variant>.json` (id `<folder>-<variant>`) and `build({ variant, manifest, cover })` into `dist-<variant>`.
`build.mjs` adds the licences of bundled npm packages by itself. Credits for art and code taken from captured games go into README.md and art/CREDITS.md.

## 8. Reporting
Your final message is read by a script and the manager. Be factual: what exists, what you verified (command + result), what is still wrong.
Never claim something works that you did not run. A known problem that is written down is useful, a hidden one is not.
