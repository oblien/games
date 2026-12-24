// OWNER: net. Transport interface (contract; implementations in mbLive.js and local.js).
// A transport moves room/lobby/tick messages; it knows nothing about the game. Same shape for both kinds so
// everything above it (src/net/index.js, the war client) is one code path.
//   transport = {
//     create(roomOpts:{ seats, resources }) -> Promise<{ code, seat, seats, host, link }>  // open a private room; you take seat 1
//     join(code) -> Promise<{ code, seat, seats, host, link }>   // rejects with err.reason (NOT_FOUND, ROOM_FULL, Mindblown codes)
//     startNow() -> bool                             // local host only: start with bots in the empty seats
//     setName(name), info() -> { code, seat, seats, host, link }
//     send(input)                                    // last input per tick wins (Mindblown rule)
//     onTick(fn(tick:{ t, tick, dt, seats:number[], waiting:number[], view, done, error? })) -> unsubscribe
//     onRoster(fn(lobby:{ room, seats, mine, present:[{ seat, username, mine }], link, refused? })) -> unsubscribe
//     onClose(fn({ code, reason })) -> unsubscribe
//     leave()
//   }
// mbLive: wraps window.mindblown.live (lobby/match/play/leave/shareUrl) — see docs/MINDBLOWN-MULTIPLAYER.md.
// local:  BroadcastChannel('archery-room-<code>'); the HOST tab runs dist/rules.js inside a dedicated Worker
//         (hidden tabs throttle timers to ~1 Hz, workers are not throttled), ticking at 20 Hz.
export const TICK_HZ = 20;
export function makeCode(rng = Math.random) { // room name valid for Mindblown: ^[a-z][a-z0-9_-]{0,39}$
  const words = ['oak', 'elm', 'ash', 'fern', 'reed', 'wren', 'lark', 'pike', 'moss', 'brook', 'stone', 'vale'];
  return words[Math.floor(rng() * words.length)] + '-' + (10 + Math.floor(rng() * 90));
}
