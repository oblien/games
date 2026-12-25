# Overnight swarm: state and how to resume

Stopped 25 Dec 2026, 07:45, at the owner's request. No game is finished. Each game folder has `docs/HANDOFF.md` with its state and plan.

| Game | Stage | Builds | Unit tests passing | Starts in ONVO player |
|---|---|---|---|---|
| ants-of-empire | Planning had only started | no | - | not run |
| archery | Build step 1 of 6 (work packages) | yes | 97/104 | inconclusive |
| bicycle-kicks | Planning | yes | 20/20 | inconclusive |
| claudecraft-arena | Build step 1 of 6 (work packages) | yes | 124/128 | inconclusive |
| crystal-garden | Planning had only started | no | - | not run |
| dune-spice-run | Planning had only started | no | - | not run |
| formica | Planning had only started | no | - | not run |
| galop | Planning had only started | no | - | not run |
| katun-3d | Build step 1 of 6 (work packages) | yes | 97/100 | FAILED with page errors |
| league-of-football | Build step 1 of 6 (work packages) | yes | 54/54 | inconclusive |
| mosslight | Build step 1 of 6 (work packages) | yes | 88/90 | FAILED with page errors |
| nacre | Planning had only started | no | - | not run |
| nightfall | Build step 1 of 6 (work packages) | yes | 35/35 | passed |
| odbrana-3d | Build step 1 of 6 (work packages) | yes | 8/8 | FAILED with page errors |
| posljednji-junak-3d | Build step 1 of 6 (work packages) | yes | 13/14 | inconclusive |
| rainbow-mower | Build step 1 of 6 (work packages) | yes | 109/110 | inconclusive |
| relic-runner | Planning had only started | no | - | not run |
| rim-rush | Planning had only started | no | - | not run |
| rooftails | Build step 1 of 6 (work packages) | yes | 132/134 | inconclusive |
| store-clerk | Build step 1 of 6 (work packages) | yes | 61/61 | inconclusive |
| too-close | Planning had only started | no | - | not run |
| tramontane | Planning had only started | no | - | not run |

## Contents

- `BRIEF.md`: binding rules every agent read first.
- `plans/<id>.json`: finished build plans (11 games).
- `wave2/<id>.md`: studies of the 14 offline games.
- `issues/`: shared-code problems reported by agents, all handled.
- `scripts/`: the workflow scripts (`design.js` and `plan2.js` plan, `build.js` builds, `make-build.mjs` embeds a plan into a build script, `peek.py` and `progress.py` show agent activity).

## Resuming

The scripts contain absolute paths to a session scratch folder (`/tmp/claude-0/s/473610495019/scratchpad`) that held the pinned ONVO copy, the offline game library and Blender. That folder may be gone: adjust the `S` constant in each script and `online/testkit/local.json` first.

Shared modules `stage.js`, `audio.js` and `gfx.js` were still being polished when work stopped. Their tests pass (116 of 116 at 07:13).

Open for the shared code: `stage.flow` does not tell the game when it changes screens itself; `online/README.md`, `ONLINE.md` and `catalog.json` are not updated.

## Extra material for continuing

- `shots/`: screenshots the agents took of their work, per game.
- `work/<game>/`: the agents' helper scripts, demo pages and notes (small text files only).
- `journals/`: the structured results every finished agent returned (designs, studies, plans), one file per workflow run.
- `STATUS-last.md`: the manager's last status note.

Not in the repo because of size (about 740 MB): baked models, rendered audio, decoded originals and the pinned ONVO copy the test kit runs against. A copy is kept on the build server in `/home/games-swarm-scratch/` (`work/`, `onvo-pin/`, `onvo-skill/`, `backup/`). Blender and the full clone of the game library were not copied: download and clone them again.
