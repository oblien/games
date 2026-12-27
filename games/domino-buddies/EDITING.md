# Editing Domino Buddies

Dominoes for two to four people, or two against two. English and Egyptian Arabic, for phones and laptops.

**It is played online only, with real people, in rooms on [ONVO](https://onvo.me).** There are no computer players and there is no game alone. Opened from this folder it shows the first screen, the styles and the rules. A match needs an ONVO room. That is why the catalog does not list it as ready offline.

## Run it

```sh
node tools/play.mjs domino-buddies
```

`index.html` is the whole game in one file and it is built. Do not edit it by hand. Change the files in `src/`, then build it again from the root of the repository:

```sh
npm install --no-save esbuild@0.28.2
node games/domino-buddies/tools/build.mjs
```

## Test it

The rules and the way the line of pieces is laid, no browser needed:

```sh
node games/domino-buddies/tests/rules.mjs
node games/domino-buddies/tests/layout.mjs
```

The project's own check opens the first screen in Chrome:

```sh
node tools/play.mjs --test domino-buddies
```

## The files

| File | What it holds |
| --- | --- |
| `src/text.js` | **All texts**, English and Egyptian Arabic |
| `src/rules.js` | **The rules**: dealing, playing, taking from the pile, passing, points |
| `src/referee.js` | Runs a match: the clock, empty chairs, the next round |
| `src/room.js` | The table with friends: who sits where, teams, what each player may see |
| `src/app.js` | The screens: start, lobby, seats, results |
| `src/style.css` | Colours and sizes. In the lobby every size hangs on `--k` |
| `src/layout.js` | Where each piece of the line goes, so that nothing overlaps |
| `src/scene.js` | Draws and moves the pieces |
| `src/bake.js`, `skins.js` | Paints the pieces and tables once: 10 sets, 6 tables |
| `src/chars.js` | The eight characters |
| `src/sound.js`, `store.js` | Sounds, and what is remembered between visits |
| `onvo.json` | The page in the ONVO Store and the room settings |

## Rules worth knowing before a change

- 28 pieces, up to the double six. Two players get seven each, three or four get five. When nobody takes from the pile everybody gets seven.
- The device of the player who opened the room shuffles and checks every move. Everybody else gets only their own pieces, as private messages. The public record of the room never holds a hidden piece and stays under 8 KiB.
- Whoever leaves keeps an empty chair with their pieces. Their turn is skipped, and they find both again when they come back.
- Teams are the chairs 0 and 2 against 1 and 3.
- The words are simple on purpose, for people who have never played: "piece", "pile", "points".

## ONVO

The game ID is `domino-buddies`. Pushing to this repository does not change the game on ONVO: a new version has to be uploaded and reviewed there.

The font is Baloo Bhaijaan 2, see [its license](licenses/baloo-bhaijaan-2.txt).
