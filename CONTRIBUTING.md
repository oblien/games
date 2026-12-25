# Maintain the game library

[Catalog](README.md) · [Local player](PLAYING.md) · [Online setup](ONLINE.md)

[Catalog data](catalog.json) drives the launcher and the README gallery. Use one permanent ID per game or edition. Use the ID for screenshots and future online services. A single game uses its ID as its folder name. The launcher keeps catalog order. The gallery sorts titles alphabetically.

The commands below run from the repository root. Run `./Play.command --list` once to unpack the bundled runtime on an Apple silicon Mac. For catalog commands alone, an installed Node.js 22+ also works.

## Keep game folders self-contained

Keep the game entry point, editable client code, required libraries, gameplay assets and supplied notices together. Preserve authorship, license text and credits, including notices embedded in HTML or bundled scripts. Keep the source URL in the catalog. Offline readiness records a test result and grants no publication rights.

Leave capture archives, hosting pages, trailers, social previews, analytics and unused install icons outside the game folder. Check late-loading assets and menus before dropping files. Keep elements that game code updates, such as the localized description in Ants of Empire. Keep video files and promotional screens out of the offline client. The catalog check rejects videos and flags social tags and the hosting platform’s `__mb/app` directory for review. It never deletes files.

## Add a game

1. Put the local client in `games/forest-run/` with `index.html` at its root. Replace `forest-run` with your ID. Use lowercase letters, numbers and single hyphens. Include local assets and license notices. Keep credentials, browser profiles and private account responses out of the folder.
2. Register the folder. The last argument is an optional reference to the original site. The command creates the Mac shortcut, appends a catalog entry and refreshes the README. It leaves the game untested with a pending screenshot.

   ```sh
   ./runtime/bin/node tools/catalog.mjs add forest-run "Forest Run" https://example.org/forest-run
   ./Play.command forest-run
   ```

3. Add a gameplay scenario in [tools/validate.mjs](tools/validate.mjs) alongside the other `test(...)` calls. Reach a playable state, check a visible marker and require important asset paths. This example assumes the game has a Play button, a visible score and a canvas. Adapt it to the actual game.

   ```js
   test('forest-run', 'First run', ['^Play$', 1200, 'key:Space'], /Score/i, ['/assets/runner.glb']);
   ```

4. Capture and inspect the screenshot. Stage the game files, then refresh checksums after reviewing the changes. For a batch, register each folder first, pass all IDs to the screenshot command and regenerate checksums once.

   ```sh
   ./Play.command --screenshots forest-run
   git add games/forest-run
   git ls-files -z games | xargs -0 shasum -a 256 > games.sha256
   ./Play.command --verify
   ```

5. When the checks pass, set `offline` to `ready` in [catalog.json](catalog.json). Regenerate the table and check it. Review the staged diff before committing.

   ```sh
   ./runtime/bin/node tools/catalog.mjs
   ./runtime/bin/node tools/catalog.mjs --check
   git add catalog.json README.md tools/validate.mjs games.sha256 screenshots/forest-run.jpg
   git diff --cached --stat
   ```

## Group editions of one title

Create one parent folder and put each playable client in its own subfolder. For a new game, the following commands register two editions after you place their files.

```sh
./runtime/bin/node tools/catalog.mjs add forest-run/pc "Forest Run PC"
./runtime/bin/node tools/catalog.mjs add forest-run/3d "Forest Run 3D"
```

End each title with the edition label. The catalog keeps one row for the title, with separate screenshots, launch IDs, test scenarios and statuses. For example, `katun-pc` points to `games/katun/pc/`. A single-edition test uses `./Play.command --test katun-pc`. Run both with `./Play.command --test katun`. Keep gameplay assets inside the corresponding edition so it works by itself.

## Export one game

From the repository root, this command creates a ZIP of the last committed Galop client and its assets. Replace each instance of `galop` for another title. It omits the Mac shortcut, shared runtime and gallery.

```sh
git archive --format=zip --prefix=galop/ -o ../galop.zip HEAD:games/galop . ':(exclude)Open Offline.command'
```

For a grouped edition, use its nested path in Git.

```sh
git archive --format=zip --prefix=katun-pc/ -o ../katun-pc.zip HEAD:games/katun/pc . ':(exclude)Open Offline.command'
```

Serve the extracted folder as the local HTTP root so browser modules and absolute asset paths resolve. For an isolated offline session, launch the game in the repository with `./Play.command galop`.

## Status fields

Change the fields in [catalog.json](catalog.json), then run `./runtime/bin/node tools/catalog.mjs`. Keep the generated rows between the README markers intact.

| Field | Values | Meaning |
| --- | --- | --- |
| `offline` | `untested`, `needs-work`, `ready` | Use `ready` for a game that passed its local gameplay and file checks. |
| `release` | `unconfirmed`, `unpublished`, `in-review`, `ready`, `published`, `retired` | Tracks Oblien publication. Use `unconfirmed` when unknown, `unpublished` when confirmed absent and `ready` for an approved release awaiting publication. |
| `online` | `not-started`, `not-planned`, `in-progress`, `testing`, `live` | Tracks online features operated by Oblien. Local bots and existing client adapters do not establish a live service. |

For a confirmed release, set `release` to `published` and optionally add `publishedUrl` for the live link. Keep `source` as the original reference. Remove `publishedUrl` when retiring a release. Changing status never deploys anything.

## Refresh screenshots

`./Play.command --screenshots galop archery` runs all offline scenarios for the two games and saves one JPEG per game in `screenshots/`. Omit IDs to refresh everything. The first scenario supplies the preview unless you set `previewScenario` to another exact scenario name, such as `Flight` for Dune Spice Run. A failing preview scenario preserves the previous image. Plain `--test` leaves images untouched.

Keep screenshots outside the game folders so the offline file checks and individual game ZIPs stay independent of the gallery. Ready or published games need a screenshot. Run `./runtime/bin/node tools/catalog.mjs --check` to catch stale rows, missing shortcuts or screenshots, invalid statuses and unregistered game folders.
