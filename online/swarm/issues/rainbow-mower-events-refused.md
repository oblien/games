# Event packets refused when they arrive in bunches (found by the Rainbow Mower planner)
**Status (manager, 05:25): fixed in shared/net.js.** Packets are spaced and the gap adapts, refused packets go first, guests apply everything in order, saves cannot starve,
a joining player always gets a turn. In the fake room with 220 ms stalls and 8 seats: refused 33% -> 3.4%, out of order 1008 -> 0, slowest event 2.9 s -> 0.8 s.
`fakeRoom({ stall: { every: 1500, ms: 220 } })` simulates it. Your own slow-down via `net.stats.retries` may stay, it is no longer necessary.
