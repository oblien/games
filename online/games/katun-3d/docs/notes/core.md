# core: rules, seasons, network

## What others can rely on (written before the code, stable)
**Aim** (`aimUse`, also `view.aim`): `{ what, icon, x, z, ms, a?, p?, id?, k?, save?, over? }`. ms 0 acts at once, otherwise hold (a tap does one unit).
`what`: grab (save: out of water or from a wolf, over: across a rival's fence, 0.8 s) · put (sheep down) · milk · gate · rack (own wheel) · take (own log or hay, k) · steal (hay, k) · stealWheel · stealPart (k) · hammer ·
chop · mine · mow · fire (torch) · snow · salt · pet · tug (tap!) · free (tap three times, you are being carried). `icon`: hand put milk gate cheese log hay hammer axe pick scythe fire snow salt paw tug free.
**Pays** (`paysAt`, `view.pays`): `{ p, spot, x, z }`, spot: fold stack pile fire site vat larder caravan (p -1 at the caravan).
**Light of a fire**: `lightOf(home)` in `src/sim/state.js` gives the radius in metres (0 = out), centre `map.homes[p].fire`. World and actors draw exactly this circle.
**call ids** (event `call`): spring summer autumn winter · lambs brown flood · clover caravan bear dusk · thunder gust rain · wolves grey hungry · horn · moba duo lead (these three with `h`).
**hit why**: shove ram wheel bear slipper dash thrown snowball bounce tree. `golden`, `card`, `contest` belong to content.
**For content**: `acts.js` bank knock stumble mode free spill putDown lift release spawnItem removeItem throwLoad panic collar count talentOf · `build.js` openSite(g, house, id) puts the picked blueprint on the right plot ·
`beasts.js` spawnWolves(g, n, { grey, home }) dismissWolves(g) · `bato.js` anger(g, a, body) · `flock.js` toFold(g, a, p) toCommons(g, a) · `score.js` payOf worth foldWorth flockIn(g, p) leader(g) last(g) · `sim.js` doorsteps advance.
Cousins press like people: `g.press(b, 'use')` starts one unit, `b.input.hold = 1` repeats it. In a tug and while carried by Petar core taps for them. `b.pace` slows a cousin (default 1).
`m.kind === 'intro'`: nobody can walk yet (host and prediction agree).

## Wishes

## State
