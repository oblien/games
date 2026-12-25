// One car: state and one physics step. Taken over from the captured simulation.js (lines 443 to 720) with readable names.
// Changed: plain numbers instead of three.js vectors, and the storm comes in as an object instead of a seed, because a player may steer it.
// The same function runs on the page of the driver, on the host for bots, and in the tests.
import { BREAK_FREE_AFTER, CAR, EDGE, LIFT, MODE, PULL_FAR, RIDE_SECONDS, SLAM, THROW_DISTANCE, THROW_UP } from './const.js';
import { heightAt, isRoad } from './fields.js';
import { createSample, liftOf, sampleStorm, stormAhead } from './storm.js';

const vec = (x = 0, y = 0, z = 0) => ({ x, y, z });
const clamp = (v, low, high) => Math.min(high, Math.max(low, v));
const toward = (v, to, by) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by));

/** @typedef {ReturnType<typeof createCar>} Car all times in seconds of the host clock */
export function createCar(x, z, yaw) {
  return {
    position: vec(x, heightAt(x, z), z), velocity: vec(), yaw, yawRate: 0, steer: 0,
    mode: MODE.Ground, modeAt: -10, boost: 1, isBoosting: false, isDrifting: false,
    loose: 0, // seconds without grip
    slamAt: -1, slamSide: 0, slamLanded: false,
    shovedAt: -10, shovedBy: -1,
    liftAngle: 0, liftRadius: 0, tumbleTurns: 0, flightSeconds: 1, rolls: 0, leans: 0,
    at: 0, // time of this state
  };
}
/** @typedef {{throttle:number,steer:number,drift:boolean,boost:boolean,slamLeft:boolean,slamRight:boolean}} Drive steer 1 is right */
export const NEUTRAL = Object.freeze({ throttle: 0, steer: 0, drift: false, boost: false, slamLeft: false, slamRight: false });

/** Side by side on the road, everybody looks at the storm. */
export const startPlace = (i) => ({ x: (i % 2 === 0 ? -1 : 1) * (2.3 + Math.floor(i / 2) * 4.6), z: 105, yaw: 0 });

const sample = createSample();
const spot = vec();

/** Place inside the funnel, t seconds after being lifted. */
export function ridePlace(car, t, storm, out) {
  const a = clamp(t / RIDE_SECONDS, 0, 1);
  const angle = car.liftAngle + 1.05 * t + 0.06 * t * t;
  const radius = car.liftRadius + (19 - car.liftRadius) * Math.min(1, t * 1.6) + a * a * 13;
  const up = 3 * t + 36 * a * a * (3 - 2 * a);
  const lean = Math.min(1, up / 165);
  out.x = storm.x + storm.leanX * lean + Math.cos(angle) * radius;
  out.z = storm.z + storm.leanZ * lean + Math.sin(angle) * radius;
  out.y = up + heightAt(out.x, out.z);
  return out;
}
const edgeSide = (v) => (Math.abs(v) > EDGE ? -Math.sign(v) : 0);
function edgeBrake(at, speed) {
  const over = Math.abs(at) - EDGE;
  if (over <= 0) return speed;
  const most = CAR.boostTopSpeed * Math.max(0, 1 - over / 24);
  return Math.sign(at) * Math.min(Math.sign(at) * speed, most);
}

/**
 * @param {Car} car changed in place
 * @param {Drive} input
 * @param {{now:number, storm:import('./storm.js').Storm|null, isHeld:boolean}} world storm null: no pull yet. isHeld: on the start line, nobody moves
 */
export function stepCar(car, input, world, dt) {
  const { now, storm } = world;
  car.at = now;
  if (storm) sampleStorm(storm, sample);
  if (car.mode === MODE.Lifted) return stepRide(car, input, world, dt);
  const { position: p, velocity: v } = car;
  const onGround = car.mode === MODE.Ground;
  // Slammed close to the storm: no grip until further away.
  if (!(now - car.shovedAt < SLAM.slides && Math.hypot(p.x - sample.x, p.z - sample.z) < SLAM.slidesNear)) car.loose = Math.max(0, car.loose - dt);
  const fx = -Math.sin(car.yaw), fz = -Math.cos(car.yaw), rx = -fz, rz = fx;

  const slamAge = car.slamAt < 0 ? 99 : now - car.slamAt;
  if ((input.slamLeft || input.slamRight) && slamAge > SLAM.cooldown && onGround && !world.isHeld) {
    car.slamAt = now;
    car.slamSide = input.slamRight ? 1 : -1;
    car.slamLanded = false;
  } else if (car.slamAt >= 0 && onGround) {
    const before = slamAge - dt, end = SLAM.windUp + SLAM.lunge;
    if (before < SLAM.windUp && slamAge >= SLAM.windUp) {
      v.x += rx * car.slamSide * SLAM.speed;
      v.z += rz * car.slamSide * SLAM.speed;
    }
    if (before < end && slamAge >= end && !car.slamLanded) car.loose = Math.max(car.loose, SLAM.missLoose);
  }
  const lunging = slamAge >= SLAM.windUp && slamAge < SLAM.windUp + SLAM.lunge;
  let along = v.x * fx + v.z * fz;
  let across = v.x * rx + v.z * rz;
  const road = isRoad(p.x, p.z);
  const throttle = world.isHeld ? 0 : input.throttle;
  const boosting = !world.isHeld && input.boost && car.boost > 0.01;
  car.isBoosting = boosting;
  car.boost = clamp(car.boost + (boosting ? -dt / CAR.boostSeconds : (dt / CAR.boostRefillSeconds) * (car.isDrifting && Math.abs(across) > 4 ? CAR.driftFills : 1)), 0, 1);
  car.isDrifting = input.drift && onGround && Math.abs(along) > 6;
  car.steer = toward(car.steer, input.steer, dt * (car.steer * (input.steer - car.steer) < 0 ? 10 : 4.5));

  if (onGround) {
    const top = boosting ? CAR.boostTopSpeed : road ? CAR.roadTopSpeed : CAR.topSpeed;
    const gas = boosting ? 1 : throttle;
    if (gas > 0) {
      if (along < 0) along += CAR.brake * dt;
      else if (along < top) along = Math.min(top, along + (CAR.push * gas * (1 - (along / top) ** 2.2) + (boosting ? CAR.boostPush : 0)) * dt);
      else along = toward(along, top, 7 * dt);
    } else along = gas < 0 ? (along > 0.5 ? Math.max(0, along - CAR.brake * dt) : Math.max(-CAR.reverseSpeed, along - CAR.push * dt)) : toward(along, 0, CAR.coast * dt);
    if (car.isDrifting) along = toward(along, 0, CAR.driftDrag * dt);
    const speed = Math.abs(along);
    const grip = lunging ? 0.4 : car.loose > 0 ? CAR.looseGrip : car.isDrifting ? CAR.driftGrip : CAR.grip;
    const slid = across * Math.max(0, 1 - grip * dt);
    // Part of the sideways speed turns into forward speed, so corners keep their pace.
    if (!lunging) along = Math.sign(along) * Math.min(Math.sqrt(along * along + across * across - slid * slid), Math.abs(along) + Math.abs(across - slid) * (car.isDrifting ? 0.3 : 0.75));
    across = slid;
    const turn = (car.isDrifting ? Math.min(CAR.driftTurn, speed * 0.3) : Math.min(speed * 0.18, 1.8, Math.max(1.12, CAR.cornering / Math.max(speed, 1)))) * (car.loose > 0 ? 0.6 : 1);
    car.yawRate = toward(car.yawRate, -car.steer * turn * (along < -0.5 ? -1 : 1), (car.loose > 0 ? 4 : car.isDrifting ? 13 : 7.5) * dt);
  } else {
    car.yawRate = toward(car.yawRate, -input.steer * 1.4, 6 * dt);
    if (car.tumbleTurns === 0) {
      across += input.steer * 13 * dt;
      const gain = (boosting ? 15 : 4 * throttle) * dt;
      if (gain < 0 || along < CAR.boostTopSpeed) along = Math.min(along + gain, Math.max(along, CAR.boostTopSpeed));
    }
  }
  const ex = edgeSide(p.x), ez = edgeSide(p.z);
  if (onGround && (ex !== 0 || ez !== 0) && fx * ex + fz * ez < 0.35) {
    const side = fz * ex - fx * ez;
    car.yawRate = toward(car.yawRate, (Math.abs(side) > 0.05 ? Math.sign(side) : car.steer > 0 ? -1 : 1) * 1.9, 9 * dt);
  }
  car.yaw += car.yawRate * dt;
  v.x = fx * along + rx * across;
  v.z = fz * along + rz * across;

  if (storm && !world.isHeld) {
    const dx = sample.x - p.x, dz = sample.z - p.z, d = Math.sqrt(dx * dx + dz * dz) || 1;
    const near = clamp((PULL_FAR - d) / 70, 0, 1);
    const slid = car.loose > 0 && now - car.shovedAt < SLAM.slides ? (d < SLAM.slidesNear ? 3.2 : 2) : 1;
    const pull = near * near * (onGround ? 7 * slid : 5) * dt;
    const nx = dx / d, nz = dz / d;
    v.x += (nx * 0.8 + nz * 0.75) * pull;
    v.z += (nz * 0.8 - nx * 0.75) * pull;
    if (d < liftOf(storm, now) && p.y - heightAt(p.x, p.z) < 12) return lift(car, storm, now);
  }
  v.x = edgeBrake(p.x, v.x);
  v.z = edgeBrake(p.z, v.z);
  p.x += v.x * dt;
  p.z += v.z * dt;
  const ground = heightAt(p.x, p.z);
  if (onGround) {
    const climb = (ground - p.y) / dt;
    if (climb < v.y - CAR.gravity * dt - 2.6 && v.y > 0.6) {
      car.mode = MODE.Air;
      car.modeAt = now;
      car.tumbleTurns = 0;
      p.y += v.y * dt;
    } else {
      p.y = ground;
      v.y = clamp(climb, -14, 14);
    }
    return;
  }
  v.y -= CAR.gravity * dt;
  p.y += v.y * dt;
  if (p.y > ground) return;
  p.y = ground;
  v.y = 0;
  car.mode = MODE.Ground;
  car.modeAt = now;
  if (car.rolls !== 0) {
    car.rolls = 0;
    car.loose = SLAM.shoveLoose;
  }
  if (car.tumbleTurns !== 0) {
    // Back from the funnel: rolling along with the storm, full boost.
    if (storm) {
      const tx = sample.x + sample.vx * 1.5 - p.x, tz = sample.z + sample.vz * 1.5 - p.z, l = Math.sqrt(tx * tx + tz * tz) || 1;
      v.x = sample.vx * 0.9 + (tx / l) * 7;
      v.z = sample.vz * 0.9 + (tz / l) * 7;
    }
    car.yaw = Math.atan2(-v.x, -v.z);
    car.yawRate = 0;
    car.loose = 0;
    car.boost = 1;
    car.tumbleTurns = 0;
  }
}

/** The funnel takes the car. Also called by the host when a page claims to stand inside the storm. */
export function lift(car, storm, now) {
  const dx = storm.x - car.position.x, dz = storm.z - car.position.z;
  car.mode = MODE.Lifted;
  car.modeAt = now;
  car.liftAngle = Math.atan2(-dz, -dx);
  car.liftRadius = Math.hypot(dx, dz);
  car.slamAt = -1;
  car.rolls = 0;
  car.loose = 0;
}

function stepRide(car, input, world, dt) {
  const { now, storm } = world;
  const age = now - car.modeAt;
  const { position: p, velocity: v } = car;
  spot.x = p.x;
  spot.y = p.y;
  spot.z = p.z;
  ridePlace(car, age, sample, p);
  v.x = (p.x - spot.x) / dt;
  v.y = (p.y - spot.y) / dt;
  v.z = (p.z - spot.z) / dt;
  car.yaw = Math.atan2(-v.x, -v.z);
  car.boost = 1;
  const wantsOut = age > BREAK_FREE_AFTER && (input.boost || input.drift || input.slamLeft || input.slamRight);
  if (age < RIDE_SECONDS && !wantsOut && storm) return;
  throwOut(car, storm, now);
}

/** Flies out of the funnel and lands at least THROW_DISTANCE away from where the storm will be, never in its way. */
export function throwOut(car, storm, now) {
  if (storm) sampleStorm(storm, sample);
  const { position: p, velocity: v } = car;
  v.y = THROW_UP;
  const height = Math.max(1, p.y - heightAt(p.x, p.z));
  car.flightSeconds = (THROW_UP + Math.sqrt(THROW_UP * THROW_UP + 2 * CAR.gravity * height)) / CAR.gravity;
  const ox = v.x - sample.vx, oz = v.z - sample.vz, ol = Math.sqrt(ox * ox + oz * oz) || 1;
  const lx = p.x + (sample.vx * 0.9 + (ox / ol) * 15) * car.flightSeconds, lz = p.z + (sample.vz * 0.9 + (oz / ol) * 15) * car.flightSeconds;
  const at = storm ? stormAhead(storm, car.flightSeconds, landing) : sample;
  let dx = lx - at.x, dz = lz - at.z;
  const pace = Math.sqrt(sample.vx * sample.vx + sample.vz * sample.vz) || 1;
  const front = (dx * sample.vx + dz * sample.vz) / pace;
  if (front > 0) {
    dx -= (sample.vx / pace) * front * 0.85;
    dz -= (sample.vz / pace) * front * 0.85;
  }
  const d = Math.sqrt(dx * dx + dz * dz) || 1, far = Math.max(THROW_DISTANCE, d);
  v.x = (at.x + (dx / d) * far - p.x) / car.flightSeconds;
  v.z = (at.z + (dz / d) * far - p.z) / car.flightSeconds;
  car.tumbleTurns = 1;
  car.mode = MODE.Air;
  car.modeAt = now;
  car.yawRate = 0;
}
const landing = { x: 0, z: 0 };
export { LIFT };
