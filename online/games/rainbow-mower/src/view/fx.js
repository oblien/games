// Everything that flies, flashes and spreads for a moment: clippings, hay, dust, coins, feathers, shock rings, confetti, and the shake
// of the camera. Reads frame.cuts and events, draws one particle mesh. Rings go into the decals of actors.js. OWNER: actors.
import * as THREE from 'three';
import { LAWN, WILD, GOLD, GRASS, SHOP, ITEMS, PICKS, baleColor } from '../content.js';
import { F, MOVERS } from '../protocol.js';
import { GOLDEN, decodeCells } from '../sim/lawn.js';
import { WHAT, surfaceAt } from '../sim/arenas.js';
import { DECAL } from './actors/decals.js';
import { createParticles } from './actors/particles.js';
import { R } from './actors/recipes.js';
import { pop } from './actors/movers.js';

const tone = (c) => new THREE.Color(c), WHITE = tone('#ffffff'), GOLDY = tone('#ffd23f'), HAY = tone('#ffd76a'), WOOD = tone('#c98243'), CREAM = tone('#fff6e0'), RED = tone('#ff4d5e'), BLUE = tone('#4fc8ff'), LILAC = tone('#c03bd6'), LEAFY = tone('#4fcf5a'), SAND = tone('#f2d89a'), INK = tone('#2a1840'), SKIN = tone('#ff9a3d');
const TIPS = [WILD.tip, ...LAWN.map((c) => c.tip), GOLD.tip].map(tone), BEDS = GRASS.map((g) => tone(g.tip)), BALES = Array.from({ length: 16 }, (_, v) => tone(baleColor(v)));
const PRISM = ['#ff5a76', '#ff9a2e', '#ffe14d', '#6fe05a', '#4fc8ff', '#8f7bff', '#ff7ad9'].map(tone), STARRY = ['#ffe14d', '#ffffff'].map(tone), PURPLES = ['#c03bd6', '#8a3bd6', '#e58cff'].map(tone), SUNNY = ['#ffb01f', '#ffd83a', '#ffe783'].map(tone), POPCORN = ['#ffffff', '#fff2c4'].map(tone), WOOL = ['#ffffff', '#f3efe6'].map(tone), LAVA = ['#ff8a1f', '#ffd23f', '#ff4a1f'].map(tone), DOWN = ['#ffffff', '#eef2fb'].map(tone);
const UP = [0, 1, 0], AHEAD = 1.35, CLIP_CONFETTI = 5, CLIP_POPCORN = 2;
const random = (a, b) => a + (b - a) * Math.random();

/** @param {import('./index.js').Stage3D} stage @returns {import('./index.js').Part} */
export function createFx(stage) {
  const { scene, uniforms, settings, gfx } = stage, phone = !!gfx.phone, MAX = phone ? 600 : 1600, bits = createParticles(scene, uniforms, MAX), spray = bits.spray, focus = uniforms.uFocus.value;
  const rings = Array.from({ length: 36 }, () => ({ t: 1, life: 1, wait: 0, shape: 0, x: 0, z: 0, from: 0, to: 1, alpha: 1, color: new THREE.Color(), look: { turn: 0, thick: 0.12, extra: 0 } }));
  // One pair of option objects for everything that happens every frame, so nothing is allocated there.
  const dir = [0, 1, 0], back = [0, 1, 0], o = { color: null, colors: null, dir, drift: null, power: 1, size: 1, home: -1, wait: 0, spread: 0 }, debt = new Float32Array(8 * 8), was = Array.from({ length: 8 }, () => ({ up: 0, flags: 0, seen: false })), scaleUp = phone ? 1.2 : 1;
  let quality = 1, calm = false, frame = null, cheer = 0, gleam = 0, goldLeft = 0;

  function level() {
    calm = settings.motion === false;
    bits.limit(MAX * (phone ? 1 : quality), quality * (phone ? 0.8 : 1) * (calm ? 0.5 : 1));
  }
  /** Is this place worth drawing? */
  const close = (x, z, far = 25) => frame.screen === 'results' || frame.screen === 'title' || (Math.abs(x - focus.x) < far && Math.abs(z - focus.y) < far * 0.85);
  /** v: the number of DESIGN 7.6. Full for the own mower, softer for what happens next to it. */
  function shake(v, x, z, mine) {
    if (calm || !settings.shake || frame.screen === 'title') return;
    const near = mine ? 1 : 0.62 * Math.max(0, 1 - Math.hypot(x - focus.x, z - focus.y) / 13);
    if (near > 0.05) stage.fx.shake(Math.sqrt(v) * near);
  }
  function ring(shape, x, z, from, to, life, color, { alpha = 0.95, thick = 0.14, extra = 0.15, turn = 0, wait = 0 } = {}) {
    let r = rings[0];
    for (const q of rings) if (q.t >= 1) { r = q; break; } else if (q.t > r.t) r = q;
    Object.assign(r, { t: 0, life, wait, shape, x, z, from, to, alpha });
    r.color.copy(color);
    Object.assign(r.look, { thick, extra, turn });
  }
  const burst = (k, n, x, y, z, more) => close(x, z) && spray(k, n, x, y, z, more && scaleUp !== 1 ? ((more.size = (more.size ?? 1) * scaleUp), more) : more);
  /** Something that should happen `rate` times per second. @returns {number} how many are due now */
  function due(slot, id, rate, dt) {
    const i = slot * 8 + id;
    debt[i] = Math.min(4, debt[i] + rate * dt);
    const n = Math.floor(debt[i]);
    debt[i] -= n;
    return n;
  }
  const rider = (slot) => stage.actors?.riders[slot], colorOf = (slot) => stage.actors?.tintOf(slot) ?? WHITE;
  const hayTop = (slot) => stage.actors?.hay.towers[slot]?.top;

  // ---- every frame ------------------------------------------------------------------------------------------------

  /** What falls behind the saws. */
  function clippings(f) {
    for (const c of f.cuts) {
      const m = f.mowers[c.slot], r = rider(c.slot);
      if (!m || !close(c.x, c.z, 21)) continue;
      const s = Math.sin(m.yaw), k = Math.cos(m.yaw), mine = m.mine || f.screen === 'title', style = m.info.look[5] ?? 0, frenzy = m.flags & F.FRENZY;
      let tint = TIPS[c.old] ?? TIPS[0];
      if (f.mode === 'garden') tint = BEDS[bedAt(f, c.x, c.z)] ?? BEDS[0];
      if (c.tough) {
        // Still standing: chips and sparks instead of grass
        o.color = tint; o.colors = null; o.drift = null; o.spread = Math.min(1.3, m.width * 0.4); o.dir = UP; o.power = 1; o.size = scaleUp;
        spray(R.chip, Math.min(3, c.count * 0.18) * (mine ? 1 : 0.4), c.x, 0.55, c.z, o);
        continue;
      }
      const n = Math.min(12, c.count * (mine ? 1.05 : 0.5)) * (frenzy ? 1.25 : 1), half = Math.min(m.width * 0.5, 0.3 + c.count * 0.13);
      o.color = tint;
      o.colors = frenzy || style === CLIP_CONFETTI ? PRISM : style === CLIP_POPCORN ? POPCORN : null;
      o.dir = back; o.drift = drift; o.spread = 0.25; o.size = scaleUp * (r && r.size.p > 1.2 ? 1.25 : 1);
      // Up and a little back over the deck, like a real mower throws it
      const l = Math.hypot(0.42, 1);
      back[0] = (-s * 0.42) / l; back[1] = 1 / l; back[2] = (-k * 0.42) / l;
      drift[0] = s * m.v * 0.3; drift[1] = 0; drift[2] = k * m.v * 0.3;
      const kind = R.clips[style] ?? R.clips[0];
      for (let i = 0; i < 3; i++) { const side = random(-half, half); spray(kind, n / 3, c.x + k * side, 0.45, c.z - s * side, o); }
      if (c.old === GOLDEN) (o.color = null), (o.colors = null), (o.drift = null), (o.dir = UP), (o.power = 1), spray(R.gold, c.count * 0.3, c.x, 0.7, c.z, o);
    }
  }
  const drift = [0, 0, 0];
  const bedAt = (f, x, z) => { const a = f.arena, i = Math.floor((x + a.w / 2) * 2), j = Math.floor((z + a.h / 2) * 2); return i < 0 || j < 0 || i >= a.W || j >= a.H ? 0 : Math.max(0, a.grass[j * a.W + i] - 1); };

  function mower(f, m, dt) {
    const r = rider(m.slot), w = was[m.slot], flags = m.flags, rig = stage.actors?.rigs[m.slot];
    if (!r || !r.seen || !close(r.x, r.z)) return void (w.seen = false);
    const s = Math.sin(r.yaw), c = Math.cos(r.yaw), size = r.size.p, up = m.y, over = f.screen === 'results', boost = flags & F.BOOST, stun = flags & F.STUN, moving = r.v > 1.5 && !over;
    bits.home(m.slot, r.x, 1.1 + r.up, r.z);
    // Landing after a loop, a hop or a kick
    if (w.seen && w.up > 0.25 && up <= 0.1) {
      spray(R.puff, 9, r.x, 0.3, r.z, { dir: UP, color: CREAM, power: 1.25 });
      ring(DECAL.ring, r.x, r.z, 0.5, 2.3, 0.34, WHITE, { thick: 0.16 });
      if (m.mine) shake(0.16, r.x, r.z, true);
    }
    if (w.seen && !(w.flags & F.STUN) && stun) spray(R.swirl, 3, r.x, 2.3 + r.up, r.z, { size: scaleUp });
    w.up = up;
    w.flags = flags;
    w.seen = true;
    if (over) return;
    o.drift = null; o.home = -1; o.colors = null; o.color = null; o.power = 1; o.size = scaleUp; o.spread = 0.2;
    dir[0] = -s * 0.8; dir[1] = 0.6; dir[2] = -c * 0.8;
    o.dir = dir;
    const bx = r.x - s * 0.9 * size, bz = r.z - c * 0.9 * size, by = 0.3 + r.up;
    if (boost && !stun) {
      o.color = CREAM;
      spray(R.dust, due(m.slot, 0, 30, dt), bx, by, bz, o);
      dir[0] = -s; dir[1] = 0; dir[2] = -c;
      o.color = colorOf(m.slot); o.spread = 0.9;
      spray(R.speed, due(m.slot, 1, 26, dt), r.x, 0.9 + r.up, r.z, o);
      dir[0] = -s * 0.8; dir[1] = 0.6; dir[2] = -c * 0.8;
      o.spread = 0.2;
    }
    if (flags & F.TURBO) (o.color = null), spray(R.flame, due(m.slot, 2, 18, dt), bx, by, bz, o);
    if (flags & F.ZOOM) (o.color = colorOf(m.slot)), (o.spread = 0.6), spray(R.trail, due(m.slot, 3, 12, dt), bx, by + 0.3, bz, o);
    if (flags & F.FIRE && !(flags & F.FRENZY)) (o.color = null), (o.spread = 0.5), spray(R.ember, due(m.slot, 4, 14, dt), bx, by, bz, o);
    if (flags & F.FRENZY) (o.color = null), (o.colors = PRISM), (o.spread = 0.8), spray(R.trail, due(m.slot, 3, 20, dt), bx, by + 0.5, bz, o), (o.colors = null);
    if (flags & F.DOUBLE && m.bales) { const top = hayTop(m.slot); (o.color = GOLDY), (o.spread = 0.6), spray(R.glint, due(m.slot, 5, 8, dt), r.x - s * 0.55, random(0.9, top?.y ?? 2), r.z - c * 0.55, o); }
    else { const n = due(m.slot, 5, 5, dt), g = n && m.pack.includes('8') ? stage.actors.hay.golden(m.slot) : null; if (g) (o.color = null), (o.spread = 0.1), spray(R.gold, n, g.x, g.y, g.z, o); }
    if (flags & F.HUNTED) (o.color = null), (o.spread = 0.3), (dir[0] = 0), (dir[1] = 1), (dir[2] = 0), spray(R.sweat, due(m.slot, 6, 7, dt), r.x, 1.95 + r.up, r.z, o);
    if (!moving || up > 0.1) return;
    // The ground answers: sand flies, ice glitters, water drips from bridges
    const what = surfaceAt(f.arena, r.x, r.z), n = due(m.slot, 7, what === WHAT.sand ? 24 : flags & F.WET || what === WHAT.ice ? 16 : 3, dt);
    if (!n) return;
    dir[0] = -s * 0.6; dir[1] = 0.8; dir[2] = -c * 0.6;
    o.spread = 0.35;
    if (what === WHAT.sand) (o.color = SAND), spray(R.dust, n, bx, 0.15, bz, o);
    else if (flags & F.WET || what === WHAT.ice) (o.color = null), spray(R.snow, n, r.x + s * 0.4, 0.15, r.z + c * 0.4, o);
    else if (rig?.spec.smoke) { const [px, py, pz] = rig.spec.smoke; (o.color = null), (o.spread = 0), spray(R.exhaust, n, r.x + (c * px + s * pz) * size, r.up + py * size, r.z + (-s * px + c * pz) * size, o); }
  }
  /** Golden grass and golden bales glitter. */
  function glitter(f, dt) {
    const g = f.shared.gold;
    o.drift = null; o.color = null; o.colors = null; o.dir = UP; o.power = 1; o.home = -1; o.spread = 0.2; o.size = scaleUp;
    gleam += dt * 26;
    for (; gleam > 1; gleam--) {
      if (g) {
        const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * (g.r ?? 4.5), x = g.x + Math.cos(a) * d, z = g.z + Math.sin(a) * d, i = Math.floor((z + f.arena.h / 2) * 2) * f.arena.W + Math.floor((x + f.arena.w / 2) * 2);
        if (f.lawn?.own[i] === GOLDEN && close(x, z)) spray(R.gold, 1, x, random(0.7, 1.3), z, o);
      }
      const b = f.loose.length ? f.loose[(Math.random() * f.loose.length) | 0] : null;
      if (b && b.value === 8 && Math.random() < 0.4 && close(b.x, b.z)) spray(R.gold, 1, b.x, 0.7, b.z, o);
    }
  }
  /** The winners stand in the rain. */
  function party(f, dt) {
    const list = f.shared?.lobby?.results?.winners;
    if (!list?.length) return;
    cheer += dt * 30 * (calm ? 0.5 : 1);
    o.drift = null; o.color = null; o.colors = PRISM; o.dir = UP; o.power = 1; o.home = -1; o.spread = 3.4; o.size = 1.35;
    for (; cheer > 1; cheer--) {
      const r = rider(list[(Math.random() * list.length) | 0]);
      if (r?.seen) spray(R.rain, 1, r.x, random(7.5, 9.5), r.z, o);
    }
  }

  // ---- events -----------------------------------------------------------------------------------------------------

  /** Coins pop out of the land of everybody and stream home, nearest to the porch first. */
  function rent(f) {
    const { arena, lawn } = f, homes = f.shared.world?.homes ?? [];
    for (const m of f.mowers) {
      if (!m) continue;
      const home = homes.find((h) => h[2] === m.value) ?? [m.x, m.z];
      let left = Math.round(4 + (f.share[m.value] ?? 0) * 70) * (m.mine ? 1.4 : 0.8);
      for (let tries = 0; tries < 130 && left > 0; tries++) {
        const x = focus.x + random(-17, 17), z = focus.y + random(-12, 12), i = Math.floor((z + arena.h / 2) * 2) * arena.W + Math.floor((x + arena.w / 2) * 2);
        if (Math.abs(x) > arena.w / 2 || lawn?.own[i] !== m.value) continue;
        left--;
        const wait = Math.hypot(x - home[0], z - home[1]) / 26;
        spray(R.coin, 1, x, 0.4, z, { home: m.slot, wait, life: 1.25, power: 1.05, exact: !phone, size: scaleUp });
        if (left % 3 < 1) spray(R.gold, 1, x, 0.6, z, { wait });
      }
    }
  }
  /** Grass jumps where the colour runs across claimed land. */
  function claimed(e, f) {
    const lawn = f.lawn, color = colorOf(e.slot), list = [];
    if (!lawn || typeof e.cells !== 'string') return;
    decodeCells(e.cells, lawn.N, (i) => list.push(i));
    const many = Math.min(46, 8 + list.length * 0.1);
    for (let k = 0; k < many && list.length; k++) {
      const i = list[(Math.random() * list.length) | 0], x = lawn.x(i), z = lawn.z(i), wait = Math.hypot(x - e.x, z - e.z) / 14;
      if (!close(x, z)) continue;
      spray(R.clips[0], 1.4, x, 0.5, z, { color, wait, power: 1.15, size: scaleUp * 1.1 });
      if (k % 4 === 0) spray(R.glint, 1, x, 0.9, z, { wait, color: WHITE });
    }
  }
  const at = (slot) => rider(slot) ?? null;
  /** Hay flies: straws, dust, a few in the colours of the bales */
  function hayBurst(x, y, z, lost, power = 1) {
    burst(R.straw, 9 + Math.min(16, lost * 2), x, y, z, { color: HAY, power, spread: 0.4 });
    burst(R.puff, 4, x, y * 0.6, z, { color: CREAM, power: 0.9 });
  }
  const EVENTS = {
    ram(e, f) {
      const a = at(e.by), b = at(e.to), x = b?.x ?? e.x, z = b?.z ?? e.z, dx = x - (a?.x ?? x), dz = z - (a?.z ?? z - 1), l = Math.hypot(dx, dz) || 1, hx = x - (dx / l) * 0.7, hz = z - (dz / l) * 0.7, y = 1 + (b?.up ?? 0);
      burst(R.burst, 1, hx, y + 0.2, hz, { exact: true, color: colorOf(e.by), size: e.rear ? 1.25 : 1 });
      burst(R.star, e.rear ? 9 : 6, hx, y, hz, { power: 1.05 });
      burst(R.spark, e.how === 4 ? 18 : 9, hx, y, hz);
      if (e.lost > 0) hayBurst(x, y + 0.3, z, e.lost, 1.1);
      ring(DECAL.ring, x, z, 0.6, 2.8 + Math.min(1.6, e.lost * 0.12), 0.36, WHITE, { thick: 0.2 });
      if (e.how === 3) ring(DECAL.ring, a?.x ?? x, a?.z ?? z, 0.5, 2.6, 0.4, colorOf(e.by), { thick: 0.18 }), burst(R.puff, 8, a?.x ?? x, 0.3, a?.z ?? z, { color: CREAM, power: 1.3 });
      if (e.revenge) burst(R.flame, 8, x, 1.4, z, { power: 1.4 });
      shake(0.3, x, z, e.me);
      if (e.me && !calm) stage.fx.punch(V.set(dx, 0, dz), 0.22);
    },
    clang(e) {
      burst(R.burst, 1, e.x, 1.1, e.z, { exact: true, color: WHITE, size: 1.4 });
      burst(R.spark, 22, e.x, 1, e.z, { power: 1.1 });
      burst(R.star, 5, e.x, 1.1, e.z);
      ring(DECAL.ring, e.x, e.z, 0.5, 3.4, 0.34, WHITE, { thick: 0.18 });
      shake(0.26, e.x, e.z, e.me);
    },
    shove(e) {
      burst(R.dust, 4, e.x, 0.5, e.z, { color: CREAM, power: 1.4 });
      burst(R.spark, 3, e.x, 0.9, e.z, { power: 0.6 });
    },
    blocked(e) {
      const b = at(e.to), x = b?.x ?? e.x, z = b?.z ?? e.z;
      burst(R.hoop, 1, x, 1.1, z, { exact: true, color: BLUE, size: 1.5 });
      burst(R.glint, 7, x, 1.1, z, { color: WHITE, power: 2.4, spread: 0.8 });
      ring(DECAL.ring, x, z, 1, 1.9, 0.3, BLUE, { thick: 0.12 });
    },
    drop(e) {
      const r = at(e.slot), top = hayTop(e.slot);
      if (r) hayBurst(r.x, Math.min(2.2, top?.y ?? 1.4), r.z, e.count, 0.9);
    },
    take(e) {
      burst(R.wisp, 3 + e.count, e.x, 0.6, e.z, { color: HAY, spread: 0.3 });
      if (e.gold) burst(R.gold, 6, e.x, 0.8, e.z, { power: 2 }), ring(DECAL.ring, e.x, e.z, 0.4, 1.7, 0.35, GOLDY);
      else burst(R.glint, 2, e.x, 0.8, e.z, { power: 1.5 });
    },
    bale(e) {
      const top = hayTop(e.slot);
      if (top) burst(R.wisp, 4, top.x, top.y, top.z, { color: BALES[e.value] ?? HAY }), e.value === 8 && burst(R.gold, 4, top.x, top.y + 0.1, top.z, { power: 1.6 });
    },
    sold(e, f) {
      const m = f.mowers[e.slot], stall = m && stage.actors?.stallOf(f, m);
      if (!stall) return;
      spray(R.coin, Math.min(phone ? 8 : 16, 3 + e.count), stall.x, 1.2, stall.z - (stall.rz ?? 2) * 0.55, { home: e.slot, step: 0.045, life: 1.1, spread: 1.1, size: scaleUp });
      ring(DECAL.ring, stall.x, stall.z, 0.8, 3.2, 0.45, GOLDY, { thick: 0.12 });
      burst(R.glint, 5, stall.x, 1.4, stall.z - 1, { color: GOLDY, spread: 1.4, power: 1.6 });
    },
    full(e) {
      const top = hayTop(e.slot);
      if (top) burst(R.star, 4, top.x, top.y + 0.2, top.z, { power: 0.7, colors: STARRY });
    },
    pick(e) { upgrade(e.slot, PICKS[e.pick]?.color, e.me); },
    buy(e, f) { for (const m of f.mowers) if (m) upgrade(m.slot, SHOP[e.id]?.color, m.mine); },
    fire(e) {
      const r = at(e.slot);
      if (r) burst(R.flame, 12, r.x, 0.4 + r.up, r.z, { spread: 0.9, power: 1.3 });
    },
    frenzy(e) {
      const r = at(e.slot);
      if (!r) return;
      if (!e.on) return void burst(R.puff, 6, r.x, 0.8, r.z, { color: CREAM });
      burst(R.star, 26, r.x, 1.2, r.z, { colors: PRISM, power: 1.35 });
      burst(R.glow, 1, r.x, 1.2, r.z, { exact: true, color: WHITE, size: 6 });
      [0, 3, 5].forEach((c, i) => ring(DECAL.ring, r.x, r.z, 0.5, 4.8 - i * 0.7, 0.55, PRISM[c], { wait: i * 0.09, thick: 0.16 }));
      shake(0.2, r.x, r.z, e.me);
      if (e.me && !calm) stage.fx.fovKick(5);
    },
    boost(e) {
      const r = at(e.slot);
      if (!r) return;
      const s = Math.sin(r.yaw), c = Math.cos(r.yaw), d = [-s * 0.86, 0.5, -c * 0.86], x = r.x - s * 0.7, z = r.z - c * 0.7;
      burst(R.puff, e.rocket ? 12 : 7, x, 0.4 + r.up, z, { dir: d, color: CREAM, power: 1.4 });
      ring(DECAL.ring, x, z, 0.4, 1.9, 0.28, colorOf(e.slot), { thick: 0.2 });
      if (e.rocket) burst(R.flame, 16, x, 0.5, z, { dir: d, power: 2.6 }), burst(R.star, 9, x, 0.8, z, { dir: d, colors: PRISM }), shake(0.16, x, z, e.me);
      if (e.me && !calm) stage.fx.fovKick(e.rocket ? 5 : 2.5);
    },
    honk(e) {
      const r = at(e.slot);
      if (!r) return;
      const s = Math.sin(r.yaw), c = Math.cos(r.yaw), y = 1.5 + r.up;
      burst(R.toot, 2, r.x + s * 0.9, y, r.z + c * 0.9, { exact: true, dir: [s, 0.1, c], step: 0.09, color: colorOf(e.slot) });
      burst(R.note, 2, r.x + s * 0.7, y + 0.5, r.z + c * 0.7, { color: colorOf(e.slot) });
    },
    splash(e, f) {
      const r = at(e.slot), x = (r?.x ?? e.x) + Math.sin(r?.yaw ?? 0) * 1.3, z = (r?.z ?? e.z) + Math.cos(r?.yaw ?? 0) * 1.3;
      if (e.what === WHAT.water) burst(R.drop, 18, x, 0.3, z, { spread: 0.7 }), ring(DECAL.ring, x, z, 0.4, 2.4, 0.6, WHITE, { alpha: 0.7, thick: 0.1 });
      else if (e.what === WHAT.lava) burst(R.ember, 16, x, 0.4, z, { power: 1.8 }), burst(R.flame, 7, x, 0.3, z), burst(R.smoke, 6, r?.x ?? x, 0.9, r?.z ?? z);
      else if (e.what === WHAT.hedge) burst(R.leaf, 11, x, 0.8, z, { power: 0.8 });
      else if (e.what === WHAT.hay) hayBurst(x, 0.8, z, 1, 0.8);
      else if (e.what === WHAT.snowman || e.what === WHAT.ice) burst(R.snow, 12, x, 0.8, z);
      else if (e.what === WHAT.rock) burst(R.spark, 9, x, 0.6, z), burst(R.dust, 4, x, 0.5, z, { color: CREAM });
      else burst(R.dust, 5, x, 0.5, z, { color: CREAM, power: 1.3 }), burst(R.shard, 3, x, 0.7, z, { color: f.arena.theme === 'yard' ? WHITE : WOOD, power: 0.6 });
      if (e.me) shake(0.05, x, z, true);
    },
    gold(e) {
      if (e.state === 0) return;
      if (e.state === 1) burst(R.gold, 34, e.x, 1, e.z, { spread: 4.2, power: 2.4 }), burst(R.star, 12, e.x, 1, e.z, { spread: 2, power: 1.3 }), ring(DECAL.ring, e.x, e.z, 0.5, 5.4, 0.7, GOLDY, { thick: 0.1 }), ring(DECAL.ring, e.x, e.z, 0.5, 4.6, 0.7, WHITE, { thick: 0.06, wait: 0.12 });
      else burst(R.gold, 12, e.x, 1, e.z, { spread: 3, power: 2 });
    },
    rent: (e, f) => rent(f),
    goose(e, f) {
      const bird = f.movers.find((q) => q.kind === 'goose' || q.kind === 'egg'), prey = at(e.to), g = bird ?? (prey && { x: prey.x, z: prey.z });
      if (!g) return;
      if (e.state === 0) burst(R.feather, 9, g.x, 1.4, g.z, { colors: DOWN }), burst(R.toot, 3, g.x, 1.8, g.z, { exact: true, step: 0.1, dir: UP, color: WHITE, size: 1.3 });
      else if (e.state === 1 && e.by >= 0) {
        const from = at(e.by);
        if (from) burst(R.feather, 5, from.x, 1.6, from.z, { colors: DOWN });
        if (prey) ring(DECAL.dashes, prey.x, prey.z, 3.4, 1.7, 0.4, RED), burst(R.toot, 2, g.x, 1.7, g.z, { exact: true, step: 0.1, dir: UP, color: RED });
      } else if (e.state === 2 && prey) {
        burst(R.feather, 20, prey.x, 1.2, prey.z, { colors: DOWN, power: 1.1 });
        burst(R.burst, 1, prey.x, 1.2, prey.z, { exact: true, color: RED, size: 1.1 });
        burst(R.star, 5, prey.x, 1.3, prey.z);
        shake(0.26, prey.x, prey.z, e.me);
      } else if (e.state === 3) burst(R.gold, 14, g.x, 0.8, g.z, { power: 2, spread: 0.6 }), burst(R.feather, 6, g.x, 0.9, g.z, { colors: DOWN }), ring(DECAL.ring, g.x, g.z, 0.4, 2.6, 0.5, GOLDY);
      else if (e.state === 4) burst(R.puff, 8, g.x, 0.7, g.z, { color: CREAM }), burst(R.feather, 7, g.x, 1, g.z, { colors: DOWN });
    },
    item(e) {
      const color = tone(ITEMS[e.item]?.color ?? '#ffffff');
      burst(R.bubble, 12, e.x, 1.5, e.z, { color: WHITE });
      burst(R.glint, 6, e.x, 1.5, e.z, { color, power: 2.4 });
      burst(R.hoop, 1, e.x, 1.5, e.z, { exact: true, color, size: 1.3 });
      ring(DECAL.ring, e.x, e.z, 0.6, 2.1, 0.32, color);
    },
    use(e, f) {
      const id = ITEMS[e.item]?.id, r = at(e.slot), color = tone(ITEMS[e.item]?.color ?? '#ffffff');
      if (!r) return;
      const x = r.x, z = r.z, s = Math.sin(r.yaw), c = Math.cos(r.yaw);
      ring(DECAL.ring, x, z, 0.5, 2.4, 0.4, color, { thick: 0.16 });
      if (id === 'boom') burst(R.puff, 5, x + s, 1.4, z + c, { dir: [s * 0.6, 0.8, c * 0.6], color: CREAM }), burst(R.spark, 6, x + s, 1.4, z + c);
      else if (id === 'turbo') burst(R.flame, 14, x - s * 0.8, 0.5, z - c * 0.8, { dir: [-s * 0.8, 0.6, -c * 0.8], power: 2 }), burst(R.zap, 5, x, 1.3, z);
      else if (id === 'mega') burst(R.glint, 12, x + s * AHEAD, 0.6, z + c * AHEAD, { color: BLUE, power: 3, spread: 1.6 }), burst(R.zap, 5, x + s * AHEAD, 0.8, z + c * AHEAD, { color: BLUE }), ring(DECAL.ring, x + s * AHEAD, z + c * AHEAD, 1, 3.6, 0.4, BLUE);
      else if (id === 'double') burst(R.coin, 9, x, 1.8, z, { size: 1 }), burst(R.glint, 8, x, 1.8, z, { color, power: 2 });
      else if (id === 'cash') {
        spray(R.coin, phone ? 12 : 24, x, 1.4, z, { home: e.slot, step: 0.02, life: 1.2, power: 1.25, spread: 0.8, size: scaleUp });
        burst(R.leaf, 8, x, 1.4, z, { color: tone('#6ee86a') });
      } else if (id === 'mole') burst(R.clod, 11, x - s * 1.4, 0.3, z - c * 1.4), burst(R.dust, 4, x - s * 1.4, 0.3, z - c * 1.4, { color: tone('#d9b48a') });
      else if (id === 'magnet') burst(R.zap, 8, x, 1.6, z, { colors: [RED, WHITE] });
      else if (id === 'overgrow') burst(R.leaf, 10, x + s, 1, z + c, { dir: [s * 0.7, 0.7, c * 0.7], power: 1.3 });
      else if (id === 'goose') burst(R.toot, 3, x, 1.9, z, { exact: true, step: 0.1, dir: UP, color: WHITE, size: 1.3 }), burst(R.feather, 7, x, 1.8, z, { colors: DOWN });
      void f;
    },
    blast(e, f) {
      const color = colorOf(e.slot), r = e.r || 5.2;
      burst(R.glow, 1, e.x, 1.2, e.z, { exact: true, color: tone('#ffd9a0'), size: r * 2 });
      burst(R.burst, 1, e.x, 1.6, e.z, { exact: true, color: SKIN, size: 2.6 });
      ring(DECAL.burst, e.x, e.z, r * 0.3, r * 1.08, 0.3, color, { alpha: 0.95, turn: Math.random() * 6 });
      ring(DECAL.ring, e.x, e.z, r * 0.3, r + 1.4, 0.5, WHITE, { thick: 0.12 });
      burst(R.clips[0], 34, e.x, 0.6, e.z, { color, spread: r * 0.7, power: 1.7, size: 1.3 });
      burst(R.puff, 14, e.x, 0.6, e.z, { color: CREAM, spread: 1.2, power: 2.2, size: 1.5 });
      burst(R.smoke, 6, e.x, 1, e.z, { size: 1.7, spread: 0.8 });
      burst(R.spark, 18, e.x, 1, e.z, { power: 1.4, size: 1.3 });
      burst(R.clod, 9, e.x, 0.5, e.z, { power: 1.3 });
      shake(0.4, e.x, e.z, f.mowers[f.me] && Math.hypot(e.x - focus.x, e.z - focus.y) < r + 2);
    },
    overgrow(e) {
      burst(R.leaf, 26, e.x, 0.5, e.z, { spread: e.r * 0.9, power: 1.2 });
      burst(R.clips[0], 22, e.x, 0.4, e.z, { spread: e.r * 0.9, color: TIPS[0], power: 1.4, size: 1.4 });
      ring(DECAL.ring, e.x, e.z, 0.5, e.r + 0.6, 0.5, LEAFY, { thick: 0.14 });
      shake(0.1, e.x, e.z, false);
    },
    rush(e, f) {
      for (const m of f.mowers) {
        const r = m && at(m.slot);
        if (r) burst(R.star, 9, r.x, 1.2, r.z, { colors: PRISM, power: 1.2 }), ring(DECAL.ring, r.x, r.z, 0.5, 3.4, 0.6, PRISM[m.slot % 7]);
      }
    },
    loop(e, f) {
      claimed(e, f);
      const color = colorOf(e.slot), big = Math.min(1, e.count / 500);
      ring(DECAL.ring, e.x, e.z, 0.4, 2.6 + big * 3, 0.5, color, { thick: 0.16 });
      ring(DECAL.ring, e.x, e.z, 0.4, 2 + big * 2.4, 0.45, WHITE, { thick: 0.07, wait: 0.07 });
      burst(R.star, 5 + big * 12, e.x, 0.9, e.z, { color, power: 1 + big * 0.3 });
      if (e.count > 40) shake(0.2, e.x, e.z, e.me && f.mowers[e.slot]?.mine);
    },
    looped(e) {
      const r = at(e.slot);
      if (!r) return;
      burst(R.puff, 10, r.x, 0.3, r.z, { color: CREAM, power: 1.5 });
      burst(R.clips[0], 16, r.x, 0.4, r.z, { color: colorOf(e.by), power: 1.6, spread: 0.8 });
      if (e.lost) hayBurst(r.x, 1.6, r.z, e.lost);
      ring(DECAL.ring, r.x, r.z, 0.6, 3, 0.45, colorOf(e.by), { thick: 0.2 });
      shake(0.3, r.x, r.z, e.me);
      if (e.me && !calm) stage.fx.fovKick(-6);
    },
    prop(e, f) {
      const p = f.arena.props[e.index];
      if (!p || e.solid || p.kind === 'river' || p.kind === 'freeze') return;
      const n = Math.max(1, Math.min(9, Math.round((Math.max(p.rx, p.rz) * 2) / 1.6))), long = p.rx > p.rz ? 0 : 1, c = Math.cos(p.turn ?? 0), s = Math.sin(p.turn ?? 0);
      for (let i = 0; i < n; i++) {
        const a = n > 1 ? (i / (n - 1) - 0.5) * 2 * (long ? p.rz : p.rx) : 0, lx = long ? 0 : a, lz = long ? a : 0, x = p.x + lx * c + lz * s, z = p.z - lx * s + lz * c;
        if (p.kind === 'hay') burst(R.straw, 9, x, 0.9, z, { color: HAY, power: 1.2, spread: 0.5 }), burst(R.puff, 3, x, 0.6, z, { color: CREAM, power: 1.3 });
        else if (p.kind === 'snowman') burst(R.snow, 30, x, 1.2, z, { power: 1.3, size: 1.5, spread: 0.6 }), burst(R.puff, 6, x, 0.8, z, { color: WHITE, power: 1.3 });
        else burst(R.puff, 3, x, 0.3, z, { color: CREAM, power: 1.4 }), burst(R.shard, 4, x, 0.8, z, { color: p.kind === 'fence' ? WHITE : WOOD, power: 0.9 });
      }
      shake(0.2, p.x, p.z, false);
    },
    bump(e, f) {
      const what = MOVERS[e.kind], mine = e.me;
      if (what === 'duck' || what === 'duckling') burst(R.feather, 9, e.x, 0.8, e.z, { color: what === 'duck' ? CREAM : tone('#ffe04a'), size: 0.85 }), burst(R.star, 3, e.x, 1, e.z);
      else if (what === 'sheep') burst(R.puff, 8, e.x, 0.9, e.z, { colors: WOOL, power: 1.3 }), burst(R.star, 5, e.x, 1, e.z), burst(R.hoop, 1, e.x, 1, e.z, { exact: true, size: 1.4 });
      else if (what === 'molehill' || what === 'mole') burst(R.clod, 16, e.x, 0.3, e.z, { power: 1.15 }), burst(R.puff, 5, e.x, 0.4, e.z, { color: tone('#d9b48a') });
      else if (what === 'snowball') burst(R.snow, 22, e.x, 0.8, e.z, { power: 1.2, size: 1.3 });
      else if (what === 'golfball') burst(R.burst, 1, e.x, 0.6, e.z, { exact: true, color: WHITE, size: 0.9 }), burst(R.clips[0], 9, e.x, 0.4, e.z, { color: TIPS[0] }), burst(R.dust, 4, e.x, 0.3, e.z, { color: CREAM });
      else if (what === 'saw') burst(R.spark, 12, e.x, 0.7, e.z);
      else burst(R.star, 5, e.x, 0.9, e.z), burst(R.dust, 4, e.x, 0.4, e.z, { color: CREAM });
      shake(0.1, e.x, e.z, mine);
      void f;
    },
    whistle(e, f) {
      for (const m of f.mowers) { const r = m && at(m.slot); if (r) burst(R.puff, 5, r.x, 0.4, r.z, { color: CREAM, power: 1.2 }); }
    },
    seat(e) {
      const r = at(e.slot);
      if (!r) return;
      burst(R.puff, 8, r.x, 0.6, r.z, { color: CREAM, power: 1.2 });
      if (e.how !== 2) burst(R.star, 10, r.x, 1.2, r.z, { color: colorOf(e.slot) }), ring(DECAL.ring, r.x, r.z, 0.5, 3, 0.5, colorOf(e.slot));
    },
    fence(e, f) {
      for (let z = -f.arena.h / 2 + 1; z < f.arena.h / 2; z += 1.6) burst(R.puff, 2.4, 0, 0.3, z, { color: CREAM, power: 1.5 }), burst(R.shard, 1.6, 0, 0.8, z, { color: WHITE, power: 0.8 });
      shake(0.34, 0, focus.y, Math.abs(focus.x) < 12);
    },
    sweep(e, f) { for (const m of f.mowers) if (m && m.info.team === e.team) hooray(m.slot, 34); },
    round(e, f) { for (const m of f.mowers) if (m && m.info.team === e.winner) hooray(m.slot, 26); },
    gate(e, f) {
      for (const m of f.mowers) if (m) hooray(m.slot, 16);
      const p = f.arena.props.find((q) => q.kind === 'gate' && q.bed === e.bed);
      if (p) burst(R.confetti, 40, p.x, 1, p.z, { colors: PRISM, spread: 1.5 }), burst(R.star, 12, p.x, 1.2, p.z, { colors: PRISM });
    },
    mole(e) {
      burst(R.clod, e.state === 1 ? 8 : 13, e.x, 0.3, e.z);
      burst(R.dust, 4, e.x, 0.3, e.z, { color: tone('#d9b48a') });
      if (e.state === 1) hayBurst(e.x, 1, e.z, 1, 0.8);
      if (e.state === 2) burst(R.star, 8, e.x, 1, e.z), burst(R.coin, 4, e.x, 0.9, e.z), burst(R.swirl, 2, e.x, 1.4, e.z);
    },
    weed(e) {
      if (e.state <= 1) burst(R.petal, e.state ? 7 : 12, e.x, 0.7, e.z, { colors: PURPLES, power: 0.9 }), ring(DECAL.ring, e.x, e.z, Math.max(0.4, (e.r || 1) - 1), (e.r || 1) + 0.4, 0.7, LILAC, { thick: 0.12 });
      else burst(R.petal, e.state === 3 ? 26 : 9, e.x, 0.9, e.z, { colors: PURPLES, power: 1.2 }), burst(R.burst, 1, e.x, 1, e.z, { exact: true, color: LILAC, size: e.state === 3 ? 1.6 : 0.9 }), e.state === 3 && (burst(R.heart, 7, e.x, 1.2, e.z, { colors: PURPLES, power: 1.6 }), burst(R.leaf, 10, e.x, 0.6, e.z), ring(DECAL.ring, e.x, e.z, 0.6, (e.r || 3) + 1, 0.6, LEAFY), shake(0.2, e.x, e.z, false));
    },
    bramble(e) {
      if (e.state === 0) burst(R.leaf, 26, e.x, 0.6, e.z, { spread: 2, power: 1.5 }), burst(R.clod, 16, e.x, 0.4, e.z, { spread: 1.5, power: 1.3 }), ring(DECAL.ring, e.x, e.z, 1, 7, 0.8, SUNNY[0]), shake(0.5, e.x, e.z, true);
      else if (e.state === 1) burst(R.petal, 8, e.x, 4, e.z, { colors: SUNNY, spread: 0.9, power: 0.9 });
      else if (e.state === 2) {
        spray(R.fluff, phone ? 34 : 80, e.x, 4.2, e.z, { colors: DOWN, power: 1.5, spread: 0.8, size: 1.2 });
        burst(R.puff, 18, e.x, 3.2, e.z, { color: WHITE, power: 3, size: 1.8 });
        for (let i = 0; i < 3; i++) ring(DECAL.ring, e.x, e.z, 1, 9 + i * 2, 0.8, WHITE, { wait: i * 0.12, thick: 0.09, alpha: 0.8 });
        shake(0.5, e.x, e.z, true);
      } else {
        spray(R.petal, phone ? 40 : 90, e.x, 4, e.z, { colors: SUNNY, power: 1.6, spread: 1, size: 1.4 });
        burst(R.confetti, 60, e.x, 3, e.z, { colors: PRISM, power: 1.2 });
        burst(R.fluff, 20, e.x, 4.4, e.z, { colors: DOWN });
        burst(R.glow, 1, e.x, 3.5, e.z, { exact: true, size: 14, color: SUNNY[2] });
        shake(0.7, e.x, e.z, true);
      }
    },
    rope(e) {
      for (const slot of [e.a, e.b]) {
        const r = slot < 8 ? at(slot) : null;
        if (!r) continue;
        if (e.state === 2) burst(R.zap, 7, r.x, 1.2, r.z, { colors: PRISM }), burst(R.star, 5, r.x, 1.3, r.z), burst(R.burst, 1, r.x, 1.2, r.z, { exact: true, color: PRISM[0], size: 0.9 });
        else burst(R.glint, e.state ? 3 : 7, r.x, 1, r.z, { colors: PRISM, power: 1.8, spread: 0.4 });
      }
      if (e.state === 2) shake(0.3, at(e.a)?.x ?? 0, at(e.a)?.z ?? 0, e.me);
    },
    tough(e, f) {
      burst(R.burst, 1, e.x, 0.8, e.z, { exact: true, color: BEDS[Math.max(0, bedAt(f, e.x, e.z))], size: 0.7 });
      burst(R.spark, 9, e.x, 0.7, e.z);
    },
    star(e, f) { for (const m of f.mowers) if (m) hooray(m.slot, 14); },
  };
  function upgrade(slot, color, mine) {
    const r = at(slot), c = tone(color ?? '#ffd23f');
    if (!r) return;
    ring(DECAL.ring, r.x, r.z, 0.5, 3.1, 0.5, c, { thick: 0.18 });
    ring(DECAL.ring, r.x, r.z, 0.5, 2.3, 0.45, WHITE, { thick: 0.07, wait: 0.08 });
    burst(R.star, 9, r.x, 0.9, r.z, { color: c, power: 1.1 });
    burst(R.glint, 9, r.x, 0.8, r.z, { color: WHITE, spread: 1.1, power: 2.2 });
    if (mine) shake(0.2, r.x, r.z, true);
  }
  function hooray(slot, n) {
    const r = at(slot);
    if (r) burst(R.confetti, n, r.x, 1, r.z, { colors: PRISM, spread: 0.5 }), burst(R.star, n * 0.3, r.x, 1.3, r.z, { colors: PRISM });
  }
  /** A sold bale lands on the counter. actors.js calls this. */
  function landed(to) {
    if (frame) burst(R.coin, 0.7, to.x, to.y + 0.3, to.z, { power: 0.75 }), burst(R.wisp, 1.5, to.x, to.y, to.z, { color: HAY });
  }
  const V = new THREE.Vector3();

  return {
    arena() {
      bits.clear();
      goldLeft = cheer = gleam = 0;
      for (const r of rings) r.t = 1;
      for (const w of was) w.seen = false;
    },
    frame(f) {
      frame = f;
      if (calm !== (settings.motion === false)) level();
      if (stage.actors) stage.actors.onSold = landed;
      clippings(f);
      for (const m of f.mowers) if (m) mower(f, m, f.dt);
      glitter(f, f.dt);
      if (f.screen === 'results') party(f, f.dt);
      bits.update(f.dt);
      const decals = stage.actors?.decals;
      for (const r of rings) {
        if (r.t >= 1) continue;
        if (r.wait > 0) { r.wait -= f.dt; continue; }
        r.t = Math.min(1, r.t + f.dt / r.life);
        const k = 1 - (1 - r.t) ** 3;
        decals?.add(r.shape, r.x, 0.05, r.z, r.from + (r.to - r.from) * k, r.color, r.alpha * (1 - r.t * r.t), r.look);
      }
      stage.actors?.flush();
    },
    event(e, f) {
      frame = f;
      EVENTS[e.type]?.(e, f);
    },
    quality(q) {
      quality = Math.min(1, q.particles ?? 1);
      level();
    },
    /** For tests: particles in use. */
    count: () => bits.count(),
    dispose() {
      if (stage.actors?.onSold === landed) stage.actors.onSold = null;
      bits.dispose();
    },
  };
}
export { INK, LAVA, pop };
