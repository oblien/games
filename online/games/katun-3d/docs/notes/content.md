# content: modes, contests, cousins, awards, proof

## What screens and models can read (stable, written before the code)
`shared.contest = { id, phase: 'title'|'play'|'end', t0, data, rank, pay }`. t0: when the phase began. rank: houses, best first, and pay: stars by house, both only in phase `end`.
| id | data | what to draw |
| --- | --- | --- |
| ring | `{ r, target: body id or -1, out: [body ids, first one out first] }` | r: radius of the chalk line around `map.floor`, 6.5 and from the fourth second on 0.4 less every second. Bato is the normal animal (kind `bato`): `scrape` with the line towards his yaw, then `charge`. Whoever is out walks around in mode `serve` |
| stone | `{ round: 0 or 1, from, to, marks: { bodyId: [metres, ...] }, best: [metres by house] }` | Throwers stand in a row facing north in mode `swing` while their throw is open (`from` to `to`, host ms). A mark of 0 is a fall. `net.act('release', { power: 0..1 })` resolves to `{ metres, gold, fall }` |
| shear | `{ ewes: [{ h, a, wool }] }` | Animal `a` is the giant ewe of house h: draw it 2.4 times as big. wool 12 (all) to 0 (bare), one step per twelfth. Bodies work in mode `shear` |
| cheese | `{ item, by, held: [seconds by house] }` | Giant wheel: item id while it lies or rolls (-1 while carried), `by`: body that carries it (-1) |

Event `contest`: `{what:'title', id}`, `{what:'go', id}`, `{what:'out', b, h}` (ring), `{what:'throw', b, power, metres, gold, fall}` (stone), `{what:'bolt', h, a}` and `{what:'bare', h}` (shear), `{what:'take', b, h}` (cheese), `{what:'end', id, rank, pay}`.
`shared.vote = { until, cards, votes: {bodyId: card}, done: {house: card} }`: `done` is filled 0.7 s before the segment ends, or as soon as a whole house has voted.
`shared.demand = { id, need, have, hearths: [true, true, true], gen, best, past: ['kept'|'missed', ...], name, unit? }` (One Village; name: title of the generation, need of `alive` is already a number of animals).
The golden lamb of a tie is animal id 30, kind `lamb`, name `Zlatka`, while `match.kind` is `golden`.
Results: `{ winner, order: [{house, stars, sheep}], rows: [{id, name, house, stars, v, cousin?}], awards: [{player, icon, title, text}], gen?, reached?, kept?, demandMissed? }`. One Village has winner -1, `reached` is the generation just played, `gen` the one that starts next.

## Wishes
For core:
1. `net/rules.js`: after a One Village match `if (results.gen) s.gen = results.gen` (results.gen is the next generation, 1 after a lost run). When the mode option changes to something else keep it.
2. `net/rules.js` action `say` with id 0 ("Help!"): also `b.cryAt = ctx.time`. Cousins of the same house then come running (jobs.js `home`).
3. `sim.js bind()`: when `m.kind === 'season'` fill `g.cues` with the rest of the timetable (`at > time - m.t0`), otherwise a new host gets no flood, bear, wolves or gusts.
4. `state.js hidden()`: also `level` and `temp` of bodies, otherwise Moba cousins stay for ever after a host change.
5. `sim.js`: MODE_HOOKS.count may change `m.last`, `m.plan` and `m.t1` (tie, end of a run, 50 stars). It is called after the bell was paid.
For ui: call ids `kept` ("The village keeps its word"), `missed` ("A hearth goes out") and event `card {id}` (names in THIEVES.cards), `golden` ("Bring the golden lamb home!").
