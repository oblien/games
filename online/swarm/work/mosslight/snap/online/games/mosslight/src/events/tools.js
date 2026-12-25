// Small pure helpers shared by the events.
import { NOBODY } from '../core/protocol.js';
import { PRANKS } from '../core/content.js';
import { PRANK } from '../sim/pranks.js';

const { sin, cos, atan2, hypot, PI, min, max, abs } = Math;

export const near = {
  /** n places on a circle, looking inwards. */
  circle: (c, n, r, turn = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = turn + (i / n) * Math.PI * 2;
      return { x: c.x + Math.sin(a) * r, z: c.z - Math.cos(a) * r, yaw: a + Math.PI };
    }),
};
/** 0 to 1 and back, for things that bob. */
export const wave = (t) => 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
export const clamp = (n, lo, hi) => min(hi, max(lo, n));
/** Distance on the map between bodies, seats, entities or plain points. */
export const far = (a, b) => hypot((a.body ?? a).x - (b.body ?? b).x, (a.body ?? a).z - (b.body ?? b).z);
/** Direction from a to b in our yaw: 0 looks to -z. */
export const angle = (a, b) => atan2((b.body ?? b).x - (a.body ?? a).x, (a.body ?? a).z - (b.body ?? b).z);
export const bend = (from, to) => atan2(sin(to - from), cos(to - from));
/** 0..1 again and again, the same on every screen. */
export const noise = (seed, a = 0, b = 0) => {
  let h = Math.imul((seed ^ Math.imul(a + 1, 374761393) ^ Math.imul(b + 1, 668265263)) >>> 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const NONE = NOBODY;

/** The director draws the sides. Only when an event is started without any (a test, the bell of an old host) people alternate by slot. */
export function sides(g, n = 2) {
  if (g.doc.teams) return g.doc.teams;
  // People first, so two friends alone with Locals meet as rivals.
  const list = [...g.all].sort((a, b) => (a.local >= 0) - (b.local >= 0) || a.i - b.i);
  g.doc.teams = Object.fromEntries(list.map((q, k) => [q.i, (n === 2 ? k % 2 : k % n) + 1]));
  for (const q of list) q.st.team = g.doc.teams[q.i];
  return g.doc.teams;
}
/** Everybody once, best first. Equal points share the place. @param {(q:any) => number} [points] */
export function ranking(g, points = (q) => q.st.score) {
  const rows = g.all.map((q) => ({ i: q.i, points: points(q) })).sort((a, b) => b.points - a.points);
  rows.forEach((r, k) => (r.place = k && rows[k - 1].points === r.points ? rows[k - 1].place : k + 1));
  return rows;
}
/** The list of the HUD: best first, a stable order when equal. @param {any} v HudView */
export const board = (v, score = (a) => a.st.score) => v.actors.filter((a) => a.st.form !== 'watch').map((a) => ({ i: a.i, score: score(a) })).sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0) || a.i - b.i);
/** Slot numbers 0..7 to a value, as JSON object keys are strings anyway. */
export const each = (g, make) => Object.fromEntries(g.all.map((q) => [q.i, make(q)]));

/** Some events give everybody the same splasher. Keep what they had and give it back in result(). */
export function lend(g, gun, tank) {
  g.e.guns = each(g, (q) => q.st.gun);
  for (const q of g.all) {
    q.st.gun = gun;
    q.st.tank = tank;
  }
}
export function giveBack(g) {
  for (const q of g.all) if (g.e.guns?.[q.i] !== undefined) q.st.gun = g.e.guns[q.i];
}
/** Nobody can touch this body for a moment. */
export function shield(q, seconds) {
  q.st.safe = true;
  q.clock.fluff = max(q.clock.fluff, seconds);
}
/** How many Locals already go for this person. Two are enough. */
export const hunters = (g, q, v) => g.people.filter((o) => o !== q && o.local >= 0 && g.mind(o.i).prey === v.i).length;
/** A rival within reach that is worth a splash, seen by eye: no wall between, not already chased by two others. */
export function prey(g, q, reach = 16, filter = () => true) {
  const m = g.mind(q.i), v = m.foe((o) => far(q, o) < reach && abs(o.body.y - q.body.y) < 9 && filter(o) && (o.local >= 0 || hunters(g, q, o) < 2));
  m.prey = v ? v.i : -1;
  if (!v) return null;
  const p = q.body, b = v.body, d = hypot(b.x - p.x, b.y - p.y, b.z - p.z) || 1;
  return g.clear(p.x, p.y + 1.3, p.z, (b.x - p.x) / d, (b.y - p.y) / d, (b.z - p.z) / d, d) >= d - 0.8 ? v : null;
}
export const TAU = PI * 2;
/** g.e for the checkpoint: the same with numbers of two digits, a third of the size. */
export const small = (v) => JSON.parse(JSON.stringify(v, (k, n) => (typeof n === 'number' ? Math.round(n * 100) / 100 : n)));
/**
 * A prank for somebody who drove or flew through a floating pod (kind 'item'). Pods on the ground do this by themselves.
 * @param {number} rank 0 is the leader: helpful things for the last, useful things for the first
 */
export function gift(g, q, rank, allowed) {
  if (q.st.prank) return false;
  const third = min(2, Math.floor((rank / max(1, g.people.length)) * 3));
  const rows = PRANKS.map((k, i) => [i, k && PRANK[k.id] && allowed.includes(k.id) ? k.odds[third] : 0]).filter((r) => r[1]);
  if (!rows.length) return false;
  q.st.prank = g.rnd.weighted(rows);
  return true;
}
/** Floating pods in the way of something fast: g.e.items holds their ids. from: where the body was one step ago. */
export function items(g, q, from, rank, allowed, reach = 2.2) {
  for (const id of g.e.items) {
    const e = g.ent(id);
    if (!e || e.state || q.st.prank || abs(e.y - q.body.y - 1) > reach + 1.5) continue;
    const dx = q.body.x - from.x, dz = q.body.z - from.z, l = dx * dx + dz * dz, k = l > 1e-6 ? clamp(((e.x - from.x) * dx + (e.z - from.z) * dz) / l, 0, 1) : 0;
    if (l > 100 || hypot(from.x + dx * k - e.x, from.z + dz * k - e.z) > reach || !gift(g, q, rank, allowed)) continue;
    Object.assign(e, { state: 1, value: 0 });
    g.fx('pop', +e.x.toFixed(1), +e.y.toFixed(1), +e.z.toFixed(1), e.kind);
  }
}
/** They grow back. Call once per step. */
export function regrow(g, dt, seconds = 5) {
  for (const id of g.e.items) {
    const e = g.ent(id);
    if (e?.state && (e.value = min(255, e.value + (255 * dt) / seconds)) >= 255) e.state = 0;
  }
}

/* ------------------------------------------------ small habits of the Locals */

/** A pod nearby is worth a detour. Pip walks further for it. @returns {boolean} true while on the way */
export function shop(g, q, reach = 6, opts) {
  if (q.st.prank || q.st.form !== 'traveller' || q.st.carry) return false;
  const m = g.mind(q.i), r = m.who.shiny ? reach * 2.2 : reach;
  const pod = g.ents('pod').filter((e) => !e.state && far(q, e) < r && abs(e.y - q.body.y) < 3).sort((a, b) => far(q, a) - far(q, b))[0];
  if (!pod) return false;
  m.go(pod.x, pod.z, { stop: 0.3, ...opts });
  return true;
}
/** Use what is in the pocket when somebody is close enough to enjoy it. */
export function trick(g, q, v, reach = 8) {
  const m = g.mind(q.i);
  if (!q.st.prank || !v || far(q, v) > reach || !m.often(1.4)) return;
  m.want.aim = angle(q, v);
  m.prank();
}
/** Grandma Fern nods off while she walks, everybody else only sometimes looks at a butterfly. Factor on the pace. */
export function mood(g, q, dt) {
  const m = g.mind(q.i), { who } = m;
  m.nod = max(0, (m.nod ?? 0) - dt);
  if (!m.nod && m.often(who.doze ? 11 : 24)) m.nod = who.doze ?? 0.9;
  return (who.slow ?? 1) * (m.nod > 0 ? 0.35 : 1);
}
