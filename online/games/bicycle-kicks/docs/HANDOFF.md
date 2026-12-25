# Handoff: bicycle-kicks

Work was stopped on 25 Dec 2026 at 07:45 at the owner's request. This file records where the game stands and the plan the agents were following, so the work can be picked up again.

## State when work stopped

- Stage: Planning: DESIGN and CODEMAP written, PLAN not finished.
- `node build.mjs`: passes.
- Unit tests (`node --test`): 20 pass, 0 fail.
- Start in the real ONVO player with two players (`node ../../testkit/smoke.mjs bicycle-kicks`): inconclusive (the quick check timed out on the busy server, run it again).

Nobody has played this version from start to finish. The playtest, fix, polish and verification steps have not run.

## The workflow

Script: `online/swarm/scripts/build.js` (one run per game, made by `make-build.mjs <id> <deadline> <rounds>`). Binding rules for every agent: `online/swarm/BRIEF.md`.

1. Build: one agent per work package below, in parallel, each only in its own files.
2. Integrate: one agent wires the packages in `src/main.js`, writes the full-round test and `test/online.mjs`.
3. Playtest: three independent testers (fun, network, look and feel).
4. Fix: findings fixed by area (sim, view). Steps 3 and 4 repeat.
5. Polish: world director and presentation director (cover, README, onvo.json).
6. Verify: a fresh agent runs the acceptance list. Only then is the game ready.

## The plan

No finished build plan exists for this game.
`docs/DESIGN.md` and `docs/CODEMAP.md` are written. Next step: the plan stage of `online/swarm/scripts/design.js` (writes `docs/PLAN.md` and the package list).
