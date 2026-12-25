# testkit/fake-room.mjs: two differences from the server

Checked against fake-room.mjs of 04:08 and `S/onvo-pin/apps/api/src/modules/play/rooms.ts`. I did not edit shared code.

1. **`save()` costs nothing in the fake room.** On the server, `case 'state'` calls `chargeEvent()`, so a save draws from the same bucket as `emit` (20/s, burst 2 on a free room) and can be refused with `rate_limited`. Tests here pass saves that a real room would refuse.
   Fix: call `take(m, 'events')` in `save()` after the version check, and refuse with `rate_limited`.
2. **Seat ids are `seat0001`.** Real ids are 20 hex digits (`randomBytes(10).toString('hex')`, rooms.ts:33). Mosslight's validators check that format and reject the whole checkpoint otherwise.
   Fix: for example `(++made).toString(16).padStart(20, 'a')`.

With both changes in a private copy, `net.js` still behaved well: 8 players, 440 of 440 broadcasts delivered, 8 saves refused and retried.

Also worth a line in the `net.js` docs: `soloCheckpoint` is read in `flushCheckpoint` but missing from the options typedef. Without it, solo progress is not saved.
