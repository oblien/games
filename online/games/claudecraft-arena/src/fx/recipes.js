// What the pieces look like. Only numbers: life in seconds, sizes and distances in metres, speeds in m/s, g pulls down.
// Sprites and puffs are thrown by burst(recipe, count, x, y, z, options). Ramps (colours) can be replaced in every call.
import { decal, FACING, FAST, FLAT, puff, shell, sprite, UPRIGHT } from './batches.js';
import { T } from './colors.js';
import { ribbon } from './ribbons.js';

/** Sprites */
export const N = {
  spark: sprite({ tile: T.streak, ramp: 'impact', mode: FAST, shape: 'cone', cone: 0.75, v: [4, 11], vy: [0, 2], g: 15, drag: 1.4, life: [0.24, 0.55], s0: [0.09, 0.19], s1: [0.02, 0.05], stretch: 0.17, bounce: 0.42, add: 0.7, hold: 0.7, cool: 0.6 }),
  dart: sprite({ tile: T.needle, ramp: 'steel', mode: FAST, shape: 'sphere', v: [7, 13], drag: 7, life: [0.16, 0.3], s0: [0.45, 0.8], s1: [0.2, 0.35], stretch: 0.12, add: 0.5, hold: 0.3 }),
  star: sprite({ tile: T.star, life: [0.15, 0.2], s0: [0.6, 0.75], s1: [1.25, 1.5], sizePow: 3, add: 0.35, hold: 0.25, cool: 0.45 }),
  sun: sprite({ tile: T.sun, life: [0.16, 0.2], s0: [0.5, 0.6], s1: [1.1, 1.25], sizePow: 3, add: 0.3, hold: 0.25, cool: 0.45 }),
  spike: sprite({ tile: T.spike, life: [0.14, 0.2], s0: [0.7, 0.9], s1: [1.5, 1.8], sizePow: 4, add: 0.5, hold: 0.2, cool: 0.35 }),
  shock: sprite({ tile: T.shock, life: [0.18, 0.24], s0: [0.5, 0.5], s1: [1.7, 1.9], sizePow: 3, add: 0.4, hold: 0.1, cool: 0.45 }),
  halo: sprite({ tile: T.halo, life: [0.22, 0.3], s0: [1.2, 1.4], s1: [1.9, 2.1], soft: true, add: 1, bright: 0.42, fadeIn: 0.05 }),
  glow: sprite({ tile: T.halo, life: [0.5, 0.6], s0: [1.5, 1.5], s1: [2.2, 2.2], soft: true, add: 1, bright: 0.3, fadeIn: 0.15, hold: 0.3 }),
  glint: sprite({ tile: T.glint, ramp: 'holy', life: [0.35, 0.7], s0: [0.12, 0.28], s1: [0.05, 0.12], add: 0.8, hold: 0.45, spin: 1.5, r: [0.1, 0.7], flick: 0.4, fadeIn: 0.2, rot: 0 }),
  ring: sprite({ tile: T.ring, life: [0.18, 0.23], s0: [0.45, 0.45], s1: [1.05, 1.15], sizePow: 3, add: 0.35, hold: 0.05, wob: 0.09, alpha: 0.6, cool: 0.5 }),
  ringFlat: sprite({ tile: T.ring, mode: FLAT, life: [0.35, 0.4], s0: [0.5, 0.5], s1: [2, 2], sizePow: 3, add: 0.35, hold: 0.15, wob: 0.05, alpha: 0.85, cool: 0.35 }),
  cut: sprite({ tile: T.line, ramp: 'steel', life: [0.18, 0.24], s0: [1.4, 1.6], s1: [2, 2.3], sizePow: 5, stretch: 0.3, add: 0.45, hold: 0.25, cool: 0.3 }),
  slash: sprite({ tile: T.slash, ramp: 'steel', life: [0.2, 0.26], s0: [0.8, 0.9], s1: [1.2, 1.3], sizePow: 4, add: 0.35, hold: 0.25, cool: 0.35 }),
  claw: sprite({ tile: T.claw, ramp: 'violet', life: [0.25, 0.3], s0: [0.6, 0.6], s1: [1.1, 1.1], sizePow: 3, add: 0.3, hold: 0.3 }),
  drop: sprite({ tile: T.fat, ramp: 'acid', mode: FAST, shape: 'cone', cone: 0.6, v: [2.5, 6.5], vy: [0.5, 2.5], g: 13, drag: 0.8, life: [0.4, 0.7], s0: [0.08, 0.17], s1: [0.04, 0.08], stretch: 0.14, add: 0.08, hold: 0.7, bounce: 0.05, cool: 0.2 }),
  drip: sprite({ tile: T.drop, ramp: 'acid', mode: UPRIGHT, shape: 'ring', r: [0.15, 0.45], vy: [-0.3, 0.2], g: 7, drag: 0.4, life: [0.4, 0.6], s0: [0.09, 0.14], s1: [0.07, 0.1], add: 0.1, hold: 0.7, cool: 0.1, fadeIn: 0.15 }),
  flame: sprite({ tile: T.flame, ramp: 'fire', mode: UPRIGHT, life: [0.38, 0.68], s0: [0.38, 0.58], s1: [0.2, 0.3], stretch: 0.3, vy: [0.9, 2], g: -1, drag: 1.2, add: 0.18, hold: 0.12, wob: 0.22, shape: 'ring', r: [0.05, 0.4], cool: 0.3, fadeIn: 0.08 }),
  ember: sprite({ tile: [...T.streak, ...T.diamond], ramp: 'ember', shape: 'up', v: [0.8, 3.4], vy: [0.5, 1.8], g: -0.6, drag: 1.1, life: [0.7, 1.4], s0: [0.04, 0.085], s1: [0.015, 0.03], turb: 0.35, add: 0.9, hold: 0.6, flick: 0.5, spin: 4 }),
  shard: sprite({ tile: T.ice, ramp: 'frost', v: [2, 6.5], vy: [0.8, 3], g: 11, drag: 0.8, life: [0.5, 0.95], s0: [0.13, 0.3], s1: [0.1, 0.2], spin: 9, add: 0.12, hold: 0.7, bounce: 0.3, cool: 0.05 }),
  flake: sprite({ tile: T.flake, ramp: 'frost', v: [0.4, 1.8], g: 0.5, drag: 1.6, life: [0.7, 1.3], s0: [0.08, 0.17], s1: [0.05, 0.12], spin: 2, turb: 0.25, add: 0.5, hold: 0.5, r: [0.1, 0.6] }),
  leaf: sprite({ tile: T.leaf, ramp: 'heal', shape: 'ring', v: [0.6, 1.8], vy: [0.8, 2.2], g: 1.2, drag: 1.4, life: [0.8, 1.4], s0: [0.13, 0.22], s1: [0.09, 0.15], spin: 5, turb: 0.35, add: 0.05, hold: 0.7, r: [0.2, 0.7], cool: 0.1 }),
  feather: sprite({ tile: T.feather, ramp: 'bone', shape: 'up', v: [1, 3.2], vy: [0.6, 2], g: 1.5, drag: 2, life: [1, 1.9], s0: [0.16, 0.28], s1: [0.13, 0.22], spin: 2.4, turb: 0.45, add: 0.05, hold: 0.7, r: [0.1, 0.4], cool: 0 }),
  rune: sprite({ tile: T.rune, ramp: 'arcane', life: [0.5, 0.9], s0: [0.16, 0.24], s1: [0.18, 0.28], add: 0.6, hold: 0.5, rot: 0, r: [0.4, 0.9], vy: [0.3, 1], fadeIn: 0.15 }),
  geo: sprite({ tile: T.geo, ramp: 'arcane', v: [2, 6], drag: 3, life: [0.4, 0.7], s0: [0.12, 0.26], s1: [0.04, 0.09], spin: 7, add: 0.6, hold: 0.4 }),
  confetti: sprite({ tile: [...T.diamond, ...T.tri, ...T.star5, ...T.splinter], ramp: 'cluck', shape: 'up', v: [3, 8.5], vy: [1, 3], g: 6, drag: 2.4, life: [0.8, 1.5], s0: [0.1, 0.19], s1: [0.08, 0.15], spin: 10, turb: 0.3, add: 0.1, hold: 0.75, bounce: 0.1, cool: 0.05 }),
  wisp: sprite({ tile: T.flame, ramp: 'shadow', mode: UPRIGHT, life: [0.45, 0.8], s0: [0.42, 0.66], s1: [0.24, 0.38], stretch: 0.45, v: [0.1, 0.4], vy: [0.6, 1.5], g: -0.5, drag: 1.3, shape: 'ring', r: [0.1, 0.55], add: 0.12, hold: 0.1, wob: 0.24, fadeIn: 0.12, cool: 0.3, bright: 1.35 }),
  mote: sprite({ tile: T.diamond, ramp: 'arcane', shape: 'in', r: [0.7, 1.4], life: [0.35, 0.55], s0: [0.05, 0.1], s1: [0.03, 0.05], drag: 0.2, add: 0.8, hold: 0.85, fadeIn: 0.3, mode: FAST, stretch: 0.6 }),
  star5: sprite({ tile: T.star5, ramp: 'impact', shape: 'up', v: [2.5, 5.5], vy: [0.5, 2], g: 8, drag: 1.4, life: [0.5, 0.95], s0: [0.17, 0.28], s1: [0.1, 0.17], spin: 7, add: 0.1, hold: 0.8, cool: 0 }),
  bubble: sprite({ tile: T.bubble, ramp: 'acid', v: [0.05, 0.3], vy: [0.4, 1.1], drag: 0.6, life: [0.5, 1], s0: [0.09, 0.15], s1: [0.15, 0.27], sizePow: 1.2, add: 0.25, hold: 0.88, r: [0.2, 0.6], turb: 0.12, fadeIn: 0.1 }),
  skull: sprite({ tile: T.skull, ramp: 'acid', life: [0.7, 0.9], s0: [0.3, 0.35], s1: [0.6, 0.7], vy: [0.7, 1], rot: 0, add: 0.25, hold: 0.45, fadeIn: 0.12, wob: 0.06, cool: 0.1 }),
  plus: sprite({ tile: T.plus, ramp: 'heal', shape: 'ring', r: [0.2, 0.7], vy: [0.9, 2], g: -0.3, drag: 0.9, life: [0.6, 1.1], s0: [0.14, 0.24], s1: [0.07, 0.12], rot: 0, add: 0.3, hold: 0.6, fadeIn: 0.12, cool: 0 }),
  zap: sprite({ tile: T.boltsign, ramp: 'storm', r: [0.2, 0.6], v: [0.5, 2], drag: 3, life: [0.18, 0.36], s0: [0.18, 0.34], s1: [0.12, 0.24], spin: 2, add: 0.6, hold: 0.5, flick: 0.6, cool: 0 }),
  arc: sprite({ tile: T.fracture2, ramp: 'storm', life: [0.1, 0.18], s0: [0.4, 0.7], s1: [0.5, 0.9], r: [0.1, 0.4], add: 0.8, hold: 0.4, cool: 0.1 }),
  chip: sprite({ tile: T.rock, ramp: 'stone', shape: 'up', v: [2, 7], vy: [1, 3], g: 15, drag: 0.5, life: [0.5, 1], s0: [0.09, 0.2], s1: [0.07, 0.15], spin: 9, add: 0, hold: 0.8, bounce: 0.3, cool: 0.05 }),
  splinter: sprite({ tile: T.splinter, ramp: 'dust', shape: 'cone', cone: 0.8, v: [3, 9], vy: [0.5, 3], g: 13, drag: 0.8, life: [0.5, 1], s0: [0.16, 0.3], s1: [0.12, 0.22], spin: 12, add: 0, hold: 0.8, bounce: 0.25, cool: 0.05 }),
  link: sprite({ tile: T.chain, ramp: 'steel', shape: 'sphere', v: [3, 7], vy: [1, 3], g: 13, drag: 0.8, life: [0.5, 0.9], s0: [0.2, 0.3], s1: [0.15, 0.22], spin: 11, add: 0.1, hold: 0.8, bounce: 0.3, cool: 0 }),
  soot: sprite({ tile: T.rock, ramp: 'soot', shape: 'ring', v: [0.8, 3.5], vy: [0.8, 3], g: 9, drag: 1, life: [0.5, 1], s0: [0.07, 0.17], s1: [0.05, 0.1], spin: 8, add: 0, hold: 0.7, bounce: 0.2, cool: 0.05 }),
  shout: sprite({ tile: T.shout, ramp: 'white', life: [0.32, 0.4], s0: [0.25, 0.3], s1: [0.6, 0.7], sizePow: 2, rot: 0, add: 0.15, hold: 0.4, cool: 0 }),
  dot: sprite({ tile: T.halo, ramp: 'steel', life: [0.9, 0.9], s0: [0.1, 0.1], add: 0, hold: 0.8, vy: [0.25, 0.25], soft: false, cool: 0 }),
  crest: sprite({ tile: T.crest, ramp: 'holy', life: [0.35, 0.45], s0: [0.6, 0.6], s1: [0.95, 0.95], rot: 0, add: 0.3, hold: 0.4, cool: 0 }),
  broken: sprite({ tile: T.broken, ramp: 'ember', life: [0.55, 0.65], s0: [0.75, 0.75], s1: [1.15, 1.15], rot: 0, add: 0.25, hold: 0.45, cool: 0, sizePow: 4 }),
  fist: sprite({ tile: T.fist, ramp: 'ember', life: [0.3, 0.36], s0: [0.5, 0.5], s1: [0.95, 0.95], rot: 0, add: 0.25, hold: 0.45, sizePow: 4, cool: 0 }),
  sunrays: sprite({ tile: T.sunrays, ramp: 'holy', life: [0.45, 0.55], s0: [0.7, 0.8], s1: [1.7, 1.9], sizePow: 3, spin: 0.8, add: 0.4, hold: 0.3, cool: 0.1 }),
  cross: sprite({ tile: T.plus, ramp: 'holy', life: [0.3, 0.34], s0: [0.7, 0.7], s1: [1.9, 1.9], sizePow: 4, rot: 0, add: 0.45, hold: 0.25, cool: 0.2 }),
  hex: sprite({ tile: T.hexstar, ramp: 'frost', life: [0.25, 0.3], s0: [0.6, 0.6], s1: [1.7, 1.7], sizePow: 3, add: 0.4, hold: 0.2, cool: 0.2 }),
  splat: sprite({ tile: T.splat, ramp: 'yolk', mode: FLAT, life: [2.4, 3], s0: [0.5, 0.5], s1: [0.95, 0.95], sizePow: 8, add: 0, hold: 0.75, cool: 0.05 }),
  smudge: sprite({ tile: T.fat, ramp: 'yolk', mode: FAST, shape: 'cone', cone: 0.5, v: [2, 5], vy: [1, 2.4], g: 12, drag: 0.8, life: [0.4, 0.7], s0: [0.08, 0.16], s1: [0.06, 0.1], stretch: 0.1, add: 0, hold: 0.8, bounce: 0.05, cool: 0.05 }),
  coin: sprite({ tile: T.diamond, ramp: 'coin', shape: 'up', v: [2, 5], vy: [1, 3], g: 12, drag: 0.8, life: [0.5, 0.9], s0: [0.09, 0.15], s1: [0.07, 0.12], spin: 11, add: 0.25, hold: 0.8, bounce: 0.35, cool: 0 }),
  gust: sprite({ tile: T.wisp, ramp: 'wind', shape: 'ring', r: [0.2, 0.8], v: [1, 3], vy: [0.2, 1], drag: 2, life: [0.35, 0.6], s0: [0.3, 0.5], s1: [0.5, 0.8], spin: 3, add: 0.35, hold: 0.3, alpha: 0.7, cool: 0.2 }),
  line: sprite({ tile: T.streak, ramp: 'white', mode: FAST, shape: 'cone', cone: 0.16, v: [6, 11], drag: 2, life: [0.16, 0.3], s0: [0.05, 0.09], s1: [0.02, 0.04], stretch: 0.22, add: 0.6, hold: 0.4, r: [0.1, 0.5] }),
  sigil: sprite({ tile: T.sunring, ramp: 'holy', mode: FACING, life: [0.4, 0.5], s0: [0.4, 0.4], s1: [1.2, 1.2], sizePow: 3, add: 0.5, hold: 0.3 }),
};

/** Puffs, lit by the sun. heat 1 = burning */
export const P = {
  dust: puff({ color: '#d9a066', soft: 0.6, alpha: 0.72 }),
  dustRing: puff({ color: '#d9a066', soft: 0.6, v: [3.6, 6], vy: [0.1, 0.7], drag: 3.2, s0: [0.35, 0.55], s1: [0.95, 1.45], life: [0.55, 0.95], r: [0.3, 0.7], alpha: 0.72 }),
  step: puff({ color: '#dba876', soft: 0.7, v: [0.1, 0.5], vy: [0.15, 0.45], s0: [0.12, 0.2], s1: [0.34, 0.5], life: [0.35, 0.6], alpha: 0.5, r: [0, 0.1], drag: 2.5 }),
  frost: puff({ color: '#b6dcf5', v: [0.9, 2.2], vy: [0, 0.4], s0: [0.3, 0.5], s1: [0.8, 1.2], life: [0.6, 1.1], alpha: 0.45, soft: 0.75, g: 0.1, drag: 2 }),
  shadow: puff({ color: '#46246e', v: [1, 2.8], vy: [0.2, 1.1], s0: [0.4, 0.65], s1: [0.9, 1.4], life: [0.55, 1.05], alpha: 0.86, soft: 0.5, drag: 2.8, shape: 'up' }),
  fire: puff({ color: '#6e4a36', heat: 1, cool: 0.62, v: [1.2, 3], vy: [0.4, 1.4], s0: [0.45, 0.65], s1: [1.05, 1.5], life: [0.5, 0.85], alpha: 0.95, drag: 3, g: -0.6, shape: 'up', r: [0, 0.3], soft: 0.05, from: 0.08 }),
  breath: puff({ color: '#5d3b2a', heat: 1, cool: 0.72, v: [9, 15], vy: [0.1, 0.9], s0: [0.2, 0.32], s1: [1.15, 1.65], life: [0.45, 0.7], alpha: 0.92, drag: 2.6, g: -0.8, shape: 'cone', cone: 0.3, soft: 0.05, from: 0.1 }),
  smoke: puff({ color: '#80695c', v: [0.4, 1.2], vy: [0.9, 1.9], s0: [0.4, 0.6], s1: [1, 1.5], life: [0.8, 1.3], alpha: 0.42, soft: 0.5, g: -0.5, drag: 1.4 }),
  black: puff({ color: '#2a2220', v: [0.6, 1.8], vy: [0.4, 1.4], s0: [0.3, 0.5], s1: [0.8, 1.2], life: [0.55, 0.95], alpha: 0.72, soft: 0.45, g: -0.4, drag: 2.2, shape: 'up' }),
  poison: puff({ color: '#6fc43a', v: [0.4, 1.2], vy: [0.1, 0.6], s0: [0.35, 0.55], s1: [0.85, 1.25], life: [0.8, 1.4], alpha: 0.42, soft: 0.6, drag: 1.6, turb: 0.12 }),
  pink: puff({ color: '#ff86cf', v: [1.4, 3.4], vy: [0.3, 1.3], s0: [0.4, 0.65], s1: [0.95, 1.4], life: [0.5, 0.95], alpha: 0.85, soft: 0.35, drag: 2.8, shape: 'up' }),
  white: puff({ color: '#f3ede2', v: [1.2, 3], vy: [0.3, 1.2], s0: [0.35, 0.55], s1: [0.8, 1.2], life: [0.45, 0.8], alpha: 0.75, soft: 0.4, drag: 2.8, shape: 'up' }),
  storm: puff({ color: '#5d7f8c', v: [0.2, 0.6], vy: [0, 0.2], s0: [0.5, 0.7], s1: [0.9, 1.2], life: [0.9, 1.3], alpha: 0.75, soft: 0.3, g: 0, drag: 1, fadeIn: 0.2, from: 0.3, r: [0.2, 0.9], swirl: 0.8 }),
  gold: puff({ color: '#f1c27c', v: [1.5, 3.2], vy: [0.3, 1], s0: [0.35, 0.5], s1: [0.85, 1.2], life: [0.5, 0.85], alpha: 0.5, soft: 0.7, drag: 2.8 }),
};

/** Marks on the floor */
export const G = {
  crack: decal({ cell: 3, ramp: 'ember', bright: 0, base: 0.72, color: '#3a1c0c', life: 3.2, grow: 0.08, fade: 0.9 }),
  crackHot: decal({ cell: 0, ramp: 'ember', bright: 0.75, base: 0.85, color: '#1d0c06', life: 3.6, grow: 0.16, fade: 1.2, glow: 2.6 }),
  frost: decal({ cell: 1, ramp: 'frost', bright: 0.5, base: 0.72, color: '#a8d8f5', life: 3.2, grow: 0.25, fade: 0.7 }),
  scorch: decal({ cell: 2, ramp: 'ember', bright: 0.85, base: 0.78, color: '#1a0d08', life: 3.4, grow: 0.06, fade: 1, glow: 1.7 }),
  burn: decal({ cell: 3, ramp: 'storm', bright: 1.1, base: 0.7, color: '#10252b', life: 2.4, grow: 0.05, fade: 0.9, glow: 1.3 }),
  splash: decal({ cell: 2, ramp: 'acid', bright: 0.5, base: 0.55, color: '#1c4a08', life: 2.8, grow: 0.12, fade: 0.9, glow: 2.4 }),
  smudge: decal({ cell: 2, ramp: 'cluck', bright: 0.7, base: 0.3, color: '#a63c80', life: 2, grow: 0.12, fade: 0.8, glow: 1.4 }),
  arcane: decal({ cell: 4, ramp: 'arcane', bright: 1.2, life: 0.9, grow: 0.22, fade: 0.35, spin: 1.2, base: 0.2, color: '#120638' }),
  holy: decal({ cell: 5, ramp: 'holy', bright: 1, life: 1.2, grow: 0.25, fade: 0.45, spin: 0.5, base: 0.14, color: '#5a2c04' }),
  nature: decal({ cell: 6, ramp: 'storm', bright: 0.7, life: 1.2, grow: 0.25, fade: 0.45, spin: -0.6, base: 0.16, color: '#04302e' }),
  shadow: decal({ cell: 7, ramp: 'violet', bright: 1.3, life: 1, grow: 0.16, fade: 0.4, spin: 1.8, base: 0.5, color: '#0a0214' }),
};

/** Ribbons */
export const B = {
  steel: ribbon({ style: 'blade', ramp: 'steel', bright: 0.95, alpha: 0.78, add: 0.35, nu: 0.7, nv: 1.6 }),
  ember: ribbon({ style: 'blade', ramp: 'ember', bright: 1.05, alpha: 0.96, add: 0.12, nu: 0.7, nv: 1.7 }),
  holy: ribbon({ style: 'blade', ramp: 'holy', bright: 1.05, alpha: 0.95, add: 0.18, nu: 0.7, nv: 1.5 }),
  violet: ribbon({ style: 'blade', ramp: 'violet', bright: 1.1, alpha: 0.96, add: 0.08, nu: 0.7, nv: 1.5 }),
  acid: ribbon({ style: 'blade', ramp: 'acid', bright: 1.1, alpha: 0.95, add: 0.1, nu: 0.7, nv: 1.5 }),
  frost: ribbon({ style: 'blade', ramp: 'frost', bright: 1, alpha: 0.95, add: 0.25, nu: 0.7, nv: 1.5 }),
  wind: ribbon({ style: 'blade', ramp: 'wind', bright: 0.95, alpha: 0.72, add: 0.3, nu: 0.8, nv: 2 }),
  bolt: ribbon({ style: 'bolt', ramp: 'storm', bright: 1, alpha: 1, add: 0.55 }),
  boltThin: ribbon({ style: 'bolt', ramp: 'storm', bright: 0.85, alpha: 0.9, add: 0.7 }),
  tail: ribbon({ style: 'beam', ramp: 'arcane', bright: 1, alpha: 0.9, add: 0.35, nu: 1.2, nv: 0.7 }),
  beam: ribbon({ style: 'beam', ramp: 'holy', bright: 0.9, alpha: 0.75, add: 0.75, nu: 0.35, nv: 2.6, scroll: -0.7, soft: 0.55 }),
  ring: ribbon({ style: 'band', ramp: 'impact', bright: 0.95, alpha: 0.85, add: 0.35, nu: 1, nv: 0.7 }),
  wall: ribbon({ style: 'band', ramp: 'impact', bright: 1, alpha: 0.7, add: 0.35, nu: 1.5, nv: 1.2, soft: 0.3 }),
  // Hush yellow is paint, not light: added to orange sand it would turn into gold
  hushRing: ribbon({ style: 'band', ramp: 'hush', bright: 1, alpha: 0.95, add: 0.04, nu: 1, nv: 0.5 }),
  hushWall: ribbon({ style: 'band', ramp: 'hush', bright: 1, alpha: 0.6, add: 0.08, nu: 2.2, nv: 1.2, soft: 0.5 }),
};

/** Shells */
export const H = {
  pillar: shell({ style: 'energy', ramp: 'holy', r0: 1.15, r1: 0.75, h: 9, life: [0.75, 0.75], from: 0.15, fromH: 0.6, scroll: [0.15, -1.6], tile: [2, 1.4], erode: 0.35, alpha: 0.9, add: 0.85, foot: 0.03, top: 0.85, bright: 0.9 }),
  core: shell({ style: 'energy', ramp: 'white', r0: 0.45, r1: 0.25, h: 10, life: [0.5, 0.5], from: 0.05, fromH: 0.8, scroll: [0.3, -2.4], tile: [1, 1.2], erode: 0.2, alpha: 0.9, add: 0.9, foot: 0.02, top: 0.8 }),
  dome: shell({ style: 'bubble', ramp: 'impact', r0: 1, h: 0.8, bulge: 1, life: [0.4, 0.4], from: 0.15, fromH: 0.15, scroll: [0.1, 0.3], tile: [3, 1], erode: 0.15, alpha: 0.85, add: 0.7, foot: 0.02, top: 0.01 }),
  bubble: shell({ style: 'bubble', ramp: 'white', r0: 1.15, h: 2.3, bulge: 2, life: [0.5, 0.5], from: 0.6, fromH: 0.6, scroll: [0.12, 0.05], tile: [3, 1], erode: 0.5, alpha: 0.8, add: 0.75, foot: 0.01, top: 0.01 }),
  cone: shell({ style: 'fire', ramp: 'fire', r0: 0.15, r1: 3.1, h: 6.6, life: [0.5, 0.55], from: 0.3, fromH: 0.25, scroll: [0.3, -2.8], tile: [3, 1.4], erode: 0.35, alpha: 0.85, add: 0.6, foot: 0.03, top: 0.35 }),
  gust: shell({ style: 'wind', ramp: 'wind', r0: 0.3, r1: 2.2, h: 5, life: [0.45, 0.5], from: 0.3, fromH: 0.2, scroll: [0.5, -2.2], tile: [2, 0.6], erode: 0.3, alpha: 0.75, add: 0.6, foot: 0.06, top: 0.4 }),
  twister: shell({ style: 'wind', ramp: 'ember', r0: 1.4, r1: 4.6, h: 2.3, life: [0.55, 0.55], from: 0.85, fromH: 0.9, scroll: [-2.6, 0.5], tile: [3, 0.5], erode: 0.6, alpha: 0.85, add: 0.4, bright: 1.1, foot: 0.12, top: 0.35, fadeIn: 0.25 }),
  storm: shell({ style: 'wind', ramp: 'storm', r0: 5.6, r1: 5.9, h: 1.9, life: [0.4, 0.45], from: 0.15, fromH: 0.4, scroll: [1.2, -0.6], tile: [6, 0.6], erode: 0.15, alpha: 0.5, add: 0.5, foot: 0.02, top: 0.75 }),
  blast: shell({ style: 'fire', ramp: 'fire', r0: 1, h: 0.75, bulge: 1, life: [0.45, 0.5], from: 0.15, fromH: 0.15, scroll: [0.1, -0.9], tile: [3, 1.2], erode: 0.2, alpha: 0.9, add: 0.55, foot: 0.02, top: 0.02 }),
  spot: shell({ style: 'energy', ramp: 'bone', r0: 1.05, r1: 0.15, h: 8, life: [1.3, 1.3], from: 0.7, fromH: 1, scroll: [0.05, -0.2], tile: [2, 0.4], erode: 0.8, alpha: 0.42, add: 0.95, foot: 0.01, top: 0.2, fadeIn: 0.12 }),
  comet: shell({ style: 'fire', ramp: 'fire', r0: 0.95, r1: 0.12, h: 4.6, life: [0.16, 0.16], from: 1, fromH: 1, scroll: [0.4, 3.4], tile: [2, 1], erode: 0.9, alpha: 0.95, add: 0.55, foot: 0.02, top: 0.6, fadeIn: 0.01 }),
};
