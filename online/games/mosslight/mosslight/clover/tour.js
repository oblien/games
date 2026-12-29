import { clamp, spawn } from '../island.js';
import { groundDrive } from '../drive.js';
import { dragonStep, rush } from '../dragon-flight.js';
import { navigatorFor } from './navigation.js';
import { LapTape, ghostAt, recordBook } from './replay.js';
import { height, roadDistance, driveable, shore } from './map.js';
import {
  barriers,
  delta,
  dist,
  tracks,
  stamps,
  traffic,
  deliveries,
  ramps,
  quay,
  keyFor,
  profile,
  destinations,
} from './routes.js';
const { hypot, cos, sin, abs, min, max, exp, atan2 } = Math;
const empty = Object.freeze({});
export const ground = (x, z) =>
  Math.max(x >= 97.31 && x <= 110.52 && Math.abs(z - 7) < 1.65 ? 0.635 : -0.37, height(x, z));
const idle = () => ({
  speed: 0,
  runSpeed: 0,
  autoWheel: 0,
  steer: 0,
  vy: 0,
  brake: false,
  grounded: true,
  flying: false,
  landing: false,
  dragon: -1,
  boost: 0,
  cooldown: 0,
  glide: false,
  bank: 0,
  wingSpeed: 0,
  sprinting: false,
});
const parked = (q) => ({
  x: q.x,
  z: q.z,
  y: height(q.x, q.z),
  yaw: q.yaw,
  speed: 0,
  steer: 0,
  grounded: true,
});
const dot = (p, t) => sin(t.yaw) * (p.x - t.x) - cos(t.yaw) * (p.z - t.z);
const across = (p, t) => cos(t.yaw) * (p.x - t.x) + sin(t.yaw) * (p.z - t.z);
function nearest(p) {
  let best,
    score = Infinity;
  for (const [index, line] of tracks.entries()) {
    const q = line.project(p);
    if (q.error < score) {
      score = q.error;
      best = { line, index, ...q };
    }
  }
  return best;
}

// No timers or browser APIs here. Seconds are measured on fixed 60 Hz ticks
// so steering, drift rewards and the race clock agree at all display rates.
export class Tour {
  phase = 'roam';
  course = 0;
  elapsed = 0;
  time = 0;
  lap = 1;
  laps = 1;
  next = 0;
  fuel = 1;
  cruise = false;
  charge = '';
  boosting = false;
  lastBoost = -5;
  lastHorn = -5;
  lastHit = -5;
  lastGate = -5;
  lastMiss = -5;
  startIn = 0;
  jumpHeld = false;
  grace = 0;
  buffered = 0;
  coast = 0;
  task = -1;
  stop = 0;
  nav = null;
  directions = navigatorFor(this);
  ghost = null;
  split = null;
  get savedRun() {
    const o = this.options;
    const id = keyFor(o.course, o.laps, o.pro);
    return this.records.read(id, o.best[id], o.laps);
  }
  passenger = null;
  rider = null;
  region = { height: ground, blocked: (x, z, p) => hypot(x, z) > 125 || this.blocked(x, z, p, 0.88) };
  nearby = () => [];
  emit = () => {};
  constructor(options = profile(), seat = 0, records = recordBook()) {
    this.options = options;
    this.records = records;
    const spot = tracks[0].at(-4.6 * Math.floor(seat / 2), seat === 0 ? 0 : seat % 2 ? 2.45 : -1.9);
    this.p = { ...spawn(), ...spot, ...idle(), vehicle: 0, y: height(spot.x, spot.z), slip: spot.yaw };
    this.car = parked(this.p);
    this.unlocked = new Set(options.found);
    this.drivers = traffic(null, options.skin);
    this.driveMode = { height, paved: true, power: 12, cap: 18 };
  }
  get ride() {
    return this.p;
  }
  get race() {
    return this.phase !== 'roam';
  }
  get driving() {
    return this.p.vehicle === 0;
  }
  get line() {
    return tracks[this.course];
  }
  get job() {
    return deliveries[this.task];
  }
  get target() {
    return this.race ? this.line.gates[this.next] : (this.job?.stops[this.stop] ?? this.nav);
  }
  get trackMetres() {
    const start = this.next * this.line.spacing;
    return this.line.project(this.p, start, start + this.line.spacing).m;
  }
  get place() {
    if (!this.race) return 0;
    if (this.ghost)
      return this.elapsed <= this.ghost.time && (this.phase === 'result' || this.split <= 0) ? 1 : 2;
    const progress = this.trackMetres + (this.lap - 1) * this.line.total;
    return (
      1 +
      this.drivers.filter((d) =>
        this.phase === 'result'
          ? d.finish > 0 && d.finish < this.elapsed
          : d.finish > 0 || d.travel > progress,
      ).length
    );
  }
  get atFerry() {
    return (
      !this.race &&
      ((this.p.x > 96 && this.p.x < 111.5 && Math.abs(this.p.z - 7) < 3.3) || dist(this.p, quay) < 4.1) &&
      this.p.grounded
    );
  }
  setObstacles(items) {
    this.nearby = barriers(items);
  }
  blocked(x, z, p, radius) {
    for (const o of this.nearby(x, z)) {
      if (p.y > o.top) continue;
      const d = (x - o.x) ** 2 + (z - o.z) ** 2;
      if (d < (radius + o.r) ** 2 && d < (p.x - o.x) ** 2 + (p.z - o.z) ** 2) return true;
    }
    return false;
  }
  snap(point) {
    this.charge = '';
    Object.assign(this.p, idle(), {
      x: point.x,
      z: point.z,
      y: height(point.x, point.z),
      yaw: point.yaw,
      slip: point.yaw,
      vehicle: 0,
    });
    this.cruise = this.boosting = false;
    this.jumpHeld = false;
    if (!this.race) this.car = parked(this.p);
    this.emit('camera');
  }
  begin(course = this.options.course, laps = this.options.laps, pro = this.options.pro, trial = false) {
    if (this.passenger || this.rider || !tracks[course]) return false;
    const id = keyFor(course, laps, pro);
    const ghost = trial ? this.records.read(id, this.options.best[id], laps) : null;
    if (trial && !ghost) return false;
    this.ghost = ghost;
    this.split = null;
    if (!this.race) this.returnSpot = { ...this.p };
    this.course = course;
    this.laps = laps === 2 ? 2 : 1;
    this.pro = !!pro;
    this.lap = 1;
    this.elapsed = this.next = 0;
    this.phase = 'countdown';
    this.startIn = 3;
    this.personalBest = false;
    this.fuel = 1;
    this.lastBoost = this.lastHorn = this.lastHit = this.lastGate = this.lastMiss = -5;
    this.drivers = this.ghost ? [] : traffic(course, this.options.skin, this.time);
    this.snap(this.line.at(0, -1.59));
    this.tape = new LapTape(this.p, this.options.skin);
    this.echo = this.ghost ? ghostAt(this.ghost, 0) : null;
    this.emit('tick');
    return true;
  }
  roam() {
    if (!this.race) return;
    const saved = this.returnSpot;
    this.ghost = this.echo = this.tape = this.split = null;
    this.phase = 'roam';
    this.charge = '';
    this.elapsed = this.next = this.startIn = 0;
    this.lap = this.laps = this.fuel = 1;
    this.cruise = this.boosting = false;
    this.drivers = traffic(null, this.options.skin, this.time);
    Object.assign(this.p, saved, { speed: 0, steer: 0, brake: false, slip: saved.yaw });
    if (this.driving) {
      this.p.y = height(this.p.x, this.p.z);
      this.p.grounded = true;
      this.p.vy = 0;
    }
    this.emit('camera');
  }
  reset() {
    if (this.phase === 'countdown' || this.phase === 'result' || this.passenger) return;
    if (this.race) this.snap(this.line.at(this.next * this.line.spacing + 1));
    else {
      const { line, m } = nearest(this.p);
      this.snap(line.at(m));
    }
    this.emit('reset');
  }
  cruiseOn() {
    if (!this.driving || (this.pro && this.race)) return false;
    if (!this.race && !this.target) {
      const { line, index, m, error } = nearest(this.p);
      if (error > 8 ** 2) return false;
      this.course = index;
      this.m = m;
      this.direction = cos(this.p.yaw - line.at(m).yaw) >= 0 ? 1 : -1;
    }
    this.cruise = true;
    return true;
  }
  park() {
    if (this.race || !this.driving || !this.p.grounded) return false;
    const p = this.p;
    this.car = parked(p);
    this.charge = '';
    for (const side of [-1.77, 1.77, -2.62, 2.62]) {
      const x = p.x + cos(p.yaw) * side,
        z = p.z + sin(p.yaw) * side;
      if (shore(x, z) > 0.5 && !this.blocked(x, z, p, 0.32)) {
        p.x = x;
        p.z = z;
        break;
      }
    }
    this.cruise = this.boosting = false;
    Object.assign(p, idle(), { vehicle: -1, y: ground(p.x, p.z) });
    this.emit('park');
    return true;
  }
  board() {
    if (this.race || this.passenger || this.driving) return;
    this.snap(this.car);
    this.emit('board');
  }
  fly(dragon = -1) {
    if (this.race || this.passenger || this.rider) return;
    if (this.driving && !this.park()) return;
    const p = this.p;
    if (p.flying && p.dragon === dragon) {
      p.landing = !p.landing;
      if (!p.landing) p.flightHeight = p.y + 6;
      return;
    }
    Object.assign(p, {
      dragon,
      flying: true,
      landing: false,
      grounded: false,
      vy: 2.4,
      wingSpeed: 0,
      bank: 0,
      glide: false,
      flightHeight: max(p.y, ground(p.x, p.z) + (dragon >= 0 ? 11 : 8)),
      boost: 0,
      cooldown: 0,
    });
    this.emit('fly');
  }
  dash() {
    const p = this.p;
    if (!p.flying || p.landing || p.cooldown > 0) return;
    if (p.dragon >= 0) rush(p);
    else {
      p.boost = 0.72;
      p.cooldown = 2.24;
    }
    this.emit('dash');
  }
  horn() {
    if (this.time - this.lastHorn < 0.44) return;
    this.lastHorn = this.time;
    this.emit('beep');
    const ducks = deliveries[1].stops;
    if (
      !this.race &&
      ((this.task === 1 && (this.stop > 0 || dist(this.p, ducks[0]) < 18)) ||
        (this.options.done.includes(1) && dist(this.p, ducks[3]) < 18))
    )
      this.emit('quack');
    const best = this.drivers.slice().sort((a, b) => dist(a.pose, this.p) - dist(b.pose, this.p))[0];
    if (best && dist(best.pose, this.p) < 44) best.reply = this.time + 0.41;
  }
  travel(i) {
    if (this.race || this.passenger || this.rider || !destinations[i]) return;
    this.snap(destinations[i]);
  }
  startJob(id) {
    if (this.race || this.passenger || this.rider) return;
    this.cruise = false;
    this.task = deliveries[id] ? id : -1;
    this.stop = 0;
    this.nav = null;
    if (!this.job) return;
    if (this.job.flight) {
      // Park on the right so the driver takes off on the ring centre line.
      this.snap({ ...destinations[0], x: destinations[0].x + 1.77 });
      this.fly(this.options.dragon);
      this.p.flightHeight = 12;
    } else if (!this.driving) this.board();
    this.emit('job');
  }
  explore() {
    const p = this.p;
    if (p.y - ground(p.x, p.z) < 2.4) {
      for (const token of stamps) {
        if (!this.unlocked.has(token.id) && dist(token, p) < 2.28) {
          this.unlocked.add(token.id);
          this.options.found = [...this.unlocked];
          this.fuel = 1;
          this.emit('collect');
        }
      }
    }
    const t = this.target;
    if (!t) return;
    if (this.job?.flight) {
      if (p.dragon < 0 || !p.flying || hypot(p.x - t.x, p.y + 2 - t.y, p.z - t.z) > 5.25) return;
    } else if (dist(t, p) > 4.4 || p.y - ground(p.x, p.z) > 2.6) return;
    if (!this.job) {
      this.nav = null;
      this.cruise = false;
      this.emit('arrive');
    } else if (++this.stop === this.job.stops.length) {
      if (!this.options.done.includes(this.task)) this.options.done.push(this.task);
      this.task = -1;
      this.stop = 0;
      this.cruise = false;
      this.fuel = 1;
      this.emit('delivered');
    } else this.emit('pickup');
  }
  bots(dt) {
    this.drivers.forEach((d, i) => {
      const { line } = d;
      const bend = abs(delta(line.at(d.travel).yaw, line.at(d.travel + 10).yaw));
      const target = d.finish
        ? 0
        : this.race
          ? ((this.pro ? 19.36 : 18.93) - 1.21 * i) *
            (1 - 0.29 * min(1, bend)) *
            (1 + 0.07 * sin(this.elapsed * 0.86 + i * 4))
          : 3.05 + i * 0.88;
      d.speed += clamp(target - d.speed, -8 * dt, (10.65 - i * 0.42) * dt);
      const before = d.travel;
      d.travel += d.speed * dt;
      const finish = line.total * this.laps;
      if (this.race && !d.finish && d.travel >= finish && d.speed > 0)
        d.finish = this.elapsed + clamp((finish - before) / d.speed, 0, dt);
      if (this.time - d.stream.frames.at(-1).time >= 1 / 12 - 1e-6) {
        // Make room for a passing car or pedestrian. Hold the chosen side
        // through a pass so two drivers never weave toward the same gap.
        const centre = line.at(d.travel);
        const along = dot(this.p, centre),
          side = across(this.p, centre);
        const close = along > -6 && along < 7 && abs(side) < 5 && !this.p.flying;
        const preferred = d.lane + sin(d.travel * 0.12 + i) * 0.44;
        let lane = preferred;
        if (close) {
          if (!d.yieldTo) {
            const dir = d.offset > side ? 1 : -1;
            d.yieldTo = abs(side + dir * 2.48) > 3.65 ? -dir : dir;
          }
          const dir = d.yieldTo;
          const target = (this.driving ? 2.48 : 1.65) - dir * (preferred - side);
          lane += dir * max(0, target) * clamp((7 - abs(along)) / 3, 0, 1);
        } else d.yieldTo = 0;
        const shift = clamp(clamp(lane, -3.48, 3.48) - d.offset, -0.43, 0.43);
        d.offset += shift;
        const pos = line.at(d.travel, d.offset);
        pos.yaw += clamp((shift * 5) / max(4, d.speed), -0.25, 0.25);
        d.stream.push({
          ...pos,
          time: this.time,
          speed: d.speed,
          steer: delta(pos.yaw, line.at(d.travel + 3).yaw) * 1.25,
        });
      }
      d.pose = d.stream.sample(this.time - 0.09);
      if (d.reply && this.time >= d.reply && this.time - dt < d.reply) this.emit('reply');
    });
  }
  walker(dt, c) {
    const p = this.p,
      sprint = !!c.boost;
    const x = c.x || 0,
      z = c.z || 0,
      yaw = c.yaw ?? p.yaw;
    const len = max(1, hypot(x, z));
    const dx = (x * cos(yaw) - z * sin(yaw)) / len,
      dz = (z * cos(yaw) + x * sin(yaw)) / len;
    if (p.dragon >= 0) {
      dragonStep(p, dx, dz, dt, c.vertical || 0, empty, this.region);
      if (!p.flying) {
        p.dragon = -1;
        this.emit('land');
      }
      return;
    }
    const jump = !!c.jump;
    if (p.flying) {
      p.boost = max(0, p.boost - dt);
      p.cooldown = max(0, p.cooldown - dt);
      if (c.vertical > 0) p.landing = false;
    } else {
      this.grace = p.grounded ? 0.106 : max(0, this.grace - dt);
      this.buffered = jump && !this.jumpHeld ? 0.12 : max(0, this.buffered - dt);
      if (this.grace > 0 && this.buffered > 0) {
        this.grace = this.buffered = 0;
        p.vy = 8.1;
        p.grounded = false;
        this.emit('jump');
      }
    }
    this.jumpHeld = jump;
    const moving = hypot(dx, dz) > 0.07;
    p.sprinting = sprint && moving && p.grounded;
    const speed = p.flying ? (p.boost > 0 ? 24 : 12.5) : p.sprinting ? 10.6 : 6.15;
    p.runSpeed += (Number(moving) * speed - p.runSpeed) * (1 - exp(-dt * (moving ? 12 : 19)));
    const angle = moving ? atan2(dx, -dz) : p.yaw;
    const turn = delta(p.yaw, angle);
    p.yaw += turn * (1 - exp(-dt * (p.flying ? 7 : 16)));
    p.bank += ((p.flying ? clamp(-turn, -0.59, 0.59) : 0) - p.bank) * min(1, dt * 8);
    const action = p.flying && p.boost > 0 && !moving;
    const amount = dt * (action ? 24 : p.runSpeed * min(1, hypot(dx, dz)));
    const direction = action ? yaw : angle;
    const move = (x, z) => {
      if (hypot(x, z) > 125 || this.blocked(x, z, p, 0.27)) return;
      if (!p.flying && dist(this.car, { x, z }) < 1.17 && dist(this.car, { x, z }) < dist(this.car, p))
        return;
      p.x = x;
      p.z = z;
    };
    if (amount > 0.0001) {
      move(p.x + sin(direction) * amount, p.z);
      move(p.x, p.z - cos(direction) * amount);
      p.walk += amount;
    }
    const y = ground(p.x, p.z);
    if (p.flying) {
      p.flightHeight = clamp(p.landing ? y : p.flightHeight + (c.vertical || 0) * 13 * dt, y, 41);
      p.vy += (clamp((p.flightHeight - p.y) * 4.1, -13, 15) - p.vy) * (1 - exp(-dt * 11));
      p.y = max(y, p.y + p.vy * dt);
      if ((p.landing || c.vertical < 0) && p.y < y + 0.14) {
        Object.assign(p, idle(), { y });
        this.emit('land');
      }
      return;
    }
    p.glide = jump && p.vy < -2.9 && !p.grounded;
    p.vy = max(p.glide ? -3.2 : -27, p.vy - dt * (jump && p.vy > 0 ? 20 : 27));
    p.y += p.vy * dt;
    p.grounded = p.y <= y + (p.grounded ? 0.28 : 0);
    if (p.grounded) {
      p.vy = 0;
      p.y = y;
      p.glide = false;
    }
  }
  assist(dt, guidance) {
    const { p, line } = this;
    let m,
      direction = 1;
    if (guidance) m = 0;
    else if (this.race) m = this.trackMetres;
    else {
      const current = line.project(p);
      if (current.error > 9 ** 2) {
        this.cruise = false;
        return;
      }
      this.m = m = current.m;
      direction = this.direction;
    }
    const aim = guidance?.next ?? line.at(m + clamp(p.speed * 0.51, 4.6, 12) * direction);
    const angle = delta(p.yaw, atan2(aim.x - p.x, p.z - aim.z));
    if (abs(angle) > 1.24 && !this.cruise) return;
    const rate = clamp(angle * 4.85, -2.62, 2.62);
    p.yaw += rate * dt * min(1, p.speed * 0.44);
    // Slip is still integrated by the same axle model as manual steering.
    p.autoWheel = rate * 0.41;
  }
  engine(dt, c) {
    const p = this.p;
    let steer = clamp(c.x || 0, -1, 1);
    const slide = !!c.slide;
    if (abs(steer) > 0.08 || c.z > 0 || slide) this.cruise = false;
    const route = this.cruise && !this.race ? this.directions() : null;
    let throttle = this.cruise ? 1 : clamp(-(c.z || 0), -1, 1);
    if (route && !c.boost && !c.z) {
      const aim = route.next;
      const turn = abs(delta(p.yaw, atan2(aim.x - p.x, p.z - aim.z)));
      const desired = min(clamp(14.5 - turn * 10, 3.8, 14), clamp(route.distance * 0.75, 3.3, 14));
      throttle = clamp((desired - p.speed) * 0.42 + 0.24, -0.58, 1);
    }
    if (abs(steer) < 0.065) steer = 0;
    p.steer += (steer - p.steer) * (1 - exp(-dt * 12.7));
    p.brake = slide || throttle * Math.sign(p.speed) < 0;
    this.boosting = !!(
      c.boost &&
      throttle > 0 &&
      !slide &&
      this.fuel > 0.002 &&
      (this.boosting || this.fuel > 0.22) &&
      p.speed > 1
    );
    this.charge = '';
    if (this.boosting) {
      this.fuel = max(0, this.fuel - dt * 0.42);
      this.lastBoost = this.time;
    } else if (this.fuel < 1) {
      if (p.grounded && slide && p.speed > 5 && abs(delta(p.slip, p.yaw)) > 0.15) this.charge = 'Drift';
      else if (
        p.grounded &&
        p.speed > 8 &&
        throttle > 0 &&
        this.race &&
        this.drivers.some(({ pose: q }) => {
          const gap = -dot(p, q);
          return (
            q.speed > 8 && gap > 2.6 && gap < 12 && abs(across(p, q)) < 2.25 && cos(p.yaw - q.yaw) > 0.87
          );
        })
      )
        this.charge = 'Draft';
      const rate =
        this.charge === 'Drift' ? 0.43 : this.charge ? 0.265 : this.time - this.lastBoost > 1.3 ? 0.105 : 0;
      this.fuel = min(1, this.fuel + dt * rate);
    }
    const wasGrounded = p.grounded;
    p.autoWheel = 0;
    if (wasGrounded) {
      const road = this.driveMode;
      const dirt = clamp((roadDistance(p.x, p.z) - 4.5) / 2.3, 0, 1);
      road.paved = dirt < 0.63;
      road.power = this.boosting ? 24 : 12.5;
      road.cap = (this.boosting ? 24.7 : 17.1) * (1 - 0.42 * dirt);
      if (
        (this.cruise || (this.race && !this.pro)) &&
        !steer &&
        !slide &&
        (route || throttle > 0) &&
        p.speed > 0.6 &&
        abs(p.steer) < 0.23
      )
        this.assist(dt, route);
      groundDrive(p, dt, throttle, steer, slide, false, null, road);
    } else p.yaw += p.steer * 0.68 * dt;

    const x = p.x + sin(p.slip) * p.speed * dt,
      z = p.z - cos(p.slip) * p.speed * dt;
    let hit = !driveable(x, z);
    if (!hit) {
      for (const o of this.nearby(x, z)) {
        if (p.y > o.top) continue;
        const a = sin(p.yaw),
          b = cos(p.yaw);
        const gap = (u, v) =>
          max(0, abs(u * b + v * a) - 0.44) ** 2 + max(0, abs(u * a - v * b) - 1.07) ** 2;
        const next = gap(o.x - x, o.z - z);
        if (next < (o.r + 0.32) ** 2 && next < gap(o.x - p.x, o.z - p.z)) {
          hit = true;
          break;
        }
      }
    }
    if (hit) {
      if (route) {
        this.cruise = false;
        this.emit('blocked');
      }
      if (this.time - this.lastHit > 0.72 && abs(p.speed) > 2) {
        this.lastHit = this.time;
        this.emit('thud');
      }
      p.speed *= -0.14;
      p.slip = p.yaw;
    } else {
      p.x = x;
      p.z = z;
    }
    const y = height(p.x, p.z);
    if (wasGrounded) {
      p.y = y;
      p.vy = 0;
      if (!this.race && p.speed > 9 && this.time > this.coast) {
        for (const ramp of ramps)
          if (abs(across(p, ramp)) < 2.1 && abs(dot(p, ramp)) < 1.16) {
            p.vy = 8.2;
            p.grounded = false;
            this.coast = this.time + 1.35;
            this.emit('launch');
            break;
          }
      }
    } else {
      p.y += dt * (p.vy - 10.5 * dt);
      p.vy -= 21 * dt;
      if (p.y < y) {
        p.y = y;
        p.grounded = true;
        p.vy = 0;
        p.speed *= 1 - min(0.4, 0.45 * delta(p.slip, p.yaw) ** 2);
        this.fuel = min(1, this.fuel + 0.23);
        this.emit('landing');
      }
    }
  }
  score(dt, old) {
    const t = this.target,
      after = dot(this.p, t),
      before = dot(old, t);
    if (before > 0 || after < 0 || after <= before) return;
    const fraction = clamp(-before / (after - before), 0, 1);
    const left = across(old, t);
    if (abs(left + (across(this.p, t) - left) * fraction) > 5.11) {
      if (this.time - this.lastMiss > 2.4 && dist(this.p, t) < 26) {
        this.lastMiss = this.time;
        this.emit('miss');
      }
      return;
    }
    this.lastGate = this.time;
    const crossing = this.elapsed - dt * (1 - fraction);
    this.tape.gates.push(crossing);
    if (this.ghost) this.split = crossing - this.ghost.gates[this.tape.gates.length - 1];
    this.fuel = min(1, this.fuel + 0.117);
    if (this.next < 9) {
      this.next++;
      this.emit('gate');
      return;
    }
    if (this.lap < this.laps) {
      this.lap++;
      this.next = 0;
      this.emit('lap');
      return;
    }
    this.elapsed -= dt * (1 - fraction);
    this.phase = 'result';
    this.charge = '';
    this.cruise = this.boosting = false;
    const k = keyFor(this.course, this.laps, this.pro);
    this.personalBest = !this.options.best[k] || this.elapsed < this.options.best[k];
    if (this.personalBest) {
      this.options.best[k] = this.elapsed;
      this.records.store(k, this.tape.finish(this.p, this.elapsed));
    }
    if (!this.ghost && this.place === 1 && !this.options.wins.includes(this.course))
      this.options.wins.push(this.course);
    this.emit('finish');
  }
  step(dt, c = empty) {
    if (this.phase === 'result') return;
    if (this.phase === 'countdown') {
      const prev = Math.ceil(this.startIn);
      this.startIn = max(0, this.startIn - dt);
      if (this.startIn < 0.00001) {
        this.startIn = 0;
        this.phase = 'racing';
        this.emit('go');
      } else if (Math.ceil(this.startIn) < prev) this.emit('tick');
      return;
    }
    this.time += dt;
    this.bots(dt);
    if (this.passenger) return;
    const old = this.race ? { x: this.p.x, z: this.p.z } : null;
    if (this.driving) this.engine(dt, c);
    else this.walker(dt, c);
    if (this.race) {
      this.elapsed += dt;
      this.tape.add(this.p);
      this.score(dt, old);
      if (this.ghost) this.echo = ghostAt(this.ghost, this.elapsed);
    } else this.explore();
  }
}
