# Playing and editing games

Each title has its own folder under [games](games). Related editions share one parent folder. The shared offline player reads these files from disk. Source addresses in [catalog.json](catalog.json) identify the original captures.

## Play on an Apple silicon Mac

Double-click **Play.command** and type a game number. For a title with several editions, choose one by number or name. For a direct shortcut, open **Open Offline.command** inside any game folder. Keep the game folders together with the launcher and portable runtime.

The first launch checks and extracts the included Node.js, Playwright and Chrome for Testing archive. You can disconnect before that first launch. No package install, browser cache or sign-in is needed to play. The browser opens a temporary local address for one game. Close the window to stop. Each launch starts a clean session, so browser saves and settings do not carry over.

## Get a copy on another Mac

While connected, use a GitHub account with access to the private repository. Git LFS is needed for the shared runtime. A GitHub source ZIP can contain only a pointer to it.

```sh
git lfs install
gh repo clone oblien/games
cd games
git lfs pull
shasum -a 256 -c portable/SHA256SUMS
./Play.command --verify
```

After this, the entire directory can be copied to another Apple silicon Mac. Other operating systems need a matching Node.js 22+, Playwright Core 1.66.1 and Chrome or Chromium installation. With those dependencies present, the entry point is `node tools/play.mjs`. The bundled runtime and validation are for macOS arm64.

## Change a game

See the [catalog guide](CONTRIBUTING.md) to add new games, update release status or refresh a screenshot.

See the [logic experiments and rule locations](experiments/README.md) for repeatable examples that run entirely offline.

The grouped games also keep their individual IDs. For example, `./Play.command katun` offers an edition choice, `./Play.command katun-pc` opens the PC edition and `./Play.command --test katun` checks both editions.

1. Pick a folder under [games](games). Edit its `index.html` or the files in the table below. Assets use local paths from that folder. Keep case and extensions consistent.
2. Launch it using the shortcut or a command such as `./Play.command store-clerk`. Save your changes and use **⌘R** in the game. No build step is needed. If a game has a tuning file, try changing one setting there first.
3. Run `./Play.command --test store-clerk` to replay its test. Update the test selectors in [tools/validate.mjs](tools/validate.mjs) if you intentionally change menu labels. Review your edits with `git diff`.

| Folder | Good starting points inside the folder |
| --- | --- |
| [ants-of-empire](games/ants-of-empire) | `assets/index-Cm8bdb08.js` for menus, `assets/game-DLOMsln0.js` for play, `art/` for maps |
| [archery](games/archery) | `src/main.js`, `src/war/tuning.js`, `src/progress/`, `src/town/` |
| [bicycle-kicks](games/bicycle-kicks) | `player.js` and `player.css` for the player. The game itself is compiled in `file.riv` |
| [claudecraft-arena](games/claudecraft-arena) | `assets/main-DzB_M-Hh.js`, `assets/abilities-BijQv1Pl.js`, `assets/world/` and `assets/world2/` |
| [crystal-garden](games/crystal-garden) | `game.js` for seed care and mineral generation, `index.html` for the interface |
| [dragonsong-siege](games/dragonsong-siege) | `assets/sim-BNxAbF9r.js` for combat, `assets/map-BTntZ7Ml.js` for maps, `assets/index-C08LgS1x.js` for the lobby and map display |
| [dune-spice-run](games/dune-spice-run) | `tune.json`, `game.js`, `rules.mjs`, `flight-rules.mjs` and `flight.mjs` |
| [formica](games/formica) | `game.js` for movement and the colony, `microcosm.js`, `optics.js` and `assets/ant/` |
| [galop](games/galop) | `game.js`, `game.css`, `audio/` |
| [katun-3d](games/katun/3d) | `game.js`, `game.css`, `audio/`, `media-*` |
| [katun-pc](games/katun/pc) | `game.js`, `game.css`, `audio/` |
| [league-of-football](games/league-of-football) | `src/main.js`, `src/characters.js`, `src/teamAI.js`, `src/stadium.js` |
| [minus-34](games/minus-34) | `index.html` contains the entire client. Search for `mountDrive` to find the scene setup and `stepCar` for vehicle physics. |
| [nacre](games/nacre) | `assets/jeu-ChYnO-Pn.js` for rules and menus, `assets/moteur-DhIiCw-h.js` for the reef |
| [odbrana-3d](games/odbrana/3d) | `game.js`, `game.css`, `audio/` |
| [odbrana-pc](games/odbrana/pc) | `game.js`, `game.css`, `audio/` |
| [posljednji-junak-3d](games/posljednji-junak/3d) | `game.js`, `game.css`, `audio/` |
| [posljednji-junak-pc](games/posljednji-junak/pc) | `game.js`, `game.css`, `audio/` |
| [rainbow-mower](games/rainbow-mower) | `assets/index-DtPeltCS.js` for yards, mowing and upgrades |
| [relic-runner](games/relic-runner) | `game.js`, `style.css`, `assets/` |
| [rim-rush](games/rim-rush) | `assets/game.js` contains the client. Search for `loadOfflineMatchup` for the two local rosters and `switchOfflineTeam` for team switching. Player files are in `lineups/nba/`. |
| [special-ops](games/special-ops) | `tune.json`, `slots.json`, `src/main.js`, `src/sim/`, `src/world/` |
| [store-clerk](games/store-clerk) | `tune.json`, `game.js`, `snd/` |
| [too-close](games/too-close) | `game.js` for the interface and input, `simulation.js` for the game rules, `game.css` for the HUD |
| [tramontane](games/tramontane) | `assets/jeu-B6rSYFbL.js` for course definitions, `assets/moteur-CbFMVrrj.js` for rendering, `assets/ouvrier-B4CtEMos.js` for the worker |
| [vojvoda](games/vojvoda) | `game.js`, `game.css`, `audio/` |

**Rim Rush · Quick Play** opens Oklahoma City vs San Antonio directly. Press **Space** for tip-off. Use **WASD** to move. To switch to Boston, pause and select **Play as Boston**, then confirm. Switching starts a new match against San Antonio. This edition has six saved players, fixed jerseys and two tested matchups. Season, substitutions, other teams and online play are unavailable.

For **−34° Endless Rally**, choose **Drive as a guest** and pick **Endless Rally** or **Sprint**. Hold the up arrow to accelerate. The solo client includes the supplied art and code from the embedded game. The hosting page and remote leaderboard are excluded. Personal records are local to the browser session.

The [LotrProject maps](maps/lotrproject/) have a separate launcher. Use `./Play.command --lotr-map` to explore them or add `--test` for offline checks.

Too Close runs in solo mode with computer drivers. Its `game.js` sets `room: false` so **Start round** works without a matchmaking service. ClaudeCraft Arena opens directly at the game menu.

Dragonsong Siege opens the saved English defense edition in dark mode. **Play alone** starts a private game. The full map uses the local terrain and roads. Mount Changbai also has a captured image overlay. Formica starts at **Entrer dans le monde**, with the host portal omitted. In Nacre select **Seul**. In Tramontane choose a course. All six courses use the compact textures and the same captured evening sky, with their individual tracks and lighting. Room lists and public rankings require online services and are disabled here.

Crystal Garden opens in Japanese. Close the update notes with **タイトルへ**, then choose **はじめる**. Grow a mineral for seven turns. **保存** prepares the specimen image locally. Rainbow Mower starts with **Play** or Enter. Use WASD or drag to steer. The offline client runs without ad providers.

The files reflect the delivered browser clients. Some have separate modules and comments. Some have formatted production bundles, generated names or embedded libraries. Original private source trees, editor projects, backend code and cloud data are unavailable. Editing the Bicycle Kicks player is possible here. Changing the internals of its Rive game would require the authoring project. Keep the library private and retain the notices and licenses supplied with the files.

## Offline checks

- `./Play.command --list` shows the available IDs.
- `./Play.command --verify` checks [games.sha256](games.sha256), verifies the launchers are executable and compares every served file with its bytes on disk. It also decodes images and fonts in offline Chromium. It reports intentional edits too. To update the baseline after reviewing and staging your changes, use `git ls-files -z games | xargs -0 shasum -a 256 > games.sha256` from this directory.
- `./Play.command --test` runs all the [gameplay checks](VALIDATION.md) and writes a local report to `reports/all.json`. Supply one or more game or edition IDs to run a subset.
- `./Play.command --screenshots galop` runs Galop’s offline checks and refreshes [its preview](screenshots/galop.jpg). Omit the game ID to capture the full library.
- `./Play.command --serve galop` starts a loopback development preview. The ordinary browser you use for this preview has its own network settings. Use the default launcher or tests for offline isolation.

The default player uses a clean browser context with offline mode enabled. It blocks service workers, WebSockets and outside requests. Only local reads from the current game's loopback address are fulfilled. Live multiplayer, sign-in, remote leaderboards and cloud saves require their original servers. Use practice, local or bot options where offered. Test coverage lists the scenarios actually exercised. It cannot establish that every later game state is reachable.
