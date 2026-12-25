# Odbrana rules: what is new in the state (additive, all old names stay). From package "rules", 07:32

Status line at the bottom says what is already in the shared folder. Everything here is optional for you: nothing breaks if you ignore it.

## New or extended state (view, HUD, bots may read)
| Where | Field | Meaning |
|---|---|---|
| any friend (hero, fighter, recruit) | `air`, `dazed`, `big` | Fighters now fly (Hay Cart) and grow (Stana's pot) too, not only heroes. `big` > 0: draw 1.5 times bigger |
| hero | `air` while `hp <= 0` | he was knocked out abroad and the crowd throws him home in a high arc (screaming). `away`: 0 sleeps at home, 1 lies abroad, 2 thrown or lying in the hay at his gate |
| hero | `swim` > 0 | floats in the river, drifts to the bank by himself |
| hero | `slow` > 0 | a Belfry slows this raider. `dance` > 0: dances along with a wedding (0..2 s) |
| `purses[]` | `gold` | 25 from straw, 40 from the peddler, up to 75 from the Tax Collector's bag |
| `actors[]` | kind `'peddler'` | wave 7: walks over the stepping stones and drops three purses |
| actor `'tax'` | `gold` bag, `d` 0 comes, 1 collects, 2 goes home | the thief gets the bag only if the collector reaches the bridge. Knocked out: the bag becomes a purse |
| straw | `thief` | Campaign flock: 15 = a Rider who comes for a sheep, 1..9 = he gallops back with this sheep (`sheep.state 'carried'`, `by -1`) |
| `sheep[]` | `from` | side it was stolen from, -1 = Commons |
| `result` | `flock`, `wave` | Campaign: no sheep lost (medal). Night Watch: wave reached. New reason `'dawn'` |
| `sides[i]` | `mends` | how often Jela mended the gate (at most 5 in a Feud) |

## New questions
`battle.wavePay(slot, wave = next)` gold this player gets when the next wave starts (use it for "next pay"). `barnUnits(b, side)` straw waiting for a side including the yard (barn.js).
`wet(field, p)`, `route(field, from, to)` (maps.js): river checks, way points over bridges and stones.

## New events, please add to EVENTS (package online)
`thrown: 'the crowd throws a raider home. slot'`, `peddler: 'wave 7, purses in the Commons'`, `gone: 'Campaign: a rider left the valley with a sheep. sheep, side'`, `goldback: 'the Tax Collector lost his bag'`.
In the Campaign `stolen` and `drop` can have `slot: -1` (a straw rider, not a player): use a text without a name.

## Rules that changed
- Bonds need two different owners when the side has two or more players (alone: any two different buildings). `bondBlocked` says so.
- Every person's first card is an easy one, the first person of a side gets Goats. A side never holds or gets hit by the same card twice within 20 s.
- Heroes pick fights with rival heroes within 96 u anywhere, not only at home.
- A sheep thrown into your own pen counts as brought home. Any hero, also a rival, can catch a flying sheep within 60 u.

Status: in work, nothing pushed yet.
