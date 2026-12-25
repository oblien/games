// Particle recipes of the football magic, same shape as PARTICLES in shared/gfx.js. All of them share the one draw call of world.particles. Owner: powers.

/** @type {Record<string, object|object[]>} */
export const RECIPES = {
  // ---------------------------------------------------------------- football
  /** Grass blades and earth, thrown up by boots and slides. */
  fxTurf: { sprite: 'leaf', count: 7, life: [0.35, 0.75], speed: [1.6, 4.4], cone: 50, gravity: 11, drag: 0.7, size: [0.07, 0.15], colors: ['#3f8f45', '#69b957', '#2c6a37', '#7d5b34'], spin: [-9, 9], land: true, radius: 0.12 },
  fxClod: { sprite: 'shard', count: 8, life: [0.5, 1.1], speed: [3, 7.5], cone: 48, gravity: 14, drag: 0.4, size: [0.1, 0.26], colors: ['#5b3f26', '#7a5834', '#3f7a3c', '#8c6a42'], spin: [-10, 10], land: true, radius: 0.25 },
  fxPuff: { sprite: 'puff', count: 5, life: [0.3, 0.6], speed: [0.8, 2.2], cone: 70, gravity: -0.3, drag: 3.6, size: [0.2, 0.36], grow: 2.3, colors: ['#dfe9c6', '#cfdcae'], alpha: 0.42, spin: [-1, 1], radius: 0.12 },
  fxSpark: { sprite: 'streak', count: 12, life: [0.2, 0.5], speed: [3.5, 9], cone: 180, gravity: 9, drag: 1.6, size: [0.06, 0.12], grow: 0.4, colors: ['#ffffff'], additive: 0.85, glow: 2.4, stretch: 0.11 },
  fxMote: { sprite: 'glint', count: 6, life: [0.35, 0.8], speed: [0.4, 1.7], cone: 180, gravity: -0.6, drag: 1.6, size: [0.12, 0.26], grow: 0.2, colors: ['#ffffff'], additive: 0.8, glow: 2.2, spin: [-3, 3], radius: 0.18, fadeIn: 0.1 },
  fxEmber: { sprite: 'soft', count: 6, life: [0.5, 1.1], speed: [0.7, 2.2], cone: 26, gravity: -1.6, drag: 0.8, size: [0.07, 0.16], grow: 0.3, colors: ['#ffd27a', '#ff9a3a', '#ff6a22'], end: '#ff2c08', additive: 1, glow: 3, flutter: 0.7, radius: 0.12 },
  /** Gold in the air after a golden goal. */
  fxGold: [
    { sprite: 'square', count: 10, life: [2.6, 4.2], speed: [0.4, 1.8], cone: 180, gravity: 1.5, drag: 0.9, size: [0.1, 0.2], colors: ['#ffd65a', '#ffb52e', '#fff0b4'], glow: 1.35, flutter: 1.5, spin: [-7, 7], land: true, radius: 1.4 },
    { sprite: 'glint', count: 4, life: [0.8, 1.8], speed: [0.2, 1], cone: 180, gravity: 0.9, drag: 1, size: [0.16, 0.34], grow: 0.2, colors: ['#fff3c4'], additive: 0.8, glow: 2.4, spin: [-2, 2], radius: 1.4, fadeIn: 0.2 },
  ],
  /** One rocket of the goal fireworks, coloured by the scorer. */
  fxRocket: [
    { sprite: 'streak', count: 40, life: [0.7, 1.35], speed: [6, 10], cone: 180, gravity: 4.4, drag: 1.9, size: [0.1, 0.17], grow: 0.5, colors: ['#ffffff'], additive: 0.9, glow: 2.8, stretch: 0.1 },
    { sprite: 'glint', count: 16, life: [0.9, 1.7], speed: [2, 6], cone: 180, gravity: 2.6, drag: 1.9, size: [0.22, 0.42], grow: 0.15, colors: ['#ffffff'], additive: 0.9, glow: 2.6, spin: [-4, 4] },
  ],
  // ---------------------------------------------------------------- elements
  fxFrost: [
    { sprite: 'flake', count: 6, life: [0.5, 1.15], speed: [0.5, 2.3], cone: 180, gravity: 1, drag: 2, size: [0.1, 0.22], grow: 0.7, colors: ['#ffffff', '#cdf4ff'], additive: 0.45, glow: 1.6, spin: [-2, 2], radius: 0.15 },
    { sprite: 'puff', count: 3, life: [0.5, 1], speed: [0.3, 1], cone: 180, gravity: -0.2, drag: 2, size: [0.24, 0.42], grow: 2.4, colors: ['#e2f8ff', '#bfeaff'], alpha: 0.3, radius: 0.15, fadeIn: 0.1 },
  ],
  fxShard: { sprite: 'shard', count: 12, life: [0.45, 0.95], speed: [3.4, 8.5], cone: 62, gravity: 13, drag: 0.5, size: [0.1, 0.24], colors: ['#e6fbff', '#9be8ff', '#c9f4ff'], glow: 1.5, additive: 0.15, spin: [-12, 12], land: true, radius: 0.2 },
  fxVoid: [
    { sprite: 'glint', count: 7, life: [0.35, 0.85], speed: [0.6, 3], cone: 180, gravity: -0.4, drag: 2.2, size: [0.14, 0.32], grow: 0.1, colors: ['#e2a6ff', '#c04bff', '#8c3bff'], additive: 0.85, glow: 2.6, spin: [-4, 4], radius: 0.15 },
    { sprite: 'puff', count: 4, life: [0.4, 0.8], speed: [0.4, 1.4], cone: 180, gravity: -0.5, drag: 2, size: [0.24, 0.44], grow: 2, colors: ['#2a0a44', '#4b1378'], alpha: 0.55, spin: [-2, 2], radius: 0.15 },
  ],
  fxVolt: [
    { sprite: 'streak', count: 9, life: [0.12, 0.34], speed: [4, 11], cone: 180, gravity: 4, drag: 2.2, size: [0.06, 0.12], grow: 0.4, colors: ['#ffffff', '#ffe98a', '#ffd84d'], additive: 0.9, glow: 3, stretch: 0.12 },
    { sprite: 'bolt', count: 3, life: [0.14, 0.3], speed: [1.5, 4], cone: 180, drag: 4, size: [0.2, 0.42], grow: 0.6, colors: ['#fff6c0', '#ffd84d'], additive: 0.7, glow: 2.4, spin: [-4, 4], radius: 0.2 },
  ],
  fxRune: [
    { sprite: 'glint', count: 9, life: [0.35, 0.8], speed: [0.8, 3.4], cone: 180, gravity: 0.6, drag: 1.8, size: [0.14, 0.3], grow: 0.15, colors: ['#fff3c8', '#ffd98a', '#ffc24a'], additive: 0.8, glow: 2.3, spin: [-3, 3], radius: 0.2 },
    { sprite: 'coin', count: 2, life: [0.3, 0.6], speed: [2, 4.4], cone: 120, gravity: 9, drag: 1, size: [0.09, 0.15], colors: ['#ffe7a6'], glow: 1.4, flutter: 0.2, radius: 0.1 },
  ],
  fxQuake: [
    { sprite: 'shard', count: 9, life: [0.5, 1.1], speed: [3, 8], cone: 55, gravity: 14, drag: 0.4, size: [0.12, 0.3], colors: ['#8a5a34', '#b87a44', '#5e3d24'], spin: [-10, 10], land: true, radius: 0.3 },
    { sprite: 'puff', count: 6, life: [0.5, 1], speed: [1, 3.4], cone: 80, gravity: -0.4, drag: 2.8, size: [0.35, 0.65], grow: 2.2, colors: ['#d8b48a', '#b98d62'], alpha: 0.5, radius: 0.3 },
  ],
  fxBoom: [
    { sprite: 'star', count: 6, life: [0.45, 0.9], speed: [2.5, 6], cone: 120, gravity: 7, drag: 1.4, size: [0.2, 0.36], grow: 0.5, colors: ['#ff6fb5', '#ffd23f', '#6fe3ff', '#ffffff'], glow: 1.3, spin: [-8, 8] },
    { sprite: 'square', count: 12, life: [1, 2], speed: [3, 8], cone: 80, gravity: 6, drag: 2, size: [0.1, 0.18], colors: ['#ff6fb5', '#ffd23f', '#4d8dff', '#3bceac', '#ffffff'], flutter: 1.2, spin: [-9, 9], land: true, radius: 0.15 },
  ],
  fxGale: [
    { sprite: 'streak', count: 8, life: [0.3, 0.7], speed: [3, 8], cone: 95, gravity: -1, drag: 1.6, size: [0.05, 0.1], grow: 0.5, colors: ['#d8ffec', '#5ef2a8'], additive: 0.7, glow: 1.7, stretch: 0.16, radius: 0.5 },
    { sprite: 'leaf', count: 6, life: [0.8, 1.8], speed: [1.5, 4.5], cone: 100, gravity: 0.6, drag: 1.4, size: [0.14, 0.26], colors: ['#8ef7c0', '#5ed592', '#d6ff9a'], flutter: 1.8, spin: [-6, 6], land: true, radius: 0.6 },
  ],
  /** Falls out of the storm of a hole: dust that races around it. */
  fxDrift: { sprite: 'streak', count: 4, life: [0.3, 0.55], speed: [4, 9], cone: 12, gravity: 0, drag: 0.6, size: [0.05, 0.1], grow: 0.3, colors: ['#e2a6ff', '#c04bff', '#ffffff'], additive: 0.9, glow: 2.4, stretch: 0.13 },
};
/** Burst of particles that belongs to an element. */
export const ELEMENT_BURST = { frost: 'fxFrost', void: 'fxVoid', volt: 'fxVolt', quake: 'fxQuake', boom: 'fxBoom', gale: 'fxGale', rune: 'fxRune', none: 'fxMote' };
