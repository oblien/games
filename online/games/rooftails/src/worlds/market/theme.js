// Words, interface colours and sound of the Lantern Market. Keys: docs/PLAN.md 7. Colours: docs/DESIGN.md 7.1.
export default {
  title: 'Lantern Market',
  tagline: 'One of these noodle bowls is purring.',
  /** Skin of shared/stage.js: dark glass with tube light */
  skin: 'neon',
  // Typefaces and the other variables of this skin live in src/ui/theme.js
  colors: { hider: '#ff6b4a', patrol: '#ffd426', ghost: '#bfe9ff', water: '#5ad1ff', panel: '#1f1424', text: '#fff1e2', line: '#ff8a4a', accent: '#ffb12f' },
  strings: { gate: 'the stairs', bell: 'the roof bell', dark: 'Blackout', noise: 'Thunder', herd: 'Cleaning robots', wanderer: 'cleaning robot' },
  music: { song: 'nightmarket' },
  ambience: [
    // The whole city is wet and full of people
    { sound: 'rain', volume: 0.45 },
    { sound: 'crowd', volume: 0.16 },
    // People talk where people eat
    { sound: 'crowd', volume: 0.5, x: 4.6, y: 1, z: 5.6, range: 8 },
    { sound: 'crowd', volume: 0.4, x: 0, y: 2.4, z: -14, range: 11 },
    { sound: 'crowd', volume: 0.3, x: 3.1, y: 1, z: 10.7, range: 7 },
    // Tubes hum: shop signs, arcade, candy shop, bath sign
    { sound: 'neon', volume: 0.5, x: -4.4, y: 3, z: 4.6, range: 6 },
    { sound: 'neon', volume: 0.55, x: 14.6, y: 2.6, z: 8.4, range: 7 },
    { sound: 'neon', volume: 0.6, x: 17.5, y: 2.4, z: 10, range: 5 },
    { sound: 'neon', volume: 0.4, x: 5.7, y: 3.6, z: -18, range: 6 },
    { sound: 'neon', volume: 0.4, x: -17.6, y: 2.8, z: -15.4, range: 6 },
    // Steam from the kitchen, the grill, the stoves and the transformer
    { sound: 'steam', volume: 0.55, x: 5, y: 1.2, z: 8, range: 5 },
    { sound: 'steam', volume: 0.4, x: 1.5, y: 2.4, z: -17.7, range: 5 },
    { sound: 'steam', volume: 0.35, x: 14.4, y: 1.6, z: 1.7, range: 5 },
    { sound: 'steam', volume: 0.35, x: -16.8, y: 1.4, z: -20, range: 6 },
    // Cleaning robots mumble to themselves
    { sound: 'robots', volume: 0.35, x: 13.6, y: 1, z: -2.6, range: 9 },
    { sound: 'robots', volume: 0.3, x: -0.4, y: 0.5, z: 0.4, range: 7 },
  ],
};
