// The driver's car is authoritative. The display model can run drive() too,
// but its collisions, gates and jumps never submit actions or update the room.
import { clamp, floor, validPose } from './island.js';
import { deltaAngle, drive } from './drive.js';

const { abs, exp, hypot, min } = Math;
const horizon = 0.32;
const maxHorizon = 0.46;
const cushion = 0.05;
// Other cars may have advanced on different timelines. Their collisions
// come from the driver, while terrain and static barriers are shared.
const noTraffic = [];

export function driveSample(p, at, input, active) {
  return {
    at,
    vehicle: p.vehicle,
    x: p.x,
    y: p.y,
    z: p.z,
    yaw: p.yaw,
    slip: p.slip,
    speed: active ? p.speed : 0,
    steer: p.steer,
    vy: active ? p.vy : 0,
    throttle: active ? input.throttle : 0,
    wheel: active ? input.wheel : 0,
    grounded: p.grounded,
    brake: !!p.brake,
    slide: active && input.slide,
    cruise: active && input.cruise,
    moving: active && !!(p.speed || !p.grounded || input.throttle),
  };
}

// A steering wheel change matters immediately. Acceleration and road bends
// already follow the same rules on both devices, so they can be sampled less.
export function needsDrive(last, q, frameSeconds = 0) {
  if (!last || last.at === undefined || last.vehicle !== q.vehicle) return true;
  const age = q.at - last.at;
  return (
    q.moving !== last.moving ||
    q.grounded !== last.grounded ||
    q.brake !== last.brake ||
    q.slide !== last.slide ||
    q.cruise !== last.cruise ||
    abs(q.throttle - last.throttle) > 0.025 ||
    abs(q.wheel - last.wheel) > 0.025 ||
    abs(q.speed - last.speed) > 1 + 32 * age ||
    abs(deltaAngle(q.yaw, last.yaw)) > 0.14 ||
    // On a slow device, waiting one more frame can double the gap.
    (q.moving && age >= (frameSeconds > 0.1 ? 0.1 : 0.18)) ||
    (!q.moving && (q.x !== last.x || q.y !== last.y || q.z !== last.z))
  );
}

function validDrive(q) {
  return (
    validPose(q) &&
    q.vehicle >= 0 &&
    Number.isFinite(q.at) &&
    q.at >= 0 &&
    Number.isFinite(q.slip) &&
    abs(q.slip) < 1e7 &&
    Number.isFinite(q.speed) &&
    Number.isFinite(q.steer) &&
    Number.isFinite(q.vy) &&
    abs(q.vy) <= 40 &&
    Number.isFinite(q.throttle) &&
    abs(q.throttle) <= 1 &&
    Number.isFinite(q.wheel) &&
    abs(q.wheel) <= 1 &&
    typeof q.brake === 'boolean' &&
    typeof q.grounded === 'boolean' &&
    typeof q.slide === 'boolean' &&
    typeof q.cruise === 'boolean' &&
    typeof q.moving === 'boolean'
  );
}

// Keep raw samples separate from the model used by the camera. Only the former
// are eligible for interaction checks. Source time is relative to this driver.
export function acceptDrive(peer, input, time) {
  if (!input || typeof input !== 'object') return false;
  const q = { ...input, walk: 0, dragon: -1, flying: false, armed: false };
  if (!validDrive(q)) return false;
  const prev = peer.pending;
  let ride = peer.ride;
  if (ride && q.vehicle === prev.vehicle && q.at <= prev.at && time - peer.received < 0.55) return false;
  const reset =
    !ride ||
    q.vehicle !== prev.vehicle ||
    hypot(q.x - peer.pose.x, q.y - peer.pose.y, q.z - peer.pose.z) > 12;
  if (reset || time - peer.received > 0.55 || abs(q.at - ride.clock) > 0.55) {
    ride = peer.ride = { clock: q.at - cushion, model: { ...q }, future: [], rate: 1, horizon };
    if (reset) {
      Object.assign(peer.pose, {
        x: q.x,
        y: q.y,
        z: q.z,
        yaw: q.yaw,
        speed: q.speed,
        steer: q.steer,
        vy: q.vy,
      });
    }
  } else {
    // Smooth clock drift slowly. Even when updates arrive in a burst the
    // passenger's clock keeps running continuously at near display speed.
    ride.rate += (clamp(1 + (q.at - ride.clock - cushion) * 0.4, 0.97, 1.03) - ride.rate) * 0.15;
    // Cover uneven render cadence for slow drivers. A healthy stream returns
    // to the usual limit without increasing the normal playback delay.
    const gap = Math.max(time - peer.received, q.at - prev.at);
    ride.horizon = clamp(Math.max(ride.horizon - 0.01, gap * 1.65), horizon, maxHorizon);
    if (ride.future.length === 8) ride.future.shift();
    ride.future.push(q);
  }
  peer.received = time;
  peer.pending = q;
  return true;
}

function simulate(car, until, data) {
  if (!car.moving || until <= car.at) return;
  for (let rest = min(until - car.at, maxHorizon); rest > 0.000001; rest -= 1 / 60) {
    drive(car, min(rest, 1 / 60), car.throttle, car.wheel, car.slide, data, noTraffic, car.cruise);
  }
  car.at = until;
}

// Reconcile at the same instant in the driver's timeline. Preserve the local
// displacement this frame and ease out only the error against that instant.
export function advanceDrive(peer, dt, data) {
  const { ride, pose: a, pending: latest } = peer;
  const start = ride.clock;
  const deadline = latest.at + ride.horizon;
  // Spend the last part of the prediction budget easing to a halt. A driver
  // with a frozen tab cannot drag the passenger beyond the same deadline.
  const tail = clamp(ride.horizon - 0.27, 0.05, 0.13);
  const normal = Math.max(0, deadline - tail - start);
  const step = dt * ride.rate;
  const end =
    step <= normal ? start + step : deadline - (deadline - start - normal) * exp(-(step - normal) / tail);
  ride.clock = end;
  let sample;
  while (ride.future.length && ride.future[0].at <= start) sample = ride.future.shift();
  if (sample) {
    ride.model = { ...sample };
    simulate(ride.model, start, data);
  }
  const car = ride.model;
  const keep = exp(-dt * 10);
  const x = (a.x - car.x) * keep,
    z = (a.z - car.z) * keep,
    y = (a.y - car.y) * keep;
  const yaw = deltaAngle(a.yaw, car.yaw) * keep;
  const steer = (a.steer - car.steer) * keep;
  const speed = (a.speed - car.speed) * keep;
  const vy = (a.vy - car.vy) * keep;
  simulate(car, end, data);
  const pace = clamp((deadline - end) / tail, 0, 1);
  a.x = car.x + x;
  a.z = car.z + z;
  a.y = car.grounded ? floor(a.x, a.z) : car.y + y;
  a.yaw = car.yaw + yaw;
  a.speed = car.speed + speed - (1 - pace) * car.speed * (1 - keep);
  a.steer = car.steer + steer;
  a.vy = car.grounded ? 0 : car.vy + vy;
  a.grounded = car.grounded;
  a.brake = car.brake;
  a.vehicle = car.vehicle;
  a.dragon = -1;
  a.armed = a.flying = a.glide = a.wave = a.cast = a.boost = false;
  return pace > 0.01 && car.moving;
}

export function followCar(p, car) {
  p.x = car.x;
  p.y = car.y;
  p.z = car.z;
  p.yaw = car.yaw;
  p.speed = car.speed || 0;
  p.steer = car.steer || 0;
  p.vy = car.vy || 0;
  p.brake = !!car.brake;
  p.grounded = !!car.grounded;
  p.vehicle = car.vehicle;
}
