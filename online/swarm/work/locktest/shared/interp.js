// Smooth motion from sparse updates, prediction helpers and movement checks for the host.

const TURN = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
/** Shortest way from angle a to b */
export const angleDelta = (a, b) => {
  const d = (b - a) % TURN;
  return d > Math.PI ? d - TURN : d < -Math.PI ? d + TURN : d;
};
export const lerpAngle = (a, b, t) => a + angleDelta(a, b) * t;
/** Frame-rate independent smoothing. speed 10 closes most of the gap in a quarter second. */
export const follow = (value, target, speed, dt) => target + (value - target) * Math.exp(-speed * dt);
export const followAngle = (value, target, speed, dt) => value + angleDelta(value, target) * (1 - Math.exp(-speed * dt));

/**
 * Buffer snapshots and read a smooth in-between state.
 *
 * const units = createInterpolator({ yaw: 'angle' });
 * onSnapshot: (d, info) => { if (info.reset) units.reset(); units.push(info.time, d.units.map((u) => [u.id, u])); }
 * every frame: for (const [id, u] of units.sample(net.time() - net.delay)) place(id, u);
 *
 * Numbers named x, y, z are linear by default. Everything else steps unless listed in kinds.
 * @param {Record<string,'linear'|'angle'|'step'>} kinds
 * @param {{extrapolate?:number, snap?:number, size?:number}} options
 *   extrapolate: ms to continue past the newest snapshot. snap: a jump longer than this is a teleport, not a slide.
 */
export function createInterpolator(kinds = {}, { extrapolate = 120, snap = 6, size = 24 } = {}) {
  const kind = { x: 'linear', y: 'linear', z: 'linear', ...kinds };
  const smooth = Object.keys(kind).filter((k) => kind[k] !== 'step');
  /** @type {{time:number, rows:Map<any, any>}[]} */
  let buffer = [];
  const out = new Map();
  function far(a, b) {
    const dx = (b.x ?? 0) - (a.x ?? 0), dy = (b.y ?? 0) - (a.y ?? 0), dz = (b.z ?? 0) - (a.z ?? 0);
    return dx * dx + dy * dy + dz * dz > snap * snap;
  }
  return {
    push(time, rows) {
      if (buffer.length && time <= buffer.at(-1).time) return;
      buffer.push({ time, rows: rows instanceof Map ? rows : new Map(rows) });
      if (buffer.length > size) buffer.shift();
    },
    /** @returns {Map<any, any>} reused between calls, do not keep it */
    sample(time) {
      const n = buffer.length;
      if (!n) {
        out.clear();
        return out;
      }
      let i = n - 1;
      while (i > 0 && buffer[i].time > time) i--;
      const a = buffer[i], b = buffer[i + 1];
      for (const id of out.keys()) if (!a.rows.has(id)) out.delete(id);
      const last = buffer[i - 1];
      for (const [id, from] of a.rows) {
        let view = out.get(id);
        if (!view) out.set(id, (view = {}));
        Object.assign(view, from);
        const to = b?.rows.get(id);
        if (to && time > a.time) {
          const t = clamp((time - a.time) / (b.time - a.time), 0, 1);
          if (far(from, to)) {
            if (t > 0.5) Object.assign(view, to);
            continue;
          }
          for (const key of smooth) if (typeof from[key] === 'number' && typeof to[key] === 'number') view[key] = kind[key] === 'angle' ? lerpAngle(from[key], to[key], t) : lerp(from[key], to[key], t);
        } else if (!b && last && time > a.time) {
          const before = last.rows.get(id);
          if (!before || far(before, from)) continue;
          const t = Math.min(time - a.time, extrapolate) / (a.time - last.time);
          for (const key of smooth) if (typeof from[key] === 'number' && typeof before[key] === 'number') view[key] = kind[key] === 'angle' ? from[key] + angleDelta(before[key], from[key]) * t : from[key] + (from[key] - before[key]) * t;
        }
      }
      return out;
    },
    /** Newest raw row of one entity */
    latest: (id) => buffer.at(-1)?.rows.get(id),
    get newest() {
      return buffer.at(-1)?.time ?? 0;
    },
    reset() {
      buffer = [];
      out.clear();
    },
  };
}

/**
 * Your own avatar: move it locally at once, then pull it gently to what the host says.
 *
 * const mine = createSelf();
 * every frame:  move(pos, input, dt); mine.record(now, pos);
 * on snapshot:  const fix = mine.correct(hostPos, now, net.rtt + 1000 / 15); pos.x += fix.x; pos.y += fix.y; pos.z += fix.z;
 */
export function createSelf({ ignore = 0.08, snap = 4, gain = 0.2 } = {}) {
  let trail = [];
  return {
    record(now, { x = 0, y = 0, z = 0 }) {
      trail.push([now, x, y, z]);
      if (trail.length > 180) trail.shift();
    },
    /** lag: ms between sending an input and seeing its result */
    correct(host, now, lag) {
      const time = now - lag;
      let row = trail[0];
      for (let i = trail.length - 1; i >= 0; i--)
        if (trail[i][0] <= time) {
          row = trail[i];
          break;
        }
      if (!row) return { x: 0, y: 0, z: 0, snapped: false };
      const x = (host.x ?? 0) - row[1], y = (host.y ?? 0) - row[2], z = (host.z ?? 0) - row[3];
      const error = Math.hypot(x, y, z);
      if (error < ignore) return { x: 0, y: 0, z: 0, snapped: false };
      const k = error > snap ? 1 : gain;
      for (const r of trail) {
        r[1] += x * k;
        r[2] += y * k;
        r[3] += z * k;
      }
      return { x: x * k, y: y * k, z: z * k, snapped: k === 1 };
    },
    reset() {
      trail = [];
    },
  };
}

/**
 * Host check for players who report their own position (crisp at 15 updates per second).
 * Keeps an allowance that refills at maxSpeed, so bursts after a network hiccup are fine and speed hacks are not.
 *
 * const guard = createMoveGuard({ maxSpeed: 7 });
 * input(state, seat, raw) { const p = guard(state.guards[seat.id] ??= {}, state.pos[seat.id], raw, ctx.time); ... }
 * Call guard.allow(memory, meters) after a dash, a jump pad or a teleport.
 */
export function createMoveGuard({ maxSpeed, burst = 0.6, axes = ['x', 'z'] }) {
  const guard = (memory, from, to, time) => {
    const max = maxSpeed * burst;
    memory.left = Math.min(max + (memory.extra ?? 0), (memory.left ?? max) + ((time - (memory.at ?? time)) / 1000) * maxSpeed);
    memory.at = time;
    const delta = axes.map((k) => (Number.isFinite(to?.[k]) ? to[k] - from[k] : 0));
    const length = Math.hypot(...delta);
    const scale = length > memory.left ? memory.left / length : 1;
    memory.left -= length * scale;
    memory.extra = Math.max(0, (memory.extra ?? 0) - length * scale);
    const next = { ...from };
    axes.forEach((k, i) => (next[k] = from[k] + delta[i] * scale));
    return { ...next, corrected: scale < 0.999 };
  };
  guard.allow = (memory, distance) => {
    memory.extra = (memory.extra ?? 0) + distance;
    memory.left = (memory.left ?? maxSpeed * burst) + distance;
  };
  return guard;
}

/**
 * Host-side rewind for fair hits: keep a short history of target positions and test a shot against
 * what the shooter saw. history.record(time, rows) every step, history.at(time) → Map of rows.
 */
export function createHistory({ keepMs = 600 } = {}) {
  let rows = [];
  return {
    record(time, entries) {
      rows.push({ time, map: new Map(entries) });
      while (rows.length && time - rows[0].time > keepMs) rows.shift();
    },
    /** time is clamped to the kept window, so nobody can claim to have shot at an ancient position */
    at(time) {
      if (!rows.length) return new Map();
      for (let i = rows.length - 1; i > 0; i--) {
        const a = rows[i - 1], b = rows[i];
        if (time >= b.time) return b.map;
        if (time >= a.time) {
          const t = (time - a.time) / (b.time - a.time), out = new Map();
          for (const [id, p] of b.map) {
            const q = a.map.get(id);
            out.set(id, q ? { ...p, x: lerp(q.x, p.x, t), y: lerp(q.y ?? 0, p.y ?? 0, t), z: lerp(q.z ?? 0, p.z ?? 0, t) } : p);
          }
          return out;
        }
      }
      return rows[0].map;
    },
    reset() {
      rows = [];
    },
  };
}
