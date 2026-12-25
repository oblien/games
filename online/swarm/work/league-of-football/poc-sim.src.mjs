// Proof that the ORIGINAL rule helpers run headless and symmetric. Not game code.
import * as PC from '@src/physicsControls.js';
import * as FC from '@src/fifaControls.js';
import * as GK from '@src/goalkeeperAI.js';
import * as UC from '@src/ultAndClash.js';
import { computeOutfieldDecisions } from '@src/teamAI.js';
export const PITCH = { width: 38, length: 52, halfW: 19, halfL: 26, goalHalfW: 3.2, goalHeight: 2.45, goalDepth: 1.9, northGoalZ: -26, southGoalZ: 26, wallX: 19.77, wallZ: 26.77 };
const R = 0.165, H = 1 / 60, SUB = 2, h = H / SUB;
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const POSTS = []; for (const s of [-1, 1]) { const z = s * 26; for (const x of [-3.2, 3.2]) POSTS.push([{ x, y: 0, z }, { x, y: 2.45, z }]); POSTS.push([{ x: -3.2, y: 2.45, z }, { x: 3.2, y: 2.45, z }]); }
export function createMatch({ perTeam = 3, seed = 1 } = {}) {
  const rnd = rng(seed), P = [];
  const heroes = ['kira', 'nova', 'zane'];
  for (const team of ['blue', 'rival']) { const s = team === 'blue' ? 1 : -1;
    for (let i = 0; i < perTeam; i++) P.push({ id: `${team}_${i}`, team, role: i ? 'wing' : 'striker', hero: heroes[i % 3], x: (i - (perTeam - 1) / 2) * 6, z: s * (7 + i * 1.5), y: 0, vx: 0, vz: 0, fx: 0, fz: -s, en: 100, ult: 0, stun: 0, inj: 0, grace: 0, re: 0, lunge: 0, cd: 0, ai: 0, slide: 0, boost: 0 });
    P.push({ id: `${team}_gk`, team, role: 'keeper', hero: 'nova', gk: GK.createGoalkeeperState({ team, goalZ: s * 26 }), x: 0, z: s * 24.65, y: 0, vx: 0, vz: 0, fx: 0, fz: -s, en: 0, ult: 0, stun: 0, inj: 0, re: 0 }); }
  return { t: 0, tick: 0, rnd, P, by: new Map(P.map((p) => [p.id, p])), ball: { x: 0, y: R, z: 0, vx: 0, vy: 0, vz: 0, w: { x: 0, y: 0, z: 0 }, lock: 0 }, carrier: null, carrierAge: 0, recv: null, sc: { blue: 0, rival: 0 }, ko: 0, clashCd: 0, ev: [], st: { shots: 0, saves: 0, catches: 0, clashes: 0, steals: 0, passes: 0, inj: 0 } };
}
export const LEVEL = { graceSec: 1.1, tackleRange: 1.15, tackleChance: 0.6, tackleCd: 4.2, pressDist: 14, standOff: 1.4, reactSec: 0.25, aimErrDeg: 4 };
// one attacking brain for both sides: team seen as "rival" (attacks +Z); blue is mirrored in Z
export function brain(m, team, L = LEVEL) {
  const k = team === 'rival' ? 1 : -1, b = m.ball;
  const players = m.P.map((p) => ({ id: p.id, team: p.team === team ? 'rival' : 'blue', role: p.role, active: p.team !== team, x: p.x, z: k * p.z, fx: p.fx, fz: k * p.fz, injured: p.inj > 0 }));
  const d = computeOutfieldDecisions({ players, ball: { x: b.x, y: b.y, z: k * b.z, vx: b.vx, vy: b.vy, vz: k * b.vz }, carrierId: m.carrier, pendingReceiverId: m.recv, pitch: PITCH, level: L, carrierAgeSec: m.carrierAge });
  for (const v of d.values()) v.targetZ *= k; return d;
}
function kick(m, p, tx, tz, speed, lift) { const b = m.ball; const dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz) || 1; b.vx = dx / d * speed; b.vz = dz / d * speed; b.vy = lift; b.lock = 0.32; m.carrier = null; b.last = p.id; }
function err(m, p, tx, tz) { const e = (m.rnd() * 2 - 1) * LEVEL.aimErrDeg * Math.PI / 180, dx = tx - p.x, dz = tz - p.z, c = Math.cos(e), s = Math.sin(e); return [p.x + dx * c - dz * s, p.z + dx * s + dz * c]; }
export function step(m) {
  m.tick++; m.t += H; if (m.ko > 0) { m.ko -= H; if (m.ko <= 0) kickoff(m); }
  if (m.tick % 6 === 1) m.dec = new Map([...brain(m, 'blue'), ...brain(m, 'rival')]);
  m.carrierAge = m.carrier === m.seen ? m.carrierAge + H : (m.seen = m.carrier, 0);
  const b = m.ball, carrier = m.carrier && m.by.get(m.carrier);
  for (const p of m.P) { for (const k of ['stun', 'inj', 'grace', 're', 'lunge', 'cd', 'ai', 'slide', 'boost']) if (p[k] > 0) p[k] = Math.max(0, p[k] - H);
    if (p.role === 'keeper') continue; const d = m.dec.get(p.id); let mx = 0, mz = 0, flux = false;
    if (d && p.stun <= 0 && p.inj <= 0) { const dx = d.targetX - p.x, dz = d.targetZ - p.z, l = Math.hypot(dx, dz); if (l > 0.16) { const q = Math.min(1, Math.max(0.4, l * 0.7)); mx = dx / l * q; mz = dz / l * q; }
      flux = p.boost > 0; if (p.boost <= 0 && p.en > 38 && l > 2.4 && m.carrier === p.id) p.boost = 1.65; p.en = Math.max(0, Math.min(100, p.en + (flux ? -28 : 18) * H));
      if (d.action === 'tackle' && p.cd <= 0) { if (m.rnd() < LEVEL.tackleChance) { p.lunge = 0.45; p.cd = LEVEL.tackleCd; p.vx = p.fx * 9.5; p.vz = p.fz * 9.5; p.slide = 0.3; } else p.cd = 0.8; }
      if (m.carrier === p.id && p.ai <= 0 && m.carrierAge > 0.25) { if (d.action === 'shoot') { const k = p.team === 'blue' ? 1 : -1; const pl = FC.computeDeterministicShotPlan({ ballPos: { x: b.x, y: b.y, z: k * b.z }, aimDir: { x: (m.rnd() * 2 - 1) * 0.8, z: -1 }, charge: 0.45 + m.rnd() * 0.5, powerActive: flux, energy: p.en, pitch: PITCH }); const [tx, tz] = err(m, p, pl.targetX, k * pl.targetZ); kick(m, p, tx, tz, pl.speed, pl.lift); p.ai = 1.4; m.st.shots++; m.ev.push({ t: 'shoot', id: p.id }); }
        else if (d.action === 'pass') { const [tx, tz] = err(m, p, d.targetX, d.targetZ); kick(m, p, tx, tz, 14.2, 0.75); m.recv = d.passTargetId; p.ai = 1.2; m.st.passes++; } } }
    const mag = Math.hypot(mx, mz);
    for (let s = 0; s < SUB; s++) { if (p.slide > 0 || p.inj > 0) { const f = Math.exp(-h * 4.2); p.vx *= f; p.vz *= f; } else { const r = FC.stepCameraRelativeMovement({ vx: p.vx, vz: p.vz, facingX: p.fx, facingZ: p.fz, camYaw: Math.atan2(mx, mz), forwardIn: mag, rightIn: 0, powerActive: flux, dt: h }); p.vx = r.vx; p.vz = r.vz; p.fx = r.facingX; p.fz = r.facingZ; }
      const e = PC.enforceSolidPlayerBounds({ pos: { x: p.x + p.vx * h, z: p.z + p.vz * h }, prevPos: { x: p.x, z: p.z }, vel: { x: p.vx, z: p.vz }, pitch: PITCH }); p.x = e.pos.x; p.z = e.pos.z; p.vx = e.vel.x; p.vz = e.vel.z; } }
  const ents = m.P.map((p) => ({ id: p.id, x: p.x, z: p.z, vx: p.vx, vz: p.vz, y: p.y, isKeeper: !!p.gk, isNorth: p.gk?.isNorth, diveRollRad: p.gk?.diveRollRad, diveDir: p.gk?.diveDir })); PC.resolvePlayerToPlayerCollisions(ents, { pitch: PITCH }); ents.forEach((e, i) => { const p = m.P[i]; if (!p.gk) { p.x = e.x; p.z = e.z; p.vx = e.vx; p.vz = e.vz; } });
  for (const p of m.P) if (p.gk) { const o = GK.stepGoalkeeperIntent(p.gk, { ball: { ...b, r: R }, dt: H, pitch: PITCH, carrierTeam: carrier?.team ?? null }); p.x = o.x; p.y = o.y; p.z = o.z; p.vx = o.vx; p.vz = o.vz; }
  possession(m); for (let s = 0; s < SUB; s++) ballStep(m, h);
}
function possession(m) { const b = m.ball; b.lock = Math.max(0, b.lock - H); let c = m.carrier && m.by.get(m.carrier);
  if (c && !c.gk && (b.lock > 0 || c.stun > 0 || c.inj > 0)) { m.carrier = null; c = null; }
  if (c && !c.gk) for (const o of m.P) { if (o.gk || o.team === c.team || o.stun > 0 || o.inj > 0 || o.re > 0) continue; const dO = Math.hypot(o.x - c.x, o.z - c.z), dB = Math.hypot(o.x - b.x, o.z - b.z); const front = ((o.x - c.x) * c.fx + (o.z - c.z) * c.fz) / (dO || 1);
    if (o.lunge > 0 && dO < 1.08) { const j = FC.evaluateAttackInjury({ impactSpeed: Math.hypot(o.vx, o.vz), attackerFacing: { x: o.fx, z: o.fz }, victimFacing: { x: c.fx, z: c.fz } }); const k = PC.computeKnockbackImpulse({ attackerVel: { x: o.vx, z: o.vz }, attackerFacing: { x: o.fx, z: o.fz } }); c.vx = k.vx; c.vz = k.vz; c.stun = j.stunDurationSec; if (j.injured) { c.inj = Math.min(1.2, j.injuredDurationSec); m.st.inj++; } }
    if (c.grace <= 0 && ((o.lunge > 0 && Math.min(dO, dB) <= 1.08) || (dB <= 0.58 && front > 0.25))) { m.carrier = null; b.lock = 0.16; b.vx = o.fx * 7.2; b.vz = o.fz * 7.2; b.vy = 0.35; c.stun = Math.max(c.stun, 0.25); c.re = 0.5; o.grace = 0.85; m.st.steals++; c = null; break; } }
  if (!c && b.lock <= 0 && m.ko <= 0) for (const p of [...m.P].sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z))) { if (p.gk || p.stun > 0 || p.inj > 0 || p.re > 0) continue; if (FC.canAcquireBallByTouch({ playerPos: p, ballPos: b, ballVel: { x: b.vx, z: b.vz }, possessionLockTimer: b.lock, stunCooldown: p.stun })) { m.carrier = p.id; p.grace = 0.85; c = p; m.recv = null; break; } }
  if (c && !c.gk) { const g = FC.stepGravitationalOwnedBall({ carrierPos: c, carrierVel: { x: c.vx, z: c.vz }, carrierFacing: { x: c.fx, z: c.fz }, carrierJumpY: c.y, ballPos: b, ballVel: { x: b.vx, y: b.vy, z: b.vz }, ballRadius: R, pitch: PITCH, dt: H }); b.x = g.x; b.y = g.y; b.z = g.z; b.vx = g.vx; b.vy = g.vy; b.vz = g.vz; } }
function ballStep(m, dt) { const b = m.ball, prev = { x: b.x, y: b.y, z: b.z }, own = m.carrier && !m.by.get(m.carrier).gk; const V = { x: b.vx, y: b.vy, z: b.vz }, X = { x: b.x, y: b.y, z: b.z };
  if (!own) { V.y -= PC.BALL_GRAVITY * dt; X.x += V.x * dt; X.y += V.y * dt; X.z += V.z * dt; }
  if (X.y < R) { X.y = R; if (V.y < -0.55) PC.stepBallBounceSpin(V, b.w, R, 0.72); else V.y = 0; const g = Math.exp(-dt * 0.65), sp = Math.hypot(V.x, V.z) * g, n = sp > 0.04 ? Math.max(0, sp - 0.55 * dt) / sp * g : 0; V.x *= n; V.z *= n; }
  for (const [a, c] of POSTS) { const ax = c.x - a.x, ay = c.y - a.y, t = Math.max(0, Math.min(1, ((X.x - a.x) * ax + (X.y - a.y) * ay) / (ax * ax + ay * ay))); const nx = X.x - a.x - ax * t, ny = X.y - a.y - ay * t, nz = X.z - a.z, d = Math.hypot(nx, ny, nz); if (d < R + 0.088 && d > 1e-6) { const u = nx / d, v = ny / d, w = nz / d, vn = V.x * u + V.y * v + V.z * w; X.x += u * (R + 0.088 - d); X.y += v * (R + 0.088 - d); X.z += w * (R + 0.088 - d); if (vn < 0) { V.x -= 1.72 * vn * u; V.y -= 1.72 * vn * v; V.z -= 1.72 * vn * w; } m.ev.push({ t: 'post' }); } }
  PC.clampBallToPlayablePitch({ pos: X, vel: V, ballRadius: R, pitch: PITCH });
  for (const p of m.P) { if (p.gk || p.inj > 0 || m.carrier === p.id || (b.last === p.id && b.lock > 0)) continue; if (X.y > p.y + 1.68) continue; const dx = X.x - p.x, dz = X.z - p.z, d = Math.hypot(dx, dz); if (d < 0.44 && d > 1e-5) { const u = dx / d, w = dz / d, vn = V.x * u + V.z * w; X.x = p.x + u * 0.44; X.z = p.z + w * 0.44; if (vn < 0) { V.x -= 1.32 * vn * u; V.z -= 1.32 * vn * w; } } }
  b.x = X.x; b.y = X.y; b.z = X.z; b.vx = V.x; b.vy = V.y; b.vz = V.z;
  for (const p of m.P) if (p.gk) { const r = GK.resolveGoalkeeperContact(p.gk, { ballPrev: prev, ballPos: { x: b.x, y: b.y, z: b.z }, ballVel: V, ballRadius: R, renderedGloves: GK.synthesizeTestGlovesFromRig(p.gk), dt, teammates: m.P.filter((q) => q.team === p.team && !q.gk) });
    if (r.holdBallPos) { Object.assign(b, r.holdBallPos, { vx: 0, vy: 0, vz: 0, lock: 0.25 }); m.carrier = p.id; }
    if (r.contactEvent) { m.st.saves++; if (r.contactEvent.kind === 'catch') m.st.catches++; else { Object.assign(b, r.contactEvent.parryBallPos, { vx: r.contactEvent.parryVel.vx, vy: r.contactEvent.parryVel.vy, vz: r.contactEvent.parryVel.vz, lock: 0.32 }); m.carrier = null; } m.ev.push({ t: 'save', id: p.id }); }
    if (r.releaseEvent) { Object.assign(b, r.releaseEvent.fromPos, { vx: r.releaseEvent.vx, vy: r.releaseEvent.vy, vz: r.releaseEvent.vz, lock: 0.42 }); m.carrier = null; } }
  if (!m.carrier && (m.clashCd -= dt) <= 0) { const c = UC.evaluateContestedClash({ players: m.P.map((p) => ({ ...p, injured: p.inj > 0, lunging: p.lunge > 0 })), ball: b, carrierId: null, clashCooldown: 0 }); if (c.triggered) { m.clashCd = c.cooldownSec; m.st.clashes++; const A = m.by.get(c.playerAId), B = m.by.get(c.playerBId); A.vx = c.recoilA.vx; A.vz = c.recoilA.vz; B.vx = c.recoilB.vx; B.vz = c.recoilB.vz; A.stun = B.stun = 0.38; A.slide = B.slide = 0.36; Object.assign(b, { vx: c.ballImpulse.vx, vy: c.ballImpulse.vy, vz: c.ballImpulse.vz, lock: 0.3 }); } }
  if (m.ko <= 0 && Math.abs(b.x) < 3.2 && b.y < 2.45 && Math.abs(b.z) > 26 + R * 0.6) { m.sc[b.z < 0 ? 'blue' : 'rival']++; m.ko = 2.3; m.ev.push({ t: 'goal' }); }
  PC.stepBallSpinAndMagnus({ vel: V, angularVel: b.w, posY: b.y, ballRadius: R, dt }); b.vx = V.x; b.vy = V.y; b.vz = V.z; }
function kickoff(m) { const f = createMatch({ perTeam: (m.P.length - 2) / 2 }); m.P.forEach((p) => { const q = f.by.get(p.id); Object.assign(p, { x: q.x, z: q.z, vx: 0, vz: 0, y: 0, stun: 0, inj: 0, lunge: 0, slide: 0 }, p.gk ? { gk: q.gk } : {}); }); m.ball = f.ball; m.carrier = null; m.recv = null; }
export function view(m) { const r = (v) => +v.toFixed(2); return { t: m.tick, clk: r(180 - m.t), sc: [m.sc.blue, m.sc.rival], ko: r(m.ko), p: m.P.map((p) => ({ id: p.id, h: p.hero, x: r(p.x), y: r(p.y), z: r(p.z), vx: r(p.vx), vz: r(p.vz), fx: r(p.fx), fz: r(p.fz), ac: '', fl: p.boost > 0, od: 0, inj: r(p.inj), frz: 0, en: r(p.en), ul: r(p.ult), s: 0, nm: 'Player name', hm: true, ...(p.gk ? { gk: p.gk.state, gkd: p.gk.diveDir, gkr: r(p.gk.recoverBlend) } : {}) })), b: [m.ball.x, m.ball.y, m.ball.z, m.ball.vx, m.ball.vy, m.ball.vz].map(r).concat([m.carrier, 0, 0]), ev: m.ev.slice(-3) }; }
// ---- run
if (process.argv[2] === "run") {
  for (const n of [1, 2, 3]) { const T = { b: 0, r: 0, ms: 0, ticks: 0, d: 0 }, st = {}; const N = 24; let worst = 0;
    for (let s = 1; s <= N; s++) { const m = createMatch({ perTeam: n, seed: s * 7919 }); const t0 = performance.now(); while (m.t < 180) { const q = performance.now(); step(m); worst = Math.max(worst, performance.now() - q); } T.ms += performance.now() - t0; T.ticks += m.tick; T.b += m.sc.blue; T.r += m.sc.rival; if (m.sc.blue === m.sc.rival) T.d++; for (const k in m.st) st[k] = (st[k] || 0) + m.st[k]; for (const p of m.P) if (!Number.isFinite(p.x + p.z)) throw Error('NaN'); if (!Number.isFinite(m.ball.x)) throw Error('NaN ball'); }
    console.log(`${n}v${n}+GK  ${N} bot matches x180s: goals/match blue ${(T.b / N).toFixed(2)} rival ${(T.r / N).toFixed(2)}, draws ${T.d}; per match ${Object.entries(st).map(([k, v]) => k + ' ' + (v / N).toFixed(1)).join(', ')}; ${(T.ms / T.ticks).toFixed(4)} ms/tick (60 Hz), worst ${worst.toFixed(1)} ms`); }
  const a = createMatch({ seed: 5 }), b2 = createMatch({ seed: 5 }); for (let i = 0; i < 3600; i++) { step(a); step(b2); } console.log('deterministic with same seed:', JSON.stringify(view(a)) === JSON.stringify(view(b2)));
  const m = createMatch({ seed: 3 }); for (let i = 0; i < 1200; i++) step(m); const j = JSON.stringify(view(m)); console.log('8-avatar view as plain JSON:', j.length, 'bytes (2048 limit)');
  let bits = 32 + 8 + 8 + 6; for (const p of m.P) bits += 12 + 9 + 13 + 9 + 9 + 8 + 5 + 8 + 7 + 7 + (p.gk ? 3 + 8 : 0); bits += 12 + 9 + 13 + 3 * 11 + 4; bits += 4 * 64; console.log('same view bit-packed estimate:', Math.ceil(bits / 8), 'bytes =', Math.ceil(bits / 6), 'base64 chars incl. 4 events');
}
