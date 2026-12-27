# Editing Kaddab

A bluffing card game for two to four players in a Cairo street café. Play cards face down, say a number, and lie when you must. Friends play together online. Whoever plays alone gets bots.

## Run it

```powershell
node tools/play.mjs kaddab
```

Edit a file, then reload the page. There is no build step.

## Test it

The rules and playing with friends, no browser needed:

```powershell
node --test games/kaddab/tests/rules.test.mjs games/kaddab/tests/net.test.mjs
```

The project's own check starts a game in Chrome:

```powershell
node tools/play.mjs --test kaddab
```

## The files

| File | What it holds |
| --- | --- |
| `assets/words.js` | **All texts**, English and Egyptian Arabic, and the names of the people |
| `assets/rules.js` | **The rules**: dealing, playing, passing, checking, winning |
| `assets/bots.js` | **How often the bots lie and check** |
| `assets/timing.js` | **How long everything takes**: the jokes, turning the cards, and the time to call somebody a liar |
| `assets/acts.js` | **The twelve jokes** when somebody is caught |
| `assets/people.js`, `figures.js`, `flesh.js` | The eight people: looks, clothes, movement, skin |
| `assets/people.bin` | Their shapes. Made in Blender, so it cannot be edited by hand |
| `assets/cafe.js`, `crowd.js` | The street, the table, the people walking by, the cat |
| `assets/cards.js`, `courts.webp` | The 52 cards |
| `assets/stage.js`, `effects.js` | Camera, light, photos, confetti, and the graphics level for slow devices |
| `assets/hud.js`, `style.css` | Buttons, name plates, my cards, all pages |
| `assets/sound.js` | All sounds and the music. They are made by code, there are no sound files |
| `assets/table.js`, `net.js`, `watch.js` | The referee, the messages between devices, and what each device has shown so far |
| `onvo/pretend.mjs` | A pretend ONVO, to try rooms on one computer |
| `onvo/build.mjs`, `onvo.json` | The version for ONVO, online only and without bots, and its texts for the Store |

## On ONVO

The version for ONVO is only for real people: no playing alone and no bots. `onvo/build.mjs` makes it from this folder.

```powershell
npm ci --prefix games/kaddab/onvo
node games/kaddab/onvo/build.mjs
```

The files to upload are then in `onvo/upload/`, with `index.html` at the top. The texts and settings of the listing are in `onvo/onvo.json`. Pushing this repository uploads nothing.

| What happens in a room | What the game does |
| --- | --- |
| Somebody leaves | The others play on. The chair stays free and is passed over |
| The same person comes back | They get their chair and their cards back |
| Somebody new comes | They take the free chair with its cards |
| Everybody else has left | The last person waits 40 seconds and is then back at the table |
| Somebody does nothing on their turn | After 20 seconds the referee moves for them |

## Good to know

- The game never waits for a joke. A scene in `acts.js` holds the game only for a moment, and the fun goes on behind the next turn (`#after`). The next scene cuts it off. After "Liar!" the next move is possible in about a second and a half, and a test watches over that.
- The cards of a check turn over in the page itself (`hud.js`, `verdict`), so everybody can read them.
- One device is the referee and knows all hands. The others get only their own cards.
- Bots play only when somebody plays alone. In a room there are only people: a chair that somebody leaves stays free until they come back or somebody new sits down.
- `ONLY_ROOMS` (set before `main.js` runs) takes away playing alone, for a copy that is only online.
- The first second of the first game can stop for a moment on a slow laptop.
- `CREDITS.md` and the names under How to play have to stay.
