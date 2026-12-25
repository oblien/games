// Every kind of particle in the game, see kind() in particles.js for the numbers. Sizes are metres.
import { kind } from './particles.js';

const FLOOR = 0.1;
export const R = {
  // ---- clippings, in the order of CLIPS in content.js
  clips: [
    kind({ sprite: 'blade', life: [0.42, 0.75], speed: [2.8, 5.4], cone: 0.8, gravity: 14, drag: 1.3, size: [0.3, 0.52], spin: [3, 11], tumble: 6, floor: FLOOR }),
    kind({ sprite: 'petal', life: [0.8, 1.3], speed: [2.4, 4.6], cone: 0.9, gravity: 6, drag: 2, size: [0.24, 0.4], spin: [1, 4], tumble: 5, flutter: 0.5, floor: FLOOR }),
    kind({ sprite: 'popcorn', life: [0.55, 0.95], speed: [3.6, 6], cone: 0.6, gravity: 13, drag: 0.7, size: [0.28, 0.44], spin: [1, 5], floor: 0.2 }),
    kind({ sprite: 'heart', life: [0.7, 1.15], speed: [2.4, 4.2], cone: 0.7, gravity: 3.5, drag: 2.2, size: [0.26, 0.42], spin: [0, 1.4], upright: true, flutter: 0.3 }),
    kind({ sprite: 'star', life: [0.6, 1], speed: [3, 5], cone: 0.8, gravity: 9, drag: 1.4, size: [0.28, 0.44], spin: [2, 7], floor: FLOOR }),
    kind({ sprite: 'confetti', life: [0.9, 1.5], speed: [3, 5.6], cone: 0.7, gravity: 7, drag: 2, size: [0.18, 0.3], spin: [2, 8], tumble: 8, flutter: 0.4, floor: FLOOR }),
    kind({ sprite: 'feather', life: [0.9, 1.6], speed: [2.2, 4.2], cone: 0.9, gravity: 3.4, drag: 2.6, size: [0.3, 0.46], spin: [0.5, 2.4], tumble: 3, flutter: 0.7, floor: FLOOR }),
  ],
  chip: kind({ sprite: 'shard', life: [0.25, 0.45], speed: [3, 6], cone: 0.8, gravity: 15, drag: 1, size: [0.14, 0.26], spin: [6, 14], floor: FLOOR }),
  // ---- hay
  straw: kind({ sprite: 'straw', life: [0.55, 1.05], speed: [3, 7.5], cone: 1.25, gravity: 14, drag: 1.5, size: [0.32, 0.58], spin: [3, 12], tumble: 5, floor: FLOOR }),
  wisp: kind({ sprite: 'straw', life: [0.35, 0.6], speed: [1.6, 3.2], cone: 1.3, gravity: 9, drag: 1.4, size: [0.22, 0.36], spin: [3, 9], tumble: 5 }),
  // ---- air
  puff: kind({ sprite: 'puff', life: [0.35, 0.65], speed: [1.4, 3.6], cone: 1.45, gravity: -0.8, drag: 4, size: [0.4, 0.75], grow: 1.5, spin: [0, 1.2] }),
  dust: kind({ sprite: 'puff', life: [0.3, 0.5], speed: [0.6, 1.8], cone: 1, gravity: -1.2, drag: 3, size: [0.26, 0.44], grow: 1.6, spin: [0, 1.2], alpha: 0.92 }),
  smoke: kind({ sprite: 'puff', life: [0.6, 1.1], speed: [1, 2.4], cone: 0.5, gravity: -1.8, drag: 1.6, size: [0.3, 0.5], grow: 2.1, spin: [0, 0.8], alpha: 0.9, colors: ['#8d86a5', '#aaa4be'] }),
  exhaust: kind({ sprite: 'puff', life: [0.5, 0.8], speed: [0.5, 1.1], cone: 0.4, gravity: -1.4, drag: 1.4, size: [0.16, 0.26], grow: 2.1, spin: [0, 0.8], alpha: 0.8, colors: ['#e9e4f4', '#d5cfe6'] }),
  // ---- light
  spark: kind({ sprite: 'streak', life: [0.16, 0.36], speed: [7, 15], cone: 3.2, gravity: 8, drag: 3, size: [0.16, 0.26], stretch: 0.075, light: 0.45, fade: true, colors: ['#fff6cf', '#ffd45a', '#ffb52e'] }),
  speed: kind({ sprite: 'streak', life: [0.16, 0.28], speed: [5, 9], cone: 0.12, drag: 1, size: [0.12, 0.2], stretch: 0.16, light: 0.5, fade: true }),
  glint: kind({ sprite: 'glint', life: [0.35, 0.75], speed: [0.4, 1.8], cone: 3.2, gravity: -0.6, drag: 1.6, size: [0.35, 0.75], grow: 0.3, spin: [0, 2], light: 0.6 }),
  gold: kind({ sprite: 'glint', life: [0.5, 1.1], speed: [0.2, 0.9], cone: 0.9, gravity: -0.7, drag: 1.2, size: [0.45, 0.95], grow: 0.35, spin: [0, 1.5], light: 0.6, colors: ['#fff6c0', '#ffe45c', '#ffffff'] }),
  glow: kind({ sprite: 'glow', life: 0.24, speed: 0, size: 1, grow: 1.6, light: 1, fade: true }),
  hoop: kind({ sprite: 'hoop', life: 0.32, speed: 0, size: 0.8, grow: 3.4, light: 0.4, fade: true }),
  burst: kind({ sprite: 'burst', life: 0.2, speed: 0, size: 1.9, grow: 1.35 }),
  flame: kind({ sprite: 'flame', life: [0.25, 0.45], speed: [0.8, 2.2], cone: 0.5, gravity: -5, drag: 1.4, size: [0.34, 0.56], grow: 0.5, upright: true, light: 0.2, colors: ['#ffd23f', '#ff9a2e', '#ff6a1f'] }),
  ember: kind({ sprite: 'glow', life: [0.5, 1], speed: [1, 3], cone: 0.7, gravity: -2, drag: 1.2, size: [0.16, 0.3], light: 0.8, flutter: 0.4, colors: ['#ff8a1f', '#ffd23f'] }),
  // ---- signs
  star: kind({ sprite: 'star', life: [0.45, 0.85], speed: [3.4, 6.4], cone: 1.3, gravity: 9, drag: 1.5, size: [0.38, 0.62], grow: 0.85, spin: [3, 9], colors: ['#ffe14d', '#ffd23f'] }),
  trail: kind({ sprite: 'star', life: [0.5, 0.85], speed: [0.4, 1.4], cone: 1.2, gravity: 2, drag: 1.4, size: [0.34, 0.58], grow: 0.5, spin: [2, 6] }),
  heart: kind({ sprite: 'heart', life: [0.8, 1.3], speed: [0.8, 1.8], cone: 0.7, gravity: -0.8, drag: 1, size: [0.3, 0.46], upright: true, flutter: 0.3 }),
  toot: kind({ sprite: 'toot', life: [0.32, 0.4], speed: [6.5, 7], cone: 0.1, drag: 3.5, size: [0.5, 0.6], grow: 2, stretch: 0.0001 }),
  note: kind({ sprite: 'note', life: [0.6, 0.95], speed: [1.6, 2.8], cone: 0.6, gravity: -0.5, drag: 1.6, size: [0.42, 0.56], upright: true, flutter: 0.4 }),
  zap: kind({ sprite: 'zap', life: [0.2, 0.4], speed: [2.5, 5.5], cone: 3.2, drag: 3, size: [0.45, 0.8], spin: [0, 3], colors: ['#ffe14d', '#7df3ff', '#ff8ad8'] }),
  swirl: kind({ sprite: 'swirl', life: [0.6, 0.9], speed: [0.8, 1.6], cone: 1, gravity: -0.6, drag: 1.4, size: [0.36, 0.52], spin: [5, 9], colors: ['#ffe14d', '#ffffff'] }),
  coin: kind({ sprite: 'coin', life: [0.7, 1.05], speed: [3.6, 6], cone: 0.42, gravity: 12, drag: 0.6, size: [0.42, 0.54], tumble: 9, upright: true, floor: 0.2 }),
  // ---- things
  feather: kind({ sprite: 'feather', life: [0.9, 1.7], speed: [2.2, 5.4], cone: 1.5, gravity: 3.6, drag: 2.4, size: [0.4, 0.68], spin: [0.5, 3], tumble: 3, flutter: 0.8, floor: FLOOR }),
  confetti: kind({ sprite: 'confetti', life: [1.5, 2.6], speed: [7, 13], cone: 0.55, gravity: 7, drag: 1.7, size: [0.24, 0.4], spin: [2, 9], tumble: 8, flutter: 0.6, floor: FLOOR }),
  rain: kind({ sprite: 'confetti', life: [2.2, 3.4], speed: [0.4, 1.6], cone: 3.2, gravity: 3.4, drag: 1.5, size: [0.34, 0.6], spin: [1, 5], tumble: 7, flutter: 0.9, floor: FLOOR }),
  petal: kind({ sprite: 'petal', life: [0.9, 1.7], speed: [2.4, 6], cone: 1.4, gravity: 4.5, drag: 2.2, size: [0.32, 0.56], spin: [1, 4], tumble: 5, flutter: 0.6, floor: FLOOR }),
  leaf: kind({ sprite: 'leaf', life: [0.6, 1.2], speed: [3, 7], cone: 1.2, gravity: 8, drag: 1.8, size: [0.3, 0.55], spin: [2, 7], tumble: 5, flutter: 0.4, floor: FLOOR, colors: ['#56b84a', '#7fd65a', '#2fae4e'] }),
  clod: kind({ sprite: 'clod', life: [0.45, 0.8], speed: [3, 7], cone: 0.95, gravity: 16, drag: 0.7, size: [0.2, 0.42], spin: [3, 11], floor: FLOOR, colors: ['#8a5a34', '#a06c41', '#6f4526'] }),
  shard: kind({ sprite: 'shard', life: [0.5, 0.9], speed: [3.4, 8], cone: 1.1, gravity: 15, drag: 0.7, size: [0.26, 0.5], spin: [4, 13], floor: FLOOR }),
  drop: kind({ sprite: 'drop', life: [0.35, 0.65], speed: [3.4, 7.2], cone: 0.75, gravity: 15, drag: 0.6, size: [0.2, 0.38], grow: 0.8, upright: true, colors: ['#7be3ff', '#c9f6ff', '#4fc8ff'] }),
  sweat: kind({ sprite: 'drop', life: [0.3, 0.45], speed: [2, 3.2], cone: 0.9, gravity: 9, drag: 0.8, size: [0.18, 0.26], upright: true, colors: ['#c9f6ff'] }),
  snow: kind({ sprite: 'snow', life: [0.4, 0.8], speed: [2.4, 6], cone: 1.2, gravity: 11, drag: 1, size: [0.18, 0.38], floor: FLOOR }),
  bubble: kind({ sprite: 'bubble', life: [0.25, 0.5], speed: [2, 4.4], cone: 3.2, gravity: -1, drag: 2.4, size: [0.16, 0.34] }),
  fluff: kind({ sprite: 'fluff', life: [1, 1.9], speed: [4, 10], cone: 1.3, gravity: 0.8, drag: 2, size: [0.45, 0.8], spin: [0, 1.4], flutter: 0.9 }),
};
