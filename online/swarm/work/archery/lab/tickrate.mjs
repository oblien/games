// Can the untouched sim run at another fixed step, and does game feel (bot numbers) survive? Also: event rates for the reliable channel.
const { Sim, CFG } = await import('/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/archery/src/sim.js');
const base = CFG.TICK;
for (const hz of [20, 30, 60]) { CFG.TICK = 1 / hz; let kills = 0, shots = 0, hits = 0, time = 0, ev = {}, max1s = 0, us = 0, ticks = 0, bytes = 0;
  for (let m = 0; m < 10; m++) { const s = Sim.init({ seed: 100 + m, mode: 'team', players: Array.from({ length: 8 }, (_, i) => ({ id: 's' + i, name: 'B' + i, bot: 'normal', team: i % 2 })) }); const win = [];
    const t0 = performance.now(); while (!s.over && s.t < 320) { Sim.step(s, {}); ticks++; let n = 0; for (const e of s.events) { ev[e.type] = (ev[e.type] || 0) + 1; n++; if (e.type === 'shot') shots++; if (e.type === 'hit') hits++; if (e.type === 'kill') kills++; if (m === 0) bytes += JSON.stringify(e).length; } win.push(n); if (win.length > hz) win.shift(); max1s = Math.max(max1s, win.reduce((a, b) => a + b, 0)); } us += performance.now() - t0; time += s.t; }
  console.log(`${hz} Hz: ${(kills / time * 60).toFixed(1)} kills/min, hit rate ${(100 * hits / shots).toFixed(0)}%, ${(shots / time).toFixed(1)} shots/s, ${(us / ticks * 1000).toFixed(0)} us/tick = ${(us / time / 10).toFixed(3)}% of one core, all events ${(Object.values(ev).reduce((a, b) => a + b) / time).toFixed(1)}/s, worst second ${max1s} events, ${JSON.stringify(ev)}`); }
CFG.TICK = base;
