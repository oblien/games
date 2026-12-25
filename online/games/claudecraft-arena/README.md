# ClaudeCraft Arena

Fantasy brawls for one to eight people. Mark an enemy, let a friend smash the mark, hush the big spells. Whoever falls comes back as a chicken and keeps pecking.

- `node build.mjs` builds `dist/site`. `npm test` runs the rules, `npm run test:online` plays in the real ONVO player.
- `docs/PLAN.md` explains the architecture and who owns which file, `docs/DESIGN.md` the game, `docs/CODEMAP.md` the original it comes from.
- `src/data` has all numbers and texts, `src/sim` the rules without any browser code, `src/net` the online session, `src/{world,fighters,fx,ui,sound}` everything you see and hear.
- `art/tools` converts the original art from the library into `art/export`. The results are kept, so a normal build does not need the library.
- `node tools/preview.mjs game --view wide,phone` photographs the game with a scripted demo fight.

Credits: `art/CREDITS.md`.
