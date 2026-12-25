# Handoff: crystal-garden

Work was stopped on 25 Dec 2026 at 07:45 at the owner's request. This file records where the game stands and the plan the agents were following, so the work can be picked up again.

## State when work stopped

- Stage: Planning had only started: prototype and skeleton files, no documents yet.
- No build script yet. The folder holds a prototype of the core mechanic and the start of a skeleton.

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
The study of the original and the proposed online concept: `online/swarm/wave2/crystal-garden.md`. Next step: finish the plan with `online/swarm/scripts/plan2.js`.
