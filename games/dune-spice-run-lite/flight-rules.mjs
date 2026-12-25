import { clamp, createRun, heightAt } from './rules.mjs';
import { erodeWorm, woundDepth, wormSamples, wormCoordinates } from './worm-damage.mjs';
import { placeWorm, moveWorm, recordWormPath } from './worm-navigation.mjs';

const angle = value => Math.atan2(Math.sin(value), Math.cos(value));
export const flightTuning = { cruise: 78, boost: 118, ceiling: 210, gravity: 34, reload: .5, fireInterval: .4, magazine: 6, rocketSpeed: 500 };

export function createFlightRun() {
  return { ...createRun(), y: heightAt(0, 0) + 76, offset: 76, speed: flightTuning.cruise, pitch: 0, bank: 0,
    score: 0, kills: 0, dodges: 0, weaponHits: 0, shotsFired: 0, ammo: 6, reload: 0, fireCooldown: 0, immunity: 0,
    recoilX: 0, recoilZ: 0, recoilY: 0 };
}

export function advanceFlight(run, input, delta) {
  const dt = clamp(delta, 0, .05);
  run.seconds += dt;
  const steer = clamp(input.steer || 0, -1, 1), lift = clamp(input.lift || 0, -1, 1);
  run.bank += (steer * .67 - run.bank) * (1 - Math.exp(-dt * 4.5));
  run.heading = angle(run.heading - steer * .86 * dt * (run.surging ? .82 : 1));
  run.pitch += (lift * .57 - run.pitch) * (1 - Math.exp(-dt * 3));
  run.surging = !!input.surge && run.energy > (run.surging ? 0 : 15);
  run.energy = clamp(run.energy + (run.surging ? -30 : 13) * dt, 0, 100);
  const speed = (run.surging ? flightTuning.boost : flightTuning.cruise) * (input.brake ? .64 : 1);
  run.speed += (speed - run.speed) * (1 - Math.exp(-dt * 1.8));
  const horizontal = run.speed * Math.cos(run.pitch);
  run.x += Math.sin(run.heading) * horizontal * dt;
  run.z += Math.cos(run.heading) * horizontal * dt;
  run.x += run.recoilX * dt; run.z += run.recoilZ * dt; run.y += run.recoilY * dt;
  const drag = Math.exp(-dt * 2.8);
  run.recoilX *= drag; run.recoilZ *= drag; run.recoilY *= drag;
  run.verticalSpeed = Math.sin(run.pitch) * run.speed;
  run.y += run.verticalSpeed * dt;
  const ground = heightAt(run.x, run.z);
  if (run.y > ground + flightTuning.ceiling) { run.y = ground + flightTuning.ceiling; run.pitch = Math.min(0, run.pitch); }
  run.offset = run.y - ground;
  run.traveled += horizontal * dt;
  run.score += dt * (run.offset < 65 ? 12 : run.offset < 120 ? 5 : 1);
  run.immunity = Math.max(0, run.immunity - dt);
  run.fireCooldown = Math.max(0, run.fireCooldown - dt);
  if (run.ammo < flightTuning.magazine) {
    run.reload += dt;
    if (run.reload >= flightTuning.reload) { run.ammo++; run.reload -= flightTuning.reload; }
  } else run.reload = 0;
  return dt;
}

export function fireRocket(run, aim) {
  if (run.ammo < 1 || run.fireCooldown > 0) return null;
  const fx = Math.sin(run.heading), fz = Math.cos(run.heading);
  const side = run.shotsFired % 2 ? 1.5 : -1.5;
  const x = run.x + fx * 8 + fz * side, y = run.y - .4, z = run.z + fz * 8 - fx * side;
  let dx = aim.x - x, dy = aim.y - y, dz = aim.z - z;
  if (dx * fx + dz * fz < 10) { dx = fx * 250; dy = Math.sin(run.pitch) * 250; dz = fz * 250; }
  const speed = flightTuning.rocketSpeed / Math.max(1, Math.hypot(dx, dy, dz));
  run.ammo--; run.fireCooldown = flightTuning.fireInterval; run.shotsFired++;
  return { x, y, z, vx: dx * speed, vy: dy * speed, vz: dz * speed, age: 0 };
}

export function rayImpact(from, to, enemies = [], obstacles = []) {
  const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
  const length2 = dx * dx + dy * dy + dz * dz;
  let nearest = 1, result = null;
  function hit(t, kind) {
    if (t < 0 || t > nearest) return;
    nearest = t; result = { x: from.x + dx * t, y: from.y + dy * t, z: from.z + dz * t, ...kind };
  }
  for (const enemy of enemies) {
    if (!enemy.health) continue;
    let enter = Infinity, exit = -Infinity;
    const samples = wormSamples(enemy);
    for (const p of samples) {
      const y = p.y;
      if (y + 18 < heightAt(p.x, p.z)) continue;
      const ox = from.x - p.x, oy = from.y - y, oz = from.z - p.z;
      const b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 18 * 18;
      const disc = b * b - length2 * c;
      if (disc < 0 || length2 < .0001) continue;
      const t = c <= 0 ? 0 : (-b - Math.sqrt(disc)) / length2;
      enter = Math.min(enter, Math.max(0, t)); exit = Math.max(exit, (-b + Math.sqrt(disc)) / length2);
    }
    if (enter > nearest || exit < 0) continue;
    if (!enemy.wounds.length) { hit(enter, { enemy }); continue; }
    const step = 1.5 / Math.max(1, Math.sqrt(length2));
    const inside = t => {
      const x = from.x + dx * t, y = from.y + dy * t, z = from.z + dz * t;
      const p = wormCoordinates(enemy, { x, y, z }, samples);
      const radius = 18 - woundDepth(enemy, p.along, Math.atan2(p.radialY, p.across));
      return p.distance <= radius;
    };
    for (let t = enter; t <= Math.min(exit, nearest) + step; t += step) {
      const upper = Math.min(t, exit, nearest);
      if (!inside(upper)) continue;
      let low = Math.max(enter, upper - step), high = upper;
      for (let i = 0; i < 6; i++) { const mid = (low + high) / 2; if (inside(mid)) high = mid; else low = mid; }
      hit(high, { enemy }); break;
    }
  }
  for (const rock of obstacles) {
    const ox = from.x - rock.x, oz = from.z - rock.z;
    const a = dx * dx + dz * dz, b = ox * dx + oz * dz, c = ox * ox + oz * oz - rock.radius ** 2;
    let enter = 0, exit = nearest;
    if (a < .0001) { if (c > 0) continue; }
    else {
      const disc = b * b - a * c;
      if (disc < 0) continue;
      enter = Math.max(enter, (-b - Math.sqrt(disc)) / a);
      exit = Math.min(exit, (-b + Math.sqrt(disc)) / a);
    }
    if (Math.abs(dy) < .0001) { if (from.y < rock.minY || from.y > rock.maxY) continue; }
    else {
      const low = (rock.minY - from.y) / dy, high = (rock.maxY - from.y) / dy;
      enter = Math.max(enter, Math.min(low, high)); exit = Math.min(exit, Math.max(low, high));
    }
    if (enter <= exit) hit(enter, { rock });
  }
  const steps = Math.max(1, Math.ceil(Math.sqrt(length2) / 8));
  for (let i = 1; i <= steps && i / steps <= nearest + 1 / steps; i++) {
    const t = Math.min(nearest, i / steps), x = from.x + dx * t, z = from.z + dz * t;
    if (from.y + dy * t > heightAt(x, z)) continue;
    let low = (i - 1) / steps, high = t;
    for (let j = 0; j < 8; j++) {
      const m = (low + high) / 2;
      if (from.y + dy * m > heightAt(from.x + dx * m, from.z + dz * m)) low = m; else high = m;
    }
    hit(high, {}); break;
  }
  if (result?.enemy) {
    Object.assign(result, wormCoordinates(result.enemy, result));
  }
  return result;
}

export function advanceRocket(rocket, delta, enemies = [], obstacles = []) {
  const dt = clamp(delta, 0, .05), from = { x: rocket.x, y: rocket.y, z: rocket.z };
  rocket.age += dt;
  const to = { x: rocket.x + rocket.vx * dt, y: rocket.y + rocket.vy * dt, z: rocket.z + rocket.vz * dt };
  const contact = rayImpact(from, to, enemies, obstacles);
  Object.assign(rocket, contact ? { x: contact.x, y: contact.y, z: contact.z } : to);
  return contact || (rocket.age > 2.5 ? { expired: true } : null);
}

export function createThreat(run, generation = 0, slot = 0, obstacles = [], others = []) {
  const ahead = (generation ? 430 : 280) + slot * 110;
  const lane = [0, -120, 120, -60][slot % 4];
  const x = run.x + Math.sin(run.heading) * ahead - Math.cos(run.heading) * lane;
  const z = run.z + Math.cos(run.heading) * ahead + Math.sin(run.heading) * lane;
  const heading = run.heading;
  const enemy = { ...createRun(), x, z, heading, offset: 9, speed: 56 + slot, health: 100, wounds: [],
    trail: [{ distance: -350, x: x - Math.sin(heading) * 350, z: z - Math.cos(heading) * 350, offset: 9 }, { distance: 0, x, z, offset: 9 }],
    phase: 'stalk', age: 0, generation, slot, attacked: false, near: false, target: null, pending: null };
  placeWorm(enemy, obstacles, others);
  return enemy;
}

export function createWormPack(run, obstacles = []) {
  const worms = [];
  for (let slot = 0; slot < 4; slot++) worms.push(createThreat(run, 0, slot, obstacles, worms));
  return worms;
}

export function nextThreat(enemy, run, obstacles = [], others = []) {
  const next = createThreat(run, enemy.generation + 1, enemy.slot, obstacles, others.filter(w => w !== enemy));
  if (enemy.health > 0) { next.health = enemy.health; next.wounds = enemy.wounds.map(w => ({ ...w, at: w.at - enemy.seconds })); }
  return next;
}

export function stepThreat(enemy, run, delta, obstacles = [], others = []) {
  const dt = clamp(delta, 0, .05), events = [];
  enemy.seconds += dt; enemy.age += dt;
  const before = enemy.offset, x = enemy.x, z = enemy.z;
  if (enemy.phase === 'dead') {
    if (enemy.age > 2.2) enemy.offset = Math.max(-45, enemy.offset - dt * 16);
    if (enemy.age > 6) events.push('respawn');
  } else {
    moveWorm(enemy, dt, obstacles, others);
    const fx = Math.sin(enemy.heading), fz = Math.cos(enemy.heading);
    if (enemy.phase === 'stalk') {
      enemy.offset = 9 + Math.sin(enemy.seconds * 1.3 + enemy.slot) * 2;
      const dx = enemy.x - run.x, dz = enemy.z - run.z;
      const vx = fx * enemy.speed - Math.sin(run.heading) * run.speed;
      const vz = fz * enemy.speed - Math.cos(run.heading) * run.speed;
      const time = -(dx * vx + dz * vz) / Math.max(1, vx * vx + vz * vz);
      const passing = Math.hypot(dx + vx * time, dz + vz * time);
      if (enemy.age > .4 && time > 0 && time < 3 && passing < 180) {
        enemy.phase = 'warning'; enemy.age = 0; enemy.attacked = false; enemy.near = false;
        enemy.target = { x: enemy.x + fx * enemy.speed * 1.8, z: enemy.z + fz * enemy.speed * 1.8 };
        events.push('warning');
      }
    } else if (enemy.phase === 'warning') {
      enemy.target = { x: enemy.x + fx * enemy.speed * Math.max(0, 1.8 - enemy.age), z: enemy.z + fz * enemy.speed * Math.max(0, 1.8 - enemy.age) };
      enemy.offset = 9 - Math.sin(Math.min(1, enemy.age / 1.8) * Math.PI) * 15;
      if (enemy.age >= 1.8) {
        enemy.phase = 'breach'; enemy.age = 0; enemy.offset = 9; enemy.breaches++; events.push('breach');
      }
    } else if (enemy.phase === 'breach') {
      const progress = clamp(enemy.age / 3.4, 0, 1);
      enemy.offset = 9 + Math.sin(progress * Math.PI) * 117;
      const distance = Math.hypot(run.x - enemy.x, run.z - enemy.z);
      const height = heightAt(enemy.x, enemy.z) - 5 + enemy.offset;
      if (distance < 250) enemy.near = true;
      if (!enemy.attacked && distance < 34 && Math.abs(run.y - height) < 27) { enemy.attacked = true; events.push('hit'); }
      if (progress === 1) {
        enemy.phase = 'recover'; enemy.age = 0; enemy.landings++; events.push('land');
        if (enemy.near && !enemy.attacked) { run.dodges++; run.score += 150; events.push('dodge'); }
      }
    } else if (enemy.phase === 'recover') {
      enemy.offset = 9 - Math.sin(Math.min(1, enemy.age / 2) * Math.PI) * 19;
      if (enemy.age >= 2) { enemy.phase = 'stalk'; enemy.age = 0; }
    }
    const dx = enemy.x - run.x, dz = enemy.z - run.z;
    if (Math.hypot(dx, dz) > 1700 || dx * Math.sin(run.heading) + dz * Math.cos(run.heading) < -620) events.push('respawn');
  }
  enemy.traveled += Math.hypot(enemy.x - x, enemy.z - z);
  enemy.verticalSpeed = (enemy.offset - before) / Math.max(.001, dt);
  recordWormPath(enemy);
  return events;
}

export function hitWorm(run, enemy, contact) {
  if (enemy.health <= 0) return 0;
  const damage = 12.5;
  erodeWorm(enemy, contact);
  enemy.health = Math.max(0, enemy.health - damage); run.weaponHits++; run.score += 200;
  if (enemy.phase === 'warning') enemy.age = Math.max(0, enemy.age - .4);
  if (!enemy.health) {
    enemy.phase = 'dead'; enemy.age = 0; run.kills++; run.score += 800;
    run.health = Math.min(100, run.health + 12);
  }
  return damage;
}

export function hurtAircraft(run, damage) {
  if (run.immunity > 0) return false;
  run.health = Math.max(0, run.health - damage); run.hits++; run.immunity = 1.8;
  return true;
}
