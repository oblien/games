// Conductor of everything that flashes, flies or lies on the floor for a while: arrows and their ribbons, bow spirits, blasts, zones, movers, splashes.
// Driven only by the ViewState: events start one-off effects, zones and movers are drawn as long as they are there.
// Always on: 5 draw calls (arrows, spirits, magic, particles, ground). Everything else is a small instanced mesh that is only drawn while its ability runs.
import * as THREE from 'three';
import { createParticles } from '../../../../../shared/gfx.js';
import { ACT, CFG, FLAG, PALETTE, SLOT_COLORS, TEAMS } from '../../config.js';
import { HERO, SPECIAL, ULTIMATE } from '../../data/heroes.js';
import { createGround, PATCH } from './ground.js';
import { createMagic } from './magic.js';
import { createProps } from './props.js';
import { createSpirits } from './spirits.js';

const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), GOLD = new THREE.Color(PALETTE.crown);
/** The bow whose colours a special arrow wears. */
const SPECIAL_BOW = { gust: 'hunting', boom: 'heavy', flare: 'long', swap: 'recurve', bramble: 'wild', ice: 'frost', rod: 'storm', magnet: 'void' };
const KIND_BOW = { ...SPECIAL_BOW, falcon: 'hunting', dragon: 'heavy', sunbeam: 'long', monkey: 'recurve', hedge: 'wild', snowball: 'frost', cloud: 'storm', rift: 'void' };
const INK = Object.fromEntries(Object.entries({ ice: '#9fe6ff', dragon: '#ff5a1c', rift: '#ff59cf', cloud: '#38edff', hedge: '#8aff5a', bramble: '#9dff6a', rod: '#38edff', white: '#ffffff', wind: '#cdeeff', fire: '#ffab4a', dust: '#e6d6b4', pink: PALETTE.drum, purple: '#c08cff', gold: PALETTE.crown }).map(([k, c]) => [k, new THREE.Color(c)]));
const TEAM_INK = TEAMS.map((t) => new THREE.Color(t.color)), SLOT_INK = SLOT_COLORS.map((c) => new THREE.Color(c));
const HERO_INK = Object.fromEntries(Object.values(HERO).map((h) => [h.id, new THREE.Color(h.color)]));

const RECIPES = {
  feathers: { sprite: 'leaf', count: 14, life: [1.4, 2.8], speed: [1.5, 4.5], cone: 130, gravity: 2.2, drag: 2.4, size: [0.14, 0.26], colors: ['#ffffff', '#cfe0f5', '#5f83b5'], flutter: 1.6, spin: [-4, 4], radius: 0.25, land: true },
  chips: { sprite: 'shard', count: 7, life: [0.35, 0.8], speed: [2, 5], cone: 70, gravity: 14, drag: 0.6, size: [0.05, 0.12], colors: ['#d8cbb2', '#b8aa90', '#efe6d2'], spin: [-12, 12], land: true },
  tick: { sprite: 'puff', count: 3, life: [0.25, 0.5], speed: [0.4, 1.3], cone: 70, gravity: -0.4, drag: 3, size: [0.1, 0.18], grow: 2.4, colors: ['#efe3cc'], alpha: 0.55, radius: 0.04 },
  cloth: { sprite: 'square', count: 9, life: [0.6, 1.2], speed: [2, 5], cone: 100, gravity: 7, drag: 1.6, size: [0.07, 0.13], colors: ['#ffffff'], flutter: 1, spin: [-9, 9], land: true },
  whiff: { sprite: 'streak', count: 7, life: [0.18, 0.34], speed: [3, 6], cone: 180, drag: 3, size: [0.05, 0.09], grow: 0.4, colors: ['#ffffff'], alpha: 0.9, stretch: 0.16, glow: 1.3 },
  wind: [
    { sprite: 'streak', count: 26, life: [0.25, 0.5], speed: [8, 17], cone: 100, drag: 3.4, size: [0.06, 0.12], grow: 0.4, colors: ['#ffffff', '#bfeaff'], additive: 0.4, glow: 1.5, stretch: 0.14 },
    { sprite: 'puff', count: 12, life: [0.4, 0.8], speed: [4, 8], cone: 92, drag: 4, size: [0.35, 0.6], grow: 2.4, colors: ['#f4fbff'], alpha: 0.4, radius: 0.4 },
  ],
  snowburst: [
    { sprite: 'puff', count: 22, life: [0.5, 1.1], speed: [3, 8], cone: 110, gravity: 6, drag: 2.2, size: [0.35, 0.8], grow: 1.8, colors: ['#ffffff', '#dcebfb'], alpha: 0.95, radius: 0.8 },
    { sprite: 'dot', count: 26, life: [0.6, 1.2], speed: [4, 10], cone: 95, gravity: 15, drag: 0.7, size: [0.09, 0.24], colors: ['#ffffff'], land: true, radius: 0.8 },
  ],
  splat: { sprite: 'drop', count: 16, life: [0.35, 0.75], speed: [2, 6], cone: 85, gravity: 13, drag: 0.6, size: [0.08, 0.2], grow: 0.5, colors: ['#e3261a', '#ff5a36', '#ffc45e'], stretch: 0.05 },
  ember: { sprite: 'glint', count: 1, life: [0.35, 0.8], speed: [0.4, 1.4], cone: 180, gravity: -0.8, drag: 1.4, size: [0.07, 0.16], grow: 0.2, colors: ['#ffffff'], additive: 0.9, glow: 2, spin: [-3, 3], radius: 0.12 },
  rain: { sprite: 'streak', count: 1, life: [0.45, 0.55], speed: [15, 17], cone: 3, size: [0.035, 0.05], colors: ['#a8d4ff'], alpha: 0.6, stretch: 0.035, radius: 5.6 },
  haze: { sprite: 'puff', count: 10, life: [0.5, 1], speed: [0.8, 2.6], cone: 150, gravity: -0.7, drag: 2.4, size: [0.4, 0.75], grow: 2.2, colors: ['#ffffff'], alpha: 0.6, spin: [-1, 1], radius: 0.35 },
};
/** What ctx.burst(kind) means. */
const BURSTS = { dust: 'dust', confetti: 'confetti', sparkle: 'magic', splash: 'splash', feathers: 'feathers', chips: 'chips', puff: 'haze' };

/** @param {import('../../types.js').ViewContext} ctx */
export function createEffects(ctx) {
  const { scene, camera, settings } = ctx, full = settings.tier === 2;
  const spirits = createSpirits(ctx), magic = createMagic(ctx), ground = createGround(ctx), props = createProps(ctx), dots = createParticles(scene, { max: full ? 800 : 250 });
  for (const k in RECIPES) dots.define(k, RECIPES[k]);
  const at = new THREE.Vector3(), dir = new THREE.Vector3(), to = new THREE.Vector3(), q = new THREE.Quaternion(), roll = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0), axis = new THREE.Vector3();
  const flights = new Map(), stuck = [], spare = [], holds = new Map(), last = new Map(), zones = new Map(), movers = new Map(), tomatoes = [];
  let world = -1, view = null, clock = 0;

  // ---- small helpers -----------------------------------------------------------------------------------------------
  const calm = () => settings.reducedMotion;
  /** amount: share of the recipe's number. */
  function dust(name, x, y, z, { amount = 1, color, scale = 1, power = 1, d = undefined, floor = undefined, n = undefined } = {}) {
    const far = Math.hypot(x - camera.position.x, y - camera.position.y, z - camera.position.z);
    if (far > 70) return;
    dots.emit(name, at.set(x, y, z), { count: n, amount: amount * (full ? 1 : 0.45) * (far > 35 ? 0.5 : 1), color, scale, power, dir: d, floor: floor ?? Math.max(0, y - 2.2) });
  }
  const who = (i) => view.archers.find((a) => a.i === i);
  const bowOf = (i) => (view.rules?.sameBow ? 'hunting' : HERO[who(i)?.hero]?.look.bow ?? 'hunting');
  const inkOf = (i) => HERO_INK[who(i)?.hero] ?? INK.white;
  const teamInk = (team, slot) => (view.rules?.teams && team !== null && team !== undefined ? TEAM_INK[team] : SLOT_INK[(slot ?? 0) % 8]);
  const mine = (i) => !!view.me && i === view.me.i;
  /** Where the arrow of an archer leaves, also when nobody can say exactly. */
  function bowPoint(a, out) {
    if (!ctx.bow(a.i, out)) out.set(a.x + Math.cos(a.yaw) * CFG.BOW_OUT, a.y + CFG.BOW_Y, a.z + Math.sin(a.yaw) * CFG.BOW_OUT);
    return out;
  }
  const aimDir = (yaw, pitch, out) => out.set(Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), Math.sin(yaw) * Math.cos(pitch));
  function shake(x, z, k, reach = 30) {
    const b = view.body, d = Math.hypot(b.x - x, b.z - z);
    if (d < reach) ctx.shake(k * (1 - d / reach) ** 1.5);
  }

  // ---- blasts ------------------------------------------------------------------------------------------------------
  const BLAST = {
    gust(e) {
      dust('wind', e.x, e.y + 0.3, e.z);
      dust('leaves', e.x, e.y + 0.4, e.z, { amount: 0.7, power: 2.4 });
      ground.mark(PATCH.ring, e.x, Math.max(0, e.y - 1), e.z, e.r * 1.25, 0.5, '#d8f3ff');
      ground.mark(PATCH.dust, e.x, Math.max(0, e.y - 1), e.z, e.r * 1.1, 0.7, '#efe6d0');
      magic.impact(e.x, e.y + 0.4, e.z, 'hunting', 0.55);
      shake(e.x, e.z, 0.35, 18);
    },
    boom(e) {
      dust('explosion', e.x, e.y + 0.4, e.z, { scale: 1.15 });
      dust('debris', e.x, e.y + 0.3, e.z, { amount: 0.8 });
      ground.mark(PATCH.ring, e.x, e.y, e.z, e.r * 1.3, 0.42, '#ffb45a');
      ground.mark(PATCH.scorch, e.x, Math.max(0, e.y - 0.4), e.z, e.r * 0.8, 6);
      spirits.impact(e.x, e.y + 0.8, e.z, 'heavy', 1, 0.55, mine(e.i));
      shake(e.x, e.z, 0.55, 26);
    },
    pop(e) {
      dust('explosion', e.x, e.y + 0.3, e.z, { scale: 0.55, amount: 0.5, power: 0.7 });
      ground.mark(PATCH.ring, e.x, e.y, e.z, e.r * 1.2, 0.3, '#ffb45a');
      shake(e.x, e.z, 0.2, 14);
    },
    dragon(e) {
      dust('explosion', e.x, e.y + 0.6, e.z, { scale: 2.1, amount: 1.4, power: 1.5 });
      dust('fire', e.x, e.y + 0.3, e.z, { amount: 4, scale: 2.4, power: 3 });
      dust('debris', e.x, e.y + 0.3, e.z, { amount: 1.6, power: 1.5, scale: 1.4 });
      for (let i = 0; i < 3; i++) ground.mark(PATCH.ring, e.x, e.y, e.z, e.r * (1.15 + i * 0.35), 0.4 + i * 0.14, i ? '#ffd27a' : '#ff6a2a');
      ground.mark(PATCH.dust, e.x, e.y, e.z, e.r * 1.6, 0.9, '#e8c79a');
      ground.mark(PATCH.scorch, e.x, e.y, e.z, e.r * 0.95, 9);
      magic.impact(e.x, e.y + 1.4, e.z, 'heavy', 1.5);
      spirits.impact(e.x, e.y + 1.8, e.z, 'heavy', 1, 1.25, true);
      shake(e.x, e.z, 1, 45);
    },
    rift(e) {
      dust('magic', e.x, e.y, e.z, { amount: 2.4, color: '#ff7ad8', scale: 1.3, power: 3 });
      dust('sparks', e.x, e.y, e.z, { amount: 1.5, color: '#ffb35e', power: 1.3 });
      ground.mark(PATCH.ring, e.x, Math.max(0, e.y - 0.9), e.z, 4.6, 0.45, '#ff59cf');
      ground.mark(PATCH.ring, e.x, Math.max(0, e.y - 0.9), e.z, 7.5, 0.7, '#ffc46a');
      magic.impact(e.x, e.y + 0.5, e.z, 'void', 1.5);
      spirits.impact(e.x, e.y + 0.6, e.z, 'void', 1, 1.1, true);
      shake(e.x, e.z, 0.7, 30);
    },
    snowball(e) {
      dust('snowburst', e.x, e.y, e.z, { amount: 1.3, scale: 1.3 });
      ground.mark(PATCH.snow, e.x, Math.max(0, e.y - 1.4), e.z, 3.4, 7);
      ground.mark(PATCH.ring, e.x, Math.max(0, e.y - 1.4), e.z, 4.5, 0.45, '#ffffff');
      magic.impact(e.x, e.y, e.z, 'frost', 0.9);
      shake(e.x, e.z, 0.6, 26);
    },
    bolt(e) {
      // From the cloud it belongs to, or out of the blue sky
      let top = e.y + 13;
      for (const z of view.zones) if (z.k === 'cloud' && Math.hypot(z.x - e.x, z.z - e.z) <= z.r + 1) top = z.y + 7.2;
      const x = e.x + (Math.random() - 0.5) * 3, z = e.z + (Math.random() - 0.5) * 3;
      magic.strike(x, top, z, e.x, e.y + 0.1, e.z, { width: 0.2, life: 0.34 });
      magic.strike(x, top, z, e.x + (Math.random() - 0.5), e.y + 0.6, e.z + (Math.random() - 0.5), { width: 0.09, life: 0.42 });
      dust('sparks', e.x, e.y + 0.3, e.z, { amount: 1.1, color: '#bdf4ff' });
      dust('zap', e.x, e.y + 1, e.z, { amount: 0.8 });
      ground.mark(PATCH.ring, e.x, e.y, e.z, Math.max(1.6, e.r), 0.35, '#7fe9ff');
      ground.mark(PATCH.scorch, e.x, e.y, e.z, 0.7, 3);
      props.flash();
      shake(e.x, e.z, 0.3, 16);
    },
    sunbeam(e) {
      magic.impact(e.x, e.y, e.z, 'long', 0.7);
      dust('sparks', e.x, e.y, e.z, { amount: 1.3, color: '#ffd98a' });
      shake(e.x, e.z, 0.6, 24);
    },
    magnet(e) {
      dust('magic', e.x, e.y + 0.4, e.z, { color: '#ff7ad8', amount: 1.2 });
      ground.mark(PATCH.ring, e.x, e.y, e.z, e.r, 0.5, '#ff59cf');
      magic.impact(e.x, e.y + 0.6, e.z, 'void', 0.6);
    },
    falcon(e) {
      dust('feathers', e.x, e.y + 0.4, e.z, { amount: 0.9 });
      spirits.impact(e.x, e.y + 0.3, e.z, 'hunting', 1, 0.5, mine(e.i));
    },
    feathers(e) {
      dust('feathers', e.x, e.y, e.z);
      dust('haze', e.x, e.y, e.z, { amount: 0.5, color: '#eaf4ff', scale: 0.7 });
    },
    monkey(e) {
      dust('haze', e.x, e.y, e.z, { amount: 1.3, color: '#d9b8ff' });
      dust('confetti', e.x, e.y + 0.3, e.z, { amount: 0.4, color: '#ffd21f', power: 0.6 });
      dust('stars', e.x, e.y + 0.6, e.z);
      magic.impact(e.x, e.y, e.z, 'recurve', 0.5);
    },
    puff(e) {
      dust('haze', e.x, e.y, e.z, { amount: 1.6, color: '#c79cff', scale: 1.2 });
      dust('ember', e.x, e.y, e.z, { n: 12, color: '#e2c4ff', scale: 1.4, power: 2 });
    },
    hedge(e) {
      for (let i = -2; i <= 2; i++) dust('leaves', e.x + i * 1.2, e.y, e.z, { amount: 0.9, power: 2 });
      dust('petals', e.x, e.y + 0.6, e.z, { amount: 1.5, power: 2 });
      dust('debris', e.x, e.y, e.z, { color: '#6b4423', amount: 0.8 });
      shake(e.x, e.z, 0.25, 16);
    },
  };

  // ---- events ------------------------------------------------------------------------------------------------------
  function impactDust(e, ink) {
    // Floor of the arenas is stone and grass, solids are stone. Wood and hedge have leaves and splinters.
    const hedge = e.s === -2, mover = e.s === -3;
    dust('chips', e.x, e.y, e.z, { amount: hedge ? 0.4 : 0.8, color: hedge ? '#7fbf4a' : mover ? '#ffffff' : undefined, power: 0.8 });
    dust('tick', e.x, e.y, e.z, { color: hedge ? '#8cc75a' : undefined });
    dust('ember', e.x, e.y, e.z, { n: 3, color: '#' + ink.getHexString() });
  }
  const ON = {
    'my:shot'(e) {
      const a = view.me, ult = !!ULTIMATE[e.k];
      if (!a) return;
      spirits.release(bowPoint(a, at), KIND_BOW[e.k] ?? bowOf(a.i), e.part, ult ? 1 : 0, true);
      if (ult) magic.impact(at.x, at.y, at.z, KIND_BOW[e.k], 0.35);
      if (e.o) dust('ember', at.x, at.y, at.z, { n: 10, color: PALETTE.crown, power: 2 });
      ctx.punch(ult ? 1.6 : e.o ? 0.8 : 0.4);
    },
    'my:spark'(e) {
      if (Math.hypot(e.x - view.body.x, e.z - view.body.z) > 60) return;
      impactDust({ ...e, s: 0 }, view.me ? inkOf(view.me.i) : INK.white);
    },
    shot(e) {
      if (mine(e.i) && e.n !== -1) return;
      const a = who(e.i);
      if (!a) return;
      if (e.n === -1) at.set(e.x, e.y, e.z);
      else bowPoint(a, at);
      spirits.release(at, KIND_BOW[e.k] ?? bowOf(e.i), 0.8, 0, false);
    },
    cast(e) {
      const a = who(e.i), bow = KIND_BOW[e.k] ?? 'hunting';
      if (!mine(e.i) && a) spirits.release(bowPoint(a, at), bow, 1, 1, false), magic.impact(at.x, at.y, at.z, bow, 0.5);
      dust('ember', e.x, e.y, e.z, { n: 14, color: HERO[a?.hero]?.color, power: 3 });
      shake(e.x, e.z, 0.25, 20);
    },
    stick(e) {
      const f = [...flights.values()].find((x) => x.id === e.a);
      const own = f?.mine, ink = f ? inkOf(f.i) : INK.white;
      if (!own) impactDust(e, ink);
      if (f) (f.landed = true), (f.x = e.x), (f.y = e.y), (f.z = e.z);
      spirits.impact(e.x, e.y, e.z, f ? (KIND_BOW[f.k] ?? bowOf(f.i)) : 'hunting', 0.8, 0, !!own);
      if (!f || e.s === -3 || SPECIAL[e.k]) return;
      const s = stuck.length >= (full ? 48 : 30) ? stuck.shift() : spare.pop() ?? { q: new THREE.Quaternion(), ink: new THREE.Color() };
      dir.set(f.vx, f.vy, f.vz).normalize();
      Object.assign(s, { x: e.x + dir.x * 0.13, y: e.y + dir.y * 0.13, z: e.z + dir.z * 0.13, t: 0, life: e.s === -2 ? 2 : 60, seed: Math.random() * 6 });
      s.q.setFromUnitVectors(X, dir);
      s.ink.copy(f.golden ? GOLD : ink);
      stuck.push(s);
    },
    hit(e) {
      const a = who(e.i), p = last.get(e.i) ?? a;
      if (!p) return;
      const x = p.x + (e.ox ?? 0), y = p.y + (e.oy ?? 1), z = p.z + (e.oz ?? 0), bow = e.by >= 0 ? (KIND_BOW[e.k] ?? bowOf(e.by)) : 'hunting';
      if (e.k === 'bramble' || e.k === 'cloud') return void dust('cloth', x, y, z, { amount: 0.5, color: '#' + teamInk(a?.team, e.i).getHexString() });
      dust('cloth', x, y, z, { amount: e.h ? 1.4 : 0.8, color: '#' + teamInk(a?.team, e.i).getHexString() });
      dust('hit', x, y, z, { scale: e.h ? 1.3 : 0.75, amount: e.h ? 1 : 0.6 });
      spirits.impact(x, y, z, bow, 1, e.h ? 0.42 : 0, mine(e.by));
      if (mine(e.by)) ctx.punch(e.h ? 2 : 0.7);
      if (mine(e.i)) ctx.shake(Math.min(0.5, 0.12 + (e.d ?? 0) / 160));
    },
    dodge(e) {
      const p = who(e.i);
      if (!p) return;
      dust('whiff', p.x, p.y + 0.9, p.z, { amount: 1.6 });
      ground.mark(PATCH.ring, p.x, p.y, p.z, 1.6, 0.35, '#ffffff');
    },
    pop(e) {
      const p = last.get(e.i) ?? who(e.i);
      if (!p) return;
      const y = p.y + CFG.BODY_H + (e.left ?? 0) * CFG.HAT.SIZE + 0.2, color = '#' + teamInk(who(e.i)?.team, e.i).getHexString();
      dust('confetti', p.x, y, p.z, { n: Math.min(40, 8 + e.n * 5), power: 0.55, scale: 0.8 });
      dust('cloth', p.x, y, p.z, { amount: 0.8, color });
      if (mine(e.by) && e.why === 'tower') ctx.punch(1.5);
    },
    defeat(e) {
      const p = last.get(e.i) ?? who(e.i);
      if (!p) return;
      const color = '#' + teamInk(who(e.i)?.team, e.i).getHexString();
      if (e.how === 'fall') {
        dust('splash', p.x, -7.5, p.z, { scale: 2, power: 1.6 });
        return;
      }
      dust('haze', p.x, p.y + 0.8, p.z, { amount: 1.5, color: '#fff3dc' });
      dust('feathers', p.x, p.y + 1, p.z, { amount: 0.9, color });
      dust('stars', p.x, p.y + 1.4, p.z, { amount: 1.2 });
      ground.mark(PATCH.ring, p.x, p.y, p.z, 2.6, 0.45, color);
      if (mine(e.by)) ctx.punch(4);
      if (mine(e.i)) ctx.shake(0.55);
    },
    gone(e) {
      const f = [...flights.values()].find((x) => x.id === e.a);
      if (f && f.y < -2) dust('splash', f.x, -7.5, f.z, { scale: 0.8, amount: 0.6 });
    },
    blast(e) {
      if ((e.k === 'dragon' || e.k === 'rift') && played.get(e.k) > view.host - 1500) return; // shown at the right moment already, see zones
      BLAST[e.k]?.(e);
    },
    warp(e) {
      const color = '#b57bff', p = last.get(e.i);
      if (e.why !== 'swap') return;
      for (const s of [p, e]) if (s) dust('haze', s.x, s.y + 1, s.z, { amount: 1, color }), dust('magic', s.x, s.y + 1, s.z, { color: '#d9b0ff' }), ground.mark(PATCH.ring, s.x, s.y, s.z, 1.7, 0.4, color);
      if (p) magic.strike(p.x, p.y + 1.1, p.z, e.x, e.y + 1.1, e.z, { bow: 'recurve', width: 0.12, life: 0.4 });
      magic.impact(e.x, e.y + 1, e.z, 'recurve', 0.5);
    },
    spawn(e) {
      const color = '#' + teamInk(who(e.i)?.team, e.i).getHexString();
      ground.mark(PATCH.ring, e.x, 0, e.z, 1.9, 0.6, color);
      dust('ember', e.x, 0.3, e.z, { n: 14, color, power: 2, d: Y });
    },
    slip(e) {
      dust('stars', e.x, 0.8, e.z);
      dust('dust', e.x, 0.1, e.z, { amount: 0.7 });
    },
    heal(e) {
      const p = who(e.i);
      if (p) dust('heal', p.x, p.y + 0.5, p.z, { amount: clamp((e.n ?? 5) / 14, 0.25, 1.2) });
    },
    roll(e) {
      const p = who(e.i);
      if (p && !mine(e.i)) dust('dust', p.x, p.y + 0.1, p.z, { amount: 0.7 });
    },
    'my:roll': () => dust('dust', view.body.x, view.body.y + 0.1, view.body.z, { amount: 0.8 }),
    'my:vault': () => dust('dust', view.body.x, view.body.y + 0.5, view.body.z, { amount: 0.4 }),
    'my:land'() {
      dust('dust', view.body.x, view.body.y + 0.05, view.body.z, { amount: 1.2 });
      ground.mark(PATCH.dust, view.body.x, view.body.y, view.body.z, 1.6, 0.5, '#e6d6b4');
      ctx.shake(0.14);
    },
    pad(e) {
      const p = who(e.i);
      if (!p || mine(e.i)) return;
      dust('dust', p.x, p.y + 0.1, p.z);
      ground.mark(PATCH.ring, p.x, p.y, p.z, 2, 0.4, PALETTE.drum);
    },
    'my:pad'() {
      dust('dust', view.body.x, view.body.y + 0.1, view.body.z, { amount: 1.2 });
      ground.mark(PATCH.ring, view.body.x, view.body.y, view.body.z, 2, 0.4, PALETTE.drum);
      ctx.punch(-8);
    },
    grab(e) {
      const p = who(e.i);
      if (p) dust('ember', p.x, p.y + CFG.BODY_H + (e.n ?? 1) * CFG.HAT.SIZE, p.z, { n: e.save ? 12 : 5, color: e.save ? '#ffffff' : '#ffe08a', power: 1.6 });
    },
    bank(e) {
      const s = view.stands.find((d) => d.team === e.t);
      if (s) dust('coins', s.x, 2.2, s.z, { amount: 0.5 + Math.min(1, (e.row ?? 1) * 0.12) });
    },
    rob(e) {
      const s = view.stands.find((d) => d.team === e.t);
      if (s) dust('cloth', s.x, 2, s.z, { color: TEAMS[e.t]?.color });
    },
    take(e) {
      const p = who(e.i);
      if (p) dust(e.k === 'pie' ? 'heal' : 'magic', p.x, p.y + 1, p.z);
    },
    segment(e) {
      ctx.shake(e.on === 2 ? 0.5 : 0.22);
    },
    tomato(e) {
      const t = tomatoes.length >= 12 ? tomatoes.shift() : {};
      tomatoes.push(Object.assign(t, { i: e.i, x: e.x, y: e.y, z: e.z, vx: e.vx, vy: e.vy, vz: e.vz, t: clamp((view.time - e.t) / 1000, 0, 0.3) }));
    },
    splat(e) {
      const k = tomatoes.findIndex((t) => t.i === e.by);
      if (k >= 0) tomatoes.splice(k, 1);
      dust('splat', e.x, e.y, e.z);
      if (e.y < 0.6) ground.mark(PATCH.splat, e.x, 0, e.z, 0.75, 9);
      else {
        ground.mark(PATCH.splat, e.x, 0, e.z, 0.55, 7);
        dust('splat', e.x, e.y, e.z, { amount: 0.6, power: 0.4 });
      }
      if (mine(e.i)) ctx.shake(0.25);
    },
  };
  const played = new Map();

  // ---- arrows ------------------------------------------------------------------------------------------------------
  function drawArrows(dt) {
    const eye = camera.position, me = view.me;
    for (const f of flights.values()) f.seen = false;
    for (const a of view.arrows) {
      const key = a.mine ? -a.n - 1 : a.id;
      let f = flights.get(key);
      if (!f) {
        f = { key, id: a.id, i: a.i, k: a.k, mine: a.mine, golden: a.golden, x: a.x, y: a.y, z: a.z, vx: a.vx, vy: a.vy, vz: a.vz, g: 0, age: 0, ox: 0, oy: 0, oz: 0, len: 0, fade: 0, landed: false, seen: true, near: false, puff: 0 };
        const shooter = who(a.i), s = a.age, g = SPECIAL[a.k]?.lob ? CFG.GRAVITY * (view.mods.gravity ?? 1) : 0;
        f.g = g;
        if (shooter && a.n !== -1) {
          // The arrow of the simulation starts at a clean point, the drawn bow is a little beside it. It leaves the string and joins its line on the first metres.
          bowPoint(shooter, at);
          f.ox = at.x - (a.x - a.vx * s), f.oy = at.y - (a.y - a.vy * s - 0.5 * g * s * s), f.oz = at.z - (a.z - a.vz * s);
          const off = Math.hypot(f.ox, f.oy, f.oz), most = a.mine ? 1.3 : 2.2;
          if (off > most) f.ox = f.oy = f.oz = 0;
        }
        flights.set(key, f);
      }
      const speed = Math.hypot(a.vx, a.vy, a.vz), way = a.age * speed, k = clamp(1 - way / 14);
      const px = f.x, py = f.y, pz = f.z;
      Object.assign(f, { id: a.id, vx: a.vx, vy: a.vy, vz: a.vz, age: a.age, seen: true, landed: a.landed, x: a.x + f.ox * k, y: a.y + f.oy * k, z: a.z + f.oz * k });
      f.len = f.landed ? Math.max(0, f.len - speed * dt * 0.8) : Math.min(way + 0.6, a.golden ? 24 : a.mine ? 15 : 11);
      // Close shave: a rival's arrow within 1.2 m of my head
      if (!a.mine && me?.alive && !f.near && !f.landed) {
        const hx = view.body.x - px, hy = view.body.y + 1.5 - py, hz = view.body.z - pz, sx = f.x - px, sy = f.y - py, sz = f.z - pz, l2 = sx * sx + sy * sy + sz * sz, t = l2 ? clamp((hx * sx + hy * sy + hz * sz) / l2) : 0;
        if (l2 && Math.hypot(hx - sx * t, hy - sy * t, hz - sz * t) < 1.2) {
          f.near = true;
          ctx.shake(0.1);
          dust('whiff', px + sx * t, py + sy * t, pz + sz * t, { amount: 0.6, d: dir.set(a.vx, a.vy, a.vz).normalize() });
        }
      }
    }
    for (const f of flights.values()) {
      const speed = Math.hypot(f.vx, f.vy, f.vz) || 1, ink = f.golden ? GOLD : inkOf(f.i), far = Math.hypot(f.x - eye.x, f.y - eye.y, f.z - eye.z);
      if (!f.seen) {
        // Gone from the list: it hit something. Only the ribbon stays, its tail catches up.
        f.fade += dt;
        f.len -= speed * dt * 0.7;
        if (f.fade > 0.3 || f.len <= 0.3) {
          flights.delete(f.key);
          continue;
        }
      } else if (!f.landed) {
        dir.set(f.vx, f.vy, f.vz).normalize();
        props.arrow(f.x, f.y, f.z, q.setFromUnitVectors(X, dir), 1, ink);
        const bow = KIND_BOW[f.k], special = !!SPECIAL[f.k];
        if (!calm() && (far < 45 || special)) spirits.flying(f.x, f.y, f.z, f.vx, f.vy, f.vz, f.age, bow ?? bowOf(f.i), special ? 1 : 0.7, 0, f.mine);
        if (special) {
          magic.glint(f.x, f.y, f.z, 0.42, bow, 0.9);
          f.puff += dt;
          if (f.puff > (full ? 0.02 : 0.05)) {
            f.puff = 0;
            if (f.k === 'boom') dust('smoke', f.x, f.y, f.z, { n: 1, scale: 0.55 }), dust('fire', f.x, f.y, f.z, { n: 1, scale: 0.6 });
            else dust('ember', f.x, f.y, f.z, { n: f.k === 'flare' ? 3 : 1, color: HERO_INK_OF[f.k], scale: 1.3 });
          }
        }
      }
      const fade = f.seen ? 1 : 1 - f.fade / 0.3;
      spirits.ribbon(f.x, f.y, f.z, f.vx, f.vy, f.vz, f.g, f.seen ? 0.5 : 0, f.len, f.golden ? 0.075 : f.mine ? 0.05 : 0.062, ink, fade * (f.golden ? 1 : 0.85));
    }
    for (let i = stuck.length - 1; i >= 0; i--) {
      const s = stuck[i];
      s.t += dt;
      if (s.t > s.life) {
        spare.push(...stuck.splice(i, 1));
        continue;
      }
      const wobble = s.t < 0.5 ? Math.sin(s.t * 70 + s.seed) * 0.09 * (1 - s.t * 2) ** 2 : 0;
      q.copy(s.q);
      if (wobble) q.multiply(roll.setFromAxisAngle(axis.set(0, 0.8, 0.6), wobble));
      props.arrow(s.x, s.y, s.z, q, clamp((s.life - s.t) * 3), s.ink);
    }
  }

  // ---- bows being drawn --------------------------------------------------------------------------------------------
  function drawBows(dt) {
    for (const a of view.archers) {
      if (a.alive) {
        let p = last.get(a.i);
        if (!p) last.set(a.i, (p = { x: 0, y: 0, z: 0 }));
        p.x = a.x, p.y = a.y, p.z = a.z;
      }
      const seen = a.alive && !a.out && a.act !== ACT.BALL;
      let hold = holds.get(a.i) ?? 0;
      holds.set(a.i, (hold = seen && a.draw >= 0.97 ? hold + dt : 0));
      if (!seen) continue;
      const far = Math.hypot(a.x - camera.position.x, a.z - camera.position.z);
      if (a.flags & FLAG.CRACKLE && far < 60) {
        for (let i = 0; i < 3; i++) {
          const h = clock * 9 + i * 2.1, y = a.y + 0.3 + ((clock * 2.3 + i * 0.6) % 1.6);
          magic.spark(a.x + Math.cos(h) * 0.55, y, a.z + Math.sin(h) * 0.55, a.x + Math.cos(h + 1.7) * 0.6, y + 0.7, a.z + Math.sin(h + 1.7) * 0.6, 0.9, 0.05, i + clock);
        }
      }
      const ult = !!(a.flags & FLAG.ULT) || (a.me && view.armed === 'ult'), special = !ult && (!!(a.flags & FLAG.SPECIAL) || (a.me && view.armed === 'special')), draw = a.draw;
      if (calm() || (draw < 0.05 && !ult) || far > (ult ? 60 : 28)) continue;
      const bow = ult ? KIND_BOW[HERO[a.hero].ult.id] : special ? (SPECIAL_BOW[a.lent ?? HERO[a.hero].special.id] ?? bowOf(a.i)) : bowOf(a.i);
      bowPoint(a, at);
      aimDir(a.yaw, a.pitch, dir);
      // My own bow stands in the way of my crosshair: smaller and lighter there.
      const size = (a.me ? 0.5 : 0.72) * (ult ? 1.7 : special ? 1.25 : 1), alpha = (a.me ? 0.5 : 0.75) * (ult ? 1.35 : special ? 1.2 : 1);
      if (draw > 0.05) spirits.held(at, dir, draw, hold, bow, size, Math.min(1, alpha), a.me ? 0.8 : far < 14 ? 0.6 : 0.4);
      if (ult) magic.charge(at, dir, bow, Math.max(0.35, draw), hold, a.me ? 0.4 : 0.75);
      else if (special && draw > 0.3) magic.glint(at.x + dir.x * 0.3, at.y + dir.y * 0.3, at.z + dir.z * 0.3, 0.2 * draw, bow, 0.8);
    }
  }

  // ---- zones -------------------------------------------------------------------------------------------------------
  /** Zones are public before they do something. They run on the clock of the host's present, like my own body. */
  function drawZones(dt) {
    const now = view.host;
    for (const s of zones.values()) s.seen = false;
    for (const z of view.zones) {
      let s = zones.get(z.id);
      if (!s || s.from !== z.from || s.k !== z.k) {
        const by = who(z.by), yaw = by ? Math.atan2(z.z - by.z, z.x - by.x) : 0;
        zones.set(z.id, (s = { k: z.k, x: z.x, y: z.y, z: z.z, from: z.from, until: z.until, yaw, seen: true, done: false, puff: 0, hp: z.hp ?? 1, shake: 0 }));
        if (z.k === 'dragon') props.dragon(z.x, z.y, z.z, yaw, z.from, z.until);
      }
      s.seen = true;
      s.until = z.until;
      const age = (now - z.from) / 1000, team = z.team === null || z.team === undefined ? (z.by < 8 ? SLOT_INK[z.by] : null) : TEAM_INK[z.team], left = (z.until - now) / 1000;
      ZONES[z.k]?.(z, s, age, left, team, dt);
    }
    for (const [id, s] of zones) {
      if (!s.seen) {
        if ((s.k === 'dragon' || s.k === 'rift') && !s.done && now >= s.until - 80) land(s);
        zones.delete(id);
      }
    }
  }
  function land(s) {
    s.done = true;
    played.set(s.k, view.host);
    BLAST[s.k]({ x: s.x, y: s.y + (s.k === 'rift' ? 0.9 : 0), z: s.z, r: s.k === 'rift' ? ULTIMATE.rift.core : ULTIMATE.dragon.radius, k: s.k, i: -1 });
  }
  const ZONES = {
    bramble(z, s, age, left, team) {
      if (age < 0) return ground.put(PATCH.warn, z.x, z.y, z.z, z.r, clock, clamp(1 + age), z.id, INK.bramble, team);
      const size = clamp(age * 4) * clamp(left * 3);
      ground.put(PATCH.bramble, z.x, z.y, z.z, z.r, age, clamp(left * 2), z.id, INK.bramble, team);
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4 + z.id, r = Math.sqrt((i + 0.6) / 13) * (z.r - 0.45), up = clamp(size * 1.6 - i * 0.05);
        props.thorn(z.x + Math.cos(a) * r, z.y, z.z + Math.sin(a) * r, a * 1.7, up * (0.85 + 0.3 * ((i * 7) % 5) * 0.25));
      }
    },
    ice(z, s, age, left, team) {
      ground.put(PATCH.ice, z.x, z.y, z.z, z.r, age, clamp(left * 2), z.id, INK.ice, team);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU + z.id + (i % 3) * 0.12;
        props.crystal(z.x + Math.cos(a) * z.r * 0.95, z.y, z.z + Math.sin(a) * z.r * 0.95, a, clamp(age * 5 - i * 0.12) * clamp(left * 3) * (0.55 + ((i * 5) % 4) * 0.16));
      }
    },
    flare(z, s, age, left) {
      const k = clamp(age * 6) * clamp(left * 2), flicker = 0.85 + 0.15 * Math.sin(clock * 31) * Math.sin(clock * 17);
      ground.put(PATCH.flare, z.x, Math.max(0, z.y - 2.5 > 0 ? z.y - 2.5 : 0), z.z, z.r * clamp(age * 3), age, k, 0, INK.gold, null);
      magic.glint(z.x, z.y + 0.1, z.z, 1.5 * k * flicker, 'long', 1);
      magic.beam(z.x, z.y, z.z, z.x, z.y + 9, z.z, 0.4 * k, 'long');
      s.puff += 1;
      if (s.puff % (full ? 3 : 7) === 0) dust('sparks', z.x, z.y + 0.1, z.z, { n: 2, power: 0.6, color: '#ffd98a' });
    },
    rod(z, s, age, left) {
      const a = who(z.on);
      if (!a?.alive) return;
      const g = clamp(1 - left / SPECIAL.rod.fuse);
      ground.put(PATCH.rod, a.x, a.y, a.z, SPECIAL.rod.radius, age, g, 0, INK.rod, null);
      magic.spark(a.x, a.y + 2.4 + a.hats.length * CFG.HAT.SIZE, a.z, a.x + Math.sin(clock * 8) * 0.6, a.y + 6 - 2 * g, a.z + Math.cos(clock * 9) * 0.6, 0.35 + 0.6 * g, 0.05 + 0.05 * g, 3);
    },
    dragon(z, s, age, left) {
      if (left <= 0) return s.done || land(s);
      const g = clamp(1 - left / ULTIMATE.dragon.warn);
      ground.put(PATCH.dragon, z.x, z.y, z.z, z.r, age, g, 0, INK.dragon, null);
    },
    beam(z, s, age) {
      if (age < 0) return magic.beam(z.x, z.y, z.z, z.ex, z.ey, z.ez, clamp(1 + age / ULTIMATE.sunbeam.warn));
      if (age > 0.5) return;
      if (!s.done) {
        s.done = true;
        for (let i = 1; i < 9; i++) {
          const k = (i / 9) ** 2;
          dust('ember', z.x + (z.ex - z.x) * k, z.y + (z.ey - z.y) * k, z.z + (z.ez - z.z) * k, { n: 7, color: '#ffd98a', power: 3, scale: 1.6 });
        }
      }
      magic.beam(z.x, z.y, z.z, z.ex, z.ey, z.ez, 1 + Math.max(0.001, age / 0.5));
    },
    hedge(z, s, age, left) {
      if (z.hp < s.hp) (s.shake = 1), dust('leaves', z.x + Math.cos(z.yaw) * (Math.random() - 0.5) * 6, z.y + 1.4, z.z + Math.sin(z.yaw) * (Math.random() - 0.5) * 6, { amount: 0.5 });
      s.hp = z.hp;
      s.shake = Math.max(0, s.shake - 0.06);
      const grow = age < 0 ? clamp(1 + age / ULTIMATE.hedge.warn) ** 2 * 0.9 : Math.min(1, 0.9 + age * 1.2 * Math.exp(-age * 2)) * clamp(left * 4), sway = Math.sin(clock * 60) * 0.03 * s.shake;
      props.hedge(z.x, z.y, z.z, -z.yaw, grow, sway, z.hp ?? 1, z.team === null || z.team === undefined ? SLOT_INK[z.by % 8] : TEAM_INK[z.team]);
      if (age < 0.1 && !s.done) (s.done = true), dust('dust', z.x, z.y + 0.2, z.z, { amount: 1.6, scale: 1.4, color: '#b89b6a' }), dust('leaves', z.x, z.y + 0.6, z.z, { amount: 1.4 });
    },
    cloud(z, s, age, left, team, dt) {
      const grow = age < 0 ? clamp(1 + age / ULTIMATE.cloud.warn) : clamp(left * 2.5);
      if (age < 0) ground.put(PATCH.warn, z.x, z.y, z.z, z.r, clock, grow, 0, INK.cloud, null);
      else {
        ground.put(PATCH.cloud, z.x, z.y, z.z, z.r, age, 1, 0, INK.cloud, team);
        s.puff += dt * (full ? 46 : 16);
        for (; s.puff >= 1; s.puff--) dots.emit('rain', at.set(z.x, z.y + 7.2, z.z), RAIN);
        if (Math.random() < dt * 3) {
          const a = Math.random() * TAU, b = a + 1 + Math.random() * 2, r = z.r * 0.7;
          magic.strike(z.x + Math.cos(a) * r, z.y + 7.5, z.z + Math.sin(a) * r, z.x + Math.cos(b) * r, z.y + 7.9, z.z + Math.sin(b) * r, { width: 0.07, life: 0.22 });
        }
      }
      props.cloud(z.x, z.y + 8, z.z, z.r, grow, clock);
    },
    rift(z, s, age, left, team) {
      if (left <= 0) return s.done || land(s);
      if (age < 0) {
        const g = clamp(1 + age / ULTIMATE.rift.warn);
        ground.put(PATCH.warn, z.x, z.y, z.z, z.r, clock, g, 0, INK.rift, null);
        props.lens(z.x, z.y + 1.5, z.z, 0.25 + 0.9 * g);
        return;
      }
      ground.put(PATCH.rift, z.x, z.y, z.z, z.r, age, 1, 0, INK.rift, team);
      props.lens(z.x, z.y + 1.5, z.z, (1.35 + 0.12 * Math.sin(clock * 14)) * clamp(left * 9, 0.3));
      magic.ring(z.x, z.y + 0.06, z.z, ULTIMATE.rift.core, 0.05, 'void', 0.7);
      s.puff += 1;
      for (let i = 0; i < 3; i++) {
        const h = clock * 5 + (i * TAU) / 3, k = 1 - ((clock * 1.3 + i / 3) % 1);
        magic.spark(z.x + Math.cos(h) * z.r * k, z.y + 0.4 + 1.1 * (1 - k), z.z + Math.sin(h) * z.r * k, z.x + Math.cos(h + 0.5) * z.r * k * 0.7, z.y + 0.7 + 0.8 * (1 - k), z.z + Math.sin(h + 0.5) * z.r * k * 0.7, 0.55, 0.06, i, 'void');
      }
      if (s.puff % (full ? 2 : 5) === 0) {
        const h = Math.random() * TAU, r = z.r * (0.5 + Math.random() * 0.5);
        to.set(-Math.cos(h), 0.15, -Math.sin(h));
        dust('ember', z.x + Math.cos(h) * r, z.y + 0.3 + Math.random(), z.z + Math.sin(h) * r, { n: 1, d: to, power: 7, scale: 1.8, color: Math.random() < 0.5 ? '#ff59cf' : '#ffc46a' });
      }
    },
    rain(z, s, age) {
      const g = clamp(age / Math.max(0.1, (z.until - z.from) / 1000)), r = z.r + ((z.r2 ?? z.r) - z.r) * g;
      ground.put(PATCH.safe, z.x, z.y, z.z, r, age, clamp((z.r2 ?? r) / r), 0, INK.white, null);
      props.curtain(z.x, z.y, z.z, r, 'rain', 1);
      // Arrows fall outside of the ring, wherever the camera looks
      const n = full ? 44 : 20, cx = camera.position.x, cz = camera.position.z;
      for (let i = 0; i < n; i++) {
        const t = clock * (1.1 + (i % 5) * 0.09) + i * 0.618, k = t % 1, h = Math.floor(t) * 12.9 + i * 78.2, x = cx + (((Math.sin(h) * 43758.5) % 1) + 1) % 1 * 44 - 22, y0 = 15 * (1 - k), zz = cz + (((Math.sin(h * 1.7) * 24634.6) % 1) + 1) % 1 * 44 - 22;
        if (Math.hypot(x - z.x, zz - z.z) < r + 0.5) continue;
        props.arrow(x, y0, zz, FALL, 1.2, INK.dragon);
      }
    },
    light(z, s, age, left) {
      const g = clamp(age / Math.max(0.1, (z.until - z.from) / 1000));
      ground.put(PATCH.gold, z.x, z.y, z.z, z.r * 1.4, age, g, 0, INK.gold, null);
      props.curtain(z.x, z.y, z.z, z.r * 0.8, 'light', clamp(age * 3) * clamp(left * 4));
      s.puff += 1;
      if (s.puff % (full ? 4 : 10) === 0) dust('ember', z.x + (Math.random() - 0.5) * z.r, z.y + 0.2, z.z + (Math.random() - 0.5) * z.r, { n: 1, color: PALETTE.crown, d: Y, power: 3, scale: 1.5 });
    },
  };
  const RAIN = { dir: DOWN, amount: 1 }, FALL = new THREE.Quaternion().setFromUnitVectors(X, DOWN);
  const HERO_INK_OF = Object.fromEntries(Object.values(HERO).map((h) => [h.special.id, h.color]));

  // ---- movers ------------------------------------------------------------------------------------------------------
  function drawMovers(dt) {
    for (const s of movers.values()) s.seen = false;
    for (const m of view.movers) {
      const draw = MOVERS[m.k];
      if (!draw) continue;
      let s = movers.get(m.id);
      if (!s || s.k !== m.k) movers.set(m.id, (s = { k: m.k, x: m.x, y: m.y, z: m.z, age: 0, way: 0, mark: 0, seen: true, q: new THREE.Quaternion(), vx: 0, vz: 0, hp: m.hp }));
      s.seen = true;
      s.age += dt;
      const dx = m.x - s.x, dz = m.z - s.z, d = Math.hypot(dx, dz);
      if (dt > 0 && d < 4) (s.vx += (dx / dt - s.vx) * 0.3), (s.vz += (dz / dt - s.vz) * 0.3);
      draw(m, s, d < 4 ? d : 0, dx, dz, dt);
      s.x = m.x, s.y = m.y, s.z = m.z;
    }
    for (const [id, s] of movers) if (!s.seen) movers.delete(id);
  }
  const MOVERS = {
    falcon(m, s) {
      const speed = Math.hypot(s.vx, s.vz);
      q.setFromAxisAngle(Y, -m.yaw);
      props.falcon(m.x, m.y, m.z, q, clamp(s.age * 6, 0.2) * 1.15, clock);
      for (let i = 0; i < Math.min(3, m.n); i++) props.bundle(m.x - Math.cos(m.yaw) * 0.12 * i, m.y - 0.45 - i * 0.2, m.z - Math.sin(m.yaw) * 0.12 * i, i + clock, SLOT_COLORS[(m.id + i * 3) % 8]);
      if (speed > 6) for (const side of [-1, 1]) spirits.ribbon(m.x - Math.sin(m.yaw) * side * 1.1, m.y + 0.1, m.z + Math.cos(m.yaw) * side * 1.1, s.vx, 0, s.vz, 0, 0.1, Math.min(7, speed * 0.25), 0.07, HERO_INK.fox, 0.8);
      magic.glint(m.x + Math.cos(m.yaw) * 0.5, m.y + 0.1, m.z + Math.sin(m.yaw) * 0.5, 0.3, 'hunting', 0.6);
    },
    snowball(m, s, d, dx, dz) {
      const size = clamp(0.25 + s.age * 1.9) * ULTIMATE.snowball.radius;
      if (d > 1e-4) s.q.premultiply(roll.setFromAxisAngle(axis.set(dz / d, 0, -dx / d), d / size));
      props.snowball(m.x, m.y + size * 0.97, m.z, s.q, size);
      s.way += d;
      if (s.way > s.mark && m.y > -0.5) {
        s.mark = s.way + 0.9;
        ground.mark(PATCH.snow, m.x, Math.max(0, m.y), m.z, 1.25, 4);
        dust('snow', m.x, m.y + 0.3, m.z, { amount: 1.1, scale: 1.5, power: 1.3 });
      }
      if (m.hp < s.hp) dust('snowburst', m.x, m.y + 1.6, m.z, { amount: 0.4 });
      s.hp = m.hp;
      if (d > 0.01) shake(m.x, m.z, 0.05, 12);
    },
    peel: (m, s) => props.peel(m.x, m.y + 0.02 + Math.max(0, Math.sin(Math.min(1, s.age * 3) * Math.PI)) * 0.8, m.z, m.yaw, 1.25),
    crown(m, s) {
      props.crown(m.x, m.y + 0.2, m.z, clock * 2.2, 1.6);
      magic.glint(m.x, m.y + 0.6, m.z, 0.9, 'long', 0.8);
      if (Math.random() < 0.4) dust('ember', m.x, m.y + 0.4, m.z, { n: 1, color: PALETTE.crown, scale: 1.5 });
    },
  };

  function drawTomatoes(dt) {
    const g = CFG.GRAVITY;
    for (let i = tomatoes.length - 1; i >= 0; i--) {
      const t = tomatoes[i];
      t.t += dt;
      const y = t.y + t.vy * t.t - 0.5 * g * t.t * t.t;
      if (t.t > 4 || y < -0.5) {
        tomatoes.splice(i, 1);
        continue;
      }
      q.setFromAxisAngle(axis.set(0.6, 0.3, 0.74), t.t * 9);
      props.tomato(t.x + t.vx * t.t, y, t.z + t.vz * t.t, q);
      spirits.ribbon(t.x + t.vx * t.t, y, t.z + t.vz * t.t, t.vx, t.vy - g * t.t, t.vz, g, 0.1, 1.6, 0.06, INK.dragon, 0.5);
    }
  }
  function clear() {
    for (const list of [flights, holds, last, zones, movers, played]) list.clear();
    spare.push(...stuck.splice(0));
    tomatoes.length = 0;
    spirits.clear(), magic.clear(), ground.clear(), props.clear();
  }

  return {
    /** @param {import('../../types.js').ViewState} state @param {number} dt */
    update(state, dt) {
      view = state;
      clock = (clock + dt) % 1000;
      if (view.n !== world) (world = view.n), clear();
      spirits.begin(dt), magic.begin(dt), ground.begin(dt), props.begin(dt, view.host);
      for (const e of view.events) ON[e.name]?.(e);
      drawBows(dt);
      drawArrows(dt);
      drawZones(dt);
      drawMovers(dt);
      drawTomatoes(dt);
      spirits.finish(), magic.finish(), ground.finish(), props.finish();
      dots.update(dt);
    },
    /**
     * One-off effects for the other packages. kind: 'dust' 'confetti' 'sparkle' 'splash' 'feathers' 'chips' 'puff'. Unknown kinds do nothing.
     * @param {string} kind @param {number} x @param {number} y @param {number} z @param {{color?:string,n?:number,size?:number}} [o]
     */
    burst(kind, x, y, z, { color, n, size = 1 } = {}) {
      if (BURSTS[kind]) dust(BURSTS[kind], x, y, z, { color, n, scale: size });
    },
    dispose() {
      spirits.dispose(), magic.dispose(), ground.dispose(), props.dispose(), dots.dispose?.();
    },
  };
}
