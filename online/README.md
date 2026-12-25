# ONVO creator projects

| Project | Players | What runs inside the game |
| --- | --- | --- |
| [Mosslight](games/mosslight/) | 1–8 | Island sandbox. The host can share a copy of their solo world. |
| [Rooftails](games/rooftails/) | 1–8 | Rooftop hide and seek. Each room starts fresh and each player owns their coat selection. |
| [Undertow](games/nightfall/) | 2–8 | Online social deduction. The stable game ID is `nightfall`. A trusted [referee](games/nightfall/README.md#trusted-referee) keeps roles and votes private. |

The creator who registers the ID owns its listing in ONVO. Each project declares the player layout, room policy and seat count in `onvo.json`. Its browser entry exports `OnvoGame.mount(root, game)` and uses the capabilities ONVO provides. ONVO handles sign-in, invitations, room ownership, moderation, chat, voice, fullscreen and transport. A host signs in to create a room. Guests can join under the room policy.

## Build from a clean checkout

Use Node 22.15+ or 24 and npm. From this directory run the following.

```sh
npm run setup
npm test
npm run build
npm run check
```

Setup runs `npm ci` in each game. A single game also builds independently with `npm ci && npm test && npm run build` inside its folder. Builds are local and require no ONVO package, API credentials or running services. The checks parse the entry points, check sizes and covers, guard against accidentally embedding transport or credentials, and print the SHA-256 of each bundle.

For a manual release use the manifest for listing data, `dist/cover.jpg` for the cover and `dist/game.js` for the build. Upload only those two generated assets via the creator interface. Keep tooling, test files, the referee and any offline preview outside the uploaded script. Pushing this repository has no publishing side effects.

The game team chooses controls, engine, effects and target devices. For an example of smooth movement, see [Mosslight’s shared driving model](games/mosslight/mosslight/ride.js) and the [ONVO integration notes](https://onvo.me/docs/quickstart#how-mosslight-integrates). Adapt them to the game.

## Optional creator CLI and browser tools

From the online directory, install the current [ONVO SDK](https://onvo.me/onvo-sdk.tgz) with `npm install --ignore-scripts --no-save --package-lock=false https://onvo.me/onvo-sdk.tgz`. The creator CLI uses `stageFiles` to send the encrypted game directly to Oblien. ONVO receives the reservation and receipt. The returned SHA-256 identifies the release descriptor. Keep that value for the link and publish commands.

These tools use the official `onvo` package once at this directory level. A maintainer can build it from a trusted checkout of [ONVO](https://github.com/oblien/onvo) with its workspace dependencies installed. Set `ONVO_REPO` to that checkout.

```sh
pack_dir=$(mktemp -d)
(cd "$ONVO_REPO/packages/onvo" && npm pack --workspaces=false --pack-destination "$pack_dir")
npm install --ignore-scripts --no-save --package-lock=false "$pack_dir"/onvo-*.tgz
```

When using a published SDK, install the verified official release in the same location with `npm install --no-save --package-lock=false onvo@<version>`. No SDK copy or local path dependency belongs in a game or its lockfile.

### Exercise a release

Use a fresh development database with an authenticated creator. Set `ONVO_ENDPOINT` to the intended API base including `/v3` and supply `ONVO_ACCESS_TOKEN` to the CLI through your secret manager. Check the target before any write. Keep credentials and private link output out of source, browser code and shared logs.

```sh
game=mosslight
npm run creator -- "$game" register
npm run creator -- "$game" images
npm run creator -- "$game" stage
```

Run `register` once for a new ID. For an existing listing inspect `draft` and use `update` for metadata changes. The `images` command uploads the built cover by default. Passing one to eight image paths replaces the entire gallery in order. Staging checks the stored release descriptor and its digest. The player verifies the encrypted file when loading it. Open the returned preview path on the matching web origin while signed in as the creator. The private preview runs solo.

Use the version and full SHA-256 from the exact build you inspected. Set the shell variables `version` and `sha` accordingly. For Undertow have the ONVO operator install the matching versioned referee before online testing.

```sh
npm run creator -- "$game" link "$version" "$sha"
```

Play by link makes the selected build accessible immediately, with no Store review. Anyone can forward the link. A signed-in player can create a room and invite guests when allowed. To test together, open that room invitation in a second browser profile. Keep the link separate from a Store submission.

For an authorized Store release, review the selected version and check the impact before publishing. The CLI verifies the release digest and the live version.

```sh
npm run creator -- "$game" review "$version"
npm run creator -- "$game" impact
npm run creator -- "$game" publish "$version" "$sha"
npm run creator -- "$game" versions
```

Publishing offers an optional update. For a coordinated restart, first review the live version and affected room counts with `impact`. With explicit approval append `--reload-from "$liveVersion"` to the publish command. Players get a 15-second warning and reopen the new build outside their old rooms.

Check `/games/<id>` for the listing and `/games/<id>/play` for the hosted player. Share the ONVO-generated `/games/<id>/rooms/<roomId>` URL. Guest invites carry no credentials or codes. To roll back, review and publish a previously tested version using its own digest. To withdraw access, revoke the link and remove the listing separately. The repeated game ID confirms the target.

```sh
npm run creator -- "$game" unlink "$game"
npm run creator -- "$game" unpublish "$game"
```

## Multiplayer checks

Install Chromium with `npx playwright install chromium` from a game folder. For Mosslight and Rooftails, `npm run build:solo` makes an optional `dist/solo.html` with the official preview player. Run `npm run test:solo` for offline browser checks.

For hosted tests, use an isolated ONVO development stack with the game published and the room worker running. Set `ONVO_DEV_WEB_PORT` and `ONVO_DEV_API_PORT` if the stack uses different loopback ports. Provide `ONVO_TEST_HOST_TOKEN` for a signed-in test user only. The browser helper limits this token to loopback and leaves invited contexts signed out. Run `npm run test:online` from each game folder. The tests use the shared ONVO toolbar and a real room. Voice tests require their own LiveKit environment.

For local gameplay iteration the ONVO launcher also recognizes `ONVO_MOSSLIGHT_DIR`, `ONVO_ROOFTAILS_DIR` and `ONVO_NIGHTFALL_DIR` pointing to these game folders. That mode seeds samples automatically. For a creator rehearsal, keep those IDs out of the sample registry and register them through the normal API on a fresh stack.
