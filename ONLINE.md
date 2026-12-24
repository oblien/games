# Online setup

[online/](online/) is reserved for future services and multiplayer work. Its only file is a Git placeholder. No service is deployed by this repository.

## Where the first implementation goes

Use the stable ID in [catalog.json](catalog.json) for `online/games/<id>/`. Find its client at `games/<folder>/` if the catalog specifies a folder, or `games/<id>/` otherwise. For example, `katun-pc` lives in `games/katun/pc/`. A game can be published for local play while its server is still in development.

| Planned path | Purpose |
| --- | --- |
| `online/games/<id>/` | Game-specific server, client adapter, protocol tests and run instructions |
| `online/shared/` | Code used by multiple games, such as room management and session handling |
| `online/README.md` | Shared setup, local launch commands, deployment and rollback instructions once a service exists |

## First integration

1. Pick one game and set its `online` field to `in-progress`. For example, Special Ops already separates [match rules](games/special-ops/src/sim/rules_entry.js) from [local rooms](games/special-ops/src/net/localroom.js).
2. Keep the normal offline launcher independent. Give network play its own explicit start option. Keep real credentials out of Git and document any required environment variables with example values.
3. Define what the server owns, the inputs each client can send and the state returned to each player. Version that interface. For multiplayer, test joining, synchronized play, disconnects and reconnects using two clients.
4. Set `online` to `testing` when the integration can be tried. Run the existing offline checks with external networking blocked. Confirm that players can still start and play offline without signing in.
5. Set `online` to `live` only after verifying the deployed service. Update [release status](CONTRIBUTING.md#status-fields) separately, then regenerate the catalog.

The capture’s source URL identifies the original game. Use `publishedUrl` only for a confirmed Oblien release.
