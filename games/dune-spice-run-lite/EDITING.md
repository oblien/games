# Dune Spice Run Lite

A light copy of `games/dune-spice-run`, made to run smoothly on a normal laptop. The rules are the same. The original folder is not changed.

## Play it

Double-click **`Play.cmd`** in this folder. The game opens in a window of its own. Keep the black window open while you play, and close it when you are done.

| | Worm | Aircraft |
| --- | --- | --- |
| Steer | `A` `D` or `←` `→` | `A` `D` or `←` `→` |
| Up and down | `W` `S` or `↑` `↓` | `W` `S` or `↑` `↓` |
| Surge / boost | hold `Space` or `Shift` | hold `Shift` |
| Slow down | hold `X` | hold `X` |
| Fire | | hold the left mouse button or `Space`, aim with the mouse |
| Camera, pause, sound | `C`, `P` or `Esc`, `M` | `C`, `P` or `Esc`, `M` |

If it is not smooth, close other heavy programs first (Blender, videos, many browser tabs). The online leaderboard does not work in a local copy. That is the same in the original folder.

## Edit it

1. Open a file from the tables below in any editor, for example Notepad or VS Code.
2. Change something small and save.
3. Press `F5` in the game window. There is no build step.

If the game stays on the loading screen after an edit, press `F12` and look at the red line in "Console". It names the file and the line.

### Easy changes

| I want to change… | Where |
| --- | --- |
| Worm speed, surge, steering, bomb size, spice, brightness | `tune.json`, only the numbers after `"value"` |
| Aircraft speed, boost, reload time, rockets, how high it can fly | `flightTuning` at the top of `flight-rules.mjs` |
| How often bombs fall | `nextBomb` in `game.js`. The first one comes after 12 seconds |
| How much a bomb hurts | `blastDamage` in `rules.mjs` |
| How much a rocket hurts a worm, and the points for it | `hitWorm` in `flight-rules.mjs` |
| How many aircraft hunt the worm | `for (let i = 0; i < 6; i++)` in `game.js` |
| Where rocks, cliffs and spice are | `desertCell` in `rules.mjs` |
| Texts of the menu | `index.html` |
| Messages during play | search for `announce(` in `game.js` and `flight.mjs` |
| Colours of the texts | the first line of `style.css` (`--cream`, `--amber`, …) |
| Colour of the sand | `sandColor` in `ground.mjs` |
| Colour and thickness of the haze | `FogExp2` in `game.js` |
| Sounds | the `.mp3` files in `assets/effects/`. Keep the names |

The shape of the dunes is written down three times and must be changed in all three places: `heightAt` in `rules.mjs` (the rules), `groundGLSL` in `world.mjs` (dust) and `dunes` in `ground.mjs` (the sand you see).

### Looks against speed

| Setting | Now | More beautiful | Faster |
| --- | --- | --- | --- |
| `sharpness` in `game.js` | 1 | up to 1.75 | 0.75 |
| `detail` in `models.mjs`: how close the fine worm models are used | 70 and 260 | higher | lower |
| `shadow.mapSize` in `game.js` | 2048 | | 1024 |
| `belts` in `ground.mjs`: `step` is the size of the squares of the ground, near to far | 4, 16, 64, 512 | smaller | larger |
| Most clouds and grains, in the line `const clouds = batch(` in `sand.mjs` | 320 and 3600 | | lower |

The game also helps itself: when it stays below about 30 pictures per second for 4 seconds, it lowers the sharpness by one step, and tries again later.

## The files

| File | What it does |
| --- | --- |
| `game.js` | Starts everything, worm mode, camera, bombs, keys and touch, texts on the screen |
| `flight.mjs` | Aircraft mode |
| `rules.mjs`, `flight-rules.mjs`, `collision.mjs` | **The rules.** Exactly the same files as in the original |
| `worm-navigation.mjs` | How the wild worms find their way. Same decisions as the original, worked out about 20 times faster |
| `world.mjs`, `ground.mjs` | Cliffs, rocks, spice fields / the sand, its waves and worm tracks |
| `aircraft.mjs` | The aircraft and its cockpit |
| `models.mjs`, `worm-body.mjs`, `worm-damage.mjs`, `worm-remains.mjs` | Loading the 3D models / bending the worm / its wounds / its skeleton |
| `sand.mjs`, `puffs.mjs`, `worm-effects.mjs` | Dust and grains / smoke and glow / fire and skin fragments |
| `sand-render.mjs` | Puts each picture together, and prepares everything behind the loading screen |
| `film.mjs` | Dark edges and film grain |
| `screen.mjs`, `style.css`, `index.html` | Numbers, bars and markers / their looks / their texts |
| `engine-tuning.mjs` | Small speed-ups inside the drawing engine |
| `sound.mjs`, `leaderboard.mjs`, `tune.json` | Exactly the same files as in the original |
| `vendor/`, `__mb/` | The drawing engine (Three.js) and the player of the original site. Leave them alone |
| `tools/` | The starter, a check and the model maker. Not part of the game |

## Check it after an edit

Run these in the main folder of the project (`games repo`).

Does the game start and can both modes be played?

```powershell
node tools/play.mjs --test dune-spice-run-lite
```

Do the aircraft rules still do the same as in the original? It plays random flights with both and compares every number. If you changed a rule on purpose, it will find differences, and that is fine.

```powershell
node games/dune-spice-run-lite/tools/check-rules.mjs
```

After changing the numbers in `plan` in `tools/make-light-models.mjs`, make the models again. It only reads the original ones:

```powershell
node games/dune-spice-run-lite/tools/make-light-models.mjs
```

## What is different from the original

The rules, the numbers of everything, the controls, the sounds and the texts are the same. These things are lighter:

- **3D models.** The worm has 44,000 triangles close to you, 15,000 further away and 5,000 in shadows, instead of 180,000 everywhere. The rider has 7,000 instead of 90,000.
- **Sand.** It has the same points as in the original, but cut into pieces. Only the pieces you see are drawn, and only pieces near a worm move.
- **Dust, smoke and fire** are painted at half size, because they are soft anyway. Where dust is already dense, nothing behind it is painted.
- **Sharpness** starts at 1. The original starts higher and drops when the computer is too slow.
- **Numbers on the screen** change 12 times a second and the radar 20 times a second, instead of with every picture.
- **Everything is prepared behind the loading screen**, so there are no stops during play when something appears for the first time.

Measured on 25 December 2026 on this laptop (Intel i5-4300M, Intel HD 4600, 1536 × 730 window, no other heavy program open):

| | Original | Light |
| --- | --- | --- |
| Loading | 9 seconds | 4 seconds |
| Worm mode | 10 to 14 pictures per second | 27 to 57 |
| Aircraft mode | 1 to 11 pictures per second | 32 to 57 |
| Size of the folder | 15.5 MB | 8 MB |

Both versions also played the same games with the same keys, among them hunts with caught aircraft and defeated worms. More than a million numbers of the game were compared (positions, health, spice, points, enemies, camera), and none was different.

One thing feels different, and it is not a change of the rules: on a slow computer the original plays in slow motion. This copy runs at its real speed, so it feels faster.
