// Colours of the six looks. Pure data. The six names are the `theme` of an arena (src/sim/arenas.js).
// ground: soil and lawn around the arena, soil: under the tall grass, path: everything people walk on, wood/post/cap/rail: the fence.
export const THEMES = {
  yard: {
    ground: '#79c24c', ground2: '#6bb544', soil: '#7a5a38', path: '#ead7a8', edge: '#c9ad78', sand: '#f0dca0', shore: '#e9d59c', rock: '#a3abb9',
    water: ['#1f7fd6', '#5fd6f2'], fence: { kind: 'wood', post: '#ffffff', cap: '#ffd93a', rail: '#eef2f8', gap: 1.55 },
    leaf: ['#4fc441', '#6fd64a', '#3aa83e'], flower: ['#ff5a8a', '#ffd23f', '#ffffff', '#b06bff'], bloom: ['#ffffff', '#ffd23f', '#ff7ab0'],
    hill: ['#7cc451', '#5aa845'], cloud: '#ffffff',
    noon: { top: '#2f9dff', horizon: '#d8f3ff', fog: '#cfeeff', tint: '#ffffff', sun: '#fff4dc', sky: '#ffffff', earth: '#9fc27a' },
  },
  park: {
    ground: '#6cbd57', ground2: '#5cae4e', soil: '#6e553a', path: '#e6cfa2', edge: '#bfa57c', sand: '#f0dca0', shore: '#cfd3cc', rock: '#98a2ae',
    water: ['#1a86b8', '#58d3dc'], fence: { kind: 'hedge', post: '#3fb84f', gap: 0.95 },
    leaf: ['#3fbf5a', '#6fd64a', '#2f9e4a', '#ff9fc0'], flower: ['#ff5a8a', '#ff9a2a', '#ffffff'], bloom: ['#ffffff', '#ff9fc6', '#ffd23f'],
    hill: ['#6dbf5a', '#4fa250'], cloud: '#ffffff',
    noon: { top: '#36a2ff', horizon: '#e2f8ff', fog: '#d2f2ff', tint: '#ffffff', sun: '#fff4dc', sky: '#ffffff', earth: '#8fbf7c' },
  },
  golf: {
    ground: '#86cb55', ground2: '#6fbb49', soil: '#6f6a35', path: '#efe0b0', edge: '#cdb985', sand: '#f7e6ad', shore: '#f0e2ae', rock: '#a9b1bd',
    water: ['#1f8fd6', '#6fe0f2'], fence: { kind: 'wood', post: '#ffffff', cap: '#ff3f6a', rail: '#f2f6fa', gap: 1.9 },
    leaf: ['#5ad04a', '#8ae05a', '#3fae45'], flower: ['#ffffff', '#ffd23f'], bloom: ['#ffffff', '#fff2a0', '#ffd23f'],
    hill: ['#8ccf5a', '#66b84a'], cloud: '#ffffff',
    noon: { top: '#3fb0ff', horizon: '#eefaff', fog: '#dcf3ff', tint: '#ffffff', sun: '#fff6e0', sky: '#ffffff', earth: '#a5cc7a' },
  },
  farm: {
    ground: '#b4bb58', ground2: '#a3ac4c', soil: '#8a5f36', path: '#d6ae74', edge: '#b28a55', sand: '#ecd08e', shore: '#d8b278', rock: '#988f82',
    water: ['#2f86c0', '#76cfe0'], fence: { kind: 'wood', post: '#d9483a', cap: '#ffffff', rail: '#fff6e6', gap: 1.55 },
    leaf: ['#6fbf3a', '#9ad04a', '#4fa83a', '#e8a23a'], flower: ['#ffd23f', '#ff7a3a'], bloom: ['#ffd23f', '#ff8a3a', '#ff5a4a'],
    hill: ['#b9c25a', '#94a84a'], cloud: '#fff6ea',
    noon: { top: '#4fa8f4', horizon: '#fff0d2', fog: '#ffeed0', tint: '#fffaf0', sun: '#fff0cc', sky: '#fffaf0', earth: '#b8b070' },
  },
  frost: {
    ground: '#e9f3fa', ground2: '#d8e8f4', soil: '#8fa9bd', path: '#c9dded', edge: '#a9c6dc', sand: '#ffffff', shore: '#ffffff', rock: '#b8c8d6',
    water: ['#2a8fd0', '#8fe6f6'], fence: { kind: 'wood', post: '#8a5a34', cap: '#ffffff', rail: '#a8724a', gap: 1.55, snow: true },
    leaf: ['#2f8a6a', '#3a9e78', '#2a7a6e'], flower: ['#ffffff', '#8fd8ff'], bloom: ['#ffffff', '#a8e4ff', '#cbb8ff'],
    hill: ['#f2f8fc', '#d6e8f4'], cloud: '#ffffff',
    noon: { top: '#62b6f2', horizon: '#f4fbff', fog: '#e4f2fc', tint: '#fbfdff', sun: '#fff8ee', sky: '#f4faff', earth: '#c4d8ea' },
  },
  volcano: {
    ground: '#5c4a48', ground2: '#4c3c3e', soil: '#3a2c2c', path: '#7a6258', edge: '#3e3234', sand: '#8a6a52', shore: '#3a2a2a', rock: '#5f5458',
    water: ['#ff5a10', '#ffd23a'], fence: { kind: 'stone', post: '#6f6468', gap: 0.95 },
    leaf: ['#5a4a46', '#6f8a3a'], flower: ['#ff6a2a', '#ffb52e'], bloom: ['#ff7a3a', '#ffb52e', '#ff4a3a'],
    hill: ['#5a4440', '#43333a'], cloud: '#e8b4a4',
    noon: { top: '#5a4a90', horizon: '#ffb088', fog: '#d59a88', tint: '#fff6f0', sun: '#ffe6cc', sky: '#fff0ea', earth: '#8a5a58' },
  },
};
export const themeOf = (arena) => THEMES[arena?.theme] ?? THEMES.yard;
export const rgbOf = (hex) => {
  const c = parseInt(hex.slice(1), 16);
  return [c >> 16, (c >> 8) & 255, c & 255];
};
export const mixHex = (a, b, k) => '#' + rgbOf(a).map((v, i) => Math.round(v + (rgbOf(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');
