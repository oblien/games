# Offline validation

Verified on 24 December 2026 on an Apple silicon Mac using the portable runtime. 45 scenarios passed across 26 editions of 23 games, including one on retry. The two Rim Rush checks ran separately from the earlier 43. The player served all 1,841 web files from disk with matching bytes. The 26 per-edition launchers also passed their file and permission checks. Chromium decoded 792 local images and fonts, including those outside the tested gameplay paths.

Each scenario used a new browser context with offline mode enabled, no saved browser data and no service workers. The tests checked for failed local responses, external requests, content policy violations, uncaught page errors and broken visible images. They used controls and checked the resulting game UI or rendered canvas. The Bicycle Kicks check covers the Rive file, its local WebAssembly runtime, input and a rendered screen.

| Game | Web files checked | Offline scenarios passed |
| --- | ---: | --- |
| [Ants of Empire](games/ants-of-empire) | 109 | Sunfall Glade skirmish, Moonveil Grove skirmish, Emberwood skirmish |
| [Archery](games/archery) | 206 | First battle |
| [Bicycle Kicks](games/bicycle-kicks) | 6 | First touch |
| [ClaudeCraft Arena](games/claudecraft-arena) | 449 | Tusk Ring training, Lion Court bot match |
| [Crystal Garden](games/crystal-garden) | 2 | Plant a seed, finish all seven days and verify the mineral collection and growth record |
| [Dragonsong Siege](games/dragonsong-siege) | 210 | Solo defense at Mount Changbai, Great Desert, Linyu Pass, Clockwork Hall and Peach Blossom Maze |
| [Dune Spice Run](games/dune-spice-run) | 32 | Worm, Flight |
| [Dune Spice Run Lite](games/dune-spice-run-lite) | 42 | Worm, Flight |
| [Formica](games/formica) | 74 | Walk to a seed, pick it up and check the carried item |
| [Galop](games/galop) | 25 | Grahovo race |
| [Katun 3D](games/katun/3d) | 29 | Start farm |
| [Katun PC](games/katun/pc) | 25 | Start farm |
| [League of Football](games/league-of-football) | 63 | Local 3v3 |
| [−34° Endless Rally](games/minus-34) | 1 | Start Rally and Sprint as a guest, accelerate and drive at least 20 metres in each mode |
| [Nacre](games/nacre) | 5 | Start solo, swim and activate the bubble guide |
| [Odbrana 3D](games/odbrana/3d) | 23 | First campaign wave |
| [Odbrana PC](games/odbrana/pc) | 23 | First campaign wave |
| [Posljednji Junak 3D](games/posljednji-junak/3d) | 29 | First campaign mission |
| [Posljednji Junak PC](games/posljednji-junak/pc) | 29 | First campaign mission |
| [Rainbow Mower](games/rainbow-mower) | 6 | Move through First Mow and check for both cut grass and clippings in the pack |
| [Relic Runner](games/relic-runner) | 14 | Start run and jump |
| [Rim Rush · Quick Play](games/rim-rush) | 49 | Oklahoma City vs San Antonio and Boston vs San Antonio. Tip off, move, verify a score and pause and resume. |
| [Special Ops](games/special-ops) | 210 | Qanat, Night Terminal, Container Yard, Duel Yard, Cold Store |
| [Store Clerk](games/store-clerk) | 29 | Day 1 training |
| [Too Close](games/too-close) | 171 | Solo round with computer drivers |
| [Tramontane](games/tramontane) | 39 | Descend Morzine, Whistler, Fort William, Andorre, Val di Sole and Moab |
| [Vojvoda](games/vojvoda) | 25 | Grahovo campaign |

The current Ants of Empire and Dune Spice Run Lite ran on 25 December 2026 on a Windows laptop. All five scenarios passed there. They haven’t been run on a Mac yet.

Rim Rush covers two Quick Play matchups with six players. Both directions of the pause-menu team switch also reached tip-off offline. The ready status applies only to those matchups.

Formica loaded all 74 paths in the full run, but the seed pickup check timed out. The same interaction passed in three separate reruns with the original game files. To repeat it, run `./Play.command --test formica`.

The [LotrProject maps](maps/lotrproject/) are checked separately. The offline test opened all three 3D maps, exercised search, labels and zoom, and decoded 469 Middle-earth tiles and 152 Beleriand tiles. The −34° and map exports also passed after extraction into separate folders with a fresh copy of the offline runtime.

Each playable folder contains the local client, its assets, supplied notices and one Mac shortcut. The capture reports and original response archives remain separate. ClaudeCraft Arena opens directly at the game menu. The Too Close test starts a solo round and checks the driving HUD, a wheel model and the terrain texture.

The three Ants of Empire checks require all three battlefield previews and the selected map's radar. League of Football checks the Kira, Nova and Zane models. Both ClaudeCraft arenas check their local map files. Special Ops starts directly at its menu after the title screen. All five scenarios use practice with bots. The catalog check rejects video files in the game folders.

The Dragonsong Siege scenarios check the battlefield name, the first wave and the terrain layer when a full map is available. Tramontane checks motion on every course with the compact local texture set. See the [player guide](PLAYING.md) for local visual differences and solo settings.

To repeat the checks, run `./Play.command --verify` and `./Play.command --test`. The local report records unique browser paths per scenario. A file can be present and verified on disk without being requested during a particular test.

These are gameplay samples. Later levels, every item combination, campaign completion and server-backed features are outside this test run.
