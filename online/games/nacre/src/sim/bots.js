// Bots play through the same wishes and the same button as people. They see the others late, aim badly and change their mind.
// skill 0 to 1: reaction 0.47 to 0.2 s, aim error 18 to 5 degrees, slower or faster decisions, more or fewer slips.
import { FISH, RAM, CLAM, NEST, SHARK, GIANT } from '../tune.js';
import { DAY, NIGHT, DUSK, alive, pearlAt, ranking } from './world.js';
import { clamp, lerp, wrap } from './reef.js';

const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const P = { x: 0, y: 0, z: 0 }, Q = { x: 0, y: 0, z: 0 };
export const newMind = (w, f) => ({ goal: 'idle', at: -1, think: w.rng() * 0.5, noise: 0, ny: 0, np: 0, want: 2 + w.rng.int(0, 2), nerve: w.rng.range(0.35, 1), reach: 1.2, lift: 0, look: 0, had: 0, spot: 0, probe: 0, still: 0, sx: 0, sy: 0, sz: 0, orbit: w.rng() * 6.28, fear: 0 });
/** What this bot believes about somebody: where they were a moment ago. */
function seen(w, f, i) {
  const lag = Math.round(lerp(14, 6, f.skill)), row = w.trail[Math.max(0, w.trail.length - 1 - lag)];
  return row?.[i] ?? w.fish[i];
}

export function think(w, f, dt) {
  const m = (f.mind ??= newMind(w, f));
  m.noise -= dt; m.think -= dt; m.probe -= dt; m.lift = Math.max(0, m.lift - dt); m.fear = Math.max(0, m.fear - dt);
  if (m.noise <= 0) { const s = lerp(0.32, 0.08, f.skill); m.ny = w.rng.gauss(0, s); m.np = w.rng.gauss(0, s * 0.7); m.noise = w.rng.range(0.2, 0.5); }
  if (f.shark) return hunt(w, f, m, dt);
  const s = w.shark >= 0 && w.phase === NIGHT ? w.fish[w.shark] : null;
  if (s && alive(s) && s.held <= 0) {
    const p = seen(w, f, s.i), d = far(p, f);
    if (d < lerp(2.2, 3.4, f.skill) && f.cover < SHARK.cover && !m.fear && w.rng.chance(0.25)) { m.goal = 'flee'; m.fear = 1.6; m.at = shelterFor(w, f, p); }
    else if (m.goal === 'flee' && d > 3.6) m.think = 0;
  }
  // After every pearl, delivery or tumble a person looks around first. Beginners take a second and a half, good players a blink.
  if (f.bag.length !== m.had || f.held > 0) { m.look = lerp(1.7, 0.2, f.skill) * w.rng.range(0.4, 1.5) * (f.bag.length >= m.want ? 0.4 : 1); m.had = f.bag.length; m.think = Math.min(m.think, 0.1); }
  m.look = Math.max(0, m.look - dt);
  if (m.think <= 0 && !(m.goal === 'flee' && m.fear > 0)) { choose(w, f, m); m.think = lerp(0.9, 0.35, f.skill) * w.rng.range(0.7, 1.4); }
  return act(w, f, m, dt);
}
function shelterFor(w, f, shark) {
  let best = -1, score = -1e9;
  w.layout.covers.forEach((c, i) => { const v = -far(c, f) + far(c, shark) * 0.6; if (v > score) { score = v; best = i; } });
  return best;
}

function choose(w, f, m) {
  let best = 0.2, goal = 'idle', at = -1;
  const take = (g, i, v) => { v += w.rng.gauss(0, lerp(0.7, 0.25, f.skill)); if (v > best) { best = v; goal = g; at = i; } };
  const homeAt = w.layout.nests[f.i], dHome = far(f, homeAt), left = w.rules.day + w.rules.dusk + w.rules.night - w.t;
  if (f.bag.length) {
    const rich = f.bag.length >= m.want || f.bag.includes(3);
    take('home', f.i, (rich ? 5 : 1.2 + f.bag.length * 0.5) - dHome * 0.12 + (left < 5 + dHome / 1.5 ? 9 : 0) + (w.phase === DUSK ? 2 : 0));
  }
  if (w.nests[f.i].alarm > w.t) take('guard', f.i, 4.2 - dHome * 0.4);
  if (f.bag.length < FISH.string) {
    w.clams.forEach((c, i) => {
      if (!c.full || c.shut > w.t + 1.5) return;
      pearlAt(w, i, P);
      const d = far(f, P);
      let crowd = 0;
      for (const o of w.fish) if (alive(o) && o !== f && !o.shark && far(o, P) < d * 0.8) crowd += 0.7;
      take('clam', i, 3.4 - d * 0.55 - crowd);
    });
    const g = w.giant;
    if (g.full || (g.told && g.next - w.t < GIANT.warn)) { pearlAt(w, w.clams.length, P); take('clam', w.clams.length, 5.2 - far(f, P) * 0.35); }
    for (const p of w.loose) if (p.by !== f.i || p.t > 1) take('loose', p.id, 3.9 + p.kind * 0.4 - far(f, p) * 0.9);
  }
  for (const o of w.fish) {
    if (!alive(o) || o.team === f.team) continue;
    const p = seen(w, f, o.i), d = far(f, p);
    if (o.shark) { if (o.held <= 0 && d < 2.2 && f.cool <= 0 && m.nerve > 0.75) take('ram', o.i, 2.4 * m.nerve); continue; }
    if (f.cool < 0.6 && o.safe <= 0) take('ram', o.i, m.nerve * (0.9 + o.bag.length * 1.1 + (o.trap > 0 ? 2 : 0) + (f.by === o.i ? 0.8 : 0)) - d * 0.55);
    const nest = w.nests[o.i], h = w.layout.nests[o.i];
    if (w.rules.rob && nest.n > 4 && nest.angry < w.t && f.bag.length < 3) take('rob', o.i, m.nerve * (1 + Math.min(nest.n, 16) * 0.13) - far(f, h) * 0.45 - (far(p, h) < 2.4 ? 2 : 0));
  }
  if (goal !== m.goal || at !== m.at) { m.want = 2 + w.rng.int(0, 3); m.reach = w.rng.range(lerp(0.6, 1, f.skill), lerp(2.2, 1.55, f.skill)); }
  m.goal = goal; m.at = at;
}

const out = { yaw: 0, pitch: 0, fwd: 1, side: 0, up: 0, sprint: false, press: false };
function act(w, f, m, dt) {
  Object.assign(out, { fwd: 1, side: 0, up: 0, sprint: false, press: false });
  let target = null, stop = 0.12, d;
  if (m.goal === 'home' || m.goal === 'guard') target = w.layout.nests[f.i];
  else if (m.goal === 'clam') {
    const c = m.at === w.clams.length ? w.giant : w.clams[m.at];
    if (!c || (!c.full && !(c.told))) m.think = 0;
    target = pearlAt(w, m.at, P);
    d = far(f, target);
    if (d < 0.9) out.fwd = clamp(d / 0.55, 0.12, 0.75);
  } else if (m.goal === 'loose') { target = w.loose.find((p) => p.id === m.at); if (!target) m.think = 0; }
  else if (m.goal === 'rob') { target = w.layout.nests[m.at]; if (w.nests[m.at].n <= NEST.safe || f.rob > NEST.sting - lerp(0.05, 0.5, f.skill) || f.bag.length >= 4) { m.goal = 'home'; m.think = 1; } }
  else if (m.goal === 'flee') { target = w.layout.covers[m.at]; out.sprint = true; if (target && far(f, target) < 0.25) out.fwd = 0; }
  else if (m.goal === 'ram') {
    const o = w.fish[m.at], p = seen(w, f, m.at);
    if (!alive(o) || (!o.shark && o.bag.length === 0 && f.by !== o.i) || o.safe > 0.4) m.think = 0;
    const lead = 0.15 + 0.25 * f.skill;
    target = { x: p.x + p.vx * lead, y: p.y + p.vy * lead, z: p.z + p.vz * lead };
    d = far(f, target);
    out.sprint = d > 1.1 && f.breath > 0.15;
  }
  if (!target) { m.orbit += dt * 0.3; target = Q; Q.x = Math.cos(m.orbit) * w.S.R * 0.55; Q.z = Math.sin(m.orbit) * w.S.R * 0.55; Q.y = 2.3; }
  d = far(f, target);
  if (m.goal !== 'clam' && m.goal !== 'ram' && m.goal !== 'flee' && d > 2 && f.breath > 0.5) out.sprint = careful(w, f, m);
  if (f.sprinting && f.breath > 0.1 && d > 1.4 && m.goal !== 'clam') out.sprint = careful(w, f, m);
  f.sprinting = out.sprint;
  if (d < stop && (m.goal === 'rob' || m.goal === 'home' || m.goal === 'guard')) out.fwd = 0;
  if (m.look > 0 && m.goal !== 'flee') { out.fwd *= 0.3; out.sprint = false; }
  steer(w, f, m, target, d, dt);
  if (m.goal === 'ram' && f.cool <= 0 && d < m.reach) {
    const c = Math.cos(out.pitch) * Math.cos(f.pitch) * Math.cos(out.yaw - f.yaw) + Math.sin(out.pitch) * Math.sin(f.pitch);
    if (c > 0.75) out.press = true;
  }
  // Somebody comes at me: a good player dashes back, others notice too late.
  if (m.goal !== 'ram' && f.cool <= 0 && f.bag.length && w.tick % 6 === f.i % 6) for (const o of w.fish) {
    if (!alive(o) || o === f || o.shark || o.team === f.team || o.safe > 0) continue;
    const p = seen(w, f, o.i), g = far(p, f);
    if (g < 1.3 && (p.vx * (f.x - p.x) + p.vy * (f.y - p.y) + p.vz * (f.z - p.z)) / (g * (Math.hypot(p.vx, p.vy, p.vz) + 0.1)) > 0.8 && w.rng.chance(0.1 + 0.35 * f.skill)) { m.goal = 'ram'; m.at = o.i; m.think = 0.8; m.reach = 1.4; break; }
  }
  return out;
}
/** Sprinting shuts clams. Good players remember, others sometimes do not. */
function careful(w, f, m) {
  if (w.rng.chance(0.002 + (1 - f.skill) * 0.01)) m.slip = 0.8;
  if ((m.slip = Math.max(0, (m.slip ?? 0) - 1 / 30)) > 0) return true;
  for (let i = 0; i < w.clams.length; i++) if (w.clams[i].full && far(f, pearlAt(w, i, P)) < CLAM.hear * 0.9 && w.clams[i].head < 0) return false;
  return true;
}
function steer(w, f, m, target, d, dt) {
  let x = (target.x - f.x) / (d || 1), y = (target.y - f.y) / (d || 1), z = (target.z - f.z) / (d || 1);
  if (m.probe <= 0) {
    m.probe = 0.13;
    const L = Math.min(1.3, d), free = w.reef.ray(f.x, f.y, f.z, f.x + x * L, f.y + y * L, f.z + z * L, 0.05);
    if (free < L - 0.1) m.lift = 0.35;
    if (Math.hypot(f.x - m.sx, f.y - m.sy, f.z - m.sz) < 0.12 && out.fwd > 0.5) { if (++m.still > 5) { m.lift = 0.9; m.still = 0; m.think = 0; } } else { m.still = 0; m.sx = f.x; m.sy = f.y; m.sz = f.z; }
  }
  if (m.lift > 0) { y += 1.1; const L = Math.hypot(x, y, z); x /= L; y /= L; z /= L; }
  // Whoever has been bitten twice keeps away from the holes. Beginners do not see them.
  if (f.skill > 0.3) for (const h of w.layout.holes) { const g = far(f, h); if (g < 1.3 && g < d) { const k = ((1.3 - g) / 1.3) * 2.2 * f.skill; x += h.nx * k; y += (h.ny + 0.3) * k; z += h.nz * k; const L = Math.hypot(x, y, z) || 1; x /= L; y /= L; z /= L; } }
  const near = clamp(d / 0.6, 0.15, 1); // nobody misses a clam by 18 degrees at arm's length
  out.yaw = wrap(Math.atan2(-x, -z) + m.ny * near);
  out.pitch = clamp(Math.asin(clamp(y, -1, 1)) + m.np * near, -1.25, 1.25);
}

function hunt(w, f, m, dt) {
  Object.assign(out, { fwd: 1, side: 0, up: 0, sprint: false, press: false });
  if (m.think <= 0 || !alive(w.fish[m.at])) {
    m.think = lerp(1.4, 0.7, f.skill);
    let best = -1e9;
    for (const o of w.fish) {
      if (!alive(o) || o === f || o.team === f.team) continue;
      const p = seen(w, f, o.i), v = w.nests[o.i].n * 0.12 + o.bag.length * 0.8 - far(f, p) * 0.7 - (o.cover >= SHARK.cover ? 3 : 0) + w.rng.gauss(0, 0.6);
      if (v > best) { best = v; m.at = o.i; }
    }
  }
  const o = w.fish[m.at], p = o ? seen(w, f, m.at) : f, lead = 0.35 * f.skill, t = { x: p.x + (p.vx ?? 0) * lead, y: p.y + (p.vy ?? 0) * lead, z: p.z + (p.vz ?? 0) * lead }, d = far(f, t);
  if (o && o.cover >= SHARK.cover && d < 1.2) { m.think = Math.min(m.think, 0.2); t.y += 0.8; }
  steer(w, f, m, t, d, dt);
  if (o && f.cool <= 0 && d < lerp(2.8, 2.2, f.skill) && Math.abs(wrap(out.yaw - f.yaw)) < 0.35 && Math.abs(out.pitch - f.pitch) < 0.4 && o.cover < SHARK.cover && w.rng.chance(0.3)) out.press = true;
  return out;
}
