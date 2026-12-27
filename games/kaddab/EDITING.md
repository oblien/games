# Editing Kaddab

A bluffing card game for two to four players in a Cairo street café. Play cards face down, say a number, and lie when you must. Bots fill the empty chairs.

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
| `assets/timing.js` | How long everything takes |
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

## Good to know

- One device is the referee and knows all hands. The others get only their own cards.
- Playing with friends has only been tried with the pretend ONVO. It has not run on ONVO itself yet.
- The first second of the first game can stop for a moment on a slow laptop.
- `CREDITS.md` and the names under How to play have to stay.
