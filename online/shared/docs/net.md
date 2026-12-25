# net.js, lobby.js, interp.js, pack.js, rng.js

One simulation, run by the host's browser. The same code path serves solo, host and guest: the view only ever draws snapshots.

```js
import { createNet } from '../../../shared/net.js';
import { createLobby } from '../../../shared/lobby.js';
import { createInterpolator } from '../../../shared/interp.js';
import { struct, list, uint, range, angle, encode, decode } from '../../../shared/pack.js';

const Snap = struct({ p: list(struct({ i: uint(4), x: range(-50, 50, 0.01), z: range(-50, 50, 0.01), yaw: angle(8) }), 12) });
const lobby = createLobby({ minPlayers: 2, maxPlayers: 8, bots: { fill: 6 }, teams: [...], picks: [...], options: [...] });

export function mount(root, game) {                       // must return synchronously. Load assets afterwards
  const units = createInterpolator({ yaw: 'angle' });
  const net = createNet(game, {
    neutral: { x: 0, z: 0 },
    init: (ctx) => ({ lobby: lobby.init(ctx), units: {} }),
    checkpoint: (s) => ({ lobby: s.lobby, units: s.units }),              // public, <= 7.9 KB
    restore: (saved, ctx, last) => ({ units: {}, ...saved, lobby: lobby.restore(saved?.lobby, last.shared?.lobby, ctx) }),
    join(s, seat, ctx) { lobby.join(s.lobby, seat, ctx); s.units[seat.id] ??= spawn(seat); },
    leave(s, seat, ctx) { lobby.leave(s.lobby, seat, ctx); delete s.units[seat.id]; },
    input: (s, seat, raw) => sanitize(raw),                               // NEVER trust raw. undefined = ignore
    action(s, seat, name, data, ctx) {
      if (lobby.owns(name)) return lobby.action(s.lobby, seat, name, data, ctx);
      if (name === 'jump') return jump(s, seat);
      throw Error('Not possible now');                                    // the caller's promise rejects with this text
    },
    bot: (s, seat, dt, ctx) => think(s, seat),                            // returns the same shape as input
    step(s, dt, ctx) {
      const change = lobby.step(s.lobby, ctx);
      if (change === 'play') startRound(s, ctx);
      for (const seat of ctx.seats) move(s.units[seat.id], ctx.input(seat), dt);
      if (roundOver(s)) lobby.finish(s.lobby, { title: 'Blue wins', rows, awards }, ctx);
    },
    snapshot: (s, ctx) => encode(Snap, { p: ctx.seats.map((seat) => ({ i: seat.index, ...s.units[seat.id] })) }),   // <= 1.7 KB, 15/s
    shared: (s) => ({ lobby: lobby.view(s.lobby), score: s.score }),      // reliable, only changed top-level keys travel
    onSnapshot(d, info) { if (info.reset) units.reset(); units.push(info.time, decode(Snap, d).p.map((u) => [u.i, u])); },
    onShared: (shared, changed) => ui.update(shared),
    onEvent: (name, data, { time }) => effects(name, data),
    onPhase: (phase) => ui.connection(phase),
  });
  function frame() {
    net.sendInput(readInput());                                           // every frame, only the newest counts
    for (const [i, u] of units.sample(net.time() - net.delay)) draw(net.byIndex(i), u);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { ...net.handlers, viewport, focus, sound };
}
```

## Four channels. Pick the right one

| What | Use | Cost and guarantees |
|---|---|---|
| Continuous intent: stick, aim, held buttons | `net.sendInput(value)` | Newest wins. 7 to 15 per second depending on the number of players. Under 900 bytes |
| One-shot button: jump, shoot, dash | `net.press(name, data?)` | Travels inside the input frames, repeated until received, applied exactly once. No reply. Calls `action()` |
| Request with an answer: buy, vote, place, lobby | `await net.act(name, data)` | Reliable, exactly once, 20 per second per player at most. Resolves with the result or rejects with the reason |
| World to everyone, 15 times per second | `snapshot()` | Lossy. Must stand on its own. Pack it. Over 1.9 KB it is not sent and a warning is printed |
| Slow facts: lobby, scores, round, map, inventory | `shared()` | Reliable. Diffed per top-level key, checked 10 times per second. Keep keys small, max 7 KB each |
| Something happened: hit, explosion, goal | `ctx.broadcast(name, data)` | Reliable, once, in order. Merged into shared packets, at most 18 per second, fewer while the connection stalls |
| Secrets: role, hand, hidden task | `privateView(s, seat)`, `ctx.send(seat, ...)` | Only that player gets it. Set `privateReplies: true` when results of actions are secret |

Never put secrets in `snapshot`, `shared`, `broadcast` or `checkpoint`: every player can read those.

## Phases (`net.phase`)
`solo` play alone with the same rules · `joining` connecting or waiting for the host's welcome · `live` · `reconnecting` own connection lost ·
`host-away` the host is gone and ONVO waits up to 60 s (`game.snapshot.hostReturnAt`). The simulation stands still, show it. If they do not return the room
closes: phase `solo`, `net.leaveReason === 'host_timeout'`. A room changes its host only through ONVO's "Make host" button. The old host then sends its exact
state (`handover(state)`, default `checkpoint(state)`) to the new one, and guests return their private views (`recover`).

## Host context (`ctx`)
`time` simulation ms, `tick`, `dt`, `seats`, `seat(id)`, `input(seat)`, `broadcast`, `send`, `addBot(name?)`, `removeBot(id)`, `save()` checkpoint soon, `solo`.
A seat: `id, index` (stable, 0 based, use it on the wire), `name, color, country, connected, isBot, isHost, owner` (same person after rejoining this room).
`ctx.input` returns `neutral` after 0.8 s of silence. All times you put in your state should be `ctx.time`; compare them with `net.hostTime()` in the view.

## Movement that feels instant
- Simple: the host moves everybody from inputs, your own avatar is predicted with `createSelf()` and pulled to the host's position.
- Crisp (recommended for walking around): the player moves locally and sends its own position in `sendInput`. The host accepts it through
  `createMoveGuard({ maxSpeed })`, which allows bursts after lag and stops speed hacks. Collisions with the world run on both sides.
- Fair shots: the host keeps `createHistory()` and tests a shot at the time the shooter saw. The shooter sends `net.time() - net.delay`. The window is limited.
- Immediate feedback for every press happens locally, before the host answers. Damage, score and deaths wait for the host.

## Rules of thumb
- Simulation files have no DOM, no three.js, no `Math.random`, no `Date`. Use `createRng(seed)`.
- Things that never change after round start (map seed, prop layout) go once into `shared`, not into snapshots.
- 12 players at 8 bytes each plus 20 projectiles is about 300 characters. Hundreds of things: send cells or waves, or simulate them on every client from one seed and start time.
- ONVO closes a socket that sends over 80 messages per second. net.js stays far below. Do not call `game.emit/signal/sync` yourself next to it.
- `net.stats` shows snapshot size, step time, retries and warnings. `net.rtt` is the full round trip through the host.

## Tests without a browser
```js
import { fakeRoom } from '../../../testkit/fake-room.mjs';
const room = fakeRoom({ seats: 4, latency: 60, jitter: 20, loss: 0.05 });
const nets = room.games.map((game) => { const net = createNet(game, rules()); room.attach(game, net.handlers); return net; });
await room.until(() => nets.every((n) => n.phase === 'live'));
nets[1].sendInput({ x: 1 }); await room.advance(1000);        // virtual time, runs in milliseconds
await Promise.all([nets[1].act('start'), room.advance(500)]); // promises need time to pass
room.drop(1); room.back(1); room.leave(2); room.transfer(1); await room.join('Late'); room.assertClean();
```

## lobby.js
Phases `lobby → countdown → play → results → lobby | countdown`. Actions it owns: `pick color team ready option start cancel addBot removeBot rematch toLobby shuffleTeams`.
`lobby.step` returns `'countdown' | 'play' | 'lobby'` on the step where the phase changes. `bots.fill` tops up a round with bots that leave afterwards.
Late players join `seats` at any time: check `s.lobby.phase === 'play'` in `join` and let them spectate or drop in. `stage.js` draws `lobby.view()`.

## A connection that stalls

A free room accepts two event packets at once and then one every 50 ms. When Wi-Fi, a phone or a busy tab stalls for a moment, several packets arrive
together and the server refuses the rest. `net.js` spaces its packets, widens the gap while some are refused, sends refused ones again first and applies
everything in order on the other side. What this means for a game:
- Events may come 0.3 to 0.6 s late on bad Wi-Fi. Anything a player must see now belongs into the snapshot. Events are for the bang, not for the truth.
- Every player with a changing `privateView` costs a packet of their own. With eight players, change it at most about once per second.
- `net.stats.retries` counts refusals. Test with `fakeRoom({ stall: { every: 1500, ms: 220 } })`, it behaves like that connection.
