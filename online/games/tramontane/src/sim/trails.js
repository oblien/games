// The six trails. Each one is a stretch of about 500 m cut out of a 2 to 3 km course of the original, with its light, ground and plants.
// sections: [heading in degrees, metres, { rayon turn radius, releve banking 0..1, saut jump height, table gap length, bosses number of rollers, marche drop height,
//   pierres rocks 0..1, racines roots 0..1, large extra half width in m, foret forest density -1..1, fete spectators and flags 0..1 }]
// Half width of the trail = 1.16 + large. The original has 0 to 0.7. We need room to pass, so nothing is below WIDE.
export const WIDE = 1.1;
const wide = (rows) => rows.map(([a, m, o = {}]) => [a, m, { ...o, large: Math.max(WIDE, o.large ?? 0) }]);

/** @typedef {{ id: string, name: string, blurb: string, level: 1|2|3, sections: [number, number, object][], versant: number, relief: number, lumiere: object, sol: object, vegetal: object, couleurs: object }} Trail */
/** @type {Trail[]} */
export const TRAILS = [
  {
    id: 'cedar', name: 'Cedar Loops', blurb: 'Two jumps, a bump line and a wall of cedars.', level: 1,
    sections: wide([
      [36, 85, { rayon: 30, saut: 0.85, table: 6, large: 0.5, foret: 0.3 }],
      [8, 40, { rayon: 16, releve: 1, large: 0.4 }],
      [38, 90, { rayon: 24, saut: 1.05, table: 8, large: 0.5, foret: 0.6 }],
      [10, 40, { rayon: 16, releve: 1, large: 0.4, fete: 0.4 }],
      [34, 80, { rayon: 24, bosses: 5, large: 0.4, foret: 0.7 }],
      [156, 65, { rayon: 13, releve: 1, large: 0.7, fete: 0.7 }],
    ]),
    couleurs: { a: '#c8202b', a2: '#e2434a', b: '#f4f2ee', b2: '#dcd8d2', fin: '#17191c' },
    versant: 0.42,
    relief: 0.8,
    lumiere: { ciel: 'soir', soleil: 7.4, ambiance: 1.05, expo: 0.8, brume: 0.0001, basse: 0.00003, voile: 0.13, chaud: [1, 0.94, 0.82], cap: 0.85, haut: 0.62 },
    sol: { herbe: [0.7, 0.86, 0.44], litiere: [0.78, 0.6, 0.42], terre: [0.6, 0.45, 0.34], piste: [0.5, 0.38, 0.3], tasse: [0.07, 0.05, 0.038], roche: [0.74, 0.74, 0.72], couvert: 0.42, bruyere: 0, strates: 0, forLoin: [0.018, 0.034, 0.018], nuLoin: [0.06, 0.07, 0.048] },
    vegetal: { arbres: 1.35, sortes: [0.14, 0.16, 0.16, 0.54], feuille: [0.86, 1.02, 0.62], ecorce: [3.2, 2.5, 1.9], herbe: 0.55, teinteHerbe: [0.86, 1.04, 0.52], fougeres: 2.4, buissons: 2, rochers: 0.8, mousse: 1, pierre: [1.5, 1.5, 1.4], fleurs: 0.3 },
  },
  {
    id: 'canyon', name: 'Dry Canyon', blurb: 'Red rock, one big drop, one huge jump.', level: 2,
    sections: wide([
      [158, 45, { rayon: 18, pierres: 0.8 }],
      [126, 60, { rayon: 22, marche: 1.1 }],
      [30, 50, { rayon: 13, releve: 1, large: 0.5, fete: 0.7 }],
      [58, 95, { rayon: 26, saut: 1.5, table: 12, large: 0.3 }],
      [18, 50, { rayon: 20, releve: 0.9, pierres: 0.4 }],
      [52, 65, { rayon: 24, bosses: 4 }],
    ]),
    couleurs: { a: '#0f7f8c', a2: '#29a3ae', b: '#f6ecd8', b2: '#e6d6b6', fin: '#d2541f' },
    versant: 0.46,
    relief: 1.1,
    terrasses: 1,
    lumiere: { ciel: 'soir', soleil: 8.6, ambiance: 1.15, expo: 0.76, brume: 0.00009, basse: 0.00002, voile: 0.06, air: [1.15, 0.86, 0.68], chaud: [1, 0.86, 0.66], cap: -0.7, haut: 0.46 },
    sol: { herbe: [1.1, 0.78, 0.46], litiere: [1.35, 0.72, 0.42], terre: [1.45, 0.66, 0.36], piste: [1.38, 0.74, 0.46], tasse: [0.3, 0.135, 0.072], roche: [1.5, 0.7, 0.42], couvert: 0.06, bruyere: 0, strates: 1, forLoin: [0.2, 0.095, 0.05], nuLoin: [0.27, 0.12, 0.062] },
    vegetal: { arbres: 0, sortes: [0, 0, 1, 0], feuille: [1, 1, 0.72], ecorce: [3.4, 2.4, 1.7], herbe: 0.3, teinteHerbe: [1.75, 1.32, 0.72], fougeres: 0, buissons: 1.6, rochers: 2.2, mousse: 0, pierre: [2.6, 1.25, 0.76], fleurs: 0, desert: 1 },
  },
  {
    id: 'redmoon', name: 'Red Moon', blurb: 'Night ride. Two jumps between the rocks.', level: 2,
    sections: wide([
      [130, 85, { rayon: 24, saut: 1.1, table: 8, foret: 0.3 }],
      [24, 60, { rayon: 12, releve: 1, large: 0.6, fete: 0.7 }],
      [50, 70, { rayon: 24, pierres: 0.9, foret: 0.2 }],
      [14, 45, { rayon: 18, releve: 0.9 }],
      [48, 95, { rayon: 26, saut: 1.25, table: 10, foret: 0 }],
      [16, 45, { rayon: 18, releve: 1, racines: 0.5 }],
    ]),
    couleurs: { a: '#0d0c0e', a2: '#c4101c', b: '#c4101c', b2: '#0d0c0e', fin: '#c4101c', public: ['#111113', '#1b1b1f', '#c4101c', '#8e0c14', '#2a2a2e', '#d9d4d2'] },
    versant: 0.5,
    relief: 1,
    lune: 1,
    col: { x: 1000, y: -540, z: -900, cap: 0.8 },
    lumiere: { ciel: 'soir', soleil: 6.6, ambiance: 1.12, expo: 0.9, brume: 0.00012, basse: 0.00003, voile: 0.14, chaud: [1, 0.46, 0.3], cap: 1.75, haut: 0.27, teinte: [1.02, 0.5, 0.48], air: [1, 0.62, 0.52] },
    sol: { herbe: [0.62, 0.56, 0.4], litiere: [0.62, 0.48, 0.42], terre: [0.5, 0.42, 0.4], piste: [0.52, 0.46, 0.44], tasse: [0.09, 0.076, 0.07], roche: [0.86, 0.8, 0.78], couvert: 0.46, bruyere: 0, strates: 0, forLoin: [0.03, 0.034, 0.022], nuLoin: [0.105, 0.08, 0.062] },
    vegetal: { arbres: 0.8, sortes: [0.4, 0.34, 0.2, 0.06], feuille: [1.06, 0.98, 0.56], ecorce: [4.4, 2.8, 1.9], herbe: 0.95, teinteHerbe: [1.1, 0.92, 0.52], fougeres: 0.5, buissons: 0.7, rochers: 1.5, mousse: 0.25, pierre: [1.7, 1.55, 1.48], fleurs: 0.5 },
  },
  {
    id: 'evening', name: 'Evening Pass', blurb: 'Golden light and long rollers.', level: 1,
    sections: wide([
      [40, 70, { rayon: 28, saut: 1.05, table: 8 }],
      [16, 55, { rayon: 20, releve: 0.9, pierres: 0.5 }],
      [36, 80, { rayon: 32, bosses: 5, foret: 0.2 }],
      [4, 50, { rayon: 17, releve: 1, fete: 0.5 }],
      [48, 60, { rayon: 22, racines: 0.9, foret: 0.5 }],
      [18, 70, { rayon: 22, releve: 0.8, marche: 0.4 }],
    ]),
    couleurs: { a: '#17459f', a2: '#2c62cf', b: '#f1f3f2', b2: '#d9dee2', fin: '#cf2230' },
    versant: 0.45,
    relief: 1,
    lumiere: { ciel: 'soir', soleil: 8.8, ambiance: 1.28, expo: 0.82, brume: 0.00013, basse: 0.00003, voile: 0.2, chaud: [1, 0.8, 0.56], cap: 1.12, haut: 0.33 },
    sol: { herbe: [1.02, 0.96, 0.5], litiere: [1.1, 0.8, 0.52], terre: [0.98, 0.7, 0.46], piste: [0.78, 0.6, 0.46], tasse: [0.118, 0.086, 0.066], roche: [1.02, 0.84, 0.66], couvert: 0.5, bruyere: 0, strates: 0, forLoin: [0.04, 0.05, 0.02], nuLoin: [0.105, 0.092, 0.052] },
    vegetal: { arbres: 1, sortes: [0.36, 0.26, 0.28, 0.1], feuille: [1.34, 1.16, 0.62], ecorce: [4.8, 3.35, 2.25], herbe: 1, teinteHerbe: [1.16, 1.02, 0.54], fougeres: 1, buissons: 1, rochers: 1, mousse: 0.45, pierre: [2.1, 1.75, 1.38], fleurs: 1 },
  },
  {
    id: 'moor', name: 'Rain Moor', blurb: 'Two hairpins, then the longest jumps of all.', level: 3,
    sections: wide([
      [46, 60, { rayon: 20, pierres: 0.8, foret: 0.7 }],
      [150, 60, { rayon: 13, releve: 1, large: 0.5, fete: 0.7 }],
      [30, 60, { rayon: 13, releve: 1, large: 0.5, fete: 0.6 }],
      [38, 110, { rayon: 34, saut: 1.2, table: 10, large: 0.9 }],
      [28, 100, { rayon: 46, saut: 1.4, table: 11, large: 1, fete: 0.6 }],
    ]),
    couleurs: { a: '#14356f', a2: '#2a5aa8', b: '#eceff2', b2: '#cfd6de', fin: '#6b3f7c' },
    versant: 0.42,
    relief: 1.15,
    lumiere: { ciel: 'soir', soleil: 2.3, ambiance: 1.25, expo: 0.98, brume: 0.00042, basse: 0.0001, voile: 0.26, chaud: [1, 0.93, 0.82], cap: 1.3, haut: 0.36 },
    sol: { herbe: [0.9, 0.8, 0.48], litiere: [0.7, 0.52, 0.42], terre: [0.52, 0.42, 0.35], piste: [0.66, 0.6, 0.54], tasse: [0.11, 0.098, 0.086], roche: [0.92, 0.94, 0.96], couvert: 0.78, bruyere: 1, strates: 0, forLoin: [0.05, 0.05, 0.03], nuLoin: [0.085, 0.074, 0.05] },
    vegetal: { arbres: 0.16, sortes: [0.1, 0.1, 0.3, 0.5], feuille: [0.92, 0.98, 0.6], ecorce: [3, 2.4, 2], herbe: 1.5, teinteHerbe: [1.1, 0.92, 0.52], bruyere: 0.62, fougeres: 0.7, buissons: 0.3, rochers: 2.4, mousse: 0.75, pierre: [1.75, 1.75, 1.72], fleurs: 0.2 },
  },
  {
    id: 'cellar', name: 'Root Cellar', blurb: 'Steep, dark, and everything is a root.', level: 3,
    sections: wide([
      [118, 50, { rayon: 18, racines: 1, foret: 0.7 }],
      [160, 34, { rayon: 14, releve: 0.6 }],
      [124, 55, { rayon: 18, racines: 0.8, pierres: 0.6, foret: 0.6 }],
      [26, 40, { rayon: 13.5, releve: 1, large: 0.6, fete: 0.6 }],
      [62, 60, { rayon: 20, racines: 1, foret: 0.8 }],
      [20, 34, { rayon: 14, releve: 0.7 }],
      [66, 60, { rayon: 20, saut: 0.8, table: 6, foret: 0.6 }],
      [24, 32, { rayon: 14, releve: 0.7, racines: 0.7 }],
    ]),
    couleurs: { a: '#1d7a48', a2: '#2f9a60', b: '#f3f1ea', b2: '#dcd9cf', fin: '#c22a30' },
    versant: 0.56,
    relief: 0.9,
    lumiere: { ciel: 'soir', soleil: 9.6, ambiance: 1.1, expo: 0.8, brume: 0.00012, basse: 0.00003, voile: 0.24, chaud: [1, 0.72, 0.46], cap: 0.72, haut: 0.3 },
    sol: { herbe: [0.74, 0.76, 0.42], litiere: [0.98, 0.66, 0.44], terre: [0.78, 0.58, 0.44], piste: [0.7, 0.56, 0.45], tasse: [0.135, 0.104, 0.082], roche: [1, 0.9, 0.8], couvert: 0.34, bruyere: 0, strates: 0, forLoin: [0.026, 0.036, 0.018], nuLoin: [0.12, 0.1, 0.082] },
    vegetal: { arbres: 1.25, sortes: [0.3, 0.4, 0.12, 0.18], feuille: [1.1, 1.02, 0.56], ecorce: [4.2, 2.8, 1.9], herbe: 0.5, teinteHerbe: [1, 0.96, 0.52], fougeres: 1.2, buissons: 0.8, rochers: 1.3, mousse: 0.6, pierre: [2, 1.8, 1.6], fleurs: 0.3 },
  },
];
export const trailById = (id) => TRAILS.find((t) => t.id === id) ?? TRAILS[0];
