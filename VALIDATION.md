# Offline validation

Verified on 24 December 2026 on an Apple silicon Mac using the portable runtime. All 25 scenarios passed across 17 games. The player served all 1,351 web files from disk with matching bytes. The 17 per-game launchers also passed their file and permission checks. Chromium decoded 645 local images and fonts, including those outside the tested gameplay paths.

Each scenario used a new browser context with offline mode enabled, no saved browser data and no service workers. The tests checked for failed local responses, external requests, content policy violations, uncaught page errors and broken visible images. They used controls and checked the resulting game UI or rendered canvas. The Bicycle Kicks check covers the Rive file, its local WebAssembly runtime, input and a rendered screen.

| Game | Web files checked | Offline scenarios passed |
| --- | ---: | --- |
| [Ants of Empire](games/ants-of-empire) | 67 | Sunfall Glade skirmish, Moonveil Grove skirmish, Emberwood skirmish |
| [Archery](games/archery) | 212 | First battle |
| [Bicycle Kicks](games/bicycle-kicks) | 9 | First touch |
| [ClaudeCraft Arena](games/claudecraft-arena) | 459 | Tusk Ring training, Lion Court bot match |
| [Dune Spice Run](games/dune-spice-run) | 38 | Worm, Flight |
| [Galop](games/galop) | 26 | Grahovo race |
| [Katun 3D](games/katun-3d) | 31 | Start farm |
| [Katun PC](games/katun-pc) | 26 | Start farm |
| [League of Football](games/league-of-football) | 69 | Local 3v3 |
| [Odbrana 3D](games/odbrana-3d) | 24 | First campaign wave |
| [Odbrana PC](games/odbrana-pc) | 24 | First campaign wave |
| [Posljednji Junak 3D](games/posljednji-junak-3d) | 30 | First campaign mission |
| [Posljednji Junak PC](games/posljednji-junak-pc) | 30 | First campaign mission |
| [Relic Runner](games/relic-runner) | 20 | Start run and jump |
| [Special Ops](games/special-ops) | 225 | Qanat, Night Terminal, Container Yard, Duel Yard, Cold Store |
| [Store Clerk](games/store-clerk) | 35 | Day 1 training |
| [Vojvoda](games/vojvoda) | 26 | Grahovo campaign |

The projects include the captured game clients and local assets, including app manifests and thumbnails. The hosting portals, tracking scripts, account and leaderboard responses, hosted SDKs and service workers are outside this library. The original capture reports and response archives remain separate.

The three Ants of Empire checks require all three battlefield previews and the selected map's radar. League of Football checks the Kira, Nova and Zane models. Both ClaudeCraft arenas check their local map files. The Special Ops scenarios use practice with bots.

To repeat the checks, run `./Play.command --verify` and `./Play.command --test`. The local report records unique browser paths per scenario. A file can be present and verified on disk without being requested during a particular test.

These are gameplay samples. Later levels, every item combination, campaign completion and server-backed features are outside this test run.
