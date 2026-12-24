# Offline validation

Verified on 24 December 2026 on an Apple silicon Mac using the portable runtime. All 26 scenarios passed across 18 editions of 15 games. The player served all 1,455 web files from disk with matching bytes. The 18 per-edition launchers also passed their file and permission checks. Chromium decoded 610 local images and fonts, including those outside the tested gameplay paths.

Each scenario used a new browser context with offline mode enabled, no saved browser data and no service workers. The tests checked for failed local responses, external requests, content policy violations, uncaught page errors and broken visible images. They used controls and checked the resulting game UI or rendered canvas. The Bicycle Kicks check covers the Rive file, its local WebAssembly runtime, input and a rendered screen.

| Game | Web files checked | Offline scenarios passed |
| --- | ---: | --- |
| [Ants of Empire](games/ants-of-empire) | 67 | Sunfall Glade skirmish, Moonveil Grove skirmish, Emberwood skirmish |
| [Archery](games/archery) | 206 | First battle |
| [Bicycle Kicks](games/bicycle-kicks) | 6 | First touch |
| [ClaudeCraft Arena](games/claudecraft-arena) | 449 | Tusk Ring training, Lion Court bot match |
| [Dune Spice Run](games/dune-spice-run) | 32 | Worm, Flight |
| [Galop](games/galop) | 25 | Grahovo race |
| [Katun 3D](games/katun/3d) | 29 | Start farm |
| [Katun PC](games/katun/pc) | 25 | Start farm |
| [League of Football](games/league-of-football) | 63 | Local 3v3 |
| [Odbrana 3D](games/odbrana/3d) | 23 | First campaign wave |
| [Odbrana PC](games/odbrana/pc) | 23 | First campaign wave |
| [Posljednji Junak 3D](games/posljednji-junak/3d) | 29 | First campaign mission |
| [Posljednji Junak PC](games/posljednji-junak/pc) | 29 | First campaign mission |
| [Relic Runner](games/relic-runner) | 14 | Start run and jump |
| [Special Ops](games/special-ops) | 210 | Qanat, Night Terminal, Container Yard, Duel Yard, Cold Store |
| [Store Clerk](games/store-clerk) | 29 | Day 1 training |
| [Too Close](games/too-close) | 171 | Solo round with computer drivers |
| [Vojvoda](games/vojvoda) | 25 | Grahovo campaign |

Each playable folder contains the local client, its assets, supplied notices and one Mac shortcut. The capture reports and original response archives remain separate. ClaudeCraft Arena opens directly at the game menu. The Too Close test starts a solo round and checks the driving HUD, a wheel model and the terrain texture.

The three Ants of Empire checks require all three battlefield previews and the selected map's radar. League of Football checks the Kira, Nova and Zane models. Both ClaudeCraft arenas check their local map files. Special Ops starts directly at its menu after the title screen. All five scenarios use practice with bots. The catalog check rejects video files in the game folders.

To repeat the checks, run `./Play.command --verify` and `./Play.command --test`. The local report records unique browser paths per scenario. A file can be present and verified on disk without being requested during a particular test.

These are gameplay samples. Later levels, every item combination, campaign completion and server-backed features are outside this test run.
