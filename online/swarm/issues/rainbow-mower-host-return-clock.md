# net.js: after a short host drop the guests' clock runs ahead for 3 s and events hang for 2 s (found by Rainbow Mower core)
What: while the host is away (phase `host-away`) the simulation time stands still. When the host returns, a guest's `net.time()` is ahead by the whole
absence until all 45 old samples in `offsets` are gone (3 s at 15 Hz), because `best = Math.min(...offsets)` still finds the old ones. In that time
interpolation shows the newest pose only, and every `x - net.time()` countdown is wrong. Also: packets that were on their way when the host dropped are lost,
so guests hold all later packets for 2 s (`unblock`), shared state and events arrive late.
Repro (fake room, 2 seats, latency 40): play 8 s, `room.drop(0)`, 4 s, `room.back(0)`, 0.8 s. `nets[1].time() - nets[0].time()` is about 4000.
Suggested fix: in setPhase(), when a guest leaves `host-away`: `offsets = []; offset = null; lastArrival = 0; reset = true`. On the host, when it goes from
`reconnecting` to `live`: `welcome()` every guest, so nobody waits for a lost packet.
Workaround in the game: src/net/client.js measures the lead after `host-away` and subtracts it, the resume countdown travels in the snapshot.
