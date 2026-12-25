// Particles of this game: chunky, paint-like, never glowing. Names start with sc- so they do not replace the shared ones.
const CREAM = ['#fff6e4', '#f3dfc0', '#ffffff'];
export const RECIPES = {
  'sc-dust': [{ sprite: 'puff', count: 7, life: [0.35, 0.7], speed: [0.8, 2.2], cone: 80, gravity: -0.6, drag: 3.5, size: [0.22, 0.4], grow: 1.7, colors: CREAM, alpha: 0.85, spin: [-2, 2], radius: 0.18 }],
  'sc-step': [{ sprite: 'puff', count: 2, life: [0.25, 0.42], speed: [0.3, 0.8], cone: 70, gravity: -0.4, drag: 4, size: [0.1, 0.18], grow: 1.8, colors: CREAM, alpha: 0.7, radius: 0.08 }],
  'sc-ring': [{ sprite: 'ring', count: 1, life: 0.34, speed: 0, size: 0.5, grow: 4.4, colors: ['#ffffff'], alpha: 0.9, flat: true }],
  'sc-boom': [
    { sprite: 'puff', count: 16, life: [0.5, 1.0], speed: [2.2, 5], cone: 88, gravity: -0.4, drag: 3.6, size: [0.35, 0.7], grow: 1.8, colors: CREAM, alpha: 0.9, spin: [-2, 2], radius: 0.5 },
    { sprite: 'ring', count: 1, life: 0.42, speed: 0, size: 0.8, grow: 5.5, colors: ['#fff6e4'], alpha: 0.8, flat: true },
  ],
  'sc-stars': [
    { sprite: 'star', count: 6, life: [0.45, 0.8], speed: [2.4, 4.6], cone: 75, gravity: 7, drag: 1.2, size: [0.2, 0.34], grow: 0.7, colors: ['#ffd84a', '#ffffff', '#ffb52e'], spin: [-7, 7] },
    { sprite: 'burst', count: 1, life: 0.16, speed: 0, size: 0.75, grow: 1.7, colors: ['#ffffff'] },
  ],
  'sc-bonk': [
    { sprite: 'star', count: 10, life: [0.5, 0.95], speed: [3, 6], cone: 85, gravity: 8, drag: 1, size: [0.24, 0.42], grow: 0.7, colors: ['#ffd84a', '#ffffff', '#ff8a3d', '#4fc3ff'], spin: [-8, 8] },
    { sprite: 'burst', count: 1, life: 0.2, speed: 0, size: 1.15, grow: 1.7, colors: ['#ffffff'] },
    { sprite: 'puff', count: 5, life: [0.3, 0.6], speed: [1, 2.4], cone: 90, drag: 3, size: [0.25, 0.4], grow: 1.6, colors: CREAM, alpha: 0.8 },
  ],
  'sc-shove': [
    { sprite: 'streak', count: 6, life: [0.14, 0.24], speed: [5, 9], cone: 28, drag: 5, size: [0.07, 0.11], grow: 0.6, colors: ['#ffffff', '#fff0d2'], stretch: 0.06 },
    { sprite: 'puff', count: 3, life: [0.2, 0.4], speed: [1, 2.6], cone: 40, drag: 4, size: [0.16, 0.26], grow: 1.6, colors: CREAM, alpha: 0.8 },
  ],
  'sc-slap': [
    { sprite: 'burst', count: 1, life: 0.18, speed: 0, size: 0.7, grow: 1.8, colors: ['#ffffff'] },
    { sprite: 'streak', count: 8, life: [0.14, 0.26], speed: [4, 8], cone: 90, drag: 4, size: [0.07, 0.12], grow: 0.6, colors: ['#ff4f5e', '#ffffff', '#ffc83d'], stretch: 0.07 },
  ],
  'sc-splat': [
    { sprite: 'drop', count: 12, life: [0.35, 0.7], speed: [2, 4.6], cone: 65, gravity: 11, drag: 0.6, size: [0.09, 0.2], grow: 0.8, colors: ['#ffffff'], spin: [-3, 3] },
    { sprite: 'ring', count: 1, life: 0.3, speed: 0, size: 0.4, grow: 4, colors: ['#ffffff'], alpha: 0.8, flat: true },
  ],
  'sc-shards': [{ sprite: 'shard', count: 9, life: [0.45, 0.9], speed: [2.4, 5], cone: 70, gravity: 12, drag: 0.4, size: [0.09, 0.2], grow: 0.9, colors: ['#ffffff', '#dff4ff'], spin: [-9, 9], land: true }],
  'sc-confetti': [{ sprite: 'square', count: 26, life: [1.0, 1.9], speed: [3, 7], cone: 42, gravity: 5, drag: 1.7, size: [0.09, 0.17], colors: ['#ff4f9a', '#ffc83d', '#4fc3ff', '#9be15d', '#ffffff', '#ff6f5e'], spin: [-6, 6], flutter: 1 }],
  'sc-coins': [{ sprite: 'coin', count: 7, life: [0.55, 0.95], speed: [3.4, 5.6], cone: 34, gravity: 11, drag: 0.4, size: [0.19, 0.27], colors: ['#ffc83d', '#ffdf73'], spin: [-5, 5] }],
  'sc-paper': [{ sprite: 'square', count: 12, life: [0.6, 1.2], speed: [2, 4.2], cone: 70, gravity: 4, drag: 2, size: [0.1, 0.18], colors: ['#ffffff', '#f2eee2', '#ffe3e3'], spin: [-5, 5], flutter: 1 }],
  'sc-feathers': [{ sprite: 'leaf', count: 12, life: [0.8, 1.5], speed: [1.6, 3.6], cone: 85, gravity: 2.2, drag: 2.6, size: [0.13, 0.24], colors: ['#ffffff', '#ff8fb8', '#ffd3e4'], spin: [-4, 4], flutter: 1 }],
  'sc-hearts': [{ sprite: 'heart', count: 5, life: [0.6, 1.0], speed: [0.8, 1.8], cone: 40, gravity: -1.5, drag: 1.5, size: [0.16, 0.28], colors: ['#ff4f7b', '#ff8fb8'], flutter: 0.6, upright: true }],
  'sc-glints': [{ sprite: 'glint', count: 6, life: [0.35, 0.7], speed: [0.6, 1.6], cone: 80, gravity: -0.5, drag: 1.5, size: [0.2, 0.36], grow: 0.5, colors: ['#ffffff', '#c9f6ff'], radius: 0.35 }],
  'sc-sweat': [{ sprite: 'drop', count: 3, life: [0.3, 0.5], speed: [1.6, 2.8], cone: 40, gravity: 8, size: [0.08, 0.13], colors: ['#8fd8ff', '#ffffff'] }],
  'sc-trail': [{ sprite: 'puff', count: 1, life: [0.3, 0.5], speed: [0.1, 0.5], cone: 180, drag: 3, size: [0.16, 0.26], grow: 1.5, colors: CREAM, alpha: 0.75 }],
  'sc-steam': [{ sprite: 'puff', count: 5, life: [0.4, 0.8], speed: [1, 2.4], cone: 30, gravity: -1.6, drag: 2.6, size: [0.14, 0.24], grow: 1.9, colors: ['#ffffff'], alpha: 0.85 }],
};
