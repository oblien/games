// Words, interface colours and sound of Stonebell Village. Keys: docs/PLAN.md 7.
export default {
  title: 'Stonebell Village',
  tagline: 'One of these hay bales is purring.',
  skin: 'parchment',
  vars: {
    '--st-panel': 'rgb(14 34 44 / .93)', '--st-hud': 'rgb(14 34 44 / .82)', '--st-text': '#fff0ce', '--st-line': '#efbf72', '--st-accent': '#b42518', '--st-on': '#fff0ce',
  },
  fonts: { display: { family: 'Rooftails Vollkorn', src: './assets/fonts/vollkorn.woff2' }, body: { family: 'Rooftails Source', src: './assets/fonts/source.woff2' } },
  colors: { hider: '#ff6b4a', patrol: '#ffd426', ghost: '#bfe9ff', water: '#5ad1ff', panel: '#0e222c', text: '#fff0ce', line: '#efbf72', accent: '#b42518' },
  strings: { gate: 'the village gate', bell: 'the bell', dark: 'Valley fog', noise: 'Church bells', herd: 'Sheep on the move', wanderer: 'sheep' },
  music: { song: 'village' },
  ambience: [
    { sound: 'birds', volume: 0.4 },
    { sound: 'wind', volume: 0.2 },
    // The stream from the waterfall to the edge of the terrace
    { sound: 'stream', volume: 0.75, x: -8.3, y: 0, z: -20, range: 13 },
    { sound: 'stream', volume: 0.5, x: -8.4, y: -0.4, z: -5.5, range: 10 },
    { sound: 'stream', volume: 0.55, x: -8.4, y: -0.4, z: 13.2, range: 11 },
    { sound: 'mill', volume: 0.7, x: -9.6, y: 0.9, z: -12.5, range: 11 },
    // Sheep graze around the pens and down in the valley
    { sound: 'sheep', volume: 0.55, x: 17, y: 0.6, z: 1, range: 15 },
    { sound: 'sheep', volume: 0.22, x: 4, y: -3, z: 26, range: 34 },
    { sound: 'cowbell', volume: 0.4, x: 25, y: 4, z: -12, range: 26 },
    { sound: 'cowbell', volume: 0.25, x: -27, y: 1, z: 6, range: 26 },
    // One fire in every house that has one
    { sound: 'fire', volume: 0.7, x: 1.95, y: 0.5, z: 12.9, range: 6 },
    { sound: 'fire', volume: 0.6, x: -19.3, y: 1.7, z: 12.4, range: 5 },
    { sound: 'fire', volume: 0.6, x: -5.4, y: 2.2, z: -16.4, range: 5 },
    { sound: 'fire', volume: 0.6, x: -14.7, y: 0.8, z: -10.8, range: 5 },
    { sound: 'fire', volume: 0.6, x: 19.1, y: 2.3, z: -16.2, range: 5 },
  ],
};
