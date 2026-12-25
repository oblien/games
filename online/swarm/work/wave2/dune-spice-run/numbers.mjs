// Imports the captured pure modules directly: proves they run in Node without a DOM, and measures the feel numbers.
const root = process.argv[2];
const R = await import(`${root}/rules.mjs`), F = await import(`${root}/flight-rules.mjs`), N = await import(`${root}/worm-navigation.mjs`), D = await import(`${root}/worm-damage.mjs`), C = await import(`${root}/collision.mjs`);
const { advance, createRun, heightAt, defaults, trailPoint } = R;
const f = (v, d = 1) => Number(v).toFixed(d);
// 1. terrain inside candidate arenas
for (const rad of [300, 420, 600]) {
  let lo = 1e9, hi = -1e9, slopes = [], n = 0;
  for (let x = -rad; x <= rad; x += 6) for (let z = -rad; z <= rad; z += 6) if (Math.hypot(x, z) <= rad) { const h = heightAt(x, z); lo = Math.min(lo, h); hi = Math.max(hi, h); const gx = (heightAt(x + .5, z) - heightAt(x - .5, z)), gz = (heightAt(x, z + .5) - heightAt(x, z - .5)); slopes.push(Math.hypot(gx, gz)); n++; }
  slopes.sort((a, b) => a - b); const q = p => slopes[Math.floor(p * (slopes.length - 1))];
  console.log(`terrain r${rad}: height ${f(lo)}..${f(hi)}  slope median ${f(q(.5), 2)} p90 ${f(q(.9), 2)} max ${f(q(1), 2)} (deg ${f(Math.atan(q(.9)) * 57.3)} / ${f(Math.atan(q(1)) * 57.3)})`);
}
// 2. breach from the surface, three input styles, 60 Hz
function fly(name, input, tune = defaults, secs = 12, pre = 3) {
  const run = createRun(); for (let i = 0; i < pre * 60; i++) advance(run, {}, 1 / 60, tune);
  const s0 = run.stamina, x0 = run.traveled; let peak = 0, t = 0, low = 0, at = 0, up = null, back = null;
  for (let i = 0; i < secs * 60; i++) { advance(run, input(i / 60, run), 1 / 60, tune); t += 1 / 60; if (run.offset > peak) { peak = run.offset; at = t; } low = Math.min(low, run.offset); if (up === null && Math.abs(run.offset) > 1) up = t; if (up !== null && back === null && t > .6 && run.offset === 0) back = t; }
  console.log(`${name}: speed ${f(run.speed)} peak ${f(peak)} at ${f(at, 2)}s deepest ${f(low)} back on surface ${back === null ? '-' : f(back, 2) + 's'} travelled ${f(run.traveled - x0)} stamina ${f(s0)} -> ${f(run.stamina)} breaches ${run.breaches} landings ${run.landings}`);
}
fly('tap up 0.25s', t => ({ lift: t < .25 ? 1 : 0 }));
fly('hold up 1.0s', t => ({ lift: t < 1 ? 1 : 0 }));
fly('hold up 2.0s', t => ({ lift: t < 2 ? 1 : 0 }));
fly('hold up forever', () => ({ lift: 1 }));
fly('tap down 0.5s', t => ({ lift: t < .5 ? -1 : 0 }));
fly('hold down 1.5s', t => ({ lift: t < 1.5 ? -1 : 0 }));
fly('hold down forever', () => ({ lift: -1 }));
fly('down 1.2s then up 1s', t => ({ lift: t < 1.2 ? -1 : t < 2.2 ? 1 : 0 }));
// 3. turning
for (const [label, inp] of [['cruise', { steer: 1 }], ['surge', { steer: 1, surge: true }], ['brake', { steer: 1, brake: true }]]) {
  const run = createRun(); for (let i = 0; i < 180; i++) advance(run, { surge: inp.surge, brake: inp.brake }, 1 / 60, { ...defaults, acceleration: 0 });
  console.log(`turn ${label}: speed ${f(run.speed)} radius ${f(run.speed / defaults.turn_speed)} full circle ${f(2 * Math.PI / defaults.turn_speed)}s, body passes a point in ${f(210 / run.speed, 2)}s`);
}
{ const run = createRun(); let t = 0; while (run.energy > 0 || t === 0) { advance(run, { surge: true }, 1 / 60, { ...defaults, acceleration: 0 }); t += 1 / 60; if (t > 20) break; } console.log(`surge lasts ${f(t, 2)}s, refills in ${f(100 / 15, 1)}s, top speed ${f(run.speed)}`); }
// 4. sim cost: 3 worms with trails, 12 climbers sampled, original AI navigation
{
  const worms = F.createWormPack(F.createFlightRun(), []).slice(0, 3), t0 = performance.now(); let s = 0; const steps = 30 * 60;
  for (let i = 0; i < steps; i++) { for (const w of worms) { N.moveWorm(w, 1 / 30, [], worms); const px = w.x; w.traveled += w.speed / 30; N.recordWormPath(w); } for (let k = 0; k < 12; k++) s += D.wormSurface(worms[k % 3], 20 + k * 14, 1.4).y; }
  console.log(`sim: ${steps} steps (60 s of play) with 3 AI worms + 12 body lookups in ${f(performance.now() - t0)} ms = ${f((performance.now() - t0) / steps, 3)} ms per step, trail points ${worms.map(w => w.trail.length)}`);
}
// 5. rocks per arena from the original generator
for (const rad of [400, 700, 1200]) { let cl = 0, ro = 0; for (let cx = -3; cx <= 3; cx++) for (let cz = -3; cz <= 3; cz++) { const c = R.desertCell(cx, cz); if (c.cliff.active && Math.hypot(c.cliff.x, c.cliff.z) < rad) cl++; if (c.rock.active && Math.hypot(c.rock.x, c.rock.z) < rad) ro++; } console.log(`original generator within ${rad}: ${cl} cliffs, ${ro} rocks`); }
