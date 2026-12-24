import THREE from './three.js';
import Sim, { CFG, arrowSpeed } from '../sim.js';
import { comfort } from '../fx/comfort.js';

// Blend the mesh offset linearly. No screen-space lift or sideways bow:
// a straight segment must remain straight from any camera.
export function alignFlight(position, launch) {
  const d = Math.hypot(position.x - launch.origin.x, position.z - launch.origin.z);
  const u = Math.min(1, d / launch.range);
  position.addScaledVector(launch.delta, 1 - u);
  return u >= 1;
}

// Clip the centre ray to a visible archer's collision cylinder. No angular
// search or tracking: the player still needs to lead a moving opponent.
function playerDepth(eye, ray, state, me, limit) {
  const a = ray.x * ray.x + ray.z * ray.z;
  if (a < 1e-6) return limit;
  for (const p of state.players) {
    if (p === me || !p.alive || p.invulnT > 0 || p.dodgeT > 0 ||
        (state.mode === 'team' && me.team === p.team)) continue;
    const dx = p.x - eye.x, dz = p.y - eye.z;
    const mid = (dx * ray.x + dz * ray.z) / a;
    const r2 = (CFG.BODY_R + 0.08) ** 2 - (dx * ray.z - dz * ray.x) ** 2 / a;
    if (r2 < 0) continue;
    const half = Math.sqrt(r2 / a);
    let lo = Math.max(0, mid - half), hi = Math.min(limit, mid + half);
    if (Math.abs(ray.y) > 1e-6) {
      const feet = -eye.y / ray.y, head = (CFG.BODY_H - eye.y) / ray.y;
      lo = Math.max(lo, Math.min(feet, head)); hi = Math.min(hi, Math.max(feet, head));
    } else if (eye.y < 0 || eye.y > CFG.BODY_H) continue;
    if (lo <= hi && lo > 0) limit = lo;
  }
  return limit;
}

const FAR = 90;
const FADE_IN = 0.11, FADE_OUT = 0.16;   // seconds: the charge ring eases in on the draw and out after the shot
const ease = k => k * k * (3 - 2 * k);
export function createShotGuide() {
  const ray = new THREE.Vector3(), target = new THREE.Vector3(), tip = new THREE.Vector3();
  const origin = new THREE.Vector3(), launch = new THREE.Vector3(), p = new THREE.Vector3(), contact = {};
  // aim: the shot that is sent (the sim's own position and draw). shown: the arc on screen (the rendered position and
  // the smooth draw). Both end on the same marked point, so they differ only by a few centimetres of arc.
  const aim = { ax: 0, ay: 0, pitch: 0, speed: 0, time: 0 }, shown = { ax: 0, ay: 0, pitch: 0, speed: 0, time: 0 };
  let dragonGuide = false, ready = false, visible = false, blocked = false;
  let range = 0, power = 0;
  let fade = 0, offX = 0, offY = 0;   // reticle presence 0..1, reticle offset from the centre (px)

  // Launch from x,y (map coordinates) that lands on `target`, including the character's 40 cm forward offset.
  function fit(out, from, x, y, ultimate) {
    const dx = target.x - x, dy = target.z - y;
    const span = Math.hypot(dx, dy), flat = Math.max(0.01, span - 0.4);
    out.ax = dx / (span || 1); out.ay = dy / (span || 1);
    out.pitch = Math.max(-1.3, Math.min(1.3, Sim.solvePitch(out.speed, flat, target.y - CFG.ARROW_Z0, ultimate)));
    out.time = flat / (out.speed * Math.cos(out.pitch));
    from.set(x + out.ax * 0.4, CFG.ARROW_Z0, y + out.ay * 0.4);
  }

  // Cast from the rendered camera. Collision routines take map x,y then
  // height, whereas the renderer uses x,height,z. Resolve the actual
  // launch from the character, including its 40 cm forward offset.
  function solve(camera, x, y, f, bow, surface, state, me) {
    camera.getWorldDirection(ray);
    const eye = camera.position;
    target.copy(eye).addScaledVector(ray, FAR);
    aim.speed = arrowSpeed(f, bow, me?.armed);
    // Sample sliding targets when the arrow would reach their plane.
    // The ray itself stays fixed, so leading a mover is still manual.
    const k = surface(eye.x, eye.z, eye.y, target.x, target.z, target.y, contact, -0.4 / aim.speed, (FAR - 0.4) / aim.speed);
    let depth = k <= 1 ? FAR * k : FAR;
    if (state) depth = playerDepth(eye, ray, state, me, depth);
    // In open sky there is no physical landing mark. Keep the arc on the
    // same ray without trying to reach a distant point beyond the arena.
    if (depth >= FAR) depth = 28;
    target.copy(eye).addScaledVector(ray, depth);
    fit(aim, launch, x, y, me?.armed);
    return aim;
  }

  // sx, sy, sf: where the archer is drawn this frame and the draw shown this frame (default: the sim values).
  function trace(camera, arrow, x, y, f, bow, surface, dt, state, me, sx = x, sy = y, sf = f) {
    solve(camera, x, y, f, bow, surface, state, me);
    shown.speed = arrowSpeed(sf, bow, me?.armed); fit(shown, origin, sx, sy, me?.armed);
    ready = true; visible = !!arrow?.visible; power = sf;
    if (!visible) { blocked = false; return; }
    arrow.getWorldPosition(tip);
    const horizontal = shown.speed * Math.cos(shown.pitch), vx = shown.ax * horizontal, vz = shown.ay * horizontal;
    const vy = shown.speed * Math.sin(shown.pitch), gravity = Sim.arrowGravity(shown.speed, me?.armed);
    const start = Sim.dropStart(horizontal);
    let end = shown.time;
    // Check the arc as well as the sight line. A shoulder camera can see
    // past a corner even while the bow itself is behind the wall.
    const steps = Math.max(1, Math.ceil(shown.speed * end / 0.45));
    let px = origin.x, py = origin.y, pz = origin.z;
    for (let i = 1; i <= steps; i++) {
      const t = end * i / steps, last = end * (i - 1) / steps;
      const nx = origin.x + vx * t, ny = origin.y + vy * t - Sim.dropAt(gravity, start, t), nz = origin.z + vz * t;
      const k = surface(px, pz, py, nx, nz, ny, contact, last, t);
      if (k <= 1) { end = last + (t - last) * k; break; }
      px = nx; py = ny; pz = nz;
    }
    range = Math.max(0.001, horizontal * end);
    p.set(origin.x + vx*end, origin.y + vy*end - Sim.dropAt(gravity,start,end), origin.z + vz*end);
    blocked = p.distanceToSquared(target) > .0001;
  }

  // The arrow itself leaves from the sim's launch point, not from the drawn one.
  function departure() {
    return visible ? { origin: launch.clone(), delta: tip.clone().sub(launch), range } : null;
  }
  function clear() { dragonGuide = false; ready = visible = false; fade = offX = offY = 0; }
  // Shot gone (or draw dropped): the shot is no longer offered, and the picture eases out in paint().
  function release() { ready = false; }

  // Keep the obstruction check and charge ring, with no predicted trail.
  function paint(g, camera, w, h, dt = 1 / 60, armed = false) {
    fade = ready ? Math.min(1, fade + dt / FADE_IN) : Math.max(0, fade - dt / FADE_OUT);
    if (fade <= 0) { offX = offY = 0; return false; }
    const cx = w / 2, cy = h / 2;
    let stop = ready && visible && blocked;
    if (stop) {
      camera.updateMatrixWorld();
      ray.copy(p).project(camera);
      stop = Math.abs(ray.z) <= 1 && Number.isFinite(ray.x + ray.y);
    }
    const glide = comfort.reduced ? 1 : 1 - Math.exp(-26 * dt);
    offX += ((stop ? ray.x * cx : 0) - offX) * glide;
    offY += ((stop ? -ray.y * cy : 0) - offY) * glide;
    if (ready) dragonGuide = armed;
    drawCharge(g, cx + offX, cy + offY, power, stop, ease(fade), dragonGuide);
    return true;
  }
  return { solve, trace, paint, clear, release, update: release, departure, get aim() { return ready ? aim : null; } };
}

// One reticle for the launch, charge and contact point. k blends it from the idle ring (0) to the charge ring (1),
// so starting a draw and letting go resize and recolour it instead of swapping one ring for another.
export function drawCharge(g, x, y, f, blocked = false, k = 1, armed = false) {
  g.save(); g.translate(x, y);
  const r = 8 + k * (8 - f * 5), start = -Math.PI / 2;
  g.lineCap = 'round';
  g.beginPath(); g.arc(0, 0, r, 0, 2 * Math.PI);
  if (k > 0) { g.strokeStyle = `rgba(26,14,29,${0.65 * k})`; g.lineWidth = 4; g.stroke(); }
  g.strokeStyle = `rgba(255,255,255,${0.85 - 0.3 * k})`; g.lineWidth = 1.3; g.stroke();
  if (k > 0 && f > 0) {
    g.globalAlpha = k;
    g.beginPath(); g.arc(0, 0, r, start, start + 2 * Math.PI * f);
    g.strokeStyle = blocked ? '#ff8162' : armed ? '#60f5ff' : f >= 0.99 ? '#ffdc89' : '#cefbff'; g.lineWidth = 2.4; g.stroke();
    g.globalAlpha = 1;
  }
  g.beginPath(); g.arc(0, 0, 1.6 + 0.25 * k, 0, Math.PI * 2);
  if (k > 0) { g.strokeStyle = `rgba(33,15,8,${0.85 * k})`; g.lineWidth = 2; g.stroke(); }
  g.fillStyle = '#fff'; g.fill();
  g.restore();
}
