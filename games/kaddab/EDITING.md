# Editing Kaddab

A bluffing card game for two to four players, seen from your own chair in a bar or an Egyptian coffee house. Everybody has five cards and a revolver. Put cards face down and lie when you must. Anybody can shout "Liar!", also when it is not their turn, but only at whoever played last: those cards are turned over, and the first shout counts. When the next one plays, the older cards are safe. Whoever is caught, or calls somebody a liar who is not, pulls the trigger. The last one sitting wins. The shot is loud, red and over the top: heads burst. The menu turns the blood off, then whoever is out sees stars. Friends play together online. Whoever plays alone gets bots.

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
| `assets/words.js` | **All texts**, English and Egyptian Arabic, the names of the people and what they shout |
| `assets/rules.js` | **The rules**: 20 cards, dealing, playing, calling, the revolver, winning |
| `assets/bots.js` | **How often the bots lie and call** |
| `assets/timing.js` | **How long everything takes** |
| `assets/crowd.js` | Who can sit at the table, and who sits down first in which place |
| `assets/acts.js` | **The scenes**: what everybody sees when cards are dealt or played, at "Liar!", and with the gun |
| `assets/actor.js` | One person: moods, hands, cards in the hand, the gun at the head |
| `assets/folk.js`, `human.js` | Skin, fur, cloth, eyes and bones, and how people breathe and laugh |
| `assets/stage.js` | My chair, the camera, the cards on the table, sharpness for slow devices |
| `assets/place.js` | The bar, the coffee house and the majlis: light, smoke, table, chairs, glasses |
| `assets/cards.js`, `gun.js`, `fx.js` | The cards (a real deck in `places/cards.webp`; the suit is only for the eyes), the revolver, the flash with smoke, and stars when the blood is off |
| `assets/gore.js` | The blood: heads that burst into pieces or keep a hole (`bursts` decides, the same on every device), drops, pools, all made by the page. *Menu → Blood* turns it off |
| `assets/hud.js`, `style.css` | Buttons, names over the heads, what people say, all pages |
| `assets/sound.js` | All sounds and the music, made by code. Only the voices are recordings |
| `voices/`, `assets/voices.js` | One file per person with all their noises, and where in the file each one is: `laugh`, `liar`, `scared`, `say` |
| `assets/table.js`, `net.js`, `watch.js` | The referee, the messages between devices, and what each device has shown so far |
| `folk/`, `places/` | The people, the three rooms, the cards and the revolver. Made with Blender and tools of our own, so they cannot be edited by hand |
| `onvo/pretend.mjs` | A pretend ONVO, to try rooms on one computer |
| `onvo/build.mjs`, `onvo.json` | The version for ONVO, online only and without bots, and its texts for the Store |

## Keys

| Key | What it does |
| --- | --- |
| 1 to 5, or a click on a card | Picks a card |
| Enter | Plays the cards |
| Space or L | Liar! With the gun in the hand: pulls the trigger |
| Mouse | Only chooses cards. It never moves the view |
| Pull at an empty place, with the mouse or a finger | Turns the head for a moment. Friends see where you look |

## On ONVO

The version for ONVO is only for real people: no playing alone and no bots. `onvo/build.mjs` makes it from this folder.

```powershell
npm ci --prefix games/kaddab/onvo
node games/kaddab/onvo/build.mjs
```

The files to upload are then in `onvo/upload/`, with `index.html` at the top. The texts and settings of the listing are in `onvo/onvo.json`. Pushing this repository uploads nothing.

| What happens in a room | What the game does |
| --- | --- |
| Somebody leaves | Their cards are gone for this round, and the others play on |
| They come back within 40 seconds | They keep their chair and their revolver |
| They stay away longer | They are out |
| Somebody new comes in the middle | They watch, and play in the next game |
| Everybody else has left | The last person wins after 40 seconds |
| Somebody does nothing on their turn | After 25 seconds the referee plays for them |
| Somebody does not pull the trigger | After 6 seconds it goes off by itself |

## Good to know

- One device is the referee and knows all hands and where the bullets are. The others get only their own cards. The state that everybody can read never holds a hand or a bullet, and a test watches over that.
- A place is one picture all round, painted from exactly the point of my eyes. So the camera may turn, but not move.
- What people shout and what the music plays depends on the place: `LOCAL` in `assets/words.js`, `SONGS` in `assets/sound.js`.
- The revolver is never spun again: after three empty pulls the bullet is one of three.
- `ONLY_ROOMS` (set before `main.js` runs) takes away playing alone, for a copy that is only online.
- `CREDITS.md` and the names in the menu have to stay.

## Files that load fast

People and the gun are pressed together; `assets/unpack.js` opens them again. The first page only waits for the code, the letters and a small picture of the place (`places/*_s.webp`). Everybody else arrives while you look at it (`bring()` in `assets/main.js`).

How big the table is: `WIDE` in `assets/place.js`. The chairs, the glasses and your own eyes move with it. How high your eyes are: `EYE` in the same file.

The view turns by itself to whoever plays, shouts or holds the gun. `gaze()` in `assets/stage.js` says at whom and how close, `#goal` how far it turns, and `assets/acts.js` and `mood()` in `assets/main.js` say when. Where the cards lie on the table (one pile, the newest cards fanned on top): `PILE` in `assets/stage.js`. In the first round of a game the card of the round stands behind the pile: `ASKED` and `ASKED_SIZE`. In later rounds it is shown for a moment while the cards are dealt, and then a small text stays there: `asked()` in `assets/hud.js`. A card bends a little, so it has to lie some millimetres above the wood or its middle disappears.
