// Proves that the worms and the aircraft follow exactly the same rules as in the original game.
// It plays the same random flights with both versions and compares every number after every step.
// Run it from the games repo folder: node games/dune-spice-run-lite/tools/check-rules.mjs [flights] [seconds]
import { readFile } from 'node:fs/promises';
const here = new URL('../', import.meta.url), original = new URL('../../dune-spice-run/', import.meta.url);
const [flights = 2, seconds = 30] = process.argv.slice(2).map(Number);

const same = ['rules.mjs', 'flight-rules.mjs', 'collision.mjs', 'tune.json', 'leaderboard.mjs'];
for (const name of same) {
  const [a, b] = await Promise.all([original, here].map(folder => readFile(new URL(name, folder), 'utf8')));
  console.log(a === b ? 'same file      ' : 'DIFFERENT FILE ', name); if (a !== b) process.exitCode = 1;
}

const random = seed => () => { seed = Math.imul(seed ^ seed >>> 15, seed | 1); seed ^= seed + Math.imul(seed ^ seed >>> 7, seed | 61); return ((seed ^ seed >>> 14) >>> 0) / 4294967296; };
async function play(folder, seed) {
  const { heightAt, desertCell } = await import(new URL('rules.mjs', folder)), flight = await import(new URL('flight-rules.mjs', folder)), { collideRock } = await import(new URL('collision.mjs', folder));
  const next = random(seed), run = flight.createFlightRun(), log = []; let longest = 0, spent = 0, obstacles = [], cell = '';
  const look = () => { // The rocks around the aircraft, as in world.mjs.
    const cx = Math.round(run.x / 800), cz = Math.round(run.z / 800); if (cell === `${cx},${cz}`) return; cell = `${cx},${cz}`; obstacles = [];
    for (let z = -4; z <= 4; z++) for (let x = -4; x <= 4; x++) {
      const { rock, cliff } = desertCell(cx + x, cz + z);
      if (rock.active) { const y = heightAt(rock.x, rock.z); obstacles.push({ kind: 'rock', x: rock.x, z: rock.z, radius: rock.radius, minY: y - 5, maxY: y + rock.height }); }
      if (cliff.active) { const y = heightAt(cliff.x, cliff.z); obstacles.push({ kind: 'cliff', x: cliff.x, z: cliff.z, radius: cliff.radius, minY: y - 20, maxY: y + cliff.height }); }
    }
  };
  look(); let start = performance.now(), enemies = flight.createWormPack(run, obstacles); longest = performance.now() - start;
  const rockets = [], input = { steer: 0, lift: 0 }; let steps = 0;
  for (let time = 0; time < seconds; steps++) {
    const dt = [1 / 60, 1 / 30, .05][Math.floor(next() * 3)]; time += dt; if (next() < .03) Object.assign(input, { steer: Math.round(next() * 2 - 1), lift: Math.round(next() * 2 - 1) * .6, surge: next() < .3, brake: next() < .1 });
    const before = { ...run }; flight.advanceFlight(run, input, dt); look(); run.health = 100;
    const ground = heightAt(run.x, run.z); if (run.y < ground + 6) { run.y = ground + 6; run.offset = 6; run.pitch = Math.max(.15, run.pitch); }
    for (const rock of obstacles) { if (Math.hypot(run.x - rock.x, run.z - rock.z) > rock.radius + 25) continue; const hit = collideRock({ ...before, offset: before.offset + 5 }, { ...run, offset: run.offset + 5 }, rock, 7); if (hit) { run.x = hit.x; run.z = hit.z; run.heading = Math.atan2(hit.nx, hit.nz); } }
    start = performance.now();
    for (let i = 0; i < enemies.length; i++) for (const event of flight.stepThreat(enemies[i], run, dt, obstacles, enemies)) { log.push(event); if (event === 'respawn') { enemies[i] = flight.nextThreat(enemies[i], run, obstacles, enemies); break; } }
    const took = performance.now() - start; spent += took; if (steps > 200) longest = Math.max(longest, took);
    if (next() < .1) { const enemy = enemies[Math.floor(next() * 4)], rocket = flight.fireRocket(run, { x: enemy.x, y: heightAt(enemy.x, enemy.z) + 8, z: enemy.z }); if (rocket) rockets.push(rocket); }
    for (let i = rockets.length - 1; i >= 0; i--) { const hit = flight.advanceRocket(rockets[i], dt, enemies, obstacles); if (!hit) continue; if (hit.enemy) flight.hitWorm(run, hit.enemy, hit); rockets.splice(i, 1); }
    log.push(run.x, run.y, run.z, run.score, run.kills, run.ammo, ...enemies.flatMap(e => [e.x, e.z, e.heading, e.offset, e.traveled, e.health, e.phase, e.generation, e.wounds.length, e.trail.length, e.navigation?.turns, e.navigation?.stops]));
  }
  return { log, steps, longest, average: spent / steps, kills: run.kills };
}
let numbers = 0, wrong = 0; const speed = [[0, 0], [0, 0]];
for (let seed = 1; seed <= flights; seed++) {
  const a = await play(original, seed * 7919), b = await play(here, seed * 7919);
  if (a.log.length !== b.log.length) wrong++;
  for (let i = 0; i < a.log.length; i++) { numbers++; if (!Object.is(a.log[i], b.log[i])) wrong++; }
  [a, b].forEach((r, i) => { speed[i][0] += r.average / flights; speed[i][1] = Math.max(speed[i][1], r.longest); });
  console.log(`flight ${seed}: ${a.steps} steps, ${a.kills} worms defeated, ${a.log.filter(x => x === 'respawn').length} new worms, ${wrong} differences so far`);
}
console.log(`${numbers} numbers compared, ${wrong} different. Worm rules per step: original ${speed[0][0].toFixed(3)} ms (longest ${speed[0][1].toFixed(1)}), light ${speed[1][0].toFixed(3)} ms (longest ${speed[1][1].toFixed(1)}).`);
if (wrong) process.exitCode = 1;
