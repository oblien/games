# Online games

[Build, test and publish the three ONVO games](online/README.md). Each project in [online/games](online/games/) supplies gameplay and a creator manifest. ONVO runs the shared player and room services. Pushing this repository does not deploy a service or publish a game.

## Adding online play to the offline catalog

Use the stable ID in [catalog.json](catalog.json) for `online/games/<id>/`. Find its client at `games/<folder>/` if the catalog specifies a folder, or `games/<id>/` otherwise. For example, `katun-pc` lives in `games/katun/pc/`. A game can be published for local play while its server is still in development.

1. Pick one game and set its `online` field to `in-progress`. For example, Special Ops already separates [match rules](games/special-ops/src/sim/rules_entry.js) from [local rooms](games/special-ops/src/net/localroom.js).
2. Keep the normal offline launcher independent. Give network play its own explicit start option. Keep real credentials out of Git and document any required environment variables with example values.
3. Define what the server owns, the inputs each client can send and the state returned to each player. Version that interface. For multiplayer, test joining, synchronized play, disconnects and reconnects using two clients.
4. Set `online` to `testing` when the integration can be tried. Run the existing offline checks with external networking blocked. Confirm that players can still start and play offline without signing in.
5. Set `online` to `live` only after verifying the deployed service. Update [release status](CONTRIBUTING.md#status-fields) separately, then regenerate the catalog.

The capture’s source URL identifies the original game. Use `publishedUrl` only for a confirmed Oblien release.
