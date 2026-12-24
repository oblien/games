# Game logic experiments

The browser clients of 23 editions contain editable JavaScript game logic. Bicycle Kicks has a compiled Rive game with a separate JavaScript player. Editing its internal game logic would need the original authoring project. Some clients are production bundles. Search the code by a rule, string or state property before changing a short generated variable name.

## Reproduce the examples

From the repository root on an Apple silicon Mac, run the following commands. The first unpacks the offline runtime if necessary.

```sh
./Play.command --list
./runtime/bin/node experiments/logic.mjs
```

[logic.mjs](logic.mjs) serves temporary edits only inside its offline test browser. The files in `games/` remain unchanged. The experiments show three different things.

* **Dune Spice Run** changes `collectSpice` to double collection during a surge. With a fixed time step over one second the normal run still earns 72 and the surge earns 144 instead of 72.
* **Galop** modifies the Grahovo speed inside the production bundle. The real level constructor calculates a length of 11,880 instead of 9,900 when speed changes from 330 to 396.
* **Special Ops** runs the simulation with two player seats and checks the separate player views after 20 ticks. Both players share the same simulated second. This check runs within one browser.

## Where to change the rules

Paths are relative to the corresponding game inside [games](../games). For the PC and 3D editions, edit the intended edition separately.

| Game | File | Search for |
| --- | --- | --- |
| Ants of Empire | `assets/game-DLOMsln0.js` | `this.playTime` and `this.speed` for simulation speed |
| Archery | `src/sim.js` | `DRAW_SPEED` and `CFG` for movement and combat |
| ClaudeCraft Arena | `assets/abilities-BijQv1Pl.js` | `damage` on ability definitions |
| Crystal Garden | `game.js` | `care(i)` and `result(run)` for growth and mineral selection |
| Dragonsong Siege | `assets/sim-BNxAbF9r.js` | `waveSize` and `secondBoss` for wave scaling |
| Dune Spice Run | `rules.mjs`, `flight-rules.mjs` | `advance`, `collectSpice`, `flightTuning` |
| Formica | `game.js` | `resourcePositions`, `interact()` and `movement(dt,t)` |
| Galop | `game.js` | `Grahovo` and `t.speed * t.duration` |
| Katun PC and 3D | `game.js` | `stock.hay` and `families` for seasonal supply changes |
| League of Football | `src/teamAI.js` | `computeOutfieldDecisions` for CPU players |
| Nacre | `assets/jeu-ChYnO-Pn.js` | `perles: 8` for the pearl target. Check the corresponding instruction text too. |
| Odbrana PC and 3D | `game.js` | `this.wave++` and `this.cash` for waves and rewards |
| Posljednji Junak PC and 3D | `game.js` | `protect: 100` and `cooldown: 1.2` for mission setup |
| Rainbow Mower | `assets/index-DtPeltCS.js` | Search for `First Mow` to edit the yard size and reward. See `tryUnload` for selling grass. |
| Relic Runner | `game.js` | `speedAtDistance` for the difficulty curve |
| Special Ops | `src/sim/rules_entry.js`, `src/sim/match.js` | `step`, `mt_begin`, `mt_end` and `mt_view` |
| Store Clerk | `game.js`, `tune.json` | `shift_seconds` for day length and targets |
| Too Close | `simulation.js`, `game.js` | `tickRate` for the simulation clock and `room: false` for local play |
| Tramontane | `assets/jeu-B6rSYFbL.js` | `morzine:` for the first course and its lighting |
| Vojvoda | `game.js` | `supply: 7` and `morale: 20` for the campaign start |

For a persistent experiment, work on a branch. Change a single rule and compare the same input in both versions. Run `./Play.command --test GAME_ID` for the relevant game and check the diff. A successful launch alone does not prove that the rule you changed is active.

## Future network play

Special Ops already has shared match rules under `src/sim/` and a local room implementation in `src/net/localroom.js`. Archery defines a transport interface in `src/net/transport.js`. League of Football has a client adapter in `src/multiplayerClient.js`. The hosted multiplayer services are outside the captured clients. A future online build would need a server to own the match state, accept and validate player input, and send each player their view. Keep a separate launch mode for that work so the offline player continues blocking external connections.
