# Katun

A loud year in a mountain valley for one to six people. Rival households herd, steal, roll cheese, race the storm and guard their sheep from wolves. Or everybody together, generation after generation.

```
node build.mjs            dist/site, ready to upload
npm test                  rules, budgets and simulated rooms, no browser
node test/online.mjs      two real browsers in a real room
node dev/look.mjs spring winter:shot=title --phone      photographs staged scenes
npm run balance           bots play many years
```

| Read | For |
| --- | --- |
| `docs/PLAN.md` | rules, architecture, budgets, who owns what |
| `docs/DESIGN.md` | the idea and the mood |
| `docs/CODEMAP.md` | the original game this one grew out of |
| `src/protocol.js`, `src/data/` | contracts and numbers |

The host's browser simulates (`src/sim/`), everybody sends stick and buttons and predicts the own villager (`src/net/client.js`), and draws one `View` per frame (`src/world/`, `src/actors/`, `src/fx/`, `src/ui/`).
Credits and licences: `art/CREDITS.md`.
