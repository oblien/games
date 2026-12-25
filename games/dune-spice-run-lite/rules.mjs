export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
export const defaults = { speed: 58, surge_speed: 94, acceleration: .65, max_speed: 125, turn_speed: 0.64, blast_radius: 34, spice_rate: 72 };

export function createRun() {
  return { x: 0, z: 0, heading: 0, speed: 0, energy: 100, health: 100, spice: 0, seconds: 0, surging: false, hits: 0, offset: 0, verticalSpeed: 0, traveled: 0, breaches: 0, landings: 0, planes: 0, chain: 0, bestChain: 0, lastMeal: -100, stamina: 100, recovering: false, airTime: 0, diveTime: 0 };
}

export function advance(run, input, delta, tune = defaults) {
  const dt = clamp(delta, 0, 0.05);
  run.seconds += dt;
  run.heading -= (input.steer || 0) * tune.turn_speed * dt;
  run.heading = Math.atan2(Math.sin(run.heading), Math.cos(run.heading));
  run.surging = !!input.surge && run.energy > (run.surging ? 0 : 12);
  run.energy = clamp(run.energy + (run.surging ? -24 : 15) * dt, 0, 100);
  const cruise = Math.min(tune.max_speed, tune.speed + run.seconds * tune.acceleration);
  const target = input.brake ? cruise * .48 : cruise + (run.surging ? Math.max(0, tune.surge_speed - tune.speed) : 0);
  run.speed += (target - run.speed) * (1 - Math.exp(-dt * 1.8));
  run.x += Math.sin(run.heading) * run.speed * dt;
  run.z += Math.cos(run.heading) * run.speed * dt;
  run.traveled += run.speed * dt;
  const before = run.offset;
  run.airTime = before > 0 ? run.airTime + dt : 0;
  run.diveTime = before < 0 ? run.diveTime + dt : 0;
  if (before === 0) run.stamina = Math.min(100, run.stamina + 28 * dt);
  else run.stamina = Math.max(0, run.stamina - (before > 0 ? 16 : 25) * dt);
  if (run.stamina === 0 || run.airTime >= 6.5 || run.diveTime >= 4) run.recovering = true;
  if (run.recovering && before === 0 && run.stamina >= 65) run.recovering = false;
  const lift = run.recovering ? 0 : clamp(input.lift || 0, -1, 1);
  if (before === 0 && run.verticalSpeed === 0 && lift > .1 && run.stamina >= 30) {
    run.verticalSpeed = 48;
    run.breaches++;
  }
  if (before === 0 && run.stamina < 30) return dt;
  if (run.offset > 0 || run.verticalSpeed > 0 && before === 0) {
    if (run.recovering) run.verticalSpeed += (-62 - run.verticalSpeed) * (1 - Math.exp(-dt * 3));
    else if (lift > .1) {
      const climb = Math.min(55 * lift, (135 - run.offset) * 1.8);
      run.verticalSpeed += (climb - run.verticalSpeed) * (1 - Math.exp(-dt * 2.2));
    } else if (lift < -.1) run.verticalSpeed += (-76 * -lift - run.verticalSpeed) * (1 - Math.exp(-dt * 2.5));
    else run.verticalSpeed -= (18 + run.verticalSpeed * .12) * dt;
  } else if (run.recovering && before < 0) {
    run.verticalSpeed += (Math.min(38, 12 - before * 3) - run.verticalSpeed) * (1 - Math.exp(-dt * 3.5));
  } else if (lift || run.offset < 0) run.verticalSpeed += (18 - run.offset * .3 + lift * 55 - run.verticalSpeed * .95) * dt;
  run.offset += run.verticalSpeed * dt;
  if (before < 0 && run.offset >= 0) {
    if (run.recovering || !lift && run.verticalSpeed <= 10) { run.offset = 0; run.verticalSpeed = 0; }
    else if (run.verticalSpeed > 10) { run.verticalSpeed = Math.min(80, run.verticalSpeed + 12); run.breaches++; }
  }
  if (before > 0 && run.offset <= 0) {
    run.landings++;
    if (run.recovering) { run.offset = 0; run.verticalSpeed = 0; }
    else run.verticalSpeed *= .4;
  }
  if (run.offset < -24) { run.offset = -24; run.verticalSpeed = Math.max(0, run.verticalSpeed); }
  if (run.offset > 145) { run.offset = 145; run.verticalSpeed = Math.min(0, run.verticalSpeed); }
  if (run.offset <= 0 && !lift && Math.abs(run.offset) < 1 && Math.abs(run.verticalSpeed) < 8) {
    run.offset = 0; run.verticalSpeed = 0;
  }
  return dt;
}

export function mouthContact(previous, mouth, plane, direction, assisted = false) {
  const facing = (plane.x - previous.x) * direction.x + (plane.y - previous.y) * direction.y + (plane.z - previous.z) * direction.z;
  if (facing < -8) return false;
  const reach = assisted ? 48 : 28;
  const x = mouth.x + direction.x * reach - previous.x, y = mouth.y + direction.y * reach - previous.y, z = mouth.z + direction.z * reach - previous.z;
  const t = clamp(((plane.x - previous.x) * x + (plane.y - previous.y) * y + (plane.z - previous.z) * z) / Math.max(.001, x * x + y * y + z * z), 0, 1);
  return Math.hypot(plane.x - previous.x - x * t, plane.y - previous.y - y * t, plane.z - previous.z - z * t) < (assisted ? 36 : 20);
}

export function devourPlane(run, plane) {
  if (plane.rewarded) return 0;
  plane.rewarded = true;
  run.chain = run.seconds - run.lastMeal < 9 ? run.chain + 1 : 1;
  run.lastMeal = run.seconds; run.bestChain = Math.max(run.bestChain, run.chain); run.planes++;
  const reward = 200 + Math.min(4, run.chain - 1) * 75;
  run.spice += reward; run.energy = Math.min(100, run.energy + 35); run.health = Math.min(100, run.health + 8);
  return reward;
}

export function blastDamage(distance, radius, offset = 0) {
  const cover = clamp((-offset - 6) / 16, 0, 1);
  const separation = Math.hypot(distance, Math.max(0, offset));
  return separation >= radius || cover === 1 ? 0 : Math.ceil((32 * (1 - separation / radius) + 8) * (1 - cover));
}

export function trailPoint(trail, distance) {
  if (distance <= trail[0].distance) return { x: trail[0].x ?? 0, z: trail[0].z ?? 0, offset: trail[0].offset };
  for (let i = trail.length - 1; i > 0; i--) {
    const a = trail[i - 1], b = trail[i];
    if (distance < a.distance) continue;
    const t = clamp((distance - a.distance) / (b.distance - a.distance), 0, 1);
    return { x: (a.x ?? 0) + ((b.x ?? 0) - (a.x ?? 0)) * t, z: (a.z ?? 0) + ((b.z ?? 0) - (a.z ?? 0)) * t, offset: a.offset + (b.offset - a.offset) * t };
  }
  const last = trail.at(-1);
  return { x: last.x ?? 0, z: last.z ?? 0, offset: last.offset };
}

export const trailOffset = (trail, distance) => trailPoint(trail, distance).offset;

export function interceptGuide(run, mouth, plane) {
  const px = plane.x - mouth.x, pz = plane.z - mouth.z, vx = plane.vx || 0, vz = plane.vz || 0;
  const speed = Math.max(35, run.speed), a = vx * vx + vz * vz - speed * speed;
  const b = 2 * (px * vx + pz * vz), c = px * px + pz * pz, discriminant = b * b - 4 * a * c;
  let time = Math.sqrt(c) / speed;
  if (discriminant >= 0 && Math.abs(a) > .001) {
    const roots = [(-b + Math.sqrt(discriminant)) / (2 * a), (-b - Math.sqrt(discriminant)) / (2 * a)].filter(t => t > 0);
    if (roots.length) time = Math.min(...roots);
  }
  time = clamp(time, 0, 20);
  const aim = { x: plane.x + vx * time, y: plane.y + (plane.vy || 0) * Math.min(time, 2), z: plane.z + vz * time };
  const angle = Math.atan2(aim.x - run.x, aim.z - run.z) - run.heading;
  return { aim, bearing: Math.atan2(Math.sin(angle), Math.cos(angle)), altitude: aim.y - mouth.y, distance: Math.hypot(px, plane.y - mouth.y, pz), time };
}

export function huntAssist(run, mouth, plane, input, locked = false) {
  if (run.recovering || run.stamina < (locked ? 5 : 40) || run.offset < -3 || input.lift < -.2 || input.brake) return null;
  const guide = interceptGuide(run, mouth, plane);
  if (guide.distance > (locked ? 450 : 310) || Math.abs(guide.bearing) > (locked ? 1.3 : .5) || guide.time > 6.2) return null;
  if ((input.steer || 0) * guide.bearing > .12) return null;
  const groundSpeed = (heightAt(run.x + Math.sin(run.heading) * 8, run.z + Math.cos(run.heading) * 8) - heightAt(run.x, run.z)) * run.speed / 8;
  const velocity = clamp(guide.altitude * 2 - groundSpeed, -55, 55);
  const lift = run.offset < 2 ? 1 : clamp((velocity + (velocity - run.verticalSpeed) * .65) / (velocity >= 0 ? 55 : 76), -.8, 1);
  return { steer: clamp(-guide.bearing * 4, -1, 1), lift };
}

export function desertCell(cx, cz) {
  let seed = Math.imul(cx, 374761393) ^ Math.imul(cz, 668265263) ^ 619;
  const next = () => { seed = Math.imul(seed ^ seed >>> 13, 1274126177); return ((seed ^ seed >>> 16) >>> 0) / 4294967296; };
  const point = () => ({ x: cx * 800 + (next() - .5) * 600, z: cz * 800 + (next() - .5) * 600 });
  const cliff = { ...point(), radius: 90 + next() * 130, height: 70 + next() * 100, rotation: next() * Math.PI * 2 };
  if (Math.hypot(cliff.x, cliff.z) < 450) { cliff.x += 620; cliff.z -= 450; }
  const rock = { ...point(), radius: 9 + next() * 8, height: 12 + next() * 17, rotation: next() * Math.PI * 2 };
  const field = cx === 0 && cz === 0 ? { x: 0, z: 190 } : point();
  cliff.active = next() < .22;
  rock.active = next() < .3;
  return { key: `${cx},${cz}`, cliff, rock, field };
}

export function collectSpice(run, field, dt, rate = defaults.spice_rate) {
  const amount = Math.min(field.remaining, dt * rate);
  field.remaining = Math.max(0, field.remaining - amount);
  run.spice += amount;
  return amount;
}

export function heightAt(x, z) {
  const u = x * 0.009 + Math.sin(z * 0.0018) * 1.8;
  const v = z * 0.006 + Math.sin(x * 0.003) * 1.2;
  return Math.sin(u + v * 0.55) * 9
    + Math.pow(0.5 + 0.5 * Math.sin(x * 0.014 - z * 0.018 + Math.sin(z * 0.0017)), 2.8) * 52
    + Math.sin(x * 0.022 + z * 0.009) * 3.8
    + Math.sin(x * 0.001 - z * 0.0015) * 12;
}
